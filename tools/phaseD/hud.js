/* 場控 HUD 頁（admin/hud/）：PRD 3.3「雙人副螢幕提詞與場控模式」
   - 工商必念、序號池、點歌排隊：登入後從私人 repo 讀（fw-gh.js），序號送出／點歌唱完會存回去（一次一個 commit）
   - 計數器、賓果：直接寫 fw-live Worker（fw-live.js），密碼和網站「場控遙控器」共用同一個 localStorage 欄位
   頁面本身不含任何資料。 */
(async()=>{
  const FW=window.FW,$=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  let tt=null;const toast=t=>{const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3500)};
  window.toast=toast;

  /* 時鐘、全螢幕（不用等登入） */
  const tick=()=>{$('clock').textContent=new Date().toLocaleTimeString('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hour12:false})};tick();setInterval(tick,10000);
  $('fs').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
  // 開台時螢幕不要自己變暗（瀏覽器支援才有）
  let wake=null;const keepAwake=async()=>{try{if(document.visibilityState==='visible'&&navigator.wakeLock&&!wake){wake=await navigator.wakeLock.request('screen');wake.addEventListener('release',()=>wake=null)}}catch(e){}};
  document.addEventListener('visibilitychange',keepAwake);

  /* ---------- 計數器與賓果（Worker；用 GitHub 登入就有權限，小工具密碼當備用） ---------- */
  const TK='fw-live-token';const own=()=>ls.get(TK)||'';
  let ghBad=false;const ghT=()=>{if(ghBad)return'';try{const a=JSON.parse(ls.get('fw-gh-auth')||'null');if(a&&a.t)return!a.exp||a.exp>Date.now()+60e3?a.t:'';return ls.get('fw-gh-token')||''}catch(e){return''}};
  const tok=()=>own()||ghT();
  async function atok(){if(own())return own();if(ghBad)return'';try{if(FW.gh&&FW.gh.token){const t=await FW.gh.token();if(t)return t}}catch(e){}return ghT()}
  let LIVE=null,busy=false;
  const st=(t,cls)=>{const e=$('livest');e.textContent=t;e.className=cls||''};
  function drawLive(){const box=$('live');$('tok').hidden=!!tok();
    if(!LIVE){box.innerHTML=`<p class="m err">連不到直播小工具 Worker，稍後會自動再試。</p>`;return}
    box.innerHTML=`<div class="fw-ctrs">${FW.live.counterHTML(LIVE,true)}</div>${FW.live.bingoHTML(LIVE,true)||'<p class="m">還沒設定賓果盤，到下面「編輯」填格子。</p>'}`;
    const r=$('rc'),m=LIVE.recharge_mode;if(!r.contains(document.activeElement)){r.on.checked=m.active;r.elements.title.value=m.title;r.msg.value=m.message;r.ret.value=(m.return_date||'').slice(0,10);r.img.value=m.postcard_image||''}
    $('rcst').textContent=m.active?`開啟中${m.return_date?`・${m.return_date.slice(0,10)} 回來`:''}`:'正常開台';
    const f=$('cfg');if(!f.contains(document.activeElement)){f.ctr.value=LIVE.counters.map(c=>c.label).join('\n');f.bt.value=LIVE.bingo.title;f.bs.value=String(LIVE.bingo.size);f.bc.value=LIVE.bingo.cells.map(c=>c.t).join('\n')}}
  async function post(body){
    if(busy)return null;busy=true;
    try{const tk=await atok();if(!tk){$('tok').hidden=false;$('tok').t.focus();st('請先用 GitHub 登入，或輸入小工具密碼','err');return null}
      LIVE=await FW.live.post(body,tk);drawLive();st('已更新 ✓','ok');return LIVE}
    catch(e){if(/密碼不對/.test(e.message||'')){if(own())ls.del(TK);else{ghBad=true;e.message='GitHub 登入沒有權限（或 Worker 還沒更新），請先輸入小工具密碼'}drawLive()}st(e.message||'更新失敗','err');return null}
    finally{busy=false}}
  const bump=FW.live.bump(()=>LIVE,drawLive,post);
  $('live').addEventListener('click',e=>{const c=e.target.closest('[data-ctr]');if(c){bump(c.dataset.ctr,+c.dataset.d);return}
    const g=e.target.closest('[data-cell]');if(g)post({op:'cell',i:+g.dataset.cell})});
  $('tok').addEventListener('submit',e=>{e.preventDefault();const ok=ls.set(TK,e.target.t.value.trim());ghBad=false;e.target.t.value='';drawLive();st(ok?'密碼已存在這台裝置':'沒有存到密碼（瀏覽器可能封鎖了儲存）',ok?'ok':'err')});
  $('tokout').onclick=()=>{ls.del(TK);drawLive();$('tok').t.focus();st('請輸入新的小工具密碼','')};
  $('clear').onclick=()=>{if(LIVE)post({op:'set',patch:{bingo:{...LIVE.bingo,cells:LIVE.bingo.cells.map(x=>({...x,on:false}))}}})};
  $('cfg').addEventListener('submit',e=>{e.preventDefault();const f=e.target;
    const labels=f.ctr.value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,8);const size=f.bs.value==='5'?5:3;const old=LIVE||FW.live.norm({});
    const counters=labels.map((l,i)=>{const o=old.counters.find(c=>c.label===l);return{id:o?.id||'c'+i+Date.now().toString(36).slice(-3),label:l,n:o?.n||0}});
    const cells=f.bc.value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,size*size).map(t=>({t,on:!!old.bingo.cells.find(c=>c.t===t)?.on}));
    post({op:'set',patch:{counters,bingo:{title:f.bt.value.trim(),size,cells}}}).then(r=>r&&toast('計數器與賓果已更新'))});
  let saveRc=null; // 登入後才有：把休假設定也存一份到資料 repo 的 cfg/recharge
  $('rc').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;const img=f.img.value.trim();
    if(img&&!/^https:\/\//.test(img)){st('明信片圖片要是 https:// 開頭','err');return}
    const m={active:f.on.checked,title:f.elements.title.value.trim().slice(0,60),message:f.msg.value.trim().slice(0,400),return_date:f.ret.value||null,postcard_image:img||null};
    if(!(await post({op:'set',patch:{recharge_mode:m}})))return;
    toast(m.active?'休假模式已開啟，前台馬上會換成明信片':'已切回正常開台模式');saveRc?.(m)});
  FW.live.subscribe(d=>{if(!busy){LIVE=d;drawLive()}},4000);

  /* ---------- 登入 GitHub，讀私人資料 ---------- */
  let db,me;
  try{db=await FW.use('db');me=(await (await FW.use('user')).me())}catch(e){return}
  $('hud').hidden=false;keepAwake();
  saveRc=m=>db.doc('cfg/recharge').set({...m,at:Date.now(),by:me.id}).catch(e=>toast('前台已切換，但紀錄沒存進資料庫：'+(e.message||'')));
  const col=c=>Object.fromEntries([...db._store].filter(([k])=>k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/')).map(([k,v])=>[k.slice(c.length+1),v]));

  /* ---------- 工商必念 ---------- */
  const ACTIVE=r=>!['已完成','婉拒或取消'].includes(r?.st);
  let dealSel=null;
  const deals=()=>Object.entries(col('deals')).map(([id,r])=>({...r,id})).filter(ACTIVE)
    .sort((a,b)=>((a.due===today())?-1:0)-((b.due===today())?-1:0)||String(a.due||'9').localeCompare(String(b.due||'9')));
  const ckKey=id=>'fw-hud-ck-'+id+'-'+today();
  const ckGet=id=>{try{return JSON.parse(ls.get(ckKey(id))||'[]')}catch(e){return[]}};
  function drawDeal(){const box=$('deal');const L=deals();
    if(dealSel&&!L.some(d=>d.id===dealSel))dealSel=null;
    if(!dealSel)dealSel=(L.find(d=>d.due===today()&&d.hud)||L.find(d=>d.hud)||L[0])?.id||null;
    const d=L.find(x=>x.id===dealSel);const items=String(d?.hud||'').split('\n').map(x=>x.trim()).filter(Boolean);const ck=d?ckGet(d.id).filter(i=>i<items.length):[];
    box.innerHTML=(L.length?`<select id="ds" aria-label="本場工商">${L.map(x=>`<option value="${esc(x.id)}"${x.id===dealSel?' selected':''}>${esc(x.title||'未命名')}${x.brand?'・'+esc(x.brand):''}${x.due===today()?'（今天）':''}</option>`).join('')}</select>`:'')
      +(items.length?`<ul class="ck">${items.map((t,i)=>`<li><label><input type="checkbox" data-ck="${i}"${ck.includes(i)?' checked':''}><span>${esc(t)}</span></label></li>`).join('')}</ul>
        <div class="prog" aria-hidden="true"><i style="width:${Math.round(ck.length/items.length*100)}%"></i></div><p class="m">已念 ${ck.length} / ${items.length}${ck.length===items.length?' 🎉 全部念完了':''}</p>`
        :`<p class="m">${L.length?'這個案件還沒填「開台必念重點」，到後台的合作案件裡補上就會出現在這裡。':'本場無工商 🎉'}</p>`)}
  $('deal').addEventListener('change',e=>{const t=e.target;
    if(t.id==='ds'){dealSel=t.value;drawDeal();return}
    const h=t.closest('[data-ck]');if(h&&dealSel){const i=+h.dataset.ck;const S=new Set(ckGet(dealSel));h.checked?S.add(i):S.delete(i);ls.set(ckKey(dealSel),JSON.stringify([...S]));drawDeal()}});

  /* ---------- 序號池 ---------- */
  const FREE=r=>['已取得','待分配'].includes(r?.st||'已取得');
  const gone=new Set(),warn=new Map(); // warn：已複製但沒存成功（id → 原本的資料），留在畫面上提醒，不會再送給第二個人
  let keyGame='';
  function drawKeys(){const box=$('keys');const K=col('keys');
    const all=Object.entries(K).map(([id,r])=>({...r,id})).filter(r=>r.code&&(FREE(r)||gone.has(r.id)||warn.has(r.id)));
    const games=[...new Set(all.map(r=>r.game||'其他'))];if(keyGame&&!games.includes(keyGame))keyGame='';
    const used=r=>gone.has(r.id)||warn.has(r.id);
    const L=all.filter(r=>!keyGame||(r.game||'其他')===keyGame).sort((a,b)=>warn.has(b.id)-warn.has(a.id)||used(a)-used(b)||String(a.exp||'9').localeCompare(String(b.exp||'9')));
    const left=all.filter(r=>!used(r)).length;
    box.innerHTML=`<p class="m">還有 <b>${left}</b> 組可以送。點一下就複製序號，並標成「已分配」。</p>`
      +(games.length>1?`<div class="gs">${['',...games].map(g=>`<button type="button" class="btn" data-kg="${esc(g)}" aria-pressed="${g===keyGame}">${g?esc(g):'全部'}</button>`).join('')}</div>`:'')
      +(L.length?`<ul class="keys">${L.map(r=>{const w=warn.has(r.id);return`<li class="${w?'warn':gone.has(r.id)?'gone':''}"><button type="button" data-key="${esc(r.id)}"${gone.has(r.id)?' disabled':''}><b>${esc(r.game||'其他')}</b><span>${esc(r.plat||'')}・••••${esc(String(r.code).slice(-4))}</span>${w?'<small>⚠ 已複製，但還沒存成「已分配」。按這裡重試存檔（不會再複製）</small>':r.exp?`<small>期限 ${esc(r.exp)}</small>`:''}</button></li>`}).join('')}</ul>`:'<p class="m">序號池是空的。</p>')}
  async function mark(id,r){
    const note=[r.note,`場控 HUD ${today()} 抽獎送出`].filter(Boolean).join('\n').slice(0,400);
    db.doc('keylog/l'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)).set({key:id,game:r.game||'',act:'copy',by:me.id,name:me.name||'',at:Date.now()}).catch(()=>{});
    try{await db.doc('keys/'+id).update({st:'已分配',note,at:Date.now(),by:me.id});warn.delete(id);gone.add(id);drawKeys();return true}
    catch(e){warn.set(id,r);drawKeys();toast('序號已複製，但沒能存成「已分配」：'+(e.message||'請檢查網路')+'。畫面上會留著紅框，按一下重試。');return false}}
  async function takeKey(id){
    if(gone.has(id))return;
    if(warn.has(id)){if(await mark(id,warn.get(id)))toast('已補存成「已分配」');return}
    const r=col('keys')[id];if(!r||!FREE(r)){toast('這組序號已經被標成已分配了');drawKeys();return}
    try{await navigator.clipboard.writeText(String(r.code))}catch(e){toast('沒辦法複製到剪貼簿，這組先不動');return}
    warn.set(id,r);drawKeys(); // 先劃掉，存檔成功再改成灰色
    if(await mark(id,r))toast(`已複製「${r.game||'序號'}」並標成已分配`)}
  $('keys').addEventListener('click',e=>{const k=e.target.closest('[data-key]');if(k){takeKey(k.dataset.key);return}
    const g=e.target.closest('[data-kg]');if(g){keyGame=g.dataset.kg;drawKeys()}});

  /* ---------- 點歌排隊 ---------- */
  const QUEUE=['下次歌回','練習中','收到了'];const sung=new Set();
  function drawReq(){const box=$('req');
    const L=Object.entries(col('req')).map(([id,r])=>({...r,id})).filter(r=>!sung.has(r.id)&&QUEUE.includes(r.st||'收到了'))
      .sort((a,b)=>QUEUE.indexOf(a.st||'收到了')-QUEUE.indexOf(b.st||'收到了')||(+b.v||0)-(+a.v||0));
    box.innerHTML=L.length?`<ol class="req">${L.slice(0,15).map((r,i)=>`<li><span class="n">${i+1}</span><span><b>${esc(r.t)}</b>${r.a?`<small>${esc(r.a)}</small>`:''}<i>${esc(r.st||'收到了')}${+r.v?`・${esc(r.v)} 票`:''}</i></span><button type="button" class="btn" data-sang="${esc(r.id)}">✓ 唱了</button></li>`).join('')}</ol>${L.length>15?`<p class="m">還有 ${L.length-15} 首在後面。</p>`:''}`:'<p class="m">點歌池目前是空的。</p>'}
  $('req').addEventListener('click',async e=>{const s=e.target.closest('[data-sang]');if(!s)return;const id=s.dataset.sang;const r=col('req')[id];if(!r)return;
    s.disabled=true;sung.add(id);drawReq();
    try{await db.doc('req/'+id).update({st:'已唱',at:Date.now(),by:me.id})}
    catch(x){sung.delete(id);drawReq();toast('沒能存成已唱：'+(x.message||'請檢查網路'));return}
    try{const how=await logSong(r);toast(`「${r.t}」標成已唱，${how}`)}catch(x){toast(`「${r.t}」標成已唱，但歌回紀錄沒記到：${x.message||'請檢查網路'}`)}});
  /* 已唱 → 歌回圖鑑記一筆今天的演唱（d＋幾點幾分 tm，VOD 出來再到後台補連結）；歌單沒有這首就建不公開的草稿 */
  async function logSong(r){
    const norm=x=>String(x||'').trim().toLowerCase(),S=col('songs');
    const hit=Object.keys(S).find(k=>norm(S[k].t)===norm(r.t)&&(!r.a||!S[k].a||norm(S[k].a)===norm(r.a)));
    const tm=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hour12:false});
    const p={d:today(),tm};
    if(hit){const x=S[hit];const perf=(Array.isArray(x.perf)?x.perf:[]).filter(Boolean);
      if(perf.some(q=>q.d===p.d&&q.tm===p.tm))return '歌回已經記過了';
      await db.doc('songs/'+hit).set({...x,perf:[p,...perf].sort((a,b)=>String(b.d).localeCompare(String(a.d))).slice(0,300),by:me.id,at:Date.now()});
      return '歌回圖鑑記了一筆'}
    const k=(col('people')[me.id]||{}).k||'w';
    const id='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    await db.doc('songs/'+id).set({id,t:String(r.t||'').slice(0,80),a:String(r.a||'').slice(0,80),l:'中文',who:k,g:[],perf:[p],note:'HUD 按「已唱」自動建立，請補語言、標籤後再公開',romaji:'',pub:false,by:me.id,at:Date.now()});
    return '新歌先存成歌回草稿'}

  const draw=()=>{drawDeal();drawKeys();drawReq()};
  for(const c of ['deals','keys','req'])db.collection(c).onSnapshot(()=>draw());
  draw();
})();
