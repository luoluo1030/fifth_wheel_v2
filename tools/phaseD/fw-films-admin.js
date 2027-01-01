/* 🎬 光影放映室（2026-12-19）：資料在 films 集合，網站「博物館 → 光影放映室」（#films），博物館遊戲 1F 影音館的電視也會讀
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   k：anime 動畫／movie 電影／drama 影集／variety 綜藝；st：done 看完／watching 追劇中。海報 img 裁成 2:3。
   spo 勾起來代表長心得有雷，網站會先摺起來。priv 私人筆記只留在後台，資料匯出不會放到網站（資料 repo 的 leak_check 也會擋）。 */
let FILMS={};
const FMK=[['anime','動畫'],['movie','電影'],['drama','影集'],['variety','綜藝']];
const FMKI={anime:'🌸',movie:'🎬',drama:'📺',variety:'🎤'}; // 沒有照片時的圖示
const FMKN=Object.fromEntries(FMK);
const FMF=[{k:'n',label:'片名',max:120,ph:'例如：葬送的芙莉蓮'},{k:'on',label:'原文名（選填）',max:120,ph:'例如：葬送のフリーレン'},
  {k:'k',label:'類型',list:FMK},{k:'st',label:'狀態',list:[['done','✅ 看完'],['watching','⏯ 追劇中']]},
  {k:'yr',label:'上映年份',max:4,ph:'例如：2023'},{k:'sea',label:'季數／集數（選填）',max:40,ph:'例如：第二季、全 16 集'},
  {k:'ed',label:'看完日期',type:'date'},{k:'who',label:'誰看的',list:[['','不填'],['l','珞珞'],['n','諾琳'],['b','一起看']]},
  {k:'rate',label:'評分',list:[['','不評分'],...[5,4.5,4,3.5,3,2.5,2,1.5,1,.5].map(r=>[String(r),'★'.repeat(Math.floor(r))+(r%1?'½':'')+` ${r}`])]},
  {k:'plat',label:'在哪看（選填）',max:40,ph:'例如：Netflix、電影院、巴哈動畫瘋'},
  {k:'tags',label:'標籤（用「、」或空格隔開）',max:120,ph:'例如：奇幻、催淚'},
  {k:'one',label:'一句短評（海報下面、看板會先看到）',max:120,full:1,ph:'例如：後勁超強，每一集都在講時間。'},
  {k:'note',label:'長心得',type:'textarea',full:1,max:3000,ph:'看完的感想、最喜歡的一幕…'},
  {k:'spo',label:'長心得有雷（網站會先摺起來）',type:'check',def:false},
  {k:'link',label:'預告片連結（https 開頭，選填）',max:300,full:1,ph:'例如 YouTube 預告片網址'},
  {k:'priv',label:'🔒 私人筆記（不會上網站）',type:'textarea',full:1,max:2000},
  {k:'order',label:'排序（數字小的在前，0 就照日期）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
const fmSort=(a,b)=>(+a.order||0)-(+b.order||0)||String(b.ed||'').localeCompare(String(a.ed||''))||String(a.n).localeCompare(String(b.n));
function renderFilms(){const A=Object.values(FILMS);
  const tile=f=>`<button class="card petc" type="button" data-fm="${esc(f.id)}"><div class="ph" ${bg(f.img)} style="aspect-ratio:2/3">${f.img?'':(FMKI[f.k]||'🎬')}</div><b>${esc(f.n||'未命名')}</b><span>${esc([(FMKN[f.k]||''),f.rate?'★'+f.rate:'',f.ed||''].filter(Boolean).join('・'))}${f.pub===false?'・不公開':''}</span></button>`;
  const W=A.filter(f=>f.st==='watching').sort(fmSort),D=A.filter(f=>f.st!=='watching').sort(fmSort);
  $('fmList').innerHTML=(W.length?`<h3 style="margin:16px 0 8px">⏯ 追劇中 <small class="note">${W.length} 部</small></h3><div class="pphg">${W.map(tile).join('')}</div>`:'')+
    `<h3 style="margin:16px 0 8px">✅ 看完 <small class="note">${D.length} 部</small></h3><div class="pphg">${D.map(tile).join('')||'<p class="note">還沒有片，按「＋ 新增影片」開始。</p>'}</div>`}
function filmForm(f){f=f||{id:'',pub:true,st:'done',k:'anime'};
  const fld=x=>{let val=f[x.k]??'';if(x.k==='tags'&&Array.isArray(val))val=val.join('、');if(x.k==='rate')val=val?String(val):'';const lab=`<span>${esc(x.label)}</span>`;
    if(x.type==='check'){const on=x.def===false?val===true:val!==false;return `<label class="ck"><input type="checkbox" name="${x.k}"${on?' checked':''}> ${esc(x.label)}</label>`}
    if(x.type==='textarea')return `<label class="full">${lab}<textarea name="${x.k}" maxlength="${x.max}"${x.ph?` placeholder="${esc(x.ph)}"`:''}>${esc(val)}</textarea></label>`;
    if(x.list)return `<label>${lab}<select name="${x.k}">${x.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${x.full?' class="full"':''}>${lab}<input name="${x.k}" type="${x.type||'text'}"${x.max?` maxlength="${x.max}"`:''}${x.ph?` placeholder="${esc(x.ph)}"`:''} value="${esc(val)}"></label>`};
  $('fmEdit').innerHTML=`<form class="card" id="fmF" data-id="${esc(f.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${f.id?'編輯':'新增'}影片</h3>
    <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:120px"><div class="ph" ${bg(f.img)} style="aspect-ratio:2/3;border:2px solid var(--line);border-radius:8px;background:var(--bg) center/cover no-repeat;display:grid;place-items:center">${f.img?'':'🎬'}</div><span class="note" style="margin:0">海報（裁成 2:3）</span><input type="file" accept="image/*" data-fmimg hidden></label><input type="hidden" name="img" value="${esc(f.img||'')}">
    <p class="note" style="margin:0;flex:1;min-width:200px">海報可以存官方海報圖再上傳。沒有海報時，網站會用片名畫一張色塊海報。看完要填「看完日期」，網站的膠卷才會排在正確的月份；最新看完的那部會上看板。🔒 欄位只存在後台。</p></div>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${FMF.map(fld).join('')}</div>
    ${moHtml('films',f)}<p class="note" id="fmMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="fmX">取消</button>${f.id?'<button class="btn" type="button" id="fmDel">刪除</button>':''}</div></form>`;
  $('fmF').scrollIntoView({block:'start',behavior:'smooth'})}
function startFilms(){if(!$('fmList'))return;db.collection('films').onSnapshot(s=>{FILMS={};s.docs.forEach(d=>FILMS[d.id]=d.data());renderFilms()},err);
  $('fmNew').addEventListener('click',()=>filmForm());
  $('fmList').addEventListener('click',e=>{const b=e.target.closest('[data-fm]');if(b)filmForm(FILMS[b.dataset.fm])});
  $('fmEdit').addEventListener('change',async e=>{
    if(e.target.name==='st'&&e.target.value==='done'){const ed=$('fmF').querySelector('[name="ed"]');if(!ed.value)ed.value=new Date(Date.now()+8*36e5).toISOString().slice(0,10)}
    if(!e.target.matches('[data-fmimg]')||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    $('fmMsg').textContent='上傳中…';
    const G=FW.up($('fmF'),'img');try{const b=await shrink(e.target.files[0],{ratio:2/3,max:1200,title:'裁切海報（2:3）'});const up=await A.upload(FW.fileOf(b,'film'));if(!G.ok())return;
      $('fmF').querySelector('[name="img"]').value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('fmMsg').textContent='已上傳，記得按存檔'}
    catch(x){if(!G.ok())return;console.warn(x);$('fmMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}finally{G.end()}e.target.value=''});
  $('fmEdit').addEventListener('click',async e=>{if(e.target.id==='fmX'){$('fmEdit').innerHTML='';return}
    if(e.target.id==='fmDel'){if(!twoStep(e.target,'確定刪除這部片？'))return;
      try{const r=db.doc('films/'+$('fmF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('fmEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('fmEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target);const d={id:e.target.dataset.id||newId('fm')};
    for(const x of FMF){if(x.type==='check')d[x.k]=F.has(x.k);else if(x.type==='number')d[x.k]=+F.get(x.k)||0;else d[x.k]=String(F.get(x.k)||'').trim()}
    d.img=String(F.get('img')||'');d.rate=+d.rate||0;d.tags=d.tags.split(/[、，,#\s]+/).map(t=>t.trim()).filter(Boolean).slice(0,8);
    if(!d.n){$('fmMsg').textContent='請填片名';return}
    if(d.yr&&!/^\d{4}$/.test(d.yr)){$('fmMsg').textContent='上映年份請填四位數字，例如 2023';return}
    if(d.link&&!/^https:\/\//.test(d.link)){$('fmMsg').textContent='預告片連結請用 https:// 開頭';return}
    if(d.spo&&!d.note)d.spo=false;
    if(await save(db.doc('films/'+d.id),moClean({...d,...moRead(e.target)}),'影片已存檔，約 3 分鐘後會更新到網站'))$('fmEdit').innerHTML=''})}
