(() => {
  'use strict';
  const stage=document.querySelector('.stage'), intro=document.querySelector('.intro');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const $=(q)=>document.querySelector(q);
  const unit=(x)=>Math.max(0,Math.min(1,x));
  const ease=(x)=>{x=unit(x);return x*x*(3-2*x)};
  let frame=0, lastPhase=-1;
  function updateIntro(){
    frame=0;
    const p=reduced.matches?0:unit(-intro.getBoundingClientRect().top/Math.max(1,intro.offsetHeight-stage.offsetHeight));
    const m=ease((p-.24)/.54), line=ease((p-.05)/.77);
    stage.style.setProperty('--p',p); stage.style.setProperty('--map',m);stage.style.setProperty('--inkline',line);
    const phase=reduced.matches?3:p>.78?2:p>.28?1:0;
    if(phase!==lastPhase){
      $('#shot-count').textContent=phase===1||phase===2?'02':'01';
      $('#shot-label').textContent=['下滚，让公路显影','从影像切到路线','继续滚动，开始试驾','沿 E10 直达路线'][phase];
      lastPhase=phase;
    }
  }
  function queueIntro(){if(!frame)frame=requestAnimationFrame(updateIntro)}
  addEventListener('scroll',queueIntro,{passive:true});
  addEventListener('resize',queueIntro,{passive:true});
  reduced.addEventListener('change',queueIntro);updateIntro();

  const geo=window.lofotenTerrain;
  const stops=[
    {name:'哈姆诺伊',code:'HAMNØY',src:'assets/e10/hamnoy-hd.webp',alt:'哈姆诺伊和周围的海峡',credit:'哈姆诺伊 · Henrique Pinto (CC0)',desc:'先看海峡、桥和渔村的关系，再沿 E10 向雷讷方向走。',winter:'先核对道路和停车条件，尽量在有日光时到达，不在桥面停车拍照。',summer:'从合法停车处步行到观景位置，不在窄路或桥上临停。'},
    {name:'萨克里索伊',code:'SAKRISØY',src:'assets/expedition/sakrisoy.webp',alt:'萨克里索伊岸边的黄色渔屋',credit:'萨克里索伊 · Svein-Magne Tunli (CC BY 4.0)',desc:'把这一站留给渔村：看沿岸的房屋，再往雷讷港湾走。',winter:'短停看沿岸风景；码头、路肩结冰时留在清理过的公共通道。',summer:'沿公共步道慢慢看渔村，不进入私人码头或住宅。'},
    {name:'雷讷',code:'REINE',src:'assets/e10/reine-panorama-compact.webp',alt:'远眺雷讷港湾',credit:'雷讷湾 · Siegfried Rabanser (CC BY-SA 2.0)',desc:'山脚下的红屋面对港湾。先从低处看倒影，再决定要不要安排徒步。',winter:'冬季不登雷讷布林根。可改去公路旁的 Reinehalsen 观景点，按当天路况和停车条件决定是否停留。',summer:'步道开放、无冰雪且天气合适时，再考虑雷讷布林根；不适合攀登就看公路旁的观景点。'},
    {name:'奥镇 Å',code:'Å',src:'assets/expedition/a.webp',alt:'奥镇 Å 的沿岸建筑和山海',credit:'奥镇 Å · Robert Anders (CC BY 2.0)',desc:'沿 E10 到奥镇，把最后一站留给海边村落，不用再为打卡折返。',winter:'留足返程的日光时间，出发前核对 E10 路况和开放信息。',summer:'可把公共码头和村内步行作为最后一段，按现场开放时间安排。'}
  ];
  const range=$('#route-range'),map=$('.driving-map'),trace=map.querySelector('.active-route'),pin=map.querySelector('.route-cursor');
  const length=trace.getTotalLength();
  // Use the same path for the line, cursor and station positions.
  const marks=geo.stops.map(([x,y], index)=>{
    if(index===0)return 0;if(index===stops.length-1)return length;
    let best=Infinity,at=0;
    for(let n=0;n<=240;n++){
      const t=n*length/240,v=trace.getPointAtLength(t),d=(v.x-x)**2+(v.y-y)**2;
      if(d<best){best=d;at=t;}
    }return at;
  });
  const buttons=[...document.querySelectorAll('[data-stop]')],seasons=[...document.querySelectorAll('[data-season]')];
  const imgs=[...document.querySelectorAll('.stop-media img')];
  let stop=-1,season='winter',activeImage=0,imageToken=0,pos=0,move=0,labelKey='';
  function paintPosition(t){
    pos=Math.max(0,Math.min(3,t));
    const i=Math.min(2,Math.floor(pos)),f=pos-i,travel=marks[i]+(marks[i+1]-marks[i])*f;
    const here=trace.getPointAtLength(travel);
    pin.setAttribute('cx',here.x);pin.setAttribute('cy',here.y);map.style.setProperty('--inkline',travel/length);
    window.lofotenModel?.update(here.x,here.y,stop);
  }
  function stopImage(s){
    const ticket=++imageToken;
    const prev=imgs[activeImage],next=imgs[1-activeImage];
    prev.className="";
    if(prev.getAttribute('src')===s.src){prev.alt=s.alt;next.className='queued';next.setAttribute('aria-hidden','true');$('#stop-caption').textContent=s.credit;return;}
    next.className='queued';next.setAttribute('aria-hidden','true');
    next.onload=()=>{
      if(ticket!==imageToken)return;
      next.alt=s.alt;next.removeAttribute('aria-hidden');prev.setAttribute('aria-hidden','true');next.className='arriving';
      $('#stop-caption').textContent=s.credit;
      const finish=()=>{if(ticket===imageToken){prev.className='queued';next.className='';}};
      if(reduced.matches)finish();else next.addEventListener('animationend',finish,{once:true});
      activeImage=1-activeImage;
    };
    next.onerror=()=>{if(ticket===imageToken)$('#stop-caption').textContent='照片暂不可用';};
    next.src=s.src;
  }
  function select(i){
    i=Math.round(Math.max(0,Math.min(3,i)));
    if(stop===i)return;
    stop=i;
    const s=stops[i];
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.stop===i)));
    $('#route-ordinal').textContent=String(i+1).padStart(2,'0')+' / 04';
    range.setAttribute('aria-valuetext','第 '+(i+1)+' 站：'+s.name);
    $('#stop-code').textContent=String(i+1).padStart(2,'0')+' / '+s.code;
    $('#stop-title').textContent=s.name;$('#stop-desc').textContent=s.desc;$('#stop-season').textContent=s[season];
    $('#stop-prev').disabled=i===0;$('#stop-next').disabled=i===3;
    $('#route-status').textContent='第 '+(i+1)+' 站，'+s.name;
    stopImage(s);
    const x=parseFloat(pin.getAttribute('cx')),y=parseFloat(pin.getAttribute('cy'));
    window.lofotenModel?.update(x,y,stop);
  }
  function jump(i){
    const allowed=Math.max(0,Math.min(3,i));
    if(move)cancelAnimationFrame(move);move=0;
    range.value=String(allowed*100);select(allowed);
    if(reduced.matches){paintPosition(allowed);return;}
    const start=pos,time=performance.now();
    function travel(now){
      const p=unit((now-time)/480);
      paintPosition(start+(allowed-start)*ease(p));
      if(p<1)move=requestAnimationFrame(travel);else move=0;
    }
    move=requestAnimationFrame(travel);
  }
  buttons.forEach(b=>b.addEventListener('click',()=>jump(+b.dataset.stop)));
  $('#stop-prev').addEventListener('click',()=>jump(stop-1));$('#stop-next').addEventListener('click',()=>jump(stop+1));
  range.addEventListener('input',()=>{
    if(move)cancelAnimationFrame(move);move=0;
    const t=+range.value/100;paintPosition(t);select(t);
  });
  range.addEventListener('change',()=>jump(Math.round(+range.value/100)));
  range.addEventListener('keydown',e=>{
    const target={ArrowLeft:stop-1,ArrowDown:stop-1,ArrowRight:stop+1,ArrowUp:stop+1,Home:0,End:3}[e.key];
    if(target===undefined)return;
    e.preventDefault();jump(target);
  });
  seasons.forEach(b=>b.addEventListener('click',()=>{
    season=b.dataset.season;seasons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $('#stop-season').textContent=stops[stop][season];
    $('#route-status').textContent=stops[stop].name+'，'+b.textContent+'建议已更新。';
  }));
  reduced.addEventListener('change',()=>{if(reduced.matches)jump(stop);});
  const modes=[...document.querySelectorAll('[data-mode][aria-pressed]')];
  const stage3=$('.terrain-three'),note=$('#terrain-state'),rot=$('.terrain-orientation');
  let requestedMode='relief',loading=null;
  function display(mode){
    map.dataset.mode=mode;stage3.hidden=mode!=='3d';rot.hidden=mode!=='3d';
    modes.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    if(mode==='3d'){
      window.lofotenModel?.show();
      window.lofotenModel?.update(+pin.getAttribute('cx'),+pin.getAttribute('cy'),stop);
    } else window.lofotenModel?.hide();
  }
  function getModel(){
    if(window.initLofotenTerrain)return Promise.resolve();
    if(!loading)loading=new Promise((ok,fail)=>{
      const script=document.createElement('script');script.src='assets/e10/terrain3d.bundle.js';
      script.onload=ok;script.onerror=fail;document.head.append(script);
    });
    return loading;
  }
  modes.forEach(b=>b.addEventListener('click',async()=>{
    const mode=b.dataset.mode;requestedMode=mode;
    if(mode!=='3d'){note.textContent='';display(mode);return;}
    note.textContent='加载立体地形…';
    try{
      await getModel();
      if(requestedMode!=='3d')return;
      if(!window.lofotenModel)window.lofotenModel=window.initLofotenTerrain(stage3,rot,geo,stops,jump,()=>{
        requestedMode='relief';display('relief');note.textContent='立体地形不可用，已切回浮雕。';
      });
      display('3d');note.textContent='';
    }catch{
      if(requestedMode!=='3d')return;
      note.textContent='设备暂不支持立体地形，已保留平面地图。';display('relief');
    }
  }));
  paintPosition(0);select(0);
  document.body.classList.remove('js-disabled');
})();
