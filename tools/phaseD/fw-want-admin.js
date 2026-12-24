/* 🛒 館長想入手（2026-12-23）：資料在 want 集合，網站「博物館 → 館長想入手」（#want）和博物館遊戲珍品館的許願櫃共用
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   n 名稱 k 類別 why 想要的理由 lv 想要程度 1～3 st(want 想要／save 存錢中／got 已入手) link 商品連結 img 照片（不裁切）order pub
   pr 價格、shop 店家只留在後台，資料匯出不會放到網站。價格欄不要放範例金額：剛好填一樣的數字時，資料 repo 的 leak_check 會當成外洩、擋下整次匯出。 */
let WANTS={};
const WTK=[['game','🎮 遊戲'],['vinyl','💿 黑膠'],['card','🃏 卡牌'],['toy','🧸 盒玩模型'],['book','📚 書'],['gear','🎙 裝備'],['wear','👗 穿搭'],['other','🎁 其他']];
const WTKN=Object.fromEntries(WTK),WTS=[['want','想要'],['save','存錢中'],['got','已入手']],WTSN=Object.fromEntries(WTS);
const WTF=[{k:'n',label:'名稱',max:80,ph:'例如：想收的那台掌機'},{k:'k',label:'類別',list:WTK},
  {k:'st',label:'狀態（已入手的會排到最後）',list:WTS},{k:'lv',label:'想要程度',list:[['1','★ 有緣再說'],['2','★★ 很想要'],['3','★★★ 非要不可']]},
  {k:'link',label:'商品連結（選填，會公開）',max:500,ph:'https://'},{k:'order',label:'排序（數字小的在前）',type:'number'},
  {k:'shop',label:'🔒 店家（不會上網站）',max:80},{k:'pr',label:'🔒 價格（不會上網站）',max:30},
  {k:'why',label:'想要的理由',type:'textarea',full:1,max:300},{k:'pub',label:'公開到網站和博物館',type:'check'}];
const wtSort=(a,b)=>(a.st==='got')-(b.st==='got')||(+a.order||0)-(+b.order||0)||(+b.lv||1)-(+a.lv||1)||String(a.n).localeCompare(String(b.n));
function renderWants(){const A=Object.values(WANTS).sort(wtSort);
  $('wtList').innerHTML=A.length?`<div class="pphg">${A.map(t=>`<button class="card petc" type="button" data-wt="${esc(t.id)}"><div class="ph" ${bg(t.img)} style="aspect-ratio:1">${t.img?'':(WTKN[t.k]||'🎁').split(' ')[0]}</div><b>${esc(t.n||'未命名')}</b><span>${'★'.repeat(+t.lv||1)}・${WTSN[t.st]||'想要'}${t.pub===true?'':'・不公開'}</span></button>`).join('')}</div>`
    :'<p class="note">清單還是空的，按「＋ 新增想入手的東西」開始。</p>'}
function wantForm(t){t=t||{id:'',pub:true,k:'game',st:'want',lv:2,order:Object.values(WANTS).reduce((m,x)=>Math.max(m,+x.order||0),0)+1};
  const fld=f=>{const val=t[f.k]??'',lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check')return `<label class="ck" style="display:flex;align-items:center;gap:8px"><input type="checkbox" style="width:22px;height:22px;flex:none;margin:0" name="${f.k}"${val===true?' checked':''}> ${esc(f.label)}</label>`;
    if(f.type==='textarea')return `<label class="full" style="grid-column:1/-1">${lab}<textarea name="${f.k}" maxlength="${f.max}" placeholder="為什麼想要它？">${esc(val)}</textarea></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  $('wtEdit').innerHTML=`<form class="card" id="wtF" data-id="${esc(t.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${t.id?'編輯':'新增'}想入手的東西</h3>
    <div style="display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap;margin-bottom:12px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:140px"><div class="ph" ${bg(t.img)} style="aspect-ratio:1;border:2px solid var(--line);border-radius:10px;background:var(--bg) center/contain no-repeat;display:grid;place-items:center">${t.img?'':'📷'}</div><span class="note" style="margin:0">照片（選填，不裁切）</span><input type="file" accept="image/*" data-wtimg hidden></label><button class="btn" type="button" id="wtImgX"${t.img?'':' style="display:none"'}>移除照片</button><input type="hidden" name="img" value="${esc(t.img||'')}"></div>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${WTF.map(fld).join('')}</div>
    <p class="note" id="wtMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="wtX">取消</button>${t.id?'<button class="btn" type="button" id="wtDel">刪除</button>':''}</div></form>`;
  const ph=$('wtF').querySelector('.ph');if(t.img)ph.style.backgroundImage=`url('${blob(t.img)}')`;
  $('wtF').scrollIntoView({block:'start',behavior:'smooth'})}
function startWants(){if(!$('wtList'))return;db.collection('want').onSnapshot(s=>{WANTS={};s.docs.forEach(d=>WANTS[d.id]=d.data());renderWants()},err);
  $('wtNew').addEventListener('click',()=>wantForm());
  $('wtList').addEventListener('click',e=>{const b=e.target.closest('[data-wt]');if(b)wantForm(WANTS[b.dataset.wt])});
  const msg=t=>{const m=$('wtMsg');if(m)m.textContent=t};
  const setImg=id=>{const f=$('wtF'),ph=f.querySelector('.ph');f.querySelector('[name="img"]').value=id;ph.style.backgroundImage=id?`url('${blob(id)}')`:'none';ph.textContent=id?'':'📷';$('wtImgX').style.display=id?'':'none'};
  $('wtEdit').addEventListener('change',async e=>{if(!e.target.matches('[data-wtimg]')||!e.target.files?.[0])return;
    const form=$('wtF'),A=await getAssets();if(!A){toast('這個帳號不能上傳（需要編輯權限）');return}
    const G=FW.up(form,'img');try{msg('上傳中…');const b=await shrink(e.target.files[0],{max:1200});const up=await A.upload(FW.fileOf(b,'want'));if(!G.ok())return;setImg(up.id);msg('已上傳，記得按存檔')}
    catch(x){if(!G.ok())return;console.warn(x);msg(x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||''))}finally{G.end()}e.target.value=''});
  $('wtEdit').addEventListener('click',async e=>{if(e.target.id==='wtX'){$('wtEdit').innerHTML='';return}
    if(e.target.id==='wtImgX'){setImg('');msg('已移除，記得按存檔');return}
    if(e.target.id==='wtDel'){if(!twoStep(e.target,'確定刪除？'))return;
      try{const r=db.doc('want/'+$('wtF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('wtEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('wtEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target),d={id:e.target.dataset.id||newId('wt'),img:String(F.get('img')||'')};
    for(const f of WTF)d[f.k]=f.type==='check'?F.has(f.k):f.type==='number'||f.k==='lv'?+F.get(f.k)||0:String(F.get(f.k)||'').trim();
    if(!d.n){msg('請填名稱');return}
    if(d.link&&!/^https:\/\//.test(d.link)){msg('商品連結要是 https:// 開頭的網址');return}
    if(await save(db.doc('want/'+d.id),d,'已存檔，約 3 分鐘後會更新到網站和博物館'))$('wtEdit').innerHTML=''})}
