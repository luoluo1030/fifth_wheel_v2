/* 🚃 移動商店（2026-12-31）：資料在 store 集合，網站「粉絲互動 → 移動商店」（#store）三節商店車廂
   build_admin_gh.py 把這段放進後台主程式（跟藏寶庫同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   一筆＝一件商品：k 車廂（goods 自製周邊／used 二手收藏／dl 數位商品）n 名稱 amt 售價 st（on 販售中／pre 預購中／sold 已售出）url 賣場連結 mk 賣場名稱
   size mat 自製周邊用、cond flaw 二手用、fmt use 數位用；x 介紹 ph 照片（最多 6 張，第一張放車窗）order pub；🔒 priv 私人筆記不會上網站。
   網站不收款，也看不到外部賣場的庫存，賣掉了要在這裡改成「已售出」。 */
let STORE={};
const MTPH=6,MTK=[['goods','自製周邊'],['used','二手收藏'],['dl','數位商品']],MTKN=Object.fromEntries(MTK),MTS=[['on','販售中'],['pre','預購中'],['sold','已售出']];
const MTF=[{k:'k',label:'放哪一節車廂',list:MTK},{k:'n',label:'商品名稱',max:60},
  {k:'amt',label:'售價（新台幣；0＝顯示「售價看賣場」）',type:'number'},{k:'st',label:'狀態（賣掉了記得改）',list:MTS},
  {k:'mk',label:'賣場名稱（按鈕上會寫）',max:20,ph:'例如：7-11 賣貨便',dl:['7-11 賣貨便','蝦皮賣場','Portaly','BOOTH']},
  {k:'url',label:'賣場商品連結（https 開頭；空著＝還沒開賣）',max:500,full:1},
  {k:'size',label:'尺寸',max:60,ph:'例如：12 × 8 cm',on:'goods'},{k:'mat',label:'材質',max:60,on:'goods'},
  {k:'cond',label:'成色',max:60,ph:'例如：九成新',on:'used'},{k:'flaw',label:'瑕疵（有就老實寫）',max:200,ph:'例如：右下角有刮痕，看照片 2',on:'used'},
  {k:'fmt',label:'檔案格式和大小',max:60,ph:'例如：PNG，24 MB',on:'dl'},{k:'use',label:'使用範圍',max:100,ph:'例如：限個人使用，不能轉賣',on:'dl'},
  {k:'x',label:'介紹',type:'textarea',full:1,max:800},
  {k:'priv',label:'🔒 私人筆記（不會上網站，例如成本、買家溝通）',type:'textarea',full:1,max:1000},
  {k:'order',label:'排序（數字小的在前）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
const mtPh=a=>(Array.isArray(a)?a:[]).filter(x=>typeof x==='string'&&x).slice(0,MTPH);
const mtSort=(a,b)=>(+a.order||0)-(+b.order||0)||String(a.n).localeCompare(String(b.n));
const mtPrice=x=>+x.amt>0?'NT$ '+(+x.amt).toLocaleString('en-US'):'售價看賣場';
function renderStore(){const A=Object.values(STORE).sort(mtSort);
  const row=x=>{const st=(MTS.find(([k])=>k===x.st)||MTS[0])[1];return `<div class="card" style="display:flex;gap:10px;align-items:center;margin:0 0 6px;flex-wrap:wrap"><button type="button" data-mt="${esc(x.id)}" style="flex:1;min-width:200px;display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:center;text-align:left;cursor:pointer;border:0;background:none;color:inherit;font:inherit;padding:0">
    <span class="ph" ${bg(mtPh(x.ph)[0])} style="width:52px;height:52px;border-radius:8px"></span>
    <span><b>${esc(x.n||'未命名')}</b><br><small class="note" style="margin:0">${esc([mtPrice(x),st,x.url?x.mk:'還沒放賣場連結',x.pub===false?'不公開':''].filter(Boolean).join('・'))}</small></span></button>
    <button class="btn" type="button" data-mtsold="${esc(x.id)}">${x.st==='sold'?'改回販售中':'標成已售出'}</button></div>`};
  $('mtList').innerHTML=A.length?MTK.map(([k,n])=>{const L=A.filter(x=>(x.k||'goods')===k);return L.length?`<h3 style="margin:16px 0 8px">${n} <small class="note">${L.length} 件</small></h3>${L.map(row).join('')}`:''}).join('')
    :'<p class="note">車廂還是空的，按「＋ 新增商品」上架第一件。沒有公開商品的時候，網站選單不會出現移動商店。</p>'}
function mtShow(){const f=$('mtF'),k=f.elements.k.value;f.querySelectorAll('[data-mton]').forEach(l=>{l.hidden=l.dataset.mton!==k;l.style.display=l.hidden?'none':''})}
function mtForm(x){x=x||{id:'',pub:true,k:'goods',st:'on'};const ph=mtPh(x.ph);
  const fld=f=>{const val=x[f.k]??'',lab=`<span>${esc(f.label)}</span>`,a=`${f.on?` data-mton="${f.on}"`:''}${f.full?' style="grid-column:1/-1"':''}`;
    if(f.type==='check')return `<label class="ck" style="display:flex;align-items:center;gap:8px"><input type="checkbox" style="width:22px;height:22px;flex:none;margin:0" name="${f.k}"${val!==false?' checked':''}> ${esc(f.label)}</label>`;
    if(f.type==='textarea')return `<label${a}>${lab}<textarea name="${f.k}" maxlength="${f.max}">${esc(val)}</textarea></label>`;
    if(f.list)return `<label${a}>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${a}>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.k==='amt'?' min="0" max="9999999" step="1"':''}${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''}${f.dl?` list="mtdl-${f.k}"`:''} value="${esc(val)}">${f.dl?`<datalist id="mtdl-${f.k}">${f.dl.map(o=>`<option value="${esc(o)}">`).join('')}</datalist>`:''}</label>`};
  const small='style="padding:0 8px;min-height:0;font-size:12px"',cell='aspect-ratio:1;width:100%;border-radius:8px;';
  $('mtEdit').innerHTML=`<form class="card" id="mtF" data-id="${esc(x.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${x.id?'編輯':'新增'}商品</h3>
    <div><b>照片</b> <span class="note" style="margin:0">最多 ${MTPH} 張、不裁切，可以一次選好幾張。第一張會放在車窗裡；去背的照片會直接站在層板上，一般照片會裝進相框。二手商品記得拍瑕疵。</span>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,104px));gap:8px;margin:8px 0 12px">${ph.map((a,i)=>`<div style="display:grid;gap:4px;justify-items:center"><div class="ph" style="${cell}border:2px solid var(--line);background:var(--bg) center/contain no-repeat;background-image:url('${blob(a)}')"></div>${i?`<button type="button" class="btn" data-mtfirst="${i}" ${small}>放第一張</button>`:'<span class="note" style="margin:0">車窗這張</span>'}<button type="button" class="btn" data-mtphdel="${i}" aria-label="移除第 ${i+1} 張照片" ${small}>移除</button></div>`).join('')}${ph.length<MTPH?`<label style="cursor:pointer"><div class="ph" style="${cell}border:2px dashed var(--line);background:var(--bg);display:grid;place-items:center;font-size:24px">＋</div><input type="file" accept="image/*" multiple data-mtimg aria-label="新增照片" hidden></label>`:''}</div></div>
    <input type="hidden" name="ph" value="${esc(ph.join(','))}">
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${MTF.map(fld).join('')}</div>
    <p class="note" id="mtMsg" role="status"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="mtX">取消</button>${x.id?'<button class="btn" type="button" id="mtDel">刪除</button>':''}</div></form>`;
  mtShow()}
function startStore(){if(!$('mtList'))return;db.collection('store').onSnapshot(s=>{STORE={};s.docs.forEach(d=>STORE[d.id]=d.data());renderStore()},err);
  const top=()=>$('mtF').scrollIntoView({block:'start',behavior:'smooth'}),msg=t=>{$('mtMsg').textContent=t};
  const cur=()=>{const f=$('mtF'),F=new FormData(f),o={id:f.dataset.id,ph:mtPh(String(F.get('ph')||'').split(','))};for(const x of MTF)o[x.k]=x.type==='check'?F.has(x.k):String(F.get(x.k)||'');return o};  // 換照片時重畫表單，先保住已填的欄位
  const redo=o=>{const old=$('mtF');mtForm(o);FW.gh.sameForm(old,$('mtF'))}; // 重畫後還是同一次編輯
  $('mtNew').addEventListener('click',()=>{mtForm();top()});
  $('mtList').addEventListener('click',async e=>{const b=e.target.closest('[data-mt]');if(b){mtForm(STORE[b.dataset.mt]);top();return}
    const s=e.target.closest('[data-mtsold]');if(!s)return;const x=STORE[s.dataset.mtsold];if(!x)return;
    if($('mtF')?.dataset.id===x.id){toast('這件正在編輯，請在表單裡改狀態');return}
    const sold=x.st!=='sold';s.disabled=true;await save(db.doc('store/'+x.id),{...x,st:sold?'sold':'on'},sold?'已標成已售出，約 3 分鐘後網站會更新':'已改回販售中，約 3 分鐘後網站會更新');s.disabled=false});
  $('mtEdit').addEventListener('change',async e=>{if(e.target.name==='k')mtShow();if(!e.target.matches('[data-mtimg]'))return;const fs=[...(e.target.files||[])];if(!fs.length)return;
    const form=$('mtF');if(form._up){msg('上一個還在上傳，等它完成再選');e.target.value='';return}
    const G=FW.up(form,'ph');
    try{const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
      const room=MTPH-cur().ph.length,L=fs.slice(0,room);let n=0;
      for(const f of L){msg(`照片上傳中…（${n+1}／${L.length}）`);const b=await shrink(f,{max:1600});const up=await A.upload(FW.fileOf(b,'store'));if(!G.ok())return;const o=cur();o.ph.push(up.id);redo(o);n++}
      msg(`${n} 張照片已上傳，記得按存檔${fs.length>room?`（最多 ${MTPH} 張，後面 ${fs.length-room} 張沒有放）`:''}`)}
    catch(x){if(!G.ok())return;console.warn(x);msg('上傳失敗：'+(x&&x.message||''))}finally{G.end();e.target.value=''}});
  $('mtEdit').addEventListener('click',async e=>{if(e.target.id==='mtX'){$('mtEdit').innerHTML='';return}
    const p=e.target.closest('[data-mtphdel],[data-mtfirst]');if(p){if($('mtF')._up){msg('還在上傳，等它完成再改');return}const o=cur(),del=p.hasAttribute('data-mtphdel'),i=+(del?p.dataset.mtphdel:p.dataset.mtfirst),[a]=o.ph.splice(i,1);if(!del)o.ph.unshift(a);redo(o);msg('已更新，記得按存檔');return}
    if(e.target.id==='mtDel'){if(!twoStep(e.target,'確定刪除這件商品？'))return;
      try{const r=db.doc('store/'+$('mtF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('mtEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('mtEdit').addEventListener('submit',async e=>{e.preventDefault();if($('mtF')._up){msg('照片還在上傳，等它完成再存檔');return}
    const o=cur(),d={id:o.id||newId('mt'),ph:o.ph};for(const f of MTF){const v=o[f.k];d[f.k]=f.type==='number'?+v||0:f.type==='check'?v:v.trim()}
    for(const f of MTF)if(f.on&&f.on!==d.k)d[f.k]=''; // 換車廂後，別種商品的欄位不留
    if(!d.n)return msg('請填商品名稱');
    if(!Number.isInteger(d.amt)||d.amt<0)return msg('售價請填整數');
    if(d.url&&!/^https:\/\/[^\s]+$/.test(d.url))return msg('賣場連結請用 https:// 開頭');
    if(await save(db.doc('store/'+d.id),d,'商品已存檔，約 3 分鐘後會更新到網站'))$('mtEdit').innerHTML=''})}
