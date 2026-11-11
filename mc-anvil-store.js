// The anvil store: click the anvil once it has landed on the guy in the footer.
// A popup in the same dark style as the "Let's talk." form: the anvil story, then a few things to buy.
// "Get one" opens the contact form with the item filled in as the interest, until a real shop link exists
// (set data-href on an item's button to send it straight to a checkout page instead).
(() => {
  'use strict';
  if (document.getElementById('mc-anvil-store')) return;

  const MARK = 'assets/brand/mc-monogram.svg';
  const shirt = `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M70 38 L44 50 L22 86 L46 98 L56 82 L56 168 L144 168 L144 82 L154 98 L178 86 L156 50 L130 38 C124 52 112 58 100 58 C88 58 76 52 70 38 Z"/></svg>`;
  const cap = `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M42 120 C42 76 68 52 104 52 C140 52 160 78 160 116 Z"/><path d="M42 120 L160 116 C176 116 186 122 186 130 L60 134 C50 134 42 128 42 120 Z"/><circle cx="104" cy="50" r="5"/></svg>`;
  const tote = `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M48 74 L152 74 L160 172 L40 172 Z"/><path d="M76 74 C76 40 124 40 124 74"/></svg>`;
  const items = [
    { name: 'Anvil tee', note: 'Heavyweight cotton, white mark', art: shirt, markY: 50 },
    { name: 'Anvil cap', note: 'Six-panel, embroidered mark', art: cap, markY: 49 },
    { name: 'Anvil tote', note: 'Canvas, built to carry', art: tote, markY: 56 },
  ];

  const css = document.createElement('style');
  css.textContent = `
#mc-anvil-store{width:min(980px,calc(100vw - 32px));max-width:980px;max-height:min(92dvh,860px);padding:0;border:1px solid rgba(255,255,255,.25);
  border-radius:18px;background:rgba(17,21,28,.94);color:#fff;box-shadow:0 30px 120px rgba(0,0,0,.45);overflow:auto;overscroll-behavior:contain}
#mc-anvil-store::backdrop{background:rgba(4,6,10,.51);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}
#mc-anvil-store .as-shell{padding:clamp(24px,4vw,48px);font-family:"Helvetica Neue",Helvetica,Arial,sans-serif}
#mc-anvil-store .as-head{display:flex;align-items:center;justify-content:space-between;gap:24px}
#mc-anvil-store .as-eyebrow{font-size:11px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:#eee}
#mc-anvil-store .as-close{height:44px;padding:0 20px;border:1px solid rgba(255,255,255,.4);border-radius:44px;background:transparent;color:#fff;
  font:500 11px/1 "Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}
#mc-anvil-store .as-close:hover{background:#fff;color:#111}
#mc-anvil-store h2{margin:clamp(28px,4vw,44px) 0 0;font-size:clamp(40px,5.28vw,76px);font-weight:700;line-height:.96;letter-spacing:-.045em}
#mc-anvil-store .as-story{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(16px,3vw,40px);margin:clamp(20px,2.6vw,32px) 0 0;max-width:760px}
#mc-anvil-store .as-story p{margin:0;font-size:clamp(16px,1.25vw,18px);line-height:1.45;color:rgba(255,255,255,.72)}
#mc-anvil-store .as-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(12px,1.6vw,20px);margin-top:clamp(32px,4vw,52px)}
#mc-anvil-store .as-item{display:flex;flex-direction:column;gap:14px;min-width:0}
#mc-anvil-store .as-art{position:relative;aspect-ratio:1;border-radius:12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);display:grid;place-items:center}
#mc-anvil-store .as-art svg{width:72%;height:72%;fill:none;stroke:#fff;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
#mc-anvil-store .as-art img{position:absolute;left:50%;width:11%;transform:translate(-50%,-50%);filter:invert(1)}
#mc-anvil-store .as-name{display:flex;justify-content:space-between;align-items:baseline;gap:12px}
#mc-anvil-store .as-name strong{font-size:18px;font-weight:700;letter-spacing:-.02em}
#mc-anvil-store .as-note{margin:-8px 0 0;font-size:13px;line-height:1.45;color:rgba(255,255,255,.6)}
#mc-anvil-store .as-buy{align-self:flex-start;display:inline-flex;align-items:center;height:44px;padding:0 22px;border:1px solid #fff;border-radius:44px;
  color:#fff;text-decoration:none;font:500 11px/1 "Helvetica Neue",Helvetica,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;background:transparent}
#mc-anvil-store .as-buy:hover{background:#fff;color:#111}
@media(max-width:760px){#mc-anvil-store .as-story{grid-template-columns:1fr}#mc-anvil-store .as-grid{grid-template-columns:1fr 1fr}}
@media(max-width:480px){#mc-anvil-store .as-grid{grid-template-columns:1fr}}`;
  document.head.append(css);

  const d = document.createElement('dialog');
  d.id = 'mc-anvil-store';
  d.setAttribute('aria-labelledby', 'mc-anvil-store-title');
  d.innerHTML = `<div class="as-shell">
<div class="as-head"><span class="as-eyebrow">The anvil store</span><button class="as-close" type="button" aria-label="Close the anvil store">Close ×</button></div>
<h2 id="mc-anvil-store-title">Built to change.<br>Made to last.</h2>
<div class="as-story">
<p>An anvil is built to withstand years of making. It holds steady while something new takes shape.</p>
<p>The tools change. The ideas evolve. What we make keeps moving forward.</p>
</div>
<div class="as-grid">${items.map((it) => `<div class="as-item">
<div class="as-art">${it.art}<img alt="" src="${MARK}" style="top:${it.markY}%"></div>
<div class="as-name"><strong>${it.name}</strong></div>
<p class="as-note">${it.note}</p>
<a class="as-buy" href="#mc-contact-dialog" data-mc-contact-open="1" data-contact-interest="Store: ${it.name}">Get one</a>
</div>`).join('')}</div>
</div>`;
  document.body.append(d);

  const close = () => { if (d.open) d.close(); };
  d.querySelector('.as-close').addEventListener('click', close);
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  // "Get one": the contact form opens on top (site script), then the store steps out of the way
  d.querySelectorAll('.as-buy').forEach((a) => a.addEventListener('click', (e) => {
    if (a.dataset.href) { e.preventDefault(); location.href = a.dataset.href; return; }
    setTimeout(close, 0);
  }));

  window.mcOpenAnvilStore = () => { if (!d.open) d.showModal(); };
})();
