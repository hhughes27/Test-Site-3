// Preserve the existing curve timing and sky reveal; apply its mask to the backing only.
const sticky=document.querySelector('#momentum .momentum-sticky');
if(sticky){
 const backing=document.createElement('div');backing.className='mc-momentum-sky-backing';backing.setAttribute('aria-hidden','true');sticky.prepend(backing);
 const sync=()=>{const mask=sticky.style.maskImage||sticky.style.webkitMaskImage||'none';backing.style.maskImage=mask;backing.style.webkitMaskImage=mask;};
 new MutationObserver(sync).observe(sticky,{attributes:true,attributeFilter:['style']});sync();
}
// Match both edges to the existing full-screen sky, even beside a sticky section.
const sky=document.querySelector('.mc-sky-frame video');
if(sky){
 const sides=document.createElement('div');sides.className='mc-sky-side-frame';sides.setAttribute('aria-hidden','true');const video=sky.cloneNode(true);video.removeAttribute('id');video.muted=true;video.loop=true;video.autoplay=true;video.playsInline=true;sides.append(video);document.body.append(sides);
 const sync=()=>{const style=getComputedStyle(sky);video.style.filter=style.filter;video.style.transform=style.transform;const src=sky.currentSrc||sky.src;if(src&&video.src!==src){video.src=src;video.load();video.play().catch(()=>{});}};
 new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']});new MutationObserver(sync).observe(sky,{attributes:true,attributeFilter:['src'],childList:true,subtree:true});
 const time=()=>{if(video.readyState>=2&&Math.abs(video.currentTime-sky.currentTime)>.12)video.currentTime=sky.currentTime;};sky.addEventListener('timeupdate',time);video.addEventListener('loadeddata',()=>{time();video.play().catch(()=>{});});sync();
}
