const dialog=document.querySelector('#supply-overlay'),iframe=dialog?.querySelector('iframe');
const prepare=()=>{
 try{iframe?.contentWindow?.mcSupplySequence?.openAtFinal();}catch{}
 iframe?.contentWindow?.postMessage({type:'mc-supply-open',progress:1},location.origin);
};
const notify=()=>{if(dialog?.open)prepare();};
if(dialog&&iframe){
 new MutationObserver(()=>{if(dialog.open){document.body.classList.add('supply-overlay-open');notify();}}).observe(dialog,{attributes:true,attributeFilter:['open']});
 iframe.addEventListener('load',notify);
}
export function openMCSupply(){
 if(!dialog){location.href='mc-supply/index.html';return;}
 prepare();if(!dialog.open)dialog.showModal();document.body.classList.add('supply-overlay-open');
}
