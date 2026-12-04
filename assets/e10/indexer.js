const hover=matchMedia("(hover:hover) and (pointer:fine)");
const buttons=[...document.querySelectorAll('.place-btn')],layers=[...document.querySelectorAll('.preview-photo img')],n=document.querySelector('#place-no'),name=document.querySelector('#place-name'),note=document.querySelector('#place-note'),l=document.querySelector('#place-link');
let active=11, layer=0, nonce=0, timer;
function select(i){
 if(active===i)return;
 active=i;
 const f=cards[i];const ticket=++nonce;
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
 n.textContent=String(i+1).padStart(2,'0');name.textContent=f.name;note.textContent=f.desc;l.href=f.url;
 const incoming=layers[1-layer], current=layers[layer];
 incoming.className=''; incoming.src=f.src;
 function swap(){
  if(ticket!==nonce)return;
  current.className='behind';
  incoming.className='show reveal';layer=1-layer;
 }
 if(incoming.complete&&incoming.naturalWidth)swap();else incoming.onload=swap;
}
buttons.forEach((b,i)=>{
 b.addEventListener('pointerenter',()=>{if(hover.matches){clearTimeout(timer);timer=setTimeout(()=>select(i),85)}});
 b.addEventListener('pointerleave',()=>clearTimeout(timer));
 b.addEventListener('focus',()=>{clearTimeout(timer);select(i)});
 b.addEventListener('click',()=>{clearTimeout(timer);select(i);if(!hover.matches&&matchMedia('(max-width:760px)').matches)document.querySelector('.preview').scrollIntoView({block:'nearest',behavior:'auto'})});
});
document.querySelectorAll('.filters button').forEach(b=>b.addEventListener('click',()=>{
 clearTimeout(timer);
 document.querySelectorAll('.filters button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 const f=b.dataset.filter;
 buttons.forEach(x=>{x.parentElement.hidden=f!=='all'&&x.dataset.group!==f;});
 if(buttons[active].parentElement.hidden)select(buttons.findIndex(x=>!x.parentElement.hidden));
}));
