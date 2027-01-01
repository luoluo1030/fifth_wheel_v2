/* 🎙 實況裝備庫（2026-12-19）：資料在 gear 集合，網站「博物館 → 實況裝備庫」（#gear）
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   t='pc' 一台主機；t='item' 一件裝備，pc 填主機 id 就是那台主機的零件（網站放在「電腦配備」規格單），沒填就放「實況裝備」器材架。
   照片 img 裁成 1:1。pr 入手價格、shop 購入店家只留在後台，資料匯出不會放到網站（資料 repo 的 leak_check 也會擋）。 */
let GEAR={};
const GRC=[['mic','麥克風'],['arm','麥克風支架'],['cable','線材'],['iface','錄音介面／混音器'],['hp','耳機／監聽'],['cam','攝影機'],['light','燈光'],['cap','擷取卡'],['ctrl','控制器／Stream Deck'],['audio','音響'],
  ['console','遊戲主機'],['gamepad','搖桿'],['proj','投影機'],['cpu','CPU'],['gpu','顯示卡'],['ram','記憶體'],['mb','主機板'],['ssd','儲存裝置'],['psu','電源'],['case','機殼'],['cool','散熱'],['mon','螢幕'],['kb','鍵盤'],['mouse','滑鼠'],['pad','滑鼠墊'],['desk','桌子'],['chair','椅子'],['other','其他']];
