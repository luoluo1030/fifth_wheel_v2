/* 🛒 館長想入手（2026-12-23）：資料在 want 集合，網站「博物館 → 館長想入手」（#want）和博物館遊戲珍品館的許願櫃共用
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   n 名稱 k 類別 why 想要的理由 lv 想要程度 1～3 st(want 想要／save 存錢中／got 已入手) link 商品連結 img 照片（不裁切）order pub
   pr 價格、shop 店家只留在後台，資料匯出不會放到網站。價格欄不要放範例金額：剛好填一樣的數字時，資料 repo 的 leak_check 會當成外洩、擋下整次匯出。 */
let WANTS={};
const WTK=[['game','遊戲'],['vinyl','黑膠'],['card','卡牌'],['toy','盒玩模型'],['book','書'],['gear','裝備'],['wear','穿搭'],['other','其他']];
const WTKI={game:'🎮',vinyl:'💿',card:'🃏',toy:'🧸',book:'📚',gear:'🎙',wear:'👗',other:'🎁'}; // 沒有照片時的圖示
const WTKN=Object.fromEntries(WTK),WTS=[['want','想要'],['save','存錢中'],['got','已入手'],['drop','撤回申請']],WTSN=Object.fromEntries(WTS);
const WTF=[{k:'n',label:'名稱',max:80,ph:'例如：想收的那台掌機'},{k:'k',label:'類別',list:WTK},
  {k:'st',label:'狀態（已入手排最後，撤回的收進抽屜）',list:WTS},{k:'lv',label:'想要程度',list:[['1','★ 有緣再說'],['2','★★ 很想要'],['3','★★★ 非要不可']]},
  {k:'ask',label:'申請日期',type:'date'},{k:'gotd',label:'入手日期（改成已入手時自動填今天）',type:'date'},
  {k:'col',label:'對應的館藏（已入手才用；先選類別，再打名稱挑）',max:160,ph:'還沒建檔就空著，網站會寫「整理中」'},
  {k:'dropd',label:'撤回日期（改成撤回時自動填今天）',type:'date'},{k:'dropx',label:'撤回原因（會公開；重新申請後也會留著）',max:200,ph:'例如：家裡真的放不下'},
  {k:'link',label:'商品連結（選填，會公開）',max:500,ph:'https://'},{k:'order',label:'排序（數字小的在前）',type:'number'},
  {k:'shop',label:'🔒 店家（不會上網站）',max:80},{k:'pr',label:'🔒 價格（不會上網站）',max:30},
  {k:'why',label:'想要的理由',type:'textarea',full:1,max:300},{k:'pub',label:'公開到網站和博物館',type:'check'}];
/* 館藏清單：跟類別同一館。欄位裡顯示「名稱（編號）」，存檔只存編號 */
const WTC={toy:()=>Object.values(TOYS).map(x=>[x.id,x.n]),vinyl:()=>Object.entries(VIN).map(([k,x])=>[x.id||k,x.t]),card:()=>Object.values(CARDS).map(x=>[x.id,[x.n,x.no].filter(Boolean).join(' ')]),book:()=>Object.values(BOOKS).map(x=>[x.id,x.n]),
  gear:()=>Object.values(GEAR).map(x=>[x.id,x.mdl||x.n]),wear:()=>Object.values(OUTFITS).map(x=>[x.id,[x.d,x.t].filter(Boolean).join(' ')]),game:()=>GL.map(g=>[String(g[0]),GN[g[0]]||g[1]])};
const wtcList=k=>{try{return (WTC[k]?.()||[]).filter(x=>x[0])}catch(e){return[]}};
const wtcId=v=>{const m=/（([\w-]+)）\s*$/.exec(v);return m?m[1]:v.trim()};
const wtSort=(a,b)=>({got:1,drop:2}[a.st]||0)-({got:1,drop:2}[b.st]||0)||(+a.order||0)-(+b.order||0)||(+b.lv||1)-(+a.lv||1)||String(a.n).localeCompare(String(b.n));
function renderWants(){const A=Object.values(WANTS).sort(wtSort);
  $('wtList').innerHTML=A.length?`<div class="pphg">${A.map(t=>`<button class="card petc" type="button" data-wt="${esc(t.id)}"><div class="ph" ${bg(t.img)} style="aspect-ratio:1">${t.img?'':(WTKI[t.k]||'🎁')}</div><b>${esc(t.n||'未命名')}</b><span>${'★'.repeat(+t.lv||1)}・${WTSN[t.st]||'想要'}${t.pub===true?'':'・不公開'}</span></button>`).join('')}</div>`
    :'<p class="note">清單還是空的，按「＋ 新增想入手的東西」開始。</p>'}
