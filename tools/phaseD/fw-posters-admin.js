/* 📌 定格海報牆（2027-01-01）：資料在 posters 集合，網站「博物館 → 定格海報牆」（#posters）
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId、err。
   img 正面、img2 背面（選填，有才有翻面按鈕），都不裁切；fold 摺頁（true 三折、2 對折一次，網站可以打開和合起來）；holo 雷射海報、keep 不變色的範圍（後台只保留、不提供編輯）；w h 是正面的寬高，網站排版用。
   pr 價格、shop 店家只留在後台，資料匯出不會放到網站。價格欄不要放範例金額：剛好填一樣的數字時，資料 repo 的 leak_check 會當成外洩、擋下整次匯出。 */
let POSTERS={};
const POK=[['game','遊戲'],['anime','動畫'],['movie','電影'],['live','演唱會'],['illust','插畫'],['other','其他']],POKN=Object.fromEntries(POK);
const POF=[{k:'n',label:'海報名稱（必填）',max:80,ph:'例如：某某遊戲發售紀念海報'},{k:'k',label:'類別',list:POK},{k:'ser',label:'作品或活動（選填）',max:80,ph:'例如：遊戲、動畫或演唱會名稱'},
  {k:'who',label:'收藏者',list:[['','不顯示'],['l','珞珞'],['n','諾琳'],['b','兩個人']]},{k:'dt',label:'入手日期（可以只填年或年月）',max:10,ph:'2026-11-08、2026-11 或 2026'},
  {k:'size',label:'尺寸（選填）',max:30,ph:'例如：B2、A3、51×73 公分'},{k:'order',label:'排序（數字小的在前）',type:'number'},
  {k:'fold',label:'摺頁（正面放外側攤開、背面放內側攤開）',list:[['','不是摺頁'],['2','對折一次，可以開合'],['3','三折，可以開合']]},
  {k:'shop',label:'🔒 店家（不會上網站）',max:80},{k:'pr',label:'🔒 價格（不會上網站）',max:30},
  {k:'story',label:'入手故事（會公開）',type:'textarea',full:1,max:1500,ph:'在哪裡遇到它、為什麼喜歡…'},{k:'bt',label:'沒有背面照時，翻過去看到的一段話（選填）',type:'textarea',full:1,max:200,ph:'例如：捨不得拆，所以背面長怎樣還不知道'},{k:'pub',label:'公開到網站',type:'check'},{k:'holo',label:'雷射海報，轉動時會變色',type:'check'}];
const poSort=(a,b)=>(+a.order||0)-(+b.order||0)||String(b.dt||'').localeCompare(String(a.dt||''))||String(a.id).localeCompare(String(b.id));
function renderPosters(){const A=Object.values(POSTERS).sort(poSort);
  $('poList').innerHTML=A.length?`<div class="pphg">${A.map(p=>`<button class="card petc" type="button" data-poe="${esc(p.id)}"><div class="ph" ${bg(p.img)} style="aspect-ratio:3/4;background-size:contain;background-repeat:no-repeat">${p.img?'':'📌'}</div><b>${esc(p.n||'未命名')}</b><span>${esc([POKN[p.k],p.dt].filter(Boolean).join('・'))}${p.img2?'・正反兩面':''}${p.img?'':'・⚠️ 還沒有正面照'}${p.pub===true?'':'・不公開'}</span></button>`).join('')}</div>`
    :'<p class="note">牆上還沒有海報，按「＋ 新增海報」開始。</p>'}
