/* 🧸 微奢收藏櫃（2026-12-19）：資料在 toys 集合，網站「博物館 → 微奢收藏櫃」（#toys）
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast、twoStep、newId。
   一筆＝一件展品：n 名稱 k(blind 盒玩／fig 模型／gacha 扭蛋) ser 系列 br 品牌 no 款號 sec 隱藏款 sc 比例 sz 尺寸 who got story order pub
   照片：img 主照片（裁 1:1）；spin 多視角 4 格 [正面,右側,背面,左側]（空格 ''，不裁切）；glb 3D 模型（.glb，上限 15MB）；ph 實拍照（最多 6 張，不裁切，2026-12-25）。
   網站展示台的順序：多角度 → 3D → 照片（ph），沒有的不出現；主照片只當櫥窗封面，三種都沒有時才放上展示台。
   2026-12-20 先拿掉 3D（怕被下載去列印），同一天晚上使用者決定恢復，所以提醒上傳減面的展示版。
   pr 入手價格、shop 購入店家只留在後台，資料匯出不會放到網站（資料 repo 的 leak_check 也會擋）。 */
let TOYS={};
const TSFACE=['正面','右側','背面','左側'];  // 多視角固定 4 格（2026-12-20），spin=[正面,右側,背面,左側]，空格存 ''
const TSPH=6;  // 實拍照張數上限，跟資料 repo export_public.py 的 ts() 一致
const tsPh=a=>(Array.isArray(a)?a:[]).filter(x=>typeof x==='string'&&x).slice(0,TSPH);
const TSK=[['blind','盒玩'],['fig','模型'],['gacha','扭蛋']];
const TSKI={blind:'🎁',fig:'🗿',gacha:'🥚'}; // 沒有照片時的圖示
const TSKN=Object.fromEntries(TSK);
const TSF=[{k:'n',label:'名稱',max:80,ph:'例如：獨角獸、機甲 01'},{k:'k',label:'類型',list:TSK},
  {k:'ser',label:'系列（同系列會放同一層櫃子）',max:80,ph:'例如：森林小動物'},{k:'br',label:'品牌',max:60,ph:'例如：POP MART、BANDAI'},
  {k:'no',label:'款號（選填）',max:30,ph:'例如：No.3、隱藏款、稀有色'},{k:'sec',label:'★ 隱藏款／稀有款（網站會發金光）',type:'check',def:false},
  {k:'tot',label:'這個系列全部幾款（同系列填一件就好）',type:'number'},{k:'hid',label:'其中隱藏款幾款',type:'number'},{k:'qty',label:'這一款共有幾件（重複入手才填）',type:'number'},
  {k:'sc',label:'比例（模型才需要）',max:20,ph:'例如：1/7、1/100、Q 版'},{k:'sz',label:'尺寸（選填）',max:30,ph:'例如：約 8 cm'},
  {k:'who',label:'收藏人',list:[['','不填'],['l','珞珞'],['n','諾琳'],['b','兩人一起']]},{k:'got',label:'入手（YYYY-MM 或 YYYY-MM-DD）',max:10,ph:'例如：2026-11'},
  {k:'shop',label:'🔒 購入店家（不會上網站）',max:80},{k:'pr',label:'🔒 入手價格（不會上網站）',max:30,ph:'例如：NT$350'},
  {k:'story',label:'收藏故事',type:'textarea',full:1,max:800},{k:'order',label:'同一層的排序（數字小的在前）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
const tsSort=(a,b)=>(+a.order||0)-(+b.order||0)||String(a.n).localeCompare(String(b.n));
function renderToys(){const A=Object.values(TOYS),G=new Map();
  for(const [k] of TSK)A.filter(t=>(t.k||'blind')===k).sort((a,b)=>String(a.ser||'').localeCompare(String(b.ser||''))||tsSort(a,b)).forEach(t=>{const key=k+'|'+(t.ser||'');if(!G.has(key))G.set(key,[]);G.get(key).push(t)});
  const tile=t=>`<button class="card petc" type="button" data-ts="${esc(t.id)}"><div class="ph" ${bg(t.img)} style="aspect-ratio:1">${t.img?'':(TSKI[t.k]||'🎁')}</div><b>${t.sec?'★ ':''}${esc(t.n||'未命名')}</b><span>${esc([t.no,t.glb?'3D':'',tsSpin4(t.spin).filter(Boolean).length>1?`多視角 ${tsSpin4(t.spin).filter(Boolean).length} 面`:'',tsPh(t.ph).length?`照片 ${tsPh(t.ph).length} 張`:''].filter(Boolean).join('・'))}${t.pub===false?'・不公開':''}</span></button>`;
  $('tsList').innerHTML=G.size?[...G.entries()].map(([key,T])=>{const k=key.split('|')[0],ser=key.slice(k.length+1);
    return `<h3 style="margin:16px 0 8px">${TSKN[k]}・${esc(ser||'未分系列')} <small class="note">${T.length} 件</small></h3><div class="pphg">${T.map(tile).join('')}</div>`}).join('')
    :'<p class="note">還沒有展品，按「＋ 新增展品」開始。</p>'}
const tsSpin4=a=>{const r=(Array.isArray(a)?a:[]).slice(0,4).map(x=>typeof x==='string'?x:'');while(r.length<4)r.push('');return r};
function toyForm(t){t=t||{id:'',pub:true,k:'blind',spin:[]};const spin=tsSpin4(t.spin),ph=tsPh(t.ph);
  const fld=f=>{const val=t[f.k]??'';const lab=`<span>${esc(f.label)}</span>`;
    if(f.type==='check'){const on=f.def===false?val===true:val!==false;return `<label class="ck"><input type="checkbox" name="${f.k}"${on?' checked':''}> ${esc(f.label)}</label>`}
    if(f.type==='textarea')return `<label class="full">${lab}<textarea name="${f.k}" maxlength="${f.max}" placeholder="怎麼入手的、開箱的心情、小故事…">${esc(val)}</textarea></label>`;
    if(f.list)return `<label>${lab}<select name="${f.k}">${f.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${f.full?' class="full"':''}>${lab}<input name="${f.k}" type="${f.type||'text'}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${esc(f.ph)}"`:''} value="${esc(val)}"></label>`};
  $('tsEdit').innerHTML=`<form class="card" id="tsF" data-id="${esc(t.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${t.id?'編輯':'新增'}展品</h3>
    <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px">
      <label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:140px"><div class="ph" ${bg(t.img)} style="aspect-ratio:1;border:2px solid var(--line);border-radius:10px;background:var(--bg) center/cover no-repeat;display:grid;place-items:center">${t.img?'':'📷'}</div><span class="note" style="margin:0">封面（裁成正方形；只用在櫥窗）</span><input type="file" accept="image/*" data-tsimg hidden></label><input type="hidden" name="img" value="${esc(t.img||'')}">
      <div style="flex:1;min-width:240px;display:grid;gap:10px">
        <div><b>🔄 多視角照片</b> <span class="note" style="margin:0">固定 4 格：正面、右側、背面、左側，每格放一張（不裁切，去背照片也可以）。至少放 2 格，網站上才會出現「多角度」，按 ◀ ▶ 換面；沒放的那面會跳過。</span>
          <details style="margin:4px 0"><summary class="note" style="margin:0;cursor:pointer">📸 拍攝小提示</summary><ul class="note" style="margin:4px 0 0;padding-left:18px;line-height:1.7">
            <li>展品放在轉盤（或旋轉餐盤）正中央，背景用素色紙或布，之後比較好去背。</li><li>手機固定不動（腳架或靠著書），高度和展品差不多或略高，4 張的距離和高度保持一樣。</li>
            <li>每拍一張就把展品往左轉 90 度（逆時針），依序就是正面、右側、背面、左側。</li></ul></details>
          <div id="tsSpin" style="display:grid;grid-template-columns:repeat(4,minmax(64px,92px));gap:8px;margin:6px 0">${TSFACE.map((nm,i)=>`<div style="display:grid;gap:4px;justify-items:center"><label style="cursor:pointer;width:100%"><div class="ph" style="aspect-ratio:1;width:100%;border:2px ${spin[i]?'solid':'dashed'} var(--line);border-radius:8px;background:var(--bg) center/contain no-repeat;${spin[i]?`background-image:url('${blob(spin[i])}');`:''}display:grid;place-items:center;font-size:20px">${spin[i]?'':'＋'}</div><input type="file" accept="image/*" data-tsspin="${i}" hidden></label><span class="note" style="margin:0">${nm}</span>${spin[i]?`<button type="button" class="btn" data-tsdel="${i}" style="padding:0 8px;min-height:0;font-size:12px">移除</button>`:''}</div>`).join('')}</div></div>
        <div><b>🧊 3D 模型</b> <span class="note" style="margin:0">用手機 3D 掃描 App（例如 Polycam、KIRI Engine、Luma）掃展品，匯出 <b>.glb</b> 上傳（上限 15MB）。網站上可以拖著轉、放大縮小。</span>
          <p class="note" style="margin:4px 0 0">⚠️ 建議匯出時選「低畫質／減面」的展示版，不要放原始精細檔。網站不給下載、也擋了右鍵和長按，但懂技術的人還是能抓到檔案。</p>
          <div style="margin-top:6px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label class="btn" style="cursor:pointer">${t.glb?'更換':'＋ 上傳'} .glb<input type="file" accept=".glb,model/gltf-binary" data-tsglb hidden></label><span class="note" style="margin:0">${t.glb?'✅ 已有 3D 模型':'還沒有'}</span>${t.glb?'<button class="btn" type="button" id="tsGlbClr">移除模型</button>':''}</div></div>
        <div><b>📷 實拍照</b> <span class="note" style="margin:0">之後拍到好看的照片再放就可以，最多 ${TSPH} 張、不裁切，可以一次選好幾張。有放網站上才會出現「照片」，跟封面分開。</span>
          <div id="tsPh" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,92px));gap:8px;margin:6px 0">${ph.map((a,i)=>`<div style="display:grid;gap:4px;justify-items:center"><div class="ph" style="aspect-ratio:1;width:100%;border:2px solid var(--line);border-radius:8px;background:var(--bg) center/contain no-repeat;background-image:url('${blob(a)}')"></div><button type="button" class="btn" data-tsphdel="${i}" aria-label="移除第 ${i+1} 張實拍照" style="padding:0 8px;min-height:0;font-size:12px">移除</button></div>`).join('')}${ph.length<TSPH?`<label style="cursor:pointer;width:100%"><div class="ph" style="aspect-ratio:1;width:100%;border:2px dashed var(--line);border-radius:8px;background:var(--bg);display:grid;place-items:center;font-size:20px">＋</div><input type="file" accept="image/*" multiple data-tsph aria-label="新增實拍照" hidden></label>`:''}</div></div>
      </div></div>
    <input type="hidden" name="ph" value="${esc(ph.join(','))}"><input type="hidden" name="glb" value="${esc(t.glb||'')}"><input type="hidden" name="spin" value="${esc(spin.join(','))}">
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${TSF.map(fld).join('')}</div>
    <p class="note" id="tsMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="tsX">取消</button>${t.id?'<button class="btn" type="button" id="tsDel">刪除</button>':''}</div></form>`;
  $('tsF').scrollIntoView({block:'start',behavior:'smooth'})}
function startToys(){if(!$('tsList'))return;db.collection('toys').onSnapshot(s=>{TOYS={};s.docs.forEach(d=>TOYS[d.id]=d.data());renderToys()},err);
  $('tsNew').addEventListener('click',()=>toyForm());
  $('tsList').addEventListener('click',e=>{const b=e.target.closest('[data-ts]');if(b)toyForm(TOYS[b.dataset.ts])});
  const cur=()=>{const f=$('tsF'),F=new FormData(f),o={id:f.dataset.id,img:String(F.get('img')||''),glb:String(F.get('glb')||''),spin:tsSpin4(String(F.get('spin')||'').split(',')),ph:tsPh(String(F.get('ph')||'').split(','))};
    for(const x of TSF)o[x.k]=x.type==='check'?F.has(x.k):String(F.get(x.k)||'');return o};  // 換照片時重畫表單，先保住已填的欄位
  const msg=t=>{$('tsMsg').textContent=t};
  const redo=o=>{const old=$('tsF');toyForm(o);FW.gh.sameForm(old,$('tsF'))}; // 重畫後還是同一次編輯
  $('tsEdit').addEventListener('change',async e=>{const fs=[...(e.target.files||[])];if(!fs.length)return;
    if(!e.target.matches('[data-tsimg],[data-tsspin],[data-tsph],[data-tsglb]'))return;
    const form=$('tsF');if(form._up){msg('上一個還在上傳，等它完成再選');e.target.value='';return}
    const G=FW.up(form,'ts');
    try{const A=await getAssets();if(!A){toast('這個帳號不能上傳（需要編輯權限）');return}
      if(e.target.matches('[data-tsimg]')){msg('上傳中…');const b=await shrink(fs[0],{ratio:1,max:1200,title:'裁切展品照片（正方形）'});const up=await A.upload(FW.fileOf(b,'toy'));if(!G.ok())return;
        $('tsF').querySelector('[name="img"]').value=up.id;const ph=e.target.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';msg('已上傳，記得按存檔')}
      else if(e.target.matches('[data-tsspin]')){const i=+e.target.dataset.tsspin;msg(`${TSFACE[i]}上傳中…`);
        const b=await shrink(fs[0],{max:1000});const up=await A.upload(FW.fileOf(b,'spin'));if(!G.ok())return;const o=cur();o.spin[i]=up.id;redo(o);msg(`${TSFACE[i]}已上傳，記得按存檔`)}
      else if(e.target.matches('[data-tsph]')){const room=TSPH-cur().ph.length,L=fs.slice(0,room);let n=0;
        for(const f of L){msg(`實拍照上傳中…（${n+1}／${L.length}）`);const b=await shrink(f,{max:1600});const up=await A.upload(FW.fileOf(b,'toyph'));if(!G.ok())return;const o=cur();o.ph.push(up.id);redo(o);n++}
        msg(`${n} 張實拍照已上傳，記得按存檔${fs.length>room?`（最多 ${TSPH} 張，後面 ${fs.length-room} 張沒有放）`:''}`)}
      else{const f=fs[0];if(!/\.glb$/i.test(f.name)){msg('請選 .glb 檔（掃描 App 匯出時選 GLB／glTF Binary）');return}
        const head=new Uint8Array(await f.slice(0,4).arrayBuffer());if(String.fromCharCode(...head)!=='glTF'){msg('這個檔案不是有效的 .glb');return}
        msg(`3D 模型上傳中…（${(f.size/1e6).toFixed(1)} MB）`);const up=await A.upload(f);if(!G.ok())return;const o=cur();o.glb=up.id;redo(o);msg('3D 模型已上傳，記得按存檔')}}
    catch(x){if(!G.ok())return;console.warn(x);msg(x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||''))}finally{G.end()}e.target.value=''});
  $('tsEdit').addEventListener('click',async e=>{if(e.target.id==='tsX'){$('tsEdit').innerHTML='';return}
    const d=e.target.closest('[data-tsdel]');if(d){if($('tsF')._up){msg('還在上傳，等它完成再移除');return}const o=cur();o.spin[+d.dataset.tsdel]='';redo(o);msg('已移除，記得按存檔');return}
    const p=e.target.closest('[data-tsphdel]');if(p){if($('tsF')._up){msg('還在上傳，等它完成再移除');return}const o=cur();o.ph.splice(+p.dataset.tsphdel,1);redo(o);msg('已移除，記得按存檔');return}
    if(e.target.id==='tsGlbClr'){if($('tsF')._up){msg('還在上傳，等它完成再移除');return}const o=cur();o.glb='';redo(o);msg('3D 模型已移除，記得按存檔');return}
    if(e.target.id==='tsDel'){if(!twoStep(e.target,'確定刪除這件展品？'))return;
      try{const r=db.doc('toys/'+$('tsF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('tsEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('tsEdit').addEventListener('submit',async e=>{e.preventDefault();const o=cur();const d={id:o.id||newId('ts'),img:o.img,glb:o.glb,spin:o.spin.some(Boolean)?o.spin:[],ph:o.ph};
    for(const f of TSF){if(f.type==='check')d[f.k]=o[f.k];else if(f.type==='number')d[f.k]=+o[f.k]||0;else d[f.k]=String(o[f.k]||'').trim()}
    if(!d.n){msg('請填名稱');return}
    if(d.got&&!/^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/.test(d.got)){msg('入手請填 2026-11 或 2026-11-05 這種格式');return}
    if(await save(db.doc('toys/'+d.id),d,'展品已存檔，約 3 分鐘後會更新到網站'))$('tsEdit').innerHTML=''})}
