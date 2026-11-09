/* V40: one owner for custom SVG endpoint geometry, no competing V38/V39 reflows. */
(()=>{'use strict';
 const nodes=[...document.querySelectorAll('.mc-configured-end-svg')];
 if(!nodes.length)return;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 let scheduled=false;
 const observe=new Set();
 const getTextRange=base=>{
  const child=[...base.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
  if(!child)return base.getBoundingClientRect();
  const r=document.createRange();r.selectNodeContents(child);
  return r.getBoundingClientRect();
 };
 function fit(svg){
  const normal=svg.querySelector('.mc-exported-normal');
  const wild=svg.querySelector('.mc-exported-wild');
  const container=svg.closest('.mc-configured-end');
  const root=container?.parentElement;
  const base=root?.querySelector('.mc-work-base,.mc-air-normal');
  if(!normal||!wild||!root||!base||!container)return;
  // Only the original, authored normal and wild glyph layers determine the coordinate system.
  let n,w;try{n=normal.getBBox();w=wild.getBBox()}catch(e){return}
  if(n.width<1||n.height<1||w.width<1||w.height<1)return;
  const baseRect=root.hasAttribute('data-mc-air')?getTextRange(base):base.getBoundingClientRect();
  const mount=container.getBoundingClientRect();
  if(baseRect.width<2||baseRect.height<2)return;
  const unit=baseRect.width/n.width;
  const baseLine=(()=>{
   let probe=base.querySelector('.mc-word-baseline-probe');
   if(!probe){probe=document.createElement('i');probe.className='mc-word-baseline-probe';
    probe.setAttribute('aria-hidden','true');probe.style.cssText='display:inline-block;width:0;height:0;overflow:hidden;vertical-align:baseline;padding:0;border:0;margin:0';base.appendChild(probe)}
   return probe.getBoundingClientRect().top;
  })();
  const originalBaseline=Number(normal.querySelector('text')?.getAttribute('y'))||313.2;
  // Preserve original, unscaled endpoints (no extra SVG group transform from the previous fitter).
  wild.removeAttribute('transform');
  svg.setAttribute('viewBox',`${n.x} ${n.y} ${n.width} ${n.height}`);
  svg.setAttribute('preserveAspectRatio','xMinYMin meet');
  svg.style.setProperty('width',(n.width*unit)+'px','important');
  svg.style.setProperty('height',(n.height*unit)+'px','important');
  svg.style.setProperty('left',(baseRect.left-mount.left)+'px','important');
  svg.style.setProperty('top',(baseLine-mount.top-(originalBaseline-n.y)*unit)+'px','important');
  svg.style.setProperty('visibility','visible');
  // The exported stylized glyphs have smaller visual strokes than the normal Helvetica.
  // Scale the *whole word* uniformly around its source baseline—not per character.
  // Calibrated against the user's V39 screenshots; retain exact font/case/kern choices.
  const isAir=root.hasAttribute('data-mc-air');
  const optical=isAir?1.52:1.38;
  svg.style.setProperty('--mc-endpoint-optical-scale',String(optical));
  svg.style.setProperty('--mc-endpoint-origin',`50% ${((originalBaseline-n.y)/n.height*100).toFixed(2)}%`);
 }
 function update(){scheduled=false;nodes.forEach(fit)}
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(update)}}
 addEventListener('resize',schedule,{passive:true});addEventListener('load',schedule);
 document.fonts?.ready.then(schedule);
 document.fonts?.addEventListener?.('loadingdone',schedule);
 if('ResizeObserver'in window){
  const ro=new ResizeObserver(schedule);
  for(const svg of nodes){const el=svg.closest('.mc-work-morph,.mc-air-word');if(el){observe.add(el);ro.observe(el)}}
 }
 schedule();
})();
