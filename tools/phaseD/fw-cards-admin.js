/* 🃏 卡牌收藏（2026-12-19）：資料在 cards 集合，網站「博物館 → 卡牌收藏櫃」（#cards）
   build_admin_gh.py 把這段放進後台主程式（跟黑膠同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   照片：f 正面、b 背面（裁成卡片比例 63:88，貼齊卡片邊緣）、x 實拍照（鑑定盒或特典包裝，不裁）。
   類型 pack（未開封卡包，2026-12-20）：照片裁 3:5 直立包裝，張數改成包數，不用卡號／稀有度／反光／鑑定欄位。
   類型 frame（卡框展示組，2026-12-20）：整組照片不裁、照原比例（請先自己裁到貼齊卡框），inc 填框裡的卡（一行一張）；背面照上的價格要先遮掉。
   clear 透明卡（2026-12-25）：照片請用去背、透明的 png，網站會透出後面的展示櫃；沒選的卡照舊補成不透明。
   land 卡片尺寸（2026-12-25）：'1' 橫式 88:63 橫放、'2' 窄版 54:85；只有一般卡和特典卡可以選。
   info 卡片資訊會上網站（2026-12-23 使用者決定卡牌不寫收藏小故事，拿掉 story 欄位）；memo 圖源備註（2026-12-22，原本寫在 story 的找圖紀錄）、
   pr 入手價格、shop 購入店家只留在後台，資料匯出不會放到網站（資料 repo 的 leak_check 也會擋）。 */
