/* 🎧 聆聽設備（2027-01-01）：資料在 hifi 集合，網站「黑膠收藏間」最下面的音響櫃（#vinyl，fw-hifi.js）
   放在黑膠分頁裡，和實況裝備（gear）分開兩份，因為使用性質不同。st='save' 是還沒買的預留位，網站畫成虛線並標「存錢中」。
   build_admin_gh.py 把這段放進後台主程式，所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。 */
let HIFI={};
const HFC=[['tt','唱盤'],['cart','唱頭'],['phono','唱頭放大器'],['amp','擴大機'],['spk','喇叭'],['hp','耳機'],['care','保養工具'],['other','其他配件']],HFCN=Object.fromEntries(HFC);
const HFS=[['on','使用中'],['save','存錢中（還沒買的預留位）'],['off','退役']],HFSN={save:'存錢中',off:'退役'};
const HFF=[{k:'n',label:'名稱',max:80,ph:'例如：黑膠唱盤'},{k:'mdl',label:'品牌型號',max:80,ph:'例如：Audio-Technica AT-LP70XBT'},
  {k:'cat',label:'分類（網站照聲音走的順序排）',list:HFC},{k:'who',label:'誰在用',list:[['b','兩人共用'],['l','珞珞'],['n','諾琳']]},{k:'st',label:'狀態',list:HFS},
  {k:'yr',label:'入手年份',max:7,ph:'例如：2026 或 2026-12'},{k:'tag',label:'一句話（直接顯示在架子上）',max:60},
  {k:'shop',label:'🔒 購入店家（不會上網站）',max:80},{k:'pr',label:'🔒 入手價格（不會上網站）',max:30},
  {k:'note',label:'使用心得',type:'textarea',max:800},{k:'order',label:'排序（同一類有兩件時，數字小的在前）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
function renderHifi(){const o=HFC.map(c=>c[0]);
  $('hfList').innerHTML=Object.values(HIFI).sort((a,b)=>o.indexOf(a.cat)-o.indexOf(b.cat)||(+a.order||0)-(+b.order||0)).map(g=>`<button class="card petc" type="button" data-hf="${esc(g.id)}"><div class="ph" ${bg(g.img)} style="aspect-ratio:1">${g.img?'':esc(HFCN[g.cat]||'其他')}</div><b>${esc(g.mdl||g.n||'未命名')}</b><span>${esc([HFCN[g.cat],{l:'珞珞',n:'諾琳'}[g.who]||'共用',HFSN[g.st]].filter(Boolean).join('・'))}${g.pub===false?'・不公開':''}</span></button>`).join('')||'<p class="note">還沒有聆聽設備，按「＋ 新增聆聽設備」開始。</p>'}
function hifiForm(g){g=g||{id:'',cat:'tt',who:'b',st:'on',pub:true};
  const fld=f=>{const v=g[f.k]??'',lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check')return `<label class="ck"><input type="checkbox" name="${f.k}"${v!==false?' checked':''}> ${esc(f.label)}</label>`;
    if(f.type==='textarea')return `<label class="full">${lab}<textarea name="${f.k}" maxlength="${f.max}">${esc(v)}</textarea></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${v===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(v)}"></label>`};
  $('hfEdit').innerHTML=`<form class="card" id="hfF" data-id="${esc(g.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${g.id?'編輯':'新增'}聆聽設備</h3>
    <label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:140px;margin-bottom:12px"><div class="ph" ${bg(g.img)} style="aspect-ratio:1;border:2px solid var(--line);border-radius:10px;background:var(--bg) center/cover no-repeat;display:grid;place-items:center">${g.img?'':'照片'}</div><span class="note" style="margin:0">照片（裁成正方形，沒有就畫線條圖）</span><input type="file" accept="image/*" data-hfimg hidden></label><input type="hidden" name="img" value="${esc(g.img||'')}">
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${HFF.map(fld).join('')}</div>
    <p class="note" id="hfMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="hfX">取消</button>${g.id?'<button class="btn" type="button" id="hfDel">刪除</button>':''}</div></form>`;
  $('hfF').scrollIntoView({block:'start',behavior:'smooth'})}
function startHifi(){if(!$('hfList'))return;db.collection('hifi').onSnapshot(s=>{HIFI={};s.docs.forEach(d=>HIFI[d.id]=d.data());renderHifi()},err);
  $('hfNew').addEventListener('click',()=>hifiForm());
  $('hfList').addEventListener('click',e=>{const b=e.target.closest('[data-hf]');if(b)hifiForm(HIFI[b.dataset.hf])});
  $('hfEdit').addEventListener('change',async e=>{if(!e.target.matches('[data-hfimg]')||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    $('hfMsg').textContent='上傳中…';const G=FW.up($('hfF'),'img');
    try{const b=await shrink(e.target.files[0],{ratio:1,max:1200,title:'裁切設備照片（正方形）'});const up=await A.upload(FW.fileOf(b,'hifi'));if(!G.ok())return;
      $('hfF').querySelector('[name="img"]').value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('hfMsg').textContent='已上傳，記得按存檔'}
    catch(x){if(!G.ok())return;console.warn(x);$('hfMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}finally{G.end()}e.target.value=''});
  $('hfEdit').addEventListener('click',async e=>{if(e.target.id==='hfX'){$('hfEdit').innerHTML='';return}
    if(e.target.id==='hfDel'){if(!twoStep(e.target,'確定刪除？'))return;
      try{const r=db.doc('hifi/'+$('hfF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('hfEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('hfEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target),d={id:e.target.dataset.id||newId('hf')};
    for(const f of HFF)d[f.k]=f.type==='check'?F.has(f.k):f.type==='number'?+F.get(f.k)||0:String(F.get(f.k)||'').trim();
    d.img=String(F.get('img')||'');
    if(!d.n){$('hfMsg').textContent='請填名稱';return}
    if(d.yr&&!/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(d.yr)){$('hfMsg').textContent='入手年份請填 2026 或 2026-12 這種格式';return}
    if(await save(db.doc('hifi/'+d.id),d,'聆聽設備已存檔，約 3 分鐘後會更新到網站'))$('hfEdit').innerHTML=''})}
