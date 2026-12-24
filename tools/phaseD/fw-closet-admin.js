/* 👗 穿搭大衣櫃（2026-12-19）：資料在 outfits 集合，網站「博物館 → 穿搭大衣櫃」（#closet），博物館遊戲生活館的衣櫃也讀同一份
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   一天一套，欄位照 ChatGPT「每日穿搭 STYLE JOURNAL」PDF：
     d 日期、no LOOK 編號、t 主題、sub 副標、occ 場合、note 引言、hair 妝髮搭配、disc AI 聲明
     img 主圖（2:3）、ref 對照原圖、abc 美感練習示意圖（照片欄位放 assets id）
     colors [{n 色名, h #色碼, x 說明}]、tips [{t, x, cr:{x,y,w,h} 從主圖裁的位置（0～1）}]
     items [{c 分類, cl 類別名, b 品牌, n 品名, v 顏色及尺寸, u 網址}]
     st/stx 對照標題與說明、rt/rd/rc 原圖標題/說明/配色、lt/ld/lc 今日標題/說明/配色
     sq/sqd 美感練習題目與說明、sopt [{k,n}] 選項、sans 我的答案、sax 答案說明
     bd 身形（身高／體重／肩胸腰臀）、fits [{k,x}] 試穿筆記：使用者 2026-12-19 說可以公開
   價格、合計、運費優惠不收（使用者決定 2026-12-19）。
   「📄 匯入 PDF」用 fw-ofpdf.js 讀 PDF；「🤖 貼上 ChatGPT 的回覆」把純文字拆成單品。 */
let OUTFITS={};
const OFC=[['top','👚 上衣'],['outer','🧥 外套'],['bottom','👖 下身'],['dress','👗 洋裝／連身'],['shoes','👟 鞋子'],['bag','👜 包包'],['acc','💍 配件'],['other','✨ 其他']];
const OFOCC=['','日常','直播','外出','約會','上班','活動','居家','旅行','其他'];
const OFKW=[['outer',/外套|大衣|夾克|風衣|羽絨|開襟|斗篷|coat|jacket|blazer|cardigan/i],['dress',/洋裝|連身|吊帶裙|dress|jumpsuit/i],
  ['shoes',/鞋|靴|拖鞋|樂福|shoes?|boots?|sneakers?|loafers?|heels?/i],['bag',/包|袋|bag|tote/i],
  ['acc',/耳環|耳夾|項鍊|戒指|手環|手鍊|帽|圍巾|髮|眼鏡|墨鏡|手錶|襪|腰帶|皮帶|飾|胸針|領巾|scarf|hat|cap|necklace|earrings?|ring|belt|socks?|watch|glasses/i],
  ['bottom',/下身|下著|褲|裙|bottoms?|pants|jeans|skirt|shorts|trousers/i],['top',/上衣|上身|內搭|T恤|襯衫|毛衣|針織|背心|帽T|衛衣|polo|tee|t-shirt|shirt|blouse|sweater|hoodie|top/i]];
