(() => {
'use strict';
const sectionIDs=['about','how-we-work','cap-brand','cap-demand','cap-tech','capabilities','careers'];
const panels=Object.fromEntries(sectionIDs.map(n=>[n,document.getElementById('mc-panel-'+n)]));
const contact=document.getElementById('mc-contact-dialog');
const form=document.getElementById('mc-contact-form');
const feedback=document.getElementById('mc-contact-status');
const interest=document.getElementById('mc-inquiry-type');
const mobileScrollLock=()=>document.body.classList.toggle('mc-v32-modal-open',Object.values(panels).some(d=>d?.open)||contact?.open);
function closeMenu(){const toggle=document.querySelector('.globe-menu-toggle');if(document.body.classList.contains('menu-open')&&toggle)toggle.click();}
function closePanels(){for(const d of Object.values(panels))if(d?.open)d.close();}
function openPanel(name){
 const requested=panels[name];
 if(!requested)return;
 const shared=panels['cap-demand'];
 const useShared=requested.matches('.mc-capability-deep-dive')&&shared?.selectCapability;
 const dialog=useShared?shared:requested;
 closeMenu();
 if(contact?.open)contact.close();
 if(useShared)shared.selectCapability(name);
 if(!dialog.open){closePanels();dialog.showModal();}
 dialog.scrollTop=0;
 mobileScrollLock();
}
function openContact(preset){closeMenu();closePanels();if(!contact)return;if(interest)interest.value=preset||'General';if(!contact.open)contact.showModal();mobileScrollLock();contact.querySelector('input[name="first_name"]')?.focus({preventScroll:true});}
// Capture navigation clicks before unrelated legacy click handlers can alter focus or navigate away.
document.addEventListener('click',(event)=>{
 if(event.target.closest('a[href="#people"]'))closeMenu();
 const navLink=event.target.closest('[data-mc-panel]');
 if(navLink){event.preventDefault();openPanel(navLink.dataset.mcPanel);return;}
 const contactLink=event.target.closest('[data-mc-contact-open],[data-open-contact],.discipline-contact');
 if(contactLink){event.preventDefault();openContact(contactLink.dataset.contactInterest||null);return;}
 const close=event.target.closest('.mc-panel-close');
 if(close){event.preventDefault();close.closest('dialog')?.close();mobileScrollLock();return;}
 const contactClose=event.target.closest('.mc-contact-close');
 if(contactClose){event.preventDefault();contact?.close();mobileScrollLock();return;}
 const modalNav=event.target.closest('.mc-content-mark,.mc-panel-bottom a[href="#work"]');
 if(modalNav){closePanels();mobileScrollLock();}
},true);
for(const d of Object.values(panels))if(d){d.addEventListener('close',mobileScrollLock);d.addEventListener('click',(e)=>{if(e.target===d)d.close()});}
if(contact){contact.addEventListener('close',mobileScrollLock);contact.addEventListener('click',(e)=>{if(e.target===contact)contact.close()});}
// The site is hosted on Vercel, which has no form inbox, so the inquiry is handed to the visitor's
// email app, addressed to the studio and filled in with what they typed.
form?.addEventListener('submit',(e)=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 const fd=new FormData(form);
 const val=(k)=>String(fd.get(k)||'').trim();
 const first=val('first-name')||val('first_name')||val('firstName')||val('first');
 const last=val('last-name')||val('last_name')||val('lastName')||val('last');
 const name=(first+' '+last).trim()||val('name');
 const email=val('email');
 const msg=val('message')||[...form.querySelectorAll('textarea')].map(t=>t.value.trim()).filter(Boolean).join('\n\n');
 const interest=val('interest')||val('contact-interest');
 const subject='Project inquiry'+(name?' from '+name:'');
 const body=[msg,'',name&&('Name: '+name),email&&('Email: '+email),interest&&('Interest: '+interest)].filter(x=>x!==false&&x!=null).join('\n');
 location.href='mailto:hello@modernclimate.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
 if(feedback){feedback.dataset.state='sent';feedback.textContent='Your email app should open with your message ready to send. If it doesn\u2019t, email hello@modernclimate.com.';}
});
window.addEventListener('load',()=>{
 const param=new URLSearchParams(location.search).get('panel');
 if(param==='contact')openContact();else if(panels[param])openPanel(param);
 if(location.hash==='#mc-contact-dialog')openContact();
});
})();

// Modern Climate logo in the bottom-left corner of every contact popup.
(()=>{
 const st=document.createElement('style');
 st.textContent='.mc-contact-dialog .mc-contact-actions{justify-content:flex-end!important;align-items:center!important}'+
  '.mc-contact-logo{display:inline-flex;align-items:center;gap:.72rem;margin-right:auto;color:inherit;font:700 clamp(1.45rem,2.05vw,1.95rem)/1.1 Helvetica,Arial,sans-serif;letter-spacing:-.038em;white-space:nowrap;pointer-events:none}'+
  '.mc-contact-logo svg{flex:0 0 44px;width:44px;height:54px;fill:currentColor}'+
  '.mc-contact-logo span{font-size:104.5%;line-height:1.05}'+
  '@media(max-width:700px){.mc-contact-logo{font-size:1.3rem}.mc-contact-logo svg{flex-basis:36px;width:36px;height:44px}}'+
  /* button fits its label; logo, button and note wrap instead of colliding; the status line is visible */
  '.mc-contact-dialog .mc-contact-actions{display:flex!important;flex-wrap:wrap!important;gap:14px 24px!important}'+
  '.mc-contact-dialog .mc-contact-submit{min-width:0!important;width:auto!important;flex:0 0 auto!important;white-space:nowrap!important;padding:0 28px!important;min-height:46px;justify-content:center!important;gap:0!important;letter-spacing:.08em}'+
  '.mc-contact-dialog .mc-contact-privacy{flex:1 1 100%;text-align:right;margin:0!important}'+
  '.mc-contact-dialog .mc-contact-status{text-align:right;position:static!important;width:100%!important;height:auto!important;clip:auto!important;clip-path:none!important;overflow:visible!important;margin:0!important;font-size:14px;opacity:.9}'+
  '.mc-contact-dialog .mc-contact-status:empty{display:none}';
 document.head.append(st);
 const mark='<svg aria-hidden="true" viewBox="0 0 98.32 182.12"><polygon points="98.32 .46 98.32 103.03 81.76 90.68 81.76 36.28 50.39 62.65 0 21.93 0 0 50.34 40.82 98.32 .46"/><polygon points="98.32 125.72 98.32 142.07 50.34 182.12 0 141.74 0 43.96 18.35 59.31 18.35 134.06 50.34 160.43 81.76 133.73 81.76 113.04 98.32 125.72"/></svg><span>Modern Climate</span>';
 document.querySelectorAll('.mc-contact-dialog .mc-contact-actions').forEach((row)=>{
  if(row.querySelector('.mc-contact-logo'))return;
  const logo=document.createElement('span');
  logo.className='mc-contact-logo';
  logo.setAttribute('aria-hidden','true');
  logo.innerHTML=mark;
  row.prepend(logo);
 });
})();
