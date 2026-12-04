(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const data = JSON.parse($('#field-data').textContent);
  const state = window.fieldAtlas;
  if (!state) return;
  const world = $('.world');
  const reading = $('.field-reading');
  const map = $('.field-coast');
  const heading = $('#field-heading');
  const story = $('#field-story');
  const tip = $('#field-tip');
  const chapters = $('#field-chapters');
  const instrument = $('#field-instrument');
  const stopBar = $('#field-stops');
  const steps = $('.field-steps');
  const prev = $('#field-prev');
  const next = $('#field-next');
  const photo = $('#world-photo');
  const coordinate = $('#world-coordinate');
  const credits = $('#field-credit');
  const overview = $('#field-overview');
  const guide = $('#world-guide');
  const track = $('.field-track');
  const glyph = $('.field-vehicle');
  const travelled=track.cloneNode();
  travelled.setAttribute('class','field-travelled');
  travelled.setAttribute('pathLength','1');
  travelled.setAttribute('stroke-dasharray','0 1');
  track.after(travelled);
  const arrivalMarker=$('.night-arrival-anchor');
  const coastSheet=$('.field-coast-sheet');
  let arrivalMotion;
  const stops = [...map.querySelectorAll('[data-coast-dot]')];
  const stationIds = ['hamnoy','sakrisoy','reine','a'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let currentPlace;
  let activeStation = -1;
  let position = 0;
  let driving = 0;
  let distances;
  function trackMarks() {
    const length=track.getTotalLength();
    return stops.map((dot,i)=>{
      if(i===0) return 0;
      if(i===stops.length-1) return length;
      const x=+dot.getAttribute('cx'), y=+dot.getAttribute('cy');
      let nearest=0, best=Infinity;
      for(let j=0;j<=560;j++){
        const point=track.getPointAtLength(j*length/560);
        const error=(point.x-x)**2+(point.y-y)**2;
        if(error<best){best=error;nearest=j*length/560;}
      }
      return nearest;
    });
  }
  function advance(value){
    position=value;
    const point=track.getPointAtLength(value);
    glyph.setAttribute('cx',point.x);
    glyph.setAttribute('cy',point.y);
    const last=distances?.at(-1);
    travelled.setAttribute('stroke-dasharray',(last?Math.min(1,value/last):0)+' 1');
  }
  function chapterEntries(place, rows) {
    const full=new URL(place.link.href);
    if(place.id==='norway' && activeStation>=0) full.searchParams.set('atlas',stationIds[activeStation]);
    full.hash=place.id==='norway'?'no-route':'';
    guide.href=full.href;
    chapters.replaceChildren(...rows.map(([label,anchor],i)=>{
      const li=document.createElement('li');
      const link=document.createElement('a');
      const marker=document.createElement('small');
      const href=new URL(full.href);
      href.hash=anchor;
      marker.textContent=String(i+1).padStart(2,'0');
      link.href=href.href;
      link.append(marker,label);
      const arrow=document.createElement('span');
      arrow.setAttribute('aria-hidden','true');
      arrow.textContent='↗';
      link.append(arrow);
      li.append(link);
      return li;
    }));
  }
  function changeStation(i, {writeLocation=true, instant=false, trigger}={}) {
    if(i<0 || i>=data.coast.length || activeStation===i) return;
    activeStation=i;
    const [name,roman,src,alt,credit,text,advice]=data.coast[i];
    $('#world-status').textContent='E10 / '+name;
    $('#world-seq').textContent=String(i+1).padStart(2,'0')+' / 04';
    $('#field-heading').textContent=name;
    $('#field-story').textContent=text;
    tip.textContent=advice;
    tip.hidden=false;
    photo.src=src;
    photo.alt=alt;
    credits.textContent='实拍 · '+credit;
    coordinate.hidden=true;
    $('.field-chapter-kicker').textContent='停靠站 '+String(i+1).padStart(2,'0')+' / '+roman;
    stopBar.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
    stops.forEach((dot,j)=>dot.classList.toggle('is-current',j===i));
    prev.disabled=i===0;
    next.disabled=i===data.coast.length-1;
    prev.textContent=i===0?'已到首站':'← '+data.coast[i-1][0];
    next.textContent=i===data.coast.length-1?'已到终点':'下一站：'+data.coast[i+1][0]+' →';
    // Move focus only if the activation disabled the button that held it.
    if(trigger?.disabled && document.activeElement===trigger) stopBar.querySelectorAll('button')[i].focus({preventScroll:true});
    $('#world-announcement').textContent='罗弗敦 E10：第 '+(i+1)+' 站，'+name;
    if(writeLocation) history.replaceState(history.state,'','#place-norway/'+stationIds[i]);
    chapterEntries(currentPlace,data.places.norway[2]);
    cancelAnimationFrame(driving);
    const target=distances[i];
    if(instant || motion.matches) { advance(target);return;}
    const from=position, started=performance.now();
    function move(now){
      const t=Math.min(1,(now-started)/680);
      advance(from+(target-from)*t*t*(3-2*t));
      if(t<1) driving=requestAnimationFrame(move);
    }
    driving=requestAnimationFrame(move);
  }

  data.coast.forEach(([name],i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=name;
    button.dataset.station=stationIds[i];
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click',()=>changeStation(i));
    stopBar.append(button);
    stops[i].addEventListener('click',()=>changeStation(i));
    const label=document.createElementNS('http://www.w3.org/2000/svg','text');
    const left=i===2;
    label.setAttribute('x',Number(stops[i].getAttribute('cx'))+(left?-13:13));
    label.setAttribute('y',Number(stops[i].getAttribute('cy'))+4);
    label.setAttribute('text-anchor',left?'end':'start');
    label.setAttribute('class','field-stop-label');
    label.textContent=String(i+1).padStart(2,'0')+' · '+name;
    label.addEventListener('click',()=>changeStation(i));
    glyph.before(label);
  });
  prev.addEventListener('click',()=>changeStation(activeStation-1,{trigger:prev}));
  next.addEventListener('click',()=>changeStation(activeStation+1,{trigger:next}));
  overview.addEventListener('click',()=>{
    state.overview();
    world.querySelector('[data-enter-overview]').focus({preventScroll:true});
  });
  document.querySelector('[data-enter-overview]').addEventListener('click',()=>{
    state.overview();
  });

  const chaptersOnMap = {
    jiuzhaigou:{
      title:'Y 字三沟 · 路线示意，不代表方位',
      options:[['则查洼沟','长海和五彩池，在这条高海拔支线上。'],['日则沟','五花海、珍珠滩与沿线栈道，按景区当日安排走。'],['树正沟','进出主沟。用诺日朗作分岔参考，再看树正群海、芦苇海。']],
      shape:true
    },
    linzhi:{
      title:'花期先后 · 往年大致顺序',
      options:[['早段','先看波密河谷。不要把往年日期当成当年预报。'],['中段','把嘎拉村与索松村放在同一段旅程里比较。'],['晚段','再看工布江达和巴松措一带较晚的花期，出发前核对当年信息。']]
    },
    switzerland:{
      title:'经典铁路环线 · 摘要，非时刻表',
      options:[['卢塞恩','苏黎世进，先到湖区；下一段经龙疆到因特拉肯。'],['因特拉肯','以这里为换乘点，再看少女峰与劳特布龙嫩，按天气取舍。'],['采尔马特','走到马特洪峰一段；再向蒙特勒、日内瓦方向安排离境。']]
    },
  };
  function showInstrument(key){
    instrument.replaceChildren();
    const spec=chaptersOnMap[key];
    instrument.hidden=!spec;
    if(!spec)return;
    const title=document.createElement('strong');
    title.textContent=spec.title;
    const buttons=document.createElement('div');
    buttons.className=spec.shape?'branch-buttons':'ribbon-buttons';
    buttons.setAttribute('role','group');
    buttons.setAttribute('aria-label',spec.title);
    const note=document.createElement('p');
    note.setAttribute('role','status');
    const options=spec.options.map(([label,summary],i)=>{
      const button=document.createElement('button');
      button.type='button';
      button.textContent=label;
      button.addEventListener('click',()=>choose(i));
      buttons.append(button);
      return button;
    });
    function choose(index){
      options.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
      note.textContent=spec.options[index][1];
    }
    if(spec.shape){
      const ns='http://www.w3.org/2000/svg';
      const outline=document.createElementNS(ns,'svg');
      outline.setAttribute('viewBox','0 0 100 74');
      outline.setAttribute('aria-hidden','true');
      const line=document.createElementNS(ns,'path');
      line.setAttribute('d','M9 10L50 40 91 10 M50 40V65');
      outline.append(line);
      buttons.prepend(outline);
    }
    instrument.append(title,buttons,note);
    choose(spec.shape?2:0);
  }

  function alignLanding(point){
    const target=glyph.getBoundingClientRect();
    const sheet=coastSheet.getBoundingClientRect();
    if(!target.width || !sheet.width) return;
    const cx=target.left+target.width/2, cy=target.top+target.height/2;
    const dx=Math.max(-sheet.width*.48,Math.min(sheet.width*.48,point.x-cx));
    const dy=Math.max(-sheet.height*.48,Math.min(sheet.height*.48,point.y-cy));
    coastSheet.style.transformOrigin=(cx-sheet.left)+'px '+(cy-sheet.top)+'px';
    world.classList.add('atlas-aligning');
    arrivalMarker.style.transform='translate('+point.x+'px,'+point.y+'px)';
    arrivalMarker.hidden=false;
    arrivalMotion=coastSheet.animate([
      {transform:'translate('+dx+'px,'+dy+'px) scale(.87)'},
      {transform:'translate(0,0) scale(1)'}
    ],{duration:610,easing:'cubic-bezier(.18,.72,.24,1)'});
    arrivalMotion.finished.then(()=>{
      world.classList.remove('atlas-aligning');
      arrivalMarker.hidden=true;
    }).catch(()=>{});
  }

  function render({phase,place,station,approach}) {
    arrivalMotion?.cancel();
    world.classList.remove('atlas-aligning');
    arrivalMarker.hidden=true;
    currentPlace=place;
    const arrived=phase==='arrived';
    const local=arrived && place.id==='norway';
    world.dataset.fieldMode=local?'local':arrived?'guide':'globe';
    map.hidden=!local;
    // The globe remains behind the local map for a crossfade, but is not interactive underneath it.
    $('.world-map').inert=local;
    $('.world-map').setAttribute('aria-hidden',String(local));
    reading.hidden=!arrived;
    showInstrument(arrived ? place.id : null);
    overview.hidden=!arrived;
    coordinate.hidden=false;
    stopBar.hidden=!local;
    steps.hidden=!local;
    tip.hidden=true;
    activeStation=-1;
    cancelAnimationFrame(driving);
    if(!arrived){
      if(phase==='overview'){
        const first=place.id==='yading';
        $('.field-feature strong').textContent=first?'从横断雪山，飞往北大西洋。':'下一段旅程，从地图上挑。';
        $('.field-feature p').textContent=first?'落地雷讷后，沿海岸公路走到尽头。也可以直接在地图上选别处。':'继续转动地球，或者用搜索直接找到一份攻略。';
      }
      return;
    }
    if(local){
      distances ||= trackMarks();
      const selected=stationIds.indexOf(station);
      changeStation(selected<0?2:selected,{writeLocation:true,instant:true});
      if(approach && !motion.matches) alignLanding(approach);
    }else{
      const [title,intro,sections]=data.places[place.id];
      $('.field-chapter-kicker').textContent='旅行攻略 / '+place.number;
      heading.textContent=title;
      story.textContent=intro;
      chapterEntries(place,sections);
    }
  }
  addEventListener('field-atlas',e=>render(e.detail));
  render(state.current());

  const search = $('#field-search');
  const resultCount = $('#field-count');
  const placeList = [...document.querySelectorAll('.world-option')];
  $('.field-find').hidden=false;
  function filter(){
    const q=search.value.trim().toLocaleLowerCase();
    let count=0;
    for(const entry of placeList){
      const text=[entry.textContent,entry.dataset.region,entry.dataset.anchor,entry.dataset.summary,...data.places[entry.dataset.place][2].map(x=>x[0])].join(' ');
      entry.parentElement.hidden=!text.toLocaleLowerCase().includes(q);
      if(!entry.parentElement.hidden)count++;
    }
    $('.world-list').classList.toggle('field-results',Boolean(q));
    resultCount.textContent=count ? count+' 个目的地' : '没找到，试试别的地名或关键词';
  }
  placeList.forEach(entry=>{
    const direct=document.createElement('a');
    direct.href=entry.href;
    direct.className='field-direct';
    direct.setAttribute('aria-label','直接阅读'+entry.querySelector('span').textContent+'攻略');
    direct.textContent='读攻略 ↗';
    entry.after(direct);
  });
  search.addEventListener('input',filter);
  search.addEventListener('keydown',event=>{
    if(event.key==='Escape' && search.value){search.value='';filter();}
    if(event.key==='Enter'){
      const first=placeList.find(link=>!link.parentElement.hidden);
      if(first){event.preventDefault();first.focus();first.click();}
    }
  });
  filter();
})();
