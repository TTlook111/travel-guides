import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Color, Fog, PlaneGeometry,
  Mesh, MeshBasicMaterial, BufferGeometry, Float32BufferAttribute, LineBasicMaterial, LineSegments,
  Vector3, CatmullRomCurve3, TubeGeometry, SphereGeometry
} from './vendor/three.module.min.js';

const canvas = document.querySelector('[data-relief]');
function height(x,z) {
  const peak = (cx,cz,w,h) => h * Math.exp(-((x-cx)**2 + (z-cz)**2) / w);
  const signal = .42*Math.sin(x*.61 + z*.63) + .22*Math.sin(x*1.7-z*1.2) + .16*Math.cos(x*3.3 + z*1.9);
  const wall = peak(-2.1,-2.5,6.6,4.9)+peak(2.6,.5,8,3.6)+peak(-4.7,1.4,5.8,2.1)+peak(4.9,-3.5,3.4,2.7);
  const edge = Math.max(0, Math.min(1, (8-Math.abs(x))*.7, (6-Math.abs(z))*.9));
  return edge*(Math.max(0,wall+signal-.21));
}
if (canvas) {
  const area = canvas.closest('.relief');
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  let renderer, observer, visible=false, frame=0;
  let px=0, py=0, sx=0, sy=0;
  function init() {
    try {
      renderer = new WebGLRenderer({canvas, alpha:false, antialias:true, powerPreference:'low-power'});
      const scene = new Scene();
      scene.background = new Color('#131d15');
      scene.fog = new Fog('#131d15', 19, 34);
      const camera = new PerspectiveCamera(40, 1, .1, 60);
      camera.position.set(13, 11.2, 15.6); camera.lookAt(0, .9, 0);
      const group = new Group(); scene.add(group);
      const geom = new PlaneGeometry(16, 12, 100, 80);
      geom.rotateX(-Math.PI/2);
      const positions = geom.attributes.position;
      const base = new Color('#182b1d'), top = new Color('#698754'), colors=[];
      for (let i=0;i<positions.count;i++) {
        const y=height(positions.getX(i),positions.getZ(i));
        positions.setY(i,y);
        const c=base.clone().lerp(top, Math.min(1,y/5.5));
        colors.push(c.r,c.g,c.b);
      }
      geom.setAttribute('color',new Float32BufferAttribute(colors,3));
      group.add(new Mesh(geom,new MeshBasicMaterial({vertexColors:true})));
      const lines=[], lc=[];
      const low=new Color('#415843'), high=new Color('#b1d677');
      const add = (x,z) => {
        const y=height(x,z);
        const c=low.clone().lerp(high,Math.min(1,y/4.7));
        lines.push(x,y+.028,z);lc.push(c.r,c.g,c.b);
      };
      for (let z=-6;z<=6.01;z+=.21) for(let x=-8;x<7.96;x+=.16) { add(x,z);add(Math.min(8,x+.16),z); }
      for (let x=-8;x<=8.01;x+=.40) for(let z=-6;z<5.96;z+=.15) { add(x,z);add(Math.min(6,z+.15),z); }
      const grid = new BufferGeometry();
      grid.setAttribute('position',new Float32BufferAttribute(lines,3));
      grid.setAttribute('color',new Float32BufferAttribute(lc,3));
      group.add(new LineSegments(grid,new LineBasicMaterial({vertexColors:true,transparent:true,opacity:.72})));
      const points = [];
      for (let i=0;i<=55;i++) {
        const t=i/55, x=-7.3+14.2*t, z=3.3-6.4*t+1.8*Math.sin(t*Math.PI*3.1);
        points.push(new Vector3(x,height(x,z)+.095,z));
      }
      const route = new CatmullRomCurve3(points);
      group.add(new Mesh(new TubeGeometry(route,92,.023,5,false),new MeshBasicMaterial({color:'#e1ff85'})));
      [.04,.39,.72,.96].forEach(t=>{
        const marker=new Mesh(new SphereGeometry(.105,12,8),new MeshBasicMaterial({color:'#f0ffbd'}));
        marker.position.copy(route.getPoint(t));marker.position.y+=.055;group.add(marker);
      });
      const pin = new Mesh(new SphereGeometry(.17,12,8),new MeshBasicMaterial({color:'#d8fa7b'}));
      group.add(pin);

      function render(now=0) {
        frame=0;
        if (!renderer || document.hidden || !visible) return;
        if (mq.matches) { sx=0; sy=0; }
        else { sx+=(px-sx)*.075; sy+=(py-sy)*.075; }
        group.rotation.y=sx*.27;
        group.rotation.x=sy*.10;
        pin.position.copy(route.getPoint(mq.matches ? .62 : (now/11500)%1));pin.position.y+=.13;
        renderer.render(scene,camera);
        if (!mq.matches) frame=requestAnimationFrame(render);
      }
      function request() { if (!frame && visible && !document.hidden) frame=requestAnimationFrame(render); }
      function resize() {
        const w=area.clientWidth,h=area.clientHeight;
        if(!w||!h) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
        renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();request();
      }
      new ResizeObserver(resize).observe(area);
      observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)request();},{rootMargin:'50px'});
      observer.observe(area);
      area.addEventListener('pointermove',e=>{
        if(e.pointerType!=='mouse')return;
        const box=area.getBoundingClientRect();px=(e.clientX-box.left)/box.width*2-1;py=(e.clientY-box.top)/box.height*2-1;
      });
      area.addEventListener('pointerleave',()=>{px=py=0;});
      mq.addEventListener('change',request);document.addEventListener('visibilitychange',request);
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();area.classList.remove('is-webgl');visible=false;observer.disconnect();if(frame)cancelAnimationFrame(frame);});
      resize();area.classList.add('is-webgl');
    } catch(error) {
      // Photography and guide links do not depend on WebGL.
      canvas.hidden=true;
    }
  }
  if ('IntersectionObserver' in window) {
    const starter=new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting) { starter.disconnect();init(); }
    },{rootMargin:'130px'});
    starter.observe(area);
  }
}
