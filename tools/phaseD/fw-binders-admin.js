/* 📒 卡冊整理（2026-12-21）：接在 fw-cards-bulk.js 後面（同一層，可以用 CARDS、db、save、getAssets、shrink、blob、esc、toast、twoStep、newId、FW）
   資料：binders 集合，一本卡冊一份文件 {id n br c sp cv pk pg who story order pub sl}；sl = {"頁-格": 卡片 id}（頁從 1、格從 0 數）
   網站：卡牌收藏櫃的「📒 卡冊」分頁（fw-binders.js）
   操作：左邊是卡片（可搜尋、只看還沒放進卡冊的），右邊是翻開的卡冊；
   - 把卡拖進卡袋（滑鼠直接拖；手機按住約 0.3 秒再拖），拖卡袋裡的卡可以換位置，拖回左邊或按 ✕ 就拿出來
   - 不想拖：點一張卡（變成「拿在手上」），再點一個卡袋放進去
   - 拖到「‹ ›」翻頁鈕上停一下會自動翻頁；所有變更按「💾 存檔」才一次寫入（同一個 commit）
   只有一般卡和特典卡能放進卡冊（鑑定卡、卡包、卡框不放）；同一張卡最多放「持有張數」次 */
let BINDERS={},CBW={id:'',sl:null,base:null,dirty:0,page:1,q:'',only:'free',hold:null,lim:120};
const CBPK=[[4,'4 格（2×2）'],[9,'9 格（3×3）'],[12,'12 格（4×3）']],CBCOL={4:2,9:3,12:4};
const CBCOLORS=['#7a3b2e','#2f4f6f','#3f6b4a','#6a4a7a','#8a6a2a','#22303a','#b04a5a','#1f6f6b'];
const cbOkCard=c=>c&&(!c.kind||c.kind==='raw'||c.kind==='promo');
const cbCur=()=>BINDERS[CBW.id];
const cbSl=()=>CBW.sl||{};
// 一張卡在「這本」放了幾次：同一張卡可以放進不同卡冊，只在同一本裡照持有張數限制
const cbPub=sl=>Object.values(sl||{}).filter(id=>CARDS[id]&&CARDS[id].pub!==false).length;
const cbCount=sl=>{const n=Object.keys(sl||{}).length,p=cbPub(sl);return `放入 ${n}／公開 ${p}`};
function cbUsed(){const m={};for(const v of Object.values(cbSl()))m[v]=(m[v]||0)+1;return m}
// 一張卡也放在哪些其他卡冊（已存檔的）
function cbElse(id){const r=[];for(const b of Object.values(BINDERS))if(b.id!==CBW.id&&Object.values(b.sl||{}).includes(id))r.push(b.n||'未命名卡冊');return r}
const cbQty=c=>Number.isSafeInteger(+c.qty)&&+c.qty>=1?Math.min(+c.qty,9999):1;
const cbN=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
// 卡片縮圖：先用網站上的小圖（已公開的卡），沒有再讀後台照片
const cbThumb=a=>a?`<img src="../cards/${esc(a)}_thumb_400w.webp" data-a="${esc(a)}" alt="" loading="lazy" decoding="async" draggable="false">`:'';
function cbCss(){if(document.getElementById('fw-cbw-css'))return;document.head.append(Object.assign(document.createElement('style'),{id:'fw-cbw-css',textContent:`
#cbBox:not(:empty){border:2px solid var(--line);border-radius:12px;padding:12px;margin:0 0 14px;background:var(--card,transparent)}
.cbw-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px}
.cbw-bk{display:inline-flex;align-items:center;gap:6px}.cbw-bk i{width:10px;height:22px;border-radius:2px;display:inline-block}
.cbw-bk[aria-pressed=true]{outline:3px solid currentColor;outline-offset:1px}
.cbw-sv{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cbw-dirty{font-weight:700;color:#c0563b}
.cbw-main{display:grid;grid-template-columns:minmax(230px,330px) 1fr;gap:14px;align-items:start}
.cbw-pool{border:1px solid var(--line);border-radius:10px;padding:8px;position:sticky;top:8px;max-height:calc(100vh - 30px);display:flex;flex-direction:column;gap:6px}
.cbw-pool input,.cbw-pool select{font:inherit;width:100%;box-sizing:border-box}
.cbw-pg{overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:6px;padding:2px;min-height:120px;border-radius:8px}
.cbw-pg.over{outline:3px dashed #c0563b;outline-offset:-3px}
.cbw-c{all:unset;box-sizing:border-box;position:relative;aspect-ratio:63/88;border-radius:4px;overflow:hidden;background:#3a2c22;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.cbw-c img,.cbw-pk img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
.cbw-c span.t,.cbw-pk span.t{position:absolute;inset:0;display:grid;place-items:center;padding:4px;font-size:11px;text-align:center;color:#f6eedd}
.cbw-c em{position:absolute;right:2px;bottom:2px;font:700 11px/1 sans-serif;padding:3px 5px;border-radius:6px;background:rgba(0,0,0,.75);color:#fff;font-style:normal}
.cbw-c em.o{right:auto;left:2px;background:rgba(60,40,120,.85)}
.cbw-pk em.off{position:absolute;left:2px;bottom:2px;z-index:1;font:700 11px/1 sans-serif;padding:3px 5px;border-radius:6px;background:rgba(0,0,0,.8);color:#fff}
.cbw-c.used{opacity:.45}.cbw-c.hold,.cbw-pk.hold{outline:3px solid #ffcc33;outline-offset:1px}
.cbw-c:focus-visible,.cbw-pk:focus-visible{outline:3px solid #ffcc33}
.cbw-book{min-width:0}
.cbw-nav{display:flex;gap:8px;align-items:center;justify-content:center;margin-bottom:8px;flex-wrap:wrap}
.cbw-sp{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:12px;border-radius:12px;background:var(--cbc,#7a3b2e);box-shadow:inset 0 0 30px rgba(0,0,0,.4)}
.cbw-sp.one{grid-template-columns:1fr;max-width:480px;margin:0 auto}
.cbw-page{background:#16120f;border-radius:4px;padding:10px 10px 24px;position:relative}
.cbw-page b.n{position:absolute;bottom:4px;left:0;right:0;text-align:center;color:#f6eedd;opacity:.6;font-size:12px;font-weight:400}
.cbw-gr{display:grid;grid-template-columns:repeat(var(--cols),1fr);gap:8px}
.cbw-pk{all:unset;box-sizing:border-box;position:relative;aspect-ratio:63/88;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18);touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.cbw-pk:not([data-id])::before{content:'＋';position:absolute;inset:0;display:grid;place-items:center;color:rgba(255,255,255,.18);font-size:22px}
.cbw-pk[data-id]{cursor:grab}
.cbw-pk.over{box-shadow:inset 0 0 0 3px #ffcc33;background:rgba(255,204,51,.18)}
.cbw-pk .x{all:unset;position:absolute;top:2px;right:2px;width:24px;height:24px;border-radius:50%;background:rgba(0,0,0,.75);color:#fff;display:grid;place-items:center;font-size:13px;cursor:pointer;opacity:0}
.cbw-pk:hover .x,.cbw-pk:focus-within .x{opacity:1}@media (pointer:coarse){.cbw-pk .x{opacity:.85}}
.cbw-nav [data-cbwnav].over{outline:3px solid #ffcc33}
.cbw-ghost{position:fixed;z-index:9999;width:70px;aspect-ratio:63/88;pointer-events:none;border-radius:4px;overflow:hidden;box-shadow:0 10px 24px rgba(0,0,0,.5);transform:translate(-50%,-60%) rotate(-4deg);background:#3a2c22}
.cbw-ghost img{width:100%;height:100%;object-fit:cover}
body.cbw-drag,body.cbw-drag *{cursor:grabbing!important}
.cbw-tip{font-size:13px;margin:4px 0 0}
@media (max-width:760px){.cbw-main{grid-template-columns:1fr}.cbw-pool{position:static;max-height:none}.cbw-pg{max-height:42vh}.cbw-sp{grid-template-columns:1fr}}`}))}