function posterForm(p){p=p||{id:'',pub:true,k:'game',order:Object.values(POSTERS).reduce((m,x)=>Math.max(m,+x.order||0),0)+1};
  const fld=f=>{const val=f.k==='fold'?(p.fold===true?'3':p.fold===2?'2':''):p[f.k]??'',lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check')return `<label class="ck" style="display:flex;align-items:center;gap:8px"><input type="checkbox" style="width:22px;height:22px;flex:none;margin:0" name="${f.k}"${val===true?' checked':''}> ${esc(f.label)}</label>`;
    if(f.type==='textarea')return `<label class="full" style="grid-column:1/-1">${lab}<textarea name="${f.k}" maxlength="${f.max}" placeholder="${esc(f.ph)}">${esc(val)}</textarea></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  const pic=(k,t)=>`<div style="display:grid;gap:6px;width:150px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer"><div class="ph" data-poph="${k}" style="aspect-ratio:3/4;border:2px solid var(--line);border-radius:8px;background:var(--bg) center/contain no-repeat;display:grid;place-items:center">${p[k]?'':'📷'}</div><span class="note" style="margin:0">${t}</span><input type="file" accept="image/*" data-poimg="${k}" hidden></label><button class="btn" type="button" data-pox="${k}"${p[k]?'':' style="display:none"'}>移除</button><input type="hidden" name="${k}" value="${esc(p[k]||'')}"></div>`;
  $('poEdit').innerHTML=`<form class="card" id="poF" data-id="${esc(p.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${p.id?'編輯':'新增'}海報</h3>
    <div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px">${pic('img','正面（必填，不裁切）')}${pic('img2','背面（選填，有放才能翻面）')}<input type="hidden" name="w" value="${esc(p.w||'')}"><input type="hidden" name="h" value="${esc(p.h||'')}"><input type="hidden" name="keep" value="${esc(p.keep||'')}"><p class="note" style="margin:0;flex:1;min-width:200px">照片請先裁到海報邊緣再上傳，貼在牆上才不會帶到桌面或地板。直式、橫式都可以。</p></div>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${POF.map(fld).join('')}</div>
    <p class="note" id="poMsg" role="status"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="poX">取消</button>${p.id?'<button class="btn" type="button" id="poDel">刪除</button>':''}</div></form>`;
  for(const k of ['img','img2'])if(p[k])$('poF').querySelector(`[data-poph="${k}"]`).style.backgroundImage=`url('${blob(p[k])}')`;
  $('poF').scrollIntoView({block:'start',behavior:'smooth'})}
function startPosters(){if(!$('poList'))return;db.collection('posters').onSnapshot(s=>{POSTERS={};s.docs.forEach(d=>POSTERS[d.id]=d.data());renderPosters()},err);
  $('poNew').addEventListener('click',()=>posterForm());
  $('poList').addEventListener('click',e=>{const b=e.target.closest('[data-poe]');if(b)posterForm(POSTERS[b.dataset.poe])});
  const msg=t=>{const m=$('poMsg');if(m)m.textContent=t};
  const setImg=(F,k,id,url)=>{const ph=F.querySelector(`[data-poph="${k}"]`);F.elements[k].value=id;ph.style.backgroundImage=url?`url('${url}')`:'none';ph.textContent=id?'':'📷';F.querySelector(`[data-pox="${k}"]`).style.display=id?'':'none'};
  $('poEdit').addEventListener('change',async e=>{const k=e.target.dataset.poimg,file=e.target.files?.[0];if(!k||!file)return;e.target.value='';
    const F=$('poF'),A=await getAssets();if(!A){msg('這個帳號不能上傳照片（需要編輯權限）');toast('這個帳號不能上傳照片（需要編輯權限）');return}
    const G=FW.up(F,k);try{msg('上傳中…');const b=await shrink(file,{max:1600}),m=await createImageBitmap(b);const up=await A.upload(FW.fileOf(b,'poster'));if(!G.ok())return;
      setImg(F,k,up.id,URL.createObjectURL(b));if(k==='img'){F.elements.w.value=m.width;F.elements.h.value=m.height}msg((k==='img'?'正面':'背面')+'已上傳，記得按存檔')}
    catch(x){if(!G.ok())return;console.warn(x);const t=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'');msg(t);toast(t)}finally{G.end()}});
  $('poEdit').addEventListener('click',async e=>{const x=e.target.dataset.pox;
    if(x){FW.upOff($('poF'),x);setImg($('poF'),x,'','');msg('已移除，記得按存檔');return}
    if(e.target.id==='poX'){$('poEdit').innerHTML='';return}
    if(e.target.id==='poDel'){if(!twoStep(e.target,'確定刪除這張海報？'))return;
      try{const r=db.doc('posters/'+$('poF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('poEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('poEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target),d={id:e.target.dataset.id||newId('po')};
    for(const f of POF)d[f.k]=f.type==='check'?F.has(f.k):f.type==='number'?+F.get(f.k)||0:String(F.get(f.k)||'').trim();
    for(const k of ['img','img2'])d[k]=String(F.get(k)||'');for(const k of ['w','h'])d[k]=Math.round(+F.get(k)||0);d.fold=d.fold==='3'?true:d.fold==='2'?2:false;if(F.get('keep'))d.keep=String(F.get('keep'));
    d.dt=d.dt.replace(/[/.]/g,'-').replace(/-(\d)(?=-|$)/g,'-0$1');
    if(!d.n){msg('請填海報名稱');return}
    if(!d.img){msg('請上傳正面照片');return}
    if(d.dt&&!/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/.test(d.dt)){msg('入手日期請寫成 2026-11-08、2026-11 或 2026');return}
    if(await save(db.doc('posters/'+d.id),d,d.pub?'海報已存檔，約 3 分鐘後會更新到網站':'已存檔；沒勾公開，所以不會上網站'))$('poEdit').innerHTML=''})}
