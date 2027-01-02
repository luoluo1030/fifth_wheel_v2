/* 🃏 卡牌批量工具（2026-12-21）：接在 fw-cards-admin.js 後面（同一層，可以用 CARDS、CDF、CDIMG、cdR、db、myId、OWNER、esc、toast、twoStep、newId、getAssets、bg、blob）
   - 匯出：CSV（Excel 可直接開）或 JSON，可選要不要含 🔒 價格／店家（檔案只下載到自己電腦，不會上網站）
   - 批量匯入：貼上或選 CSV／JSON → 預覽（新增／更新／重複／有錯）→ 按確認才一次存檔（同一個 commit）
   - 重複比對：卡名＋卡號＋系列＋語言＋類型（鑑定卡再加鑑定公司＋分數），全半形、大小寫、空白、斜線不分
   - 批量上傳圖片：檔名對 id／卡號／卡名，_f 正面、_b 背面、_x 實拍照，自動配對，配不到的手動選
   - 卡牌管理權限：cfg/cardmgr {list:[GitHub 帳號]}，名單上的人登入後只看到卡牌分頁（介面限制；越權由資料 repo 的通知中心每天檢查） */
const CDTXT=f=>f.label.replace(/^🔒\s*/,'').replace(/（[^）]*）/g,'').trim();
const CDCOLS=['id',...CDF.map(f=>f.k),'f','b','x'];
const CDHEAD=Object.fromEntries([['id','id'],...CDF.map(f=>[f.k,CDTXT(f)]),['f','正面照'],['b','背面照'],['x','實拍照']]);
const CDPRIV=['pr','shop','memo'];
const cdN=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\s・·\-_/／.]+/g,'');
const cdKey=c=>c&&c.n?[cdN(c.n),cdN(c.no),cdN(c.set),c.lang||'',c.kind||'raw',c.kind==='slab'?cdN(c.gco)+'@'+cdN(c.gr):''].join('|'):'';
// 同一張卡：先找每個版本欄位都一樣的；只有不同版本時也回傳，由呼叫的地方擋下相加
const cdFindDup=(c,skip)=>{const k=cdKey(c),L=k?Object.values(CARDS).filter(x=>x.id!==skip&&cdKey(x)===k):[];return L.find(x=>!cdDiffs([c,x]).length)||L[0]||null};
const cdLabel=c=>[c.n||'未命名',c.set,c.no,c.kind&&c.kind!=='raw'?CDK[c.kind]:''].filter(Boolean).join('・');
const cdDefaults=()=>{const d={};for(const f of CDF)d[f.k]=f.type==='check'?true:f.k==='qty'?1:f.type==='number'?0:f.list?f.list[0][0]:'';
  Object.assign(d,{kind:'raw',holo:'none',lang:'日文'});for(const[k]of CDIMG)d[k]='';return d};
function cdClean(d){if(d.kind!=='slab'){d.gco='';d.gr=''}if(d.kind==='pack'||d.kind==='frame'){d.holo='none';d.clear=''}if(!cdLand(d.kind,d.land))d.land='';if(d.kind!=='frame')d.inc='';return d}
const cdDay=()=>new Date(Date.now()+8*36e5).toISOString().slice(0,10).replace(/-/g,'');
async function cdDownload(name,data,type){const b=new Blob([data],{type});try{const D=await FW.use('downloads');if(D){await D.save({filename:name,data:b});return}}catch(e){}
  const u=URL.createObjectURL(b);const a=Object.assign(document.createElement('a'),{href:u,download:name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}

/* ---------- CSV ---------- */
const cdCsvCell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s; // 防止 Excel 把內容當公式；匯入時會拿掉
  return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
function cdParseCSV(t){t=String(t).replace(/^\uFEFF/,'');const first=t.split(/\r?\n/,1)[0]||'';const del=first.split('\t').length>first.split(',').length?'\t':',';
  const rows=[];let row=[],cell='',q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];
    if(q){if(ch==='"'){if(t[i+1]==='"'){cell+='"';i++}else q=false}else cell+=ch}
    else if(ch==='"'&&cell==='')q=true;
    else if(ch===del){row.push(cell);cell=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(cell);rows.push(row);row=[];cell=''}
    else cell+=ch}
  if(cell!==''||row.length){row.push(cell);rows.push(row)}
  return rows.filter(r=>r.some(c=>String(c).trim()!==''))}
// 表頭：欄位代號（n、set…）或中文名稱（卡名、系列／彈數…）都認得
const CDHMAP=(()=>{const m={};for(const k of CDCOLS){m[cdN(k)]=k;m[cdN(CDHEAD[k])]=k}m[cdN('卡包名稱')]='n';m[cdN('卡框名稱')]='n';m[cdN('持有包數')]='qty';m[cdN('持有組數')]='qty';for(const[a,k]of[['張數','qty'],['數量','qty'],['系列','set'],['彈數','set'],['名稱','n'],['卡片名稱','n'],['價格','pr'],['店家','shop'],['公開','pub'],['資訊','info'],['備註','memo'],['日期','got'],['反光','holo'],['持有人','who']])m[cdN(a)]=k;return m})();
function cdExportText(fmt,priv){
  const cols=CDCOLS.filter(k=>priv||!CDPRIV.includes(k));
  const L=Object.values(CARDS).sort((a,b)=>(+a.order||0)-(+b.order||0)||String(a.n).localeCompare(String(b.n)));
  if(fmt==='json')return JSON.stringify(L.map(c=>Object.fromEntries(cols.map(k=>[k,c[k]??(k==='pub'?true:'')]))),null,2);
  const lab=(k,v)=>{const f=CDF.find(x=>x.k===k);if(!f)return v??'';if(f.type==='check')return v===false?'否':'是';if(f.list){const o=f.list.find(([a])=>a===v);return o?o[1]:(v??'')}return v??''};
  return '\uFEFF'+[cols.map(k=>CDHEAD[k]).join(','),...L.map(c=>cols.map(k=>cdCsvCell(lab(k,c[k]))).join(','))].join('\r\n')+'\r\n'}