const ofGuess=s=>{for(const [c,re] of OFKW)if(re.test(s))return c;return 'other'};
const ofToday=()=>new Date(Date.now()+8*36e5).toISOString().slice(0,10);
// 把 ChatGPT 的回覆拆成 {t,occ,items}：有網址的行一定算單品；「分類：品名」這種行也算
function ofParse(txt){const out={items:[]};
  for(let line of String(txt||'').split(/\r?\n/)){line=line.trim();if(!line)continue;
    let u='';const md=line.match(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/);
    if(md){u=md[2];line=line.replace(md[0],/^(連結|網址|購買|購買連結|商品連結|這裡|點我|link|here|buy|shop)$/i.test(md[1].trim())?'':md[1])}else{const m=line.match(/https?:\/\/[^\s)）」』>]+/);if(m){u=m[0];line=line.replace(m[0],' ')}}
    u=u.replace(/[.,，。;；!！?？]+$/,'');
    line=line.replace(/^\s*(?:[-*•·・▪︎◦‧>]+|\d+[.)、．]|[（(]\d+[)）])\s*/,'').replace(/\*\*|__|`/g,'').replace(/[（(]\s*[)）]/g,'').replace(/\s*[-–—|｜:：]\s*$/,'').replace(/\s{2,}/g,' ').trim();
    const kv=line.match(/^([^:：]{1,8})[:：]\s*(.*)$/);
    if(kv&&/主題|標題|風格/.test(kv[1])&&!u){out.t=kv[2].slice(0,60);continue}
    if(kv&&/場合/.test(kv[1])&&!u){out.occ=kv[2].slice(0,20);continue}
    let c='',n=line;
    if(kv){const k=ofGuess(kv[1]);if(k!=='other'||/其他|配件|單品/.test(kv[1])){c=k==='other'&&/配件/.test(kv[1])?'acc':k;n=kv[2]}}
    n=n.replace(/^[:：\s]+|[:：\s]+$/g,'').slice(0,80);
    if(!n||(!u&&!c))continue;
    out.items.push({c:c||ofGuess(n),n,u})}
  return out}
// 可增減的列：每種清單的欄位 [鍵, 標籤, 最長, 寬度權重]；'select' 是分類下拉，'color' 是色票，'hidden' 原樣保留
const OFROWS={
  colors:{add:'＋ 加一個顏色',f:[['h','color','',.35],['n','色名',12,.8],['x','說明',60,2.2]]},
  tips:{add:'＋ 加一個細節',f:[['t','標題',30,1],['x','說明',120,2.4],['cr','hidden']]},
  items:{add:'＋ 加一件',f:[['c','select','',1],['cl','類別（例如：吊飾）',10,.8],['b','品牌（選填）',60,1.2],['n','品名',80,1.6],['v','顏色／尺寸（選填）',80,1.3],['u','https://… 網址（選填）',600,1.8]]},
  sopt:{add:'＋ 加一個選項',f:[['k','代號',2,.3],['n','選項',20,1.5]]},
  fits:{add:'＋ 加一則',f:[['k','項目',10,.6],['x','筆記',200,3]]}};
const ofRow=(kind,i={})=>`<div class="ofrow" style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">${OFROWS[kind].f.map(([k,lab,max,w])=>{
    if(lab==='hidden')return `<input type="hidden" data-k="${k}" value="${esc(i[k]?JSON.stringify(i[k]):'')}">`;
    if(lab==='select')return `<select data-k="${k}" aria-label="分類" style="flex:${w} 1 110px">${OFC.map(([v,n])=>`<option value="${v}"${(i[k]||'top')===v?' selected':''}>${n}</option>`).join('')}</select>`;
    if(lab==='color')return `<input type="color" data-k="${k}" value="${esc(/^#[0-9a-f]{6}$/i.test(i[k]||'')?i[k]:'#cccccc')}" aria-label="顏色" style="flex:0 0 46px;min-height:38px;padding:2px">`;
    return `<input data-k="${k}" maxlength="${max}" placeholder="${esc(lab)}" aria-label="${esc(lab)}" value="${esc(i[k]||'')}" style="flex:${w} 1 ${Math.round(w*90)}px;min-width:0">`}).join('')}
  <button class="btn" type="button" data-ofrm aria-label="刪掉這列" style="flex:none">✕</button></div>`;
const ofRows=(kind,L)=>`<div data-rows="${kind}" style="display:grid;gap:6px">${(L||[]).map(i=>ofRow(kind,i)).join('')}</div><p style="margin:6px 0 0"><button class="btn" type="button" data-ofadd="${kind}">${OFROWS[kind].add}</button></p>`;
const OFIMG=[['img','主圖（2:3）',2/3],['ref','對照原圖（選填）',2/3],['abc','美感練習示意圖（選填）',0]];
function renderOutfits(){const L=Object.values(OUTFITS).sort((a,b)=>String(b.d).localeCompare(String(a.d)));
  $('ofList').innerHTML=L.length?L.map(o=>`<button class="card petc" type="button" data-of="${esc(o.id)}"><div class="ph" ${bg(o.img)} style="aspect-ratio:2/3">${o.img?'':'👗'}</div><b>${esc(o.d||'沒有日期')}${o.no?` · LOOK ${esc(o.no)}`:''}</b><span>${esc(o.t||'')}${(o.items||[]).length?`・${o.items.length} 件`:''}${o.pub===false?'・不公開':''}</span></button>`).join(''):'<p class="note">還沒有穿搭，按「＋ 新增今天的穿搭」開始。</p>'}
const ofIn=(k,lab,o,max,ph,full,type)=>`<label${full?' style="grid-column:1/-1"':''}><span>${lab}</span>${type==='ta'?`<textarea name="${k}" maxlength="${max}" rows="3">${esc(o[k]||'')}</textarea>`:`<input name="${k}" ${type?`type="${type}"`:''} maxlength="${max||''}" ${ph?`placeholder="${esc(ph)}"`:''} value="${esc(o[k]||'')}">`}</label>`;
const ofSec=(title,body,open)=>`<details class="card" style="margin:10px 0 0;padding:10px 12px"${open?' open':''}><summary style="cursor:pointer;font-weight:800">${title}</summary><div style="margin-top:10px;display:grid;gap:10px">${body}</div></details>`;
const OFG='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px';
function outfitForm(o){o=o||{id:'',pub:true,d:ofToday(),items:[]};
  $('ofEdit').innerHTML=`<form class="card" id="ofF" data-id="${esc(o.id)}" style="margin-bottom:14px">
    <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:6px"><label class="btn p" style="cursor:pointer">📄 匯入 ChatGPT 的 PDF<input type="file" accept="application/pdf,.pdf" id="ofPdf" hidden></label>
      <span class="note" style="margin:0">選「每日穿搭」PDF，會自動填好下面的欄位，主圖、對照圖、示意圖也會一起上傳。價格和身形數字不會匯入。</span></div>
    <details style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:700">🤖 或是貼上 ChatGPT 的文字回覆，自動拆成單品</summary>
      <textarea id="ofPaste" rows="5" style="width:100%;margin-top:8px" placeholder="例如：&#10;上衣：米白粗針織毛衣 https://…&#10;下身：深灰直筒寬褲 https://…&#10;鞋子：白色厚底球鞋"></textarea>
      <p class="note" style="margin:4px 0 6px">每行一件。有網址的行會變成單品；「上衣：」「鞋子：」這類開頭會自動分類，「主題：」「場合：」會填到上面欄位。</p>
      <button class="btn" type="button" id="ofParse">拆成單品</button></details>
    <div class="pphg" style="grid-template-columns:repeat(auto-fill,minmax(130px,1fr));margin-bottom:12px">${OFIMG.map(([k,n,r])=>`<label class="pthumb" style="display:grid;gap:6px;cursor:pointer"><div class="ph" data-ofph="${k}" ${bg(o[k])} style="aspect-ratio:${r?'2/3':'4/1'};border:2px solid var(--line);border-radius:10px;background:var(--bg) center/${r?'cover':'contain'} no-repeat;display:grid;place-items:center">${o[k]?'':'📷'}</div><span class="note" style="margin:0">${n}</span><input type="file" accept="image/*" data-ofimg="${k}" hidden></label><input type="hidden" name="${k}" value="${esc(o[k]||'')}">`).join('')}</div>
    <div style="${OFG}">
      <label><span>日期</span><input name="d" type="date" required value="${esc(o.d||'')}"></label>${ofIn('no','LOOK 編號',o,6,'例如：08')}
      ${ofIn('t','主題',o,60,'例如：手作市集的丁香紫')}${ofIn('sub','副標（選填）',o,60,'例如：週六午後 / 逛編織小攤')}
      <label><span>場合（選填）</span><select name="occ">${OFOCC.map(x=>`<option value="${x}"${(o.occ||'')===x?' selected':''}>${x||'（不填）'}</option>`).join('')}${o.occ&&!OFOCC.includes(o.occ)?`<option value="${esc(o.occ)}" selected>${esc(o.occ)}</option>`:''}</select></label>
      <label class="ck" style="align-self:end"><input type="checkbox" name="pub"${o.pub!==false?' checked':''}> 公開到網站</label>
      ${ofIn('note','引言（選填）',o,600,'',1,'ta')}</div>
    ${ofSec('🎨 配色練習＋💄 妝髮搭配',ofRows('colors',o.colors)+`<div style="${OFG}">${ofIn('hair','妝髮搭配（選填）',o,300,'',1,'ta')}</div>`,1)}
    ${ofSec('🔍 細節重點（從主圖裁切）',`<p class="note" style="margin:0">匯入 PDF 時會記下每張細節圖在主圖上的位置，網站自動從主圖裁出來。</p>`+ofRows('tips',o.tips))}
    ${ofSec('🛍 單品',ofRows('items',(o.items||[]).length?o.items:[{}])+`<p class="note" style="margin:0">網址只接受 https://；價格不放。</p>`,1)}
    ${ofSec('🪞 兩套造型對照',`<div style="${OFG}">${ofIn('st','對照標題',o,60,'例如：讓一點紫色，從包邊走到腳邊',1)}${ofIn('stx','對照說明',o,200,'',1,'ta')}
      ${ofIn('rt','原圖標題',o,40,'例如：01 書店的百褶短裙')}${ofIn('lt','今日標題',o,40,'例如：08 手作市集的連身褲')}${ofIn('rd','原圖說明',o,200,'','','ta')}${ofIn('ld','今日說明',o,200,'','','ta')}</div>
      <input type="hidden" name="rc" value="${esc((o.rc||[]).join(','))}"><input type="hidden" name="lc" value="${esc((o.lc||[]).join(','))}">`)}
    ${ofSec('✏️ 美感練習',`<div style="${OFG}">${ofIn('sq','題目',o,40,'例如：褲腳要摺多高？')}${ofIn('sans','我選',o,2,'例如：B')}${ofIn('sqd','題目說明',o,200,'',1,'ta')}</div>${ofRows('sopt',o.sopt)}<div style="${OFG}">${ofIn('sax','答案說明',o,300,'',1,'ta')}</div>`)}
    ${ofSec('📏 珞珞的試穿筆記',`<div style="${OFG}">${ofIn('bd','身形（選填）',o,80,'例如：168 cm / 58 kg 肩 40 胸 85 腰 75 臀 92 cm',1)}</div>`+ofRows('fits',o.fits))}
    <div style="${OFG};margin-top:10px">${ofIn('disc','AI 聲明（選填）',o,200,'例如：全身圖為 AI 合成示意',1)}</div>
    <p class="note" id="ofMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="ofX">取消</button>${o.id?'<button class="btn" type="button" id="ofDel">刪除</button>':''}</div></form>`;
  $('ofF').scrollIntoView({block:'start',behavior:'smooth'})}