function wantForm(t){t=t||{id:'',pub:true,k:'game',st:'want',lv:2,ask:tpeDay(),order:Object.values(WANTS).reduce((m,x)=>Math.max(m,+x.order||0),0)+1};
  const cols=wtcList(t.k),cn=cols.find(x=>String(x[0])===String(t.col));
  const fld=f=>{const val=f.k==='col'&&t.col?`${cn?cn[1]:'找不到這件'}（${t.col}）`:t[f.k]??'',lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check')return `<label class="ck" style="display:flex;align-items:center;gap:8px"><input type="checkbox" style="width:22px;height:22px;flex:none;margin:0" name="${f.k}"${val===true?' checked':''}> ${esc(f.label)}</label>`;
    if(f.type==='textarea')return `<label class="full" style="grid-column:1/-1">${lab}<textarea name="${f.k}" maxlength="${f.max}" placeholder="為什麼想要它？">${esc(val)}</textarea></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label>${lab}<input name="${f.k}"${f.k==='col'?' list="wtcl"':''} type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  $('wtEdit').innerHTML=`<form class="card" id="wtF" data-id="${esc(t.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${t.id?'編輯':'新增'}想入手的東西</h3>
    <div style="display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap;margin-bottom:12px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:140px"><div class="ph" ${bg(t.img)} style="aspect-ratio:1;border:2px solid var(--line);border-radius:10px;background:var(--bg) center/contain no-repeat;display:grid;place-items:center">${t.img?'':'📷'}</div><span class="note" style="margin:0">照片（選填，不裁切）</span><input type="file" accept="image/*" data-wtimg hidden></label><button class="btn" type="button" id="wtImgX"${t.img?'':' style="display:none"'}>移除照片</button><input type="hidden" name="img" value="${esc(t.img||'')}"></div>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${WTF.map(fld).join('')}</div><datalist id="wtcl">${cols.map(([i,n])=>`<option value="${esc(n)}（${esc(i)}）">`).join('')}</datalist>
    <p class="note" id="wtMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="wtX">取消</button>${t.id?'<button class="btn" type="button" id="wtDel">刪除</button>':''}</div></form>`;
  const ph=$('wtF').querySelector('.ph');if(t.img)ph.style.backgroundImage=`url('${blob(t.img)}')`;
  $('wtF').scrollIntoView({block:'start',behavior:'smooth'})}
function startWants(){if(!$('wtList'))return;db.collection('want').onSnapshot(s=>{WANTS={};s.docs.forEach(d=>WANTS[d.id]=d.data());renderWants()},err);
  $('wtNew').addEventListener('click',()=>wantForm());
  $('wtList').addEventListener('click',e=>{const b=e.target.closest('[data-wt]');if(b)wantForm(WANTS[b.dataset.wt])});
  const msg=t=>{const m=$('wtMsg');if(m)m.textContent=t};
  const setImg=id=>{const f=$('wtF'),ph=f.querySelector('.ph');f.querySelector('[name="img"]').value=id;ph.style.backgroundImage=id?`url('${blob(id)}')`:'none';ph.textContent=id?'':'📷';$('wtImgX').style.display=id?'':'none'};
  $('wtEdit').addEventListener('change',e=>{const f=$('wtF').elements;if(e.target.name==='k'){f.col.value='';$('wtcl').innerHTML=wtcList(e.target.value).map(([i,n])=>`<option value="${esc(n)}（${esc(i)}）">`).join('')}
    if(e.target.name==='st'){if(f.st.value==='got'&&!f.gotd.value)f.gotd.value=tpeDay();if(f.st.value==='drop'&&!f.dropd.value)f.dropd.value=tpeDay()}});
  $('wtEdit').addEventListener('change',async e=>{if(!e.target.matches('[data-wtimg]')||!e.target.files?.[0])return;
    const form=$('wtF'),A=await getAssets();if(!A){toast('這個帳號不能上傳（需要編輯權限）');return}
    const G=FW.up(form,'img');try{msg('上傳中…');const b=await shrink(e.target.files[0],{max:1200});const up=await A.upload(FW.fileOf(b,'want'));if(!G.ok())return;setImg(up.id);msg('已上傳，記得按存檔')}
    catch(x){if(!G.ok())return;console.warn(x);msg(x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||''))}finally{G.end()}e.target.value=''});
  $('wtEdit').addEventListener('click',async e=>{if(e.target.id==='wtX'){$('wtEdit').innerHTML='';return}
    if(e.target.id==='wtImgX'){FW.upOff($('wtF'),'img');setImg('');msg('已移除，記得按存檔');return}
    if(e.target.id==='wtDel'){if(!twoStep(e.target,'確定刪除？'))return;
      try{const r=db.doc('want/'+$('wtF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('wtEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('wtEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target),d={id:e.target.dataset.id||newId('wt'),img:String(F.get('img')||'')};
    for(const f of WTF)d[f.k]=f.type==='check'?F.has(f.k):f.type==='number'||f.k==='lv'?+F.get(f.k)||0:String(F.get(f.k)||'').trim();
    if(!d.n){msg('請填名稱');return}
    d.col=wtcId(d.col);if(d.col&&!wtcList(d.k).some(x=>String(x[0])===d.col)){msg('找不到這件館藏，請從清單裡挑，或先空著');return}
    if(d.ask&&d.gotd&&d.gotd<d.ask){msg('入手日期不能比申請日期早');return}
    if(d.link&&!/^https:\/\//.test(d.link)){msg('商品連結要是 https:// 開頭的網址');return}
    if(await save(db.doc('want/'+d.id),d,'已存檔，約 3 分鐘後會更新到網站和博物館'))$('wtEdit').innerHTML=''})}