/* ---------- 一列資料 → 卡片欄位（空白＝不改；新卡用預設值） ---------- */
function cdRow(src){ // src：{欄位代號: 文字}
  const d={},errs=[],warns=[];
  for(const[k,raw]of Object.entries(src)){let v=String(raw??'').trim();if(/^'[=+\-@]/.test(v))v=v.slice(1);if(v==='')continue;
    if(k==='id'){if(!/^[\w-]{1,100}$/.test(v))errs.push('id 格式不對（只能英數、_、-）');else d.id=v;continue}
    if(k==='f'||k==='b'||k==='x'){if(!/^[\w.-]{1,100}$/.test(v))errs.push(CDHEAD[k]+'要填後台照片檔名');else d[k]=v;continue}
    const f=CDF.find(x=>x.k===k);if(!f)continue;
    if(f.type==='check'){const t=cdN(v);if(['是','y','yes','true','1','公開','v','o','✓'].includes(t))d[k]=true;else if(['否','n','no','false','0','不公開','x'].includes(t))d[k]=false;else errs.push(`「${CDHEAD[k]}」要填 是／否`);continue}
    if(f.list){const t=cdN(v);const o=f.list.find(([a,b])=>cdN(a)===t||cdN(b)===t||cdN(b.replace(/（[^）]*）/g,''))===t);if(o)d[k]=o[0];else errs.push(`「${CDHEAD[k]}」不認得：${v.slice(0,20)}（可以填：${f.list.map(x=>x[1].replace(/（[^）]*）/g,'')).join('、')}）`);continue}
    if(k==='qty'){const n=+v.replace(/[,，張包組]/g,'');if(!Number.isSafeInteger(n)||n<1||n>9999)errs.push('張數要是 1～9999 的整數');else d.qty=n;continue}
    if(f.type==='number'){const n=+v;if(!isFinite(n))errs.push(`「${CDHEAD[k]}」要填數字`);else d[k]=n;continue}
    if(f.type==='date'){const m=v.normalize('NFKC').match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/);const dt=m&&new Date(Date.UTC(+m[1],+m[2]-1,+m[3]));
      if(!dt||dt.getUTCMonth()!==+m[2]-1)errs.push('入手日期格式要像 2026-12-20');else d[k]=dt.toISOString().slice(0,10);continue}
    if(f.max&&v.length>f.max){warns.push(`「${CDHEAD[k]}」太長，只保留前 ${f.max} 字`);v=v.slice(0,f.max)}
    d[k]=v}
  return{d,errs,warns}}
