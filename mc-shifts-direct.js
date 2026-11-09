/* Direct, iframe-free integration of user's original shifts. renderer. */
(() => {
 'use strict';
 const mainTarget=document.querySelector('#work > .work-head [data-shifts-embed]');
 const modalTarget=document.querySelector('#work-browser .work-browser-head [data-shifts-embed]');
 if(!mainTarget)return;
 let target=mainTarget;
 let fallback=target.querySelector('.mc-shifts-fallback');
 if(!fallback)return;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 if(motion.matches)return;
 const hidden=document.createElement('div');hidden.className='mc-shifts-hidden';hidden.setAttribute('aria-hidden','true');
 hidden.innerHTML='<main hidden="" id="mc-shifts-engine-controls">\n<header class="top">\n<div><div class="eyebrow">MODERN CLIMATE / LETTER SYSTEM</div><h1>shifts. — Rounded Living Ink</h1></div>\n<p>Lowercase Helvetica anchors the word. Letterforms stay live, proportional and tightly spaced. During each morph, the letter outlines swell into soft rounded ink, with independent growth timing across the word.</p>\n</header>\n<section aria-label="Morph preview" class="showcase">\n<div class="bar"><span>01 / NORMAL → WILD · HOLD</span><span id="phase-label">LOADING TYPE</span></div>\n<div class="stage">\n\n<div class="fail" id="error" role="status">The animation is unavailable in this browser; the live typography remains visible.</div>\n<div class="hint">ROUNDED INK \xa0·\xa0 DIFFERENT REGIONS / DIFFERENT TIMING \xa0·\xa0 ONE CONNECTED FORM</div>\n</div>\n</section>\n<div class="player">\n<button class="primary" id="pause" type="button">PAUSE</button><button id="restart" type="button">REPLAY ↻</button>\n<div class="frame-tools"><button id="viewNormal" type="button">VIEW NORMAL</button><button id="viewWild" type="button">VIEW WILD</button><button aria-pressed="false" id="guides" type="button">INK GUIDES</button></div>\n<div class="control-pair"><label for="rate">SPEED</label><input id="rate" max="2.0" min="0.5" step=".05" type="range" value="0.95"/><output id="rateText">0.95×</output></div>\n<div class="control-pair ink-pair"><label for="ink">INK</label><input id="ink" max="24" min="8" step="1" type="range" value="17"/><output id="inkText">17</output></div>\n<div class="control-pair round-pair"><label for="roundness">ROUND EDGES</label><input aria-label="Round the contours of the living ink only during the morph" id="roundness" max="100" min="0" step="5" type="range" value="95"/><output id="roundText">85%</output></div>\n<div class="control-pair growth-pair"><label for="growth">ASYMMETRY</label><input aria-label="Asymmetric letter-by-letter ink growth; zero is old uniform pulse" id="growth" max="100" min="0" step="5" type="range" value="88"/><output id="growthText">88%</output></div>\n<div class="control-pair"><label for="spacing">TIGHTEN WORD</label><input id="spacing" max="40" min="0" step="1" type="range" value="18"/><output id="spacingText">18px</output></div><span class="fps" id="fps">— fps</span>\n</div>\n<div class="preset-bar" id="presetBar"><span class="preset-label">MIXED TYPE / HELVETICA ANCHORS</span>\n<button class="active" data-preset="balanced" type="button">01 / CURATED A</button>\n<button data-preset="expressive" type="button">02 / CURATED B</button>\n<button data-preset="graphic" type="button">03 / CURATED C</button>\n<button data-preset="custom" disabled="" style="display:none" type="button">CUSTOM</button>\n</div>\n<div class="export-bar"><strong>SAVE THIS WORD</strong><button id="copyConfig" type="button">COPY CONFIGURATION</button><button class="primary" id="downloadConfigured" type="button">DOWNLOAD CONFIGURED HTML</button><span id="exportStatus">Your current fonts, case, size, kern, rise and effect settings will be included.</span></div>\n<section aria-labelledby="adobe-heading" class="adobe-panel">\n<div class="adobe-top"><h3 id="adobe-heading">YOUR 8 ADOBE FONTS / LIVE CONNECTION</h3><span class="adobe-tag" id="adobeTag">KIT uts1rvt · CHECKING</span></div>\n<p>Your eight Adobe Fonts styles, including PF Pixelscript, were published together in a corrected Web Project <strong>uts1rvt</strong>. This kit was published with all eight exact styles. The panel verifies that your browser has loaded each face. If a font cannot be verified, it is clearly marked instead of being silently replaced.</p>\n<div class="adobe-state" id="adobeStatus" role="status">Checking published faces from uts1rvt…</div>\n<div class="adobe-audit" id="adobeAudit">WILD letters: <strong>checking Adobe font loading…</strong></div>\n<div aria-label="Your eight Adobe font styles" class="requested-grid" id="requestedFontList"></div>\n<div aria-label="Additional styles declared in Adobe project" class="adobe-faces" id="adobeFaces"></div>\n<div class="adobe-buttons"><button disabled="" id="adobeMix" type="button">REMIX VERIFIED ADOBE FONTS</button><button id="adobeRescan" type="button">RECHECK FONT LOADING</button><a class="adobe-url" href="https://use.typekit.net/uts1rvt.css" rel="noopener" target="_blank">VIEW KIT STYLESHEET</a><button id="copyKitReport" type="button">COPY FONT REPORT</button></div>\n<details><summary>Can\'t see your fonts? Add a CSS family manually</summary>\n<p>Only use exact CSS family names from <a class="adobe-url" href="https://use.typekit.net/uts1rvt.css" rel="noopener" target="_blank">your kit stylesheet</a>. Manually added fonts are tested before being offered in selectors. Adobe can only serve styles published in this kit.</p>\n<div class="adobe-manual"><input aria-label="Adobe font CSS family name" id="adobeFamily" placeholder="Exact CSS family name" type="text"/><input aria-label="Adobe font weight" id="adobeWeight" max="1000" min="100" step="100" type="number" value="400"/><select aria-label="Adobe font style" id="adobeStyle"><option value="normal">Regular</option><option value="italic">Italic</option></select><button id="adobeAdd" type="button">ADD FONT</button></div>\n<p aria-live="polite" id="adobeManualResult" style="margin:7px 0 0"></p>\n</details>\n<details id="kitPasteSection"><summary>MY WEB PROJECT: READ EXACT FONT FAMILY NAMES</summary>\n<p>Adobe Fonts lists exact <strong>font-family</strong>, <strong>font-weight</strong> and <strong>font-style</strong> values under Edit Web Project. If automatic discovery fails, copy those CSS details or the contents of <a class="adobe-url" href="https://use.typekit.net/uts1rvt.css" rel="noopener" target="_blank">the linked stylesheet</a> and paste here. The kit itself stays linked through Adobe; this only reads the names. No font files are downloaded or copied.</p>\n<textarea class="kit-paste" id="kitCSSPaste" placeholder=\'Paste CSS from your Adobe Web Project, e.g. @font-face { font-family: "adobe-family-name"; font-weight: 400; font-style: normal; }\'></textarea>\n<button id="readKitCSS" type="button">DETECT FAMILIES FROM PASTED CSS</button>\n<p aria-live="polite" id="kitPasteResult"></p>\n</details>\n<details><summary>VIEW CONNECTION DETAILS</summary>\n<p>The report distinguishes the project stylesheet loading, Adobe font faces registered in the browser, and Adobe font files actually loaded. This is the information needed if the kit doesn\'t display correctly.</p>\n<pre class="kit-diagnostic" id="kitDiagnostic">Checking the Adobe kit…</pre>\n</details>\n</section>\n<div class="section-head"><h2>Build the WILD version</h2><p>Choose uppercase or lowercase glyphs while keeping Helvetica anchors. V11 automatically centers each glyph’s visible ink to its reference character. RISE ↑ moves the chosen letter up (negative values move it down); RESET returns to automatic alignment. No glyph stretching.</p></div>\n<div class="composer" id="letterControls"></div>\n<details class="myfonts">\n<summary>USE YOUR OWN FONTS (OPTIONAL)</summary>\n<p>Adobe Web Project fonts are listed above only after successful verification. To test a font that is activated on your Mac but not in the web project, use <strong>Installed / local font</strong> in a selector. You can also import files you are licensed to use. Nothing is uploaded.</p>\n<input accept=".otf,.ttf,.woff,.woff2" aria-label="Load your licensed local font files" id="importFonts" multiple="" type="file"/>\n<div class="import-status" id="importStatus">No fonts imported.</div>\n</details>\n<div aria-label="Static comparison of normalized word outlines" class="compare">\n<div class="compare-card"><span class="label">NORMAL / HELVETICA BOLD</span><canvas height="435" id="baseCompare" width="1600"></canvas></div>\n<div class="compare-card"><span class="label">WILD / MIXED CASE · TIGHT KERNING · HELVETICA ANCHORS</span><canvas height="435" id="wildCompare" width="1600"></canvas></div>\n</div>\n<div class="tech"><span class="chip">LIVE ADOBE + HELVETICA GLYPHS</span><span class="chip">UPPERCASE TO LOWERCASE HEIGHT</span><span class="chip">LETTER-STAGGERED GROWTH</span><span class="chip">ROUND / FLUID INK CONTOURS</span><span class="chip">ONE SHARED ORGANIC BLOB</span><span class="chip">LIVE SVG TEXT AT ENDPOINTS</span><span class="chip">GPU MORPH · FRAME CACHE FALLBACK</span></div>\n<p class="bottom"><strong>Standalone typography experiment — not a website revision.</strong> The normal word uses lowercase Helvetica Bold on Macs (Arial Bold fallback elsewhere). WILD presets mix <em>your eight Adobe font styles with intentionally unchanged Helvetica letters</em>. Letterforms remain editable SVG text. Per-letter case, optical height, vertical rise, and kerning are adjustable; all glyph scaling is uniform. The rounded, letter-led organic ink transition is GPU-driven where available; the actual glyph contours remain sharp and editable at readable endpoints. <span class="note" id="fontStatus">Checking font status…</span></p>\n</main>';
 document.body.appendChild(hidden);
 const container=document.createElement('span');container.className='mc-shifts-direct-stage';container.setAttribute('aria-hidden','true');
 container.innerHTML='<div class="stage-viewport" id="stageViewport">\n<canvas aria-label="Organic ink morph animation of shifts" height="435" id="morph" role="img" width="1600"></canvas>\n<svg aria-label="Live and editable SVG text letterforms" class="live-words" id="liveOverlay" preserveaspectratio="xMidYMid meet" viewbox="0 0 1600 435"><g id="normalLive"></g><g id="wildLive"></g></svg>\n<div class="stage-grid" id="slotGrid"></div>\n</div>';
 target.appendChild(container);
 const inner=container.querySelector('#stageViewport');
 // The zero-height inline marker sits on the same baseline as 'Work that'.
 // Unlike guessing from line-height, its top is the browser's actual baseline.
 const baselineMarker=document.createElement('span');
 baselineMarker.className='mc-shifts-baseline-marker';
 baselineMarker.setAttribute('aria-hidden','true');
 target.insertBefore(baselineMarker,container);
 const W=1600,H=435;const PLAY_END=2.70;let ready=false,visible=false,finished=false,elapsed=0,started=false,frame=0,last=0;
 // Never leave a second Helvetica word painted underneath the original
 // renderer. Keep the element for measuring typography, but clear its ink.
 const fallbackText='shifts.';
 function suppressFallback(){
   for(const el of [mainTarget,modalTarget].filter(Boolean)){
     const label=el.querySelector('.mc-shifts-fallback');
     if(label){label.textContent='';label.setAttribute('aria-hidden','true');}
   }
 }
 function restoreFallback(){
   for(const el of [mainTarget,modalTarget].filter(Boolean)){
     const label=el.querySelector('.mc-shifts-fallback');
     if(label){label.textContent=fallbackText;label.removeAttribute('aria-hidden');}
   }
 }

 const draw=(timestamp)=>{
   frame=0;
   if(!ready||!visible||finished||document.hidden||!target.isConnected)return;
   if(last)elapsed+=Math.min(.07,(timestamp-last)/1000);
   last=timestamp;
   try{window.MCTypeLab.renderAt(Math.min(PLAY_END,elapsed));}
   catch(err){console.error('shifts renderer failed',err);restoreFallback();target.classList.remove('mc-shifts-direct-ready');return;}
   if(elapsed>=PLAY_END){finished=true;return;}
   frame=requestAnimationFrame(draw);
 };
 const run=()=>{if(ready&&visible&&!finished&&!frame&&!document.hidden){last=0;frame=requestAnimationFrame(draw)}};
 function inkBounds(canvas){
   try{
     const cx=canvas.getContext('2d',{willReadFrequently:true});if(!cx)return null;
     const width=canvas.width,height=canvas.height,p=cx.getImageData(0,0,width,height).data;
     let left=width,top=height,right=0,bottom=0;
     for(let y=0;y<height;y+=3)for(let x=0;x<width;x+=3){if(p[(y*width+x)*4+3]>80){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+3);bottom=Math.max(bottom,y+3)}}
     return right>left?{left,top,right,bottom}:null;
   }catch(error){console.warn('shifts canvas bounds',error);return null}
 }
 let geometry=null;
 function layout(){
   if(!geometry)return;
   const style=getComputedStyle(fallback);
   const fontSize=parseFloat(style.fontSize)||120;
   const measure=document.createElement('canvas').getContext('2d');
   measure.font=`${style.fontStyle} ${style.fontWeight} ${fontSize}px ${style.fontFamily}`;
   const m=measure.measureText(fallbackText);
   const inkH=Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent);
   const sourceH=Math.max(1,geometry.normal.bottom-geometry.normal.top);
   const scale=inkH/sourceH;
   // Keep enough width for both normal and wild art without stretching either.
   const naturalWidth=Math.max(1,(geometry.all.right-geometry.all.left)*scale);
   const targetWidth=Math.max(m.width,naturalWidth+8);
   target.style.setProperty('--mc-shifts-width',`${Math.ceil(targetWidth)}px`);
   // Align the known source baseline (H * .72 in the original app) to the
   // real text baseline. No font-specific vertical offsets are guessed.
   const baseline=baselineMarker.getBoundingClientRect().top-target.getBoundingClientRect().top;
   const y=baseline-(H*.72)*scale + fontSize*.044; // baseline-adjusted optical nudge to the unchanged Helvetica glyphs
   const x=-geometry.normal.left*scale;
   inner.style.transform=`translate(${x.toFixed(3)}px,${y.toFixed(3)}px) scale(${scale.toFixed(6)})`;
   inner.style.transformOrigin='top left';
 }
 function establish(){
   const lab=window.MCTypeLab,info=lab?.getState?.();
   if(!info?.ready)return false;
   const n=inkBounds(document.getElementById('baseCompare'));
   const w=inkBounds(document.getElementById('wildCompare'));
   if(!n||!w)return false;
   const pad=8;
   geometry={normal:n,all:{left:Math.min(n.left,w.left)-pad,top:Math.min(n.top,w.top)-pad,right:Math.max(n.right,w.right)+pad,bottom:Math.max(n.bottom,w.bottom)+pad}};
   layout();
   lab.renderAt(0);
   ready=true;suppressFallback();target.classList.add('mc-shifts-direct-ready');target.dataset.shiftsStatus='ready';run();
   return true;
 }
 let checks=0;
 const tryReady=()=>{if(ready)return;if(establish())return;if(++checks<100)setTimeout(tryReady,250);else{restoreFallback();target.dataset.shiftsStatus='fallback';console.warn('shifts renderer unavailable: preserving Helvetica fallback')}};
 window.addEventListener('mc-shifts-engine-ready',()=>setTimeout(tryReady,0),{once:true});
 // When the active heading leaves the screen in either direction, return
 // the actual renderer to Helvetica. Re-entering starts a fresh one-way morph.
 const isTargetVisible=()=>{
   if(!target.isConnected || (archive?.open && target!==modalTarget))return false;
   const r=target.getBoundingClientRect();
   return r.width>0 && r.height>0 && r.bottom>0 && r.top<window.innerHeight;
 };
 const resetMotion=()=>{
   if(frame){cancelAnimationFrame(frame);frame=0;}
   elapsed=0;last=0;finished=false;
   if(ready)try{window.MCTypeLab.renderAt(0)}catch(error){console.warn('shifts reset',error)}
 };
 const syncVisibility=()=>{
   const nowVisible=isTargetVisible();
   if(!nowVisible){if(visible || finished || elapsed>0)resetMotion();visible=false;}
   else{visible=true;run();}
 };
 const io=new IntersectionObserver(syncVisibility,{rootMargin:'0px',threshold:0});
 io.observe(mainTarget);
 if(modalTarget)io.observe(modalTarget);
 const archive=document.getElementById('work-browser');
 const transferStage=()=>{
   const destination=archive?.open&&modalTarget?modalTarget:mainTarget;
   if(destination===target)return;
   target.classList.remove('mc-shifts-direct-ready');
   target=destination;
   fallback=target.querySelector('.mc-shifts-fallback');
   if(ready)suppressFallback();
   target.append(baselineMarker,container);
   if(ready){
     elapsed=0;finished=false;last=0;
     try{window.MCTypeLab.renderAt(0)}catch(error){console.warn('shifts modal restart',error)}
     target.classList.add('mc-shifts-direct-ready');
     layout();
   }
   resetMotion();
   visible=isTargetVisible();
   run();
 };
 if(archive){
   new MutationObserver(transferStage).observe(archive,{attributes:true,attributeFilter:['open']});
   archive.addEventListener('close',()=>requestAnimationFrame(transferStage));
 }
 addEventListener('resize',()=>{layout();syncVisibility()},{passive:true});
 // IntersectionObserver handles normal scroll; this also covers nested archive scrolling.
 window.addEventListener('scroll',syncVisibility,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)run();else if(frame){cancelAnimationFrame(frame);frame=0;last=0}});
 const loader=document.createElement('script');loader.src='mc-shifts-engine.js?v=glass-morph-v16';loader.defer=true;
 loader.onerror=()=>{target.dataset.shiftsStatus='engine-missing';console.error('Could not load mc-shifts-engine.js')};
 document.body.appendChild(loader);
 setTimeout(tryReady,1800);
})();