(()=>{
const all=(el,q)=>[...el.querySelectorAll(q)],cases=all(document,'.case'),panels=all(document,'.panels article');
const map=document.querySelector('#method'),examples=document.querySelector('#examples'),tabs=document.querySelector('.views'),picks=all(map,'.pick'),cards=all(map,'.view');
let current=0,turn=0,chapter=4;
function show(p,i){
 turn=i;current=panels.indexOf(p);
 const steps=all(p,'.step'),rounds=all(p,'.round'),last=i===steps.length-1;
 steps.forEach((b,k)=>{b.setAttribute('aria-pressed',k===i);rounds[k].hidden=k!==i});
 const prev=p.querySelector('.prev'),next=p.querySelector('.next'),take=p.querySelector('.take');
 prev.disabled=i===0;
 prev.onclick=()=>move(p,i-1);
 next.textContent=last?'查看'+take.querySelector('summary').textContent.split(' · ')[0]+' ↓':'补充事实 · '+steps[i+1].textContent.slice(1)+' →';
 next.onclick=()=>{if(!last)return move(p,i+1);take.open=true;take.querySelector('summary').focus({preventScroll:true});take.scrollIntoView({block:'nearest'})};
 take.open=false;
 p.querySelector('[role=status]').textContent='';
}
function selectTurn(p,i){
 show(p,i);
 const hash='#'+p.id+'-r'+(i+1);
 if(location.hash!==hash){try{history.replaceState(history.state,'',hash)}catch{location.hash=hash}}
}
function move(p,i){selectTurn(p,i);let t=p.querySelector('[aria-pressed=true]');t.focus({preventScroll:true});if(p.getBoundingClientRect().top<0)p.scrollIntoView({block:'start'})}
function choose(n,r=0){
 cases.forEach((a,i)=>{if(n===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');panels[i].hidden=i!==n});
 show(panels[n],r)
}
panels.forEach((p,i)=>{
 all(p,'.step').forEach((b,k)=>b.onclick=()=>selectTurn(p,k));
 p.querySelector('.copy').onclick=async()=>{
  let el=p.querySelector('.draft'),s=p.querySelector('[role=status]');
  try{await navigator.clipboard.writeText(el.textContent);s.textContent='已复制'}catch{const r=document.createRange();r.selectNodeContents(el);const sel=getSelection();sel.removeAllRanges();sel.addRange(r);s.textContent='已选中，请手动复制'}
 };
 cases[i].onclick=ev=>{
  ev.preventDefault();
  if(location.hash!=='#'+p.id){try{history.pushState(null,'','#'+p.id)}catch{location.hash=p.id}}
  choose(i);
  if(document.querySelector('.stage').getBoundingClientRect().top<0)document.querySelector('.stage').scrollIntoView({block:'start'});
 };
});
function restore(){
 const h=location.hash.slice(1),rule=h.match(/^method(?:-(10|[1-9]))?$/),idx=panels.findIndex(p=>p.id===h.split('-r')[0]);
 const selectedCase=h.match(/-r([1-4])$/);
 const inMap=!!rule;
 map.hidden=!inMap;examples.hidden=inMap;
 all(tabs,'a').forEach((a,i)=>{if(i===Number(inMap))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(rule){
  if(rule[1])chapter=Number(rule[1]);
  picks.forEach((a,i)=>{cards[i].hidden=i!==chapter-1;if(!cards[i].hidden)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  const back=map.querySelector('.return');
  back.href='#'+panels[current].id+'-r'+(turn+1);
  back.textContent='回看'+cases[current].querySelector('b').textContent+' · 第'+(turn+1)+'轮 →';
 }else if(idx!==-1){
  const n=selectedCase?Number(selectedCase[1])-1:0;
  choose(idx,n<all(panels[idx],'.step').length?n:0)
 }else if(!panels.some(p=>p.hidden))choose(0);
 if(inMap||idx!==-1||h==='try'){
  requestAnimationFrame(()=>{
   let target=tabs;
   if(innerWidth<=900 && inMap && rule[1])target=map.querySelector('.chapterCard');
   if(innerWidth<=900 && selectedCase)target=panels[current];
   target.scrollIntoView({block:'start'});
  });
 }
}
picks.forEach((a,i)=>{a.onclick=ev=>{
 ev.preventDefault();
 if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
 const old=chapter;chapter=i+1;
 cards[old-1].hidden=true;cards[i].hidden=false;
 picks[old-1].removeAttribute('aria-current');a.setAttribute('aria-current','true');
 if(innerWidth<=900)map.querySelector('.chapterCard').scrollIntoView({block:'nearest'});
}});
restore();window.addEventListener('hashchange',restore);
})();
