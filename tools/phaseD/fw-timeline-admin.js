/* ⏳ 伍輪編年表（2026-12-19）：資料在 timeline 集合，網站「博物館 → 伍輪編年表」（#timeline）
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   一筆＝一個里程碑標本：d 日期（YYYY、YYYY-MM 或 YYYY-MM-DD）t 標題 x 說明 k 分類 who e 圖示 star 重要 img 照片（4:3） link 連結 order pub。
   k：site 網站／channel 頻道／life 生活紀念／event 聯動活動。這個集合沒有私人欄位，全部會上網站（pub=false 的不會）。 */
let TLS={};
const TLK=[['site','網站'],['channel','頻道'],['event','聯動活動'],['life','生活紀念']];
const TLKI={site:'🌐',channel:'📺',event:'🎉',life:'💞'}; // 沒有照片時的圖示
const TLKN=Object.fromEntries(TLK);
const TLF=[{k:'d',label:'日期（YYYY、YYYY-MM 或 YYYY-MM-DD）',max:10,ph:'例如：2020-11-08，只知道年份就填 2022'},
  {k:'t',label:'標題',max:60,ph:'例如：珞珞初次開台'},
  {k:'k',label:'分類',list:TLK},{k:'who',label:'誰的',list:[['','伍輪（不分人）'],['l','珞珞'],['n','諾琳'],['b','兩人一起']]},
  {k:'e',label:'標本瓶裡的圖示（一個 emoji，選填）',max:4,ph:'例如：🎂'},
  {k:'x',label:'說明',type:'textarea',full:1,max:600,ph:'發生了什麼、當時的心情…'},
  {k:'link',label:'相關連結（https 開頭，選填）',max:300,full:1,ph:'例如精華片段、公告貼文'},
  {k:'star',label:'⭐ 重要里程碑（瓶子會比較大）',type:'check',def:false},
  {k:'order',label:'同一天的排序（數字小的在前）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
const TLD=/^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;
const tlSort=(a,b)=>String(b.d||'').localeCompare(String(a.d||''))||(+a.order||0)-(+b.order||0)||String(a.t).localeCompare(String(b.t));
function renderTimeline(){const A=Object.values(TLS).sort(tlSort),Y={};
  A.forEach(x=>{const y=String(x.d||'').slice(0,4)||'未填日期';(Y[y]=Y[y]||[]).push(x)});
  const row=x=>`<button class="card" type="button" data-tl="${esc(x.id)}" style="display:grid;grid-template-columns:48px 1fr;gap:10px;align-items:center;text-align:left;width:100%;cursor:pointer;margin:0 0 6px">
    <span style="font-size:28px;text-align:center">${esc(x.e||(TLKI[x.k]||'🌐'))}</span>
    <span><b>${x.star?'⭐ ':''}${esc(x.t||'未命名')}</b><br><small class="note" style="margin:0">${esc([x.no,x.d,(TLKN[x.k]||''),{l:'珞珞',n:'諾琳',b:'兩人'}[x.who]].filter(Boolean).join('・'))}${x.pub===false?'・不公開':''}</small></span></button>`;
  const ys=Object.keys(Y).sort().reverse();
  $('tlList').innerHTML=ys.length?ys.map(y=>`<h3 style="margin:16px 0 8px">${esc(y)} <small class="note">${Y[y].length} 件</small></h3>${Y[y].map(row).join('')}`).join('')
    :'<p class="note">還沒有標本，按「＋ 新增里程碑」開始。</p>'}
function tlForm(x){x=x||{id:'',pub:true,k:'channel'};
  const fld=f=>{const val=x[f.k]??'';const lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check'){const on=f.def===false?val===true:val!==false;return `<label class="ck"><input type="checkbox" name="${f.k}"${on?' checked':''}> ${esc(f.label)}</label>`}
    if(f.type==='textarea')return `<label class="full">${lab}<textarea name="${f.k}" maxlength="${f.max}"${f.ph?` placeholder="${esc(f.ph)}"`:''}>${esc(val)}</textarea></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${f.full?' class="full"':''}>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  $('tlEdit').innerHTML=`<form class="card" id="tlF" data-id="${esc(x.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${x.id?'編輯':'新增'}里程碑</h3>
    <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:160px"><div class="ph" ${bg(x.img)}>${x.img?'':'📷'}</div><span class="note" style="margin:0">照片（選填，裁成 4:3）</span><input type="file" accept="image/*" data-tlimg hidden></label><input type="hidden" name="img" value="${esc(x.img||'')}">
    <p class="note" style="margin:0;flex:1;min-width:200px">每筆里程碑在網站上是一個標本瓶，依年份埋在不同的地層裡。只知道年份或月份也可以，日期填 2022 或 2022-05 就好。照片可以放截圖或紀念照。${x.img?'<br><button class="btn" type="button" id="tlNoImg" style="margin-top:6px">移除照片</button>':''}</p></div>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${TLF.map(fld).join('')}</div>
    <p class="note" id="tlMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="tlX">取消</button>${x.id?'<button class="btn" type="button" id="tlDel">刪除</button>':''}</div></form>`;
  $('tlF').scrollIntoView({block:'start',behavior:'smooth'})}
function startTimeline(){if(!$('tlList'))return;db.collection('timeline').onSnapshot(s=>{TLS={};s.docs.forEach(d=>TLS[d.id]=d.data());renderTimeline()},err);
  $('tlNew').addEventListener('click',()=>tlForm());
  $('tlList').addEventListener('click',e=>{const b=e.target.closest('[data-tl]');if(b)tlForm(TLS[b.dataset.tl])});
  $('tlEdit').addEventListener('change',async e=>{if(!e.target.matches('[data-tlimg]')||!e.target.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
    $('tlMsg').textContent='上傳中…';
    const G=FW.up($('tlF'),'img');try{const b=await shrink(e.target.files[0],{ratio:4/3,max:1200,title:'裁切照片（4:3）'});const up=await A.upload(FW.fileOf(b,'tl'));if(!G.ok())return;
      $('tlF').querySelector('[name="img"]').value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('tlMsg').textContent='已上傳，記得按存檔'}
    catch(x){if(!G.ok())return;console.warn(x);$('tlMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}finally{G.end()}e.target.value=''});
  $('tlEdit').addEventListener('click',async e=>{if(e.target.id==='tlX'){$('tlEdit').innerHTML='';return}
    if(e.target.id==='tlNoImg'){const f=$('tlF');FW.upOff(f,'img');f.querySelector('[name="img"]').value='';const ph=f.querySelector('.pthumb .ph');ph.style.backgroundImage='';ph.textContent='📷';e.target.remove();$('tlMsg').textContent='照片已移除，記得按存檔';return}
    if(e.target.id==='tlDel'){if(!twoStep(e.target,'確定刪除這個里程碑？'))return;
      try{const r=db.doc('timeline/'+$('tlF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('tlEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('tlEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target);const d={id:e.target.dataset.id||newId('tl')};
    for(const f of TLF){if(f.type==='check')d[f.k]=F.has(f.k);else if(f.type==='number')d[f.k]=+F.get(f.k)||0;else d[f.k]=String(F.get(f.k)||'').trim()}
    d.img=String(F.get('img')||'');
    if(!d.t){$('tlMsg').textContent='請填標題';return}
    if(!TLD.test(d.d)){$('tlMsg').textContent='日期請填 2022、2022-05 或 2022-05-20 這種格式';return}
    if(d.link&&!/^https:\/\//.test(d.link)){$('tlMsg').textContent='連結請用 https:// 開頭';return}
    // 標本編號存下來就不再變（改日期、補登更早的事都一樣）；新的接在那一年最大號後面
    const old=TLS[d.id]?.no,y=d.d.slice(0,4);d.no=/^FW-\d{4}-\d{3,}$/.test(old||'')?old:`FW-${y}-${String(Math.max(0,...Object.values(TLS).map(x=>{const m=/^FW-(\d{4})-(\d{3,})$/.exec(x.no||'');return m&&m[1]===y?+m[2]:0}))+1).padStart(3,'0')}`;
    if(await save(db.doc('timeline/'+d.id),d,'里程碑已存檔，約 3 分鐘後會更新到網站'))$('tlEdit').innerHTML=''})}
