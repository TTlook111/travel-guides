(() => {
  const reel = document.querySelector('.reel');
  if (reel) {
    document.body.classList.add('atlas-ready');
    reel.classList.add('is-enhanced');
    const slides = [...reel.querySelectorAll('[data-scene]')];
    const picks = [...reel.querySelectorAll('[data-pick]')];
    const status = reel.querySelector('[data-reel-status]');
    const counter = reel.querySelector('#reel-index');
    let current = 0;
    function select(index) {
      index = (index + slides.length) % slides.length;
      if (index === current) return;
      reel.classList.add('is-enhanced');
      slides.forEach((node, i) => {
        node.classList.toggle('is-current', i === index);
        node.inert = i !== index;
        if (i === index) node.removeAttribute('aria-hidden');
        else node.setAttribute('aria-hidden','true');
      });
      picks.forEach((node, i) => node.setAttribute('aria-pressed', String(i === index)));
      counter.textContent = String(index + 1).padStart(2, '0');
      status.textContent = '第 ' + (index + 1) + ' 幕，' + picks[index].lastElementChild.textContent;
      current = index;
    }
    picks.forEach((button, i) => button.addEventListener('click', () => select(i)));
    reel.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey) return;
      const pickFocused = picks.includes(document.activeElement);
      if (e.target !== reel && !pickFocused) return;
      e.preventDefault();
      select(current + (e.key === 'ArrowRight' ? 1 : -1));
      if (pickFocused) picks[current].focus({preventScroll:true});
    });
  }

  if (document.body.classList.contains('atlas-guide')) {
    const bar = document.createElement('div');
    bar.className = 'atlas-progress';
    bar.setAttribute('aria-hidden','true');
    document.body.append(bar);
    let shot = 0;
    function update() {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.max(0, Math.min(1, scrollY / max)) : 0) + ')';
      shot = 0;
    }
    function queue() { if (!shot) shot = requestAnimationFrame(update); }
    addEventListener('scroll', queue, {passive:true});
    addEventListener('resize', queue, {passive:true});
    if ('ResizeObserver' in window) new ResizeObserver(queue).observe(document.body);
    update();
  }
})();
