(() => {
'use strict';
const sectionIDs=['about','how-we-work','cap-brand','cap-demand','cap-tech'];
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
  feedback.dataset.state='sent';feedback.textContent='Your message was submitted. Thank you — we’ll be in touch.';
  form.reset();
 }catch(error){feedback.dataset.state='error';feedback.textContent='The message could not be submitted. Please try again, or email info@modernclimate.com.';console.error('Modern Climate inquiry:',error)}finally{submit.disabled=false;}
});
window.addEventListener('load',()=>{
 const param=new URLSearchParams(location.search).get('panel');
 if(param==='contact')openContact();else if(panels[param])openPanel(param);
 if(location.hash==='#mc-contact-dialog')openContact();
});
})();
