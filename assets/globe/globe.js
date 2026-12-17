(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const motion = window.gsap;
  const moduleURL = new URL('orbital-renderer.js?v=voyage',document.currentScript.src);
  const three = location.protocol==='file:' ? Promise.resolve(null) : import(moduleURL).catch(()=>null);
  const canvas = $('#world-canvas');
  const viewport = $('#world-viewport');
  const mapElement=$('.world-map');
  const peek=$('#atlas-peek');
  const peekImage=peek.querySelector('img');
  const peekGuide=$('#atlas-peek-guide');
  const peekGo=$('#atlas-peek-go');
  const peekClose=$('#atlas-peek-close');
  const scrim=$('.peek-scrim');
  // On a touch screen the postcard is a modal bottom sheet: scrim, dialog role, focus trap.
  const modalPreview = () => innerWidth<=700 || coarse.matches;
  const peekControls = () => [...peek.querySelectorAll('button,a[href]')].filter(el=>!el.hidden);
  const coarse=matchMedia('(hover: none)');
  let previewPlace=null, previewAnchor=null, peekTimer=0, dismissTimer=0, photoTicket=0;
  let suppressFocus=false, tappedPreview=false;
  const coordinates = $('#world-coordinate');
  const skip = $('#world-skip-flight');
  const landing = $('.landing-rings');
  const landingRings = [...landing.querySelectorAll('circle')];
  const flightLine = $('.flight-route');
  const drawnLine = $('.flight-drawn');
  const aircraft = $('.flight-plane');
  const flightTail = $('.flight-tail');
  const readout = $('.night-flight-readout');
  const placeLinks = [...document.querySelectorAll('.world-option')];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const radians = Math.PI / 180;
  const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
  const mix = (a,b,t) => a+(b-a)*t;
  const cubic = t => t*t*(3-2*t);
  const dot = (a,b) => a.reduce((sum,n,i) => sum + n*b[i],0);
  const vector = (lat,lon) => [Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
  const wrapDelta = (a,b) => Math.atan2(Math.sin(b-a),Math.cos(b-a));
  const initialView = {lat:38*radians,lon:59*radians,zoom:1};
  const tour = ['yading','norway','greece','switzerland','xinjiang','yili','ali','linzhi','meili','yuanyang','jiuzhaigou','ejina','mohe'];
  const places = new Map(placeLinks.map(link => {
    const {place,lat,lon,...content} = link.dataset;
    const id = place;
    const coordinates = {lat:+lat*radians,lon:+lon*radians};
    return [id,{id,link,name:link.querySelector('span').textContent,number:link.querySelector('small').textContent,
      ...coordinates,vector:vector(coordinates.lat,coordinates.lon),...content}];
  }));
  const pinFragment = document.createDocumentFragment();
  places.forEach(place => {
    const pin = document.createElement('button');
    const label = document.createElement('span');
    pin.type = 'button';
    pin.className = 'world-pin';
    pin.hidden = true;
    pin.dataset.label = 'off';
    pin.setAttribute('aria-label', '探索'+place.name);
    label.textContent = place.name;
    pin.append(label);
    pin.dataset.destination=place.id;
    pin.setAttribute('aria-controls','atlas-peek');
    pin.setAttribute('aria-expanded','false');
    let touchPress=false;
    pin.addEventListener('pointerdown',e=>{touchPress=e.pointerType==='touch';});
    pin.addEventListener('pointerenter',e=>{
      if(e.pointerType==='touch' || coarse.matches || flight) return;
      clearTimeout(dismissTimer);
      clearTimeout(peekTimer);
      peekTimer=setTimeout(()=>showPreview(place,pin),145);
    });
    pin.addEventListener('pointerleave',()=>{clearTimeout(peekTimer);if(previewPlace===place) scheduleDismiss();});
    pin.addEventListener('focus',()=>{
      if(!suppressFocus && pin.matches(':focus-visible') && !flight) showPreview(place,pin);
    });
    pin.addEventListener('keydown',e=>{
      if(e.key==='Tab' && !e.shiftKey && previewPlace===place && !peek.hidden){
        e.preventDefault();
        peekGo.focus({preventScroll:true});
      }
    });
    pin.addEventListener('blur',()=>{if(previewPlace===place)scheduleDismiss();});
    pin.addEventListener('click',e=>{
      const touch=e.pointerType==='touch' || (e.detail>0 && (touchPress || coarse.matches));
      touchPress=false;
      if(touch){
        if(previewPlace!==place)showPreview(place,pin,true);
        return;
      }
      select(place);
    });
    pinFragment.append(pin);
    place.pin = pin;
  });
  const regionMembers = new Set(['yading','meili','jiuzhaigou','linzhi','yuanyang']);
  const cluster = document.createElement('button');
  cluster.type='button';
  cluster.className='world-cluster';
  cluster.hidden=true;
  cluster.textContent='横断山脉及周边 · 5';
  cluster.setAttribute('aria-label','放大横断山脉及周边，查看 5 个目的地');
  cluster.addEventListener('click',()=>{
    closePreview();
    zoomGoal=null;
    coast=null;
    const target={lat:31*radians,lon:101*radians,zoom:1.48};
    if(reduceMotion.matches) view=target;
    else coast={start:{...view},target,begin:performance.now(),ms:540};
    requestDraw();
  });
  $('#world-pins').append(pinFragment,cluster);
  // Cached label boxes follow the webfont once it lands.
  document.fonts?.ready.then(()=>{
    places.forEach(place=>{place.labelW=0;place.labelH=0;});
    requestDraw();
  });

  let view = {...initialView};
  let active = places.get('yading');
  let route = null;
  let flight = null;
  let touchdown = 0;
  let drag = null;
  let pinch = null;
  let zoomGoal = null;
  let coast = null;
  let lastTick = 0;
  const pointers = new Map();
  let frame = 0;
  let width = 0, height = 0, size = 0;
  let detailPending = false, detailActive = false;
  let detailSize = 0;
  const attemptedDetail = new Set();
  const SLOTS = ['earth','detail','landmask','relief','night','clouds'];
  // A world-space sun: the lit hemisphere stays put while the globe turns under it.
  const SUN = vector(28*radians, 32*radians);
  const RELIEF_TEXEL = [1/2048, 1/1024];
  const AUX_LAYERS = [
    {slot:'landmask', key:'land', src:'assets/globe/layers/landmask-2048.webp'},
    {slot:'relief', key:'relief', src:'assets/globe/layers/relief-2048.webp'},
    {slot:'night', key:'night', src:'assets/globe/layers/night-4096.webp'},
    {slot:'clouds', key:'clouds', src:'assets/globe/layers/clouds-2048.webp'}
  ];
  const fadeState = {detail:0, land:0, relief:0, night:0, clouds:0};
  const fades = new Map();
  let density = 1;
  function fadeTo(key, to, ms=600) {
    fades.set(key, {from:fadeState[key], to, begin:performance.now(), ms});
    requestDraw();
  }
  function stepFades(now) {
    if(!fades.size) return;
    for(const [key,fade] of fades){
      const t=clamp((now-fade.begin)/fade.ms,0,1);
      fadeState[key]=mix(fade.from,fade.to,cubic(t));
      if(t>=1){
        fades.delete(key);
        if(key==='detail' && detailActive) renderer.release('earth');
      }
    }
    requestDraw();
  }
  function loadAux(index=0) {
    if(!ready || index>=AUX_LAYERS.length) return;
    const {slot,key,src}=AUX_LAYERS[index];
    const image=new Image();
    image.decoding='async';
    image.onload=()=>{
      if(!ready) return;
      if(renderer.upload(image,slot)) fadeTo(key,1);
      loadAux(index+1);
    };
    image.onerror=()=>loadAux(index+1);
    image.src=src;
  }
  const earthRadius = zoom => size*.486*zoom;
  let renderer = null;
  let ready = false;

  const world = $('.world');
  const getHash = () => location.hash.slice(7).split('/');
  let focused = false;
  function notify(phase,approach=null) {
    world.dataset.fieldPhase=phase;
    world.classList.toggle('arrival-sequence',phase==='arrived' && Boolean(approach));
    readout.hidden=phase!=='flight';
    window.dispatchEvent(new CustomEvent('field-atlas',{detail:{phase,place:active,station:focused && active.id==='norway' ? getHash()[1] : undefined,approach}}));
  }
  const nextPlace = () => places.get(tour[(tour.indexOf(active.id)+1)%tour.length]);
  function updatePass() {
    places.forEach(place => {
      if(place===active) place.link.setAttribute('aria-current','true');
      else place.link.removeAttribute('aria-current');
      place.pin.setAttribute('aria-pressed', String(place===active));
    });
    const photo = $('#world-photo');
    if (photo.getAttribute('src') !== active.photo) photo.src = active.photo;
    photo.alt = active.name + ' · ' + active.credit;
    $('#field-credit').textContent=active.credit==='攻略配图'?'攻略配图 · 非现场定位':active.credit;
    $('#world-name').textContent = active.name;
    $('#world-region').textContent = active.region;
    $('#world-summary').textContent = active.summary;
    coordinates.href=active.source;
    coordinates.firstChild.textContent='标注：'+active.anchor+' ';
    coordinates.title=(active.lat/radians).toFixed(5)+'° N, '+(active.lon/radians).toFixed(5)+'° E · 核对坐标来源';
    $('#world-seq').textContent = active.number+' / '+places.size;
    $('#world-guide').href = active.link.href;
    const next = $('#world-next');
    next.href = nextPlace().link.href;
    next.setAttribute('aria-label','飞往'+nextPlace().name);
    next.firstChild.textContent='飞往'+nextPlace().name+' ';
    next.hidden=focused && active.id==='norway';
  }

  function basis() {
    const {lat,lon} = view;
    return {front:vector(lat,lon),east:[-Math.sin(lon),0,Math.cos(lon)],north:[-Math.sin(lat)*Math.cos(lon),Math.cos(lat),-Math.sin(lat)*Math.sin(lon)]};
  }
  function project(point,axes,radius) {
    const x = dot(point,axes.east);
    const y = dot(point,axes.north);
    const z = dot(point,axes.front);
    const hiddenByEarth = z<0 && (x*x+y*y)<1;
    return {x:width/2+x*radius,y:height/2-y*radius,z,hiddenByEarth};
  }
  function sightline(place) {
    const zoom = innerWidth<=700 ? 1.08 : 1.18;
    return {lat:clamp(place.lat - 4*radians,-1.45,1.45),lon:place.lon + 10*radians,zoom};
  }
  function greatCircle(start,to) {
    const initialAltitude=Math.hypot(...start);
    const a=start.map(n=>n/initialAltitude), b=to.vector;
    const arc=Math.acos(clamp(dot(a,b),-1,1));
    const height=clamp(arc*.23,.016,.245);
    return {progress:0,arc,pointAt(t){
      const sine=Math.sin(arc);
      const surface=sine>1e-6 ? a.map((n,i)=>(Math.sin((1-t)*arc)*n+Math.sin(t*arc)*b[i])/sine) : a;
      const altitude=1+(initialAltitude-1)*(1-t)+height*Math.sin(Math.PI*t);
      return surface.map(n=>n*altitude);
    }};
  }
  function select(place) {
    closePreview();
    zoomGoal=null;
    coast=null;
    stopFlightMotion();
    if (active===place) {
      if (flight) finishFlight();
      if(focused) return;
      focused=true;
      history.replaceState(history.state,'','#place-'+place.id);
      view=sightline(place);
      finishFlight();
      updatePass();
      return;
    }
    const from=active;
    const divert = flight && route;
    const departure = divert ? route.pointAt(route.progress) : from.vector;
    active = place;
    focused=true;
    updatePass();
    history.replaceState(history.state,'','#place-'+place.id);
    route = greatCircle(departure,place);
    touchdown=0;
    $('#world-leg').textContent = (divert?'途中改飞':from.anchor)+' → '+place.anchor+' · 示意航线';
    const target = sightline(place);
    if (!ready || reduceMotion.matches) {
      flight=null;
      view = target;
      finishFlight();
      return;
    }
    const start = {...view};
    flight={start,target,begin:performance.now(),ms:clamp(900+route.arc*1380,1050,2300)};
    viewport.dataset.stage='flight';
    $('#night-flight-dest').textContent=place.name;
    $('#night-flight-leg').textContent=(divert?'途中改飞':from.name)+' → '+place.name;
    readout.style.setProperty('--flight-progress',0);
    notify('flight');
    skip.hidden=false;
    $('#world-status').textContent = '飞往 '+place.name;
    if(motion){
      const current=flight;
      const stage={lift:0,turn:0,land:0,path:0};
      const duration=current.ms/1000;
      current.timeline=motion.timeline({
        onUpdate:()=>{
          if(flight!==current)return;
          view.lat=mix(start.lat,target.lat,stage.turn);
          view.lon=start.lon+wrapDelta(start.lon,target.lon)*stage.turn;
          view.zoom=mix(mix(start.zoom,Math.min(start.zoom,.77),stage.lift),target.zoom,stage.land);
          route.progress=stage.path;
          readout.style.setProperty('--flight-progress',stage.path);
          requestDraw();
        },
        onComplete:()=>{if(flight===current)finishFlight(true);}
      })
      .to(stage,{lift:1,duration:duration*.36,ease:'sine.inOut'},0)
      .to(stage,{turn:1,duration:duration*.98,ease:'power2.inOut'},duration*.02)
      .to(stage,{land:1,duration:duration*.58,ease:'power2.inOut'},duration*.42)
      .to(stage,{path:1,duration,ease:'sine.inOut'},0);
      motion.fromTo(readout,{opacity:0,y:-10},{opacity:1,y:0,duration:.4,ease:'power2.out',clearProps:'opacity,transform',overwrite:true});
    }
    requestDraw();
  }
  function stopFlightMotion(){
    flight?.timeline?.kill();
  }
  function finishFlight(naturalArrival=false) {
    if(flight) view = flight.target;
    stopFlightMotion();
    touchdown=ready && flight && !reduceMotion.matches ? performance.now() : 0;
    let approach=null;
    if(naturalArrival===true && touchdown){
      const rect=viewport.getBoundingClientRect();
      const point=project(active.vector,basis(),earthRadius(view.zoom));
      if(point.z>.2 && rect.width) approach={x:rect.left+point.x,y:rect.top+point.y};
    }
    flight=null;
    if(route) route.progress=1;
    viewport.dataset.stage='arrival';
    $('#world-status').textContent='当前地点';
    if(document.activeElement===skip) $('#world-guide').focus({preventScroll:true});
    skip.hidden=true;
    $('#world-announcement').textContent='已选中'+active.name+'，地图标注：'+active.anchor;
    if(focused) notify('arrived',approach);
    requestDraw();
  }
  function reset() {
    closePreview();
    zoomGoal=null;
    coast=null;
    const wasFocused=focused;
    focused=false;
    if(flight) finishFlight();
    route=null;
    touchdown=0;
    view={...initialView};
    if(wasFocused && location.hash.startsWith('#place-')) history.replaceState(history.state,'','#top');
    $('#world-status').textContent='当前地点';
    updatePass();
    notify('overview');
    $('#world-leg').textContent='示意航线，不代表实际航班';
    requestDraw();
  }
  function groundAt(clientX,clientY) {
    const rect=viewport.getBoundingClientRect();
    const x=clientX-rect.left, y=clientY-rect.top;
    const radius=earthRadius(view.zoom);
    const nx=(x-width/2)/radius, ny=(height/2-y)/radius;
    const z=1-nx*nx-ny*ny;
    // Do not force the tangent of a nearly edge-on surface under the pointer.
    if(z<.22) return null;
    const axes=basis();
    const point=axes.front.map((v,i)=>v*Math.sqrt(z)+axes.east[i]*nx+axes.north[i]*ny);
    return {point,x,y,clientX,clientY};
  }
  function applyZoom(zoom,anchor) {
    view.zoom=zoom;
    if(!anchor) return;
    const radius=earthRadius(zoom);
    for(let turn=0;turn<2;turn++){
      const observed=project(anchor.point,basis(),radius);
      if(observed.z<.27) break;
      const pitch=(anchor.y-observed.y)/(radius*observed.z);
      const yaw=(observed.x-anchor.x)/(radius*observed.z*Math.max(.32,Math.cos(view.lat)));
      view.lat=clamp(view.lat+clamp(pitch,-.22,.22),-1.48,1.48);
      view.lon+=clamp(yaw,-.24,.24);
    }
  }
  function changeZoom(scale,x,y) {
    if(flight) return;
    coast=null;
    const still=zoomGoal && Math.hypot(zoomGoal.x-x,zoomGoal.y-y)<5;
    const anchor=Number.isFinite(x) ? (still ? zoomGoal.anchor : groundAt(x,y)) : null;
    const target=clamp((zoomGoal?.target??view.zoom)*scale,.62,2.50);
    if(reduceMotion.matches){
      applyZoom(target,anchor);
      zoomGoal=null;
    }else zoomGoal={target,anchor,x,y};
    requestDraw();
  }

  function restore() {
    closePreview();
    zoomGoal=null;
    coast=null;
    if(location.hash==='#e10' || location.hash==='#atlas')history.replaceState(history.state,'','#place-norway/reine');
    const place=location.hash.startsWith('#place-') && places.get(getHash()[0]);
    if(!place) {
      if(location.hash==='#top' && focused) reset();
      return;
    }
    focused=true;
    active=place;
    route=null;
    stopFlightMotion();
    flight=null;
    touchdown=0;
    skip.hidden=true;
    view=sightline(place);
    $('#world-status').textContent='当前地点';
    $('#world-leg').textContent='示意航线，不代表实际航班';
    updatePass();
    notify('arrived');
    requestDraw();
  }
  function requestDraw() {
    if(ready && !frame) frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    if(!size) return;
    const step=clamp(now-lastTick,5,30);
    lastTick=now;
    if(!flight && zoomGoal){
      const {target,anchor}=zoomGoal;
      const done=Math.abs(target-view.zoom)<.001;
      applyZoom(done?target:mix(view.zoom,target,1-Math.exp(-step/63)),anchor);
      if(done)zoomGoal=null;
      else requestDraw();
    }
    if(!flight && coast){
      const t=clamp((now-coast.begin)/coast.ms,0,1);
      const smooth=1-(1-t)**3;
      const {start,target}=coast;
      view={lat:mix(start.lat,target.lat,smooth),lon:start.lon+wrapDelta(start.lon,target.lon)*smooth,zoom:mix(start.zoom,target.zoom,smooth)};
      if(t>=1)coast=null;
      else requestDraw();
    }
    if(flight && !flight.timeline){
      const t=clamp((now-flight.begin)/flight.ms,0,1);
      const {start,target}=flight;
      const turn=cubic(clamp((t-.06)/.94,0,1));
      view.lat=mix(start.lat,target.lat,turn);
      view.lon=start.lon+wrapDelta(start.lon,target.lon)*turn;
      const climb=cubic(clamp(t/.34,0,1));
      const descent=cubic(clamp((t-.55)/.45,0,1));
      view.zoom=mix(mix(start.zoom,Math.min(start.zoom,.76),climb),target.zoom,descent);
      route.progress=cubic(t);
      readout.style.setProperty('--flight-progress',route.progress);
      if(t>=1) finishFlight(true);
      else requestDraw();
    }
    const axes=basis(),radius=earthRadius(view.zoom);
    stepFades(now);
    renderer.paint(axes,radius,width,height,{
      sunDir:SUN,
      pixelScale:1/Math.max(1,radius*density),
      detailMix:fadeState.detail,
      cloudShift:(now*0.0000042)%1,
      reliefTexel:RELIEF_TEXEL,
      layer:[fadeState.land,fadeState.relief,fadeState.night,fadeState.clouds]
    });
    if(view.zoom>=1.16) requestDetail();
    world.classList.toggle('is-map-close',view.zoom>1.28);
    const occupied=[];
    const boxes=[];
    const clustered=!focused && view.zoom<1.13;
    const group=project(vector(28.9*radians,100.8*radians),axes,radius);
    const groupShown=clustered && group.z>.28 && group.x>35 && group.x<width-35 && group.y>24 && group.y<height-24;
    const moveClusterFocus=!groupShown && document.activeElement===cluster;
    cluster.hidden=!groupShown;
    if(groupShown){
      cluster.style.left=group.x+'px';
      cluster.style.top=group.y+'px';
      occupied.push(group);
      const box=cluster.getBoundingClientRect();
      if(box.width) boxes.push({x:group.x-box.width/2,y:group.y-box.height/2,w:box.width,h:box.height});
    }
    const leaders=[];
    const ordered=[active,...[...places.values()].filter(place=>place!==active)];
    const touch=coarse.matches;
    ordered.forEach(place => {
      const p=project(place.vector,axes,radius);
      place.pin.hidden=(groupShown && regionMembers.has(place.id)) || p.z<.20 || p.x<16 || p.x>width-16 || p.y<16 || p.y>height-16;
      if(place.pin.hidden) return;
      // Give nearby coordinates independent hit areas; a leader preserves their actual location.
      let marker={x:p.x,y:p.y};
      const room = point => point.x>=13 && point.x<=width-13 && point.y>=13 && point.y<=height-13;
      const clear = point => room(point) && occupied.every(o=>Math.hypot(o.x-point.x,o.y-point.y)>=24);
      if(!clear(marker)){
        search: for(const distance of [26,38,52,68]){
          for(const angle of [0,45,-45,90,-90,135,-135,180]){
            const point={x:p.x+distance*Math.cos(angle*radians),y:p.y+distance*Math.sin(angle*radians)};
            if(clear(point)){marker=point;break search;}
          }
        }
      }
      if(marker.x!==p.x || marker.y!==p.y) leaders.push('M'+p.x.toFixed(1)+' '+p.y.toFixed(1)+'L'+marker.x.toFixed(1)+' '+marker.y.toFixed(1));
      occupied.push(marker);
      const west=marker.x>width*.62;
      if(!place.pos || Math.abs(place.pos.x-marker.x)>.5 || Math.abs(place.pos.y-marker.y)>.5){
        place.pos={x:marker.x,y:marker.y};
        place.pin.style.left=marker.x.toFixed(1)+'px';
        place.pin.style.top=marker.y.toFixed(1)+'px';
      }
      if(place.west!==west){place.west=west;place.pin.classList.toggle('is-west',west);}
      // Labels are measured, not assumed, so collision follows the real text box.
      if(!place.labelW || !place.labelH){
        const box=place.pin.firstElementChild.getBoundingClientRect();
        if(box.width){place.labelW=box.width;place.labelH=box.height;}
      }
      const w=place.labelW||107, h=place.labelH||29;
      const rect={x:west?marker.x-25-w:marker.x+25,y:marker.y-h/2,w,h};
      const reserved=boxes.some(o=>rect.x<o.x+o.w+6 && rect.x+rect.w+6>o.x && rect.y<o.y+o.h+4 && rect.y+rect.h+4>o.y);
      // Hysteresis keeps a label from flickering while the globe is being turned.
      const eligible=touch || (place.labelOn ? size>305 && p.z>.36 : size>330 && p.z>.45);
      const on=eligible && !reserved;
      if(place.labelOn!==on){
        place.labelOn=on;
        place.pin.dataset.label=on?'on':'off';
        place.pin.classList.toggle('map-label',on);
      }
      if(on) boxes.push(rect);
    });
    if(moveClusterFocus){
      suppressFocus=true;
      ([...places.values()].find(place=>regionMembers.has(place.id) && !place.pin.hidden)?.pin || canvas)
        .focus({preventScroll:true});
      suppressFocus=false;
    }
    $('.pin-leaders').setAttribute('d',leaders.join(''));
    positionPreview();
    paintTrack(axes,radius);
    const point=project(active.vector,axes,radius);
    landing.setAttribute('transform','translate('+point.x+' '+point.y+')');
    landing.style.visibility=point.z>.2?'visible':'hidden';
    const elapsed=touchdown ? (now-touchdown)/610 : 0;
    landingRings[1].setAttribute('r',String(9+19*clamp(elapsed,0,1)));
    landingRings[1].style.opacity=touchdown?String(Math.max(0,1-elapsed)):'0';
    if(touchdown && elapsed<1) requestDraw();
    else touchdown=0;
  }
  function paintTrack(axes,radius) {
    if(!route) {
      flightLine.setAttribute('d','');
      drawnLine.setAttribute('d','');
      flightTail.setAttribute('d','');
      aircraft.style.visibility='hidden';
      return;
    }
    const pieces=(end,start=0,steps=72) => {
      let path='',connected=false;
      for(let step=0;step<=steps;step++){
        const p=project(route.pointAt(mix(start,end,step/steps)),axes,radius);
        if(p.hiddenByEarth){connected=false;continue;}
        path+=(connected?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1);
        connected=true;
      }
      return path;
    };
    flightLine.setAttribute('d',pieces(1));
    drawnLine.setAttribute('d',pieces(route.progress));
    const t=route.progress;
    flightTail.setAttribute('d',flight?pieces(t,Math.max(0,t-.074),16):'');
    const p=project(route.pointAt(t),axes,radius);
    aircraft.style.visibility=flight && !p.hiddenByEarth ? 'visible' : 'hidden';
    if(flight && !p.hiddenByEarth) {
      const a=project(route.pointAt(clamp(t-.008,0,1)),axes,radius);
      const b=project(route.pointAt(clamp(t+.008,0,1)),axes,radius);
      const rotation=90+Math.atan2(b.y-a.y,b.x-a.x)/radians;
      aircraft.setAttribute('transform','translate('+p.x+' '+p.y+') rotate('+rotation+')');
    }
  }

  function createRenderer(image, threeModule) {
    // One projection and palette for Three.js and the offline/WebGL 1 fallback.
    const vs=`
      attribute vec2 position;
      varying vec2 uv;
      void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}
    `;
    const fs=`
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      uniform sampler2D earth,detail,landmask,relief,night,clouds;
      uniform vec3 east,north,front,sunDir;
      uniform vec2 extent,reliefTexel;
      uniform float radius,pixelScale,detailMix,cloudShift;
      uniform vec4 layer;
      varying vec2 uv;
      void main(){
        vec2 xy=(uv-.5)*extent/radius;
        float d=length(xy);
        if(d>1.26){gl_FragColor=vec4(0.,0.,0.,0.);return;}
        float dc=min(d,1.);
        float up=sqrt(max(0.,1.-dc*dc));
        vec3 world=normalize(east*xy.x + north*xy.y + front*up);
        float lon=atan(world.z,world.x);
        float lat=asin(clamp(world.y,-1.,1.));
        vec2 tex=vec2(.5+lon/6.2831853,.5-lat/3.14159265);
        // The sun stays fixed in the world, so the terminator travels with the globe.
        float sun=dot(world,sunDir);
        float day=smoothstep(-.18,.42,sun);
        float glow=exp(-26.*max(0.,d-1.))*(1.-smoothstep(1.02,1.24,d));
        vec3 halo=mix(vec3(.07,.18,.36),vec3(.36,.76,.86),smoothstep(-.4,.55,sun));
        float aa=pixelScale*1.5;
        float inside=1.-smoothstep(1.-aa,1.+aa,d);
        if(inside<=0.){gl_FragColor=vec4(halo,glow*.5);return;}
        vec3 src=mix(texture2D(earth,tex).rgb,texture2D(detail,tex).rgb,detailMix);
        float legacy=1.-smoothstep(.035,.19,src.b-max(src.r,src.g));
        float land=mix(legacy,1.-smoothstep(.35,.65,texture2D(landmask,tex).r),layer.x);
        vec3 water=vec3(.018,.065,.09)+src*vec3(.30,.65,.73);
        float gray=dot(src,vec3(.27,.56,.17));
        vec3 ground=mix(vec3(gray),src,.78)*vec3(1.13,1.065,1.0)+vec3(.041,.05,.047);
        vec3 surface=mix(water,ground,land);
        // Height field from the relief layer; the offset samples stay one texel apart.
        float h=texture2D(relief,tex).r;
        float hx=texture2D(relief,tex+vec2(reliefTexel.x,0.)).r;
        float hy=texture2D(relief,tex+vec2(0.,reliefTexel.y)).r;
        vec3 nrm=normalize(world-layer.y*2.2*(vec3(hx-h)*east-vec3(hy-h)*north));
        float lit=mix(sun,dot(nrm,sunDir),land*layer.y);
        float light=mix(.19,1.13,smoothstep(-.18,.42,lit));
        vec2 gr=abs(fract(vec2(lon,lat)/.26179939+.5)-.5);
        float grid=(1.-smoothstep(.001,.009,min(gr.x,gr.y)))*.07*up;
        surface=surface*light + grid*vec3(.46,.73,.75);
        float reflection=pow(max(0.,dot(nrm,normalize(sunDir+front))),64.);
        surface+=vec3(.08,.19,.20)*reflection*(1.-land)*(.35+.65*pow(1.-up,3.))*day;
        float twilight=smoothstep(-.14,.04,lit)*(1.-smoothstep(.04,.36,lit));
        surface+=vec3(.20,.09,.03)*twilight*(.22+.5*land);
        float cloud=smoothstep(.30,1.,texture2D(clouds,vec2(tex.x+cloudShift,tex.y)).r)*layer.w;
        surface=mix(surface,vec3(.94,.96,.98)*mix(.17,1.06,day),cloud*.34);
        float lamps=pow(texture2D(night,tex).r,1.3)*layer.z;
        surface+=vec3(1.,.76,.46)*lamps*(1.-smoothstep(-.24,.10,sun))*(1.-cloud)*1.25;
        vec3 air=mix(vec3(.10,.20,.40),vec3(.30,.70,.80),day);
        surface=mix(surface,air,pow(1.-up,3.2)*(.24+.36*max(lit,0.)));
        gl_FragColor=vec4(mix(halo,surface,inside),mix(glow*.5,1.,inside));
      }
    `;
    const orbital=threeModule?.createOrbitalRenderer(canvas,image,vs,fs);
    if(orbital){viewport.dataset.renderer='three';return orbital;}
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
    if(!gl) throw Error('WebGL unavailable');
    viewport.dataset.renderer='webgl';
    const shader=(kind,source) => {
      const s=gl.createShader(kind);
      gl.shaderSource(s,source);
      gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      return s;
    };
    const program=gl.createProgram();
    gl.attachShader(program,shader(gl.VERTEX_SHADER,vs));
    gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fs));
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const attr=gl.getAttribLocation(program,'position');
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
    const anisotropic=gl.getExtension('EXT_texture_filter_anisotropic');
    const maxAnisotropy=anisotropic?Math.min(8,gl.getParameter(anisotropic.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):0;
    const maxSize=gl.getParameter(gl.MAX_TEXTURE_SIZE);
    const textures={};
    // Every sampler owns a unit and starts on a 1x1 placeholder, so a layer that
    // never arrives simply keeps its weight at zero.
    function blank(unit){
      const texture=gl.createTexture();
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      return texture;
    }
    SLOTS.forEach((slot,unit)=>{
      textures[slot]=blank(unit);
      gl.uniform1i(gl.getUniformLocation(program,slot),unit);
    });
    function upload(source,slot='earth'){
      if(!source.naturalWidth || source.naturalWidth>maxSize) return false;
      const unit=SLOTS.indexOf(slot);
      gl.activeTexture(gl.TEXTURE0+unit);
      const candidate=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,candidate);
      try{
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,source);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        if(anisotropic&&maxAnisotropy) gl.texParameterf(gl.TEXTURE_2D,anisotropic.TEXTURE_MAX_ANISOTROPY_EXT,maxAnisotropy);
        gl.generateMipmap(gl.TEXTURE_2D);
        if(gl.getError()!==gl.NO_ERROR)throw Error('Texture could not be loaded');
      } catch {
        gl.deleteTexture(candidate);
        gl.activeTexture(gl.TEXTURE0+unit);
        gl.bindTexture(gl.TEXTURE_2D,textures[slot]);
        return false;
      }
      if(textures[slot])gl.deleteTexture(textures[slot]);
      textures[slot]=candidate;
      return true;
    }
    function release(slot){
      const unit=SLOTS.indexOf(slot);
      if(textures[slot])gl.deleteTexture(textures[slot]);
      textures[slot]=blank(unit);
    }
    if(!upload(image,'earth'))throw Error('Base earth texture unavailable');
    const uniform=Object.fromEntries(['east','north','front','sunDir','radius','extent','pixelScale','detailMix','cloudShift','reliefTexel','layer'].map(name=>[name,gl.getUniformLocation(program,name)]));
    return {
      maxTextureSize:maxSize,
      upload,
      release,
      resize(w,h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);},
      paint(axes,radius,viewportWidth,viewportHeight,state){
        for(const key of ['east','north','front']) gl.uniform3fv(uniform[key],axes[key]);
        gl.uniform3fv(uniform.sunDir,state.sunDir);
        gl.uniform1f(uniform.radius,radius);
        gl.uniform2f(uniform.extent,viewportWidth,viewportHeight);
        gl.uniform1f(uniform.pixelScale,state.pixelScale);
        gl.uniform1f(uniform.detailMix,state.detailMix);
        gl.uniform1f(uniform.cloudShift,state.cloudShift);
        gl.uniform2f(uniform.reliefTexel,state.reliefTexel);
        gl.uniform4fv(uniform.layer,state.layer);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      }
    };
  }
  function requestDetail(){
    if(!ready || detailPending || renderer.maxTextureSize<4096)return;
    // A desktop at deep zoom can outgrow the 4K map even below 1400 CSS px
    // (e.g. a high-DPI laptop). Load 8K on demand, not on the first landing.
    const highDetail=renderer.maxTextureSize>=8192
      && !matchMedia('(pointer: coarse)').matches
      && (navigator.deviceMemory||4)>=8
      && view.zoom>=1.5 && Math.PI*2*earthRadius(view.zoom)*density>=4400;
    const target=!detailSize && !attemptedDetail.has(4096) ? 4096
      : highDetail && detailSize<8192 && !fades.has('detail') ? 8192 : 0;
    if(!target || attemptedDetail.has(target))return;
    attemptedDetail.add(target);
    detailPending=true;
    const image=new Image();
    image.decoding='async';
    const finish=()=>{
      detailPending=false;
      if(ready) requestDraw();
    };
    image.onload=()=>{
      if(ready && renderer.upload(image,'detail')){
        const first=!detailActive;
        detailActive=true;
        detailSize=target;
        viewport.dataset.texture=String(target);
        if(first) fadeTo('detail',1);
      }
      finish();
    };
    image.onerror=finish;
    image.src=target===8192?'assets/globe/earth-8192.webp':'assets/globe/earth-4096.webp';
  }
  function resize() {
    width=viewport.clientWidth;
    height=viewport.clientHeight;
    size=Math.min(width,height);
    const touch=matchMedia('(pointer: coarse)').matches;
    density=Math.min(devicePixelRatio||1,touch?2:2.5,(touch?3400:4600)/Math.max(1,width),(touch?2400:3200)/Math.max(1,height));
    renderer.resize(Math.max(1,Math.round(width*density)),Math.max(1,Math.round(height*density)));
    requestDraw();
  }
  function activateFallback(){
    closePreview();
    if(flight) finishFlight();
    ready=false;
    viewport.dataset.renderer='poster';
    canvas.hidden=true;
    $('.planet-poster').hidden=false;
    $('.pin-leaders').setAttribute('d','');
    landing.style.visibility='hidden';
    places.forEach(place=>place.pin.hidden=true);
    cluster.hidden=true;
    flightLine.setAttribute('d','');
    drawnLine.setAttribute('d','');
    flightTail.setAttribute('d','');
    aircraft.style.visibility='hidden';
    $('#map-hint').textContent='静态地球 · 点地球上的地名打开攻略';
  }
  const texture=new Image();
  texture.onload=async () => {
    try {
      renderer=createRenderer(texture,await three);
      ready=true;
      viewport.dataset.texture='2048';
      canvas.hidden=false;
      canvas.tabIndex=0;
      canvas.removeAttribute('aria-hidden');
      canvas.setAttribute('aria-label','交互地球：拖动或按方向键旋转，滚轮或加减键缩放，Home 回到总览');
      $('.planet-poster').hidden=true;
      const touchHints=matchMedia('(pointer: coarse)');
      const hint=()=>$('#map-hint').textContent=touchHints.matches?'拖动转球 · 双指捏合 · 轻点路牌预览':'拖动转球 · 滚轮缩放 · 悬停路牌看风景';
      hint();
      touchHints.addEventListener('change',hint);
      new ResizeObserver(resize).observe(viewport);
      resize();
      // Auxiliary layers load one by one after the first frame; a missing file only
      // leaves its weight at zero.
      const idle=window.requestIdleCallback || (fn=>setTimeout(fn,320));
      idle(()=>loadAux());
    } catch { activateFallback(); }
  };
  texture.onerror=activateFallback;
  texture.src='assets/globe/earth.webp';
  canvas.addEventListener('webglcontextlost',activateFallback);

  const modifiedClick = e => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;
  places.forEach(place=>place.link.addEventListener('click',e=>{
    if(modifiedClick(e)) return;
    e.preventDefault();
    select(place);
    if(!viewportVisible()) $('.world-stage').scrollIntoView({block:'start',behavior:reduceMotion.matches?'instant':'smooth'});
  }));
  function viewportVisible(){
    const b=viewport.getBoundingClientRect();
    return b.bottom>innerHeight*.35 && b.top<innerHeight*.7;
  }
  $('#world-next').addEventListener('click',e=>{
    if(modifiedClick(e)) return;
    e.preventDefault();
    select(nextPlace());
    if(!viewportVisible()) $('.world-stage').scrollIntoView({block:'start',behavior:reduceMotion.matches?'instant':'smooth'});
  });
  function showPreview(place,pin,touch=false) {
    if(flight || pin.hidden || mapElement.inert)return;
    clearTimeout(dismissTimer);
    clearTimeout(peekTimer);
    if(place===previewPlace)return;
    previewAnchor?.setAttribute('aria-expanded','false');
    previewPlace=place;
    previewAnchor=pin;
    tappedPreview=touch;
    pin.setAttribute('aria-expanded','true');
    const stamp=++photoTicket;
    peek.hidden=false;
    $('#atlas-peek-name').textContent=place.name;
    $('#atlas-peek-region').textContent=place.region+' / '+place.number;
    $('#atlas-peek-story').textContent=place.postcard;
    $('#atlas-peek-credit').textContent=place.credit==='攻略配图'?'示意配图':('实拍 · '+place.credit);
    peekGuide.href=place.link.href;
    peekGo.firstChild.textContent='飞往'+place.name+' ';
    peek.classList.remove('reveal');
    peekImage.hidden=true;
    function loaded(){
      if(stamp!==photoTicket || peek.hidden)return;
      peekImage.hidden=false;
      peek.classList.add('reveal');
    }
    peekImage.onload=loaded;
    peekImage.onerror=()=>{
      if(stamp===photoTicket)$('#atlas-peek-credit').textContent='照片暂不可用';
    };
    peekImage.alt=place.name+(place.credit==='攻略配图'?' · 攻略配图':' · 风景实拍');
    peekImage.src=place.photo;
    if(peekImage.complete && peekImage.naturalWidth) loaded();
    if(modalPreview()){
      peek.setAttribute('role','dialog');
      peek.setAttribute('aria-modal','true');
      scrim.hidden=false;
      requestAnimationFrame(()=>scrim.classList.add('on'));
      if(touch && !peek.contains(document.activeElement)) peekGo.focus({preventScroll:true});
    }
    positionPreview();
  }

  function positionPreview() {
    if(!previewAnchor)return;
    if(previewAnchor.hidden || mapElement.inert){closePreview();return;}
    if(innerWidth<=700 || coarse.matches)return;
    const panel=peek.getBoundingClientRect();
    const area=mapElement.getBoundingClientRect();
    const pin=previewAnchor.getBoundingClientRect();
    const label=previewAnchor.firstElementChild.getBoundingClientRect();
    // Leave a safe path from the label to the postcard, even near the screen edge.
    const right=Math.max(pin.right,label.right)-area.left;
    const left=Math.min(pin.left,label.left)-area.left;
    const fromRight=right+panel.width+10<=area.width-9;
    const fromLeft=left-panel.width-10>=9;
    const y=pin.top+pin.height/2-area.top;
    const top=clamp(y-40,9,Math.max(9,area.height-panel.height-12));
    const rightX=right+9, leftX=left-panel.width-9;
    function covered(x){
      let score=0;
      for(const place of places.values()){
        if(place.pin===previewAnchor || place.pin.hidden)continue;
        const box=place.pin.getBoundingClientRect();
        const px=box.left+box.width/2-area.left, py=box.top+box.height/2-area.top;
        if(px>x-18 && px<x+panel.width+18 && py>top-12 && py<top+panel.height+12)score++;
      }
      return score;
    }
    const useRight=fromRight && (!fromLeft || covered(rightX)<=covered(leftX));
    const x=useRight?rightX:fromLeft?leftX:clamp(rightX,9,Math.max(9,area.width-panel.width-9));
    peek.dataset.side=useRight?'right':fromLeft?'left':'free';
    peek.style.setProperty('--peek-arrow',clamp(y-top,14,Math.max(14,panel.height-14))+'px');
    peek.style.left=x+'px';
    peek.style.top=top+'px';
  }

  function scheduleDismiss() {
    if(tappedPreview || coarse.matches)return;
    clearTimeout(dismissTimer);
    dismissTimer=setTimeout(()=>{
      if(previewAnchor?.matches(':hover,:focus-visible') || peek.matches(':hover,:focus-within')) return;
      closePreview();
    },225);
  }

  function closePreview(returnFocus=false) {
    clearTimeout(peekTimer);
    clearTimeout(dismissTimer);
    if(!previewPlace)return;
    const pin=previewAnchor;
    pin.setAttribute('aria-expanded','false');
    peek.hidden=true;
    peek.removeAttribute('role');
    peek.removeAttribute('aria-modal');
    scrim.classList.remove('on');
    scrim.hidden=true;
    photoTicket++;
    previewPlace=null;
    previewAnchor=null;
    tappedPreview=false;
    if(returnFocus && !pin.hidden){
      suppressFocus=true;
      pin.focus({preventScroll:true});
      suppressFocus=false;
    }
  }

  peek.addEventListener('pointerenter',()=>clearTimeout(dismissTimer));
  peek.addEventListener('pointerleave',scheduleDismiss);
  peek.addEventListener('focusin',()=>clearTimeout(dismissTimer));
  peek.addEventListener('focusout',scheduleDismiss);
  peekGo.addEventListener('click',()=>{
    if(previewPlace)select(previewPlace);
  });
  peekClose.addEventListener('click',()=>closePreview(true));
  scrim.addEventListener('click',()=>closePreview(true));
  addEventListener('keydown',e=>{
    if(e.key!=='Tab' || !previewPlace || peek.hidden) return;
    const controls=peekControls();
    if(!controls.length) return;
    const first=controls[0], last=controls[controls.length-1];
    if(peek.contains(document.activeElement)){
      if(e.shiftKey && document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey && document.activeElement===last){e.preventDefault();first.focus();}
    }else if(modalPreview()){
      e.preventDefault();
      (e.shiftKey?last:first).focus();
    }
  });
  document.addEventListener('pointerdown',e=>{
    if(!previewPlace || peek.contains(e.target) || e.target.closest('.world-pin')) return;
    closePreview();
  },true);
  addEventListener('keydown',e=>{
    if(e.key==='Escape' && previewPlace){
      e.preventDefault();
      closePreview(peek.contains(document.activeElement));
    }
  });
  mapElement.addEventListener('wheel',e=>{
    if(!ready || flight || mapElement.inert || !e.deltaY || Math.abs(e.deltaX)>Math.abs(e.deltaY)) return;
    const rect=viewport.getBoundingClientRect();
    const radius=earthRadius(view.zoom);
    const distance=Math.hypot(e.clientX-rect.left-width/2,e.clientY-rect.top-height/2);
    // Outside the visible sphere, the wheel still scrolls the page.
    if(distance>radius*1.05) return;
    e.preventDefault();
    closePreview();
    const amount=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    changeZoom(Math.exp(-clamp(amount,-180,180)*.0017),e.clientX,e.clientY);
  },{passive:false});
  skip.addEventListener('click',finishFlight);
  addEventListener('keydown',e=>{
    if(e.key==='Escape'&&flight){e.preventDefault();finishFlight();}
  });

  const finger = e => ({x:e.clientX,y:e.clientY});
  function pair(){
    const [a,b]=pointers.values();
    if(!a||!b)return null;
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(18,Math.hypot(a.x-b.x,a.y-b.y))};
  }
  function startDrag(e,touch,locked){
    drag={x:e.clientX,y:e.clientY,lat:view.lat,lon:view.lon,id:e.pointerId,touch,locked,time:performance.now(),vx:0,vy:0};
  }
  canvas.addEventListener('pointerdown',e=>{
    if(flight || e.button!==0) return;
    closePreview();
    const touch=e.pointerType==='touch';
    if(!touch&&!e.isPrimary) return;
    zoomGoal=null;
    coast=null;
    canvas.setPointerCapture(e.pointerId);
    if(touch){
      pointers.set(e.pointerId,finger(e));
      if(pointers.size===2){
        const position=pair();
        pinch={distance:position.distance,startZoom:view.zoom,anchor:groundAt(position.x,position.y)};
        drag=null;
        return;
      }
      if(pointers.size>2)return;
    }
    startDrag(e,touch,!touch || world.dataset.fieldMode==='globe');
    canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove',e=>{
    if(pointers.has(e.pointerId))pointers.set(e.pointerId,finger(e));
    if(pinch){
      const position=pair();
      if(!position)return;
      const rect=viewport.getBoundingClientRect();
      const anchor=pinch.anchor && {...pinch.anchor,x:position.x-rect.left,y:position.y-rect.top};
      applyZoom(clamp(pinch.startZoom*position.distance/pinch.distance,.62,2.5),anchor);
      requestDraw();
      return;
    }
    if(!drag || drag.id!==e.pointerId) return;
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if(!drag.locked){
      if(Math.abs(dx)<7 || Math.abs(dx)<=Math.abs(dy)) return;
      drag.locked=true;
    }
    const factor=2.2/(size*view.zoom);
    const lon=drag.lon-dx*factor;
    const lat=drag.touch && world.dataset.fieldMode!=='globe'?view.lat:clamp(drag.lat+dy*factor,-1.48,1.48);
    const now=performance.now(), dt=Math.max(7,now-drag.time);
    drag.vx=mix(drag.vx,(lon-view.lon)/dt,.55);
    drag.vy=mix(drag.vy,(lat-view.lat)/dt,.55);
    drag.time=now;
    view.lon=lon;
    view.lat=lat;
    requestDraw();
  });
  function endPointer(e, glide) {
    pointers.delete(e.pointerId);
    if(pinch){
      if(pointers.size<2)pinch=null;
      if(!pointers.size)canvas.classList.remove('dragging');
      return;
    }
    if(drag?.id!==e.pointerId)return;
    if(glide && drag.locked && !reduceMotion.matches && performance.now()-drag.time<85 && Math.hypot(drag.vx,drag.vy)>.0005){
      const target={zoom:view.zoom,lon:view.lon+clamp(drag.vx*160,-.42,.42),lat:clamp(view.lat+clamp(drag.vy*145,-.31,.31),-1.48,1.48)};
      coast={start:{...view},target,begin:performance.now(),ms:455};
      requestDraw();
    }
    drag=null;
    if(!pointers.size)canvas.classList.remove('dragging');
  }
  canvas.addEventListener('pointerup',e=>endPointer(e,true));
  canvas.addEventListener('pointercancel',e=>endPointer(e,false));
  canvas.addEventListener('lostpointercapture',e=>endPointer(e,false));

  canvas.addEventListener('keydown',e=>{
    const choices={ArrowLeft:[0,-.14],ArrowRight:[0,.14],ArrowUp:[.14,0],ArrowDown:[-.14,0]};
    if(choices[e.key]){
      e.preventDefault();
      if(flight) finishFlight();
      coast=null;
      zoomGoal=null;
      view.lat=clamp(view.lat+choices[e.key][0],-1.48,1.48);
      view.lon+=choices[e.key][1];
      requestDraw();
    } else if(['+','=','-','Home','Escape'].includes(e.key)){
      e.preventDefault();
      if(e.key==='Escape' && flight) finishFlight();
      else if(e.key==='Home') reset();
      else if(e.key!=='Escape') changeZoom(e.key==='-'?1/1.19:1.19);
    }
  });
  addEventListener('hashchange',restore);
  reduceMotion.addEventListener('change',()=>{if(reduceMotion.matches){touchdown=0;if(flight)finishFlight();if(zoomGoal)applyZoom(zoomGoal.target,zoomGoal.anchor);zoomGoal=null;coast=null;requestDraw();}});
  window.fieldAtlas={
    current:()=>({phase:world.dataset.fieldPhase||'overview',place:active,station:focused && active.id==='norway' ? getHash()[1] : undefined}),
    overview:reset,
  };
  updatePass();
  restore();
})();
