/* fw-obscard（2026-12-31）：OBS 資訊卡（?obs=card，/obs/card/）。網址在 OBS 工具總控台設定。
   - kind=hours&g=Steam 編號：時數和成就；kind=kuso&no=鑑定編號（不填＝最新一篇）；kind=cast&who=l,n,c,d&guest=來賓（不填 who＝今天週表上的人）
   - kind=count&t=標題&to=2027-01-01T20:00（台北時間；不填 to＝週表上的下一場）&done=時間到的字；kind=goal&t=標題&i=目標一|目標二（在 OBS 用「互動」點目標就能打勾，記在那個來源裡）
   - 共用：pos、scale、theme、mock=true（範例內容）。沒有資料時整個畫面是空的 */
{const q=new URLSearchParams(location.search),E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  if(q.get('obs')==='card'){
  document.documentElement.classList.add('fw-obs');const o=document.createElement('div');o.id='fwobs';o.className='fw-obs-card '+(/^(left|center)$/.test(q.get('pos'))?q.get('pos'):'');document.body.append(o);
  const mk=q.get('mock')==='true',k=q.get('kind'),sc=parseFloat(q.get('scale')),p=(n,m=60)=>(q.get(n)||'').trim().slice(0,m);
  const put=h=>{if(!h){o.innerHTML='';return}if(!o.firstChild){o.innerHTML='<div class="oc"></div>';const c=o.firstChild;if(sc>=.5&&sc<=3)c.style.zoom=sc;window.__fwstage?.theme(c,q.get('theme'))}o.firstChild.innerHTML=h};
  const MEM=[['l','珞珞','c_luoluo'],['n','諾琳','c_noreen'],['c','CC','c_cc'],['d','大梅','c_plum']];
  const tw=t=>new Date(t).toLocaleString('sv-SE',{timeZone:'Asia/Taipei'}),today=()=>tw(Date.now()).slice(0,10),dow=d=>new Date(d+'T00:00:00Z').getUTCDay(),plus=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
  // 這週看 SCH（用星期幾），之後看 SCH30（用日期）
  const rows=d=>{const m=plus(today(),-((dow(today())+6)%7)),L=d<=plus(m,6)?SCH.filter(r=>+r.d===dow(d)):(Array.isArray(SCH30)?SCH30:[]).filter(r=>r.date===d);return L.filter(r=>r&&r.who&&r.st!=='cancel')};
  if(k==='hours'){const R=window.FWROLL,L=R?.list('a')||[],id=+q.get('g'),g=L.find(g=>g.id===id)||(mk&&!id?L.find(g=>g.a?.[1]&&g.hl>600&&g.hn>60)||L[0]:null);
    if(g){const ac=['l','n'].map(w=>[w,R.list(w).find(x=>x.id===g.id)]).filter(([,x])=>x);
      put(`${typeof CV!=='undefined'&&CV.has(g.id)?`<img class="oc-cv" src="covers/${g.id}_full_1200w.webp" alt="">`:''}<h1>${E(g.n)}</h1>${ac.map(([w,x])=>`<div class="oc-r"><b>${w==='l'?'珞珞':'諾琳'}</b><span>${E(R.HR(x.h))}</span></div>${x.a?.[1]?`<div class="oc-a"><i style="width:${x.a[0]/x.a[1]*100}%"></i><em>成就 ${x.a[0]}／${x.a[1]}</em></div>`:''}`).join('')}`)}}
  if(k==='kuso'){const K=window.FWkuso,no=q.get('no'),r=no?K?.rows.flatMap(K.vers).find(r=>K.no(r)===no):[...(K?.rows||[])].sort((a,b)=>String(b.d||'').localeCompare(a.d||''))[0];
    if(r){const v=K.val(r,'kuso');put(`<h2>糞作鑑定</h2><h1>${E(K.name(r))}</h1><p class="oc-lv">${E(K.lv(v)||'未評分')}</p>${K.D.map(([k,l])=>{const s=K.val(r,k);return s==null?'':`<div class="oc-r"><b>${l}</b><span>${s}／10</span></div><div class="oc-a"><i style="width:${s*10}%"></i></div>`}).join('')}<p class="oc-s">${r.s?E(r.s)+'　':''}鑑定人 ${E(r.who||'伍輪')}</p>`)}}
  if(k==='cast'){const draw=()=>{const w=p('who'),R=rows(today()),names=w?MEM.filter(m=>w.split(',').includes(m[0])).map(m=>m[1]):[...new Set(R.flatMap(r=>r.who==='w'?MEM.map(m=>m[1]):[r.who==='l'?'珞珞':'諾琳',...(r.p||[]),...String(r.s||'').split(/[、,，／/]/).map(s=>s.trim()).filter(Boolean)]))];
      const L=[...names,...p('guest').split(/[、,，]/).map(s=>s.trim()).filter(Boolean)];if(!L.length&&mk)L.push('珞珞','諾琳','CC','大梅');
      put(L.length?`<h2>今天的車組員</h2><ul class="oc-m">${L.slice(0,8).map(n=>{const m=MEM.find(m=>m[1]===n);return `<li>${m?`<span><img src="museum/img/spr/${m[2]}_0.webp" alt=""></span>`:'<span class="g">來賓</span>'}<b>${E(n)}</b></li>`}).join('')}</ul>`:'')};draw();setInterval(draw,6e4)}
  if(k==='count'){const at=/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(q.get('to')||'')?Date.parse(q.get('to')+':00+08:00'):0;
    // 沒填時間：週表上還沒開始的下一場；時間到之後停在「開始了」五分鐘，再換下一場
    const nx=()=>{for(let i=0;i<31;i++){const d=plus(today(),i),L=rows(d).filter(r=>r.st!=='tbd'&&/^\d{1,2}:\d\d$/.test(r.t||'')).map(r=>({t:Date.parse(`${d}T${r.t.padStart(5,'0')}:00+08:00`),g:r.g})).filter(r=>r.t>Date.now()-3e5).sort((a,b)=>a.t-b.t);if(L[0])return L[0]}return null};
    const st=Date.now(),draw=()=>{let t=at,n=p('t');if(!t){const x=nx();if(x){t=x.t;n||=x.g}else if(mk){t=st+9e6;n||='跨年特別節目'}else return put('')}
      const s=Math.max(0,Math.ceil((t-Date.now())/1e3)),d=s/86400|0,z=n=>String(n).padStart(2,'0');put(`<h2>${E(n||'活動倒數')}</h2><p class="oc-t">${s?`${d?`<b>${d}</b> 天 `:''}<b>${z((s%86400)/3600|0)}:${z((s%3600)/60|0)}:${z(s%60)}</b>`:`<b>${E(p('done')||'開始了！')}</b>`}</p>`)};draw();setInterval(draw,1000)}
  if(k==='goal'){const L=(q.get('i')||'').split('|').map(s=>s.trim().slice(0,40)).filter(Boolean).slice(0,8);if(!L.length&&mk)L.push('不看攻略破第一關','撐過三十分鐘不生氣','通關');
    const t=p('t')||'今日挑戰',K='fw-oc-goal|'+t+'|'+L.join('|');let D=[];try{D=JSON.parse(localStorage.getItem(K)||'[]')}catch(e){}if(mk&&!D.length)D=[0];
    const draw=()=>put(L.length?`<h2>${E(t)}</h2><ol class="oc-g">${L.map((s,i)=>`<li><button type="button" data-i="${i}" aria-pressed="${D.includes(i)}">${E(s)}</button></li>`).join('')}</ol><p class="oc-s">完成 ${L.filter((_,i)=>D.includes(i)).length}／${L.length}</p>`:'');draw();
    o.addEventListener('click',e=>{const i=e.target.closest('[data-i]')?.dataset.i;if(i==null)return;D=D.includes(+i)?D.filter(x=>x!==+i):[...D,+i];if(!mk)try{localStorage.setItem(K,JSON.stringify(D))}catch(e){}draw()})}
  }}
