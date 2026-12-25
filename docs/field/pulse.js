(()=>{
const cases={metrics:'离职率',adoption:'停旧表',change:'落实行动',value:'经营汇报',ai:'AI 提效',ownership:'分工',expert:'交接经验',status:'业务验收',handoff:'交接等待',decision:'经营分析',people:'人员分析',team:'协作',roi:'投入测算',product:'HR 产品'};
const fields=[['从哪里来','搜索','同事转来','社群','技能目录','直接访问'],['你的角色','HR','业务经理','负责人','项目成员','顾问或讲师','其他'],['这条判断','原来就知道','提醒了遗漏','改变了判断','不适用'],['这份成果','直接用了','修改后用了','仅供参考','没有采用'],['分享情况','已转给同事','已对外分享','想分享','没有分享'],['对原著的兴趣','想读这章','想了解全书','已经读过','暂时没有'],['实际效果','看到改善','尚待验证','没有改善','出现负作用']];
const key='jh9.local',box=document.querySelector('#jh9'),read=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]').filter(valid)}catch{return []}};
function valid(r){return Array.isArray(r)&&r.length===8&&Object.hasOwn(cases,r[0])&&fields.every((f,i)=>Number.isInteger(r[i+1])&&r[i+1]>=0&&r[i+1]<f.length)}
if(box){
const id=box.dataset.case;
box.innerHTML='<summary>这次帮到了你吗？可选，先在本机查看</summary><p>只选愿意回答的项。本站不会自动发送工作原话或选项。每台设备每题仅保留最近一次本地反馈。</p>'+fields.map(f=>'<label style="display:block;margin:12px 0">'+f[0]+'　<select style="font-size:16px;max-width:100%">'+f.map((v,i)=>'<option value="'+i+'">'+(i?v:'跳过')+'</option>').join('')+'</select></label>').join('')+'<button class="go">保存到本机</button> <button>清除本题</button><p role="status"></p><p>愿意帮助改进？可以复制下方编号给研究者。编号只含场景及所选选项。通过 GitHub 反馈会公开账号和选择，需另行确认提交。</p><code></code> <a hidden target="_blank" rel="noreferrer">预览公开反馈 ↗</a>';
const opts=[...box.querySelectorAll('select')],msg=box.querySelector('p[role]'),link=box.querySelector('a'),code=box.querySelector('code');
function update(){const r=[id,...opts.map(o=>Number(o.value))],v='JH9 '+r.join('.');link.hidden=!r.slice(1).some(Boolean);code.textContent=link.hidden?'':v;link.href='https://github.com/swu04263/jinhua-workplace/issues/new?title='+encodeURIComponent('[JH9] '+id)+'&body='+encodeURIComponent(v);return r}
opts.forEach((o,i)=>{o.value=read().find(r=>r[0]===id)?.[i+1]||0;o.onchange=update});update();
box.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{const rows=read().filter(r=>r[0]!==id);if(i)opts.forEach(o=>o.value=0);const r=update();if(!i&&!link.hidden)rows.push(r);try{localStorage.setItem(key,JSON.stringify(rows));msg.textContent=i||link.hidden?'已清除本题。':'已保存，未发送。'}catch{msg.textContent='本机存储不可用，可手动复制编号。'}});
return}
const area=document.querySelector('#results'),txt=document.querySelector('#receipts'),feedback=document.querySelector('#res');
function parse(v){if(!/^JH9 [a-z]+(?:\.\d){7}$/.test(v.trim()))return null;let [id,...n]=v.trim().slice(4).split('.'),r=[id,...n.map(Number)];return valid(r)?r:null}
function draw(rows,src){
 const count=(a,i,vals)=>a.filter(r=>vals.includes(r[i])).length;
 let table='<h2>'+src+' · '+rows.length+' 份</h2><p>按题统计，非独立人数。跳过的项不计入对应分母。已采用指直接或修改后使用，想分享不算已分享。仅凭主观反馈无法认定经营结果。</p>';
 const groups=[['发现渠道',1],['认知变化',3],['实际采用',4],['传播',5],['阅读意愿',6],['效果',7]];
 for(const [label,i] of groups)table+='<p><b>'+label+'</b>（回答 '+rows.filter(r=>r[i]).length+'）<br>'+fields[i-1].slice(1).map((v,j)=>v+' '+count(rows,i,[j+1])).join(' · ')+'</p>';
 const ratio=(a,i,v)=>count(a,i,v)+'/'+a.filter(r=>r[i]).length;
 for(const [id,name] of Object.entries(cases)){let a=rows.filter(r=>r[0]===id);if(a.length)table+='<section><b>'+name+'</b> · '+a.length+' 份<br>搜索发现 '+ratio(a,1,[1])+'　改判 '+ratio(a,3,[3])+'　采用 '+ratio(a,4,[1,2])+'　分享 '+ratio(a,5,[1,2])+'　想读 '+ratio(a,6,[1,2])+'</section>'}
 table+='<h2>谁愿意传播</h2>'+fields[1].slice(1).map((v,i)=>v+' '+ratio(rows.filter(r=>r[2]===i+1),5,[1,2])).join('　');
 area.innerHTML=table
}
const buttons=document.querySelectorAll('button');
buttons[0].onclick=()=>draw(read(),'本机自评');
buttons[1].onclick=()=>draw(txt.value.split('\n').map(parse).filter(Boolean),'手动导入，需自行去重');
buttons[2].onclick=async()=>{feedback.textContent='正在核对公开反馈…';try{const m=new Map();let page=1,items;do{const res=await fetch('https://api.github.com/repos/swu04263/jinhua-workplace/issues?state=all&sort=created&direction=desc&per_page=100&page='+page++,{credentials:'omit'});if(!res.ok)throw Error();items=await res.json();for(const x of items){if(x.pull_request||!x.title.startsWith('[JH9] ')||x.user.type!=='User'||x.user.login==='swu04263')continue;const r=parse(x.body||'');if(!r||x.title!=='[JH9] '+r[0])continue;const k=x.user.id+':'+r[0];if(!m.has(k))m.set(k,r)}}while(items.length===100);draw([...m.values()],'公开反馈 · 每账号每题最新一份');feedback.textContent='已读取。公开反馈为自愿样本，未经身份核实。'}catch{feedback.textContent='请求未完成，不能计为零。可稍后再试。';area.replaceChildren()}};
draw(read(),'本机自评')
})();