/* ---------- 畫面 ---------- */
function cbwOpen(on){const box=$('cbBox');if(!box)return;const btn=document.querySelector('[data-cbw]');
  if(!on){if(CBW.dirty&&!confirm('卡冊還有沒存檔的變更，確定關掉？'))return;box.innerHTML='';CBW.id='';CBW.sl=null;CBW.dirty=0;btn?.setAttribute('aria-pressed','false');return}
  cbCss();btn?.setAttribute('aria-pressed','true');
  if(!CBW.id||!BINDERS[CBW.id])cbwPick(Object.values(BINDERS).sort(cbSort)[0]?.id||'',true);else cbwDraw();
  box.scrollIntoView({block:'start',behavior:'smooth'})}
const cbSort=(a,b)=>(+a.order||0)-(+b.order||0)||String(a.n).localeCompare(String(b.n));
function cbwPick(id,force){if(!force&&id===CBW.id)return;if(CBW.dirty&&!confirm('這本還有沒存檔的變更，換本會丟掉，確定？'))return;
  CBW.id=id;CBW.sl=id?{...(BINDERS[id].sl||{})}:null;CBW.base={...CBW.sl};CBW.dirty=0;CBW.page=1;CBW.hold=null;cbwDraw()}
function cbwDraw(){const box=$('cbBox');if(!box)return;const L=Object.values(BINDERS).sort(cbSort),b=cbCur();
  box.innerHTML=`<div class="cbw-top"><b>📒 卡冊</b>${L.map(x=>`<button class="btn cbw-bk" type="button" data-cbwb="${esc(x.id)}" aria-pressed="${x.id===CBW.id}"><i style="background:${esc(x.c||'#7a3b2e')}"></i>${esc(x.n||'未命名')}<small>${cbCount(x.id===CBW.id?cbSl():x.sl)}</small></button>`).join('')}
      <button class="btn" type="button" id="cbwNew">＋ 新增卡冊</button>${b?'<button class="btn" type="button" id="cbwEdit">✏️ 卡冊設定</button>':''}
      <span class="cbw-sv">${b?`<span class="cbw-dirty" id="cbwDirty"></span><button class="btn" type="button" id="cbwUndo" hidden>還原</button><button class="btn p" type="button" id="cbwSave" disabled>💾 存檔</button>`:''}<button class="btn" type="button" data-cbwclose>關閉</button></span></div>
    <div id="cbwForm"></div>
    ${b?`<div class="cbw-main"><aside class="cbw-pool" aria-label="卡片">
        <input type="search" id="cbwQ" placeholder="🔎 搜尋卡名、系列、卡號" value="${esc(CBW.q)}" autocomplete="off">
        <select id="cbwOnly"><option value="free"${CBW.only==='free'?' selected':''}>還沒放進這本的卡</option><option value="all"${CBW.only==='all'?' selected':''}>全部卡片</option><option value="here"${CBW.only==='here'?' selected':''}>這本裡的卡</option></select>
        <div class="cbw-pg" id="cbwPool" data-cbwpool></div><p class="note cbw-tip" id="cbwHold"></p></aside>
      <section class="cbw-book"><div class="cbw-nav"><button class="btn" type="button" data-cbwnav="-1">‹ 上一頁</button><b id="cbwPgN"></b><button class="btn" type="button" data-cbwnav="1">下一頁 ›</button>
        <button class="btn" type="button" id="cbwFill">⤵ 把左邊的卡依序塞進空格</button><button class="btn" type="button" id="cbwClr">清空目前這幾頁</button></div>
        <div id="cbwSp"></div>
        <p class="note cbw-tip">拖卡片進卡袋（手機按住一下再拖）；拖卡袋裡的卡可以換位置，拖回左邊或按 ✕ 拿出來。也可以先點一張卡，再點卡袋。改完按「💾 存檔」。</p></section></div>`
      :`<p class="note">還沒有卡冊，按「＋ 新增卡冊」建立第一本（名稱、每頁格數、頁數，可以放書背照和封面照）。</p>`}`;
  if(b){cbwPool();cbwBook();cbwDirty()}}
