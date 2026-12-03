// Case pages: the homepage footer on a sky background, revealed underneath the page.
// The footer is pinned to the bottom of the screen and clipped to its own slot at the end of the page,
// so as the page scrolls up it uncovers the footer, which stays where it is.
// Also shows the Modern Climate emblem next to the wordmark in the top-left corner (it doesn't fall here).
(() => {
  const base = (document.currentScript && document.currentScript.src.replace(/mc-case-footer\.js.*$/, '')) || '../';
  const layout = document.querySelector('.cx-layout');
  if (!layout) return;

  const css = `
.mcf-reveal{position:relative;height:var(--mcf-h,64vh);clip-path:inset(0);margin:0}
html:has(.mcf-reveal){overscroll-behavior-y:none}
html.mc-case-scroll-stop:not(.lenis-smooth){scroll-snap-type:y proximity}
.mcf-scroll-stop{height:1px;margin-top:-1px;pointer-events:none;scroll-snap-align:end;scroll-snap-stop:always}
.mcf-reveal{scroll-snap-align:end}
.mcf-pin{position:fixed;left:0;right:0;bottom:0;overflow:hidden;color:#fff;z-index:0}
.mcf-reveal.is-taller-than-viewport .mcf-pin{position:absolute}
.mcf-sky{position:absolute;inset:-6%;background:#3f78d8 center/cover no-repeat url("${base}assets/video/sky-loop-poster.jpg")}
.mcf-sky video{width:100%;height:100%;object-fit:cover;display:block;filter:blur(24px) saturate(1.6) brightness(.9) contrast(1.06);transform:scale(1.08)}
.mcf-sky::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,50,170,.1),rgba(8,36,140,.32))}
html.mc-dark .mcf-sky video{filter:blur(24px) saturate(1.3) brightness(.62) contrast(1.08)}
.mcf{position:relative;display:flex;flex-direction:column;padding:0 clamp(22px,6vw,96px) 10px;font-family:Inter,"Helvetica Neue",Helvetica,Arial,sans-serif}
.mcf-util{display:grid;grid-template-columns:1.25fr .7fr .35fr;gap:24px;border-top:1px solid rgba(255,255,255,.85);margin:0 calc(-1*clamp(22px,6vw,96px));padding:24px clamp(22px,6vw,96px) 0}
.mcf-reach{display:inline-flex;align-items:center;min-height:42px;padding:0 22px;border:1px solid rgba(255,255,255,.75);border-radius:999px;color:#fff;font:500 12px/1 inherit;letter-spacing:.1em;text-transform:uppercase;text-decoration:none;background:rgba(255,255,255,.06);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);transition:background .25s,color .25s;cursor:pointer}
.mcf-reach:hover{background:#fff;color:#0c2a6e}
.mcf-contact address{font-style:normal;margin:22px 0 10px;font-size:13px;line-height:1.5;opacity:.9}
.mcf-contact a.mcf-tel,.mcf-nav a,.mcf-social a{color:#fff;text-decoration:none}
.mcf-contact a.mcf-tel{font-size:13px;opacity:.9}
.mcf-nav{display:flex;flex-direction:column;gap:12px;font-size:12.5px;letter-spacing:.06em}
.mcf-nav a:hover,.mcf-social a:hover{opacity:.7}
.mcf-social{display:flex;flex-direction:column;gap:18px}
.mcf-social svg{width:15px;height:15px;fill:#fff}
.mcf-word{display:flex;justify-content:center;margin-top:clamp(24px,4vh,48px)}
.mcf-word video,.mcf-word img{width:75.5vw;max-width:none;height:auto;display:block}
@media (max-width:800px){.mcf-util{grid-template-columns:1fr 1fr}.mcf-social{flex-direction:row}.mcf-word video,.mcf-word img{width:92vw}}
`;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  const home = (h) => `${base}index.html${h}`;
  const sec = document.createElement('section');
  sec.className = 'mcf-reveal';
  sec.setAttribute('aria-label', 'Modern Climate footer');
  sec.innerHTML = `<div class="mcf-pin">
  <div class="mcf-sky" aria-hidden="true"><video muted loop playsinline preload="none" data-src="${base}assets/video/clarity-loop.mp4" poster="${base}assets/video/sky-loop-poster.jpg"></video></div>
  <footer class="mcf">
    <div class="mcf-util">
      <div class="mcf-contact">
        <button class="mcf-reach" type="button" data-mc-contact-open="1">Reach out.</button>
        <address>515 Washington Ave N, Suite 200<br>Minneapolis, MN 55401</address>
        <a class="mcf-tel" href="tel:+16125475000">612-547-5000</a>
      </div>
      <nav class="mcf-nav" aria-label="Footer navigation">
        <a href="${home('#open-about')}">ABOUT US</a>
        <a href="${home('#open-capabilities')}">CAPABILITIES</a>
        <a href="#" data-mc-contact-open="1">CONTACT US</a>
        <a href="${home('#open-careers')}">CAREERS</a>
      </nav>
      <div class="mcf-social">
        <a aria-label="Modern Climate on Facebook" href="https://www.facebook.com/modernclimate/" rel="noopener" target="_blank"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M18.666 18h3.333l1.333-5.333h-4.667V10c0-1.373 0-2.667 2.667-2.667h2v-4.48a30 30 0 0 0-3.809-.187c-3.62 0-6.191 2.209-6.191 6.267v3.733h-4v5.333h4v11.333h5.333V18Z"/></svg></a>
        <a aria-label="Modern Climate on Instagram" href="https://www.instagram.com/modernclimate/" rel="noopener" target="_blank"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M10.4 2.667h11.2c4.267 0 7.733 3.467 7.733 7.733v11.2c0 4.267-3.466 7.733-7.733 7.733H10.4c-4.267 0-7.733-3.466-7.733-7.733V10.4c0-4.266 3.466-7.733 7.733-7.733Zm-.266 2.666a4.8 4.8 0 0 0-4.8 4.8v11.734a4.8 4.8 0 0 0 4.8 4.8h11.733a4.8 4.8 0 0 0 4.8-4.8V10.133a4.8 4.8 0 0 0-4.8-4.8H10.134ZM23 7.333a1.667 1.667 0 1 1 0 3.334 1.667 1.667 0 0 1 0-3.334ZM16 9.333a6.667 6.667 0 1 1 0 13.334 6.667 6.667 0 0 1 0-13.334ZM16 12a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/></svg></a>
        <a aria-label="Modern Climate on LinkedIn" href="https://es.linkedin.com/company/modern-climate" rel="noopener" target="_blank"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M9.253 6.667a2.667 2.667 0 1 1-5.333 0 2.667 2.667 0 0 1 5.333 0ZM9.333 11.307H4V28h5.333V11.307ZM17.76 11.307h-5.307V28h5.253v-8.76c0-4.88 6.36-5.333 6.36 0V28h5.267V17.427c0-8.227-9.413-7.92-11.627-3.88l.053-2.24Z"/></svg></a>
      </div>
    </div>
    <div class="mcf-word" role="img" aria-label="Modern Climate">
      <video aria-hidden="true" muted playsinline loop preload="none" disablepictureinpicture width="1920" height="280" poster="${base}mc-wordmark-fri13-v43.png?v=mc-v43-interactive-3d"><source data-src="${base}mc-wordmark-fri13-v43.webm?v=mc-v43-interactive-3d" type="video/webm"><source data-src="${base}mc-wordmark-fri13-v43.mp4?v=mc-v43-interactive-3d" type="video/mp4"></video>
    </div>
  </footer>
</div>`;
  layout.after(sec);

  if (layout.querySelector('.cx-more-head')) {
    const stop = document.createElement('div');
    stop.className = 'mcf-scroll-stop';
    stop.setAttribute('aria-hidden', 'true');
    sec.before(stop);
    document.documentElement.classList.add('mc-case-scroll-stop');

    // Lenis scrolls programmatically, so its wheel gestures need their own stop.
    // Keep consuming the tail of the same gesture until the wheel goes quiet.
    const gestureGap = 200;
    let lastWheel = -Infinity;
    let held = false;
    window.addEventListener('wheel', (event) => {
      const lenis = window.mcLenis;
      if (!lenis || lenis.isStopped || event.ctrlKey || event.shiftKey ||
          !(event.target instanceof Element) ||
          event.target.closest('dialog, .global-menu, .cx-menu, [data-lenis-prevent]') ||
          Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

      const now = performance.now();
      if (now - lastWheel >= gestureGap || event.deltaY < 0) held = false;
      lastWheel = now;
      if (event.deltaY <= 0) return;

      const distance = sec.getBoundingClientRect().top - document.documentElement.clientHeight;
      const scale = event.deltaMode === 1 ? 100 / 6 : event.deltaMode === 2 ? innerHeight : 1;
      const pending = lenis.targetScroll - scrollY;
      if (!held && (distance <= 1 || pending + event.deltaY * scale * .95 < distance)) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      if (!held) lenis.scrollTo(Math.floor(scrollY + distance), { immediate: true });
      held = true;
    }, { capture: true, passive: false });
  }

  // Videos only load and play once the footer is close to being revealed.
  const vids = [...sec.querySelectorAll('video')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let loaded = false;
  new IntersectionObserver((es) => {
    const on = es[0].isIntersecting;
    if (on && !loaded) {
      loaded = true;
      vids.forEach((v) => {
        if (v.dataset.src) v.src = v.dataset.src;
        v.querySelectorAll('source[data-src]').forEach((s) => { s.src = s.dataset.src; });
        v.load();
      });
    }
    vids.forEach((v) => { if (on && !reduce) v.play().catch(() => {}); else v.pause(); });
  }, { rootMargin: '300px 0px' }).observe(sec);

  // Match the slot to the content starting at the divider, with no extra runway.
  const footer = sec.querySelector('.mcf');
  const fit = () => {
    const height = footer.getBoundingClientRect().height;
    sec.style.setProperty('--mcf-h', `${height}px`);
    sec.classList.toggle('is-taller-than-viewport', height > document.documentElement.clientHeight);
  };
  new ResizeObserver(fit).observe(footer);
  addEventListener('resize', fit);
  fit();
})();
