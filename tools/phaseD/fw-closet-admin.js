/* 👗 穿搭大衣櫃（2026-12-19）：資料在 outfits 集合，網站「博物館 → 穿搭大衣櫃」（#closet）
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   一天一套：d 日期、img 全身照（裁 3:4）、t 主題、occ 場合、note 搭配說明、items [{c 分類, n 品名, u 網址}]。
   ChatGPT 每天搭一套：把它的回覆貼進「貼上 ChatGPT 的回覆」，按「拆成單品」會自動填品名、網址和分類。 */
let OUTFITS={};
const OFC=[['top','👚 上衣'],['outer','🧥 外套'],['bottom','👖 下身'],['dress','👗 洋裝／連身'],['shoes','👟 鞋子'],['bag','👜 包包'],['acc','💍 配件'],['other','✨ 其他']];
const OFOCC=['','日常','直播','外出','約會','上班','活動','居家','旅行','其他'];
const OFKW=[['outer',/外套|大衣|夾克|風衣|羽絨|開襟|斗篷|coat|jacket|blazer|cardigan/i],['dress',/洋裝|連身|吊帶裙|dress|jumpsuit/i],
  ['shoes',/鞋|靴|拖鞋|樂福|shoes?|boots?|sneakers?|loafers?|heels?/i],['bag',/包|袋|bag|tote/i],
  ['acc',/耳環|耳夾|項鍊|戒指|手環|手鍊|帽|圍巾|髮|眼鏡|墨鏡|手錶|襪|腰帶|皮帶|飾|胸針|領巾|scarf|hat|cap|necklace|earrings?|ring|belt|socks?|watch|glasses/i],
  ['bottom',/下身|下著|褲|裙|bottoms?|pants|jeans|skirt|shorts|trousers/i],['top',/上衣|上身|T恤|襯衫|毛衣|針織|背心|帽T|衛衣|polo|tee|t-shirt|shirt|blouse|sweater|hoodie|top/i]];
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
function renderOutfits(){const L=Object.values(OUTFITS).sort((a,b)=>String(b.d).localeCompare(String(a.d)));
  $('ofList').innerHTML=L.length?L.map(o=>`<button class="card petc" type="button" data-of="${esc(o.id)}"><div class="ph" ${bg(o.img)} style="aspect-ratio:3/4">${o.img?'':'👗'}</div><b>${esc(o.d||'沒有日期')}</b><span>${esc(o.t||'')}${(o.items||[]).length?`・${o.items.length} 件`:''}${o.pub===false?'・不公開':''}</span></button>`).join(''):'<p class="note">還沒有穿搭，按「＋ 新增今天的穿搭」開始。</p>'}
const ofRow=(i={})=>`<div class="ofrow" style="display:grid;grid-template-columns:minmax(110px,.6fr) minmax(140px,1.4fr) minmax(140px,1.4fr) auto;gap:6px;align-items:center">
  <select data-k="c" aria-label="分類">${OFC.map(([k,n])=>`<option value="${k}"${(i.c||'top')===k?' selected':''}>${n}</option>`).join('')}</select>
  <input data-k="n" maxlength="80" placeholder="品名" value="${esc(i.n||'')}" aria-label="品名"><input data-k="u" type="url" maxlength="600" placeholder="https://… 網址（選填）" value="${esc(i.u||'')}" aria-label="網址">
  <button class="btn" type="button" data-ofrm aria-label="刪掉這件">✕</button></div>`;
function outfitForm(o){o=o||{id:'',pub:true,d:ofToday(),items:[]};
  $('ofEdit').innerHTML=`<form class="card" id="ofF" data-id="${esc(o.id)}" style="margin-bottom:14px">
    <details style="margin-bottom:12px"${o.id?'':' open'}><summary style="cursor:pointer;font-weight:700">🤖 貼上 ChatGPT 的回覆，自動拆成單品</summary>
      <textarea id="ofPaste" rows="6" style="width:100%;margin-top:8px" placeholder="例如：&#10;上衣：米白粗針織毛衣 https://…&#10;下身：深灰直筒寬褲 https://…&#10;鞋子：白色厚底球鞋"></textarea>
      <p class="note" style="margin:4px 0 6px">每行一件。有網址的行會變成單品；「上衣：」「鞋子：」這類開頭會自動分類，「主題：」「場合：」會填到上面欄位。拆完可以再手動改。</p>
      <button class="btn" type="button" id="ofParse">拆成單品</button></details>
    <div style="display:grid;grid-template-columns:minmax(140px,220px) 1fr;gap:14px;align-items:start">
      <label class="pthumb" style="display:grid;gap:6px;cursor:pointer"><div class="ph" ${bg(o.img)} style="aspect-ratio:3/4;border:2px solid var(--line);border-radius:10px;background:var(--bg) center/cover no-repeat;display:grid;place-items:center">${o.img?'':'📷'}</div><span class="note" style="margin:0">穿搭圖（裁成 3:4）</span><input type="file" accept="image/*" id="ofImg" hidden></label><input type="hidden" name="img" value="${esc(o.img||'')}">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px">
        <label><span>日期</span><input name="d" type="date" required value="${esc(o.d||'')}"></label>
        <label><span>主題（選填）</span><input name="t" maxlength="60" placeholder="例如：暖橘毛衣日" value="${esc(o.t||'')}"></label>
        <label><span>場合（選填）</span><select name="occ">${OFOCC.map(x=>`<option value="${x}"${(o.occ||'')===x?' selected':''}>${x||'（不填）'}</option>`).join('')}${o.occ&&!OFOCC.includes(o.occ)?`<option value="${esc(o.occ)}" selected>${esc(o.occ)}</option>`:''}</select></label>
        <label class="ck" style="align-self:end"><input type="checkbox" name="pub"${o.pub!==false?' checked':''}> 公開到網站</label>
        <label style="grid-column:1/-1"><span>搭配說明（選填）</span><textarea name="note" maxlength="600" rows="3">${esc(o.note||'')}</textarea></label></div></div>
    <h3 style="margin:14px 0 6px;font-size:17px">單品</h3><div id="ofItems" style="display:grid;gap:6px">${(o.items||[]).map(ofRow).join('')}</div>
    <p style="margin:8px 0 0"><button class="btn" type="button" id="ofAdd">＋ 加一件</button></p>
    <p class="note" id="ofMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="ofX">取消</button>${o.id?'<button class="btn" type="button" id="ofDel">刪除</button>':''}</div></form>`;
  if(!(o.items||[]).length)$('ofItems').insertAdjacentHTML('beforeend',ofRow());
  $('ofF').scrollIntoView({block:'start',behavior:'smooth'})}
