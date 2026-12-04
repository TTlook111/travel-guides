(() => {
  'use strict';
  if(!document.body.classList.contains('journey-guide'))return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('.wrap .timeline').forEach(timeline=>{
    const days=[...timeline.children].filter(el=>el.classList.contains('tl-day'));
    if(days.length<2)return;
    const rail=document.createElement('div');rail.className='day-switch';
    rail.innerHTML='<header><strong>按天看行程</strong><span>选择一天，跳到对应段落</span></header><div class="day-strip" role="group" aria-label="按天看行程"></div>';
    const strip=rail.lastElementChild;
    const buttons=days.map(day=>{
      const btn=document.createElement('button');btn.type='button';
      const first=[...day.childNodes].find(node=>node.nodeType===3&&node.textContent.trim());
      const number=(first?.textContent.trim()||'').match(/^Day\s*(\d+)$/i);
      btn.textContent=number?'第 '+number[1]+' 天':first?.textContent.trim()||day.textContent.trim();
      const stop=day.querySelector('small')?.textContent.trim();
      if(stop)btn.setAttribute('aria-label',btn.textContent+'：'+stop);
      const card=day.nextElementSibling?.nextElementSibling?.querySelector('.tl-card');
      btn.addEventListener('click',()=>{
        buttons.forEach(b=>b.removeAttribute('aria-current'));
        timeline.querySelector('.route-target')?.classList.remove('route-target');
        btn.setAttribute('aria-current','step');
        card?.classList.add('route-target');
        day.tabIndex=-1;
        day.focus({preventScroll:true});
        day.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
      });
      strip.append(btn);return btn;
    });
    timeline.before(rail);
  });
  if(typeof HTMLDialogElement==='undefined')return;
  const groups=[...document.querySelectorAll('.wrap .pic')].filter(box=>box.querySelector('img'));
  if(!groups.length)return;
  const dialog=document.createElement('dialog');dialog.className='journey-lightbox';
  dialog.setAttribute('aria-label','沿途相册');
  dialog.innerHTML='<div class="lightbox-bar"><span class="lightbox-counter" aria-live="polite"></span><div class="lightbox-step"><button type="button" aria-label="上一张">←</button><button type="button" aria-label="下一张">→</button><button type="button" aria-label="关闭相册">关闭 ×</button></div></div><figure><img alt=""><figcaption></figcaption></figure>';
  const img=dialog.querySelector('img'), caption=dialog.querySelector('figcaption'), counter=dialog.querySelector('.lightbox-counter');
  const [prev,next,close]=dialog.querySelectorAll('button');
  const entries=groups.flatMap(box=>[...box.querySelectorAll('img')]);
  let active=0,opener;
  function show(i){
    active=(i+entries.length)%entries.length;
    const item=entries[active];
    img.src=item.currentSrc||item.src;
    img.alt=item.alt;
    caption.textContent=item.alt;
    counter.textContent='沿途相册 / '+(active+1)+' · '+entries.length;
  }
  prev.addEventListener('click',()=>show(active-1));next.addEventListener('click',()=>show(active+1));
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>opener?.focus({preventScroll:true}));
  dialog.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();show(active+(e.key==='ArrowLeft'?-1:1));
  });
  document.body.append(dialog);
  groups.forEach(box=>{
    const button=document.createElement('button');button.type='button';
    button.className='photo-open';button.textContent='看相册 ⤢';
    const item=box.querySelector('img');
    if(item.alt)button.setAttribute('aria-label','放大：'+item.alt);
    button.addEventListener('click',()=>{opener=button;show(entries.indexOf(item));dialog.showModal();close.focus()});
    box.append(button);
  });
})();
