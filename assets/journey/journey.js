(() => {
  'use strict';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const $=(q,root=document)=>root.querySelector(q);
  const all=(q,root=document)=>[...root.querySelectorAll(q)];
  function options(buttons,select) {
    buttons.forEach((button,i)=>{
      button.addEventListener('click',()=>select(i));
      button.addEventListener('keydown',e=>{
        const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'];
        if(!keys.includes(e.key))return;
        const visible=buttons.filter(b=>!b.closest('[hidden]'));
        const j=visible.indexOf(button);
        if(j<0)return;
        const n=e.key==='Home'?0:e.key==='End'?visible.length-1:(j+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+visible.length)%visible.length;
        e.preventDefault();visible[n].focus();select(buttons.indexOf(visible[n]));
      });
    });
  }
  function photoSwitcher(figure) {
    const layers=all('img',figure), caption=$('figcaption',figure);
    let front=0,ticket=0;
    return function show(src,alt,label) {
      const id=++ticket;
      const base=layers[front],next=layers[1-front];
      base.className='';base.removeAttribute('aria-hidden');
      next.className='queued';next.setAttribute('aria-hidden','true');
      if(base.getAttribute('src')===src){base.alt=alt;caption.textContent=label;return;}
      next.onload=()=>{
        if(id!==ticket)return;
        next.alt=alt;next.removeAttribute('aria-hidden');
        base.setAttribute('aria-hidden','true');
        caption.textContent=label;
        front=1-front;
        if(motion.matches){base.className='queued';next.className='';return;}
        next.className='arriving';
        next.addEventListener('animationend',()=>{if(id===ticket){base.className='queued';next.className='';}},{once:true});
      };
      next.onerror=()=>{if(id===ticket)caption.textContent='照片暂不可用';};
      next.loading='eager';next.src=src;
    };
  }
  function press(buttons,index){
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
  }
  const g=$('#journey-guide-data');
  if(g) {
    document.body.classList.add('journey-interactive');
    const data=JSON.parse(g.textContent);
    const buttons=all('[data-chapter]'), pane=$('.chapter-info');
    const image=photoSwitcher($('.chapter-photo'));
    const desk=$('.chapter-desk');
    let active=+desk.dataset.initial;
    options(buttons,i=>{
      if(active===i)return;
      active=i;const c=data.chapters[i];press(buttons,i);
      $('h3',pane).textContent=c.title;$('p',pane).textContent=c.desc;$('a',pane).href='#'+c.id;
      image(c.src,c.alt,c.label);
      desk.dispatchEvent(new CustomEvent('folio:chapter-change',{bubbles:true}));
    });
    const season=all('[data-season-preview]');
    if(season.length) {
      const update=photoSwitcher($('.season-photo'));
      options(season,i=>{
        press(season,i);const [name,src]=data.seasons[i],label=data.name+' · '+name+'季';
        update(src,label,label);
      });
    }
    const rail=$('.subnav'),reading=all('.subnav a[data-spy]');
    const chapters=reading.map(a=>document.getElementById(a.dataset.spy));
    const railInner=$('.subnav-inner'), final=$('.journey-cross');
    let raf=0,old=-1;
    function sync(){
      raf=0;
      if(!rail||!chapters.length)return;
      const top=rail.getBoundingClientRect().bottom+44;
      const index=chapters.findLastIndex(x=>x&&x.getBoundingClientRect().top<=top);
      const first=chapters[0].getBoundingClientRect().top+scrollY;
      const end=final.getBoundingClientRect().top+scrollY;
      rail.style.setProperty('--j-read',Math.max(0,Math.min(1,(scrollY-first+top)/Math.max(1,end-first))));
      reading.forEach((a,j)=>{
        if(j===index)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
        if(index>=0)a.classList.toggle('active',j===index);
      });
      if(index!==old&&index>=0&&railInner){
        const item=reading[index];const a=railInner.getBoundingClientRect(),b=item.getBoundingClientRect();
        if(b.left<a.left+8)railInner.scrollLeft-=a.left-b.left+8;
        else if(b.right>a.right-8)railInner.scrollLeft+=b.right-a.right+8;
      }
      old=index;
    }
    const onScroll=()=>{if(!raf)raf=requestAnimationFrame(sync)};
    addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll,{passive:true});sync();
  }
  const d=$('#directory-data');
  if(d){
    const data=JSON.parse(d.textContent), choices=all('[data-directory]'), filters=all('[data-landscape]');
    const info=$('.directory-info'),switcher=photoSwitcher($('.directory-photo')),count=$('.directory-count');
    let i=data.initial;
    const choose=j=>{
      if(i===j)return;
      i=j;const p=data.places[i];press(choices,i);
      $('h3',info).textContent=p.name;$('p',info).textContent=p.portrait+'。';$('a',info).href='../'+p.url;
      switcher('../'+p.src,p.name+'风景',p.name+' / '+p.theme);
    };
    options(choices,choose);
    const compact=matchMedia('(max-width:720px)');
    const search=$('#place-search'), result=$('.directory-result');
    const empty=document.createElement('p');
    empty.className='index-empty';empty.textContent='没有匹配的目的地。试试地名，或切回「全部」。';empty.hidden=true;
    $('.directory-list').after(empty);
    if(search)search.closest('.index-search').hidden=false;
    count.setAttribute('aria-live','polite');
    let landscape='全部';
    const filter=()=>{
      const q=(search?.value||'').trim().toLocaleLowerCase();
      const visible=choices.filter((x,j)=>{
        const p=data.places[j],li=x.parentElement;
        li.hidden=(landscape!=='全部'&&li.dataset.category!==landscape)||(q&&!([p.name,p.theme,p.desc,p.portrait].join(' ').toLocaleLowerCase().includes(q)));
        return !li.hidden;
      });
      count.textContent=visible.length+' 个目的地';
      result.hidden=visible.length===0;
      empty.hidden=visible.length!==0;
      if(visible.length&&choices[i].parentElement.hidden)choose(choices.indexOf(visible[0]));
    };
    choices.forEach(b=>b.addEventListener('click',e=>{
      if(compact.matches&&e.detail>0){
        result.focus({preventScroll:true});
        result.scrollIntoView({behavior:motion.matches?'auto':'smooth',block:'start'});
      }
    }));
    result.setAttribute('tabindex','-1');
    // Match only the clicked destination. Each guide uses its own transition name.
    let carrier;
    function matchCover(event,photo,url){
      if(motion.matches||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
      const slug=url.split('/').at(-2);
      if(!slug||!photo)return;
      if(carrier)carrier.style.viewTransitionName='';
      carrier=photo;
      photo.style.viewTransitionName='field-'+slug;
    }
    const previewLink=$('.directory-info a');
    previewLink.addEventListener('click',e=>matchCover(e,$('.directory-photo'),data.places[i].url));
    choices.forEach((b,j)=>$('.directory-static-link',b.parentElement).addEventListener('click',e=>matchCover(e,$('.index-frame',b),data.places[j].url)));
    addEventListener('pageshow',()=>{if(carrier)carrier.style.viewTransitionName='';});
    search?.addEventListener('input',filter);
    const back=document.createElement('button');
    back.type='button';back.className='index-back';back.textContent='↑ 返回所选目的地';
    back.addEventListener('click',()=>{
      choices[i].focus({preventScroll:true});
      choices[i].scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'center'});
    });
    result.append(back);
    filters.forEach(b=>b.addEventListener('click',()=>{
      landscape=b.dataset.landscape;
      filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
      filter();
    }));
    document.body.classList.add('journey-interactive');
  }
  const figures=all('.chapter-photo,.season-photo,.directory-photo');
  if(figures.length&&typeof HTMLDialogElement!=='undefined') {
    const dlg=document.createElement('dialog');
    dlg.className='journey-lightbox';
    dlg.setAttribute('aria-label','大图预览');
    dlg.innerHTML='<div class="lightbox-bar"><span>风景大图</span><button type="button" aria-label="关闭大图">关闭 ×</button></div><figure><img alt=""><figcaption></figcaption></figure>';
    const close=$('button',dlg),large=$('img',dlg),title=$('figcaption',dlg);
    let opener;
    close.addEventListener('click',()=>dlg.close());
    dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();});
    dlg.addEventListener('close',()=>opener?.focus({preventScroll:true}));
    document.body.append(dlg);
    figures.forEach(figure=>{
      const button=document.createElement('button');
      button.type='button';button.className='zoom-photo';button.textContent='看大图 ⤢';
      button.addEventListener('click',()=>{
        const current=all('img',figure).find(im=>im.getAttribute('aria-hidden')!=='true'&&im.complete&&im.naturalWidth);
        if(!current)return;
        large.src=current.currentSrc||current.src;
        title.textContent=$('figcaption',figure).textContent;large.alt=current.alt||title.textContent;
        opener=button;dlg.showModal();close.focus();
      });
      figure.append(button);
    });
  }
})();