function startOutfits(){if(!$('ofList'))return;db.collection('outfits').onSnapshot(s=>{OUTFITS={};s.docs.forEach(d=>OUTFITS[d.id]=d.data());renderOutfits()},err);
  $('ofNew').addEventListener('click',()=>{const t=ofToday(),o=Object.values(OUTFITS).find(x=>x.d===t);if(o){toast('今天已經有一套，打開來編輯');outfitForm(o)}else outfitForm()});
  $('ofList').addEventListener('click',e=>{const b=e.target.closest('[data-of]');if(b)outfitForm(OUTFITS[b.dataset.of])});
  $('ofEdit').addEventListener('change',async e=>{if(e.target.id!=='ofImg'||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    $('ofMsg').textContent='上傳中…';
    try{const b=await shrink(e.target.files[0],{ratio:3/4,max:1200,title:'裁切穿搭圖（3:4）'});const up=await A.upload(FW.fileOf(b,'outfit'));
      $('ofF').querySelector('[name="img"]').value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('ofMsg').textContent='已上傳，記得按存檔'}
    catch(x){console.warn(x);$('ofMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}e.target.value=''});
  $('ofEdit').addEventListener('click',async e=>{const id=e.target.id;
    if(id==='ofX'){$('ofEdit').innerHTML='';return}
    if(id==='ofAdd'){$('ofItems').insertAdjacentHTML('beforeend',ofRow());$('ofItems').lastElementChild.querySelector('[data-k="n"]').focus();return}
    if(e.target.closest('[data-ofrm]')){e.target.closest('.ofrow').remove();return}
    if(id==='ofParse'){const r=ofParse($('ofPaste').value);if(!r.items.length&&!r.t&&!r.occ){$('ofMsg').textContent='沒有找到單品：每行放一件，加上網址或「上衣：」這類開頭';return}
      const F=$('ofF');if(r.t)F.querySelector('[name="t"]').value=r.t;
      if(r.occ){const s=F.querySelector('[name="occ"]');if(![...s.options].some(o=>o.value===r.occ))s.insertAdjacentHTML('beforeend',`<option value="${esc(r.occ)}">${esc(r.occ)}</option>`);s.value=r.occ}
      const box=$('ofItems');if(![...box.querySelectorAll('[data-k="n"]')].some(x=>x.value.trim()))box.innerHTML='';
      box.insertAdjacentHTML('beforeend',r.items.map(ofRow).join(''));$('ofMsg').textContent=`拆出 ${r.items.length} 件，確認分類和品名後按存檔`;return}
    if(id==='ofDel'){if(!twoStep(e.target,'確定刪除？'))return;try{const r=db.doc('outfits/'+$('ofF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('ofEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('ofEdit').addEventListener('submit',async e=>{e.preventDefault();const f=e.target,F=new FormData(f);const d={id:f.dataset.id||newId('of'),d:String(F.get('d')||''),img:String(F.get('img')||''),
      t:String(F.get('t')||'').trim(),occ:String(F.get('occ')||'').trim(),note:String(F.get('note')||'').trim(),pub:F.has('pub'),items:[]};
    if(!/^\d{4}-\d{2}-\d{2}$/.test(d.d)){$('ofMsg').textContent='請選日期';return}
    const dup=Object.values(OUTFITS).find(x=>x.d===d.d&&x.id!==d.id);if(dup){$('ofMsg').textContent=`${d.d} 已經有一套了，請改那一套或換日期`;return}
    for(const r of f.querySelectorAll('.ofrow')){const g=k=>r.querySelector(`[data-k="${k}"]`).value.trim();const n=g('n');if(!n)continue;let u=g('u');
      if(u&&!/^https?:\/\//i.test(u))u='https://'+u;
      if(u&&!/^https:\/\//i.test(u)){$('ofMsg').textContent=`「${n}」的網址要是 https:// 開頭，網站才會放連結`;return}
      d.items.push({c:g('c'),n,u})}
    if(!d.img&&!d.items.length){$('ofMsg').textContent='至少放一張穿搭圖或一件單品';return}
    if(await save(db.doc('outfits/'+d.id),d,'穿搭已存檔，約 1～2 分鐘後會更新到網站'))$('ofEdit').innerHTML=''})}