function cbwPool(){const el=$('cbwPool');if(!el)return;const U=cbUsed(),here=new Set(Object.values(cbSl())),q=cbN(CBW.q);
  const A=Object.values(CARDS).filter(cbOkCard).filter(c=>!q||[c.n,c.set,c.no].some(v=>cbN(v).includes(q)))
    .filter(c=>CBW.only==='all'||(CBW.only==='here'?here.has(c.id):(U[c.id]||0)<cbQty(c)))
    .sort((a,b)=>(+a.order||0)-(+b.order||0)||String(a.n).localeCompare(String(b.n)));
  CBW.pool=A.map(c=>c.id);
  el.innerHTML=A.slice(0,CBW.lim).map(c=>{const left=cbQty(c)-(U[c.id]||0),oth=cbElse(c.id);
    return `<button type="button" class="cbw-c${left<=0?' used':''}${CBW.hold&&CBW.hold.id===c.id&&!CBW.hold.from?' hold':''}" data-cbwc="${esc(c.id)}" title="${esc([c.n,c.set,c.no].filter(Boolean).join('・'))}${left<=0?'（這本已經放了）':''}${oth.length?esc('\n也在：'+oth.join('、')):''}">${cbThumb(c.f)||`<span class="t">${esc(c.n||'未命名')}</span>`}${cbQty(c)>1||left<=0?`<em>${left<=0?'這本已放':'剩 '+left}</em>`:''}${oth.length?`<em class="o">📒${oth.length}</em>`:''}</button>`}).join('')
    +(A.length>CBW.lim?`<button class="btn" type="button" id="cbwMore" style="grid-column:1/-1">再顯示（還有 ${A.length-CBW.lim} 張）</button>`:'')
    +(A.length?'':`<p class="note" style="grid-column:1/-1">${CBW.only==='free'?'這本已經放了所有卡 🎉（可以改成「全部卡片」）':'沒有符合的卡'}</p>`);
  const h=$('cbwHold');if(h){const c=CBW.hold&&CARDS[CBW.hold.id];h.textContent=c?`✋ 拿著：${c.n}，點一個卡袋放進去（再點一次這張卡就放下）`:''}}
