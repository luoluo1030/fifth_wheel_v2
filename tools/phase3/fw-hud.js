/* fw-hud：Phase 3 後台「🎛 場控 HUD」與「休假／旅行模式」
   需要後台主程式的全域變數：db、myId、ADMIN、toast（呼叫時才讀，所以可以先載入） */
(()=>{
  const FW=window.FW;
  const $=id=>document.getElementById(id);
  const TK='fw-live-token';
  // 後台是 Claude 頁面，瀏覽器會擋掉連到 Worker 的請求；只有 mock 測試時在後台裡直接操作，正式使用改開網站上的場控遙控器
  const DIRECT=()=>FW.mock&&FW.live.on();
  const CTL='https://luoluo1030.github.io/fifth_wheel_v2/obs/control/';
  const ctlLink=t=>`<a class="btn p" href="${CTL}" target="_blank" rel="noopener">${t}</a>`;
  const D=()=>FW._DATA||{}; // 主程式的 DATA 在區塊內，由 admin_p3 掛到 FW._DATA
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const token=()=>{try{return localStorage.getItem(TK)||''}catch(e){return''}};
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  const ACTIVE=r=>!['已完成','婉拒或取消'].includes(r?.st);
  const FREE=r=>['已取得','待分配'].includes(r?.st||'已取得');
  const QUEUE=['下次歌回','練習中','收到了'];
  let LIVE=null,dealSel=null,keyGame='';const gone=new Set();

  // 小工具密碼：只存在這台裝置；mock 模式不需要
  const needTok=()=>false; // 正式使用時密碼改在場控遙控器輸入
  const post=async body=>{try{LIVE=await FW.live.post(body,token());drawLive();return LIVE}catch(e){toast(e.message||'更新失敗');if(/密碼/.test(e.message))drawTok(true);return null}};
  function drawTok(force){const b=$('fwHudTok');if(!b)return;const show=force||needTok();b.hidden=!show}

  /* ---------- 工商必念 ---------- */
  const deals=()=>Object.entries(D().deals||{}).map(([id,r])=>({...r,id})).filter(ACTIVE)
    .sort((a,b)=>((a.due===today())?-1:0)-((b.due===today())?-1:0)||String(a.due||'9').localeCompare(String(b.due||'9')));
  const ckKey=id=>'fw-hud-ck-'+id+'-'+today();
  const ckGet=id=>{try{return JSON.parse(localStorage.getItem(ckKey(id))||'[]')}catch(e){return[]}};
  function drawDeal(){const box=$('fwHudDeal');if(!box)return;
    if(!ADMIN){box.innerHTML='<p class="fw-hm">工商內容只有管理員看得到。</p>';return}
    const L=deals();if(dealSel&&!L.some(d=>d.id===dealSel))dealSel=null;if(!dealSel)dealSel=(L.find(d=>d.due===today()&&d.hud)||L.find(d=>d.hud)||L[0])?.id||null;
    const d=L.find(x=>x.id===dealSel);const items=String(d?.hud||'').split('\n').map(x=>x.trim()).filter(Boolean);const ck=d?ckGet(d.id):[];
    box.innerHTML=(L.length?`<select id="fwHudDs" aria-label="本場工商">${L.map(x=>`<option value="${esc(x.id)}"${x.id===dealSel?' selected':''}>${esc(x.title||'未命名')}${x.brand?'・'+esc(x.brand):''}${x.due===today()?'（今天）':''}</option>`).join('')}</select>`:'')
      +(items.length?`<ul class="fw-hck">${items.map((t,i)=>`<li><label><input type="checkbox" data-hck="${i}"${ck.includes(i)?' checked':''}> <span>${esc(t)}</span></label></li>`).join('')}</ul><p class="fw-hm">已念 ${ck.filter(i=>i<items.length).length} / ${items.length}</p>`
        :`<p class="fw-hm">${L.length?'這個案件還沒填「開台必念重點」，到合作案件裡補上就會出現在這裡。':'本場無工商 🎉'}</p>`)}

  /* ---------- 序號池 ---------- */
  function drawKeys(){const box=$('fwHudKey');if(!box)return;
    if(!ADMIN){box.innerHTML='<p class="fw-hm">序號只有管理員看得到。</p>';return}
    const all=Object.entries(D().keys||{}).map(([id,r])=>({...r,id})).filter(r=>r.code&&(FREE(r)||gone.has(r.id)));
    const games=[...new Set(all.map(r=>r.game||'其他'))];if(keyGame&&!games.includes(keyGame))keyGame='';
    const L=all.filter(r=>!keyGame||(r.game||'其他')===keyGame).sort((a,b)=>gone.has(a.id)-gone.has(b.id)||String(a.exp||'9').localeCompare(String(b.exp||'9')));
    const left=all.filter(r=>!gone.has(r.id)).length;
    box.innerHTML=`<p class="fw-hm">還有 ${left} 組可以送。點一下就複製，並標成「已分配」。</p>`
      +(games.length>1?`<div class="fw-hgs">${['',...games].map(g=>`<button type="button" class="btn" data-hkg="${esc(g)}" aria-pressed="${g===keyGame}">${g?esc(g):'全部'}</button>`).join('')}</div>`:'')
      +(L.length?`<ul class="fw-hkeys">${L.map(r=>`<li class="${gone.has(r.id)?'gone':''}"><button type="button" data-hkey="${esc(r.id)}"${gone.has(r.id)?' disabled':''}><b>${esc(r.game||'其他')}</b><span>${esc(r.plat||'')}・••••${esc(String(r.code).slice(-4))}</span>${r.exp?`<small>期限 ${esc(r.exp)}</small>`:''}</button></li>`).join('')}</ul>`:'<p class="fw-hm">序號池是空的。</p>')}
  async function takeKey(id){const r=D().keys?.[id];if(!r||gone.has(id))return;
    try{await navigator.clipboard.writeText(String(r.code))}catch(e){toast('沒辦法複製到剪貼簿，請改到序號分頁操作');return}
    try{await db.doc('keylog/'+'l'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set({key:id,game:r.game||'',act:'copy',by:myId,name:(typeof ME!=='undefined'&&ME?.name)||'',at:Date.now()})}catch(e){}
    try{await db.doc('keys/'+id).update({st:'已分配',note:[r.note,`場控 HUD ${today()} 抽獎送出`].filter(Boolean).join('\n').slice(0,400),at:Date.now(),by:myId});gone.add(id);drawKeys();toast(`已複製「${r.game||'序號'}」並標成已分配`)}
    catch(e){toast('序號已複製，但沒能標成已分配：'+(e.message||''))}}

  /* ---------- 點歌排隊 ---------- */
  function drawReq(){const box=$('fwHudReq');if(!box)return;
    const L=Object.entries(D().req||{}).map(([id,r])=>({...r,id})).filter(r=>QUEUE.includes(r.st||'收到了'))
      .sort((a,b)=>QUEUE.indexOf(a.st||'收到了')-QUEUE.indexOf(b.st||'收到了')||(b.v||0)-(a.v||0));
    box.innerHTML=L.length?`<ol class="fw-hreq">${L.slice(0,12).map(r=>`<li><span><b>${esc(r.t)}</b>${r.a?`<small>${esc(r.a)}</small>`:''}<i>${esc(r.st||'收到了')}${r.v?`・${r.v} 票`:''}</i></span><button type="button" class="btn" data-hsang="${esc(r.id)}">✓ 唱了</button></li>`).join('')}</ol>`:'<p class="fw-hm">點歌池目前是空的。</p>'}
  async function sang(id){const r=D().req?.[id];if(!r)return;
    try{await db.doc('req/'+id).update({st:'已唱',at:Date.now(),by:myId});toast(`「${r.t}」標成已唱`)}catch(e){toast('沒能更新點歌狀態')}}

  /* ---------- 計數器與賓果 ---------- */
  function drawLive(){const box=$('fwHudLive');if(!box)return;
    if(!DIRECT()){box.innerHTML=`<p class="fw-hm">計數器、賓果和休假模式在網站上的「場控遙控器」按（Claude 後台頁面連不到 Worker）。可以用手機打開，前台和 OBS 幾秒內會跟著變。</p>${ctlLink('🎛 打開場控遙控器')}`;return}
    if(!LIVE){box.innerHTML='<p class="fw-hm">讀取中…</p>';return}
    box.innerHTML=`<div class="fw-ctrs">${FW.live.counterHTML(LIVE,true)}</div>${FW.live.bingoHTML(LIVE,true)||'<p class="fw-hm">還沒設定賓果盤，到下面「編輯」填格子。</p>'}`;
    const f=$('fwHudCfg');if(f&&!f.contains(document.activeElement)){f.elements.ctr.value=LIVE.counters.map(c=>c.label).join('\n');f.elements.bt.value=LIVE.bingo.title;f.elements.bs.value=String(LIVE.bingo.size);f.elements.bc.value=LIVE.bingo.cells.map(c=>c.t).join('\n')}}
  async function saveCfg(f){const labels=f.elements.ctr.value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,8);const size=f.elements.bs.value==='5'?5:3;
    const cells=f.elements.bc.value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,size*size);
    const old=LIVE||FW.live.norm({});
    const counters=labels.map((l,i)=>{const o=old.counters.find(c=>c.label===l);return{id:o?.id||'c'+i+Date.now().toString(36).slice(-3),label:l,n:o?.n||0}});
    const bingo={title:f.elements.bt.value.trim(),size,cells:cells.map(t=>({t,on:!!old.bingo.cells.find(c=>c.t===t)?.on}))};
    if(await post({op:'set',patch:{counters,bingo}}))toast('計數器與賓果已更新')}

  /* ---------- 休假／旅行模式（週表分頁） ---------- */
  async function loadRc(){const f=$('fwRc');if(!f)return;let m=LIVE?.recharge_mode;
    if(!m){try{const s=await db.doc('cfg/recharge').get();m=s.exists?s.data():null}catch(e){}}
    m=FW.live.norm({recharge_mode:m||{}}).recharge_mode;if(f.contains(document.activeElement))return;
    f.elements.on.checked=m.active;f.elements.title.value=m.title;f.elements.msg.value=m.message;f.elements.ret.value=(m.return_date||'').slice(0,10);f.elements.img.value=m.postcard_image||'';rcNote(m)}
  function rcNote(m){const n=$('fwRcSt');if(!n)return;const D=$('fwRcD');if(D){$('fwRcTag').textContent=m.active?'開啟中'+(m.return_date?`，預計 ${m.return_date.slice(0,10)} 回來`:''):'目前沒開';if(m.active!==(D.dataset.on==='1')){D.dataset.on=m.active?'1':'';D.open=m.active}const P=$('fwRcTop');P.hidden=!m.active;P.querySelector('span').textContent='🧳 休假模式開啟中，前台首頁和週表現在顯示旅行明信片。'}n.textContent=m.active?`🧳 休假模式開啟中${m.return_date?`，預計 ${m.return_date.slice(0,10)} 回來`:''}。前台首頁和週表會顯示旅行明信片。`:'目前是正常開台模式。';
    if(!DIRECT()){n.append(' 這裡存的是紀錄；要讓前台馬上切換，請到 ');const a=document.createElement('a');a.href=CTL;a.target='_blank';a.rel='noopener';a.textContent='場控遙控器';n.append(a,' 按一次。')}}
  async function saveRc(f){const img=f.elements.img.value.trim();if(img&&!/^https:\/\//.test(img)){toast('明信片圖片要是 https:// 開頭的網址');return}
    const m={active:f.elements.on.checked,title:f.elements.title.value.trim().slice(0,60),message:f.elements.msg.value.trim().slice(0,400),return_date:f.elements.ret.value||null,postcard_image:img||null};
    try{await db.doc('cfg/recharge').set({...m,at:Date.now(),by:myId})}catch(e){toast('存檔失敗：'+(e.message||''));return}
    if(DIRECT()){if(!(await post({op:'set',patch:{recharge_mode:m}})))return;toast(m.active?'休假模式已開啟，前台馬上會換成明信片':'已切回正常開台模式')}
    else toast('已存檔。要讓前台馬上切換，請到場控遙控器按一次「存檔並切換」');
    rcNote(m)}

  /* ---------- 事件 ---------- */
  document.addEventListener('click',e=>{const t=e.target;
    const c=t.closest('#p-hud [data-ctr]');if(c){post({op:'inc',id:c.dataset.ctr,d:+c.dataset.d});return}
    const g=t.closest('#p-hud [data-cell]');if(g){post({op:'cell',i:+g.dataset.cell});return}
    const k=t.closest('[data-hkey]');if(k){takeKey(k.dataset.hkey);return}
    const kg=t.closest('[data-hkg]');if(kg){keyGame=kg.dataset.hkg;drawKeys();return}
    const s=t.closest('[data-hsang]');if(s){sang(s.dataset.hsang);return}
    if(t.closest('#fwHudFs')){const p=$('p-hud');document.fullscreenElement?document.exitFullscreen():p.requestFullscreen?.().catch(()=>{});return}
    if(t.closest('[data-p="hud"]'))setTimeout(hud.render,0)});
  document.addEventListener('change',e=>{const t=e.target;
    if(t.id==='fwHudDs'){dealSel=t.value;drawDeal();return}
    const h=t.closest('[data-hck]');if(h&&dealSel){const i=+h.dataset.hck;const L=new Set(ckGet(dealSel));h.checked?L.add(i):L.delete(i);try{localStorage.setItem(ckKey(dealSel),JSON.stringify([...L]))}catch(x){}drawDeal()}});
  document.addEventListener('submit',e=>{const f=e.target;
    if(f.id==='fwHudCfg'){e.preventDefault();saveCfg(f)}
    if(f.id==='fwRc'){e.preventDefault();saveRc(f)}
    if(f.id==='fwHudTok'){e.preventDefault();try{localStorage.setItem(TK,f.elements.tok.value.trim())}catch(x){}f.elements.tok.value='';drawTok();toast('小工具密碼已存在這台裝置');hud.pull()}});

  const vis=()=>$('p-hud')?.classList.contains('on');
  let started=false;
  const hud={
    render(){if(!vis())return;if(!LIVE&&DIRECT())hud.pull();drawTok();drawDeal();drawKeys();drawReq();drawLive();const c=$('fwHudClock');if(c)c.textContent=new Date().toLocaleTimeString('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hour12:false})},
    async pull(){LIVE=await FW.live.get();drawLive();loadRc()},
    start(){if(started)return;started=true;
      if(DIRECT())FW.live.subscribe(d=>{LIVE=d;drawLive();loadRc()},4000,()=>vis()||$('p-sch')?.classList.contains('on'));else loadRc();
      setInterval(()=>{if(vis())hud.render()},30000);
      if(location.hash==='#hud')setTimeout(()=>document.querySelector('nav [data-p="hud"]')?.click(),300)}};
  FW.hud=hud;
})();
