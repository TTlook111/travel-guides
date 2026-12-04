import {
  WebGLRenderer, Scene, OrthographicCamera, Color, PlaneGeometry, Mesh, MeshStandardMaterial,
  BufferGeometry, Float32BufferAttribute, Vector3, AmbientLight, DirectionalLight, MeshBasicMaterial,
  TubeGeometry, SphereGeometry, CurvePath, LineCurve3
} from '../atlas/vendor/three.module.min.js';

window.initLofotenTerrain = function (container, controls, geo, stops, select, onUnavailable) {
  const canvas=container.querySelector('canvas');
  const area=container.querySelector('.terrain-pins');
  const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
  const scene=new Scene();scene.background=new Color('#142c3a');
  const camera=new OrthographicCamera(-8,8,5,-5,.1,65);
  const width=15,depth=width*geo.viewH/geo.viewW;
  const values=Uint8Array.from(atob(geo.elev),c=>c.charCodeAt(0));
  const field=new DataView(values.buffer);
  function heightAt(row,col){return field.getUint16((row*geo.w+col)*2,true);}
  function height(x,y) {
    const u=Math.max(0,Math.min(.999999,x/geo.viewW))*(geo.w-1);
    const v=Math.max(0,Math.min(.999999,y/geo.viewH))*(geo.h-1);
    const i=Math.floor(v),j=Math.floor(u),a=u-j,b=v-i;
    return (heightAt(i,j)*(1-a)*(1-b)+heightAt(i,j+1)*a*(1-b)+heightAt(i+1,j)*(1-a)*b+heightAt(i+1,j+1)*a*b)*.00215;
  }
  function world(x,y,offset) {
    return new Vector3((x/geo.viewW-.5)*width,height(x,y)+offset,(y/geo.viewH-.5)*depth);
  }
  const geom=new PlaneGeometry(width,depth,geo.w-1,geo.h-1);
  geom.rotateX(-Math.PI/2);
  const coords=geom.attributes.position;
  const color=[];
  const sea=new Color('#132835'),low=new Color('#5f785e'),high=new Color('#c6beaa');
  for(let i=0;i<coords.count;i++){
    const y=heightAt(Math.floor(i/geo.w),i%geo.w);
    coords.setY(i,y*.00215);
    const c=y<1?sea:low.clone().lerp(high,Math.min(1,y/1080));
    color.push(c.r,c.g,c.b);
  }
  geom.setAttribute('color',new Float32BufferAttribute(color,3));geom.computeVertexNormals();
  scene.add(new Mesh(geom,new MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0})));
  scene.add(new AmbientLight('#caddf4',1.45));
  const sun=new DirectionalLight('#fff1d3',2.65);sun.position.set(-6,11,-6);scene.add(sun);
  const route=new CurvePath();
  for(let i=1;i<geo.road.length;i++){
    route.add(new LineCurve3(world(...geo.road[i-1],.093),world(...geo.road[i],.093)));
  }
  scene.add(new Mesh(new TubeGeometry(route,300,.032,5,false),new MeshBasicMaterial({color:'#ff986c'})));
  const dot=new Mesh(new SphereGeometry(.10,16,10),new MeshBasicMaterial({color:'#fff2b0'}));scene.add(dot);
  const buttons=geo.stops.map(([x,y],i)=>{
    const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','立体地形：第 '+(i+1)+' 站 '+stops[i].name);
    b.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>';b.addEventListener('click',()=>select(i));area.append(b);
    return {b,point:world(x,y,.145)};
  });

  const initial={yaw:-.43,elevation:.86};
  let yaw=initial.yaw,elevation=initial.elevation,shown=false,frame=0,drag=null,vw=0,vh=0,active=-1;
  function render(){
    frame=0;if(!shown||!vw||!vh)return;
    const radius=20,flat=Math.cos(elevation)*radius;
    camera.position.set(Math.sin(yaw)*flat,Math.sin(elevation)*radius,Math.cos(yaw)*flat);
    camera.lookAt(0,.36,0);camera.updateMatrixWorld();
    renderer.render(scene,camera);
    for(const {b,point} of buttons){
      const v=point.clone().project(camera);
      const within=Math.abs(v.x)<.97&&Math.abs(v.y)<.95;
      b.hidden=!within;
      if(within){b.style.left=(50+v.x*50)+'%';b.style.top=(50-v.y*50)+'%';}
    }
  }
  function queue(){if(shown&&!frame)frame=requestAnimationFrame(render);}
  function fit(){
    if(!shown)return;
    const {width:w,height:h}=container.getBoundingClientRect();
    if(!w||!h)return;
    vw=w;vh=h;const aspect=w/h,scale=Math.max(6.6,9.0/aspect);
    camera.left=-scale*aspect;camera.right=scale*aspect;camera.top=scale;camera.bottom=-scale;camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);queue();
  }
  const ro=new ResizeObserver(fit);ro.observe(container);
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    yaw+=(e.clientX-drag.x)*.007;
    elevation=Math.max(.32,Math.min(1.40,elevation+(e.clientY-drag.y)*.005));
    drag={id:e.pointerId,x:e.clientX,y:e.clientY};queue();
  });
  canvas.addEventListener('lostpointercapture',()=>{drag=null;});
  for(const b of controls.querySelectorAll('button[data-turn]'))b.addEventListener('click',()=>{
    const t=+b.dataset.turn;if(t)yaw+=t*.23;else{yaw=initial.yaw;elevation=initial.elevation;}queue();
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();shown=false;onUnavailable();},{once:true});
  return {
    show(){shown=true;fit();},
    hide(){shown=false;if(frame)cancelAnimationFrame(frame);frame=0;},
    update(x,y,stop){
      dot.position.copy(world(x,y,.14));
      if(stop!==active){active=stop;buttons.forEach(({b},i)=>b.setAttribute('aria-pressed',String(i===stop)));}
      queue();
    },
  };
};
