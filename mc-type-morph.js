/* Modern Climate live lettering: organic growth and reforming, not font-flashing.
   Based on the SVG filter sequence (Gaussian Blur and alpha threshold) used by
   the Bleibtgleich text reveal; extended here to alternate two live word outlines.
   The original hero CHANGE GIF and animated Modern Climate wordmark are untouched. */
(() => {
  'use strict';
  const nodes = [...document.querySelectorAll('[data-mc-morph]')];
  if (!nodes.length) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FONT_STATES = [
    {family:'"Totally",Arial,sans-serif',weight:'700',style:'normal'},
    {family:'"Palace",Georgia,serif',weight:'400',style:'normal'},
    {family:'"Totally",Arial,sans-serif',weight:'700',style:'normal'},
    {family:'Georgia,"Times New Roman",serif',weight:'700',style:'italic'},
  ];
  // Base, alternate, base, alternate: every change reforms back to the base face before the next.
  // A longer, visible liquid transformation rather than an almost instantaneous flicker.
  // 1.85 seconds of organic reforming, followed by ~5.1 seconds of crisp lettering.
  const PERIOD = 7000;
  const MORPH_MS = 1850;
  const svgNS = 'http://www.w3.org/2000/svg';
  const elem = type => document.createElementNS(svgNS, type);
  const filterStore = elem('svg');
  filterStore.setAttribute('aria-hidden','true');
  filterStore.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none';
  document.body.prepend(filterStore);
  const states = [];
  const visibility = new IntersectionObserver(entries => {
    entries.forEach(e => { e.target.dataset.morphVisible = String(e.isIntersecting); });
  }, {rootMargin:'130px'});
  const applyFace = (el, f) => {
    el.style.fontFamily=f.family;
    el.style.fontWeight=f.weight;
    el.style.fontStyle=f.style;
  };
  nodes.forEach((wrap, i) => {
    const ink = wrap.querySelector('.mc-morph-ink');
    if (!ink) return;
    const value = ink.textContent.trim();
    ink.textContent = '';
    const first = document.createElement('span');
    const second = document.createElement('span');
    first.className = second.className = 'mc-morph-face';
    first.textContent = second.textContent = value;
    first.style.opacity = '1';second.style.opacity='0';
    applyFace(first,FONT_STATES[0]);applyFace(second,FONT_STATES[1]);
    ink.append(first,second);
    const filter = elem('filter');
    filter.setAttribute('id', `mc-organic-letter-${i}`);
    [['x','-30%'],['y','-55%'],['width','160%'],['height','210%'],['color-interpolation-filters','sRGB']]
      .forEach(([k,v])=>filter.setAttribute(k,v));
    const dilation = elem('feMorphology');
    dilation.setAttribute('in','SourceGraphic');
    dilation.setAttribute('operator','dilate');
    dilation.setAttribute('radius','0');
    dilation.setAttribute('result','grown');
    const blur = elem('feGaussianBlur');
    blur.setAttribute('in','grown');blur.setAttribute('stdDeviation','0');blur.setAttribute('result','soft');
    const color = elem('feColorMatrix');
    color.setAttribute('in','soft');color.setAttribute('type','matrix');
    color.setAttribute('values','1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0');
    filter.append(dilation,blur,color);filterStore.append(filter);
    states.push({wrap,ink,faces:[first,second],filter,dilation,blur,color,index:0,active:0,running:false});
    visibility.observe(wrap);
  });
  function sizeWord(st) {
    if (st.running) return;
    const {wrap,ink,faces}=st;
    const remember=faces.map(x=>({family:x.style.fontFamily,weight:x.style.fontWeight,style:x.style.fontStyle,opacity:x.style.opacity}));
    let largest=0;
    wrap.style.width='auto';ink.style.width='max-content';
    for (const el of faces) {
      el.style.opacity='1';
      for (const font of FONT_STATES) {
        applyFace(el,font);
        largest=Math.max(largest,el.getBoundingClientRect().width);
      }
    }
    faces.forEach((el,i)=>{
      el.style.fontFamily=remember[i].family;el.style.fontWeight=remember[i].weight;
      el.style.fontStyle=remember[i].style;el.style.opacity=remember[i].opacity;
    });
    wrap.style.width=`${Math.ceil(largest+5)}px`;
    ink.style.width='100%';
  }
  const ease=(a,b,t)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x);};
  function fluid(st,t) {
    // Keep stems growing and merging for the middle of the move; finish fully sharp.
    const intensity=Math.pow(Math.sin(Math.PI*t),.7);
    const px=parseFloat(getComputedStyle(st.ink).fontSize)||80;
    const smear=Math.min(9.2,Math.max(3.2,px*.065))*intensity;
    const expansion=Math.min(1.7,Math.max(.4,px*.011))*intensity;
    st.dilation.setAttribute('radius',expansion.toFixed(2));
    st.blur.setAttribute('stdDeviation',smear.toFixed(2));
    const gain=1+15*intensity,offset=-5.5*intensity;
    st.color.setAttribute('values',`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${gain.toFixed(3)} ${offset.toFixed(3)}`);
  }
  function run(st) {
    if (st.running || reduced.matches || document.hidden || st.wrap.dataset.morphVisible==='false') return;
    st.running=true;
    const from=st.faces[st.active],to=st.faces[1-st.active];
    const next=(st.index+1)%FONT_STATES.length;
    applyFace(to,FONT_STATES[next]);to.style.opacity='0';
    st.ink.style.setProperty('filter',`url(#${st.filter.id})`,'important');
    const start=performance.now();
    function draw(now) {
      const t=Math.min(1,(now-start)/MORPH_MS);
      // Both silhouettes share an expanding, merging ink mass while the face changes.
      const mix=ease(.49,.51,t);
      from.style.opacity=String(1-mix);
      to.style.opacity=String(mix);
      fluid(st,t);
      if (t<1 && st.wrap.isConnected && !reduced.matches) return requestAnimationFrame(draw);
      to.style.opacity='1';from.style.opacity='0';
      fluid(st,0);st.ink.style.removeProperty('filter');
      st.active=1-st.active;st.index=next;st.running=false;
    }
    requestAnimationFrame(draw);
  }
  (document.fonts?.ready||Promise.resolve()).then(()=>{
    states.forEach(sizeWord);
    if (reduced.matches) return;
    states.forEach((st,i)=>{
      const delay=750+i*430;
      setTimeout(()=>{run(st);setInterval(()=>run(st),PERIOD)},delay);
    });
  });
  let resizeTimer;
  window.addEventListener('resize',()=>{
    clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>states.forEach(sizeWord),160);
  },{passive:true});
})();
