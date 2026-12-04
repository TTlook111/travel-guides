(() => {
  'use strict';
  const $ = (q, root = document) => root.querySelector(q);
  const all = (q, root = document) => [...root.querySelectorAll(q)];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const set = (root, q, value) => { $(q, root).textContent = value; };
  const checked = (buttons, index) => buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
  const ns = 'http://www.w3.org/2000/svg';
  function svg(name, attrs, label) {
    const node = document.createElementNS(ns, name);
    Object.entries(attrs).forEach(([k,v]) => node.setAttribute(k, v));
    if(label) node.textContent = label;
    return node;
  }
  function createShotSwitcher(figure, caption){
    const past = $('img', figure);
    const next = past.cloneNode();
    next.removeAttribute('src'); next.loading='eager'; next.removeAttribute('width'); next.removeAttribute('height');
    next.hidden = true; next.style.cssText='z-index:1';next.style.display='none';figure.prepend(next);
    let front=past, standby=next, generation=0;
    return function show(src, alt, credit){
      const stamp=++generation;
      if(front.getAttribute('src')===src){front.alt=alt;caption.textContent=credit;return;}
      standby.style.display='none';standby.classList.remove('exp-shot-ready');standby.hidden=true;
      standby.onload=()=>{
        if(stamp!==generation)return;
        front.style.zIndex='0';front.setAttribute('aria-hidden','true');
        standby.hidden=false;standby.style.display='block';standby.style.zIndex='1';standby.alt=alt;standby.removeAttribute('aria-hidden');
        if(!motion.matches)standby.classList.add('exp-shot-ready');
        caption.textContent=credit;
        [front,standby]=[standby,front];
      };
      standby.onerror=()=>{if(stamp===generation)caption.textContent='照片暂不可用';};
      standby.src=src;
    };
  }
  function compareProfile(){
    const root=$('[data-alpine]');
    if(!root)return;
    const values=JSON.parse($('#alpine-data').textContent);
    const buttons=all('[data-alpine-mode]',root);
    const chart=$('[data-alpine-chart]',root);
    const photo=createShotSwitcher($('.ya-route-photo',root),$('[data-alpine-photo]',root));
    const h=e=>206-(e-3700)*.152;
    function renderProfile(setup){
      const view=svg('svg',{viewBox:'0 0 490 248',role:'img','aria-label':setup.label+'海拔示意，'+setup.points.join('、')+'，最高约'+setup.peak+'米'});
      [3900,4200,4500,4700].forEach(e=>{
        const y=h(e);
        view.append(svg('line',{x1:49,x2:475,y1:y,y2:y}),svg('text',{x:3,y:y+4},e+''));
      });
      const dots=setup.line.map(([x,y])=>[68+(x/Math.max(1,setup.line.length-1))*372,h(y)]);
      const road=dots.map(([x,y],i)=>(i?'L':'M')+x+','+y).join(' ');
      view.append(svg('path',{d:road+' L'+dots.at(-1)[0]+',220 L'+dots[0][0]+',220 Z',class:'profile-band'}));
      view.append(svg('path',{d:road,pathLength:1,class:'profile-stroke'}));
      dots.forEach(([x,y],i)=>view.append(
        svg('circle',{cx:x,cy:y,r:6,class:'peak-marker'}),
        svg('text',{x,y:238,'text-anchor':i===0?'start':i===dots.length-1?'end':'middle'},setup.points[i])
      ));
      chart.replaceChildren(view);
    }
    function select(index){
      const v=values[index];checked(buttons,index);renderProfile(v);
      set(root,'[data-peak]',v.peak);set(root,'[data-endpoint]',v.endpoint);set(root,'[data-alpine-title]',v.title);
      set(root,'[data-alpine-description]',v.desc);set(root,'[data-alpine-walk]',v.walk);set(root,'[data-alpine-duration]',v.duration);
      const asset=v.file==='milk.webp'&&matchMedia('(max-width:640px)').matches?'milk-compact.webp':v.file;
      photo('../assets/expedition/'+asset,v.alt,v.photo);
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>select(i)));
    select(0);
  }
  function driveCoast(){
    const root=$('[data-coast]');
    if(!root)return;
    const days=JSON.parse($('#coast-data').textContent);
    const range=$('#coast-range',root), path=$('.sea-road',root), mark=$('.sea-cursor',root);
    const buttons=all('[data-coast-stop]',root), dots=all('[data-coast-dot]',root);
    const photo=createShotSwitcher($('.sea-photo',root),$('[data-coast-credit]',root));
    const pathLength=path.getTotalLength();
    if(!pathLength)return;
    const stops=dots.map((dot,i)=>{
      if(i===0)return 0;
      if(i===dots.length-1)return pathLength;
      let best=Infinity, m=0;
      const x=+dot.getAttribute('cx'), y=+dot.getAttribute('cy');
      for(let j=0;j<=440;j++){
        const d=j*pathLength/440,pt=path.getPointAtLength(d),diff=(pt.x-x)**2+(pt.y-y)**2;
        if(diff<best){best=diff;m=d;}
      }
      return m;
    });
    let active=-1;
    function update(progress){
      const unit=progress/100,left=Math.min(2,Math.floor(unit)),fraction=unit-left;
      const d=stops[left]+fraction*(stops[left+1]-stops[left]),point=path.getPointAtLength(d);
      mark.setAttribute('cx',point.x);mark.setAttribute('cy',point.y);
      path.setAttribute('stroke-dasharray',Math.min(1,d/pathLength)+' 1');
      range.value=String(progress);
      const i=Math.round(unit);
      if(i===active)return;
      active=i;const [name,roman,src,alt,credit,story,tip]=days[i];
      checked(buttons,i);
      range.setAttribute('aria-valuetext','第 '+(i+1)+' 站 '+name);
      set(root,'[data-coast-index]','0'+(i+1)+' / '+roman);
      set(root,'[data-coast-camera]','0'+(i+1)+' / CAM');
      set(root,'[data-coast-name]',name);set(root,'[data-coast-description]',story);set(root,'[data-coast-advice]',tip);
      photo(src,alt,'实拍 · '+credit);
    }
    range.addEventListener('input',()=>update(+range.value));
    range.addEventListener('keydown',e=>{
      const i=Math.round(+range.value/100);
      if(['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(e.key)){
        e.preventDefault();update(100*Math.max(0,Math.min(3,i+(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1))));
      }
    });
    buttons.forEach((b,i)=>b.addEventListener('click',()=>update(i*100)));
    update(+range.value);
  }
  function readingNav(){
    const rail=$('.subnav'),links=all('.subnav [data-spy]');
    if(!rail||!links.length)return;
    const headings=links.map(a=>document.getElementById(a.dataset.spy));
    const end=$('.journey-cross');
    let frame=0,old=-1;
    function recalc(){
      frame=0;
      const top=rail.getBoundingClientRect().bottom+46;
      const i=headings.findLastIndex(h=>h&&h.getBoundingClientRect().top<=top);
      const start=headings[0].getBoundingClientRect().top+scrollY,bottom=end.getBoundingClientRect().top+scrollY;
      rail.style.setProperty('--j-read',Math.max(0,Math.min(1,(scrollY-start+top)/Math.max(1,bottom-start))));
      if(i===old)return;
      links.forEach((a,j)=>{a.classList.toggle('active',j===i);if(i===j)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
      const item=links[i],view=$('.subnav-inner');
      if(item&&view){
        const a=view.getBoundingClientRect(), b=item.getBoundingClientRect();
        if(b.left<a.left)view.scrollLeft-=a.left-b.left+8;
        if(b.right>a.right)view.scrollLeft+=b.right-a.right+8;
      }
      old=i;
    }
    const request=()=>{if(!frame)frame=requestAnimationFrame(recalc);};
    addEventListener('scroll',request,{passive:true});addEventListener('resize',request,{passive:true});recalc();
  }
  if(document.body.classList.contains('expedition-page')){
    compareProfile();driveCoast();readingNav();document.body.classList.add('exp-edited');
  }
})();