function cdRowsFrom(text){const t=String(text||'').trim();if(!t)throw new Error('沒有內容');
  if(/^[[{]/.test(t)){let j;try{j=JSON.parse(t)}catch(e){throw new Error('JSON 格式不對：'+e.message)}
    const arr=Array.isArray(j)?j:Object.entries(j).map(([id,v])=>({id,...(v&&typeof v==='object'?v:{})}));
    return arr.filter(x=>x&&typeof x==='object').map(o=>{const s={};for(const[k,v]of Object.entries(o)){const kk=CDHMAP[cdN(k)];if(kk)s[kk]=typeof v==='boolean'?(v?'是':'否'):v==null?'':typeof v==='object'?'':String(v)}return s})}
  const R=cdParseCSV(t);if(R.length<2)throw new Error('至少要有一行表頭和一行資料');
  const H=R[0].map(h=>CDHMAP[cdN(String(h).replace(/^🔒/,'').replace(/（[^）]*）/g,''))]||null);
  if(!H.includes('n')&&!H.includes('id'))throw new Error('第一行要是表頭，而且要有「卡名」欄（可以先下載範本）');
  return R.slice(1).map(r=>{const s={};H.forEach((k,i)=>{if(k)s[k]=r[i]??''});return s})}

/* ---------- 匯入預覽 ---------- */
let CDIMP=[],CDIMPUB=false; // CDIMPUB：新卡沒填「公開到網站」時要不要公開，預設先不公開
const cdPubOf=r=>r.d.pub??CDIMPUB;
function cdPlan(text){CDIMPUB=false;const src=cdRowsFrom(text);if(src.length>2000)throw new Error('一次最多 2000 筆，請分批匯入');const seen=new Map();
  CDIMP=src.map((s,i)=>{const{d,errs,warns}=cdRow(s);const r={i:i+2,d,errs,warns,act:'new',to:''};
    if(!errs.length&&!d.n&&!(d.id&&CARDS[d.id]))errs.push(d.id?'找不到這個 id，新卡要有卡名':'沒有卡名');
    if(errs.length){r.st='err';r.act='skip';return r}
    if(d.id&&CARDS[d.id]){r.to=d.id;const at=seen.get('id:'+d.id);if(at){r.st='dupf';r.act='skip';r.dupOf=at;return r}seen.set('id:'+d.id,r.i);r.st='upd';r.act='upd';return r}
    const probe=cdClean({...cdDefaults(),...d});const k=cdKey(probe);
    // 同卡名卡號可能有好幾個版本：先找有填的欄位都一樣的那張；都不一樣就當成不同版本，只能另外新增或略過
    const same=k?Object.values(CARDS).filter(c=>cdKey(c)===k):[],hit=same.find(c=>!cdRowDiff(d,c).length)||same[0];
    if(hit){r.st='dup';r.act='skip';r.to=hit.id;r.ver=cdRowDiff(d,hit);return r}
    // 檔案裡兩行寫同一個新的 id：第二行先略過，要留哪一行由人選（選「仍然新增」會給新的 id）
    if(d.id&&seen.has('id:'+d.id)){r.st='dupf';r.act='skip';r.dupOf=seen.get('id:'+d.id);r.sameId=true;return r}
    if(d.id)seen.set('id:'+d.id,r.i);
    if(k&&seen.has(k)){r.st='dupf';r.act='skip';r.dupOf=seen.get(k);return r}
    if(k)seen.set(k,r.i);r.st='new';return r});
  cdImpDraw()}
const cdRowDiff=(d,c)=>CDDIFF.filter(([k])=>d[k]!=null&&cdVal(d,k)!==cdVal(c,k)); // 匯入那行有填、而且和網站上那張不一樣的版本欄位
const CDACT={new:'新增',upd:'更新這張',merge:'張數相加',skip:'略過'};
function cdImpDraw(){const box=$('cdImpP');if(!box)return;
  const cnt=a=>CDIMP.filter(r=>r.act===a).length;
  const st={new:'🆕 新增',upd:'✏️ 更新',dup:'⚠️ 已經有',dupf:'⚠️ 檔案內重複',err:'❌ 有錯'};
  const acts=r=>r.st==='err'?['skip']:r.st==='upd'?['upd','skip']:r.st==='dup'?(r.ver.length?['skip','new']:['skip','merge','upd','new']):r.st==='dupf'?(r.to?['skip','upd']:['skip','new']):['new','skip'];
  const diff=r=>{if(r.act!=='upd'&&r.st!=='upd')return'';const o=CARDS[r.to]||{};const ch=Object.keys(r.d).filter(k=>k!=='id'&&String(o[k]??'')!==String(r.d[k]));return ch.length?'改：'+ch.map(k=>CDHEAD[k]).join('、'):'沒有變動'};
  const note=r=>[...r.errs,...r.warns,r.act==='new'?(cdPubOf(r)?'🌐 會公開到網站':'🔒 先不公開')+(r.d.pub==null?'（沒填）':''):'',(r.act==='upd'||r.act==='merge')&&r.d.pub!=null&&r.d.pub!==((CARDS[r.to]||{}).pub!==false)&&r.act==='upd'?(r.d.pub?'🌐 會改成公開':'🔒 會改成不公開'):'',r.st==='dup'?'網站上已有：'+cdLabel(CARDS[r.to]||{}):'',r.st==='dup'&&r.ver.length?`${r.ver.map(x=>x[1]).join('、')}不一樣，可能是不同版本，不能相加`:'',r.st==='dupf'?(r.to?`跟第 ${r.dupOf} 行是同一張卡；選「更新這張」會蓋掉那一行填的同一欄`:r.sameId?`和第 ${r.dupOf} 行寫了同一個 id；要新增的話會另外給新的 id`:`跟第 ${r.dupOf} 行重複`):'',r.act==='merge'?`張數 ${+(CARDS[r.to]||{}).qty||1} → ${Math.min(9999,(+(CARDS[r.to]||{}).qty||1)+(r.d.qty||1))}`:'',diff(r)].filter(Boolean).map(esc).join('<br>');
  const dups=CDIMP.filter(r=>r.st==='dup').length,N=CDIMP.filter(r=>r.act==='new'),blankN=N.filter(r=>r.d.pub==null).length,on=N.filter(cdPubOf).length;
  const old=CDIMP.filter(r=>r.act==='upd'||r.act==='merge'),chg=v=>old.filter(r=>r.act==='upd'&&r.d.pub===v&&((CARDS[r.to]||{}).pub!==false)!==v).length;
  box.innerHTML=`<p class="note" style="margin:8px 0">共 ${CDIMP.length} 行：新增 ${cnt('new')}、更新 ${cnt('upd')}、張數相加 ${cnt('merge')}、略過 ${cnt('skip')}。空白的格子＝保留原本的內容。</p>
    <p class="note cdb-pub" style="margin:0 0 8px">公開設定：新卡會公開 <b>${on}</b> 筆、只放後台 <b>${N.length-on}</b> 筆；舊卡改成公開 ${chg(true)} 筆、改成不公開 ${chg(false)} 筆、維持原設定 ${old.length-chg(true)-chg(false)} 筆。</p>
    ${blankN?`<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 8px"><span class="note" style="margin:0">沒填「公開到網站」的新卡 ${blankN} 筆：</span><button class="btn" type="button" data-cdpub="0" aria-pressed="${!CDIMPUB}">🔒 先不公開</button><button class="btn" type="button" data-cdpub="1" aria-pressed="${CDIMPUB}">🌐 全部公開</button></p>`:''}
    ${dups?`<p style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 8px"><span class="note" style="margin:0">⚠️ 已經有的 ${dups} 張全部：</span>${['skip','merge','upd'].map(a=>`<button class="btn" type="button" data-cdall="${a}">${CDACT[a]}</button>`).join('')}</p>`:''}
    <div class="cdb-tw"><table class="cdb-t"><thead><tr><th>行</th><th>狀態</th><th>卡</th><th>張數</th><th>要怎麼做</th><th>說明</th></tr></thead><tbody>${CDIMP.map((r,j)=>`<tr class="cdb-${r.st}"><td>${r.i}</td><td>${st[r.st]}</td><td>${esc(cdLabel(r.st==='upd'||(r.st==='dupf'&&r.to)?{...CARDS[r.to],...r.d}:r.d))}</td><td>${r.d.qty??''}</td>
      <td><select data-cdj="${j}"${r.st==='err'?' disabled':''}>${acts(r).map(a=>`<option value="${a}"${r.act===a?' selected':''}>${a==='new'&&r.st!=='new'?'仍然新增一筆':CDACT[a]}</option>`).join('')}</select></td><td class="note">${note(r)}</td></tr>`).join('')}</tbody></table></div>
    <p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="button" id="cdImpGo"${cnt('new')+cnt('upd')+cnt('merge')?'':' disabled'}>✅ 確認匯入 ${cnt('new')+cnt('upd')+cnt('merge')} 筆</button><button class="btn" type="button" data-cdclose>取消</button></p>`}
async function cdImpApply(btn){const out=new Map(),now=Date.now();const take=id=>out.get(id)||{...CARDS[id]};
  for(const r of CDIMP){if(r.act==='skip')continue;
    if(r.act==='new'){const id=r.d.id&&!CARDS[r.d.id]&&!out.has(r.d.id)?r.d.id:newId('cd');out.set(id,{...cdDefaults(),...r.d,pub:cdPubOf(r),id})}
    else if(r.act==='upd'){out.set(r.to,{...take(r.to),...r.d,id:r.to})}
    else if(r.act==='merge'){const c=take(r.to);const add={};for(const[k,v]of Object.entries(r.d))if(k!=='qty'&&k!=='id'&&(c[k]===''||c[k]==null))add[k]=v;
      out.set(r.to,{...c,...add,qty:Math.min(9999,(+c.qty||1)+(r.d.qty||1)),id:r.to})}}
  if(!out.size)return;btn.disabled=true;btn.textContent='存檔中…';
  try{await Promise.all([...out.values()].map(c=>db.doc('cards/'+c.id).set({...cdClean(c),by:myId,at:now})));
    toast(`已匯入 ${out.size} 筆卡牌，約 3 分鐘後會更新到網站`);cdTool('')}
  catch(e){console.warn(e);btn.disabled=false;btn.textContent='✅ 再試一次';toast('匯入失敗：'+(e.message||'請再試一次'))}}

/* ---------- 重複檢查（現有的卡） ----------
   2026-12-25：收藏者、稀有度、反光或公開設定不一樣的，當成不同版本，只列出差異、不給合併（例如銀閃和金閃）。
   合併時卡冊裡的格子會在同一次存檔改指到留下來的那張。 */
const CDDIFF=[['who','誰的收藏'],['rar','稀有度'],['holo','反光效果'],['clear','透明卡'],['land','橫式'],['pub','公開到網站']];
const cdVal=(c,k)=>k==='pub'?(c.pub===false?'不公開':'公開'):k==='holo'?(c.holo||'none'):k==='rar'?cdN(c.rar):String(c[k]||'');
const cdDiffs=g=>CDDIFF.filter(([k])=>new Set(g.map(c=>cdVal(c,k))).size>1);
const cdShow=(c,k)=>k==='pub'?cdVal(c,k):((CDF.find(f=>f.k===k).list||[]).find(o=>o[0]===c[k])||[])[1]||c[k]||'（空白）';
const cdKeep=g=>[...g].sort((a,b)=>(!!b.f-!!a.f)||((+a.order||0)-(+b.order||0)))[0];
const cdInBinders=ids=>Object.values(BINDERS).map(b=>[b,Object.entries(b.sl||{}).filter(([,v])=>ids.includes(v)).length]).filter(x=>x[1]);
function cdDupGroups(){const m=new Map();for(const c of Object.values(CARDS)){const k=cdKey(c);if(!k)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(c)}
  const out=[];for(const g of m.values()){if(g.length<2)continue;const s=new Map();for(const c of g){const k=CDDIFF.map(([k])=>cdVal(c,k)).join('|');if(!s.has(k))s.set(k,[]);s.get(k).push(c)}
    for(const x of s.values())if(x.length>1)out.push(x);if(s.size>1)out.push(Object.assign([...s.values()].map(x=>x[0]),{diff:true}))}
  return out}
function cdDupDraw(){const G=cdDupGroups();
  return G.length?`<p class="note">找到 ${G.length} 組卡名、卡號、系列、語言、類型都一樣的卡。「合併」會留下有照片的那一筆，張數相加、空白欄位用另一筆補上，其他筆刪掉，卡冊裡的格子也會一起換過去。收藏者、稀有度、反光或公開設定不同的，可能是不同版本，不能直接合併。</p>`+G.map((g,i)=>{const D=cdDiffs(g),bk=g.diff?[]:cdInBinders(g.map(c=>c.id));
    return `<div class="card" style="margin:8px 0;padding:10px"><b>${g.diff?'🔀 可能是不同版本：':''}${esc(cdLabel(g[0]))}</b><ul style="margin:6px 0">${g.map(c=>`<li>${esc(c.id)}：×${+c.qty||1}${c.f?'・有照片':''}${c.pub===false?'・不公開':''}${D.length?'・'+D.map(([k,n])=>`${n}「${esc(cdShow(c,k))}」`).join('、'):''} <button class="btn" type="button" data-cd="${esc(c.id)}" style="padding:2px 8px">打開</button></li>`).join('')}</ul>${bk.length?`<p class="note" style="margin:0 0 6px">📒 會一起更新的卡冊：${bk.map(([b,n])=>`${esc(b.n||'未命名')}（${n} 格）`).join('、')}</p>`:''}${g.diff?'<p class="note" style="margin:0">確定是同一張的話，先把上面不同的欄位改成一樣，再回來合併。</p>':`<button class="btn" type="button" data-cdmerge="${esc(g.map(c=>c.id).join(' '))}">合併成一筆（共 ${g.reduce((s,c)=>s+(+c.qty||1),0)} 張）</button>`}</div>`}).join(''):'<p class="note">✅ 沒有找到重複的卡。</p>'}
async function cdMerge(g){const keep=cdKeep(g);const c={...keep};
  for(const o of g){if(o===keep)continue;for(const[k,v]of Object.entries(o))if(!['id','by','at','qty'].includes(k)&&(c[k]===''||c[k]==null)&&v!==''&&v!=null)c[k]=v;
    for(const[k,m]of[['info',300],['memo',1200]])if(o[k]&&o[k]!==c[k]&&!String(c[k]||'').includes(o[k]))c[k]=[c[k],o[k]].filter(Boolean).join('\n').slice(0,m)}
  c.qty=Math.min(9999,g.reduce((s,x)=>s+(+x.qty||1),0));
  const gone=g.filter(x=>x!==keep).map(x=>x.id),now=Date.now(),swap=sl=>Object.fromEntries(Object.entries(sl||{}).map(([k,v])=>[k,gone.includes(v)?c.id:v]));
  // 同一輪送出＝同一個 commit：留下的卡、卡冊格子、刪掉的卡
  // 有人剛改過其中一筆就整組都不存，免得張數只加一半
  const bk=cdInBinders(gone).map(([b])=>b);
  await FW.gh.group('有人剛改過這組卡，這次沒有合併。請看過最新內容再合併一次',['cards/'+c.id,...bk.map(b=>'binders/'+b.id),...gone.map(id=>'cards/'+id)],()=>Promise.all([
    db.doc('cards/'+c.id).set({...c,by:myId,at:now}),...bk.map(b=>db.doc('binders/'+b.id).set({...b,sl:swap(b.sl),by:myId,at:now})),...gone.map(id=>db.doc('cards/'+id).delete())]),
    w=>![...w].some(([p,b])=>p.startsWith('binders/')&&Object.values(b.sl||{}).some(v=>gone.includes(v)))); // 途中有人把要刪的卡放進別格，也整組不寫
  if(CBW.sl){CBW.sl=swap(CBW.sl);if(CBW.base)CBW.base=swap(CBW.base);if($('cbBox')?.innerHTML&&!$('cbwF'))cbwDraw()}toast('已合併')}

/* ---------- 批量上傳圖片 ---------- */
let CDIMG_Q=[];
function cdImgGuess(name){let s=String(name).replace(/\.[^.]+$/,'').normalize('NFKC').trim(),face='f',m;
  if((m=s.match(/^(.*?)[\s_.\-]+(f|front|b|back|x|slab|photo)$/i))){s=m[1];const t=m[2].toLowerCase();face=t==='b'||t==='back'?'b':t==='f'||t==='front'?'f':'x'}
  else if((m=s.match(/^(.*?)[\s_.\-]*(正面|背面|實拍照?|盒照)$/))){s=m[1];face=m[2]==='背面'?'b':m[2]==='正面'?'f':'x'}
  s=s.replace(/[\s_.\-]*[(（]\d+[)）]$/,'');const k=cdN(s);if(!k)return{face,ids:[]};
  const L=Object.values(CARDS);let ids=L.filter(c=>c.id===s||cdN(c.id)===k).map(c=>c.id);
  if(!ids.length)ids=L.filter(c=>c.no&&cdN(c.no)===k).map(c=>c.id);
  if(!ids.length)ids=L.filter(c=>c.no&&(cdN(c.n+c.no)===k||cdN(c.set+c.no)===k||cdN(c.no+c.n)===k)).map(c=>c.id);
  if(!ids.length)ids=L.filter(c=>cdN(c.n)===k).map(c=>c.id);
  return{face,ids}}
function cdImgAdd(files){for(const file of files){if(!/^image\//.test(file.type))continue;const g=cdImgGuess(file.name);CDIMG_Q.push({file,url:URL.createObjectURL(file),face:g.face,id:g.ids.length===1?g.ids[0]:'',n:g.ids.length})}cdImgDraw()}
function cdImgDraw(){const box=$('cdImgP');if(!box)return;
  const opts=Object.values(CARDS).sort((a,b)=>cdLabel(a).localeCompare(cdLabel(b)));
  const taken=new Map();CDIMG_Q.forEach((q,j)=>{if(q.id){const k=q.id+'|'+q.face;taken.set(k,(taken.get(k)||0)+1)}});
  const ok=CDIMG_Q.filter(q=>q.id).length,clash=CDIMG_Q.some(q=>q.id&&taken.get(q.id+'|'+q.face)>1),again=CDIMG_Q.some(q=>q.err);
  box.innerHTML=CDIMG_Q.length?`<p class="note" style="margin:8px 0">${CDIMG_Q.length} 張照片，配對好 ${ok} 張。配不到的請手動選卡，不要的選「略過」。</p>
    <div class="cdb-tw"><table class="cdb-t"><thead><tr><th>照片</th><th>檔名</th><th>放到哪張卡</th><th>哪一面</th><th>說明</th></tr></thead><tbody>${CDIMG_Q.map((q,j)=>{const c=CARDS[q.id];
      const warn=[q.err?'❌ '+esc(q.err):'',!q.id?(q.n>1?`有 ${q.n} 張卡符合，請選一張`:'配不到，請手動選'):'',c&&c[q.face]?'⚠️ 會換掉這張卡現在的照片':'',taken.get(q.id+'|'+q.face)>1?'⚠️ 同一張卡的同一面選了不只一張照片':''].filter(Boolean).join('<br>');
      return `<tr class="${q.id?'':'cdb-err'}"><td><img src="${q.url}" alt="" style="width:56px;height:56px;object-fit:cover;border-radius:6px"></td><td>${esc(q.file.name)}</td>
      <td><select data-cdq="${j}" data-k="id"><option value="">— 略過 —</option>${opts.map(o=>`<option value="${esc(o.id)}"${o.id===q.id?' selected':''}>${esc(cdLabel(o))}</option>`).join('')}</select></td>
      <td><select data-cdq="${j}" data-k="face">${CDIMG.map(([k,n])=>`<option value="${k}"${k===q.face?' selected':''}>${esc(n.replace(/（[^）]*）/g,''))}</option>`).join('')}</select></td><td class="note">${warn}</td></tr>`}).join('')}</tbody></table></div>
    <p style="display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-top:10px"><label style="display:flex;gap:6px;align-items:center"><input type="radio" name="cdcrop" value="auto" checked> 自動置中裁切（照片已經拍正、裁好）</label><label style="display:flex;gap:6px;align-items:center"><input type="radio" name="cdcrop" value="hand"> 每張自己裁切</label></p>
    <p class="note" style="margin:4px 0">正面、背面會照卡的類型裁成 63:88（卡包 3:5、卡框照原比例）；實拍照不裁。⚠️ 照片上的價格標籤請先遮掉再上傳。</p>
    <p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn p" type="button" id="cdImgGo"${ok&&!clash?'':' disabled'}>${again?'🔁 再試一次':'⬆ 上傳'} ${ok} 張</button>${clash?'<span class="note" style="margin:0">同一張卡的同一面選了兩張以上，先留一張、其他改成「略過」。</span>':''}<button class="btn" type="button" data-cdclose>取消</button><span class="note" id="cdImgMsg" style="margin:0"></span></p>`:''}
async function cdAutoCrop(file,ratio){const bmp=await createImageBitmap(file,{imageOrientation:'from-image'});
  let w=bmp.width,h=bmp.height;if(ratio&&Math.abs(w/h-ratio)/ratio>.01){if(w/h>ratio)w=h*ratio;else h=w/ratio}
  const M=ratio?1200:1600,r=Math.min(1,M/Math.max(w,h));const c=document.createElement('canvas');c.width=Math.round(w*r);c.height=Math.round(h*r);
  c.getContext('2d').drawImage(bmp,(bmp.width-w)/2,(bmp.height-h)/2,w,h,0,0,c.width,c.height);
  const tb=(t,q)=>new Promise(res=>c.toBlob(res,t,q));const wb=await tb('image/webp',.85);return wb&&wb.type==='image/webp'?wb:await tb('image/jpeg',.85)}
async function cdImgApply(btn){const box0=$('cdImgP');const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}
  const hand=document.querySelector('[name="cdcrop"]:checked')?.value==='hand';const todo=CDIMG_Q.filter(q=>q.id&&CARDS[q.id]);const msg=$('cdImgMsg');
  // 分兩步：照片檔上傳（q.aid 記住，重試時不用再傳）→ 把照片放到卡片並存檔。兩步都成功才算完成，沒成功的留在清單
  const lock=document.querySelectorAll('#cdImgP select,#cdImgP input,#cdImgP button');lock.forEach(x=>x.disabled=true);btn.disabled=true;let n=0;const up=new Map(),done=new Set();
  for(const q of todo){n++;msg.textContent=`上傳中 ${n}/${todo.length}…`;q.err='';const c=CARDS[q.id];if(!c){q.err='這張卡已經被刪掉了';continue}
    const ratio=q.face==='x'?0:cdR(c.kind,c.land);
    if(!q.aid)try{const b=hand&&ratio?await FW.cropShrink(q.file,{ratio,max:1200,title:`裁切「${cdLabel(c)}」的${q.face==='b'?'背面':'正面'}`}):await cdAutoCrop(q.file,ratio);
      q.aid=(await A.upload(FW.fileOf(b,'card'))).id}
    catch(x){console.warn(x);q.err=x&&x.fwCancel?'你取消了裁切':'照片沒有上傳成功：'+FW.gh.why(x);continue}
    if(!up.has(q.id))up.set(q.id,[]);up.get(q.id).push(q)}
  if(up.size){msg.textContent='存檔中…';const now=Date.now();
    await Promise.all([...up].map(async([id,Q])=>{try{if(!CARDS[id])throw new Error('這張卡已經被刪掉了');await db.doc('cards/'+id).update({...Object.fromEntries(Q.map(q=>[q.face,q.aid])),by:myId,at:now});Q.forEach(q=>done.add(q))}
      catch(e){console.warn(e);Q.forEach(q=>q.err='照片已上傳，但沒有存到卡片：'+FW.gh.why(e))}}))}
  if(!box0.isConnected)return;
  CDIMG_Q.filter(q=>done.has(q)||!q.id).forEach(q=>URL.revokeObjectURL(q.url));const left=CDIMG_Q.filter(q=>q.id&&!done.has(q));
  toast(`已放上 ${done.size} 張照片${left.length?`，${left.length} 張沒成功，留在清單可以再試`:''}`);
  CDIMG_Q=left;if(left.length)cdImgDraw();else cdTool('')}

/* ---------- 卡牌管理權限 ---------- */
let CDMGR=[];
const cdMgrOn=()=>{const me=String(FW.gh?.me?.login||'').toLowerCase();return !OWNER&&!!me&&CDMGR.includes(me)};
function cdMgrApply(){const on=cdMgrOn();document.body.classList.toggle('fw-cardonly',on);
  if(on){const b=document.querySelector('nav button[role=tab][data-p="card"]');if(b&&b.getAttribute('aria-selected')!=='true')b.click();
    const s=$('me')?.querySelector('span');if(s&&!/卡牌管理員/.test(s.textContent))s.textContent=s.textContent.replace(/管理員$|成員$/,'')+'卡牌管理員'}}
addEventListener('keydown',e=>{if(document.body.classList.contains('fw-cardonly')&&(e.ctrlKey||e.metaKey)&&/^k$/i.test(e.key)){e.preventDefault();e.stopImmediatePropagation()}},true);
function cdMgrDraw(){return `<p class="note">名單上的 GitHub 帳號登入後台時，<b>只會看到 卡牌收藏這一頁</b>（看得到、也能改 🔒 價格和店家）。</p>
  <ol class="note"><li>先到 fifth_wheel_data 的 Settings → Collaborators 把他加成協作者（Write）。</li><li>再把他的 GitHub 帳號填到下面。</li></ol>
  <p class="note">⚠️ 這是後台畫面上的限制：GitHub 沒辦法只開放卡牌這一個檔案，懂技術的人還是能直接改私人 repo 的其他資料。所以每天 09:00 通知中心會檢查他前一天的存檔，改到卡牌以外的資料就發到 Discord 提醒你。</p>
  <ul style="margin:6px 0">${CDMGR.length?CDMGR.map(l=>`<li><b>${esc(l)}</b> <button class="btn" type="button" data-cdmgrdel="${esc(l)}" style="padding:2px 8px">移除</button></li>`).join(''):'<li class="note">目前沒有人。</li>'}</ul>
  <form id="cdMgrF" style="display:flex;gap:8px;flex-wrap:wrap"><input name="l" placeholder="GitHub 帳號，例如 octocat" maxlength="39" autocomplete="off" spellcheck="false" style="flex:1;min-width:180px"><button class="btn p">＋ 加入</button></form>`}
async function cdMgrSave(L){await db.doc('cfg/cardmgr').set({list:L,by:myId,at:Date.now()});toast('已更新卡牌管理權限')}

/* ---------- 工具列 ---------- */
function cdTool(which){const box=$('cdTool');if(!box)return;box.dataset.on=which;
  document.querySelectorAll('[data-cdtool]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cdtool===which));
  if(!which){box.innerHTML='';CDIMP=[];return}
  const head=t=>`<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h3 style="margin:0">${t}</h3><button class="btn" type="button" data-cdclose>✕ 關閉</button></div>`;
  if(which==='exp')box.innerHTML=head('⬇ 匯出卡牌資料')+`<p class="note">下載目前全部 ${Object.keys(CARDS).length} 筆卡牌（含不公開的）。CSV 可以用 Excel／Google 試算表打開，改完存成 CSV 再用「批量匯入」匯回來（有 id 的那行會更新原本的卡）。</p>
    <p style="display:flex;gap:16px;flex-wrap:wrap"><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="cdExpP"> 包含 🔒 入手價格、購入店家</label></p>
    <p class="note" id="cdExpW" hidden>⚠️ 檔案裡會有價格，請不要傳給別人或上傳到公開的地方。</p>
    <p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn p" type="button" data-cdexp="csv">下載 CSV</button><button class="btn" type="button" data-cdexp="json">下載 JSON</button></p>`;
  if(which==='imp')box.innerHTML=head('⬆ 批量匯入卡牌')+`<p class="note">貼上 CSV（從 Excel／Google 試算表直接複製整塊也可以）或 JSON，或選檔案。第一行要是表頭，欄位名稱跟範本一樣；有 id 的行會更新那張卡，沒有 id 的會新增。按「預覽」先看結果，確認後才會存檔。</p>
    <p style="display:flex;gap:8px;flex-wrap:wrap"><label class="btn" style="cursor:pointer">📄 選檔案<input type="file" id="cdImpF" accept=".csv,.tsv,.txt,.json,text/csv,application/json" hidden></label><button class="btn" type="button" id="cdTpl">下載範本</button></p>
    <textarea id="cdImpT" rows="6" style="width:100%;font-family:ui-monospace,monospace;font-size:13px" placeholder="卡名,系列／彈數,卡號,持有張數,語言,類型&#10;皮卡丘 ex,SV9 對戰搭檔,132/100,1,日文,一般"></textarea>
    <p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn p" type="button" id="cdImpGo0">🔍 預覽</button><span class="note" id="cdImpE" style="margin:0"></span></p><div id="cdImpP"></div>`;
  if(which==='img'){CDIMG_Q=[];box.innerHTML=head('🖼 批量上傳正面／背面照片')+`<p class="note">一次選多張照片，會照檔名自動配對：檔名用卡的 <b>id</b>、<b>卡號</b>或<b>卡名</b>，後面加 <code>_f</code> 正面、<code>_b</code> 背面、<code>_x</code> 實拍照（沒加就當正面）。例如 <code>132-100_f.jpg</code>、<code>132-100_b.jpg</code>、<code>皮卡丘ex_背面.jpg</code>。卡號裡的「/」請改成「-」。</p>
    <p><label class="btn p" style="cursor:pointer">📷 選照片（可多選）<input type="file" id="cdImgF" accept="image/*" multiple hidden></label></p><div id="cdImgP"></div>`}
  if(which==='dup')box.innerHTML=head('🔍 檢查重複的卡')+cdDupDraw();
  if(which==='mgr')box.innerHTML=head('🔐 卡牌管理權限')+cdMgrDraw();
  box.scrollIntoView({block:'nearest',behavior:'smooth'})}
function cdBulkStart(){const box=$('cdTool');if(!box)return;
  if(!document.getElementById('fw-cdb-css'))document.head.append(Object.assign(document.createElement('style'),{id:'fw-cdb-css',textContent:`
#cdTool:not(:empty){border:2px solid var(--line);border-radius:12px;padding:12px;margin:0 0 14px;background:var(--card,transparent)}
#cdTool textarea,#cdTool input:not([type=checkbox]):not([type=radio]),#cdTool select{font:inherit}
.cdb-tw{overflow:auto;max-height:60vh;border:1px solid var(--line);border-radius:8px}
.cdb-t{border-collapse:collapse;width:100%;font-size:14px}.cdb-t th,.cdb-t td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}
.cdb-t th{position:sticky;top:0;background:var(--bg);z-index:1}.cdb-t td.note{margin:0;font-size:12px}
.cdb-err td{opacity:.75}.cdb-dup,.cdb-dupf{background:rgb(255 200 0 / .08)}
[data-cdtool][aria-pressed=true],[data-cdpub][aria-pressed=true]{outline:2px solid currentColor}
body.fw-cardonly nav button[role=tab]:not([data-p=card]),body.fw-cardonly .panel:not(#p-card),body.fw-cardonly #fw-pins,body.fw-cardonly #now,body.fw-cardonly nav .grp,body.fw-cardonly .fw-sbtn,body.fw-cardonly #actBox,body.fw-cardonly .fw-mb,body.fw-cardonly [data-cdowner]{display:none!important}`}));
  document.querySelectorAll('[data-cdowner]').forEach(b=>b.hidden=!OWNER);
  db.doc('cfg/cardmgr').onSnapshot(s=>{CDMGR=((s.exists&&s.data().list)||[]).map(x=>String(x).toLowerCase());cdMgrApply();if(box.dataset.on==='mgr')cdTool('mgr')},()=>{});
  $('p-card')?.addEventListener('click',e=>{const t=e.target.closest('[data-cdtool]');if(t)cdTool(box.dataset.on===t.dataset.cdtool?'':t.dataset.cdtool)});
  box.addEventListener('click',async e=>{const t=e.target;
    if(t.closest('[data-cdclose]')){cdTool('');return}
    const ex=t.closest('[data-cdexp]');if(ex){const f=ex.dataset.cdexp,p=$('cdExpP').checked;await cdDownload(`伍輪卡牌${p?'_含價格':''}_${cdDay()}.${f}`,cdExportText(f,p),f==='json'?'application/json':'text/csv;charset=utf-8');return}
    if(t.id==='cdTpl'){const ex1={n:'皮卡丘 ex',set:'SV9 對戰搭檔',no:'132/100',qty:'1',lang:'日文',rar:'SAR',kind:'一般',holo:'全圖閃／特殊亮面',who:'珞珞',got:'2026-12-20',pub:'是'};
      const cols=CDCOLS.filter(k=>!['f','b','x'].includes(k));await cdDownload('伍輪卡牌_匯入範本.csv','\uFEFF'+cols.map(k=>CDHEAD[k]).join(',')+'\r\n'+cols.map(k=>cdCsvCell(ex1[k]||'')).join(',')+'\r\n','text/csv;charset=utf-8');return}
    if(t.id==='cdImpGo0'){$('cdImpE').textContent='';try{cdPlan($('cdImpT').value)}catch(x){$('cdImpE').textContent='❌ '+x.message;$('cdImpP').innerHTML=''}return}
    const pb=t.closest('[data-cdpub]');if(pb){CDIMPUB=pb.dataset.cdpub==='1';cdImpDraw();$('cdImpP').querySelector(`[data-cdpub="${+CDIMPUB}"]`)?.focus();return}
    const all=t.closest('[data-cdall]');if(all){CDIMP.forEach(r=>{if(r.st==='dup'&&(!r.ver.length||all.dataset.cdall==='skip'))r.act=all.dataset.cdall});cdImpDraw();return}
    if(t.id==='cdImpGo'){cdImpApply(t);return}
    if(t.id==='cdImgGo'){cdImgApply(t);return}
    const mg=t.closest('[data-cdmerge]');if(mg){if(!twoStep(mg,'確定合併？'))return;const ids=mg.dataset.cdmerge.split(' '),g=cdDupGroups().find(g=>!g.diff&&g.length===ids.length&&g.every(c=>ids.includes(c.id)));if(g){try{await cdMerge(g)}catch(x){toast('合併失敗：'+FW.gh.why(x))}}else toast('這組卡剛剛有變動，請再看一次');cdTool('dup');return}
    const op=t.closest('[data-cd]');if(op){cardForm(CARDS[op.dataset.cd]);return}
    const del=t.closest('[data-cdmgrdel]');if(del&&OWNER){if(!twoStep(del,'確定移除？'))return;try{await cdMgrSave(CDMGR.filter(x=>x!==del.dataset.cdmgrdel))}catch(x){toast('存檔失敗')}}});
  box.addEventListener('change',async e=>{const t=e.target;
    if(t.id==='cdExpP'){$('cdExpW').hidden=!t.checked;return}
    if(t.id==='cdImpF'&&t.files[0]){const f=t.files[0];if(f.size>5e6){toast('檔案太大（上限 5MB）');return}$('cdImpT').value=await f.text();t.value='';$('cdImpGo0').click();return}
    if(t.dataset.cdj!==undefined){CDIMP[+t.dataset.cdj].act=t.value;cdImpDraw();return}
    if(t.id==='cdImgF'){cdImgAdd([...t.files]);t.value='';return}
    if(t.dataset.cdq!==undefined){const q=CDIMG_Q[+t.dataset.cdq];q[t.dataset.k]=t.value;q.aid='';q.err='';cdImgDraw()}});
  box.addEventListener('submit',async e=>{if(e.target.id!=='cdMgrF')return;e.preventDefault();if(!OWNER)return;const l=String(e.target.l.value).trim().replace(/^@/,'').toLowerCase();
    if(!/^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){0,38}$/.test(l)){toast('GitHub 帳號格式不對');return}
    if(l===String(FW.gh?.owner||'').toLowerCase()){toast('擁有者本來就能管理全部');return}
    if(CDMGR.includes(l)){toast('已經在名單裡了');return}
    try{await cdMgrSave([...CDMGR,l])}catch(x){toast('存檔失敗')}})}