const cbwPer=()=>matchMedia('(max-width:760px)').matches?1:2;
function cbwBook(){const b=cbCur(),el=$('cbwSp');if(!b||!el)return;const pk=CBCOL[b.pk]?+b.pk:9,pg=Math.max(1,Math.min(200,+b.pg||10)),n=cbwPer();
  if(CBW.page>pg)CBW.page=pg;if(n===2&&CBW.page%2===0)CBW.page--;if(CBW.page<1)CBW.page=1;
  const S=cbSl(),pages=[];for(let k=0;k<n;k++)if(CBW.page+k<=pg)pages.push(CBW.page+k);
  el.className='cbw-sp'+(n===1?' one':'');el.style.setProperty('--cbc',b.c||'#7a3b2e');
  el.innerHTML=pages.map(p=>`<div class="cbw-page" style="--cols:${CBCOL[pk]}"><div class="cbw-gr">${Array.from({length:pk},(_,s)=>{const k=p+'-'+s,id=S[k],c=id&&CARDS[id];
      return id?`<div class="cbw-pk${CBW.hold&&CBW.hold.from===k?' hold':''}" data-k="${k}" data-id="${esc(id)}" tabindex="0" role="button" aria-label="${esc(c?c.n:'找不到的卡')}，第 ${p} 頁第 ${s+1} 格${c&&c.pub===false?'，不公開':''}" title="${esc(c?[c.n,c.set,c.no].filter(Boolean).join('・')+(c.pub===false?'（不公開，網站上這格是空的）':''):'這張卡已經刪除')}">${c&&c.pub===false?'<em class="off">🔒 不公開</em>':''}${c&&c.f?cbThumb(c.f):`<span class="t">${esc(c?c.n:'（已刪除的卡）')}</span>`}<button type="button" class="x" data-cbwx="${k}" aria-label="拿出來">✕</button></div>`
        :`<div class="cbw-pk" data-k="${k}" tabindex="0" role="button" aria-label="第 ${p} 頁第 ${s+1} 格，空的"></div>`}).join('')}</div><b class="n">${p}</b></div>`).join('');
  $('cbwPgN').textContent=pages.length>1?`第 ${pages[0]}–${pages[1]} 頁／共 ${pg} 頁`:`第 ${pages[0]} 頁／共 ${pg} 頁`;
  document.querySelector('[data-cbwnav="-1"]').disabled=CBW.page<=1;document.querySelector('[data-cbwnav="1"]').disabled=CBW.page+n>pg}
function cbwDirty(){const d=$('cbwDirty');if(!d)return;d.textContent=CBW.dirty?`未存檔（${CBW.dirty} 處變更）`:'';$('cbwSave').disabled=!CBW.dirty;$('cbwUndo').hidden=!CBW.dirty;
  const bt=document.querySelector(`[data-cbwb="${CSS.escape(CBW.id)}"] small`);if(bt)bt.textContent=cbCount(cbSl())}
function cbwChanged(){CBW.dirty++;cbwPool();cbwBook();cbwDirty()}