let CARDS={};
const CDF=[{k:'n',label:'卡名',max:80,ph:'例如：皮卡丘 ex'},{k:'set',label:'系列／彈數',max:80,ph:'例如：SV9 對戰搭檔'},{k:'no',label:'卡號',max:30,ph:'例如：132/100'},{k:'qty',label:'持有張數',type:'number',min:1,step:1},
  {k:'lang',label:'語言',list:[['日文','日文'],['中文','中文'],['英文','英文'],['韓文','韓文'],['其他','其他']]},{k:'rar',label:'稀有度',max:30,ph:'例如：SAR、AR、UR、PR'},
  {k:'kind',label:'類型',list:[['raw','一般'],['slab','鑑定卡'],['promo','特典卡'],['pack','未開封卡包'],['frame','卡框展示組']]},{k:'holo',label:'反光效果',list:[['none','沒有（普卡）'],['holo','閃卡'],['rev','反閃'],['full','全圖閃／特殊亮面']]},{k:'clear',label:'透明卡（透卡）',list:[['','不是'],['1','是，照片透明的地方要透出後面']]},{k:'land',label:'卡片尺寸（先選再上傳照片）',list:[['','直式'],['1','橫式'],['2','窄版直式（信用卡大小）']]},
  {k:'gco',label:'鑑定公司（鑑定卡才填）',max:20,ph:'例如：PSA、BGS、CGC'},{k:'gr',label:'鑑定分數（鑑定卡才填）',max:20,ph:'例如：10、9.5'},
  {k:'inc',label:'框裡的卡（一行一張）',type:'textarea',full:1,max:400,ph:'例如：夜巡靈 AR 068/064'},{k:'src',label:'特典來源（特典卡才填）',max:120,ph:'例如：電影入場特典、店舖活動'},{k:'who',label:'誰的收藏',list:[['l','珞珞'],['n','諾琳'],['b','兩個人的']]},{k:'got',label:'入手日期',type:'date'},
  {k:'shop',label:'🔒 購入店家（不會上網站）',max:80},{k:'pr',label:'🔒 入手價格（不會上網站）',max:30,ph:'例如：NT$1,280'},
  {k:'info',label:'卡片資訊（選填，會上網站）',type:'textarea',full:1,max:300,ph:'例如：繪師、特典標誌、版本、發售日'},
  {k:'memo',label:'🔒 圖源備註（不會上網站）',type:'textarea',full:1,max:1200,ph:'找圖紀錄、圖片網址、照片檔名寫在這裡'},{k:'order',label:'排序（數字小的在前）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
const CDIMG=[['f','正面',63/88,'裁切卡片正面（貼齊卡片邊緣）'],['b','背面（選填）',63/88,'裁切卡片背面'],['x','實拍照（選填，鑑定盒或包裝）',0,'']];
const CDK={raw:'一般',slab:'鑑定',promo:'特典',pack:'卡包',frame:'卡框'};
// 卡包：照片比例、隱藏欄位、欄位改名
const CDPK=3/5,cdLand=(kind,land)=>(land==='1'||land==='2')&&(kind==='raw'||kind==='promo'),cdR=(kind,land)=>kind==='pack'?CDPK:kind==='frame'?0:cdLand(kind,land)?(land==='2'?54/85:88/63):63/88,cdAR=(kind,land)=>kind==='pack'?'3/5':kind==='frame'?'2/1':cdLand(kind,land)?(land==='2'?'54/85':'88/63'):'63/88';
const CDHIDE={slab:['land'],pack:['land','no','rar','holo','clear','gco','gr','src','inc'],frame:['land','holo','clear','gco','gr','src']},CDLAB={pack:{n:'卡包名稱',qty:'持有包數'},frame:{n:'卡框名稱',qty:'持有組數',no:'卡號（選填）'}};
const cdHideBase=k=>k==='frame'?[]:['inc'];
function cdSync(){const f=$('cdF');if(!f)return;const k=f.querySelector('[name="kind"]').value,H=(CDHIDE[k]||[]).concat(cdHideBase(k)),N=CDLAB[k]||{};
  f.querySelectorAll('[data-f]').forEach(l=>{const n=l.dataset.f;l.hidden=H.includes(n);const sp=l.querySelector('span');const base=CDF.find(x=>x.k===n);if(sp&&base&&l.className!=='ck')sp.textContent=N[n]||base.label});
  f.querySelectorAll('.pthumb[data-r] .ph').forEach(ph=>ph.style.aspectRatio=cdAR(k,f.querySelector('[name="land"]').value));
  f.querySelector('.cdtip').textContent=k==='frame'?'卡框正面、背面各拍一張整組照，請先自己裁到邊緣貼齊卡框再上傳，網站會照照片原比例顯示、不會再裁。⚠️ 背面若貼有價格標籤或印著價格，請先遮掉再上傳，網站會照原樣顯示照片。🔒 欄位只存在後台。':k==='pack'?'卡包正面、背面請從正上方拍，裁切時貼齊包裝邊緣（含上下壓紋）。網站會照原比例直立展示；沒有背面照就不翻面。🔒 欄位只存在後台。':'正面、背面請從正上方拍，裁切時貼齊卡片邊緣（鑑定卡也是只框卡片本身，網站會自動畫出透明鑑定盒和標籤）。照片會照原樣顯示；沒有背面照時網站用伍輪自己的卡背。🔒 欄位只存在後台。'}
// 列表分批顯示（2026-12-22）：一千多張一次畫完會很慢，一次畫 60 張；搜尋比對卡名、系列、卡號、稀有度和 id，空格隔開的字都要符合
const CDPG=60;let cdLim=CDPG;
const cdHay=c=>[c.n,c.set,c.no,c.rar,c.lang,c.id,c.gco,c.gr,c.inc].join(' ').normalize('NFKC').toLowerCase();
const cdFilter=()=>{const v=k=>$(k)?.value||'';return{q:v('cdQ').normalize('NFKC').toLowerCase().split(/\s+/).filter(Boolean),k:v('cdKd'),m:v('cdMs')}};
const CDMS={f:c=>!c.f,b:c=>!c.b&&c.kind!=='pack',info:c=>!String(c.info||'').trim(),off:c=>c.pub===false};
function cdMatch(){const F=cdFilter();return Object.values(CARDS).filter(c=>(!F.k||(c.kind||'raw')===F.k)&&(!CDMS[F.m]||CDMS[F.m](c))&&(!F.q.length||(h=>F.q.every(w=>h.includes(w)))(cdHay(c))))}
function renderCards(){const all=Object.keys(CARDS).length,L=cdMatch().sort((a,b)=>(+a.order||0)-(+b.order||0)||String(a.n).localeCompare(String(b.n)));
  const G=[['🃏 卡片',c=>!['slab','pack','frame'].includes(c.kind)],['🏅 鑑定卡',c=>c.kind==='slab'],['📦 未開封卡包',c=>c.kind==='pack'],['🖼 卡框展示組',c=>c.kind==='frame']];
  const one=c=>`<button class="card petc" type="button" data-cd="${esc(c.id)}"><div class="ph" style="aspect-ratio:${cdAR(c.kind,c.land)};background-size:contain;background-repeat:no-repeat;background-position:center${c.f?`;background-image:url('${blob(c.f)}')`:''}">${c.f?'':c.kind==='pack'?'📦':c.kind==='frame'?'🖼':'🃏'}</div><b>${esc(c.n||'未命名')}</b>${c.no||c.set?`<span class="cdno">${esc([c.no,c.set].filter(Boolean).join('・'))}</span>`:''}<span>${esc([c.lang,c.rar,c.kind==='slab'?[c.gco,c.gr].filter(Boolean).join(' '):CDK[c.kind],{l:'珞珞',n:'諾琳',b:'兩人'}[c.who]].filter(Boolean).join('・'))}${(+c.qty||1)>1?'・×'+Math.min(9999,Math.trunc(+c.qty)) : ''}${c.pub===false?'・不公開':''}</span></button>`;
  const foc=document.activeElement?.closest?.('#cdList [data-cd]')?.dataset.cd; // 重畫後把鍵盤焦點放回同一張
  let left=cdLim;const out=G.map(([h,t])=>{const A=L.filter(t),S=A.slice(0,left);left-=S.length;return S.length?`<h4 style="grid-column:1/-1;margin:10px 0 0">${h}（${A.length} 款）</h4>`+S.map(one).join(''):''}).join('');
  const rest=L.length-Math.min(L.length,cdLim);
  $('cdList').innerHTML=!all?'<p class="note">還沒有卡，按「＋ 新增卡牌」開始。</p>':!L.length?'<p class="note" style="grid-column:1/-1">找不到符合的卡，換個字或把篩選改回「全部」。</p>':out+(rest?`<p style="grid-column:1/-1;text-align:center;margin:12px 0"><button class="btn" type="button" data-cdmore>再顯示 ${Math.min(rest,CDPG)} 張（還有 ${rest} 張）</button></p>`:'');
  if(foc)cdFocus(foc);
  if($('cdCnt'))$('cdCnt').textContent=L.length===all?`共 ${all} 款`:`符合 ${L.length}／${all} 款`}
// 關掉表單後，鍵盤焦點回到原本那張卡；不在列表上（新卡、被篩掉）就回到搜尋框
function cdFocus(id){const b=id&&$('cdList').querySelector(`[data-cd="${CSS.escape(id)}"]`);(b||$('cdQ'))?.focus({preventScroll:!!b&&foc0(b)})}
const foc0=b=>{const r=b.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight};
function cdClose(id){$('cdEdit').innerHTML='';cdFocus(id)}
function cardForm(c){c=c||{id:'',pub:true,kind:'raw',holo:'none',lang:'日文'};const fld=f=>{const val=f.k==='qty'?(Number.isSafeInteger(+c.qty)&&+c.qty>=1?Math.min(+c.qty,9999):1):(c[f.k]??'');const lab=`<span>${esc(f.label)}</span>`;
    const df=` data-f="${f.k}"`;
    if(f.type==='check')return `<label class="ck"><input type="checkbox" name="${f.k}"${val!==false?' checked':''}> ${esc(f.label)}</label>`;
    if(f.type==='textarea')return `<label class="full"${df}>${lab}<textarea name="${f.k}" maxlength="${f.max}">${esc(val)}</textarea></label>`;
    if(f.list)return `<label${df}>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${val===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${f.full?' class="full"':''}${df}>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.k==='qty'?' min="1" max="9999" step="1" required':''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  $('cdEdit').innerHTML=`<form class="card" id="cdF" data-id="${esc(c.id)}" style="margin-bottom:14px"><div class="pphg" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr));margin-bottom:12px">${CDIMG.map(([k,n,r])=>`<label class="pthumb"${r?' data-r="1"':''} style="display:grid;gap:6px;cursor:pointer"><div class="ph" style="aspect-ratio:${r?cdAR(c.kind||'raw',c.land):'1'};border:2px solid var(--line);border-radius:10px;background:var(--bg) center/cover no-repeat;${c[k]?`background-image:url('${blob(c[k])}');`:''}display:grid;place-items:center">${c[k]?'':'📷'}</div><span class="note" style="margin:0">${n}</span><input type="file" accept="image/*" data-cdimg="${k}" hidden></label><input type="hidden" name="${k}" value="${esc(c[k]||'')}">`).join('')}</div>
    <p class="note cdtip" style="margin:0 0 6px"></p>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${CDF.map(fld).join('')}</div>
    <p class="note" id="cdMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="cdX">取消</button>${c.id?'<button class="btn" type="button" id="cdDel">刪除</button>':''}</div></form>`;
  cdSync();$('cdF').scrollIntoView({block:'start',behavior:'smooth'})}
function startCards(){if(!$('cdList'))return;db.collection('cards').onSnapshot(s=>{CARDS={};s.docs.forEach(d=>CARDS[d.id]=d.data());renderCards()},err);
  $('cdNew').addEventListener('click',()=>cardForm());
  if(typeof cdBulkStart==='function')cdBulkStart();
  {let t;const again=()=>{cdLim=CDPG;renderCards()};$('cdQ')?.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(again,200)});for(const k of ['cdKd','cdMs'])$(k)?.addEventListener('change',again)}
  $('cdList').addEventListener('click',e=>{if(e.target.closest('[data-cdmore]')){const n=$('cdList').querySelectorAll('[data-cd]').length;cdLim+=CDPG;renderCards();$('cdList').querySelectorAll('[data-cd]')[n]?.focus({preventScroll:true});return}const b=e.target.closest('[data-cd]');if(b)cardForm(CARDS[b.dataset.cd])});
  $('cdEdit').addEventListener('change',async e=>{if(e.target.name==='kind'||e.target.name==='land'){cdSync();return}const k=e.target.dataset.cdimg;if(!k||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    const spec=CDIMG.find(x=>x[0]===k),kd=$('cdF').querySelector('[name="kind"]').value,ratio=spec[2]?cdR(kd,$('cdF').querySelector('[name="land"]').value):0,ttl=!spec[2]?spec[3]:kd==='pack'?spec[3].replace('卡片','卡包'):kd==='frame'?spec[3].replace('卡片','整個卡框'):spec[3];$('cdMsg').textContent='上傳中…';const G=FW.up($('cdF'),k);
    try{const b=await shrink(e.target.files[0],ratio?{ratio,max:1200,title:ttl}:{max:1600});const up=await A.upload(FW.fileOf(b,'card'));if(!G.ok())return;
      $('cdF').querySelector(`[name="${k}"]`).value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('cdMsg').textContent='已上傳，記得按存檔'}
    catch(x){if(!G.ok())return;console.warn(x);$('cdMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}finally{G.end()}e.target.value=''});
  $('cdEdit').addEventListener('click',async e=>{if(e.target.id==='cdX'){cdClose($('cdF').dataset.id);return}
    if(e.target.id==='cdDupNew'){const f=$('cdF');f.dataset.force='1';f.requestSubmit();return}
    if(e.target.id==='cdDupAdd'){const c=CARDS[e.target.dataset.to],n=+$('cdF').querySelector('[name="qty"]').value||1;if(!c)return;
      if(await save(db.doc('cards/'+c.id),{...c,qty:Math.min(9999,(+c.qty||1)+n)},'已加到現有那張卡的張數'))cdClose(c.id);return}
    if(e.target.id==='cdDel'){if(!twoStep(e.target,'確定刪除？'))return;try{const r=db.doc('cards/'+$('cdF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();cdClose('');toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('cdEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target);const d={id:e.target.dataset.id||newId('cd')};
    for(const f of CDF){if(f.type==='check')d[f.k]=F.has(f.k);else if(f.type==='number')d[f.k]=+F.get(f.k)||0;else d[f.k]=String(F.get(f.k)||'').trim()}
    for(const [k] of CDIMG)d[k]=String(F.get(k)||'');
    const pk=d.kind==='pack';
    if(!d.n){$('cdMsg').textContent=pk?'請填卡包名稱':'請填卡名';return}
    if(!Number.isSafeInteger(d.qty)||d.qty<1||d.qty>9999){$('cdMsg').textContent=(pk?'持有包數':'持有張數')+'須為 1 到 9999 的整數';return}
    if(d.kind!=='slab'){d.gco='';d.gr=''}
    if(pk||d.kind==='frame'){d.holo='none';d.clear=''}
    if(!cdLand(d.kind,d.land))d.land='';
    if(d.kind!=='frame')d.inc='';
    // 新增時比對重複（卡名＋卡號＋系列＋語言＋類型），已經有就問要不要改成張數相加（fw-cards-bulk.js）
    if(!e.target.dataset.id&&!e.target.dataset.force&&typeof cdFindDup==='function'){const hit=cdFindDup(d);if(hit){const df=cdDiffs([d,hit]);if(df.length){
      $('cdMsg').innerHTML=`⚠️ 已經有同名同號的卡：<b>${esc(cdLabel(hit))}</b>，但${df.map(([k,n])=>`${n}不同（原本「${esc(cdShow(hit,k))}」、這張「${esc(cdShow(d,k))}」）`).join('、')}，不能把張數加在一起。<button class="btn" type="button" id="cdDupNew">另外新增這一張</button>`;return}
      $('cdMsg').innerHTML=`⚠️ 已經有這張卡：<b>${esc(cdLabel(hit))}</b>（×${+hit.qty||1}）。<button class="btn" type="button" id="cdDupAdd" data-to="${esc(hit.id)}">改成張數 +${d.qty}</button> <button class="btn" type="button" id="cdDupNew">仍然新增一筆</button>`;return}}
    if(await save(db.doc('cards/'+d.id),d,'卡牌已存檔，約 3 分鐘後會更新到網站'))cdClose(d.id)})}
