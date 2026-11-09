/* V39: measure the actual type rails instead of allowing independent old-font widths to spill out. */
(()=>{'use strict';
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let queued=false;
 const svgList=[...document.querySelectorAll('.mc-configured-end-svg')];
 function fitEndpoint(svg){
  const normal=svg.querySelector('.mc-exported-normal');
  const wild=svg.querySelector('.mc-exported-wild');
  const container=svg.closest('.mc-configured-end');
  const word=container?.parentElement;
  const base=word?.querySelector('.mc-work-base,.mc-air-normal');
  if(!normal||!wild||!container||!word||!base)return;
  // AIR has a 1.75em layout slot whose width is much wider than its ink.
  // Measure the actual text range instead of that block container, otherwise
  // its exported word scales ~60% too large and climbs above the baseline.
  let box=base.getBoundingClientRect();
  if(svg.closest('[data-mc-air]')){
    const letters=[...base.childNodes].find(node=>node.nodeType===Node.TEXT_NODE&&node.textContent.trim());
    if(letters){const range=document.createRange();range.selectNodeContents(letters);box=range.getBoundingClientRect();}
  }
  if(!box.width||!box.height)return;
  // Read untransformed editor paths; the exported glyph positions remain unchanged.
  wild.removeAttribute('transform');
  let n,w;
  try{n=normal.getBBox();w=wild.getBBox();}catch(e){return;}
  if(!n.width||!n.height||!w.width||!w.height)return;
  const isAir=!!svg.closest('[data-mc-air]');
  // Global uniform scaling, never individual-character distortion.
  // Limit both height and width to the original Helvetica footprint.
  const maxW=n.width*(isAir?.99:1.03), maxH=n.height*(isAir?1.00:1.06);
  const scale=clamp(Math.min(1,maxW/w.width,maxH/w.height),.20,1);
  const x=n.x+n.width/2-scale*(w.x+w.width/2);
  const y=n.y+n.height/2-scale*(w.y+w.height/2);
  wild.setAttribute('transform',`matrix(${scale} 0 0 ${scale} ${x} ${y})`);
  svg.setAttribute('viewBox',`${n.x} ${n.y} ${n.width} ${n.height}`);
  svg.setAttribute('preserveAspectRatio','xMinYMin meet');
  const unit=box.width/n.width;
  const originalBaseline=Number(normal.querySelector('text')?.getAttribute('y'))||313.2;
  const mount=container.getBoundingClientRect();
  const width=n.width*unit,height=n.height*unit;
  const lineProbe=base.querySelector('.mc-word-baseline-probe')||document.createElement('i');
  if(!lineProbe.isConnected){lineProbe.className='mc-word-baseline-probe';lineProbe.setAttribute('aria-hidden','true');
    lineProbe.style.cssText='display:inline-block;width:0;height:0;overflow:hidden;vertical-align:baseline;padding:0;border:0;margin:0';base.appendChild(lineProbe);}
  const baseline=lineProbe.getBoundingClientRect().top;
  svg.style.setProperty('width',width+'px','important');
  svg.style.setProperty('height',height+'px','important');
  svg.style.setProperty('left',(box.left-mount.left)+'px','important');
  svg.style.setProperty('top',(baseline-mount.top-(originalBaseline-n.y)*unit)+'px','important');
  svg.style.visibility='visible';
 }
 function fitCapability(){
  for(const panel of document.querySelectorAll('#capabilities .discipline-panel.is-active')){
   const col=panel.querySelector('.discipline-copy'),h=col?.querySelector('h3');
   if(!col||!h||!col.clientWidth)return;
   h.style.removeProperty('font-size');
   const available=col.clientWidth-3;
   let size=parseFloat(getComputedStyle(h).fontSize)||50;
   for(let i=0;i<18&&h.scrollWidth>available;i++){
     const ratio=available/h.scrollWidth;
     size=Math.max(16,size*Math.min(.975,ratio));
     h.style.setProperty('font-size',size+'px','important');
   }
  }
 }
 function fit(){queued=false;fitCapability();svgList.forEach(fitEndpoint);}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(fit);}}
 const panelRoot=document.querySelector('#capabilities');
 if(panelRoot){
  const observer=new MutationObserver(schedule);
  observer.observe(panelRoot,{subtree:true,attributes:true,attributeFilter:['class','hidden','aria-selected']});
 }
 addEventListener('resize',schedule,{passive:true});
 addEventListener('load',schedule);
 document.fonts?.ready.then(schedule);
 document.fonts?.addEventListener?.('loadingdone',schedule);
 if('ResizeObserver'in window){
  const ro=new ResizeObserver(schedule);
  for(const el of [...document.querySelectorAll('.discipline-stage'),...svgList.map(s=>s.closest('.mc-work-morph,.mc-air-word'))].filter(Boolean))ro.observe(el);
 }
 schedule();
})();
