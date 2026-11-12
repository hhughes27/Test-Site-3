// Modern Climate case pages: always the dark look (no light / dark switch).
(() => {
  const root = document.documentElement;
  root.classList.add('mc-dark');
  root.classList.remove('mc-light');
  try { localStorage.removeItem('mc-theme'); } catch (_) {}
})();
