/* fw-extra：GitHub 版後台的補強（規格對齊，2026-12-16）
   1. 前台排版 → Cloudflare Web Analytics 代碼（cfg/site.cfa，匯出成 THEME.cfa）
   2. 週表、評論、黑膠、歌回存檔成功 → 右下角「🖼 做圖卡」，直接帶到那一筆的圖卡
   3. 🎮 遊戲中控台：選一款遊戲，進度、評論、信件、序號、許願、合作案集中在同一頁 */
(()=>{
  const FW=window.FW;if(!FW||FW.mock||!FW.gh)return;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const T=m=>(window.toast||alert)(m);
  const db=()=>FW.gh.db;
  const col=c=>{const S=FW.gh.store;if(!S)return{};const o={};for(const[k,v]of S)if(k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/'))o[k.slice(c.length+1)]=v;return o};
  const go=p=>document.querySelector(`nav [data-p="${p}"]`)?.click();
  const me=()=>FW.gh.me?.id||'';

  /* ---------- 1. Cloudflare Web Analytics ---------- */
  function cfa(force){const f=$('fwCfa');if(!f||(!force&&f.contains(document.activeElement)))return;const v=col('cfg').site?.cfa||'';f.t.value=v;
    $('fwCfaSt').textContent=v?'✅ 已啟用：網站每次更新後都會帶著統計代碼。':'還沒設定，網站目前沒有流量統計。'}
  document.addEventListener('submit',async e=>{if(e.target.id!=='fwCfa')return;e.preventDefault();const f=e.target;
    let v=f.t.value.trim();const m=v.match(/"token"\s*:\s*"([0-9a-f]{32})"/i);if(m)v=m[1]; // 整段 <script> 貼進來也行
    v=v.toLowerCase();if(v&&!/^[0-9a-f]{32}$/.test(v)){T('代碼格式不對：應該是 32 個英文數字（Cloudflare 給的 token），或整段 <script> 貼上');return}
    try{await db().doc('cfg/site').set({...(col('cfg').site||{}),cfa:v,at:Date.now(),by:me()});f.t.value=v;T(v?'已存檔，約 1～2 分鐘後網站開始統計流量':'已移除流量統計');cfa(true)}catch(x){T('存檔失敗：'+(x.message||''))}});

  /* ---------- 2. 存檔後做圖卡 ---------- */
  let cardTimer=null;
  function offerCard(k,id){let b=$('fwMkCard');
    if(!b){b=Object.assign(document.createElement('button'),{id:'fwMkCard',type:'button',className:'btn p'});document.body.append(b)}
    b.textContent='🖼 做'+({week:'週表',rv:'評論',vin:'黑膠',song:'歌單'}[k])+'圖卡';b.hidden=false;b.onclick=()=>{b.hidden=true;openCard(k,id)};
    clearTimeout(cardTimer);cardTimer=setTimeout(()=>{b.hidden=true},20000)}
  function openCard(k,id){const d=$('scDlg');if(!d||!$('scOpen'))return T('找不到圖卡工具');
    if(d.parentElement!==document.body)document.body.append(d); // 週表分頁沒打開時對話框也要看得到
    if(k==='rv'||k==='vin')FW.sc5?.sel(k,id);
    $('scOpen').click();$('scKinds')?.querySelector(`[data-kind="${k}"]`)?.click();
    if(k==='song'){const p=(col('songs')[id]?.perf||[]).map(x=>x?.d).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x||'')).sort().pop();const sd=$('scSD');
      if(p&&sd&&[...sd.options].some(o=>o.value===p)){sd.value=p;sd.dispatchEvent(new Event('change',{bubbles:true}))}}}
  addEventListener('fw-saved',e=>{const L=e.detail||[];let hit=null;
    for(const p of L){const[c,id]=p.split('/');
      if(c==='sched')hit=['week',id];else if(c==='reviews')hit=['rv',id];else if(c==='vinyl')hit=['vin',id];else if(c==='songs')hit=['song',id]}
    if(hit)offerCard(...hit)});

  /* ---------- 3. 遊戲中控台 ---------- */
  const norm=s=>String(s||'').toLowerCase().replace(/[\s\-_:：・.,，。!！?？'’"「」《》【】()（）]+/g,'');
  const A=()=>FW._A5||{};const O=()=>FW._open||{};
  let cur=null,tab='gp';
  function games(){const m=new Map();const add=(id,n)=>{n=String(n||'').trim();const k=/^\d+$/.test(String(id||''))?String(id):'n:'+norm(n);if(k==='n:')return;
      const g=m.get(k)||{k,id:/^\d+$/.test(String(id||''))?String(id):'',n:''};if(n&&!g.n)g.n=n;m.set(k,g)};
    Object.entries(A().GN||{}).forEach(([id,n])=>add(id,n));
    Object.values(col('progress')).forEach(r=>add(r.id,r.n));Object.values(col('reviews')).forEach(r=>add(r.id,r.n));
    Object.values(col('wish')).forEach(r=>add(r.appid||'',r.n));
    const named=[...m.values()].map(g=>norm(g.n));
    Object.values(col('keys')).forEach(r=>{const n=norm(r.game);if(n&&!named.some(x=>x&&(x===n)))add('',r.game)});
    return[...m.values()].filter(g=>g.n||g.id).map(g=>({...g,n:g.n||'Steam '+g.id}))}
  const same=(g,name)=>{const a=norm(g.n),b=norm(name);return!!a&&!!b&&(a===b||(a.length>=4&&b.includes(a))||(b.length>=4&&a.includes(b)))};
  const has=(g,txt)=>{const a=norm(g.n);return a.length>=3&&norm(txt).includes(a)};
  const wnm=k=>k==='w'?'伍輪全員':k==='l'?'珞珞':k==='n'?'諾琳':(A().wn?.(k)||k||'');
  function recs(g){const byId=r=>g.id&&String(r.id)===g.id;
    const gp=Object.entries(col('progress')).filter(([,r])=>byId(r)||(!g.id&&same(g,r.n)));
    const rv=Object.entries(col('reviews')).filter(([,r])=>byId(r)||(!g.id&&same(g,r.n)));
    const wish=Object.entries(col('wish')).filter(([,r])=>(g.id&&String(r.appid)===g.id)||same(g,r.n));
    const keys=Object.entries(col('keys')).filter(([,r])=>same(g,r.game));
    const deals=Object.entries(col('deals')).filter(([,r])=>has(g,[r.title,r.brand,r.note,r.deliver].join(' ')));
    const mail=[];Object.entries(col('mail')).forEach(([d,r])=>(r.items||[]).forEach(it=>{if(has(g,[it.subject,it.gist].join(' ')))mail.push({d:r.date||d,...it})}));mail.sort((a,b)=>String(b.d).localeCompare(String(a.d)));
    return{gp,rv,mail,keys,wish,deals}}
  const TABS=[['gp','🎮 進度'],['rv','✍️ 評論'],['mail','✉️ 信件'],['keys','🎁 序號'],['wish','🙏 許願'],['deals','🤝 合作案']];
  function drawHub(){const box=$('fwHub');if(!box)return;const L=games().sort((a,b)=>a.n.localeCompare(b.n,'zh-Hant'));
    const dl=$('fwHubL');if(dl)dl.innerHTML=L.map(g=>`<option value="${esc(g.n)}">${g.id?'Steam '+esc(g.id):''}</option>`).join('');
    if(cur&&!L.some(g=>g.k===cur.k))cur=L.find(g=>g.n===cur.n)||cur;
    if(!cur){box.innerHTML=`<p class="note">在上面輸入遊戲名稱，或從最近有動靜的遊戲挑一款：</p><div class="fwhq">${recent(L).map(g=>`<button type="button" class="btn" data-hubg="${esc(g.k)}">${esc(g.n)}</button>`).join('')||'<span class="note">還沒有任何遊戲資料。</span>'}</div>`;return}
    const R=recs(cur);const n=k=>R[k].length;
    const row=(main,sub,btn)=>`<li class="card fwhr"><div><b>${main}</b>${sub?`<small>${sub}</small>`:''}</div>${btn||''}</li>`;
    const ed=(t,attrs)=>`<button type="button" class="btn" ${attrs}>${t}</button>`;
    let body='';
    if(tab==='gp')body=R.gp.map(([id,r])=>row(`${esc(wnm(r.who))}・${esc(r.st||'')}`,esc([r.pc!=null&&r.pc!==''?r.pc+'%':'',r.where,r.note].filter(Boolean).join('・')),ed('編輯',`data-hgp="${esc(r.id)}" data-who="${esc(r.who||'')}"`))).join('');
    if(tab==='rv')body=R.rv.map(([id,r])=>row(`${esc(wnm(r.who))}・${r.r!=null?'推薦 '+esc(r.r):''}${r.f!=null?'　糞度 '+esc(r.f):''}`,esc(r.s||r.t||''),ed('編輯',`data-hrv="${esc(r.id)}" data-who="${esc(r.who||'')}"`))).join('');
    if(tab==='mail')body=R.mail.map(it=>row(`${esc(it.d)}・${esc(it.subject||'')}`,esc(it.gist||''),/^https:\/\//.test(it.link||'')?`<a class="btn" href="${esc(it.link)}" target="_blank" rel="noopener">打開信 ↗</a>`:'')).join('');
    if(tab==='keys')body=R.keys.map(([id,r])=>row(`${esc(r.plat||'')}・${esc(r.st||'')}`,esc([r.src,r.exp?'期限 '+r.exp:'',r.to?'給 '+r.to:''].filter(Boolean).join('・')),ed('編輯',`data-hed="keys" data-id="${esc(id)}" data-p="key"`))).join('');
    if(tab==='wish')body=R.wish.map(([id,r])=>row(`${esc(r.st||'')}${r.v?'・'+esc(r.v)+' 票':''}`,esc(r.note||''),ed('編輯',`data-hed="wish" data-id="${esc(id)}" data-p="wish"`))).join('');
    if(tab==='deals')body=R.deals.map(([id,r])=>row(`${esc(r.title||'')}${r.brand?'・'+esc(r.brand):''}`,esc([r.st,r.due].filter(Boolean).join('・')),ed('編輯',`data-hed="deals" data-id="${esc(id)}" data-p="deal"`))).join('');
    const add={gp:'＋ 新增進度',rv:'＋ 寫評論',keys:'＋ 新增序號',wish:'＋ 加到許願池',deals:'＋ 新增合作案'}[tab];
    box.innerHTML=`<div class="fwhh"><h3>${esc(cur.n)}</h3>${cur.id?`<a class="btn" href="https://store.steampowered.com/app/${esc(cur.id)}/" target="_blank" rel="noopener">Steam ↗</a>`:''}<button type="button" class="btn" data-hubx>換一款</button></div>
      <div class="fwht" role="tablist">${TABS.map(([k,l])=>`<button type="button" class="btn" role="tab" data-hubt="${k}" aria-selected="${k===tab}">${l} <b>${n(k)}</b></button>`).join('')}</div>
      <ul class="fwhl">${body||`<li class="note">這款遊戲還沒有${TABS.find(x=>x[0]===tab)[1].split(' ')[1]}。</li>`}</ul>
      ${add?`<p><button type="button" class="btn p" data-hadd="${tab}">${add}</button></p>`:'<p class="note">信件由每天早上的信件排程整理；這裡列出主旨或摘要提到這款遊戲的信。</p>'}`}
  function recent(L){const t={};const bump=(k,at)=>{if(k)t[k]=Math.max(t[k]||0,at||0)};const key=(id,n)=>/^\d+$/.test(String(id||''))?String(id):'n:'+norm(n);
    Object.values(col('progress')).forEach(r=>bump(key(r.id,r.n),r.at));Object.values(col('reviews')).forEach(r=>bump(key(r.id,r.n),r.at));Object.values(col('wish')).forEach(r=>bump(key(r.appid,r.n),r.at));
    return L.filter(g=>t[g.k]).sort((a,b)=>t[b.k]-t[a.k]).slice(0,12)}
  function pick(q){const L=games();const n=norm(q);const g=L.find(g=>g.n===q)||L.find(g=>norm(g.n)===n)||L.find(g=>g.id===q.trim())||null;
    if(g&&cur&&g.k===cur.k)return; // 同一款（例如離開輸入框時又觸發一次）就不要重畫
    if(!g&&n)T('找不到這款遊戲；可以先到「遊戲進度」或「遊戲評論」新增');cur=g;tab='gp';drawHub()}
  document.addEventListener('change',e=>{if(e.target.id==='fwHubQ')pick(e.target.value)});
  document.addEventListener('keydown',e=>{if(e.target.id==='fwHubQ'&&e.key==='Enter'){e.preventDefault();pick(e.target.value)}});
  document.addEventListener('click',e=>{const t=e.target;
    const g=t.closest('[data-hubg]');if(g){cur=games().find(x=>x.k===g.dataset.hubg)||null;tab='gp';drawHub();return}
    if(t.closest('[data-hubx]')){cur=null;const q=$('fwHubQ');if(q){q.value='';q.focus()}drawHub();return}
    const tb=t.closest('[data-hubt]');if(tb){tab=tb.dataset.hubt;drawHub();return}
    const a=t.closest('[data-hgp]');if(a){go('gp');setTimeout(()=>O().gp?.(a.dataset.hgp,a.dataset.who||undefined),60);return}
    const b=t.closest('[data-hrv]');if(b){go('rv');setTimeout(()=>O().rv?.(b.dataset.hrv,b.dataset.who||undefined),60);return}
    const c=t.closest('[data-hed]');if(c){const E=O().ED?.[c.dataset.hed];go(c.dataset.p);if(E)setTimeout(()=>E.open(c.dataset.id),60);return}
    const d=t.closest('[data-hadd]');if(d&&cur){const k=d.dataset.hadd,E=O().ED||{};
      if(k==='gp'){if(!cur.id)return T('要有 Steam 代碼才能新增進度，請到「遊戲進度」搜尋這款遊戲');go('gp');setTimeout(()=>O().gp?.(cur.id),60)}
      else if(k==='rv'){if(!cur.id)return T('要有 Steam 代碼才能寫評論，請到「遊戲評論」搜尋這款遊戲');go('rv');setTimeout(()=>O().rv?.(cur.id),60)}
      else if(k==='keys'){go('key');setTimeout(()=>E.keys?.open(null,{game:cur.n}),60)}
      else if(k==='wish'){go('wish');setTimeout(()=>E.wish?E.wish.open(null,{n:cur.n,...(cur.id?{appid:+cur.id}:{})}):T('請在許願池新增'),60)}
      else if(k==='deals'){go('deal');setTimeout(()=>E.deals?.open(null,{title:cur.n}),60)}}});
  /* 資料一變就重畫（只在分頁開著時） */
  const vis=id=>$(id)?.classList.contains('on');
  const tick=()=>{if(vis('p-game'))drawHub();if(vis('p-look'))cfa()};
  const hook=()=>{const D=db();if(!D)return setTimeout(hook,500);['progress','reviews','wish','keys','deals','mail','cfg'].forEach(c=>D.collection(c).onSnapshot(tick))};hook();
  document.addEventListener('click',e=>{if(e.target.closest('nav [data-p="game"],nav [data-p="look"]'))setTimeout(tick,30)});
})();
