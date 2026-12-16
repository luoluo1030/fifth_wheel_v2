/* fw-admin：Phase 0 後台專用（接在 fw-core 後面）
   1. FW.use(name)：一般情況就是 claude.use；?mock=true 時改用記憶體假資料庫與假管理員，完全不碰正式資料
   2. FW.lockWrap(db,getMe)：存檔前比對遠端 at（= updated_at），別人在你開始編輯後改過就先詢問
   3. 草稿暫存：每秒把正在輸入的欄位寫進 localStorage，重新整理後可一鍵還原 */
(()=>{
  const FW=window.FW;const now=()=>Date.now();

  /* ---------- 1. mock：記憶體假資料庫（只實作後台用到的 API） ---------- */
  function mockDb(seed){
    const store=new Map(Object.entries(seed));const subs=new Set();
    const clone=v=>v==null?v:structuredClone(v);
    const docSnap=(path)=>{const d=store.get(path);return{id:path.split('/').pop(),exists:d!==undefined,data:()=>clone(d)}};
    const colDocs=(col)=>[...store.keys()].filter(k=>k.startsWith(col+'/')&&!k.slice(col.length+1).includes('/')).map(docSnap);
    const notify=()=>queueMicrotask(()=>subs.forEach(f=>f()));
    const query=(col,ops=[])=>{
      const run=()=>{let docs=colDocs(col);
        for(const o of ops){
          if(o[0]==='where'){const [,f,op,v]=o;docs=docs.filter(d=>{const x=d.data()?.[f];return op==='<'?x<v:op==='<='?x<=v:op==='>'?x>v:op==='>='?x>=v:op==='=='?x===v:true})}
          if(o[0]==='orderBy'){const [,f,dir]=o;docs.sort((a,b)=>{const x=a.data()?.[f],y=b.data()?.[f];return (x>y?1:x<y?-1:0)*(dir==='desc'?-1:1)})}
          if(o[0]==='limit')docs=docs.slice(0,o[1]);
          if(o[0]==='limitToLast')docs=docs.slice(-o[1])}
        return{docs,size:docs.length,empty:!docs.length,forEach:f=>docs.forEach(f)}};
      const q={get:async()=>run(),
        onSnapshot:(cb)=>{const f=()=>cb(run());subs.add(f);queueMicrotask(f);return()=>subs.delete(f)},
        doc:id=>doc(col+'/'+(id??Math.random().toString(36).slice(2)))};
      for(const k of ['where','orderBy','limit','limitToLast','startAt','startAfter','endAt','endBefore'])q[k]=(...a)=>query(col,[...ops,[k,...a]]);
      return q};
    const doc=path=>({id:path.split('/').pop(),path,
      get:async()=>docSnap(path),
      onSnapshot:(cb)=>{const f=()=>cb(docSnap(path));subs.add(f);queueMicrotask(f);return()=>subs.delete(f)},
      set:async(d,o)=>{store.set(path,o?.merge?{...(store.get(path)||{}),...clone(d)}:clone(d));notify()},
      update:async d=>{if(!store.has(path))throw new Error('mock: 文件不存在 '+path);store.set(path,{...store.get(path),...clone(d)});notify()},
      delete:async()=>{store.delete(path);notify()}});
    return{doc,collection:col=>query(col),_store:store}}

  const ME={id:'mock_luoluo',name:'珞珞（mock 管理員）',avatarUrl:''};
  function mockSeed(){
    const M=FW.MOCK,t=now()-36e5,s={};
    s['people/'+ME.id]={k:'l',active:true,at:t};
    s['people/mock_noreen']={k:'n',active:true,at:t};
    s['cfg/members']={list:[{k:'l',name:'珞珞・猩猩',color:'#b7b8ff',s:'珞'},{k:'n',name:'諾琳・大狼',color:'#ffb0b0',s:'諾'}],at:t};
    M.reviews.forEach((r,i)=>s['reviews/mock_rv_'+i]={...r,by:ME.id,at:t});
    M.progress.forEach(p=>s['progress/'+p.id]={...p,by:ME.id,at:t});
    M.songs.forEach(x=>{const {p,...r}=x;s['songs/'+x.id]={...r,perf:p,pub:true,by:ME.id,at:t}});
    M.vinyl.forEach(v=>s['vinyl/'+v.id]={...v,by:ME.id,at:t});
    M.wishes.forEach(w=>s['wish/'+w.id]={...w,by:ME.id,at:t});
    M.requests.forEach(w=>s['req/'+w.id]={...w,by:ME.id,at:t});
    return s}
  let MOCK_DB=null;
  const mockUser={me:async()=>({...ME}),profiles:async ids=>Object.fromEntries(ids.map(id=>[id,{id,name:id===ME.id?ME.name:'諾琳（mock）',avatarUrl:''}])),isOwner:async()=>true,canEdit:async()=>true};
  FW.use=async name=>{
    if(!FW.mock)return window.claude.use(name);
    if(name==='db')return MOCK_DB??=mockDb(mockSeed());
    if(name==='user')return mockUser;
    return null}; // mcp / assets / downloads 在 mock 模式一律不可用
  FW.badge('🧪 Mock 模式：假資料庫＋假管理員，不會寫入正式資料');

  /* ---------- 2. 樂觀鎖：比對 at ---------- */
  const SKIP=/^(log|mailState|keylog|people|join|mkhist|themeh)(\/|$)|^cfg\/(sync|ghlog|syncReq)$|^theme\/draft$/;
  let editStart=null; // 這次開始編輯的時間；存檔成功後歸零
  document.addEventListener('input',e=>{if(e.isTrusted&&editStart==null)editStart=now()},true);
  const fmt=ms=>new Date(ms).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
  async function guard(r,path,getMe){
    if(SKIP.test(path)||editStart==null)return;
    let cur;try{const s=await r.get();cur=s.exists?s.data():null}catch(e){return} // 讀不到就不擋，維持原本行為
    const at=cur?.at??(cur?.updated_at?Date.parse(cur.updated_at):null);
    if(!(at>editStart)||cur?.by===getMe())return;
    const name=cur?.n||cur?.t||cur?.name||cur?.title||path;
    const ok=await ask(`「${String(name).slice(0,40)}」在 ${fmt(at)} 被其他成員改過了（你從 ${fmt(editStart)} 開始編輯）。`,'用我的版本覆蓋','先不要存（保留草稿）');
    if(!ok){lastConflict=now();const e=new Error('已取消存檔：資料已被其他成員更新');e.fwConflict=true;throw e}}
  // 原本的錯誤提示會說「可能沒有編輯權限」，剛取消衝突時改成正確說明
  let lastConflict=0;
  FW.toastText=t=>now()-lastConflict<3000&&/失敗/.test(String(t))?'已取消存檔：這筆資料剛被其他成員更新。你的草稿還在，重新整理看過最新內容後，再按「還原草稿」並存檔。':t;
  // 頁內對話框：Claude 的 artifact 畫面可能擋掉 confirm()，所以自己做
  function ask(msg,yes,no){return new Promise(res=>{const d=document.createElement('dialog');d.className='fw-ask';
    d.innerHTML=`<p></p><div><button type="button" class="btn d" value="1"></button> <button type="button" class="btn p" value="0"></button></div>`;
    d.querySelector('p').textContent=msg;const [b1,b0]=d.querySelectorAll('button');b1.textContent=yes;b0.textContent=no;
    const end=v=>{d.close();d.remove();res(v)};b1.onclick=()=>end(true);b0.onclick=()=>end(false);d.addEventListener('cancel',e=>{e.preventDefault();end(false)});
    document.body.append(d);d.showModal();b0.focus()})}
  const saved=()=>{if(editStart==null)return;editStart=null;draftClear()};
  function lockDoc(r,path,getMe){return{id:r.id,path,get:(...a)=>r.get(...a),onSnapshot:(...a)=>r.onSnapshot(...a),
    set:async(d,o)=>{await guard(r,path,getMe);const x=await(o===undefined?r.set(d):r.set(d,o));if(!SKIP.test(path))saved();return x},
    update:async d=>{await guard(r,path,getMe);const x=await r.update(d);if(!SKIP.test(path))saved();return x},
    delete:(...a)=>r.delete(...a)}}
  function lockCol(c,path,getMe){const w={doc:id=>lockDoc(c.doc(id),path+'/'+id,getMe)};for(const k of ['where','orderBy','limit','limitToLast','startAt','startAfter','endAt','endBefore','get','onSnapshot'])if(typeof c[k]==='function')w[k]=(...a)=>c[k](...a);return w}
  FW.lockWrap=(d,getMe=()=>null)=>({doc:p=>lockDoc(d.doc(p),p,getMe),collection:p=>lockCol(d.collection(p),p,getMe)});

  /* ---------- 3. 草稿暫存（localStorage） ---------- */
  const KEY='fw-admin-draft-v1',TTL=7*864e5;
  // 欄位鍵：有 id 用 id；沒有 id 就用「表單 id::欄位 name」（後台多數表單是這種寫法）
  const keyOf=el=>{if(el.id)return el.id;const f=el.form||el.closest('form');return f?.id&&el.name?f.id+'::'+el.name:null};
  const elOf=k=>{if(!k.includes('::'))return document.getElementById(k);const [f,n]=k.split('::');const x=document.getElementById(f)?.elements?.namedItem(n);return x instanceof Element?x:null};
  // 情境：同一張表單編輯不同筆資料時，用表單第一個欄位的原始值（例如歌名）區分，避免把 A 的草稿填進 B
  const ctxOf=el=>{const f=el.form||el.closest('form,[data-id]');if(!f)return'';const first=f.querySelector('input:not([type=hidden]):not([type=checkbox]):not([type=radio]),textarea');return (f.id||f.dataset.id||'')+'|'+(f.dataset.id||first?.defaultValue||'')};
  const okEl=el=>el instanceof Element&&el.matches('input,textarea,select')&&!el.matches('[type=file],[type=password],[type=hidden],[data-nodraft]')&&!!keyOf(el);
  const read=()=>{try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}};
  const write=o=>{try{Object.keys(o).length?localStorage.setItem(KEY,JSON.stringify(o)):localStorage.removeItem(KEY)}catch(e){}};
  let pend={},tm=null;
  document.addEventListener('input',e=>{const el=e.target;if(!e.isTrusted||!okEl(el))return;
    pend[keyOf(el)]={v:el.type==='checkbox'||el.type==='radio'?el.checked:el.value,c:ctxOf(el),at:now()};
    if(!tm)tm=setTimeout(()=>{tm=null;write({...read(),...pend});pend={}},1000)},true);
  function draftClear(){pend={};clearTimeout(tm);tm=null;write({})}
  function restore(){const o=read();let n=0;
    for(const [id,x] of Object.entries(o)){const el=elOf(id);if(!okEl(el)||ctxOf(el)!==x.c)continue;
      if(el.type==='checkbox'||el.type==='radio')el.checked=!!x.v;else el.value=x.v;
      el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));n++}
    if(n){const t=Math.min(...Object.values(o).map(x=>x.at));if(editStart==null||t<editStart)editStart=t} // 還原的草稿也要參與衝突比對
    return n}
  function offer(){
    const o=read();for(const [k,x] of Object.entries(o))if(!(now()-x.at<TTL))delete o[k];write(o);
    const ids=Object.keys(o);if(!ids.length||document.getElementById('fw-draft'))return;
    const last=Math.max(...ids.map(k=>o[k].at));
    const bar=document.createElement('div');bar.id='fw-draft';bar.className='fw-draft';bar.setAttribute('role','status');
    bar.innerHTML=`<span>📝 有 ${ids.length} 個欄位的草稿還沒存檔（最後編輯 ${fmt(last)}）。請先打開原本在編輯的項目，再按還原。</span><button type="button" class="btn p" data-a="r">還原草稿</button><button type="button" class="btn" data-a="x">捨棄</button>`;
    bar.addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a;if(!a)return;
      if(a==='x'){draftClear();bar.remove();return}
      const n=restore();bar.querySelector('span').textContent=n?`已還原 ${n} 個欄位，記得按存檔。`:'找不到對應的欄位：請先打開原本在編輯的項目（同一筆資料），再按一次還原。';
      if(n)setTimeout(()=>bar.remove(),4000)});
    document.body.append(bar)}
  FW.draft={offer,restore,clear:draftClear,read};
  addEventListener('load',()=>setTimeout(offer,1500));
})();
/* ===== Phase 1.3：常用工作區置頂捷徑、圖片裁切＋WebP ===== */
(()=>{
  const FW=window.FW;
  /* 依登入成員顯示常用捷徑：先用自己最常點的分頁，不足 4 個用預設補 */
  const DEF={l:['gp','rv','vin','sch'],n:['song','sch','pet','wish'],'':['ov','sch','gp','song']};
  const KEY='fw-admin-pins-v1';let who='';
  const cnt=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')?.[who]??{}}catch(e){return{}}};
  const bump=p=>{try{const all=JSON.parse(localStorage.getItem(KEY)||'{}');all[who]??={};all[who][p]=(all[who][p]??0)+1;localStorage.setItem(KEY,JSON.stringify(all))}catch(e){}};
  const tab=p=>document.querySelector(`nav button[role=tab][data-p="${p}"]`);
  const usable=p=>{const b=tab(p);return !!b&&!b.hidden};
  const label=p=>{const b=tab(p);return b?(b.childNodes[0]?.textContent??b.textContent).trim():p};
  function render(){
    const bar=document.getElementById('fw-pins');if(!bar)return;
    const c=cnt();const top=Object.entries(c).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    const list=[...new Set([...top,...(DEF[who]??DEF[''])])].filter(usable).slice(0,4);
    bar.hidden=!list.length;
    bar.innerHTML=`<span class="fw-pins-t">⭐ ${who==='l'?'珞珞':who==='n'?'諾琳':''}常用</span>`+list.map(p=>`<button type="button" class="btn" data-pin="${p}">${label(p)}</button>`).join('')}
  document.addEventListener('click',e=>{
    const pin=e.target.closest('[data-pin]');if(pin){tab(pin.dataset.pin)?.click();return}
    const t=e.target.closest('nav button[role=tab][data-p]');if(t&&e.isTrusted){bump(t.dataset.p);render()}});
  FW.pins={show(k){who=k==='l'||k==='n'?k:'';
    if(!document.getElementById('fw-pins')){const m=document.querySelector('main');if(!m)return;const d=document.createElement('div');d.id='fw-pins';d.className='fw-pins';d.hidden=true;m.prepend(d)}
    render()}};

  /* 上傳前處理：ratio 有值時先開裁切框（例如黑膠封面 1:1），再轉成 WebP（瀏覽器不支援就用 JPEG） */
  const toBlob=(c,type,q)=>new Promise(res=>c.toBlob(res,type,q));
  async function encode(c){const w=await toBlob(c,'image/webp',.85);return w&&w.type==='image/webp'?w:await toBlob(c,'image/jpeg',.85)}
  function cropUI(bmp,ratio,title){return new Promise(res=>{
    const d=document.createElement('dialog');d.className='fw-ask fw-crop';
    d.innerHTML=`<b></b><p class="note" style="margin:4px 0 8px">拖曳框框移動位置，用滑桿調整大小。</p><canvas></canvas><label>框框大小<input type="range" min="20" max="100" value="100"></label><div><button type="button" class="btn" value="0">取消</button> <button type="button" class="btn p" value="1">裁切並上傳</button></div>`;
    d.querySelector('b').textContent=title||`裁切圖片（${ratio===1?'1:1':ratio.toFixed(2)}）`;
    const cv=d.querySelector('canvas'),rg=d.querySelector('input'),ctx=cv.getContext('2d');
    const S=Math.min(1,560/Math.max(bmp.width,bmp.height));cv.width=Math.round(bmp.width*S);cv.height=Math.round(bmp.height*S);
    const maxW=Math.min(bmp.width,bmp.height*ratio);let box={w:maxW,h:maxW/ratio,x:(bmp.width-maxW)/2,y:(bmp.height-maxW/ratio)/2};
    const clamp=()=>{box.x=Math.max(0,Math.min(bmp.width-box.w,box.x));box.y=Math.max(0,Math.min(bmp.height-box.h,box.y))};
    const draw=()=>{ctx.drawImage(bmp,0,0,cv.width,cv.height);ctx.fillStyle='rgb(0 0 0 / .5)';
      const [x,y,w,h]=[box.x*S,box.y*S,box.w*S,box.h*S];ctx.fillRect(0,0,cv.width,y);ctx.fillRect(0,y+h,cv.width,cv.height-y-h);ctx.fillRect(0,y,x,h);ctx.fillRect(x+w,y,cv.width-x-w,h);
      ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h)};
    rg.oninput=()=>{const cx=box.x+box.w/2,cy=box.y+box.h/2;box.w=maxW*rg.value/100;box.h=box.w/ratio;box.x=cx-box.w/2;box.y=cy-box.h/2;clamp();draw()};
    let drag=null;cv.style.touchAction='none';
    cv.onpointerdown=e=>{drag={x:e.offsetX,y:e.offsetY,bx:box.x,by:box.y};cv.setPointerCapture(e.pointerId)};
    cv.onpointermove=e=>{if(!drag)return;box.x=drag.bx+(e.offsetX-drag.x)/S*(cv.width/cv.clientWidth);box.y=drag.by+(e.offsetY-drag.y)/S*(cv.height/cv.clientHeight);clamp();draw()};
    cv.onpointerup=()=>{drag=null};
    const end=v=>{d.close();d.remove();res(v)};
    d.querySelector('[value="0"]').onclick=()=>end(null);d.querySelector('[value="1"]').onclick=()=>end({...box});
    d.addEventListener('cancel',e=>{e.preventDefault();end(null)});
    document.body.append(d);d.showModal();draw()})}
  FW.cropShrink=async(file,o={})=>{
    const bmp=await createImageBitmap(file,{imageOrientation:'from-image'});
    let box={x:0,y:0,w:bmp.width,h:bmp.height};
    if(o.ratio){const b=await cropUI(bmp,o.ratio,o.title);if(!b){const e=new Error('已取消裁切');e.fwCancel=true;throw e}box=b}
    const M=o.max??1600;const r=Math.min(1,M/Math.max(box.w,box.h));
    const c=document.createElement('canvas');c.width=Math.round(box.w*r);c.height=Math.round(box.h*r);
    c.getContext('2d').drawImage(bmp,box.x,box.y,box.w,box.h,0,0,c.width,c.height);
    return encode(c)};
  FW.fileOf=(blob,base)=>new File([blob],base+(blob.type==='image/webp'?'.webp':'.jpg'),{type:blob.type||'image/jpeg'});
})();
