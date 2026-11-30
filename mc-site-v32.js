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
function openPanel(name){const dialog=panels[name];if(!dialog)return;closeMenu();if(contact?.open)contact.close();closePanels();dialog.showModal();dialog.scrollTop=0;mobileScrollLock();}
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
// Netlify Forms processes the POST on a deployed Netlify website. Do NOT fake a sent confirmation locally.
form?.addEventListener('submit',async(e)=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 const hostname=location.hostname;
 const local=location.protocol==='file:'||['localhost','127.0.0.1','0.0.0.0'].includes(hostname);
 if(local){feedback.textContent='Preview mode: messages cannot send from Live Server. Deploy on Netlify with Forms enabled to activate in-site delivery.';feedback.dataset.state='error';return;}
 const submit=form.querySelector('[type="submit"]');submit.disabled=true;
 feedback.textContent='Sending your message…';feedback.dataset.state='';
 try{
  const data=new URLSearchParams(new FormData(form));data.set('form-name','mc-contact');
  const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:data.toString()});
  if(!response.ok)throw new Error('Form submission was not accepted (HTTP '+response.status+').');
  feedback.dataset.state='sent';feedback.textContent='Message received. A real person will be in touch soon.';
  form.reset();
 }catch(error){feedback.dataset.state='error';feedback.textContent='The message could not be submitted. Please try again, or email hello@modernclimate.com.';console.error('Modern Climate inquiry:',error)}finally{submit.disabled=false;}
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
  '@media(max-width:700px){.mc-contact-logo{font-size:1.3rem}.mc-contact-logo svg{flex-basis:36px;width:36px;height:44px}}';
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
