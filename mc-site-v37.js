/* V37 — reliable wordmark playback and accessible single-panel capability tabs. */
(()=>{'use strict';
  // Keep the original three buttons; enforce one visible panel at a time.
  const section=document.querySelector('#capabilities.discipline-system');
  if(section){
    const tabs=[...section.querySelectorAll('.discipline-tab')];
    const panels=[...section.querySelectorAll('.discipline-stage > .discipline-panel')];
    const activate=(name,focus=false)=>{
      section.classList.add('tabs-ready');
      const rail=section.querySelector('.discipline-tabs');
      if(rail)rail.dataset.active=name;
      tabs.forEach(tab=>{
        const yes=tab.dataset.discipline===name;
        tab.classList.toggle('is-active',yes);
        tab.setAttribute('aria-selected',String(yes));tab.tabIndex=yes?0:-1;
        if(yes&&focus)tab.focus();
      });
      panels.forEach(panel=>{
        const yes=panel.dataset.disciplinePanel===name;
        panel.classList.toggle('is-active',yes);
        panel.hidden=!yes;
        panel.setAttribute('aria-hidden',String(!yes));
      });
    };
    activate('brand');
    tabs.forEach((tab,index)=>{
      tab.addEventListener('click',()=>activate(tab.dataset.discipline));
      tab.addEventListener('keydown',event=>{
        if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
        event.preventDefault();
        let next=index;
        if(event.key==='ArrowLeft')next=(index+tabs.length-1)%tabs.length;
        if(event.key==='ArrowRight')next=(index+1)%tabs.length;
        if(event.key==='Home')next=0;
        if(event.key==='End')next=tabs.length-1;
        activate(tabs[next].dataset.discipline,true);
      });
    });
    // The old touch handler changes .is-active too. Synchronize hidden state immediately after it.
    const stage=section.querySelector('.discipline-stage');
    stage?.addEventListener('touchend',()=>requestAnimationFrame(()=>{
      const selected=tabs.find(t=>t.classList.contains('is-active'))?.dataset.discipline;
      if(selected)activate(selected);
    }),{passive:true});
  }

  // The two living wordmarks start as the static Helvetica artwork.
  // Actual file is a GIF; the manifesto's animated-src was incorrectly a PNG in V36.
  const POSTER='assets/brand/modern-climate-wordmark-morph-static.png?v=5';
  const GIF='assets/brand/modern-climate-wordmark-morph.webp?v=5';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const marks=[...document.querySelectorAll('.footer-gif-wordmark')].map((mark,index)=>{
    const img=mark.querySelector('.footer-morph-gif'); if(!img)return null;
    img.src=POSTER;
    img.dataset.staticSrc=POSTER;
    img.dataset.animatedSrc=GIF;
    return {img,mark,index,playing:false,armed:true};
  }).filter(Boolean);
  let counter=0,pending=false;
  function update(){
    pending=false;
    const h=innerHeight;
    for(const item of marks){
      // Measure only the part of the image its clipping container actually shows.
      // The footer crops the oversized wordmark box, so the raw image rect never
      // reaches "fully visible" on desktop and the GIF never started.
      const raw=item.img.getBoundingClientRect();
      const clipEl=item.mark.closest('.site-footer');
      const clip=clipEl?clipEl.getBoundingClientRect():null;
      const top=clip?Math.max(raw.top,clip.top):raw.top;
      const bottom=clip?Math.min(raw.bottom,clip.bottom):raw.bottom;
      const rect={top,bottom,height:Math.max(0,bottom-top)};
      const visible=Math.max(0,Math.min(h,rect.bottom)-Math.max(0,rect.top));
      const fraction=rect.height>0?visible/rect.height:0;
      const complete=(rect.top>=-8 && rect.bottom<=h+8 && fraction>=.89);
      const possible=(rect.height>h*.95 && fraction>=.82 && rect.top<=h*.1);
      const shouldPlay=!reduced.matches && (complete||possible);
      if(shouldPlay && item.armed && !item.playing){
        item.playing=true;item.armed=false;
        // Query parameter creates a fresh decoder timeline, rather than resuming the cached GIF midway.
        const join=GIF.includes('?')?'&':'?';
        item.img.src=GIF+join+'mc_play='+(++counter);
      }else if((fraction<.55 || rect.bottom<0 || rect.top>h) && item.playing){
        item.playing=false;item.img.src=POSTER;
      }
      if(fraction<.50)item.armed=true;
    }
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('load',schedule);
  setTimeout(schedule,200);
  schedule();
})();