const ofSetImg=(k,id)=>{const F=$('ofF');F.querySelector(`[name="${k}"]`).value=id;const ph=F.querySelector(`[data-ofph="${k}"]`);ph.style.backgroundImage=`url('${blob(id)}')`;ph.textContent=''};
const ofSetRows=(kind,L)=>{const box=$('ofF').querySelector(`[data-rows="${kind}"]`);box.innerHTML=(L||[]).map(i=>ofRow(kind,i)).join('')};
async function ofImportPdf(file){const msg=$('ofMsg'),F0=$('ofF');msg.textContent='讀取 PDF 中…';let r;
  try{if(!window.ofPdfImport)throw new Error('匯入程式沒有載入');r=await ofPdfImport(file)}catch(x){console.warn(x);msg.textContent='讀不了這份 PDF：'+(x&&x.message||'');return}
  if($('ofF')!==F0)return; // 讀檔時已經換到別套
  const o=r.o,F=$('ofF'),set=(k,v)=>{const el=F.querySelector(`[name="${k}"]`);if(el&&v!=null&&v!=='')el.value=v};
  if(o.d){const dup=Object.values(OUTFITS).find(x=>x.d===o.d&&x.id!==F.dataset.id);if(dup&&!F.dataset.id){outfitForm(dup);return ofImportPdf(file)}}
  for(const k of ['d','no','t','sub','note','hair','disc','bd','st','stx','rt','rd','lt','ld','sq','sqd','sans','sax'])set(k,o[k]);
  set('rc',(o.rc||[]).join(','));set('lc',(o.lc||[]).join(','));
  for(const [k,L] of [['colors',o.colors],['tips',o.tips],['sopt',o.sopt],['fits',o.fits]])if(L&&L.length)ofSetRows(k,L);
  if(o.items&&o.items.length)ofSetRows('items',o.items.map(i=>({...i,c:ofGuess(i.cl+' '+i.n)})));
  F.querySelectorAll('details').forEach(d=>d.open=true);
  const A=Object.keys(r.blobs).length?await getAssets():null;let up=0;
  if(A){for(const [k,b] of Object.entries(r.blobs)){if(!b)continue;msg.textContent=`上傳圖片中（${++up}）…`;const G=FW.up(F,k);try{const u=await A.upload(FW.fileOf(b,'outfit-'+k));if(!F.isConnected)return;if(G.ok())ofSetImg(k,u.id)}catch(x){console.warn(x)}finally{G.end()}}}
  msg.textContent=`已匯入：${o.items.length} 件單品、${o.colors.length} 個配色、${o.tips.length} 個細節${A?'，圖片已上傳':'（這個帳號不能上傳圖片）'}。確認後按存檔。`}
