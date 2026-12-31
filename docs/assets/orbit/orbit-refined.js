(()=>{
'use strict';
const data=JSON.parse(document.querySelector('#model-data').textContent),items=data.items,T=data.copy,byKey=new Map(items.map(x=>[x.key,x]));
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], en=document.documentElement.lang==='en';
const reader=$('#reader'),index=$('#topic-index'),zoom=$('#zoom'),peek=$('#peek'),article=$('#article'),select=$('#topic-select'),previewPanel=$('.preview'),model=$('#model');
let current=null,previewKey=null,peekKey=null,focusReturn=null,indexReturn=null,zoomReturn=null,zoomScale=1,previewTimer=0,transferring=false,suppressFocus=false;
const touch=()=>matchMedia('(hover: none), (max-width:900px)').matches;
const blocked=()=>reader.open||index.open||zoom.open||peek.open||document.documentElement.classList.contains('annotating')||!!document.querySelector('.sheet[open]');
function elt(tag,text,cls){const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
function highlight(key){$$('.topic').forEach(e=>e.classList.toggle('is-active',e.dataset.key===key))}
function resetPreview(){clearTimeout(previewTimer);previewKey=null;$('.preview-default').hidden=false;$('.preview-active').hidden=true;highlight(reader.open?current:peek.open?peekKey:null)}
function preview(key){if(touch()||blocked())return;const item=byKey.get(key);if(!item)return;clearTimeout(previewTimer);previewKey=key;highlight(key);$('.preview-default').hidden=true;$('.preview-active').hidden=false;$('.active-title').textContent=item.text[0];$('.active-chapter').textContent=item.text[1];$('.active-quote').textContent=item.text[3]}
function scheduleReset(){clearTimeout(previewTimer);previewTimer=setTimeout(()=>{if(!reader.open&&!peek.open&&!previewPanel.matches(':hover')&&!model.querySelector('.topic:hover')&&!model.querySelector('.topic:focus-visible'))resetPreview()},620)}
function restore(el){if(!el?.isConnected)return;suppressFocus=true;el.focus({preventScroll:true});suppressFocus=false;resetPreview()}
function bookSource(item){return T.book+' · '+item.text[1]}
function paint(key){const item=byKey.get(key);if(!item)return;current=key;select.value=key;highlight(key);article.replaceChildren(elt('h2',item.text[0]),elt('p',bookSource(item),'chapter'),elt('blockquote',item.text[3]),elt('h3',item.text[2]));for(const t of item.text.slice(4))article.append(elt('p',t));if(item.href){const a=elt('a',T.links[item.ass]||(en?'Continue reading':'继续阅读'));a.href=item.href;a.target='_blank';a.rel='noopener noreferrer';article.append(a)}article.scrollTop=0;let next=items[(items.findIndex(it=>it.key===key)+1)%items.length];$('#next-topic').textContent=(en?'Next · ':'下一则 · ')+next.text[0]}
function openRead(key,trigger){if(!byKey.has(key))return;transferring=true;if(index.open)index.close();if(peek.open)peek.close();resetPreview();if(!reader.open){focusReturn=trigger||focusReturn||document.activeElement;reader.showModal()}paint(key);article.focus({preventScroll:true});transferring=false}
function openPeek(key,trigger){const item=byKey.get(key);if(!item)return;transferring=true;if(index.open)index.close();focusReturn=trigger||indexReturn||document.activeElement;peekKey=key;resetPreview();$('#peek-title').textContent=item.text[0];$('#peek-chapter').textContent=item.text[1];$('#peek-quote').textContent=item.text[3];if(!peek.open)peek.showModal();highlight(key);$('#peek-read').focus({preventScroll:true});transferring=false}
function choose(key,trigger){if(reader.open){paint(key);article.focus({preventScroll:true});return}if(touch())openPeek(key,trigger);else openRead(key,trigger)}
$$('.topic').forEach(el=>{
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(el.dataset.key)});
 el.addEventListener('pointerleave',scheduleReset);
 el.addEventListener('focus',()=>{if(!suppressFocus&&el.matches(':focus-visible'))preview(el.dataset.key)});
 el.addEventListener('blur',scheduleReset);
 el.addEventListener('click',()=>choose(el.dataset.key,el));
});
model.addEventListener('pointerleave',scheduleReset);
previewPanel.addEventListener('pointerenter',()=>clearTimeout(previewTimer));
previewPanel.addEventListener('pointerleave',scheduleReset);
$('.read-current').onclick=()=>{if(previewKey)openRead(previewKey,model.querySelector('[data-key="'+previewKey+'"]'))};
$('#peek-read').onclick=()=>{if(peekKey)openRead(peekKey,focusReturn)};
for(const item of items){
 const o=elt('option',item.text[0]);o.value=item.key;select.append(o);
 const b=elt('button',item.text[0]);b.type='button';b.append(elt('small',item.text[1]));b.onclick=()=>{if(touch())openPeek(item.key,indexReturn);else openRead(item.key,indexReturn)};$('.index-list').append(b);
}
select.onchange=()=>paint(select.value);
$('#next-topic').onclick=()=>paint(items[(items.findIndex(it=>it.key===current)+1)%items.length].key);
$$('[data-index]').forEach(e=>e.onclick=()=>{resetPreview();indexReturn=e;index.showModal()});
$$('[data-close]').forEach(e=>e.onclick=()=>e.closest('dialog').close());
reader.addEventListener('close',()=>{current=null;peekKey=null;resetPreview();restore(focusReturn);focusReturn=null});
peek.addEventListener('close',()=>{if(reader.open||transferring)return;peekKey=null;resetPreview();restore(focusReturn);focusReturn=null});
index.addEventListener('close',()=>{if(!reader.open&&!peek.open&&!transferring)restore(indexReturn)});
const zimg=$('.zoom-scroll img'),zscroll=$('.zoom-scroll');
function zoomFit(){const w=Math.min(zscroll.clientWidth-20,(zscroll.clientHeight-20)*1353/2048);zoomScale=w/1353;zimg.style.width=Math.max(120,w)+'px';zscroll.scrollTop=0;zscroll.scrollLeft=0}
function changeZoom(mult){zoomScale=Math.max(.10,Math.min(2,zoomScale*mult));zimg.style.width=1353*zoomScale+'px'}
$$('[data-zoom]').forEach(e=>e.onclick=()=>{zoomReturn=e;resetPreview();zoom.showModal();requestAnimationFrame(zoomFit)});
$('#fit').onclick=zoomFit;$('#plus').onclick=()=>changeZoom(1.3);$('#minus').onclick=()=>changeZoom(1/1.3);
zoom.addEventListener('close',()=>{if(!reader.open)restore(zoomReturn);else zoomReturn?.focus({preventScroll:true})});
for(const d of [reader,index,zoom,peek])d.addEventListener('click',e=>{if(e.target!==d)return;const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()});
document.addEventListener('evolve-native-preview',resetPreview);
window.addEventListener('resize',()=>{if(touch())resetPreview();if(zoom.open)zoomFit()});
window.addEventListener('blur',()=>{if(!blocked())resetPreview()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!blocked())resetPreview()});
function restoreTopicLink(){const key=location.hash.slice(1);if(byKey.has(key)&&!document.querySelector('.sheet[open]'))openRead(key,model.querySelector('[data-key="'+key+'"]'))}
restoreTopicLink();window.addEventListener('hashchange',restoreTopicLink);
})();
