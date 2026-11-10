/* V35: The Work word grows into a single crafted alternate, holds, then reforms back, on a loop while in view.
   Replays on Work overview re-entry, archive reopen, and List/Globe/Grid switch.
   Does not modify the existing 'shifts.' or footer wordmark animations. */
(()=>{'use strict';
 const nodes=[...document.querySelectorAll('[data-mc-work-morph]')];
 if(!nodes.length)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const NS='http://www.w3.org/2000/svg';
 const storage=document.createElementNS(NS,'svg');storage.setAttribute('aria-hidden','true');
 storage.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
 document.body.appendChild(storage);
 const clamp=x=>Math.max(0,Math.min(1,x));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const states=new Map();
 nodes.forEach((el,index)=>{
  const base=el.querySelector('.mc-work-base'), alt=el.querySelector('.mc-work-alt');
  if(!base||!alt)return;
  const filter=document.createElementNS(NS,'filter');
  filter.id='mc-work-liquid-'+index;
  [['x','-24%'],['y','-35%'],['width','150%'],['height','175%'],['color-interpolation-filters','sRGB']].forEach(([k,v])=>filter.setAttribute(k,v));
  const morph=document.createElementNS(NS,'feMorphology');morph.setAttribute('in','SourceGraphic');morph.setAttribute('operator','dilate');morph.setAttribute('radius','0');morph.setAttribute('result','wide');
  const blur=document.createElementNS(NS,'feGaussianBlur');blur.setAttribute('in','wide');blur.setAttribute('stdDeviation','0');blur.setAttribute('result','soft');
  const matrix=document.createElementNS(NS,'feColorMatrix');matrix.setAttribute('in','soft');matrix.setAttribute('type','matrix');matrix.setAttribute('values','1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0');
  filter.append(morph,blur,matrix);storage.appendChild(filter);
  states.set(el,{el,base,alt,filter,morph,blur,matrix,raf:0,timer:0,cur:0,on:false});
 });
 // Morph to the crafted word, hold, morph back to Helvetica, hold, repeat while in view.
 const HOLD_ALT=3200,HOLD_BASE=2400,DURATION=1420;
 function reset(st){if(!st)return;st.on=false;clearTimeout(st.timer);cancelAnimationFrame(st.raf);st.raf=0;st.cur=0;st.el.style.filter='none';st.base.style.opacity='1';st.alt.style.opacity='0';}
 function morphTo(st,target,done){
  const start=performance.now();
  const draw=now=>{
   if(!st.el.isConnected||!st.on)return;
   const t=clamp((now-start)/DURATION),s=Math.pow(Math.sin(Math.PI*t),.8);
   const px=parseFloat(getComputedStyle(st.el).fontSize)||70;
   st.morph.setAttribute('radius',(Math.min(2,px*.015)*s).toFixed(2));
   st.blur.setAttribute('stdDeviation',(Math.min(11,px*.095)*s).toFixed(2));
   const gain=1+13*s,offset=-5.2*s;
   st.matrix.setAttribute('values',`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${gain.toFixed(3)} ${offset.toFixed(3)}`);
   st.el.style.filter=`url(#${st.filter.id})`;
   const m=smooth((t-.32)/.36),mix=target?m:1-m;
   st.base.style.opacity=String(1-mix);st.alt.style.opacity=String(mix);
   if(t<1)st.raf=requestAnimationFrame(draw);
   else{st.el.style.filter='none';st.base.style.opacity=target?'0':'1';st.alt.style.opacity=target?'1':'0';st.raf=0;st.cur=target;done();}
  };
  st.raf=requestAnimationFrame(draw);
 }
 function cycle(st){
  if(!st.on)return;
  const target=1-st.cur;
  morphTo(st,target,()=>{st.timer=setTimeout(()=>cycle(st),target?HOLD_ALT:HOLD_BASE)});
 }
 function play(st){if(!st||reduced.matches)return;reset(st);st.on=true;cycle(st);}
 const overview=nodes.find(n=>n.dataset.mcWorkMorph==='overview');
 const archive=nodes.find(n=>n.dataset.mcWorkMorph==='archive');
 const overviewState=states.get(overview),archiveState=states.get(archive);
 if(overview&&overviewState){
  const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
   if(e.isIntersecting){play(overviewState);}else{reset(overviewState);}
  }),{threshold:.47});observer.observe(overview);
 }
 const browser=document.getElementById('work-browser');
 if(browser&&archiveState){
  const refresh=()=>{if(!browser.open)return;reset(archiveState);requestAnimationFrame(()=>play(archiveState))};
  new MutationObserver(()=>{if(browser.open)refresh();else reset(archiveState)}).observe(browser,{attributes:true,attributeFilter:['open']});
  browser.addEventListener('click',event=>{
   if(event.target.closest('[data-work-view-tab]'))setTimeout(refresh,35);
  });
  browser.addEventListener('keydown',event=>{
   if(event.target.closest('[data-work-view-tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(event.key))setTimeout(refresh,45);
  });
  browser.addEventListener('close',()=>reset(archiveState));
 }
})();
