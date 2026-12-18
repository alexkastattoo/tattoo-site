const menu=document.querySelector('.menu'),nav=document.querySelector('#navigation');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu';nav.classList.toggle('open',open)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){menu.click();menu.focus()}});
const dialog=document.querySelector('#lightbox');let opener;
document.querySelectorAll('[data-lightbox]').forEach(link=>link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();opener=link;const img=dialog.querySelector('img');img.src=link.href;img.alt=link.querySelector('img').alt;dialog.showModal()}));
dialog?.querySelector('button').addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog?.addEventListener('close',()=>opener?.focus());
const bookingForm=document.querySelector('#booking-form');
if(bookingForm){
 const bookingButton=bookingForm.querySelector('button[type=submit]');
 const bookingStatus=document.querySelector('#booking-status');
 let requestId=null,sending=false,submitted=false;
 bookingForm.addEventListener('input',()=>{if(!sending)requestId=null});
 const readReference=file=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=()=>reject(new Error('Image read failed'));reader.onload=()=>resolve({mime:file.type,content:reader.result.split(',')[1]});reader.readAsDataURL(file)});
 bookingForm.addEventListener('submit',async event=>{
  event.preventDefault();if(sending||submitted)return;
  const fields=new FormData(bookingForm);if(fields.get('_honey'))return;
  const files=Array.from(bookingForm.querySelectorAll('input[type=file]')).flatMap(input=>Array.from(input.files));
  if(files.length>3||files.some(file=>!['image/jpeg','image/png'].includes(file.type))||files.reduce((total,file)=>total+file.size,0)>6*1024*1024){bookingStatus.textContent='Choose up to 3 JPG or PNG references, up to 6 MB combined.';return}
  sending=true;const inputs=Array.from(bookingForm.querySelectorAll('input,textarea,button'));inputs.forEach(input=>input.disabled=true);bookingStatus.textContent='Sending your request…';
  try{
   requestId ||= crypto.randomUUID();
   const details=Object.fromEntries(['name','email','idea','placement','size'].map(key=>[key,fields.get(key)]));details.updates=fields.has('available_spots_updates');
   const response=await fetch('https://cvvaakuvdgayvtrdikfw.supabase.co/rest/v1/rpc/kas_submit_website_request',{method:'POST',headers:{apikey:'sb_publishable_i7YBAMK6L4OTqA3fU8xl3w_-rLVAGwz','Content-Type':'application/json'},body:JSON.stringify({p_id:requestId,p_request:details,p_images:await Promise.all(files.map(readReference))})});
   if(!response.ok||await response.json()!==requestId)throw new Error('Submission failed');
   submitted=true;
   if(typeof gtag==='function')gtag('event','generate_lead',{form:'booking'});
   if(typeof fbq==='function')fbq('track','Lead');
   const receipt=document.querySelector('#booking-receipt');document.querySelector('#booking-receipt-reference').textContent='Reference: '+requestId.slice(0,8);
   bookingForm.reset();bookingForm.hidden=true;receipt.hidden=false;receipt.focus();receipt.scrollIntoView({block:'center'});
  }catch{bookingStatus.textContent='Could not confirm delivery. Retry, or email alexkastattoo@gmail.com directly.'}
  finally{sending=false;inputs.forEach(input=>input.disabled=false)}
 });
 bookingButton.disabled=false;
}
