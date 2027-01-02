/* fw-gh：後台搬到 GitHub 之後的資料層（D2）
   後台原本呼叫 FW.use('db'|'user'|'assets'|'downloads'|...)，在 Claude 裡由平台提供。
   這支檔案只放進 GitHub 版後台（不是 mock 時接手），改用私人 repo luoluo1030/fifth_wheel_data：
   - 資料：data/<集合>.json（{文件id: 內容}），讀進記憶體後提供跟原本一樣的 doc()/collection() API
   - 存檔：同一輪的修改合成一個 commit（git trees API），別人先推了就自動重讀、重套、再推一次
   - 登入：「用 GitHub 登入」（GitHub App，經 fw-live Worker 換憑證，8 小時過期自動續期）；
     備用：貼自己的 fine-grained token（只開 fifth_wheel_data 的 Contents 讀寫）。都只存在這台瀏覽器
   - 時光機：改讀 Git 歷史，還原 = 把那筆文件改回上一個 commit 的內容
   - 圖片：assets/<id>，用 admin/gh-sw.js 帶 token 讀私人 repo，後台照樣用 ./_blob/<id> 顯示
   token 只會送到 api.github.com，不會寫進任何檔案或網址。 */
(()=>{
  const FW=window.FW;if(!FW||FW.mock)return; // 這支只放在 GitHub 版；就算瀏覽器（例如 Claude App 內建瀏覽器）有 window.claude 也照樣接手
  const OWNER='luoluo1030',REPO='fifth_wheel_data',BR='main',API='https://api.github.com';
  const TK='fw-gh-token',CK='fw-gh-cache-v1',AK='fw-gh-auth',SK='fw-gh-state';
  const AUTH='https://fw-live.cheryl-hsieh-1030.workers.dev'; // fw-live Worker：/gh/cfg、/gh/cb、/gh/refresh
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const clone=v=>v==null?v:structuredClone(v);
  const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},del:k=>{try{localStorage.removeItem(k)}catch(e){}}};
  FW.gh={owner:OWNER,repo:REPO};FW.blobBase='./_blob/';

  /* ---------- GitHub API ---------- */
  let TOKEN=ls.get(TK)||'';
  class GhErr extends Error{constructor(st,msg){super(msg);this.status=st}}
  /* 「用 GitHub 登入」的憑證：{t,exp,r,rexp}；有它就優先用它，快過期就先續期 */
  let SESS=null;try{SESS=JSON.parse(ls.get(AK)||'null')}catch(e){SESS=null}
  function takeHash(){ // GitHub 登入回來時，Worker 把憑證放在網址 # 後面（不會送到任何伺服器）
    const h=location.hash;if(!/^#ghauth(_err)?=/.test(h))return '';
    history.replaceState(null,'',location.pathname+location.search);
    const want=sessionStorage.getItem(SK);sessionStorage.removeItem(SK);
    if(h.startsWith('#ghauth_err='))return 'GitHub 登入失敗：'+decodeURIComponent(h.slice(12));
    try{const j=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.slice(8).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
      if(!want||j.s!==want)return '登入檢查碼不對，為了安全已取消，請再按一次「用 GitHub 登入」。';
      if(!/^gh[us]_\w+$/.test(j.t||''))return 'GitHub 給的登入憑證格式不對';
      SESS={t:j.t,exp:+j.exp||0,r:j.r||'',rexp:+j.rexp||0};ls.set(AK,JSON.stringify(SESS));
      // 從場控 HUD 頁按登入的話，登入完回到 HUD 頁（只接受後台底下的網址）
      const back=sessionStorage.getItem('fw-gh-back');sessionStorage.removeItem('fw-gh-back');
      try{const u=new URL(back||'',location.href);if(back&&u.origin===location.origin&&u.pathname.startsWith(location.pathname)&&u.pathname!==location.pathname){location.replace(u.href);FW.gh.leaving=true}}catch(e){}
      return ''}catch(e){return 'GitHub 登入回來的資料讀不懂，請再試一次'}}
  const hashMsg=takeHash();
  if(SESS?.t)TOKEN=SESS.t;
  let refreshing=null;
  async function refresh(){
    // 同網域的博物館編輯器也可能續期過：先看 localStorage 有沒有比較新的憑證（續期憑證只能用一次）
    try{const L=JSON.parse(ls.get(AK)||'null');if(L?.t&&(L.exp||0)>(SESS?.exp||0)){SESS=L;TOKEN=L.t;sw(TOKEN);if(!L.exp||L.exp-5*60e3>Date.now())return}}catch(e){}
    if(!SESS?.r||(SESS.rexp&&SESS.rexp<Date.now()))throw new GhErr(401,'登入已過期');
    return refreshing||(refreshing=(async()=>{
      let r;try{r=await fetch(AUTH+'/gh/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({r:SESS.r}),cache:'no-store'})}catch(e){throw new GhErr(0,'連不上登入服務，請稍後再試')}
      const d=await r.json().catch(()=>({}));
      if(!r.ok||!d.t){if(r.status===401||r.status===400)throw new GhErr(401,'登入已過期');throw new GhErr(r.status,d.error||'續期失敗')}
      SESS={t:d.t,exp:+d.exp||0,r:d.r||SESS.r,rexp:+d.rexp||SESS.rexp};ls.set(AK,JSON.stringify(SESS));TOKEN=SESS.t;sw(TOKEN)})().finally(()=>{refreshing=null}))}
  const fresh=async()=>{if(SESS?.t&&SESS.exp&&SESS.exp-5*60e3<Date.now())await refresh()};
  async function gh(path,opt={},again){
    try{await fresh()}catch(e){if(e.status===401){loginNeeded('登入已過期，請再按一次「用 GitHub 登入」');}throw e}
    const{method='GET',body,raw,etag}=opt;
    const h={Authorization:'Bearer '+TOKEN,'X-GitHub-Api-Version':'2022-11-28',Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'};
    if(body)h['Content-Type']='application/json';if(etag)h['If-None-Match']=etag;
    let r;try{r=await fetch(API+path,{method,headers:h,body:body?JSON.stringify(body):undefined,cache:'no-store'})}catch(e){throw new GhErr(0,'連不上 GitHub，請檢查網路')}
    if(r.status===304)return{notModified:true};
    if(r.status===401){
      if(SESS?.r&&!again){try{await refresh();return gh(path,opt,true)}catch(e){}}
      loginNeeded(SESS?'登入已過期，請再按一次「用 GitHub 登入」':'token 無效或過期了，請重新貼一次');throw new GhErr(401,'token 無效')}
    if(!r.ok){let m='';try{m=(await r.json()).message||''}catch(e){}throw new GhErr(r.status,m||('GitHub 回應 '+r.status))}
    const out=raw?await r.text():(r.status===204?null:await r.json());
    if(etag!==undefined)return{data:out,etag:r.headers.get('ETag')};return out}
  const R=p=>`/repos/${OWNER}/${REPO}${p}`;

  /* ---------- 和 Python 一樣的 JSON 排版（sort_keys、indent=1），diff 才乾淨 ---------- */
  const num=n=>Number.isInteger(n)||!isFinite(n)?String(n):String(n);
  function dump(v,ind=''){
    if(v===null||v===undefined)return'null';
    if(typeof v==='number')return isFinite(v)?num(v):'null';
    if(typeof v==='boolean')return String(v);
    if(typeof v==='string')return JSON.stringify(v);
    const n=ind+' ';
    if(Array.isArray(v))return v.length?'[\n'+v.map(x=>n+dump(x,n)).join(',\n')+'\n'+ind+']':'[]';
    const ks=Object.keys(v).filter(k=>v[k]!==undefined).sort();
    return ks.length?'{\n'+ks.map(k=>n+JSON.stringify(k)+': '+dump(v[k],n)).join(',\n')+'\n'+ind+'}':'{}'}
  FW.gh.dump=dump;

  /* ---------- 記憶體資料庫（API 跟 mock 一樣） ---------- */
  const store=new Map();const subs=new Set();let HEAD=null,TREE={},EXTRA_FILES={};
  const split=p=>{const i=p.indexOf('/');return[p.slice(0,i),p.slice(i+1)]};
  const notify=()=>queueMicrotask(()=>subs.forEach(f=>{try{f()}catch(e){console.warn(e)}}));
  const docSnap=path=>{const d=store.get(path);return{id:path.split('/').pop(),exists:d!==undefined,data:()=>clone(d)}};
  const colDocs=col=>[...store.keys()].filter(k=>k.startsWith(col+'/')&&!k.slice(col.length+1).includes('/')).map(docSnap);
  /* 2026-12-25：分開兩份資料。base＝GitHub 上確定存好的版本；store＝畫面看到的（base 加上還沒送完的修改）。
     存檔失敗時丟掉那次修改、從 base 重算 store，失敗的內容就不會跟著下一筆一起送出去。 */
  const base=new Map();let SEQ=0;const HIST=new Map(); // HIST：每份文件「換版本前」的內容，用來知道表單打開時看到的是哪一版
  const same=(a,b)=>a===b||dump(a)===dump(b);
  function setBase(path,d){const old=base.get(path);if(same(old,d))return;const h=HIST.get(path)||[];h.push({s:++SEQ,prev:old});HIST.set(path,h.slice(-20));if(d===undefined)base.delete(path);else base.set(path,d)}
  function loadCol(col,obj){obj=obj||{};for(const k of [...base.keys()])if(k.startsWith(col+'/')&&!(k.slice(col.length+1) in obj))setBase(k,undefined);for(const[id,d]of Object.entries(obj))setBase(col+'/'+id,d)}
  function rebuild(){store.clear();for(const[k,d]of base)store.set(k,d);inflight.concat(pending).forEach(applyOp)}
  const colObj=(col,from=store)=>{let o={};for(const[k,v]of from)if(k.startsWith(col+'/'))o[k.slice(col.length+1)]=v;
    if(col==='log'){const L=Object.entries(o).sort((a,b)=>(b[1].at||0)-(a[1].at||0));if(L.length>500)o=Object.fromEntries(L.slice(0,500))}return o};
  const gitSha=async txt=>{const b=new TextEncoder().encode(txt);const h=new TextEncoder().encode('blob '+b.length+'\0');const all=new Uint8Array(h.length+b.length);all.set(h);all.set(b,h.length);
    return[...new Uint8Array(await crypto.subtle.digest('SHA-1',all))].map(x=>x.toString(16).padStart(2,'0')).join('')};

  /* 讀取：最新 commit → 檔案清單（含每個檔案的 sha）→ 只下載有變的檔案（快取在 localStorage） */
  let cache={};try{cache=JSON.parse(ls.get(CK)||'{}')}catch(e){cache={}}
  async function pull(force){
    const c=await gh(R('/commits/'+BR),{etag:force?'':pull.etag||''});
    if(c.notModified)return false;pull.etag=c.etag;const head=c.data.sha;if(head===HEAD&&!force)return false;
    const t=await gh(R('/git/trees/'+c.data.commit.tree.sha+'?recursive=1'));
    const files={};(t.tree||[]).forEach(x=>{if(x.type==='blob'&&/^data\/[\w-]+\.json$/.test(x.path))files[x.path.slice(5,-5)]=x.sha});
    const changed=Object.entries(files).filter(([col,sha])=>TREE[col]!==sha);
    await Promise.all(changed.map(async([col,sha])=>{let txt=cache[sha];if(!txt){txt=await gh(R('/git/blobs/'+sha),{raw:true});cache[sha]=txt}loadCol(col,JSON.parse(txt))}));
    for(const col of Object.keys(TREE))if(!files[col])loadCol(col,{});
    TREE=files;HEAD=head;
    const keep={};Object.values(files).forEach(s=>{if(cache[s])keep[s]=cache[s]});cache=keep;ls.set(CK,JSON.stringify(cache));
    rebuild();if(changed.length)notify();return true}

  /* 寫入：先改記憶體，稍等一下把同一輪的修改合成一個 commit */
  let pending=[],inflight=[],waiters=[],timer=null,busy=null;
  /* 一筆修改只記「改了哪些欄位、從什麼改成什麼」（leaves），送出前套到最新版本上：
     別人改別的欄位 → 兩邊都保留；兩人改到同一欄、或對方已經刪掉 → 停下來問（askClash）。 */
  const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),blank=v=>v===undefined||v===null||v==='';
  const loose=(a,b)=>(blank(a)&&blank(b))||same(a,b),META=k=>k==='at'||k==='by';
  function diff(cur,want,seen,at=[]){const out=[];
    for(const k of new Set([...Object.keys(cur),...Object.keys(want)])){const c=cur[k],w=want[k],path=[...at,k];
      if(same(c,w))continue;
      if(!at.length&&META(k)){out.push({path,to:clone(w),meta:1});continue}
      if(seen&&!(k in seen)&&w===undefined)continue;               // 表單打開後對方才加的欄位
      if(isObj(c)&&isObj(w)){out.push(...diff(c,w,seen?(isObj(seen[k])?seen[k]:{}):null,path));continue}
      if(seen&&loose(w,seen[k])&&c!==undefined)continue;           // 我沒動過這欄，是對方改的
      out.push({path,from:clone(seen?seen[k]:c),to:clone(w)})}
    return out}
  const getAt=(d,p)=>p.reduce((o,k)=>isObj(o)?o[k]:undefined,d);
  function setAt(d,p,v){let o=d;for(const k of p.slice(0,-1)){if(!isObj(o[k])){if(v===undefined)return;o[k]={}}o=o[k]}const k=p[p.length-1];if(v===undefined)delete o[k];else o[k]=v}
  const strip=d=>{if(!isObj(d))return d;const{at,by,...r}=d;return r};
  // 把一筆修改套到 cur 上；clash 收集衝突（沒給就直接套，畫面先顯示用）
  function patch(cur,op,clash){
    if(op.del){if(clash&&cur!==undefined&&!op.ok&&!same(strip(cur),strip(op.from)))clash.push({op,gone:'mine',cur});return undefined}
    if(cur===undefined){if(clash&&!op.isNew&&!op.ok)clash.push({op,gone:'theirs'});return clone(op.full)}
    const d=clone(cur);
    for(const l of op.leaves){const c=getAt(cur,l.path);if(clash&&!l.meta&&!loose(c,l.from)&&(op.grp||!loose(c,l.to)))clash.push({op,leaf:l,cur:c});setAt(d,l.path,clone(l.to))}
    return d}
  const applyOp=op=>{const d=patch(store.get(op.path),op);if(d===undefined)store.delete(op.path);else store.set(op.path,d)};
  // 目前送出的是哪張表單：比對用「表單打開時看到的版本」，不是現在的版本
  const born=new WeakMap(),sent=new WeakMap();let FORM=null;
  if(typeof MutationObserver!=='undefined'){new MutationObserver(L=>{for(const m of L){
      if(m.target.nodeName==='FORM'&&m.addedNodes.length&&(m.removedNodes.length||m.target.childNodes.length===m.addedNodes.length)){born.set(m.target,SEQ);sent.delete(m.target)}
      for(const n of m.addedNodes)if(n.nodeType===1)for(const f of [...(n.nodeName==='FORM'?[n]:[]),...n.querySelectorAll('form')])if(!born.has(f))born.set(f,SEQ)}}).observe(document.documentElement,{childList:true,subtree:true});
    addEventListener('click',()=>{FORM=null},true);addEventListener('submit',e=>{FORM=e.target},true)}
  FW.gh.editing=f=>{FORM=f};
  FW.gh.sameForm=(a,b)=>{if(!a||!b)return;born.set(b,born.has(a)?born.get(a):SEQ);if(sent.has(a))sent.set(b,sent.get(a))};
  /* 照片上傳守門：G=FW.up(表單,欄位)。G.ok()＝表單還開著、而且這是該欄最後一次上傳；不成立就丟掉結果，不會填到別件。
     表單上還有照片在傳時不能存檔（不然會存到沒有照片的版本）。用完一定要 G.end()。 */
  FW.up=(form,k)=>{const n=form._upn=form._upn||{},my=n[k]=(n[k]||0)+1;form._up=(form._up||0)+1;let done=false;
    return{ok:()=>form.isConnected&&n[k]===my,end:()=>{if(!done){done=true;form._up--}}}};
  // 按了「移除照片」：還在傳的那張作廢，傳完也不會填回來
  FW.upOff=(form,k)=>{if(form?._upn?.[k])form._upn[k]++};
  addEventListener('submit',e=>{if(e.target._up){e.preventDefault();e.stopImmediatePropagation();(window.toast||alert)('照片還在上傳，等「已上傳」出現再按存檔')}},true);
  function seenBy(f,path){if(!f||!f.isConnected||!born.has(f))return;const s=sent.get(f);if(s&&s.has(path))return s.get(path);
    const h=(HIST.get(path)||[]).find(x=>x.s>born.get(f));return h?h.prev:undefined}
  function mkOp(path,data,o={}){const cur=store.get(path),full=clone(data);let seen=seenBy(FORM,path);
    if(o.base&&cur)seen={...(seen||cur),...clone(o.base)}; // 不是表單的編輯畫面（卡冊放卡）自己帶開始編輯時的內容
    const op={path,full,isNew:cur===undefined&&!seen,leaves:cur===undefined?Object.keys(full).map(k=>({path:[k],to:clone(full[k]),meta:META(k)})):diff(cur,full,seen)};
    if(FORM&&born.has(FORM)){const f=FORM,s=sent.get(f)||new Map(),had=s.has(path),old=s.get(path);s.set(path,clone(full));sent.set(f,s);op.undo=()=>{if(had)s.set(path,old);else s.delete(path)}}
    return op}
  // 前一筆沒存成功時，排在後面、接著它改的那幾筆要改成從原本的內容算起
  function relink(failed){for(const f of failed)for(const p of pending){if(p.path!==f.path||p.del)continue;
      if(f.isNew)p.isNew=true;
      for(const l of p.leaves){const g=(f.leaves||[]).find(x=>x.path.join('/')===l.path.join('/'));if(g&&!l.meta&&same(l.from,g.to))l.from=g.from}}}
  /* 兩人改到同一個地方：一筆一筆問。Esc／關掉＝保留對方的。 */
  const FN=Object.fromEntries([['n','名稱'],['t','標題'],['title','標題'],['name','名稱'],['qty','張數'],['no','卡號'],['set','系列'],['f','正面照'],['b','背面照'],['x','實拍照'],['img','照片'],['pub','公開到網站'],['info','資訊'],['memo','備註'],['note','備註'],['story','故事'],['order','排序'],['sl','放卡位置'],['slots','時段'],['rest','休息說明'],['list','清單'],['st','狀態'],['who','誰的']]);
  const fieldName=p=>{if(p[0]==='sl'&&p[1]){const[a,b]=p[1].split('-');return `第 ${a} 頁第 ${+b+1} 格`}
    const el=[...document.querySelectorAll('form [name]')].find(e=>e.name===p[0]&&e.closest('label'));const t=el&&(el.closest('label').querySelector('span')?.textContent||'').trim();return FN[p[0]]||t||p.join('・')};
  const brief=v=>{const t=blank(v)?'（空白）':v===true?'是':v===false?'否':typeof v==='object'?JSON.stringify(v):String(v);return t.length>80?t.slice(0,80)+'…':t};
  function askClash(c){return new Promise(res=>{const op=c[0].op,cur=base.get(op.path),nm=(d=>d&&(d.n||d.t||d.title||d.name)||op.path)(cur||op.full||op.from);
    const d=document.createElement('dialog');d.className='gh-ai';const h=(t,x)=>Object.assign(document.createElement(t),{textContent:x});
    const box=document.createElement('div');box.className='card';box.append(h('h3','⚠️ 有人剛改過同一筆'),h('p',`「${nm}」`));
    if(c[0].gone==='theirs')box.append(h('p','對方已經把這筆刪掉了。要用你的內容重新建立嗎？'));
    else if(c[0].gone==='mine')box.append(h('p','你要刪除的這筆，對方剛剛改過內容。還是要刪除嗎？'));
    else{const ul=document.createElement('ul');for(const x of c)ul.append(h('li',`${fieldName(x.leaf.path)}：對方「${brief(x.cur)}」／你「${brief(x.leaf.to)}」`));box.append(h('p','你們改到同一個欄位，要留哪一個？（其他欄位兩邊的修改都會保留）'),ul)}
    const p=document.createElement('p');p.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
    const lab=c[0].gone==='theirs'?['重新建立','不要，維持刪除']:c[0].gone==='mine'?['還是刪除','不刪，保留']:['用我的','保留對方的'];
    lab.forEach((t,i)=>{const b=h('button',t);b.type='button';b.className=i?'btn p':'btn';b.dataset.clash=i?'theirs':'mine';b.onclick=()=>d.close(i?'theirs':'mine');p.append(b)});
    box.append(p);d.append(box);document.body.append(d);d.addEventListener('close',()=>{const v=d.returnValue==='mine';d.remove();res(v)});d.showModal()})}
  // 把這一輪的修改套到最新的 base，有衝突就問；回傳要寫入的集合內容
  /* 要一起成立的修改（合併卡牌）：這幾個路徑接下來各送出一筆，只要有一筆和別人撞到，整組都不寫，回報 msg */
  // check(讀某一筆, 全部)：套到最新版本之後再看一次，回傳 false 就整組不寫
  const GRPS=new Set();FW.gh.grouped=p=>[...GRPS].some(g=>g.paths.has(p));FW.gh.group=async(msg,paths,fn,check)=>{const g={msg,check,paths:new Set(paths)};GRPS.add(g);try{return await fn()}finally{GRPS.delete(g)}};
  async function merge(ops){
    for(;;){const work=new Map(base),clash=[];
      for(const op of ops){if(op.skip)continue;const d=patch(work.get(op.path),op,clash);if(d===undefined)work.delete(op.path);else work.set(op.path,d)}
      const bad=clash.find(x=>x.op.grp)?.op.grp||ops.find(o=>!o.skip&&o.grp?.check&&!o.grp.check(work))?.grp;
      if(bad){for(const o of ops)if(o.grp===bad)o.skip=true;bad.bad=true;continue}
      if(!clash.length)return work;
      const op=clash[0].op,L=clash.filter(x=>x.op===op),mine=await askClash(L);
      if(L[0].gone){if(mine)op.ok=true;else op.skip=true}
      else if(mine)L.forEach(x=>{x.leaf.from=clone(x.cur)});
      else op.leaves=op.leaves.filter(l=>!L.some(x=>x.leaf===l))}}
  // 存檔失敗的原因，寫給人看的
  FW.gh.why=e=>{const n=e&&e.status;return n===401?'登入過期了，請重新登入':n===403||n===404?'這個帳號沒有編輯權限':n===409?e.message:n?`GitHub 回應 ${n}：${e.message}`:e&&(e.name==='TypeError'||e.unsure)?(e.unsure?'連線中斷，不確定有沒有存到，請重新整理確認':'連不上網路'):(e&&e.message)||'不明原因'};
  function queue(op){for(const g of GRPS)if(g.paths.delete(op.path))op.grp=g;pending.push(op);applyOp(op);notify();
    // 操作紀錄（log/）不單獨 commit，跟著下一次存檔一起送；最晚 60 秒或關分頁前送出
    if(op.path.startsWith('log/')){if(!timer)timer=setTimeout(flush,60000);return Promise.resolve()}
    return new Promise((res,rej)=>{waiters.push({res,rej,grp:op.grp});clearTimeout(timer);timer=setTimeout(flush,500)})}
  addEventListener('pagehide',()=>{if(pending.length)flush();else if(due())putPub(true).catch(()=>{})});
  const label={set:'修改',del:'刪除'};
  async function flush(){
    clearTimeout(timer);timer=null;
    if(busy){await busy.catch(()=>{});}
    if(!pending.length)return;
    const ops=pending,ws=waiters;pending=[];waiters=[];inflight=ops;
    busy=(async()=>{
      for(let tryN=0;tryN<4;tryN++){
        let cmSha='';
        try{
          const ref=await gh(R('/git/ref/heads/'+BR));const top=ref.object.sha;
          if(top!==HEAD)await pull(true);
          if(HEAD!==top){await new Promise(r=>setTimeout(r,500));continue} // 讀到的版本和要接的版本不同（剛好又有人推），重來
          const work=await merge(ops);
          const cols=[...new Set(ops.map(o=>split(o.path)[0]))];const objs=Object.fromEntries(cols.map(col=>[col,colObj(col,work)]));const files=Object.fromEntries(cols.map(col=>[col,dump(objs[col])+'\n']));
          const baseC=await gh(R('/git/commits/'+top));
          const tree=await gh(R('/git/trees'),{method:'POST',body:{base_tree:baseC.tree.sha,tree:Object.entries(files).map(([col,content])=>({path:`data/${col}.json`,mode:'100644',type:'blob',content}))}});
          const main=ops.filter(o=>!o.path.startsWith('log/'));
          const title=main.length?`後台：${label[main[0].del?'del':'set']} ${main[0].path}${main.length>1?` 等 ${main.length} 筆`:''}`:'後台：操作紀錄';
          const msg=title+'\n\n'+ops.map(o=>`fw:${o.del?'del':'set'} ${o.path}${o.act?' '+o.act:''}`).join('\n')+'\n\n'+NOCI;
          const cm=await gh(R('/git/commits'),{method:'POST',body:{message:msg,tree:tree.sha,parents:[top]}});cmSha=cm.sha;
          await gh(R('/git/refs/heads/'+BR),{method:'PATCH',body:{sha:cm.sha,force:false}}).catch(async e=>{if(e.status||!await landed(cm.sha))throw e}); // 送出後斷線：先查有沒有真的存到
          HEAD=cm.sha;pull.etag='';const shown=cols.map(col=>dump(colObj(col))).join();
          for(const col of cols)loadCol(col,objs[col]);inflight=[];rebuild();if(cols.map(col=>dump(colObj(col))).join()!==shown)notify();
          // 自己算出檔案的 git sha，下次讀取不用重抓
          for(const[col,txt]of Object.entries(files)){const h=await gitSha(txt);TREE[col]=h;cache[h]=txt}ls.set(CK,JSON.stringify(cache));
          setSync('已存檔 ✓');ws.forEach(w=>w.grp?.bad?w.rej(new GhErr(409,w.grp.msg)):w.res());if(ops.some(o=>!o.skip&&isPub(o.path)))markDue();try{dispatchEvent(new CustomEvent('fw-saved',{detail:ops.filter(o=>!o.del).map(o=>o.path)}))}catch(e){}return
        }catch(e){
          if(e.status===422||e.status===409){await new Promise(r=>setTimeout(r,400*(tryN+1)));continue} // 別人剛好也推了：重讀後再試
          if(cmSha&&!e.status)e.unsure=true;return fail(e)}
      }
      return fail(new GhErr(409,'同時有其他人在存檔，請再按一次'))})();
    // 失敗：這次的修改從畫面資料拿掉（表單裡打的字還在），操作紀錄留著下次一起送
    async function fail(e){const lost=ops.filter(o=>!o.path.startsWith('log/')),keep=ops.filter(o=>o.path.startsWith('log/'));
      lost.forEach(o=>o.undo?.());relink(lost);inflight=[];pending=keep.concat(pending);rebuild();notify();
      setSync('存檔失敗：'+FW.gh.why(e),true);ws.forEach(w=>w.rej(e));await pull(true).catch(()=>{});if(pending.length&&!timer)timer=setTimeout(flush,60000)}
    try{await busy}finally{busy=null}}
  async function landed(sha){for(let i=0;i<3;i++){try{const c=await gh(R(`/compare/${sha}...${BR}`));return c.status==='identical'||c.status==='ahead'}catch(e){if(e.status)return false;await new Promise(r=>setTimeout(r,800*(i+1)))}}return false}

  /* ---------- 連續存檔合併成一次匯出（2026-12-22） ----------
     每次匯出會用掉 1 分鐘 GitHub 自動化額度（免費 2,000 分／月）。所以存檔的 commit 都帶 [skip ci]（只存資料、不匯出），
     停手 90 秒（連續存檔時最久 10 分鐘）才更新一次 publish.json，由它觸發資料 repo 的匯出。
     關分頁時會馬上送出；沒送成的話，下次打開後台會補送，資料 repo 每天凌晨也會固定匯出一次。
     不會上網站的資料（信件、序號、合作案…）不觸發匯出。清單要和資料 repo schema/collections.json 的 private 一致，漏列只會多匯出一次。 */
  const NOCI='[skip ci]',PK='fw-gh-due',PUBF='publish.json',IDLE=FW._pubIdle||90e3,MAXW=600e3;
  const PRIV=/^(people|join|keys|keylog|deals|vinpriv|mail|mailState|twstats|themeh|log|songclips)\/|^cfg\/(cardmgr|schtpl|syncReq)$/;
  const isPub=p=>!PRIV.test(p);FW.gh.isPub=isPub;
  let pubT=null,pubBusy=null,pubSha='',lastSave=0;
  const due=()=>+ls.get(PK)||0;
  const pubEv=(st,d={})=>{try{dispatchEvent(new CustomEvent('fw-publish',{detail:{st,...d}}))}catch(e){}};
  function markDue(){lastSave=Date.now();if(!due())ls.set(PK,String(lastSave));arm()}
  function arm(){clearTimeout(pubT);const at=Math.max(Date.now(),Math.min(lastSave+IDLE,due()+MAXW));pubT=setTimeout(()=>publish().catch(()=>{}),at-Date.now());pubEv('wait',{at})}
  const pubBody=()=>{const j=JSON.stringify({at:Date.now(),by:ME?.login||''})+'\n';return{message:'後台：更新公開網站',content:btoa(j),branch:BR,...(pubSha?{sha:pubSha}:{})}};
  // keep=true：關分頁時用，一個請求就送完
  async function putPub(keep){
    if(keep)return fetch(API+R('/contents/'+PUBF),{method:'PUT',keepalive:true,headers:{Authorization:'Bearer '+TOKEN,'X-GitHub-Api-Version':'2022-11-28',Accept:'application/vnd.github+json','Content-Type':'application/json'},body:JSON.stringify(pubBody())});
    for(let i=0;;i++){
      try{const r=await gh(R('/contents/'+PUBF),{method:'PUT',body:pubBody()});pubSha=r.content.sha;return}
      catch(e){if(i>2||(e.status!==409&&e.status!==422))throw e; // 別人剛更新過：重讀檔案代號再送
        await new Promise(r=>setTimeout(r,400*(i+1)));await readPub()}}}
  async function readPub(){try{const f=await gh(R('/contents/'+PUBF+'?ref='+BR));pubSha=f.sha;return JSON.parse(atob(f.content.replace(/\s/g,'')))}catch(e){if(e.status===404){pubSha='';return{}}throw e}}
  function publish(){
    if(pubBusy)return pubBusy;clearTimeout(pubT);
    return pubBusy=(async()=>{
      if(pending.some(o=>!o.path.startsWith('log/')))await flush();
      if(!due())return;const t=Date.now();pubEv('start',{at:t});
      try{await putPub()}catch(e){pubEv('fail',{msg:e.message});pubT=setTimeout(()=>publish().catch(()=>{}),120e3);throw e}
      if(lastSave>t){ls.set(PK,String(lastSave));setTimeout(arm,0)}else ls.del(PK);
      pubEv('sent',{at:t})})().finally(()=>{pubBusy=null})}
  FW.gh.publish=publish;FW.gh.pubDue=due;
  // 開後台時：上次關掉前沒送成的，補送一次
  async function resumePub(){const j=await readPub();const d=due();if(!d)return;if((+j.at||0)>=d)ls.del(PK);else{lastSave=lastSave||d;arm()}}

  const query=(col,ops=[])=>{
    const run=()=>{let docs=colDocs(col);
      for(const o of ops){
        if(o[0]==='where'){const[,f,op,v]=o;docs=docs.filter(d=>{const x=d.data()?.[f];return op==='<'?x<v:op==='<='?x<=v:op==='>'?x>v:op==='>='?x>=v:op==='=='?x===v:op==='!='?x!==v:op==='in'?v.includes(x):op==='array-contains'?Array.isArray(x)&&x.includes(v):true})}
        if(o[0]==='orderBy'){const[,f,dir]=o;docs.sort((a,b)=>{const x=a.data()?.[f],y=b.data()?.[f];return(x>y?1:x<y?-1:0)*(dir==='desc'?-1:1)})}
        if(o[0]==='limit')docs=docs.slice(0,o[1]);
        if(o[0]==='limitToLast')docs=docs.slice(-o[1])}
      return{docs,size:docs.length,empty:!docs.length,forEach:f=>docs.forEach(f)}};
    const q={get:async()=>run(),
      onSnapshot:(cb,err)=>{const f=()=>cb(run());subs.add(f);queueMicrotask(f);return()=>subs.delete(f)},
      doc:id=>doc(col+'/'+(id??Math.random().toString(36).slice(2,12))),
      add:async d=>{const r=doc(col+'/'+Date.now().toString(36)+Math.random().toString(36).slice(2,7));await r.set(d);return r}};
    for(const k of['where','orderBy','limit','limitToLast','startAt','startAfter','endAt','endBefore'])q[k]=(...a)=>query(col,[...ops,[k,...a]]);
    return q};
  const okPath=p=>/^[\w-]+\/[^/]+$/.test(p);
  const doc=path=>({id:path.split('/').pop(),path,
    get:async()=>docSnap(path),
    onSnapshot:(cb)=>{const f=()=>cb(docSnap(path));subs.add(f);queueMicrotask(f);return()=>subs.delete(f)},
    set:async(d,o)=>{if(!okPath(path))throw new Error('路徑格式不對：'+path);return queue(mkOp(path,o?.merge?{...(store.get(path)||{}),...d}:d,o))},
    update:async d=>{if(!store.has(path))throw new Error('文件不存在 '+path);return queue(mkOp(path,{...store.get(path),...d}))},
    delete:async()=>{if(!store.has(path))return;return queue({path,del:true,from:clone(store.get(path))})}});
  const DB={doc,collection:col=>query(col),_store:store,pull,flush};FW.gh.store=store;FW.gh.db=DB;

  /* 每 45 秒看一下有沒有別人改過（GitHub 回 304 不算用量），切回分頁時也檢查 */
  const poll=()=>{if(document.visibilityState==='visible'&&!pending.some(o=>!o.path.startsWith('log/'))&&!busy)pull().catch(e=>console.warn('同步失敗',e))};
  setInterval(poll,45000);document.addEventListener('visibilitychange',poll);

  /* ---------- 登入（貼 token） ---------- */
  let ME=null,PERM=null,loginRes=null;
  const loginReady=new Promise(r=>loginRes=r);
  function setSync(t,bad){const s=document.getElementById('sync');if(s&&t){s.textContent=t;s.classList?.toggle('bad',!!bad)}}
  function loginNeeded(msg){TOKEN='';SESS=null;ls.del(TK);ls.del(AK);showLogin(msg)}
  function showLogin(msg){
    let d=document.getElementById('ghLogin');
    if(!d){d=document.createElement('div');d.id='ghLogin';d.className='gh-login';document.body.append(d)}
    d.innerHTML=`<form class="card"><h2>🔑 登入伍輪後台</h2>
      <p>後台的資料放在私人 repo <b>${OWNER}/${REPO}</b>，用你的 GitHub 帳號登入，這台裝置就會記住。</p>
      ${msg?`<p class="gh-err" role="alert">${esc(msg)}</p>`:''}
      <p class="gh-oauth" hidden><button class="btn p" type="button" data-oauth>🐙 用 GitHub 登入</button></p>
      <details class="gh-pat"><summary>改用 token 登入</summary>
      <label>GitHub token<input name="t" type="password" autocomplete="off" required placeholder="github_pat_…" spellcheck="false"></label>
      <p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn p">登入</button><a class="btn" href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">建立 token ↗</a></p>
      <details><summary>怎麼建立 token？</summary><ol>
        <li>按「建立 token」，名稱填「伍輪後台」，Expiration 選 1 年（到期再重建一次）。</li>
        <li>Resource owner 選 <b>${OWNER}</b>；Repository access 選「Only select repositories」，只勾 <b>${REPO}</b>。</li>
        <li>Permissions → Repository permissions → <b>Contents</b> 改成 <b>Read and write</b>（其他都不用開）。</li>
        <li>按 Generate token，把 github_pat_ 開頭的那串複製貼到上面。</li></ol>
        <p class="note">token 只存在這台瀏覽器，只會送給 GitHub。換電腦要再貼一次；在公用電腦用完請按右上角「登出」。</p></details></details>
      <p class="note">還沒有 GitHub 帳號？先到 <a href="https://github.com/signup" target="_blank" rel="noopener">github.com</a> 註冊，再請珞珞把你加成 ${REPO} 的協作者（Settings → Collaborators）。舊的 Claude 版後台已停用。</p></form>`;
    d.hidden=false;const f=d.querySelector('form');
    // 「用 GitHub 登入」：Worker 有設定才顯示；連不上 Worker 就自動展開貼 token
    oauthCfg().then(id=>{const o=d.querySelector('.gh-oauth');if(!o)return;
      if(id){o.hidden=false;const b=o.querySelector('button');b.focus();b.onclick=()=>{const st=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');sessionStorage.setItem(SK,st);if(FW.ghBack)sessionStorage.setItem('fw-gh-back',location.href);
        location.href='https://github.com/login/oauth/authorize?client_id='+encodeURIComponent(id)+'&state='+st}}
      else{d.querySelector('.gh-pat').open=true;f.t.focus()}});
    f.addEventListener('submit',async e=>{e.preventDefault();const b=f.querySelector('button');b.disabled=true;b.textContent='確認中…';TOKEN=f.t.value.trim();
      try{SESS=null;ls.del(AK);await whoami();ls.set(TK,TOKEN);d.hidden=true;d.innerHTML='';loginRes()}catch(x){TOKEN='';b.disabled=false;b.textContent='登入';showLogin(x.status===401?'這個 token 不對，請重新複製一次（github_pat_ 開頭）。':x.status===404?`這個 token 看不到 ${REPO}。請確認 Repository access 有勾它，而且你已經被加成協作者。`:x.status===403?'這個 token 權限不夠，Contents 要開 Read and write。':x.message)}})}
  let cfgP=null;
  const oauthCfg=()=>cfgP||(cfgP=Promise.race([fetch(AUTH+'/gh/cfg').then(r=>r.ok?r.json():{}).then(j=>/^[\w.]+$/.test(j.client_id||'')?j.client_id:'').catch(()=>''),new Promise(r=>setTimeout(()=>r(''),5000))]));
  async function whoami(){
    const u=await gh('/user');const r=await gh(R(''));
    if(!r.private){throw new GhErr(0,`${REPO} 現在是公開的！為了安全，請先到 GitHub 把它改成私人再登入。`)}
    ME={id:'gh_'+u.login,login:u.login,name:u.name||u.login,avatarUrl:u.avatar_url||`https://github.com/${u.login}.png`};
    PERM=r.permissions||{};if(!PERM.push)throw new GhErr(403,'這個 token 只能讀不能寫');
    FW.gh.me=ME;sw(TOKEN)}
  FW.gh.token=async()=>{try{await fresh()}catch(e){}return TOKEN||''}; // 給直播小工具 Worker 驗證身分用
  FW.gh.logout=()=>{ls.del(TK);ls.del(AK);ls.del(CK);sw('');location.reload()};

  /* 圖片：把 token 交給 admin/gh-sw.js，讓 ./_blob/<id> 可以讀私人 repo 的 assets/<id> */
  function sw(t){if(FW.noSw||!('serviceWorker' in navigator))return; // 場控 HUD 頁不用圖片
  navigator.serviceWorker.register('gh-sw.js').then(()=>navigator.serviceWorker.ready).then(r=>{(r.active||navigator.serviceWorker.controller)?.postMessage({fwToken:t,owner:OWNER,repo:REPO,br:BR})}).catch(e=>console.warn('圖片功能沒有啟動',e))}
  navigator.serviceWorker?.addEventListener?.('message',e=>{if(e.data==='fw-need-token'&&TOKEN)sw(TOKEN)});

  /* 被停用的成員（people/<id>.active=false）：清掉這台裝置記住的登入和資料，整頁擋住（後台和場控 HUD 都適用）。
     這是畫面上的擋法；要讓他的 GitHub 帳號也讀不到資料，要到資料 repo 移除協作者（身分管理頁有連結）。站長本人不會被擋。 */
  const isOff=()=>!!ME&&ME.login!==OWNER&&store.get('people/'+ME.id)?.active===false;
  let isBlocked=false;
  function blocked(){
    if(isBlocked)return;isBlocked=true;subs.clear();store.clear();base.clear();HIST.clear();pending=[];inflight=[];waiters=[];clearTimeout(timer);clearTimeout(pubT);[TK,AK,CK,PK].forEach(ls.del);sw('');TOKEN='';SESS=null;
    const d=document.createElement('div');d.id='ghLogin';d.className='gh-login';d.innerHTML='<div class="card" role="alert"><h2>🔒 後台權限已停用</h2><p>你的後台權限已被管理員停用，這台裝置記住的登入也清掉了。如果這是誤會，請聯絡珞珞。</p></div>';
    document.body.replaceChildren(d)}

  // 開機失敗時把真正的原因寫在畫面上（不然只會看到「連不上後台資料庫」）
  function bootFail(t){const g=document.getElementById('gate');if(g){g.hidden=false;g.textContent=t+'。請按重新整理再試一次；一直失敗的話，按下面的按鈕重新登入。';const b=Object.assign(document.createElement('button'),{type:'button',className:'btn',textContent:'重新登入'});b.style.marginLeft='8px';b.onclick=()=>FW.gh.logout();g.append(b)}else alert(t)}
  async function ready(){
    if(ready.p)return ready.p;
    return ready.p=(async()=>{
      // 等使用者貼 token、讀資料的這段時間，不要讓後台主程式的 12 秒逾時提示跳出來（FW.gh.waiting）
      FW.gh.waiting=true;
      if(TOKEN&&!hashMsg){try{await whoami();loginRes()}catch(e){if(e.status!==401)showLogin(SESS&&e.status===404?`你的 GitHub 帳號看不到 ${REPO}。請確認你已經被加成協作者，而且「伍輪後台登入」這個 GitHub App 有安裝在 ${REPO}。`:e.message)}}else showLogin(hashMsg);
      await loginReady;
      setSync('讀取資料中…');
      try{await pull(true)}catch(e){FW.gh.waiting=false;bootFail('讀取 GitHub 上的資料失敗：'+e.message);throw e}
      if(isOff()){blocked();return new Promise(()=>{})}
      subs.add(()=>{if(isOff())blocked()});resumePub().catch(()=>{});
      FW.gh.waiting=false;setSync('已同步 GitHub ✓');
      const me=document.getElementById('me');if(me&&!document.getElementById('ghOut')){const b=Object.assign(document.createElement('button'),{id:'ghOut',type:'button',className:'btn gh-out',textContent:'登出'});b.title='清掉這台裝置記住的登入';b.onclick=()=>{if(confirm('要登出並清掉這台裝置記住的登入嗎？'))FW.gh.logout()};me.after(b)}
      return true})()}

  /* ---------- 使用者 ---------- */
  const userNS={
    me:async()=>({...ME}),
    isOwner:async()=>ME?.login===OWNER,
    canEdit:async()=>!!PERM?.push,
    profiles:async ids=>{const P=colObj('people');const M=(store.get('cfg/members')?.list)||[];
      return Object.fromEntries(ids.map(id=>{if(String(id).startsWith('gh_')){const l=id.slice(3);return[id,{id,name:id===ME?.id?ME.name:l,avatarUrl:`https://github.com/${encodeURIComponent(l)}.png?size=64`}]}
        const k=P[id]?.k;const m=M.find(x=>x.k===k);return[id,{id,name:m?m.name:'舊帳號',avatarUrl:''}]}))}};

  /* ---------- 圖片上傳：放到 assets/<id> ---------- */
  const b64=async blob=>{const u8=new Uint8Array(await blob.arrayBuffer());let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
  const assetsNS={upload:async file=>{const glb=/\.glb$/i.test(file.name||'');  // 微奢收藏櫃的 3D 模型 .glb 上限 15MB，照片 4MB
    if(file.size>(glb?15e6:4e6))throw new Error(glb?'3D 模型太大（上限 15MB，可以在掃描 App 匯出時選低一點的畫質或減面）':'照片太大（上限 4MB）');
    const id='gh'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
    await gh(R('/contents/assets/'+id),{method:'PUT',body:{message:(glb?'後台：上傳 3D 模型 ':'後台：上傳照片 ')+id+'\n\n'+NOCI,content:await b64(file),branch:BR}});
    HEAD=null;pull.etag='';return{id,url:FW.blobBase+id}}};

  /* ---------- 下載：直接用瀏覽器下載 ---------- */
  const downloadsNS={save:async({filename,data})=>{const b=data instanceof Blob?data:new Blob([data],{type:'application/octet-stream'});const u=URL.createObjectURL(b);const a=Object.assign(document.createElement('a'),{href:u,download:filename||'download'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}};

  /* ---------- AI：這裡沒有內建 Claude，改成「複製提示詞 → 貼回結果」（D4 會換成專用小頁面） ---------- */
  const AI_PAGE='https://claude.ai/artifact/Er8vmnKYUEDUCvK4ZqU4wK'; // 伍輪 AI 小編（Claude 小頁面，用自己的額度；原始檔 tools/phaseD/ai-page.html）
  FW.ghAi=prompt=>new Promise(res=>{
    const d=document.createElement('dialog');d.className='gh-ai';
    d.innerHTML=`<form method="dialog" class="card"><h3>✨ AI 潤飾</h3><ol><li><button class="btn p" type="button" data-cp>複製提示詞</button></li><li>打開 <a class="btn" href="${AI_PAGE}" target="_blank" rel="noopener">✨ AI 小編 ↗</a>，貼上後按「產生」，再按「複製結果」。<span class="note">（AI 小編打不開時，也可以貼到 <a href="https://claude.ai/new" target="_blank" rel="noopener">Claude 對話</a>）</span></li><li>把結果貼到下面。</li></ol>
      <textarea rows="6" placeholder='{"t":"…","s":"…","tags":["…"]}'></textarea><p class="gh-err" hidden></p>
      <p style="display:flex;gap:8px"><button class="btn p" value="ok">用這個結果</button><button class="btn" value="no">取消</button></p></form>`;
    document.body.append(d);d.showModal();
    d.querySelector('[data-cp]').onclick=async e=>{try{await navigator.clipboard.writeText(prompt);e.target.textContent='✅ 已複製'}catch(x){prompt&&window.prompt('請手動複製',prompt)}};
    d.addEventListener('close',()=>{const v=d.returnValue;const t=d.querySelector('textarea').value;d.remove();if(v!=='ok')return res(null);
      try{const m=t.match(/\{[\s\S]*\}/);res(JSON.parse(m?m[0]:t))}catch(e){(window.toast||alert)('貼上的內容不是 JSON，請把 Claude 回覆的 {…} 整段貼上');res(null)}})});

  /* ---------- 時光機：讀 Git 歷史 ---------- */
  const SKIP=/^(log|join|keylog|mailState|people)\//;
  const tm={
    snap:async()=>{}, // 每次存檔本來就是一個 commit，不用另外存
    async all(){const L=await gh(R(`/commits?sha=${BR}&path=data&per_page=60`));const out=[];
      for(const c of L){const by=c.author?.login?'gh_'+c.author.login:'';const at=Date.parse(c.commit.author.date);
        for(const line of String(c.commit.message).split('\n')){const m=line.match(/^fw:(set|del) (\S+)(?: (.+))?$/);if(!m||SKIP.test(m[2]))continue;
          const d=store.get(m[2])||{};out.push({id:c.sha+'|'+m[2],sha:c.sha,parent:c.parents?.[0]?.sha,path:m[2],at,by,act:m[3]||(m[1]==='del'?'刪除':'修改'),t:String(d.title||d.t||d.n||d.name||d.w||'').slice(0,60)})}}
      return out},
    prune:async()=>{},
    async restore(id){const[sha,path]=id.split('|');const c=await gh(R('/commits/'+sha));const p=c.parents?.[0]?.sha;if(!p)return false;
      const[col,key]=split(path);let old;try{old=JSON.parse(await gh(R(`/contents/data/${col}.json?ref=${p}`),{raw:true}))[key]}catch(e){if(e.status===404)old=undefined;else throw e}
      const ref=doc(path);if(old===undefined){if(store.has(path))await queue({path,del:true,from:clone(store.get(path)),act:'還原（刪除）'})}else await queue({...mkOp(path,old),act:'還原'});return true}};
  FW.tm=tm;

  /* ---------- 接手 FW.use ---------- */
  const orig=FW.use;
  FW.use=async name=>{
    if(name==='db'){await ready();return DB}
    if(name==='user'){await ready();return userNS}
    if(name==='assets'){await ready();return assetsNS}
    if(name==='downloads')return downloadsNS;
    return null}; // sample / mcp 在 GitHub 版沒有
  FW.gdb=()=>DB;
  FW.badge?.('🐙 GitHub 版後台：資料存在私人 repo '+REPO);
})();