/* ---------- 放卡、換位置、拿出來 ---------- */
// src：{id, from:'頁-格'（從卡袋拿起）或 undefined（從左邊卡片）}；to：'頁-格' 或 'pool'
function cbwDrop(src,to){const S=CBW.sl;if(!S||!src)return;
  if(to==='pool'){if(src.from&&S[src.from]){delete S[src.from];cbwChanged()}return}
  if(!to||to===src.from)return;
  if(src.from){const there=S[to];S[to]=src.id;if(there)S[src.from]=there;else delete S[src.from];cbwChanged();return}
  const c=CARDS[src.id];if(!cbOkCard(c))return;
  const left=cbQty(c)-(cbUsed()[src.id]||0)+(S[to]===src.id?1:0);
  if(left<=0){toast(`「${c.n}」持有 ${cbQty(c)} 張，這本已經放了 ${cbQty(c)} 張`);return}
  S[to]=src.id;cbwChanged()}
function cbwFill(){const b=cbCur();if(!b)return;const pk=+b.pk||9,pg=+b.pg||10,S=CBW.sl;const U=cbUsed();let n=0;
  const free=[];for(let p=CBW.page;p<=pg;p++)for(let s=0;s<pk;s++)if(!S[p+'-'+s])free.push(p+'-'+s);
  for(const id of CBW.pool||[]){if(!free.length)break;const c=CARDS[id];let left=cbQty(c)-(U[id]||0);
    if(CBW.only!=='free')left=Math.min(left,1);while(left-->0&&free.length){S[free.shift()]=id;U[id]=(U[id]||0)+1;n++}}
  if(n){cbwChanged();toast(`從第 ${CBW.page} 頁開始放了 ${n} 張`)}else toast(free.length?'左邊沒有可以放的卡':'這頁之後都滿了')}

/* ---------- 拖曳（滑鼠直接拖；手指按住 0.3 秒再拖，免得跟捲動打架） ---------- */
let CBD=null;
function cbwDragStart(e,src,el){const g=document.createElement('div');g.className='cbw-ghost';const im=el.querySelector('img');g.innerHTML=im?`<img src="${im.src}" alt="">`:'';document.body.append(g);
  CBD={...CBD,src,g,on:true};document.body.classList.add('cbw-drag');cbwMove(e.clientX,e.clientY);navigator.vibrate?.(15)}
function cbwOver(x,y){const t=document.elementFromPoint(x,y);
  return {pk:t?.closest?.('#cbwSp .cbw-pk'),pool:t?.closest?.('[data-cbwpool]'),nav:t?.closest?.('[data-cbwnav]')}}
function cbwMove(x,y){if(!CBD?.on)return;CBD.g.style.left=x+'px';CBD.g.style.top=y+'px';const o=cbwOver(x,y);
  document.querySelectorAll('#cbBox .over').forEach(el=>{if(el!==o.pk&&el!==o.pool&&el!==o.nav)el.classList.remove('over')});
  o.pk?.classList.add('over');if(CBD.src.from)o.pool?.classList.add('over');
  if(o.nav&&!o.nav.disabled){if(CBD.navEl!==o.nav){CBD.navEl=o.nav;o.nav.classList.add('over');clearTimeout(CBD.navT);
      CBD.navT=setTimeout(()=>{if(CBD?.on&&CBD.navEl===o.nav){CBW.page+=(+o.nav.dataset.cbwnav)*cbwPer();cbwBook();CBD.navEl=null}},550)}}
  else{CBD.navEl=null;clearTimeout(CBD.navT)}
  // 拖到畫面上下邊緣自動捲動
  const m=60;if(y<m)scrollBy(0,-12);else if(y>innerHeight-m)scrollBy(0,12)}
function cbwEnd(x,y){if(!CBD)return;const d=CBD;CBD=null;clearTimeout(d.t);clearTimeout(d.navT);document.body.classList.remove('cbw-drag');
  document.querySelectorAll('#cbBox .over').forEach(el=>el.classList.remove('over'));if(!d.on)return;d.g.remove();
  const o=cbwOver(x,y);if(o.pk)cbwDrop(d.src,o.pk.dataset.k);else if(o.pool&&d.src.from)cbwDrop(d.src,'pool');
  CBW.justDragged=Date.now()}
