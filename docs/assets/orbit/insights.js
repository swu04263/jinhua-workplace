/* EVOLVE: first-party, anonymous aggregate events only. No external script or identifier. */
(() => {
  'use strict';
  if (window.top !== window.self || location.hostname !== 'swu04263.github.io' ||
      !location.pathname.startsWith('/jinhua-workplace/')) return;
  const id = 'd6c49e1b-0cae-4fb0-8276-a3cba11dc7f1';
  const endpoint = 'https://gateway.umami.is/api/send';
  const params = new URLSearchParams(location.search);
  const get = (storage, key) => { try { return storage.getItem(key); } catch { return null; } };
  const set = (storage, key, val) => { try { val === null ? storage.removeItem(key) : storage.setItem(key, val); } catch {} };
  // A private owner link can opt out; a separate, per-tab opt-in flags QA only.
  if (params.get('evolve_internal') === '1') set(localStorage, 'evolve.analytics.disabled', '1');
  if (params.get('evolve_internal') === '0') set(localStorage, 'evolve.analytics.disabled', null);
  if (params.get('evolve_qa') === '1') set(sessionStorage, 'evolve.qa', '1');
  if (params.get('evolve_qa') === '0') set(sessionStorage, 'evolve.qa', null);
  const qa = params.get('evolve_qa') === '1' || get(sessionStorage, 'evolve.qa') === '1';
  const disabled = !qa && (get(localStorage, 'evolve.analytics.disabled') === '1' ||
    get(localStorage, 'umami.disabled') === '1' || navigator.globalPrivacyControl === true ||
    navigator.doNotTrack === '1' || window.doNotTrack === '1');
  const lang = document.documentElement.lang.startsWith('en') ? 'en' : 'zh';
  const path = location.pathname.replace(/\/index\.html$/, '/');
  // Only a small, fixed channel vocabulary, never arbitrary queries or fragments.
  const allowSources = new Set(['linkedin','wechat','chatgpt','google','bing','email','direct','github','newsletter']);
  const src = (params.get('utm_source') || '').toLowerCase();
  const url = path + (qa ? '?utm_source=qa' : allowSources.has(src) ? '?utm_source=' + src : '');
  let referrer = '';
  try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch {}
  const base = { website: id, hostname: location.hostname, url, referrer,
    language: lang, title: document.title.slice(0, 160),
    screen: screen.width + 'x' + screen.height, tag: qa ? 'qa' : 'public' };
  async function send(name) {
    if (disabled) return 'disabled';
    const payload = { ...base };
    if (name) payload.name = (qa ? 'qa-' : '') + name;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5500);
    try {
      const res = await fetch(endpoint, { method:'POST', headers:{'Content-Type':'application/json'},
        credentials:'omit', referrerPolicy:'origin', keepalive:true, signal:ctrl.signal,
        body:JSON.stringify({type:'event',payload}) });
      return res.ok ? 'ok' : 'failed';
    } catch { return 'failed'; } finally { clearTimeout(timer); }
  }
  // A pageview only once per top-level document; hash changes and embedded demo never count as views.
  void send();
  const products = {
    'jinhua-workplace.zip':'advantage-zh','jinhua-workplace-en.zip':'advantage-en',
    'people-analytics-skill.zip':'people-zh','people-analytics-en.zip':'people-en',
    'hr-product-skill.zip':'hr-product-zh','hr-product-en.zip':'hr-product-en',
    'management-process-improvement.zip':'process-zh','management-process-en.zip':'process-en'
  };
  const track = name => { void send(name); };
  document.addEventListener('click', e => {
    const control=e.target instanceof Element ? e.target.closest('a[href],button[data-panel],button[data-use-feedback]') : null;
    if(!control) return;
    if(control.matches('button[data-use-feedback]')){
      track('feedback-contact-'+lang);
      document.getElementById('skills')?.close();
      const draft=document.getElementById('draft');
      if(draft&&!draft.value) draft.placeholder=lang==='en'?'Which Skill did you use, and what helped or fell short?':'使用了哪款助手？它在哪件具体的事上帮助了你，或者哪里不够好？';
      // Reuse existing contact dialog and its mail draft, never send a message automatically.
      if(typeof openPanel==='function') openPanel('contact');
      return;
    }
    const href=control.getAttribute('href');
    if(!href) return;
    let target;
    try { target=new URL(href,location.href); } catch { return; }
    const file=target.pathname.split('/').pop();
    if(products[file] && (target.origin===location.origin || (target.hostname==='github.com'&&target.pathname.startsWith('/swu04263/')))){
      track('download-'+products[file]); return;
    }
    if(target.hostname==='www.linkedin.com'&&target.pathname.startsWith('/pulse/')) track('article-open-'+lang);
    if(target.protocol==='mailto:'&&target.pathname.toLowerCase()==='hr-ai@hotmail.com') track('feedback-mail-'+lang);
  }, {capture:true});
  const dialog=document.getElementById('skills');
  if(dialog){
    // Count actual dialog openings, including existing #pad/#example deep links; not twice on a click.
    let wasOpen=dialog.open;
    if(wasOpen) track('skill-open-'+lang);
    new MutationObserver(()=>{ const open=dialog.open; if(open&&!wasOpen) track('skill-open-'+lang); wasOpen=open; })
      .observe(dialog,{attributes:true,attributeFilter:['open']});
  }
  const feedback=document.getElementById('case-feedback');
  if(feedback){
    const buttons=[...feedback.querySelectorAll('button[data-vote]')], status=feedback.querySelector('[role=status]');
    const key='evolve.case-vote.'+(qa?'qa.':'')+lang;
    const messages = lang==='en' ? {pending:'Recording…',ok:'Thank you for your feedback.',failed:'Not recorded. Please try again.',disabled:'Analytics is off; no response was sent.'}
      : {pending:'正在记录…',ok:'感谢你的反馈。',failed:'暂未记录，请重试。',disabled:'统计已关闭，本次未发送。'};
    function finish(vote){buttons.forEach(b=>{b.disabled=true;b.setAttribute('aria-pressed',String(b.dataset.vote===vote));});status.textContent=messages.ok;}
    const prev=get(sessionStorage,key);
    if(prev==='yes'||prev==='no')finish(prev);
    buttons.forEach(b=>b.addEventListener('click',async()=>{
      if(buttons.some(x=>x.disabled))return;
      buttons.forEach(x=>x.disabled=true);
      status.textContent=messages.pending;
      const outcome=await send('case-feedback-'+lang+'-'+b.dataset.vote);
      if(outcome==='ok'){set(sessionStorage,key,b.dataset.vote);finish(b.dataset.vote);}
      else{buttons.forEach(x=>x.disabled=false);status.textContent=messages[outcome]||messages.failed;}
    }));
  }
})();
