/* V36 — presentation-only refinements; original morph/3D assets remain intact. */
(()=>{'use strict';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
// Header metadata fades out sooner than before, and restores on scroll-up.
const hero=document.querySelector('.hero');
if(hero){
 let pending=false;
 const draw=()=>{pending=false;const d=Math.max(0,-hero.getBoundingClientRect().top);
  const t=clamp(d/(Math.max(1,innerHeight)*.065));
  hero.style.setProperty('--hero-info-opacity',(1-(t*t*(3-2*t))).toFixed(4));};
 const req=()=>{if(!pending){pending=true;requestAnimationFrame(draw)}};
 addEventListener('scroll',req,{passive:true});addEventListener('resize',req);draw();
}
// Playback is managed by V37 so no competing observers can reset the GIF.
// Normalize the provisional font to the same visible footprint as 'work'.
// A user's later exported custom HTML can replace these exact endpoints.
function fitWork(){
 for(const el of document.querySelectorAll('[data-mc-work-morph]')){
  const b=el.querySelector('.mc-work-base'),a=el.querySelector('.mc-work-alt');if(!a||!b)continue;
  if(a.querySelector('.mc-configured-end-svg'))continue; // V38 endpoint owns its reference frame
  const bw=b.getBoundingClientRect().width;
  // cancel previous scale before measuring intrinsic alternate width
  a.style.setProperty('--mc-alt-fit-x','1');a.style.setProperty('--mc-alt-fit-y','1');
  const aw=a.getBoundingClientRect().width;
  if(bw>0&&aw>0) a.style.setProperty('--mc-alt-fit-x',String(clamp(bw/aw,.60,1.85)));
  a.style.setProperty('--mc-alt-fit-y','1.05');
 }
}
if(document.fonts?.ready)document.fonts.ready.then(fitWork);else fitWork();
addEventListener('resize',fitWork);
})();
