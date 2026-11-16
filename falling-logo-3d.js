import { MCSequencePlayer } from './mc-anvil-player-v43.js?v=mc-v43-interactive-3d';
const canvas=document.querySelector('[data-falling-logo-canvas]');
if(canvas){
 const player=new MCSequencePlayer(canvas,{
  layout:({width,height})=>({side:Math.min(width,height)*1.3,cx:width/2,cy:height/2,imageCX:.5,imageCY:.5}),
  onFrame:()=>document.body.classList.add('falling-logo-3d-ready')
 });
 window.mcFallingLogo3D={setProgress:p=>player.setProgress(p).catch(()=>{})};
 window.mcFallingLogo3D.setProgress(0);
}
