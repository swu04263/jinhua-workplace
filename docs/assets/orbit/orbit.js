(()=>{
'use strict';
const mark=document.getElementById('native-mark'), summary=document.getElementById('native-summary'), panel=document.getElementById('native-preview'), root=document.documentElement;
if(!mark||!summary)return;
let timer=0;const touch=()=>matchMedia('(hover:none),(max-width:900px)').matches;
const busy=()=>root.classList.contains('annotating')||!!document.querySelector('dialog[open]');
function clear(){clearTimeout(timer);root.classList.remove('native-related');panel.hidden=true}
function show(){if(touch()||busy())return;clearTimeout(timer);document.dispatchEvent(new Event('evolve-native-preview'));root.classList.add('native-related');panel.hidden=false}
function later(){clearTimeout(timer);timer=setTimeout(()=>{if(!mark.matches(':hover,:focus-visible')&&!panel.matches(':hover,:focus-within'))clear()},600)}
function open(){if(root.classList.contains('annotating'))return;clear();if(!summary.open)summary.showModal()}
mark.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')show()});
mark.addEventListener('pointerleave',later);
mark.addEventListener('focus',()=>{if(mark.matches(':focus-visible'))show()});
mark.addEventListener('blur',later);
panel.addEventListener('pointerenter',()=>clearTimeout(timer));panel.addEventListener('pointerleave',later);
panel.addEventListener('focusin',()=>clearTimeout(timer));panel.addEventListener('focusout',later);
mark.addEventListener('click',open);document.getElementById('native-preview-open').addEventListener('click',open);
document.querySelectorAll('#model .topic').forEach(el=>{el.addEventListener('pointerenter',clear);el.addEventListener('focus',clear)});
summary.addEventListener('click',e=>{if(e.target.closest('.native-option'))summary.close();else if(e.target===summary){const r=summary.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)summary.close()}},true);
summary.addEventListener('close',()=>{if(!document.querySelector('#reader[open],#peek[open]'))mark.focus({preventScroll:true})});
window.addEventListener('resize',()=>{if(touch())clear()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')clear()});
})();
