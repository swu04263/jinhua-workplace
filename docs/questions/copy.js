const $=s=>document.querySelector(s);
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
 const v=$('#answer').textContent+(b.dataset.copy==='share'?'\n\n'+$('aside:last-of-type').textContent+'\n'+$('link[rel=canonical]').href:'');
 const tip=$('[role=status]');tip.replaceChildren();
 try{await navigator.clipboard.writeText(v);tip.textContent='已复制'+(b.dataset.copy==='share'?'，含章节与链接。' :'，可以直接粘贴。')}
 catch{let t=document.createElement('textarea');t.value=v;t.readOnly=true;tip.append('请长按或手动复制',t);t.focus();t.select()}
});
