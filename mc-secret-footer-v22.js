/* V29 — compact reversible false-bottom footer. Original model, one continuous flight. */
(()=>{'use strict';
const trigger=document.getElementById('mc-footer-easter-trigger');
const icon=trigger?.querySelector('.mc-footer-easter-icon');
const section=document.getElementById('mc-footer-secret');
const track=document.getElementById('mc-secret-track');
const scene=document.getElementById('mc-secret-scene');
const faller=document.getElementById('mc-secret-faller');
const building=scene?.querySelector('.mc-secret-building');
const impact=scene?.querySelector('.mc-secret-impact');
const footer=document.querySelector('.site-footer');
if(!trigger||!icon||!section||!track||!scene||!faller||!building||!footer)return;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const originalParent=faller.parentElement;
// Ground fractures stay coupled to this same moving anvil, never a distant scene layer.
if(impact)faller.appendChild(impact);
let opened=false,start=null,raf=0,hadScroll=false,autonudging=false,autoTimer=0;
function props(map){for(const [k,v] of Object.entries(map)){scene.style.setProperty(k,v);faller.style.setProperty(k,v)}}
function redraw(){
 raf=0; if(!opened||!start)return;
 const vh=window.innerHeight, dist=Math.max(0,window.scrollY-start.scrollY);
 const total=Math.max(1,track.getBoundingClientRect().bottom+window.scrollY-vh-start.scrollY);
 const p=clamp(dist/total);
 if(dist>145)hadScroll=true;
 // Entire 515 illustration stays inside one sticky viewport. No separate blue prelude.
 // Short initial nudge is visual only; the click cues about 100px of page movement.
 const elapsed=performance.now()-start.clickTime;
 const timeNudge=reduce.matches?1:smooth(elapsed/480);
 // A brief spring-like dip after click; it resolves into the user-controlled scroll flight.
 const rebound=reduce.matches?0:(elapsed<550?Math.sin(elapsed/77)*2.6*(1-timeNudge):0);
 const extraY=27*timeNudge+rebound;
 const roofT=smooth((p-.04)/.48);
 const fallT=smooth((p-.52)/.44);
 // Grows to roof size, then keeps growing a lot as it falls so it lands big.
 const size=p<=.52?lerp(start.size,start.finalSize,roofT):lerp(start.finalSize,start.landSize,smooth((p-.52)/.40));
 // The MC falls down the viewport rather than snapping upward to another instance.
 const br=building.getBoundingClientRect();
 const roofY=clamp(br.top+br.height*.17,vh*.25,vh*.56);
 const groundY=clamp(br.top+br.height*.917-start.landSize*.32,vh*.62,vh*.92);
 const introY=start.y+extraY-Math.min(dist,vh*.62);
 const y=p<=.52?lerp(introY,roofY,roofT):lerp(roofY,groundY,fallT);
 const ready=document.body.classList.contains('falling-logo-3d-ready');
 const mesh=ready?1:0; // Exclusive handoff: never blend a pale SVG ghost over the 3D mesh.
 faller.style.setProperty('--mc-flight-x',start.x.toFixed(2)+'px');
 faller.style.setProperty('--mc-flight-y',y.toFixed(2)+'px');
 faller.style.setProperty('--mc-flight-size',size.toFixed(2)+'px');
 faller.style.setProperty('--mc-flight-h',(size*1.14).toFixed(2)+'px');
 faller.style.setProperty('--mc-flight-mesh',mesh.toFixed(4));
 faller.style.setProperty('--mc-flight-fallback',(1-mesh).toFixed(4));
 // Finish the existing 3D connector rotation near the roof, then fall straight.
 const turn=smooth((p-.09)/.43);
 window.mcFallingLogo3D?.setProgress?.(turn);
 const left=smooth((p-.035)/.13);
 const right=smooth((p-.16)/.13); // Both headlines visible BEFORE the anvil passes them.
 const story=smooth((p-.45)/.17);
 const impactReveal=smooth((fallT-.955)/.045);
 props({'--mc-fall':turn.toFixed(4),
  '--mc-left-opacity':left.toFixed(4),
  '--mc-right-opacity':right.toFixed(4),
  '--mc-story':story.toFixed(4),
  '--mc-story-offset':(12*(1-story)).toFixed(2)+'px',
  '--mc-globe-opacity':smooth((p-.58)/.20).toFixed(4),
  '--mc-grid-opacity':(.54*smooth((p-.03)/.62)).toFixed(4),
  '--mc-grid-clip':((1-smooth((p-.04)/.60))*100).toFixed(2)+'%',
  '--mc-impact-opacity':impactReveal.toFixed(4),
  '--mc-impact-scale':(.82+.18*impactReveal).toFixed(4),
  '--mc-impact-y':(groundY+start.landSize*.13).toFixed(2)+'px'});
 // When manually reversing all the way into the footer, show its real emblem again.
 if(hadScroll && dist<4 && !autonudging){close(true);return}
 if(p<.035 && elapsed<550) raf=requestAnimationFrame(redraw);
}
function schedule(){if(!raf)raf=requestAnimationFrame(redraw)}
function open(){
 if(opened)return;
 const r=icon.getBoundingClientRect();
 opened=true;section.hidden=false;
 const finalSize=clamp(window.innerWidth*.043,38,68);
 const landSize=clamp(window.innerWidth*.13,110,250);
 start={scrollY:window.scrollY,x:r.left+r.width/2,y:r.top+r.height/2,
   size:r.width,finalSize,landSize,clickTime:performance.now()};
 hadScroll=false;autonudging=true;
 trigger.setAttribute('aria-expanded','true');
 footer.classList.add('mc-secret-is-open');
 document.documentElement.style.overflowAnchor='none';
 document.body.appendChild(faller); // SAME canvas, not another MC logo.
 faller.classList.add('mc-flight-active');
 props({'--mc-left-opacity':'0','--mc-right-opacity':'0','--mc-story':'0',
   '--mc-globe-opacity':'0','--mc-impact-opacity':'0'});
 window.mcFallingLogo3D?.setProgress?.(0);
 redraw();
 // First let the tiny emblem dip in place, then gently lift the footer by less
 // than one-eighth of the viewport. Stop there: the rest is the visitor's scroll.
 autoTimer=setTimeout(()=>{
   if(!opened)return;
   window.scrollBy({top:Math.min(178,window.innerHeight*.20),behavior:reduce.matches?'instant':'smooth'});
   setTimeout(()=>{autonudging=false},650);
 },520);
}
function close(fromReverse=false){
 if(!opened)return;
 opened=false;clearTimeout(autoTimer);autonudging=false;
 if(raf){cancelAnimationFrame(raf);raf=0}
 faller.classList.remove('mc-flight-active');
 for(const prop of ['--mc-flight-x','--mc-flight-y','--mc-flight-size','--mc-flight-h','--mc-flight-mesh','--mc-flight-fallback'])faller.style.removeProperty(prop);
 originalParent.appendChild(faller);
 footer.classList.remove('mc-secret-is-open');
 if(!fromReverse)footer.scrollIntoView({behavior:'instant',block:'end'});
 section.hidden=true;
 trigger.setAttribute('aria-expanded','false');
 document.documentElement.style.overflowAnchor='';
 window.mcFallingLogo3D?.setProgress?.(0);
 start=null;
 if(!fromReverse)trigger.focus({preventScroll:true});
}
trigger.addEventListener('click',open);
section.querySelectorAll('.mc-secret-return,.mc-secret-exit').forEach(el=>el.addEventListener('click',()=>close(false)));
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule,{passive:true});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened)close(false)});
})();
