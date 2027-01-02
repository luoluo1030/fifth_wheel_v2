/* 🧁 美食藏寶櫃（2026-12-19，2026-12-26 網站改成甜點櫃）：資料在 eats 集合，網站「博物館 → 美食藏寶櫃」（#treasure）
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   一筆＝一道推薦：k 分類（drink 飲料／food 美食／rest 餐廳）n 品項（餐廳就填店名）s 店名 city 縣市 area 行政區 map 店家地圖連結
   who rate 評分 lv 價位 how 怎麼點 x 短評 tags hot 本日推薦 img 照片（1:1）order pub；🔒 priv 私人筆記不會上網站。
   隱私：只填店家本身的所在地，不要寫住家附近、常去時段這類個人位置資訊。 */
let EATS={};
const EAK=[['drink','飲料'],['food','美食'],['rest','餐廳']];
const EAKI={drink:'🧋',food:'🍙',rest:'🍽'}; // 沒有照片時的圖示
const EAKN=Object.fromEntries(EAK);
const EAF=[{k:'k',label:'分類',list:EAK},
  {k:'n',label:'品項（餐廳就填店名）',max:60,ph:'例如：黑糖珍珠鮮奶、炸雞排、某某拉麵'},
  {k:'s',label:'店名（飲料、美食才填）',max:60,ph:'例如：某某茶飲 公館店'},
  {k:'who',label:'誰推薦',list:[['','伍輪（不分人）'],['l','珞珞'],['n','諾琳'],['b','兩人一起']]},
  {k:'city',label:'店家所在縣市（連鎖店可以勾好幾個）',type:'cities'},
  {k:'area',label:'店家所在行政區（選填；勾兩個以上縣市可不填）',max:12,ph:'例如：大安區'},
  {k:'map',label:'店家地圖連結（https 開頭，選填）',max:400,full:1,ph:'Google 地圖上店家的「分享」連結'},
  {k:'rate',label:'評分（0.5～5，可填半顆）',type:'number',step:'0.5',min:'0',max5:1},
  {k:'lv',label:'價位',list:[['','不顯示'],['1','$ 銅板價'],['2','$$ 中等'],['3','$$$ 犒賞自己']]},
  {k:'how',label:'怎麼點／必點（選填）',max:60,ph:'飲料例如：微糖去冰；餐廳例如：豚骨叉燒、麵硬'},
  {k:'x',label:'短評',type:'textarea',full:1,max:400,ph:'好吃在哪、適合什麼時候吃…'},
  {k:'tags',label:'標籤（用頓號或空白分開，最多 6 個）',max:120,full:1,ph:'例如：宵夜、開台前、約會'},
  {k:'priv',label:'🔒 私人筆記（不會上網站）',type:'textarea',full:1,max:1000,ph:'只有後台看得到'},
  {k:'hot',label:'✦ 本日推薦（排在那一層最前面，蓋「推」字）',type:'check',def:false},
  {k:'order',label:'排序（數字小的在前）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
/* 縣市複選：存成「台北市、新北市」這樣的一串字（舊資料的單一縣市照用），全台都有＝「全台」 */
const EACITY=['台北市','新北市','基隆市','桃園市','新竹市','新竹縣','苗栗縣','台中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','台南市','高雄市','屏東縣','宜蘭縣','花蓮縣','台東縣','澎湖縣','金門縣','連江縣'];
const eaCities=v=>String(v||'').split(/[、，,\s]+/).map(t=>t.trim().replace(/^臺/,'台')).filter(Boolean);
const eaCitySum=L=>L.includes('全台')?'全台都有':L.length?L.join('、'):'請選擇（可複選）';
const eaSort=(a,b)=>(+a.order||0)-(+b.order||0)||String(a.n).localeCompare(String(b.n));
function renderEats(){const A=Object.values(EATS).sort(eaSort);
  const row=x=>`<button class="card" type="button" data-ea="${esc(x.id)}" style="display:grid;grid-template-columns:48px 1fr;gap:10px;align-items:center;text-align:left;width:100%;cursor:pointer;margin:0 0 6px">
    <span class="ph" ${bg(x.img)} style="width:48px;height:48px;border-radius:8px;display:grid;place-items:center;font-size:24px">${x.img?'':esc((EAKI[x.k]||'🍙'))}</span>
    <span><b>${x.hot?'✦ ':''}${esc(x.n||'未命名')}</b>${x.rate?` <small>${'★'.repeat(Math.floor(x.rate))}${x.rate%1?'½':''}</small>`:''}<br><small class="note" style="margin:0">${esc([x.k==='rest'?'':x.s,[eaCities(x.city).length>1?eaCities(x.city).join('、'):x.city,eaCities(x.city).length>1?'':x.area].filter(Boolean).join(' '),{l:'珞珞',n:'諾琳',b:'兩人'}[x.who]].filter(Boolean).join('・'))}${x.pub===false?'・不公開':''}</small></span></button>`;
  $('eaList').innerHTML=A.length?EAK.map(([k,n])=>{const L=A.filter(x=>(x.k||'food')===k);return L.length?`<h3 style="margin:16px 0 8px">${esc(n)} <small class="note">${L.length} 道</small></h3>${L.map(row).join('')}`:''}).join('')
    :'<p class="note">甜點櫃還是空的，按「＋ 新增推薦」放上第一樣。</p>'}
function eaForm(x){x=x||{id:'',pub:true,k:'drink'};
  const fld=f=>{let val=x[f.k]??'';if(f.k==='tags'&&Array.isArray(val))val=val.join('、');const lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check'){const on=f.def===false?val===true:val!==false;return `<label class="ck"><input type="checkbox" name="${f.k}"${on?' checked':''}> ${esc(f.label)}</label>`}
    if(f.type==='cities'){const L=eaCities(val);const opts=['全台',...EACITY,...L.filter(c=>c!=='全台'&&!EACITY.includes(c))];
      return `<div class="full ea-cities" style="grid-column:1/-1"><span>${esc(f.label)}</span><details style="border:1px solid var(--line,#ccc);border-radius:8px;padding:6px 10px;margin-top:4px"><summary style="cursor:pointer" data-eacsum>${esc(eaCitySum(L))}</summary>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:4px 10px;margin-top:8px">${opts.map(c=>`<label class="ck" style="display:flex;align-items:center;gap:6px;margin:0;font-size:14px${c==='全台'?';grid-column:1/-1;font-weight:700':''}"><input type="checkbox" style="width:auto;flex:none;margin:0" data-eac value="${esc(c)}"${L.includes(c)?' checked':''}> ${c==='全台'?'🗾 全台都有（勾了就不用勾縣市）':esc(c)}</label>`).join('')}</div></details>
        <input type="hidden" name="city" value="${esc(L.join('、'))}"></div>`}
    if(f.type==='textarea')return `<label class="full">${lab}<textarea name="${f.k}" maxlength="${f.max}"${f.ph?` placeholder="${esc(f.ph)}"`:''}>${esc(val)}</textarea></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${f.full?' class="full"':''}>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.step?` step="${f.step}" min="${f.min}" max="5"`:''}${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  $('eaEdit').innerHTML=`<form class="card" id="eaF" data-id="${esc(x.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${x.id?'編輯':'新增'}推薦</h3>
    <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:140px"><div class="ph" ${bg(x.img)}>${x.img?'':'📷'}</div><span class="note" style="margin:0">照片（選填，裁成正方形）</span><input type="file" accept="image/*" data-eaimg hidden></label><input type="hidden" name="img" value="${esc(x.img||'')}">
    <p class="note" style="margin:0;flex:1;min-width:200px">網站上飲料放在甜點櫃上層、美食放下層、餐廳是櫃台下的菜單卡，點開是一張店家收據卡。<br>🔒 隱私提醒：縣市、行政區、地圖連結只放<b>店家本身</b>的位置；不要寫「家附近」「每週幾都會去」這類會透露你們行蹤的字。${x.img?'<br><button class="btn" type="button" id="eaNoImg" style="margin-top:6px">移除照片</button>':''}</p></div>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${EAF.map(fld).join('')}</div>
    ${moHtml('eats',x)}<p class="note" id="eaMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="eaX">取消</button>${x.id?'<button class="btn" type="button" id="eaDel">刪除</button>':''}</div></form>`;
  $('eaF').scrollIntoView({block:'start',behavior:'smooth'})}
function startTreasure(){if(!$('eaList'))return;db.collection('eats').onSnapshot(s=>{EATS={};s.docs.forEach(d=>EATS[d.id]=d.data());renderEats()},err);
  $('eaNew').addEventListener('click',()=>eaForm());
  $('eaList').addEventListener('click',e=>{const b=e.target.closest('[data-ea]');if(b)eaForm(EATS[b.dataset.ea])});
  $('eaEdit').addEventListener('change',e=>{if(!e.target.matches('[data-eac]'))return;const box=e.target.closest('.ea-cities');const all=[...box.querySelectorAll('[data-eac]')];
    if(e.target.value==='全台'&&e.target.checked)all.forEach(c=>{if(c!==e.target)c.checked=false});else if(e.target.checked)all.find(c=>c.value==='全台').checked=false;
    const L=all.filter(c=>c.checked).map(c=>c.value);box.querySelector('[name="city"]').value=L.join('、');box.querySelector('[data-eacsum]').textContent=eaCitySum(L)});
  $('eaEdit').addEventListener('change',async e=>{if(!e.target.matches('[data-eaimg]')||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    const G=FW.up($('eaF'),'img');$('eaMsg').textContent='上傳中…';
    try{const b=await shrink(e.target.files[0],{ratio:1,max:1200,title:'裁切照片（正方形）'});const up=await A.upload(FW.fileOf(b,'ea'));if(!G.ok())return;
      $('eaF').querySelector('[name="img"]').value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('eaMsg').textContent='已上傳，記得按存檔'}
    catch(x){console.warn(x);if(G.ok())$('eaMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}finally{G.end();e.target.value=''}});
  $('eaEdit').addEventListener('click',async e=>{if(e.target.id==='eaX'){$('eaEdit').innerHTML='';return}
    if(e.target.id==='eaNoImg'){const f=$('eaF');FW.upOff(f,'img');f.querySelector('[name="img"]').value='';const ph=f.querySelector('.pthumb .ph');ph.style.backgroundImage='';ph.textContent='📷';e.target.remove();$('eaMsg').textContent='照片已移除，記得按存檔';return}
    if(e.target.id==='eaDel'){if(!twoStep(e.target,'確定刪除這道推薦？'))return;
      try{const r=db.doc('eats/'+$('eaF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('eaEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('eaEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target);const d={id:e.target.dataset.id||newId('ea')};
    for(const f of EAF){if(f.type==='check')d[f.k]=F.has(f.k);else if(f.type==='number')d[f.k]=+F.get(f.k)||0;else d[f.k]=String(F.get(f.k)||'').trim()}
    d.img=String(F.get('img')||'');d.lv=+d.lv||0;
    {const L=eaCities(d.city);d.city=L.includes('全台')?'全台':L.join('、')}
    d.tags=d.tags?d.tags.split(/[、，,#\s]+/).map(t=>t.trim()).filter(Boolean).slice(0,6):[];
    if(!d.n){$('eaMsg').textContent='請填品項或店名';return}
    if(d.rate<0||d.rate>5){$('eaMsg').textContent='評分請填 0.5～5';return}
    d.rate=Math.round(d.rate*2)/2;
    if(d.map&&!/^https:\/\//.test(d.map)){$('eaMsg').textContent='地圖連結請用 https:// 開頭';return}
    if(/家附近|住家|我家|老家|住的地方|公司附近/.test([d.x,d.how,d.area,d.city,(d.tags||[]).join(' ')].join(' '))){$('eaMsg').textContent='🔒 公開欄位裡有「家附近」之類的字，為了隱私請改掉（可以寫在私人筆記）';return}
    if(await save(db.doc('eats/'+d.id),moClean({...d,...moRead(e.target)}),'推薦已存檔，約 3 分鐘後會更新到網站'))$('eaEdit').innerHTML=''})}
