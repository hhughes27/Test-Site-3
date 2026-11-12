/**
 * Modern Climate / screen-locked anvil morph, v41.
 * A single continuous matte silhouette (90 deterministic frames) bridges the
 * MC anvil to the supplied Meshy anvil at the same angle and apparent scale.
 * Frames 0..54 change the silhouette, frames 55..84 rotate toward profile.
 * Never renders both different 3-D anvil models simultaneously.
 */
export function createAnvilMorphOverlay(sourceCanvas, url) {
  const overlay = document.createElement('canvas');
  overlay.className = 'mc-anvil-early-morph-overlay';
  overlay.setAttribute('aria-hidden','true');
  Object.assign(overlay.style, {
    position:'absolute', inset:'0', width:'100%', height:'100%',
    display:'block', visibility:'hidden', pointerEvents:'none', zIndex:'1',
    background:'transparent', imageRendering:'auto'
  });
  // Source canvas and this overlay share a positioned parent; no layout changes.
  sourceCanvas.insertAdjacentElement('afterend', overlay);
  const ctx = overlay.getContext('2d', { alpha:true, desynchronized:false });
  let img = null, ready = false, pendingDraw = null;
  const tileW=640, tileH=360, cols=10, count=90;
  const image = new Image();
  image.decoding='async';
  image.onload=()=>{img=image;ready=true;if(pendingDraw)draw(...pendingDraw);overlay.dispatchEvent(new Event('mc-ready'));};
  image.onerror=()=>{console.warn('[Modern Climate] Early-angle morph atlas missing',url);};
  image.src=url;
  const clamp=n=>Math.max(0,Math.min(1,n));
  function hide(){ overlay.style.visibility='hidden'; }
  function draw(progress, centerX,centerY,boxW,boxH) {
    pendingDraw=[progress,centerX,centerY,boxW,boxH];
    if (!ready) {hide();return false;}
    const w=overlay.clientWidth,h=overlay.clientHeight;
    if (!w||!h)return false;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    const pw=Math.round(w*dpr),ph=Math.round(h*dpr);
    if (overlay.width!==pw||overlay.height!==ph){overlay.width=pw;overlay.height=ph;}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    // The rendered original silhouette fills 80% of atlas width, 63% of its
    // height. Match the actual old 3-D camera-space envelope, not the canvas.
    const scale=Math.min(boxW/(tileW*.80),boxH/(tileH*.63));
    const sw=tileW*scale,sh=tileH*scale;
    const frame=Math.max(0,Math.min(count-1,Math.round(clamp(progress)*(count-1))));
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.drawImage(img,(frame%cols)*tileW,Math.floor(frame/cols)*tileH,
                  tileW,tileH,centerX-sw*.5,centerY-sh*.5,sw,sh);
    overlay.style.visibility='visible';
    return true;
  }
  return { overlay,draw,hide,get ready(){return ready;}};
}
