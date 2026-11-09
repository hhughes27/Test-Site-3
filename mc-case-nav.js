/* Reopen the existing List / Globe / Grid archive after returning from a case study. */
window.addEventListener('load', () => {
  const p = new URLSearchParams(location.search);
  const view = p.get('work');
  if (!['list','globe','grid'].includes(view)) return;
  const opener=document.querySelector('[data-work-browser-open]');
  if (!opener) return;
  opener.click();
  if (view !== 'list') window.setTimeout(() => {
    document.querySelector('[data-work-view-tab="'+view+'"]')?.click();
  }, 100);
});
