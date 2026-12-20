/* 🃏 卡牌收藏（2026-12-19）：資料在 cards 集合，網站「博物館 → 卡牌收藏櫃」（#cards）
   build_admin_gh.py 把這段放進後台主程式（跟黑膠同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   照片：f 正面、b 背面（裁成卡片比例 63:88，貼齊卡片邊緣）、x 實拍照（鑑定盒或特典包裝，不裁）。
   pr 入手價格、shop 購入店家只留在後台，資料匯出不會放到網站（資料 repo 的 leak_check 也會擋）。 */
let CARDS={};
const CDF=[{k:'n',label:'卡名',max:80,ph:'例如：皮卡丘 ex'},{k:'set',label:'系列／彈數',max:80,ph:'例如：SV9 對戰搭檔'},{k:'no',label:'卡號',max:30,ph:'例如：132/100'},{k:'qty',label:'持有張數',type:'number',min:1,step:1},
  {k:'lang',label:'語言',list:[['日文','日文'],['中文','中文'],['英文','英文'],['韓文','韓文'],['其他','其他']]},{k:'rar',label:'稀有度',max:30,ph:'例如：SAR、AR、UR、PR'},
  {k:'kind',label:'類型',list:[['raw','一般'],['slab','鑑定卡'],['promo','特典卡']]},{k:'holo',label:'反光效果',list:[['none','沒有（普卡）'],['holo','閃卡'],['rev','反閃'],['full','全圖閃／特殊亮面']]},
  {k:'gco',label:'鑑定公司（鑑定卡才填）',max:20,ph:'例如：PSA、BGS、CGC'},{k:'gr',label:'鑑定分數（鑑定卡才填）',max:20,ph:'例如：10、9.5'},
  {k:'src',label:'特典來源（特典卡才填）',max:120,ph:'例如：電影入場特典、店舖活動'},{k:'who',label:'誰的收藏',list:[['l','珞珞'],['n','諾琳'],['b','兩個人的']]},{k:'got',label:'入手日期',type:'date'},
  {k:'shop',label:'🔒 購入店家（不會上網站）',max:80},{k:'pr',label:'🔒 入手價格（不會上網站）',max:30,ph:'例如：NT$1,280'},
  {k:'story',label:'收藏小故事',type:'textarea',full:1,max:800},{k:'order',label:'排序（數字小的在前）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
const CDIMG=[['f','正面',63/88,'裁切卡片正面（貼齊卡片邊緣）'],['b','背面（選填）',63/88,'裁切卡片背面'],['x','實拍照（選填，鑑定盒或包裝）',0,'']];
const CDK={raw:'一般',slab:'鑑定',promo:'特典'};
function renderCards(){const L=Object.values(CARDS).sort((a,b)=>(+a.order||0)-(+b.order||0)||String(a.n).localeCompare(String(b.n)));
  $('cdList').innerHTML=L.length?L.map(c=>`<button class="card petc" type="button" data-cd="${esc(c.id)}"><div class="ph" ${bg(c.f)} style="aspect-ratio:63/88">${c.f?'':'🃏'}</div><b>${esc(c.n||'未命名')}</b><span>${esc([c.rar,c.kind==='slab'?[c.gco,c.gr].filter(Boolean).join(' '):CDK[c.kind]].filter(Boolean).join('・'))}${(+c.qty||1)>1?'・×'+Math.min(9999,Math.trunc(+c.qty)) : ''}${c.pub===false?'・不公開':''}</span></button>`).join(''):'<p class="note">還沒有卡，按「＋ 新增卡牌」開始。</p>'}
function cardForm(c){c=c||{id:'',pub:true,kind:'raw',holo:'none',lang:'日文'};const fld=f=>{const val=f.k==='qty'?(Number.isSafeInteger(+c.qty)&&+c.qty>=1?Math.min(+c.qty,9999):1):(c[f.k]??'');const lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check')return `<label class="ck"><input type="checkbox" name="${f.k}"${val!==false?' checked':''}> ${esc(f.label)}</label>`;
    if(f.type==='textarea')return `<label class="full">${lab}<textarea name="${f.k}" maxlength="${f.max}">${esc(val)}</textarea></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${val===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${f.full?' class="full"':''}>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.k==='qty'?' min="1" max="9999" step="1" required':''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  $('cdEdit').innerHTML=`<form class="card" id="cdF" data-id="${esc(c.id)}" style="margin-bottom:14px"><div class="pphg" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr));margin-bottom:12px">${CDIMG.map(([k,n,r])=>`<label class="pthumb" style="display:grid;gap:6px;cursor:pointer"><div class="ph" ${bg(c[k])} style="aspect-ratio:${r?'63/88':'1'};border:2px solid var(--line);border-radius:10px;background:var(--bg) center/cover no-repeat;display:grid;place-items:center">${c[k]?'':'📷'}</div><span class="note" style="margin:0">${n}</span><input type="file" accept="image/*" data-cdimg="${k}" hidden></label><input type="hidden" name="${k}" value="${esc(c[k]||'')}">`).join('')}</div>
    <p class="note" style="margin:0 0 6px">正面、背面請從正上方拍，裁切時貼齊卡片邊緣（鑑定卡也是只框卡片本身，網站會自動畫出透明鑑定盒和標籤）。照片會照原樣顯示；沒有背面照時網站用伍輪自己的卡背。🔒 欄位只存在後台。</p>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${CDF.map(fld).join('')}</div>
    <p class="note" id="cdMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="cdX">取消</button>${c.id?'<button class="btn" type="button" id="cdDel">刪除</button>':''}</div></form>`;
  $('cdF').scrollIntoView({block:'start',behavior:'smooth'})}
function startCards(){if(!$('cdList'))return;db.collection('cards').onSnapshot(s=>{CARDS={};s.docs.forEach(d=>CARDS[d.id]=d.data());renderCards()},err);
  $('cdNew').addEventListener('click',()=>cardForm());
  $('cdList').addEventListener('click',e=>{const b=e.target.closest('[data-cd]');if(b)cardForm(CARDS[b.dataset.cd])});
  $('cdEdit').addEventListener('change',async e=>{const k=e.target.dataset.cdimg;if(!k||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    const spec=CDIMG.find(x=>x[0]===k);$('cdMsg').textContent='上傳中…';
    try{const b=await shrink(e.target.files[0],spec[2]?{ratio:spec[2],max:1200,title:spec[3]}:{max:1600});const up=await A.upload(FW.fileOf(b,'card'));
      $('cdF').querySelector(`[name="${k}"]`).value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('cdMsg').textContent='已上傳，記得按存檔'}
    catch(x){console.warn(x);$('cdMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}e.target.value=''});
  $('cdEdit').addEventListener('click',async e=>{if(e.target.id==='cdX'){$('cdEdit').innerHTML='';return}
    if(e.target.id==='cdDel'){if(!twoStep(e.target,'確定刪除？'))return;try{const r=db.doc('cards/'+$('cdF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('cdEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('cdEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target);const d={id:e.target.dataset.id||newId('cd')};
    for(const f of CDF){if(f.type==='check')d[f.k]=F.has(f.k);else if(f.type==='number')d[f.k]=+F.get(f.k)||0;else d[f.k]=String(F.get(f.k)||'').trim()}
    for(const [k] of CDIMG)d[k]=String(F.get(k)||'');
    if(!d.n){$('cdMsg').textContent='請填卡名';return}
    if(!Number.isSafeInteger(d.qty)||d.qty<1||d.qty>9999){$('cdMsg').textContent='持有張數須為 1 到 9999 的整數';return}
    if(d.kind!=='slab'){d.gco='';d.gr=''}
    if(await save(db.doc('cards/'+d.id),d,'卡牌已存檔，約 1～2 分鐘後會更新到網站'))$('cdEdit').innerHTML=''})}
