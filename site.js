const menu=document.querySelector('.menu'),nav=document.querySelector('#navigation');
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu';nav.classList.toggle('open',open)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){menu.click();menu.focus()}});
const dialog=document.querySelector('#lightbox');let opener;
document.querySelectorAll('[data-lightbox]').forEach(link=>link.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();opener=link;const img=dialog.querySelector('img');img.src=link.href;img.alt=link.querySelector('img').alt;dialog.showModal()}));
dialog?.querySelector('button').addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog?.addEventListener('close',()=>opener?.focus());
const bookingForm=document.querySelector('#booking-form');
bookingForm?.addEventListener('submit',async e=>{
 e.preventDefault();const status=document.querySelector('#booking-status');
 const files=[...bookingForm.querySelectorAll('input[type=file]')].flatMap(i=>[...i.files]);
 if(files.length>3||files.reduce((sum,f)=>sum+f.size,0)>6*1024*1024){status.textContent='Please attach up to 3 images, no more than 6 MB combined.';return}
 if(files.some(f=>!['image/jpeg','image/png'].includes(f.type))){status.textContent='Please use JPG or PNG reference images.';return}
 const endpoint=bookingForm.dataset.endpoint;
 if(!endpoint){status.textContent='Online sending is not connected yet. Please email your request and reference images to alexkastattoo@gmail.com. Nothing has been sent.';return}
 const button=bookingForm.querySelector('button[type=submit]');button.disabled=true;status.textContent='Sending your request…';
 try{const response=await fetch(endpoint,{method:'POST',body:new FormData(bookingForm),headers:{Accept:'application/json'}});if(!response.ok)throw new Error('Request failed');const result=await response.json();if(result.success!==true)throw new Error('Unconfirmed delivery');status.textContent='Your booking request has been received. Alex will contact you to discuss your idea.';bookingForm.reset()}catch{status.textContent='Sending could not be confirmed. Please email alexkastattoo@gmail.com before retrying.'}finally{button.disabled=false}
});
