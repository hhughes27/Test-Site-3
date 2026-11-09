/* V38: map the user's authored per-glyph SVGs to their actual Helvetica word frames.
   This changes ONLY the ending artwork, not the V35/V21 organic transition choreography.
   The hidden normal SVG layer is the spatial reference from the designer's HTML export. */
(()=>{'use strict';
 const nodes=[...document.querySelectorAll('.mc-configured-end-svg')];
 if(!nodes.length)return;
 const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
 function arrange(svg){
   const normal=svg.querySelector('.mc-exported-normal');
   const alt=svg.closest('.mc-configured-end');
   const root=alt?.parentElement;
   const base=root?.querySelector('.mc-work-base, .mc-air-normal');
   if(!normal||!alt||!root||!base)return;
   let original;try{original=normal.getBBox()}catch(_){return}
   const originalW=original.width,originalH=original.height;
   const baseBox=base.getBoundingClientRect();
   if(originalW<1||originalH<1||baseBox.width<1)return;
   const unitScale=baseBox.width/originalW;
   // Always scale X and Y by the SAME factor, respecting the author's shapes.
   // The configured wild geometry then retains all of its authored offsets.
   const w=originalW*unitScale,h=originalH*unitScale;
   svg.setAttribute('viewBox',`${original.x} ${original.y} ${originalW} ${originalH}`);
   svg.style.setProperty('width',w+'px','important');
   svg.style.setProperty('height',h+'px','important');
   // A zero-height inline probe sits exactly on the base text's font baseline.
   let marker=base.querySelector('.mc-word-baseline-probe');
   if(!marker){
      marker=document.createElement('i');marker.className='mc-word-baseline-probe';
      marker.setAttribute('aria-hidden','true');
      marker.style.cssText='display:inline-block;width:0;height:0;overflow:hidden;vertical-align:baseline;padding:0;border:0;margin:0';
      base.appendChild(marker);
   }
   const y=marker.getBoundingClientRect().top-alt.getBoundingClientRect().top;
   // SVG text has a font-box tail BELOW the true alphabetic baseline.
   // Honor the author's explicit source baseline (313.2) rather than its bbox bottom.
   const sourceBaseline=Number(normal.querySelector('text')?.getAttribute('y'))||313.2;
   svg.style.setProperty('top',(y-(sourceBaseline-original.y)*unitScale)+'px','important');
   svg.style.setProperty('left','0px','important');
   svg.style.setProperty('visibility','visible');
 }
 let pending=false;
 function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;nodes.forEach(arrange)})}
 // Fonts are external Adobe Web Project CSS; recalculate after the actual faces load.
 const faceNames=['redaction-50','sloop-script-one','casserole-script','pf-pixelscript'];
 if(document.fonts){
   document.fonts.ready.then(schedule);
   document.fonts.addEventListener?.('loadingdone',schedule);
   Promise.allSettled(faceNames.map(f=>document.fonts.load(`400 48px "${f}"`))).then(schedule);
 }
 addEventListener('resize',schedule);
 addEventListener('load',schedule);
 if('ResizeObserver' in window){
   const ro=new ResizeObserver(schedule);
   nodes.forEach(svg=>ro.observe(svg.closest('.mc-configured-end').parentElement));
 }
 schedule();
})();
