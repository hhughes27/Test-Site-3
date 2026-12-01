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
    activate(tabs[0].dataset.discipline); // first tab opens (Media & demand)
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

  // The two living wordmarks are a short video (white on black, blended onto the page with "screen").
  // It plays from the start each time the wordmark comes fully into view and rests on its first frame otherwise.
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const marks=[...document.querySelectorAll('.footer-gif-wordmark')].map((mark)=>{
    const v=mark.querySelector('video.footer-morph-gif'); if(!v)return null;
    v.muted=true;v.playsInline=true;
    return {v,mark,playing:false,armed:true};
  }).filter(Boolean);
  let pending=false;
  function update(){
    pending=false;
    const h=innerHeight;
    for(const item of marks){
      const r=item.v.getBoundingClientRect();
      if(!r.height)continue;
      const visible=Math.max(0,Math.min(h,r.bottom)-Math.max(0,r.top));
      const fraction=visible/r.height;
      const shouldPlay=!reduced.matches && fraction>=.9;
      if(shouldPlay && item.armed && !item.playing){
        item.playing=true;item.armed=false;
        try{item.v.currentTime=0}catch(e){}
        const p=item.v.play();if(p&&p.catch)p.catch(()=>{item.playing=false;item.armed=true});
      }else if(fraction<.2 && item.playing){
        item.playing=false;item.v.pause();try{item.v.currentTime=0}catch(e){}
      }
      if(fraction<.2)item.armed=true;
    }
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule,{passive:true});
  addEventListener('load',schedule);
  setTimeout(schedule,200);
  schedule();
})();