function cbwBindDrag(box){
  box.addEventListener('pointerdown',e=>{if(e.button>0||e.target.closest('.x'))return;const el=e.target.closest('.cbw-c,#cbwSp .cbw-pk[data-id]');if(!el)return;
    const src=el.classList.contains('cbw-c')?{id:el.dataset.cbwc}:{id:el.dataset.id,from:el.dataset.k};
    CBD={x:e.clientX,y:e.clientY,src,el,touch:e.pointerType!=='mouse',on:false};
    if(CBD.touch)CBD.t=setTimeout(()=>{if(CBD&&!CBD.on)cbwDragStart({clientX:CBD.x,clientY:CBD.y},src,el)},300);
    else e.preventDefault()});
  addEventListener('pointermove',e=>{if(!CBD)return;if(CBD.on){cbwMove(e.clientX,e.clientY);return}
    const dist=Math.hypot(e.clientX-CBD.x,e.clientY-CBD.y);
    if(CBD.touch){if(dist>10){clearTimeout(CBD.t);CBD=null}else{CBD.x=e.clientX;CBD.y=e.clientY}}
    else if(dist>5)cbwDragStart(e,CBD.src,CBD.el)});
  addEventListener('pointerup',e=>cbwEnd(e.clientX,e.clientY));
  addEventListener('pointercancel',()=>{if(CBD&&!CBD.on){clearTimeout(CBD.t);CBD=null}});
  // 手指拖曳中不要讓頁面捲動
  addEventListener('touchmove',e=>{if(CBD?.on)e.preventDefault()},{passive:false});
  addEventListener('touchend',e=>{if(CBD?.on){const t=e.changedTouches[0];cbwEnd(t.clientX,t.clientY)}});
  box.addEventListener('contextmenu',e=>{if(e.target.closest('.cbw-c,.cbw-pk'))e.preventDefault()})}

/* ---------- 卡冊設定（新增／修改） ---------- */
const CBF=[{k:'n',label:'卡冊名稱',max:60,ph:'例如：寶可夢 閃卡本'},{k:'br',label:'品牌／型號',max:60,ph:'例如：Ultra PRO 9 格卡冊'},
  {k:'pk',label:'每頁格數',list:CBPK},{k:'pg',label:'頁數（一面算一頁）',type:'number',min:1,max:200},
  {k:'c',label:'書背顏色（沒有照片時用）',type:'color'},{k:'who',label:'誰的卡冊',list:[['l','珞珞'],['n','諾琳'],['b','兩個人的']]},
  {k:'story',label:'介紹（選填）',type:'textarea',max:800},{k:'order',label:'排序（數字小的在前）',type:'number'},{k:'pub',label:'公開到網站',type:'check'}];
