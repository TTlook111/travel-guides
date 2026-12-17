(() => {
  'use strict';
  const motion = window.gsap;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const main = document.querySelector('main');
  if (!main || !motion) return;
  const live = new Set();
  function track(tween) {
    live.add(tween);
    tween.eventCallback('onComplete', () => live.delete(tween));
    tween.eventCallback('onInterrupt', () => live.delete(tween));
    return tween;
  }
  reduce.addEventListener('change', () => {
    if (reduce.matches) [...live].forEach(tween => tween.progress(1));
  });

  // Keep the title legible on the first painted frame; animate its position only.
  const cover = main.querySelector('.journey-cover, .exp-hero, .edition-cover, .route-heading, .route-intro')
    || main.querySelector('.route-chapter h1')?.parentElement;
  if (cover && !reduce.matches && !location.hash && cover.getBoundingClientRect().top < innerHeight) {
    const lines = cover.querySelectorAll('h1, .j-en, .cover-actions');
    if (lines.length) {
      const entry = track(motion.fromTo(lines,{y:14},
        {y:0,duration:.57,stagger:.045,ease:'power3.out',clearProps:'transform'}));
      cover.addEventListener('focusin',() => entry.progress(1),{once:true});
    }
  }

  function settle(element) {
    if (!element || reduce.matches) return;
    // Overwrite only the previous feedback animation on this element, not the
    // photograph's independent loading/fade, nor the clicked control.
    track(motion.fromTo(element,{y:6,opacity:.78},
      {y:0,opacity:1,duration:.26,ease:'power2.out',overwrite:true,clearProps:'transform,opacity'}));
  }
  main.addEventListener('folio:chapter-change',event => {
    settle(event.target.querySelector('.chapter-info > div'));
  });
  main.addEventListener('folio:stop-change',() => {
    settle(main.querySelector('.stop-panel #stop-title'));
  });
})();
