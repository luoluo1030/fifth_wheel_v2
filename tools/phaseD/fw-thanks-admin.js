/* 💝 特別感謝（2026-12-19）：網站「粉絲互動 → 特別感謝」（#thanks）的片尾名單
   build_admin_gh.py 把這段放進後台主程式（跟年表同一層），所以可以直接用 db、save、esc、toast、twoStep、newId。
   上半部：Twitch 訂閱者（資料在 fw-live Worker，權限和 💌 提問箱共用）：連結狀態、連結網址、不公開名單、立即更新。
   下半部：手動感謝名單，thanks 集合，一筆一個人：n 名字 r 分類 x 一句感謝 who link order pub（沒有私人欄位，全部會上網站）。 */
let TYS={};
const TYR=['合作夥伴','Mod','繪師','剪輯','技術協力','贊助','特別感謝'];
const TYF=[{k:'n',label:'名字',max:40,ph:'例如：小明'},
  {k:'r',label:'分類（片尾的段落標題）',max:20,ph:'例如：Mod、繪師、合作夥伴',dl:'tyRoles'},
  {k:'x',label:'一句感謝（選填，片尾左欄）',max:120,full:1,ph:'例如：每天幫忙顧聊天室'},
  {k:'who',label:'感謝的是',list:[['','伍輪（不分人）'],['l','珞珞'],['n','諾琳'],['b','兩人一起']]},
  {k:'link',label:'連結（https 開頭，選填，名字可以點）',max:300,ph:'例如對方的 Twitch 或作品集'},
  {k:'order',label:'排序（數字小的在前，同分類會排在一起）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
const tySort=(a,b)=>(+a.order||0)-(+b.order||0)||String(a.n||'').localeCompare(String(b.n||''));
function renderThanks(){const A=Object.values(TYS).sort(tySort),G={};
  A.forEach(x=>{const r=x.r||'特別感謝';(G[r]=G[r]||[]).push(x)});
  $('tyList').innerHTML=A.length?Object.keys(G).map(r=>`<h3 style="margin:16px 0 8px">${esc(r)} <small class="note">${G[r].length} 位</small></h3>${G[r].map(x=>`<button class="card" type="button" data-ty="${esc(x.id)}" style="display:block;text-align:left;width:100%;cursor:pointer;margin:0 0 6px">
    <b>${esc(x.n||'未命名')}</b>${x.who?` <small class="note" style="margin:0">・${{l:'珞珞',n:'諾琳',b:'兩人'}[x.who]}</small>`:''}${x.pub===false?' <small class="note" style="margin:0">・不公開</small>':''}
    ${x.x?`<br><small class="note" style="margin:0">${esc(x.x)}</small>`:''}</button>`).join('')}`).join('')
    :'<p class="note">還沒有手動感謝名單，按「＋ 新增感謝」開始。</p>'}
function tyForm(x){x=x||{id:'',pub:true,r:'特別感謝'};
  const fld=f=>{const val=x[f.k]??'';const lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check')return `<label class="ck"><input type="checkbox" name="${f.k}"${val!==false?' checked':''}> ${esc(f.label)}</label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${f.full?' class="full"':''}>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''}${f.dl?` list="${f.dl}"`:''} value="${esc(val)}"></label>`};
  $('tyEdit').innerHTML=`<form class="card" id="tyF" data-id="${esc(x.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${x.id?'編輯':'新增'}感謝</h3>
    <datalist id="tyRoles">${[...new Set([...TYR,...Object.values(TYS).map(y=>y.r).filter(Boolean)])].map(r=>`<option value="${esc(r)}">`).join('')}</datalist>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${TYF.map(fld).join('')}</div>
    <p class="note">名字會公開在網站上，請先確認對方願意被列出來。</p>
    <p class="note" id="tyMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="tyX">取消</button>${x.id?'<button class="btn" type="button" id="tyDel">刪除</button>':''}</div></form>`;
  $('tyF').scrollIntoView({block:'start',behavior:'smooth'})}
/* Twitch 訂閱者：呼叫 fw-live Worker /api/subs/admin（GitHub 登入就是管理員） */
async function tyCall(body){const a=FW.askAdm;if(!a||!a.base())throw new Error('還沒設定直播小工具 Worker');
  const tk=await a.atok();if(!tk)throw new Error('請先用 GitHub 登入，或在 💌 提問箱分頁輸入小工具密碼');
  const r=await fetch(a.base()+'/api/subs/admin',{method:'POST',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const d=await r.json().catch(()=>({}));
  if(r.status===401)throw new Error(a.bad401());
  if(r.status===404)throw new Error('Worker 還沒更新成有特別感謝的版本（合併後幾分鐘會自動部署）');
  if(!r.ok)throw new Error(d.error||('失敗（'+r.status+'）'));return d}
const tyT=ms=>ms?new Date(ms).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',hour12:false}):'';
function tySubDraw(d){const b=$('tySub');if(!b)return;
  if(d.off){b.innerHTML=`<p class="note">fw-live Worker 還沒有 Twitch 金鑰（TWITCH_CLIENT_ID／TWITCH_CLIENT_SECRET）。在 fifth_wheel_v2 的 GitHub secrets 設好後，部署 Worker 時會自動同步過去。Twitch 開發者後台的 OAuth 重新導向網址要加：<code>${esc(d.cb||'')}</code></p>`;return}
  b.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">${Object.entries(d.st||{}).map(([w,s])=>`<div class="card" style="margin:0">
      <b>${w==='l'?'珞珞':'諾琳'}頻道</b> <small class="note" style="margin:0">${esc(s.ch)}</small><br>
      ${s.linked?`✅ 已連結${s.since?`（${esc(tyT(s.since))}）`:''}・公開名單 ${s.n} 位`:'⚪ 還沒連結'}
      ${s.err&&s.linked?`<p class="note" style="color:#c0392b;margin:6px 0 0">⚠️ ${esc(s.err)}${s.stale?'（網站暫時顯示上一次的名單）':''}</p>`:''}
      <p style="margin:8px 0 0"><a class="btn${s.linked?'':' p'}" href="${esc(s.url)}" target="_blank" rel="noopener">${s.linked?'重新連結':'🔗 連結 Twitch'}</a></p>
      <p class="note" style="margin:6px 0 0">要用 <b>${esc(s.ch)}</b> 本人的 Twitch 帳號登入。也可以把這個網址傳給${w==='l'?'珞珞':'諾琳'}自己點。</p></div>`).join('')}</div>
    <label class="full" style="display:grid;gap:6px;margin-top:12px"><span>🙈 不公開名單（一行一個 Twitch 帳號或顯示名稱；觀眾說不想上榜就加進來，網站和 OBS 都不會出現）</span>
      <textarea id="tyHide" rows="4" placeholder="例如：some_viewer">${esc((d.hide||[]).join('\n'))}</textarea></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;align-items:center"><button class="btn p" type="button" id="tyHideSave">儲存不公開名單</button><button class="btn" type="button" id="tyRef">🔄 立即更新名單</button>
      <a class="btn" href="https://luoluo1030.github.io/fifth_wheel_v2/#thanks" target="_blank" rel="noopener">看網站</a>
      <small class="note" style="margin:0">網站每 5 分鐘自動更新${d.at?`・上次 ${esc(tyT(d.at))}`:''}。OBS 片尾：<code>…/obs/credits/</code></small></div>`}
async function tySubLoad(op,extra){const b=$('tySub');if(!b)return;
  try{const d=await tyCall({op:op||'status',...(extra||{})});tySubDraw(d);if(op==='hide')toast('不公開名單已儲存');if(op==='refresh')toast('名單已更新')}
  catch(x){b.innerHTML=`<p class="note">${esc(x.message||'讀不到 Twitch 名單狀態')}</p><button class="btn" type="button" id="tyRetry">重試</button>`}}
function startThanks(){if(!$('tyList'))return;db.collection('thanks').onSnapshot(s=>{TYS={};s.docs.forEach(d=>TYS[d.id]=d.data());renderThanks()},err);
  let subOnce=false;const subGo=()=>{if(subOnce)return;subOnce=true;tySubLoad()};
  document.querySelector('[data-p="ty"]')?.addEventListener('click',subGo);if($('p-ty')?.classList.contains('on'))subGo();
  $('tySub').addEventListener('click',e=>{if(e.target.id==='tyRetry')tySubLoad();
    if(e.target.id==='tyRef'){e.target.disabled=true;tySubLoad('refresh')}
    if(e.target.id==='tyHideSave'){e.target.disabled=true;tySubLoad('hide',{list:$('tyHide').value.split('\n').map(s=>s.trim()).filter(Boolean)})}});
  $('tyNew').addEventListener('click',()=>tyForm());
  $('tyList').addEventListener('click',e=>{const b=e.target.closest('[data-ty]');if(b)tyForm(TYS[b.dataset.ty])});
  $('tyEdit').addEventListener('click',async e=>{if(e.target.id==='tyX'){$('tyEdit').innerHTML='';return}
    if(e.target.id==='tyDel'){if(!twoStep(e.target,'確定刪除這筆感謝？'))return;
      try{const r=db.doc('thanks/'+$('tyF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('tyEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('tyEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target);const d={id:e.target.dataset.id||newId('ty')};
    for(const f of TYF){if(f.type==='check')d[f.k]=F.has(f.k);else if(f.type==='number')d[f.k]=+F.get(f.k)||0;else d[f.k]=String(F.get(f.k)||'').trim()}
    if(!d.n){$('tyMsg').textContent='請填名字';return}
    if(!d.r)d.r='特別感謝';
    if(d.link&&!/^https:\/\//.test(d.link)){$('tyMsg').textContent='連結請用 https:// 開頭';return}
    if(await save(db.doc('thanks/'+d.id),d,'已存檔，約 1～2 分鐘後會更新到網站'))$('tyEdit').innerHTML=''})}