function startOutfits(){if(!$('ofList'))return;db.collection('outfits').onSnapshot(s=>{OUTFITS={};s.docs.forEach(d=>OUTFITS[d.id]=d.data());renderOutfits()},err);
  $('ofNew').addEventListener('click',()=>{const t=ofToday(),o=Object.values(OUTFITS).find(x=>x.d===t);if(o){toast('今天已經有一套，打開來編輯');outfitForm(o)}else outfitForm()});
  $('ofList').addEventListener('click',e=>{const b=e.target.closest('[data-of]');if(b)outfitForm(OUTFITS[b.dataset.of])});
  $('ofEdit').addEventListener('change',async e=>{
    if(e.target.id==='ofPdf'&&e.target.files[0]){await ofImportPdf(e.target.files[0]);e.target.value='';return}
    const k=e.target.dataset.ofimg;if(!k||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    const spec=OFIMG.find(x=>x[0]===k);$('ofMsg').textContent='上傳中…';const G=FW.up($('ofF'),k);
    try{const b=await shrink(e.target.files[0],spec[2]?{ratio:spec[2],max:1536,title:'裁切'+spec[1]}:{max:1600});const up=await A.upload(FW.fileOf(b,'outfit'));if(!G.ok())return;ofSetImg(k,up.id);$('ofMsg').textContent='已上傳，記得按存檔'}
    catch(x){if(!G.ok())return;console.warn(x);$('ofMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}finally{G.end()}e.target.value=''});
  $('ofEdit').addEventListener('click',async e=>{const id=e.target.id,F=$('ofF');
    if(id==='ofX'){$('ofEdit').innerHTML='';return}
    const add=e.target.closest('[data-ofadd]');if(add){const box=F.querySelector(`[data-rows="${add.dataset.ofadd}"]`);box.insertAdjacentHTML('beforeend',ofRow(add.dataset.ofadd));box.lastElementChild.querySelector('input:not([type=hidden]):not([type=color])')?.focus();return}
    if(e.target.closest('[data-ofrm]')){e.target.closest('.ofrow').remove();return}
    if(id==='ofParse'){const r=ofParse($('ofPaste').value);if(!r.items.length&&!r.t&&!r.occ){$('ofMsg').textContent='沒有找到單品：每行放一件，加上網址或「上衣：」這類開頭';return}
      if(r.t)F.querySelector('[name="t"]').value=r.t;
      if(r.occ){const s=F.querySelector('[name="occ"]');if(![...s.options].some(o=>o.value===r.occ))s.insertAdjacentHTML('beforeend',`<option value="${esc(r.occ)}">${esc(r.occ)}</option>`);s.value=r.occ}
      const box=F.querySelector('[data-rows="items"]');if(![...box.querySelectorAll('[data-k="n"]')].some(x=>x.value.trim()))box.innerHTML='';
      box.insertAdjacentHTML('beforeend',r.items.map(i=>ofRow('items',i)).join(''));$('ofMsg').textContent=`拆出 ${r.items.length} 件，確認分類和品名後按存檔`;return}
    if(id==='ofDel'){if(!twoStep(e.target,'確定刪除？'))return;try{const r=db.doc('outfits/'+F.dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('ofEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('ofEdit').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,F=new FormData(f),g=k=>String(F.get(k)||'').trim();
    const d={id:f.dataset.id||newId('of'),d:g('d'),pub:F.has('pub')};
    for(const k of ['no','t','sub','occ','note','hair','disc','bd','img','ref','abc','st','stx','rt','rd','lt','ld','sq','sqd','sans','sax'])d[k]=g(k);
    d.sans=d.sans.toUpperCase();d.rc=g('rc')?g('rc').split(','):[];d.lc=g('lc')?g('lc').split(','):[];
    if(!/^\d{4}-\d{2}-\d{2}$/.test(d.d)){$('ofMsg').textContent='請選日期';return}
    const dup=Object.values(OUTFITS).find(x=>x.d===d.d&&x.id!==d.id);if(dup){$('ofMsg').textContent=`${d.d} 已經有一套了，請改那一套或換日期`;return}
    for(const kind of Object.keys(OFROWS)){d[kind]=[];const main=OFROWS[kind].f.find(x=>x[1]!=='select'&&x[1]!=='color'&&x[1]!=='hidden')[0];
      for(const r of f.querySelectorAll(`[data-rows="${kind}"] .ofrow`)){const o={};for(const [k,lab] of OFROWS[kind].f){const v=r.querySelector(`[data-k="${k}"]`).value.trim();if(lab==='hidden'){if(v)try{o[k]=JSON.parse(v)}catch(x){}}else o[k]=v}
        if(!o[main])continue;d[kind].push(o)}}
    for(const i of d.items){if(i.u&&!/^https?:\/\//i.test(i.u))i.u='https://'+i.u;if(i.u&&!/^https:\/\//i.test(i.u)){$('ofMsg').textContent=`「${i.n}」的網址要是 https:// 開頭，網站才會放連結`;return}}
    if(!d.img&&!d.items.length){$('ofMsg').textContent='至少放一張主圖或一件單品';return}
    if(await save(db.doc('outfits/'+d.id),d,'穿搭已存檔，約 3 分鐘後會更新到網站'))$('ofEdit').innerHTML=''})}