window.FWK?.en({"時數與成就":"Hours and achievements","鑑定評分":"Kusoge rating","成員名牌":"Name plates","活動倒數":"Countdown","挑戰目標":"Challenge goals","目前這款遊戲的封面、兩人的時數和成就進度。數字來自網站的遊戲庫，不是即時的。":"Cover, hours and achievements for the current game. Numbers come from the site's library, not live.","糞作鑑定的五項分數、等級和結論。":"The five scores, grade and verdict of a kusoge review.","今天一起開台的人。不勾就照今天週表上的成員和來賓顯示。":"Who's on stream today. Leave unchecked to follow today's schedule.","倒數到指定的時間。不填時間就倒數週表上的下一場。":"Counts down to a time. Leave it empty for the next stream on the schedule.","今天的挑戰清單。在 OBS 對來源按右鍵選「互動」，點一下目標就打勾。":"Today's challenge list. In OBS, right-click the source, choose Interact, and click a goal to tick it.","哪一篇":"Which review","最新一篇":"Latest","再加來賓（用頓號分開）":"Extra guests (comma separated)","標題":"Title","時間（台北）":"Time (Taipei)","時間到的字":"Text when it ends","目標，一行一個（最多 8 個）":"Goals, one per line (up to 8)","打遊戲名稱再選":"Type a name, then pick","遊戲庫裡沒有這款，請從清單裡選。":"Not in the library. Pick one from the list."});
