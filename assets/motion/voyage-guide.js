(() => {
  'use strict';
  const motion = window.gsap;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const main = document.querySelector('main');
  if (!main) return;
  if (!motion || reduce.matches) return;

  const cover = main.querySelector('.journey-cover, .exp-hero, .edition-cover, .route-heading, .route-intro')
    || main.querySelector('.route-chapter h1')?.parentElement;
  if (cover && !location.hash && cover.getBoundingClientRect().top < innerHeight) {
    const copy = [...cover.querySelectorAll('.j-mono, .exp-coordinate, .kicker, h1, h2, .j-en, p, .cover-actions, .exp-actions')]
      .filter(el=>!el.closest('figure')).slice(0,7);
    const image = cover.querySelector('.cover-image');
    const timeline = motion.timeline({defaults:{ease:'power3.out'}});
    if (image) timeline.fromTo(image,
      {clipPath:'inset(0 0 18% 0)',y:12},
      {clipPath:'inset(0 0 0% 0)',y:0,duration:.92,clearProps:'clipPath,transform'},0);
    if (copy.length) timeline.fromTo(copy,{y:16,opacity:0},
      {y:0,opacity:1,duration:.62,stagger:.075,clearProps:'transform,opacity'},.085);
    reduce.addEventListener('change',() => { if (reduce.matches) timeline.progress(1); });
    cover.addEventListener('focusin',() => timeline.progress(1),{once:true});
  }

  // Confirm chapter and route selections by moving the new content, never the hit target.
  const changes = [
    ['[data-chapter]','.chapter-info'],
    ['[data-stop]','.stop-panel #stop-title']
  ];
  document.addEventListener('click',event=>{
    if(reduce.matches)return;
    for(const [trigger,selector] of changes){
      if(!event.target.closest(trigger)) continue;
      const el=document.querySelector(selector);
      if(el) motion.fromTo(el,{y:7,opacity:.58},
        {y:0,opacity:1,duration:.34,ease:'power2.out',overwrite:true,clearProps:'transform,opacity'});
    }
  });
})();
