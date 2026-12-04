(() => {
  const coastStop = new URLSearchParams(location.search).get('atlas');
  if (!['hamnoy','sakrisoy','reine','a'].includes(coastStop)) return;
  document.querySelectorAll('[data-atlas-back]').forEach(link => {
    link.hash = 'place-norway/'+coastStop;
  });
})();
