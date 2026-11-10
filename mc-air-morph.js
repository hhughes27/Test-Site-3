/* V21: isolated organic typography for only the word 'air'. Loops: crafted, hold, back to Helvetica, hold. */
(() => {
  'use strict';
  const word=document.querySelector('#clear-air-title [data-mc-air]');
  const heading=document.getElementById('clear-air-title');
  if(!word||!heading)return;
  const normal=word.querySelector('.mc-air-normal');
  const wild=word.querySelector('.mc-air-wild');
  if(!normal||!wild)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const ns='http://www.w3.org/2000/svg';
  const filterSvg=document.createElementNS(ns,'svg');
  filterSvg.setAttribute('aria-hidden','true');
  filterSvg.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  const filter=document.createElementNS(ns,'filter');
  const id='mc-clear-air-ink';filter.id=id;
  [['x','-35%'],['y','-55%'],['width','170%'],['height','210%'],['color-interpolation-filters','sRGB']].forEach(([k,v])=>filter.setAttribute(k,v));
  const morphology=document.createElementNS(ns,'feMorphology');
  morphology.setAttribute('in','SourceGraphic');morphology.setAttribute('operator','dilate');morphology.setAttribute('radius','0');morphology.setAttribute('result','grown');
  const blur=document.createElementNS(ns,'feGaussianBlur');blur.setAttribute('in','grown');blur.setAttribute('stdDeviation','0');blur.setAttribute('result','blurred');
  const matrix=document.createElementNS(ns,'feColorMatrix');matrix.setAttribute('in','blurred');matrix.setAttribute('type','matrix');matrix.setAttribute('values','1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0');
  filter.append(morphology,blur,matrix);filterSvg.append(filter);document.body.append(filterSvg);
  let running=false,visible=false,raf=0,runId=0,cur=0,timer=0;
  const HOLD_ALT=3200,HOLD_BASE=2400;
  const clamp=(v)=>Math.min(1,Math.max(0,v));
  const ease=(v)=>{v=clamp(v);return v*v*(3-2*v)};
  function reset(){
    runId++;cancelAnimationFrame(raf);clearTimeout(timer);raf=0;running=false;cur=0;
    normal.style.opacity='1';wild.style.opacity='0';word.style.removeProperty('filter');
    morphology.setAttribute('radius','0');blur.setAttribute('stdDeviation','0');
  }
  function fit(){
    const line=heading.querySelector('.mc-air-line');if(!line)return;
    const parentWidth=heading.getBoundingClientRect().width;
    if(!parentWidth)return;
    // Width can grow for a decorative alternate without affecting line flow.
    const letters=[...normal.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
    const visibleNormalWidth=()=>{
      if(letters){const range=document.createRange();range.selectNodeContents(letters);const width=range.getBoundingClientRect().width;if(width)return width;}
      return normal.getBoundingClientRect().width;
    };
    const naturalWidth=()=>{const a=visibleNormalWidth();return Math.max(a,wild.querySelector('.mc-configured-end-svg')?a:wild.getBoundingClientRect().width,1);};
    word.style.width=Math.ceil(naturalWidth())+'px';
    let size=parseFloat(getComputedStyle(heading).fontSize)||64;
    const maxSize=size, minSize=window.innerWidth<650?17:24;
    for(let i=0;i<8;i++){
      const measured=line.getBoundingClientRect().width;
      if(measured <= parentWidth-4 || size<=minSize)break;
      size=Math.max(minSize,size*Math.min(.97,(parentWidth-4)/measured));
      heading.style.setProperty('font-size',size+'px','important');
      word.style.width=Math.ceil(naturalWidth())+'px';
    }
    align();
  }
  // Pin the crafted word to the Helvetica word: its "a" sits exactly on the Helvetica "a"
  // (same origin, same baseline, same size) and the rest of the crafted word scales with it.
  function align(){
    const svg=wild.querySelector('.mc-configured-end-svg');if(!svg)return;
    const gN=svg.querySelector('.mc-exported-normal'),gW=svg.querySelector('.mc-exported-wild');
    const tN=gN&&gN.querySelector('text'),tW=gW&&gW.querySelector('text');if(!tN||!tW)return;
    const text=[...normal.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());if(!text)return;
    word.style.setProperty('margin-inline','0','important');
    const refSize=parseFloat(tN.style.fontSize)||309.4,wildSize=parseFloat(tW.style.fontSize)||refSize;
    const ax=+tN.getAttribute('x'),ay=+tN.getAttribute('y'),wx=+tW.getAttribute('x'),wy=+tW.getAttribute('y');
    const vb=(svg.getAttribute('viewBox')||'0 0 1600 435').split(/[\s,]+/).map(Number);
    const s=(parseFloat(getComputedStyle(normal).fontSize)||64)/refSize;
    const range=document.createRange();range.selectNodeContents(text);const tr=range.getBoundingClientRect();
    const probe=document.createElement('span');probe.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';
    normal.append(probe);const baseline=probe.getBoundingClientRect().bottom;probe.remove();
    const box=wild.getBoundingClientRect();
    svg.setAttribute('preserveAspectRatio','xMinYMin meet');
    const set=(k,v)=>svg.style.setProperty(k,v,'important');
    set('position','absolute');set('transform','none');set('max-width','none');set('max-height','none');
    set('width',(vb[2]*s)+'px');set('height',(vb[3]*s)+'px');
    set('left',(tr.left-box.left-(ax-vb[0])*s)+'px');set('top',(baseline-box.top-(ay-vb[1])*s)+'px');
    // each crafted letter is fitted to its Helvetica letter by mc-system.js (same box, same size)
    gW.style.removeProperty('transform');gW.style.removeProperty('transform-origin');
    void refSize;void wildSize;void wx;void wy;
  }
  // Morph to the crafted word, hold, reform back to Helvetica, hold, repeat while in view (same rule as "work").
  function animate(){
    if(running||!visible||reduced.matches||document.hidden)return;
    running=true; const thisRun=++runId, start=performance.now(), target=1-cur;
    const duration=1450;
    word.style.setProperty('filter',`url(#${id})`,'important');
    function tick(now){
      if(thisRun!==runId||!visible||document.hidden){reset();return}
      const t=clamp((now-start)/duration), swell=Math.pow(Math.sin(t*Math.PI),.85);
      const px=parseFloat(getComputedStyle(heading).fontSize)||70;
      const m=ease((t-.30)/.44), mix=target?m:1-m;
      normal.style.opacity=String(1-mix);
      wild.style.opacity=String(mix);
      morphology.setAttribute('radius',(Math.min(1.75,px*.014)*swell).toFixed(2));
      blur.setAttribute('stdDeviation',(Math.min(7,px*.075)*swell).toFixed(2));
      matrix.setAttribute('values',`1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 ${(1+12*swell).toFixed(3)} ${(-4*swell).toFixed(3)}`);
      if(t<1)raf=requestAnimationFrame(tick);
      else {normal.style.opacity=target?'0':'1';wild.style.opacity=target?'1':'0';word.style.removeProperty('filter');running=false;raf=0;cur=target;
        timer=setTimeout(animate,target?HOLD_ALT:HOLD_BASE);}
    }
    raf=requestAnimationFrame(tick);
  }
  const observer=new IntersectionObserver(([entry])=>{
    const rect=entry.boundingClientRect;
    const full=rect.top>=0 && rect.bottom<=innerHeight;
    visible=entry.isIntersecting && (entry.intersectionRatio>=.72 || full);
    if(!entry.isIntersecting)reset();else if(visible)animate();
  },{threshold:[0,.35,.72,1]});
  observer.observe(heading);
  let resizeTimer;
  addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(fit,120)},{passive:true});
  (document.fonts?.ready||Promise.resolve()).then(()=>{fit();if(visible)animate()});
  fit();
})();