function cbwForm(b){const isNew=!b;b=b||{pk:9,pg:20,c:CBCOLORS[Object.keys(BINDERS).length%CBCOLORS.length],who:'l',pub:true};
  const f=x=>{const v=b[x.k]??'';const lab=`<span>${esc(x.label)}</span>`;
    if(x.type==='check')return `<label class="ck"><input type="checkbox" name="${x.k}"${v!==false?' checked':''}> ${esc(x.label)}</label>`;
    if(x.type==='textarea')return `<label class="full" style="grid-column:1/-1">${lab}<textarea name="${x.k}" maxlength="${x.max}">${esc(v)}</textarea></label>`;
    if(x.list)return `<label>${lab}<select name="${x.k}">${x.list.map(([k,n])=>`<option value="${k}"${String(v)===String(k)?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label>${lab}<input name="${x.k}" type="${x.type||'text'}"${x.max&&x.type!=='number'?` maxlength="${x.max}"`:''}${x.min?` min="${x.min}" max="${x.max}" step="1"`:''}${x.ph?` placeholder="${esc(x.ph)}"`:''} value="${esc(v)}"></label>`};
  const ph=(k,n,tip)=>`<label class="pthumb" style="display:grid;gap:6px;cursor:pointer"><div class="ph" ${bg(b[k])} style="aspect-ratio:${k==='sp'?'1/4':'3/3.6'};max-height:200px;border:2px solid var(--line);border-radius:8px;background:var(--bg) center/contain no-repeat;display:grid;place-items:center">${b[k]?'':'📷'}</div><span class="note" style="margin:0">${n}</span><input type="file" accept="image/*" data-cbwimg="${k}" hidden></label><input type="hidden" name="${k}" value="${esc(b[k]||'')}">${b[k]?`<button class="btn" type="button" data-cbwrm="${k}" style="padding:2px 8px">移除${n.split('（')[0]}</button>`:''}`;
  $('cbwForm').innerHTML=`<form class="card" id="cbwF" data-id="${esc(b.id||'')}" style="margin-bottom:12px"><h3 style="margin:0 0 8px">${isNew?'＋ 新增卡冊':'✏️ 卡冊設定'}</h3>
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start;margin-bottom:10px"><div style="width:70px">${ph('sp','書背照（選填）')}</div><div style="width:150px">${ph('cv','封面照（選填）')}</div>
      <p class="note" style="flex:1;min-width:200px;margin:0">書背照會直立排在網站的書櫃裡，請裁到只剩書背（細長直條）；封面照是抽出來時顯示的正面，商品去背圖也可以（透明背景會保留）。沒有照片就用書背顏色＋名稱畫一本。</p></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${CBF.map(f).join('')}</div>
    <p class="note" id="cbwMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" data-cbwfx>取消</button>${isNew?'':'<button class="btn" type="button" id="cbwDel">刪除這本卡冊</button>'}</div></form>`;
  $('cbwF').scrollIntoView({block:'nearest',behavior:'smooth'})}
async function cbwFormSave(form){const F=new FormData(form);const old=BINDERS[form.dataset.id]||{};const d={...old,id:form.dataset.id||newId('cb')};
  for(const x of CBF){if(x.type==='check')d[x.k]=F.has(x.k);else if(x.type==='number')d[x.k]=Math.trunc(+F.get(x.k)||0);else d[x.k]=String(F.get(x.k)||'').trim()}
  d.pk=+d.pk;d.sp=String(F.get('sp')||'');d.cv=String(F.get('cv')||'');
  if(!d.n){$('cbwMsg').textContent='請填卡冊名稱';return}
  if(!CBCOL[d.pk])d.pk=9;if(!(d.pg>=1&&d.pg<=200)){$('cbwMsg').textContent='頁數要是 1～200';return}
  if(!/^#[0-9a-f]{6}$/i.test(d.c))d.c='#7a3b2e';
  // 放卡位置：用目前這本的工作中版本（含未存檔變更），格數或頁數變少時，放不下的卡會被拿出來
  const S=d.id===CBW.id&&CBW.sl?CBW.sl:(old.sl||{});const sl={};let drop=0;
  for(const [k,v] of Object.entries(S)){const m=/^(\d+)-(\d+)$/.exec(k);if(m&&+m[1]<=d.pg&&+m[2]<d.pk)sl[k]=v;else drop++}
  if(drop&&!confirm(`頁數或格數變少，有 ${drop} 張卡會被拿出卡冊，確定？`))return;
  d.sl=sl;
  if(await save(db.doc('binders/'+d.id),d,'卡冊已存檔，約 3 分鐘後會更新到網站',d.id===CBW.id&&CBW.base?{base:{sl:CBW.base}}:undefined)){$('cbwForm').innerHTML='';CBW.id===d.id||(CBW.page=1);CBW.id=d.id;CBW.sl={...((BINDERS[d.id]||d).sl||{})};CBW.base={...CBW.sl};CBW.dirty=0;
    BINDERS[d.id]=BINDERS[d.id]||d;cbwDraw()}}

function startBinders(){if(!$('cbBox'))return;
  db.collection('binders').onSnapshot(s=>{BINDERS={};s.docs.forEach(d=>BINDERS[d.id]=d.data());
    if($('cbBox').innerHTML){if(CBW.id&&!BINDERS[CBW.id]){CBW.id='';CBW.sl=null;CBW.dirty=0}if(CBW.id&&!CBW.dirty){CBW.sl={...(BINDERS[CBW.id].sl||{})};CBW.base={...CBW.sl}}
      if(!$('cbwF'))cbwDraw();else{cbwPool();cbwBook()}}},err);
  const box=$('cbBox');
  document.querySelector('[data-cbw]')?.addEventListener('click',()=>cbwOpen(!box.innerHTML));
  // 網站小圖載不到（還沒公開的卡），改讀後台照片
  box.addEventListener('error',e=>{const im=e.target;if(im.tagName==='IMG'&&im.dataset.a&&!im.dataset.fb){im.dataset.fb='1';im.src=blob(im.dataset.a)}},true);
  cbwBindDrag(box);
  box.addEventListener('input',e=>{if(e.target.id==='cbwQ'){CBW.q=e.target.value;CBW.lim=120;cbwPool()}});
  box.addEventListener('change',async e=>{const t=e.target;if(t.id==='cbwOnly'){CBW.only=t.value;CBW.lim=120;cbwPool();return}
    const k=t.dataset.cbwimg;if(!k||!t.files[0])return;const A=await getAssets();if(!A){toast('這個帳號不能上傳照片（需要編輯權限）');return}$('cbwMsg').textContent='上傳中…';const G=FW.up($('cbwF'),k);
    try{const b=await shrink(t.files[0],{max:k==='sp'?1400:1600});const up=await A.upload(FW.fileOf(b,'binder'));if(!G.ok())return;
      $('cbwF').querySelector(`[name="${k}"]`).value=up.id;const ph=t.closest('label').querySelector('.ph');ph.style.backgroundImage=`url('${blob(up.id)}')`;ph.textContent='';$('cbwMsg').textContent='已上傳，記得按存檔'}
    catch(x){if(!G.ok())return;console.warn(x);$('cbwMsg').textContent=x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||'')}finally{G.end()}t.value=''});
  box.addEventListener('submit',e=>{if(e.target.id==='cbwF'){e.preventDefault();cbwFormSave(e.target)}});
  box.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('#cbwSp .cbw-pk')){e.preventDefault();e.target.click()}});
  box.addEventListener('click',async e=>{const t=e.target;if(Date.now()-(CBW.justDragged||0)<250)return;
    if(t.closest('[data-cbwclose]')){cbwOpen(false);return}
    const bb=t.closest('[data-cbwb]');if(bb){cbwPick(bb.dataset.cbwb);return}
    if(t.id==='cbwNew'){cbwForm();return}if(t.id==='cbwEdit'){cbwForm(cbCur());return}
    if(t.closest('[data-cbwfx]')){$('cbwForm').innerHTML='';return}
    const rm=t.closest('[data-cbwrm]');if(rm){const f=$('cbwF');FW.upOff(f,rm.dataset.cbwrm);f.querySelector(`[name="${rm.dataset.cbwrm}"]`).value='';const ph=f.querySelector(`[data-cbwimg="${rm.dataset.cbwrm}"]`).closest('label').querySelector('.ph');ph.style.backgroundImage='';ph.textContent='📷';rm.remove();return}
    if(t.id==='cbwDel'){if(!twoStep(t,'確定刪除？卡片本身不會刪'))return;try{const r=db.doc('binders/'+$('cbwF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();CBW.dirty=0;CBW.id='';$('cbwForm').innerHTML='';toast('已刪除卡冊')}catch(x){toast('刪除失敗')}return}
    if(t.id==='cbwSave'){const b=cbCur();if(!b)return;t.disabled=true;if(await save(db.doc('binders/'+b.id),{...b,sl:{...CBW.sl}},'卡冊已存檔，約 3 分鐘後會更新到網站',{base:{sl:CBW.base}})){CBW.dirty=0;CBW.sl={...(cbCur()?.sl||{})};CBW.base={...CBW.sl};cbwPool();cbwBook();cbwDirty()}else t.disabled=false;return}
    if(t.id==='cbwUndo'){CBW.sl={...(cbCur()?.sl||{})};CBW.base={...CBW.sl};CBW.dirty=0;CBW.hold=null;cbwPool();cbwBook();cbwDirty();return}
    if(t.id==='cbwMore'){CBW.lim+=120;cbwPool();return}
    if(t.id==='cbwFill'){cbwFill();return}
    if(t.id==='cbwClr'){const n=cbwPer(),ks=Object.keys(CBW.sl).filter(k=>{const p=+k.split('-')[0];return p>=CBW.page&&p<CBW.page+n});if(!ks.length)return;if(!twoStep(t,'確定清空？'))return;ks.forEach(k=>delete CBW.sl[k]);cbwChanged();return}
    const nv=t.closest('[data-cbwnav]');if(nv){CBW.page+=(+nv.dataset.cbwnav)*cbwPer();cbwBook();return}
    const x=t.closest('[data-cbwx]');if(x){cbwDrop({id:CBW.sl[x.dataset.cbwx],from:x.dataset.cbwx},'pool');return}
    // 點選放卡：點一張卡拿起來，再點卡袋
    const c=t.closest('.cbw-c');if(c){CBW.hold=CBW.hold&&CBW.hold.id===c.dataset.cbwc&&!CBW.hold.from?null:{id:c.dataset.cbwc};cbwPool();cbwBook();return}
    const pk=t.closest('#cbwSp .cbw-pk');if(pk){if(CBW.hold){const h=CBW.hold;CBW.hold=null;if(h.from===pk.dataset.k){cbwPool();cbwBook();return}cbwDrop(h,pk.dataset.k);cbwPool();cbwBook();return}
      if(pk.dataset.id){CBW.hold={id:pk.dataset.id,from:pk.dataset.k};cbwPool();cbwBook()}}});
  addEventListener('beforeunload',e=>{if(CBW.dirty){e.preventDefault();e.returnValue=''}})}
