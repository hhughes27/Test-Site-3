import { MCSequencePlayer, warmAnvilFrames } from '../mc-anvil-player-v43.js?v=mc-v43-interactive-3d';
const params=new URLSearchParams(location.search),isOverlay=params.get('overlay')==='1';
document.body.classList.toggle('is-overlay',isOverlay);
function close(){if(window.parent!==window)window.parent.postMessage('close-mc-supply',location.origin);else location.href='../#contact';}
document.querySelectorAll('[data-close-supply]').forEach(button=>button.addEventListener('click',close));
addEventListener('keydown',e=>{if(e.key==='Escape'&&isOverlay)close();});
const hero=document.querySelector('.supply-hero'),pin=document.querySelector('.hero-pin'),canvas=document.querySelector('.hero-anvil');
if(hero&&pin&&canvas){
 const motion=matchMedia('(prefers-reduced-motion: reduce)');let pendingStart=true,raf=0;
 const poster=document.createElement('img');poster.className='hero-anvil-poster';poster.alt='';poster.setAttribute('aria-hidden','true');poster.src=new URL('../mc-anvil-poster-v43.webp?v=mc-v43-interactive-3d',import.meta.url).href;canvas.before(poster);
 const player=new MCSequencePlayer(canvas,{interactive:true,autoRotate:true,
  layout:({frame,bounds,width,height,meta})=>{
   const p=frame/(meta.count-1),start=meta.bounds[0],end=meta.bounds.at(-1);
   const a=height*.48/start.height,b=Math.min(width*.67/end.width,height*.60/end.height),side=a+(b-a)*p;
   return {side,cx:width/2,cy:height*.54,imageCX:bounds.cx,imageCY:bounds.cy};
  },
  onFrame:f=>{hero.classList.add('is-morph-ready');canvas.setAttribute('aria-label',f===329?'The detailed Modern Climate anvil. Drag to rotate; scroll up to return to the logo.':f===0?'The original Modern Climate emblem':'Modern Climate emblem transforming into an anvil');}
 });
 const range=()=>Math.max(0,hero.offsetHeight-pin.offsetHeight);
 const progress=()=>{const nav=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'))||0;return Math.max(0,Math.min(1,(scrollY-hero.offsetTop+nav)/Math.max(1,range())));};
 const draw=()=>{raf=0;if(pendingStart){positionFinal();return;}player.setProgress(motion.matches?1:Math.min(1,progress()/.84),{allowSpin:progress()>=.995}).catch(()=>{hero.classList.remove('is-morph-ready');});};
 const schedule=()=>{if(!raf)raf=requestAnimationFrame(draw);};
 function positionFinal(){
  if(!canvas.clientWidth||!canvas.clientHeight)return;
  const nav=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'))||0;
  const target=Math.max(0,hero.offsetTop-nav+range());
  window.scrollTo({top:target,behavior:'instant'});pendingStart=false;
  player.setProgress(1,{respectReducedMotion:false,resetOrbit:true}).catch(()=>hero.classList.remove('is-morph-ready'));
 }
 function openAtFinal(){pendingStart=true;hero.classList.remove('is-morph-ready');player.setProgress(1,{respectReducedMotion:false,resetOrbit:true}).catch(()=>{});requestAnimationFrame(positionFinal);}
 window.mcSupplySequence={openAtFinal};
 addEventListener('message',event=>{if(event.origin===location.origin&&event.source===parent&&event.data?.type==='mc-supply-open')openAtFinal();});
 addEventListener('scroll',()=>{schedule();warmAnvilFrames();},{passive:true});
 addEventListener('resize',()=>{if(pendingStart)positionFinal();else schedule();},{passive:true});
 new ResizeObserver(()=>{if(pendingStart)positionFinal();else schedule();}).observe(canvas);
 motion.addEventListener('change',()=>{const note=document.querySelector('.object-note');if(note)note.textContent=motion.matches?'Scroll to explore the drop':'Scroll up to reverse · Scroll down to explore';openAtFinal();});
 (document.fonts?.ready||Promise.resolve()).then(()=>{if(pendingStart)positionFinal();});
 if(motion.matches){const note=document.querySelector('.object-note');if(note)note.textContent='Scroll to explore the drop';}
 openAtFinal();
}
