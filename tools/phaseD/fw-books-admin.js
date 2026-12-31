/* 📚 萬象藏書閣（2026-12-19）：資料在 books 集合，網站「博物館 → 萬象藏書閣」（#books），博物館遊戲 2F 藏書閣也會讀
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   st：reading 在讀／done 讀完／want 想讀。封面 img 照原圖比例，不裁切。
   priv 私人筆記只留在後台，資料匯出不會放到網站（資料 repo 的 leak_check 也會擋）。 */
let BOOKS={};
const BKS=[['reading','📖 在讀'],['done','✅ 讀完'],['want','🔖 想讀']];
const BKSN=Object.fromEntries(BKS);
const BKF=[{k:'n',label:'書名',max:120,ph:'例如：原子習慣'},{k:'au',label:'作者',max:80,ph:'多位作者用「、」隔開'},
  {k:'press',label:'出版社',max:60},{k:'isbn',label:'ISBN（選填）',max:20},
  {k:'st',label:'狀態',list:BKS},{k:'who',label:'誰讀的',list:[['','不填'],['l','珞珞'],['n','諾琳'],['b','兩人一起']]},
  {k:'sd',label:'開始讀',type:'date'},{k:'ed',label:'讀完',type:'date'},
  {k:'rate',label:'評分',list:[['','不評分'],...[5,4.5,4,3.5,3,2.5,2,1.5,1,.5].map(r=>[String(r),'★'.repeat(Math.floor(r))+(r%1?'½':'')+` ${r}`])]},
  {k:'tags',label:'標籤（用「、」或空格隔開）',max:120,ph:'例如：小說、推理'},
  {k:'one',label:'一句心得（書架上會先看到）',max:120,full:1,ph:'例如：一個晚上看完，結尾起雞皮疙瘩。'},
  {k:'fav',label:'最喜歡的段落在哪裡（選填，會印在藏書章旁邊）',max:60,ph:'例如：第 7 章、第 183 頁'},
  {k:'quote',label:'金句摘錄',type:'textarea',full:1,max:600,ph:'書裡最喜歡的一句話'},
  {k:'note',label:'心得',type:'textarea',full:1,max:2000,ph:'讀完的感想、推薦給誰…'},
  {k:'link',label:'書籍介紹連結（https 開頭，選填）',max:300,full:1,ph:'例如博客來、讀墨的書籍頁'},
  {k:'priv',label:'🔒 私人筆記（不會上網站）',type:'textarea',full:1,max:2000},
  {k:'order',label:'排序（數字小的在前，0 就照日期）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
const bkSort=(a,b)=>(+a.order||0)-(+b.order||0)||String(b.ed||b.sd||'').localeCompare(String(a.ed||a.sd||''))||String(a.n).localeCompare(String(b.n));
const bkBg=id=>`background-size:contain${id?`;background-image:url('${blob(id)}')`:''}`;
function renderBooks(){const A=Object.values(BOOKS);
  const tile=b=>`<button class="card petc" type="button" data-bk="${esc(b.id)}"><div class="ph" style="aspect-ratio:2/3;${bkBg(b.img)}">${b.img?'':'📕'}</div><b>${esc(b.n||'未命名')}</b><span>${esc([b.au,b.rate?'★'+b.rate:'',b.ed||''].filter(Boolean).join('・'))}${b.pub===false?'・不公開':''}</span></button>`;
  $('bkList').innerHTML=BKS.map(([s,n])=>{const L=A.filter(b=>(BKSN[b.st]?b.st:'done')===s).sort(bkSort);
    return `<h3 style="margin:16px 0 8px">${n} <small class="note">${L.length} 本</small></h3><div class="pphg">${L.map(tile).join('')||'<p class="note">還沒有書。</p>'}</div>`}).join('')}
function bookForm(b){b=b||{id:'',pub:true,st:'reading'};
  const fld=f=>{let val=b[f.k]??'';if(f.k==='tags'&&Array.isArray(val))val=val.join('、');if(f.k==='rate')val=val?String(val):'';const lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check')return `<label class="ck"><input type="checkbox" name="${f.k}"${val!==false?' checked':''}> ${esc(f.label)}</label>`;
    if(f.type==='textarea')return `<label class="full">${lab}<textarea name="${f.k}" maxlength="${f.max}"${f.ph?` placeholder="${esc(f.ph)}"`:''}>${esc(val)}</textarea></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${f.full?' class="full"':''}>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  $('bkEdit').innerHTML=`<form class="card" id="bkF" data-id="${esc(b.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${b.id?'編輯':'新增'}書籍</h3>
    <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:120px"><div class="ph" style="aspect-ratio:2/3;border:2px solid var(--line);border-radius:8px;display:grid;place-items:center;background:var(--bg) center/contain no-repeat;${bkBg(b.img)}">${b.img?'':'📕'}</div><span class="note" style="margin:0">封面（照原圖比例）</span><input type="file" accept="image/*" data-bkimg hidden></label><input type="hidden" name="img" value="${esc(b.img||'')}">
    <p class="note" style="margin:0;flex:1;min-width:200px">封面可以拍實體書，或存書店網站的封面圖再上傳，會照原圖比例完整顯示，不會裁切；照片邊緣有桌面的話請先裁掉。沒有封面時，網站會用書名畫一本布面書。「讀完」要填讀完日期，網站才會排在最前面。🔒 欄位只存在後台。</p></div>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${BKF.map(fld).join('')}</div>
    <p class="note" id="bkMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="bkX">取消</button>${b.id?'<button class="btn" type="button" id="bkDel">刪除</button>':''}</div></form>`;
  $('bkF').scrollIntoView({block:'start',behavior:'smooth'})}
function startBooks(){if(!$('bkList'))return;db.collection('books').onSnapshot(s=>{BOOKS={};s.docs.forEach(d=>BOOKS[d.id]=d.data());renderBooks()},err);
  $('bkNew').addEventListener('click',()=>bookForm());
  $('bkList').addEventListener('click',e=>{const b=e.target.closest('[data-bk]');if(b)bookForm(BOOKS[b.dataset.bk])});
  $('bkEdit').addEventListener('change',async e=>{
    if(e.target.name==='st'&&e.target.value==='done'){const ed=$('bkF').querySelector('[name="ed"]');if(!ed.value)ed.value=new Date(Date.now()+8*36e5).toISOString().slice(0,10)}
    if(!e.target.matches('[data-bkimg]')||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    $('bkMsg').textContent='上傳中…';
    const G=FW.up($('bkF'),'img');try{const b=await shrink(e.target.files[0],{max:1200});const up=await A.upload(FW.fileOf(b,'book'));if(!G.ok())return;
      $('bkF').querySelector('[name="img"]').value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('bkMsg').textContent='已上傳，記得按存檔'}
    catch(x){if(!G.ok())return;console.warn(x);$('bkMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}finally{G.end()}e.target.value=''});
  $('bkEdit').addEventListener('click',async e=>{if(e.target.id==='bkX'){$('bkEdit').innerHTML='';return}
    if(e.target.id==='bkDel'){if(!twoStep(e.target,'確定刪除這本書？'))return;
      try{const r=db.doc('books/'+$('bkF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('bkEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('bkEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target);const d={id:e.target.dataset.id||newId('bk')};
    for(const f of BKF){if(f.type==='check')d[f.k]=F.has(f.k);else if(f.type==='number')d[f.k]=+F.get(f.k)||0;else d[f.k]=String(F.get(f.k)||'').trim()}
    d.img=String(F.get('img')||'');d.rate=+d.rate||0;d.tags=d.tags.split(/[、，,#\s]+/).map(t=>t.trim()).filter(Boolean).slice(0,8);
    if(!d.n){$('bkMsg').textContent='請填書名';return}
    if(d.link&&!/^https:\/\//.test(d.link)){$('bkMsg').textContent='連結請用 https:// 開頭';return}
    if(d.sd&&d.ed&&d.ed<d.sd){$('bkMsg').textContent='讀完日期比開始日期還早，請再檢查一下';return}
    if(await save(db.doc('books/'+d.id),d,'書已存檔，約 3 分鐘後會更新到網站'))$('bkEdit').innerHTML=''})}
