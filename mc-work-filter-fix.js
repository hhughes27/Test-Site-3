/* Isolated All Work filtering: safe even if the larger enhancements script errors. */
(() => {
  'use strict';
  const select = document.getElementById('mc-work-category');
  const browser = document.getElementById('work-browser');
  if (!select || !browser) return;
  const rows = [...browser.querySelectorAll('.work-list-row')];
  const cards = [...browser.querySelectorAll('.work-grid-card')];
  const projects = [...browser.querySelectorAll('.work-globe-node:not(.work-placeholder-node)')];
  // Older versions injected a project counter here; remove it completely.
  browser.querySelectorAll('.mc-work-filter-count').forEach(el => el.remove());
  const categories = (el) => (el.dataset.mcService || '').toLowerCase().split(/\s+/).filter(Boolean);
  function apply() {
    const selected = select.value;
    let visible = 0;
    for (const node of rows) {
      const match = selected === 'all' || categories(node).includes(selected);
      node.dataset.mcHidden = String(!match);
      node.hidden = !match;
      node.style.setProperty('display',match ? 'grid' : 'none','important');
      if (match) visible++;
    }
    for (const node of cards) {
      const match = selected === 'all' || categories(node).includes(selected);
      node.dataset.mcHidden = String(!match);
      node.hidden = !match;
      node.style.setProperty('display',match ? 'block' : 'none','important');
    }
    // The globe contains extra future-project placeholders, not all of which
    // have category metadata. Leave its spatial layout unchanged for now.
    const first = rows.find(row => !row.hidden);
    browser.querySelectorAll('[data-work-preview-image]').forEach(image => {
      image.classList.toggle('is-active',Boolean(first && image.dataset.workPreviewImage === first.dataset.workPreview));
    });
  }
  select.addEventListener('change', apply);
  browser.addEventListener('click', ev => { if (ev.target.closest('[data-work-view-tab]')) requestAnimationFrame(apply); });
  apply();
})();