const GRCI={mic:'🎙',arm:'🦾',cable:'🔗',iface:'🎚',hp:'🎧',cam:'📷',light:'💡',cap:'📼',ctrl:'🎛',audio:'💿',console:'👾',gamepad:'🕹',proj:'📽',cpu:'🧠',gpu:'🎮',ram:'🧩',mb:'🔌',ssd:'💾',psu:'⚡',case:'🗄',cool:'❄️',mon:'🖥',kb:'⌨️',mouse:'🖱',pad:'🔋',desk:'🪵',chair:'🪑',other:'📦'}; // 沒有照片時的圖示
const GRCN=Object.fromEntries(GRC);
const GRF=[{k:'n',label:'名稱',max:80,ph:'例如：主麥克風、珞珞的實況主機'},{k:'mdl',label:'品牌型號',max:80,ph:'例如：Shure SM7B、RTX 4070'},
  {k:'cat',label:'分類',list:GRC,item:1},{k:'pc',label:'屬於哪台主機（電腦零件才選）',pcs:1,item:1},
  {k:'spec',label:'規格（一句話）',max:120,ph:'例如：12GB、16GB × 2、Ryzen 7 / RTX 4070 / 32GB'},{k:'yr',label:'入手年份',max:7,ph:'例如：2024 或 2024-03'},
  {k:'who',label:'誰在用',list:[['','不填'],['l','珞珞'],['n','諾琳'],['b','共用']]},{k:'st',label:'狀態',list:[['on','現役'],['off','退役']]},
  {k:'ofy',label:'退役年份（退役了才填，不確定就空著）',max:7,ph:'例如：2025 或 2025-08'},{k:'pv',label:'用來換掉哪一件（選填，網站的演進史會連起來）',prev:1},
  {k:'tag',label:'一句吐槽（直接顯示在卡片上）',max:60,ph:'例如：完整收錄每一聲慘叫'},
  {k:'shop',label:'🔒 購入店家（不會上網站）',max:80},{k:'pr',label:'🔒 入手價格（不會上網站）',max:30,ph:'例如：NT$12,900'},
  {k:'note',label:'使用心得',type:'textarea',full:1,max:800},{k:'order',label:'排序（數字小的在前）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
const grSort=(a,b)=>(+a.order||0)-(+b.order||0)||String(a.n).localeCompare(String(b.n));
function renderGear(){const A=Object.values(GEAR),P=A.filter(g=>g.t==='pc').sort(grSort),pcIds=new Set(P.map(p=>p.id));
  const I=A.filter(g=>g.t!=='pc'),ci=Object.keys(GRCN);
  const tile=g=>`<button class="card petc" type="button" data-gr="${esc(g.id)}"><div class="ph" ${bg(g.img)} style="aspect-ratio:1">${g.img?'':(g.t==='pc'?'🖥':(GRCI[g.cat]||'📦'))}</div><b>${esc(g.n||'未命名')}</b><span>${esc([g.t==='pc'?'主機':(GRCN[g.cat]||''),g.mdl,g.st==='off'?'退役':''].filter(Boolean).join('・'))}${g.pub===false?'・不公開':''}</span></button>`;
  const parts=id=>I.filter(g=>g.pc===id).sort((a,b)=>ci.indexOf(a.cat)-ci.indexOf(b.cat)||grSort(a,b));
  $('grList').innerHTML=(P.length?P.map(p=>`<div class="card" style="margin-bottom:14px"><div class="bar" style="margin:0 0 10px"><h3 style="margin:0">🖥 ${esc(p.n)}</h3><button class="btn" type="button" data-grpart="${esc(p.id)}">＋ 加零件</button></div>
      <div class="pphg">${tile(p)}${parts(p.id).map(tile).join('')}</div></div>`).join(''):'')+
    `<h3 style="margin:16px 0 8px">🎙 實況裝備</h3><div class="pphg">${I.filter(g=>!pcIds.has(g.pc)).sort((a,b)=>ci.indexOf(a.cat)-ci.indexOf(b.cat)||grSort(a,b)).map(tile).join('')||'<p class="note">還沒有裝備，按「＋ 新增裝備」開始。</p>'}</div>`}
function gearForm(g){g=g||{id:'',t:'item',pub:true,st:'on',cat:'mic'};const isPc=g.t==='pc';
  const P=Object.values(GEAR).filter(x=>x.t==='pc').sort(grSort);
  const fld=f=>{if(f.item&&isPc)return '';const val=g[f.k]??'';const lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check')return `<label class="ck"><input type="checkbox" name="${f.k}"${val!==false?' checked':''}> ${esc(f.label)}</label>`;
    if(f.type==='textarea')return `<label class="full">${lab}<textarea name="${f.k}" maxlength="${f.max}" placeholder="用起來的感覺、為什麼選它、小故事…">${esc(val)}</textarea></label>`;
    if(f.prev)return `<label>${lab}<select name="${f.k}"><option value="">不填</option>${Object.values(GEAR).filter(x=>x.id!==g.id&&(x.t==='pc')===isPc).sort((a,b)=>(b.cat===g.cat)-(a.cat===g.cat)||grSort(a,b)).map(p=>`<option value="${esc(p.id)}"${val===p.id?' selected':''}>${esc([p.n,p.mdl].filter(Boolean).join('・'))}${p.st==='off'?'（退役）':''}</option>`).join('')}</select></label>`;
    if(f.pcs)return `<label>${lab}<select name="${f.k}"><option value="">不屬於主機（放器材架）</option>${P.map(p=>`<option value="${esc(p.id)}"${val===p.id?' selected':''}>${esc(p.n)}</option>`).join('')}</select></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${val===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${f.full?' class="full"':''}>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  $('grEdit').innerHTML=`<form class="card" id="grF" data-id="${esc(g.id)}" data-t="${isPc?'pc':'item'}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${g.id?'編輯':'新增'}${isPc?'主機':'裝備'}</h3>
    <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:140px"><div class="ph" ${bg(g.img)} style="aspect-ratio:1;border:2px solid var(--line);border-radius:10px;background:var(--bg) center/cover no-repeat;display:grid;place-items:center">${g.img?'':'📷'}</div><span class="note" style="margin:0">照片（裁成正方形）</span><input type="file" accept="image/*" data-grimg hidden></label><input type="hidden" name="img" value="${esc(g.img||'')}"><input type="hidden" name="mov" value="${esc(g.mov||'')}">${g.mov?'<label class="ck"><input type="checkbox" name="movoff"> 移除動態版（只留照片）</label>':''}
    <p class="note" style="margin:0;flex:1;min-width:200px">${isPc?'主機先建好，再按「＋ 加零件」把 CPU、顯卡、記憶體…掛在底下，網站會排成一張規格單。':'電腦零件請選「屬於哪台主機」；麥克風、耳機這類實況器材不用選，會放在網站的器材架。'}🔒 欄位只存在後台。</p></div>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${GRF.map(fld).join('')}</div>
    ${moHtml('gear',g)}<p class="note" id="grMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="grX">取消</button>${g.id?'<button class="btn" type="button" id="grDel">刪除</button>':''}</div></form>`;
  $('grF').scrollIntoView({block:'start',behavior:'smooth'})}
function startGear(){if(!$('grList'))return;db.collection('gear').onSnapshot(s=>{GEAR={};s.docs.forEach(d=>GEAR[d.id]=d.data());renderGear()},err);
  $('grNewPc').addEventListener('click',()=>gearForm({id:'',t:'pc',pub:true,st:'on'}));
  $('grNew').addEventListener('click',()=>gearForm());
  $('grList').addEventListener('click',e=>{const p=e.target.closest('[data-grpart]');if(p){gearForm({id:'',t:'item',pub:true,st:'on',cat:'cpu',pc:p.dataset.grpart});return}
    const b=e.target.closest('[data-gr]');if(b)gearForm(GEAR[b.dataset.gr])});
  $('grEdit').addEventListener('change',async e=>{if(!e.target.matches('[data-grimg]')||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    $('grMsg').textContent='上傳中…';
    const G=FW.up($('grF'),'img');try{const b=await shrink(e.target.files[0],{ratio:1,max:1200,title:'裁切裝備照片（正方形）'});const up=await A.upload(FW.fileOf(b,'gear'));if(!G.ok())return;
      $('grF').querySelector('[name="img"]').value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('grMsg').textContent='已上傳，記得按存檔'}
    catch(x){if(!G.ok())return;console.warn(x);$('grMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}finally{G.end()}e.target.value=''});
  $('grEdit').addEventListener('click',async e=>{if(e.target.id==='grX'){$('grEdit').innerHTML='';return}
    if(e.target.id==='grDel'){const id=$('grF').dataset.id;const n=Object.values(GEAR).filter(x=>x.pc===id).length;
      if(!twoStep(e.target,n?`確定刪除？底下 ${n} 個零件會改放器材架`:'確定刪除？'))return;
      try{const r=db.doc('gear/'+id);await FW.tm?.snap(r,'刪除');await r.delete();$('grEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('grEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target);const t=e.target.dataset.t;const d={id:e.target.dataset.id||newId('gr'),t};
    for(const f of GRF){if(f.item&&t==='pc')continue;if(f.type==='check')d[f.k]=F.has(f.k);else if(f.type==='number')d[f.k]=+F.get(f.k)||0;else d[f.k]=String(F.get(f.k)||'').trim()}
    d.img=String(F.get('img')||'');if(F.get('mov')&&!F.has('movoff'))d.mov=String(F.get('mov'));
    if(!d.n){$('grMsg').textContent='請填名稱';return}
    if(d.yr&&!/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(d.yr)){$('grMsg').textContent='入手年份請填 2024 或 2024-03 這種格式';return}
    if(d.ofy&&!/^\d{4}(-(0[1-9]|1[0-2]))?$/.test(d.ofy)){$('grMsg').textContent='退役年份請填 2025 或 2025-08 這種格式';return}
    if(d.yr&&d.ofy&&d.ofy.slice(0,4)<d.yr.slice(0,4)){$('grMsg').textContent='退役年份比入手還早，請再檢查一下';return}
    if(await save(db.doc('gear/'+d.id),moClean({...d,...moRead(e.target)}),(t==='pc'?'主機':'裝備')+'已存檔，約 3 分鐘後會更新到網站'))$('grEdit').innerHTML=''})}
