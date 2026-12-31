(() => {
 const dialog=document.getElementById('skills'),frame=document.getElementById('skill-chat-frame');
 if(!dialog||!frame)return;
 window.addEventListener('message',e=>{
  if(e.origin!==window.location.origin||e.source!==frame.contentWindow||e.data?.type!=='evolve-pa-size'||typeof e.data.wide!=='boolean')return;
  dialog.classList.toggle('skill-roomy',e.data.wide);
 });
 dialog.addEventListener('close',()=>{
  dialog.classList.remove('skill-roomy');
  dialog.querySelector('.skill-body').scrollTop=0;
  frame.contentWindow?.postMessage({type:'evolve-pa-reset'},window.location.origin);
 });
})();
