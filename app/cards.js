/* fw-cards：博物館「🃏 卡牌收藏櫃」（#cards，2026-12-19）
   - 資料：資料 repo 的 cards 集合 → 匯出成 const CD=[...]（照片在網站 cards/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp）
     欄位：id n(卡名) f/b(正面/背面照) x(實拍照，選填) set(系列) no(卡號) lang(語言) rar(稀有度)
           kind(raw 一般／slab 鑑定／promo 特典／pack 未開封卡包／frame 卡框展示組) inc(卡框裡的卡，一行一張) holo(none／holo 閃卡／rev 反閃／full 全圖) gco/gr(鑑定公司／分數)
           src(特典來源) who(l/n/b) got(入手日) info(卡片資訊：繪師、版本、標誌) story(收藏小故事)
   - 版面：木框玻璃展示櫃格子；點一張卡打開檢視窗，滑鼠移動、手指拖曳或手機陀螺儀讓卡片傾斜反光，↻ 翻面看背面
   - 展示櫃與卡背都是伍輪自己的樣式，不模仿任何卡牌遊戲的官方外觀；卡片照片照原樣顯示
   - 上方三個分頁：🃏 卡片（一般＋特典）／🏅 鑑定卡／📦 卡包／🖼 卡框展示組（整組實拍照原比例，可翻面），篩選和搜尋只作用在目前分頁（2026-12-20）
   - 📒 卡冊分頁（2026-12-21）：const CB 有卡冊時多一個分頁，畫面由 fw-binders.js（FWbinders.show）負責；
     切到卡冊時 #cdroom 加 cb-on，藏起篩選列和展示櫃
   - ?mock=true 或 ?cdemo=1 且沒有資料時，用內建示範卡
   - 2026-12-22：卡牌資料從首頁搬到 cards/cd.json（首頁的 const CD 是空的），打開 #cards、帶 ?card=、或搜尋時才下載。
     首頁的 const CD 有資料時（舊版匯出）照舊直接用 */
const FWcardsInit=()=>{
  const box=document.getElementById('cdroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  // 卡片照片放在 GitHub Pages（英文版 en/ 也讀得到）
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('cards/')?GHV+p:p;
  const RM=matchMedia('(prefers-reduced-motion:reduce)');
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
  const KN={raw:'一般',slab:'鑑定',promo:'特典',pack:'卡包',frame:'卡框'};
  // 分頁：每個分頁收哪些類型、計數單位
  const SEC=[{k:'card',n:'🃏 卡片',ks:['raw','promo'],u:'張'},{k:'slab',n:'🏅 鑑定卡',ks:['slab'],u:'張'},{k:'pack',n:'📦 卡包',ks:['pack'],u:'包'},{k:'frame',n:'🖼 卡框展示組',ks:['frame'],u:'組'}];
  const incs=c=>String(c.inc||'').split('\n').map(x=>x.trim()).filter(Boolean);
  const secOf=c=>SEC.find(s=>s.ks.includes(c.kind));
  const HN={none:'',holo:'閃卡',rev:'反閃',full:'全圖閃'};
  const demo=()=>{const svg=(a,b,t)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 630 880"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="630" height="880" rx="30" fill="#f3ead8"/><rect x="34" y="34" width="562" height="812" rx="18" fill="url(#g)"/><rect x="64" y="120" width="502" height="380" rx="10" fill="#fff" opacity=".35"/><circle cx="315" cy="310" r="120" fill="#fff" opacity=".55"/><text x="64" y="96" font-family="sans-serif" font-size="44" font-weight="700" fill="#1b1410">${t}</text><rect x="64" y="540" width="502" height="250" rx="10" fill="#fff" opacity=".5"/><text x="315" y="680" text-anchor="middle" font-family="sans-serif" font-size="34" fill="#1b1410" opacity=".6">DEMO CARD</text></svg>`);
    return [
      {id:'cd1',n:'示範閃卡 A',f:svg('#ffd23f','#ff7a59','示範閃卡 A'),set:'示範系列 第 1 彈',no:'012/100',lang:'日文',rar:'SR',kind:'raw',holo:'holo',who:'l',got:'2026-11-02',info:'繪師：示範繪師',story:'第一次開盒就開到的閃卡，拿到的時候尖叫了。'},
      {id:'cd2',n:'示範鑑定卡',f:svg('#9fe3b0','#2f7a8c','示範鑑定卡'),set:'示範系列 第 1 彈',no:'101/100',lang:'日文',rar:'SAR',kind:'slab',holo:'full',gco:'PSA',gr:'10',who:'n',got:'2026-10-18'},
      {id:'cd3',n:'示範特典卡',f:svg('#b7b8ff','#6a1fe0','示範特典卡'),set:'活動特典',no:'P-001',lang:'中文',rar:'PR',kind:'promo',holo:'rev',src:'2026 台北卡牌展入場禮',who:'b',got:'2026-09-30'},
      {id:'cd4',n:'示範普卡',f:svg('#ffb0b0','#c0563b','示範普卡'),set:'示範系列 第 2 彈',no:'033/090',lang:'英文',rar:'C',kind:'raw',holo:'none',who:'l',got:'2026-08-14'},
      {id:'cd5',n:'示範全圖卡',f:svg('#83fff7','#7894ff','示範全圖卡'),set:'示範系列 第 2 彈',no:'095/090',lang:'日文',rar:'AR',kind:'raw',holo:'full',who:'n',got:'2026-12-01'},
      {id:'cd6',n:'示範鑑定卡 B',f:svg('#f6eedd','#bfb29d','示範鑑定卡 B'),set:'示範系列 第 2 彈',no:'001/090',lang:'英文',rar:'R',kind:'slab',holo:'holo',gco:'BGS',gr:'9.5',who:'l',got:'2026-07-20'},
      {id:'cd7',n:'示範擴充包',f:svg('#ffd6f0','#a33ea1','示範擴充包'),set:'示範系列 第 3 彈',lang:'日文',kind:'pack',qty:3,who:'b',got:'2026-12-10',story:'捨不得拆，留著當紀念。'},
      {id:'cd8',n:'示範特典包',f:svg('#d8f5ff','#2f7ac0','示範特典包'),set:'活動特典',lang:'中文',kind:'pack',who:'l',got:'2026-11-20'}]};
  const SRC=(typeof CD!=='undefined'&&Array.isArray(CD))?CD:[];
  const L=(SRC.length?SRC:(/[?&](mock=true|cdemo=1)\b/.test(location.search)?demo():[])).filter(c=>c&&c.n).map(c=>({...c,f:fx(c.f),b:fx(c.b),x:fx(c.x),kind:KN[c.kind]?c.kind:'raw',holo:c.kind!=='pack'&&c.kind!=='frame'&&c.holo in HN?c.holo:'none'}));
  if(!L.length){box.innerHTML='<p class="small">卡牌櫃整理中，第一批收藏很快就會上架！</p>';return}

  // ---------- 一張卡（格子小卡和檢視窗大卡共用） ----------
  const back=c=>c.b?`<img src="${E(IMG(c.b,'f'))}" alt="${E(c.n)} 背面" decoding="async">`
    :`<div class="cdbk" aria-label="卡背"><b>FIFTH<br>WHEEL</b><span>伍輪收藏</span></div>`;
  const front=(c,big)=>c.f?(big?`<img src="${E(IMG(c.f,'f'))}" alt="${E(c.n)}" decoding="async">`:`<img ${IMGA(E(c.f),'(max-width:760px) 30vw, 180px')} alt="${E(c.n)}" loading="lazy" decoding="async">`)
    :`<div class="cdph"><b data-noi18n>${E(c.n)}</b><span>照片準備中</span></div>`;
  const grade=c=>c.kind==='slab'?[c.gco,c.gr].filter(Boolean).join(' '):'';
  const label=(c,side)=>c.kind!=='slab'?'':`<div class="cdlab"><div><b>${E(c.gco||'鑑定')}</b><small>${E(side?'CERTIFIED':[c.set,c.no].filter(Boolean).join('・'))}</small><span>${E(c.n)}</span></div>${c.gr?`<em>${E(c.gr)}</em>`:''}</div>`;
  // 格子小卡不放反光／彩虹箔圖層：近千張卡每張都疊混色圖層，iPhone 會因記憶體不足關掉分頁（2026-12-21）
  const face=(c,side,big)=>`<div class="cdface${side?' bk':''}">${label(c,side)}<div class="cdwin">${side?back(c):front(c,big)}${big&&!side?'<i class="cdfoil"></i>':''}${big?'<i class="cdglare"></i>':''}</div></div>`;
  // 依卡牌識別碼選擇實拍校準材質；沒有個別設定的收藏維持通用閃卡。
  const FOIL_FX=Object.freeze({
    cd_pokemon_jp_m6a_160_103:'fx-pkmn',
    cd_ws_jp_sfn_s136_074r:'fx-ws-rrr'
  });
  const foilFX=c=>c.f&&c.holo!=='none'&&Object.prototype.hasOwnProperty.call(FOIL_FX,c.id)?' '+FOIL_FX[c.id]:'';
  // 卡包沒有背面照就不翻面
  const canFlip=c=>(c.kind!=='pack'&&c.kind!=='frame')||!!c.b;
  const cardHTML=(c,big)=>`<div class="cdk${c.kind==='slab'?' slab':c.kind==='pack'?' pack':c.kind==='frame'?' frame':''} h-${c.holo}${foilFX(c)}"><div class="cdin">${face(c,0,big)}${big&&canFlip(c)?face(c,1,big):''}</div></div>`;

  // ---------- 篩選 ----------
  const IN=s=>L.filter(c=>secOf(c)===s);
  const SECS=SEC.filter(s=>IN(s).length);
  const F={sec:SECS[0].k,set:'',rar:'',kind:'',who:'',cnt:'',sort:'shelf',q:'',ids:null};
  // ids：跨分頁的搜尋結果（全站搜尋的「看全部」、或分頁裡按「全部一起看」），有值時不管分頁和篩選
  // 卡框依框內張數分類（框內卡片一行一張；四張含以上）
  const ncnt=c=>Math.min(incs(c).length,4);const CNTN=['','單張','兩張','三張','四張'];
  const cntChips=A=>`<div class="cdchips" role="group" aria-label="框內張數"><button type="button" class="chip" data-cc="cnt" data-v="" aria-pressed="true">全部張數</button>${[1,2,3,4].map(k=>{const n=A.filter(c=>ncnt(c)===k).length;return `<button type="button" class="chip" data-cc="cnt" data-v="${k}" aria-pressed="false"${n?'':' disabled'}>${CNTN[k]}<small> ${n}</small></button>`}).join('')}</div>`;
  const cur$=()=>SEC.find(s=>s.k===F.sec);
  const uniq=(A,k)=>[...new Set(A.map(c=>c[k]).filter(Boolean))];
  // 名稱搜尋：卡名／系列／卡號，不分大小寫、全形半形
  const nq=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  const hit=c=>!F.q||[c.n,c.set,c.no,c.inc].some(v=>nq(v).includes(F.q));
  const sel=(k,lab,opts)=>opts.length>1?`<label class="cdsel"><span>${lab}</span><select data-cf="${k}"><option value="">全部</option>${opts.map(o=>`<option value="${E(o)}">${E(o)}</option>`).join('')}</select></label>`:'';
  const chips=(k,lab,opts,nm)=>opts.length>1?`<div class="cdchips" role="group" aria-label="${lab}"><button type="button" class="chip" data-cc="${k}" data-v="" aria-pressed="true">全部${lab}</button>${opts.map(o=>`<button type="button" class="chip" data-cc="${k}" data-v="${E(o)}" aria-pressed="false">${E(nm[o]||o)}</button>`).join('')}</div>`:'';
  const qty=c=>Number.isSafeInteger(+c.qty)&&+c.qty>=1?Math.min(+c.qty,9999):1;
  const count=cards=>cards.reduce((s,c)=>s+qty(c),0);
  const nPromo=count(L.filter(c=>c.kind==='promo'));
  // 卡冊數（資料行 CB 在 CD 前面；示範模式有三本示範卡冊）
  const NB=(typeof CB!=='undefined'&&Array.isArray(CB)?CB.filter(b=>b&&b.n).length:0)||(!SRC.length&&L.length?3:0);
  const tabs=SECS.length>1||NB?`<div class="cdtabs" role="tablist" aria-label="收藏分類">${SECS.map(s=>`<button type="button" role="tab" class="cdtab" data-sec="${s.k}" aria-selected="${s.k===F.sec}">${s.n}<small>${count(IN(s))} ${s.u}</small></button>`).join('')}${NB?`<button type="button" role="tab" class="cdtab" data-cbtab aria-selected="false">📒 卡冊<small>${NB} 本</small></button>`:''}</div>`:'';
  box.innerHTML=`<p class="cdsum">${SECS.map(s=>`${s.n.split(' ')[1]} <b>${count(IN(s))}</b> ${s.u}`).join('・')}${nPromo?`（含特典 <b>${nPromo}</b> 張）`:''}</p>${tabs}
    <div class="cdbar"><label class="cdq"><span aria-hidden="true">🔎</span><input type="search" data-cq placeholder="搜尋卡名、系列或卡號" aria-label="搜尋名稱" autocomplete="off" enterkeyhint="search"></label><div class="cdflt"></div><div class="cdsels"><label class="cdsel"><span>排序</span><select data-cf="sort"><option value="shelf">櫃子順序</option>${L.some(c=>c.got)?'<option value="new">最新入手</option><option value="old">最早入手</option>':''}<option value="name">名稱</option></select></label></div></div>
    <div class="cdcab"><div class="cdgrid" id="cdgrid"></div></div>
    <dialog class="cddlg" id="cddlg" aria-label="卡牌檢視"><div class="cdview" id="cdview"></div></dialog>`;
  const grid=box.querySelector('#cdgrid'),dlg=box.querySelector('#cddlg'),view=box.querySelector('#cdview');
  let shown=[];
  const sumQ=box.querySelector('.cdsum').appendChild(document.createElement('span'));
  box.querySelector('[data-cq]').addEventListener('input',e=>{F.q=nq(e.target.value);if(F.ids)leave();render()});
  sumQ.addEventListener('click',e=>{if(e.target.closest('[data-call]'))showIds(L.filter(c=>secOf(c)&&hit(c)).map(c=>c.id),qi.value.trim())});
  // 換分頁時重畫這個分頁自己的篩選（類型、收藏者、系列、稀有度）
  const flt=box.querySelector('.cdflt'),qi=box.querySelector('[data-cq]');
  const bar=()=>{const A=IN(cur$());Object.assign(F,{set:'',rar:'',kind:'',who:'',cnt:''});
    flt.innerHTML=`${F.sec==='card'?chips('kind','類型',uniq(A,'kind'),KN):''}${F.sec==='frame'?cntChips(A):''}${chips('who','收藏者',uniq(A,'who'),WN)}<div class="cdsels">${sel('set','系列',uniq(A,'set'))}${F.sec==='card'||F.sec==='slab'?sel('rar','稀有度',uniq(A,'rar')):''}</div>`;
    grid.classList.toggle('fr',F.sec==='frame');
    qi.placeholder=F.sec==='frame'?'搜尋卡框或框裡的卡名':F.sec==='pack'?'搜尋卡包名稱或系列':'搜尋卡名、系列或卡號'};
  const tabSel=()=>box.querySelectorAll('.cdtab').forEach(x=>x.setAttribute('aria-selected',!F.ids&&x.dataset.sec===F.sec));
  const leave=()=>{F.ids=null;bar();tabSel()};
  const showIds=(ids,raw)=>{if(cbOn()){box.classList.remove('cb-on');window.FWbinders?.hide()}
    F.ids=new Set(ids);qi.value=raw||'';F.q=nq(raw);flt.innerHTML='';grid.classList.remove('fr');qi.placeholder='搜尋卡名、系列或卡號';tabSel();render()};
  const render=()=>{
    shown=F.ids?L.filter(c=>F.ids.has(c.id)):IN(cur$()).filter(c=>(!F.set||c.set===F.set)&&(!F.rar||c.rar===F.rar)&&(!F.kind||c.kind===F.kind)&&(!F.who||c.who===F.who)&&(!F.cnt||ncnt(c)===+F.cnt)&&hit(c));
    if(F.sort==='new')shown.sort((a,b)=>String(b.got||'').localeCompare(String(a.got||'')));
    else if(F.sort==='old')shown.sort((a,b)=>String(a.got||'9999').localeCompare(String(b.got||'9999')));
    else if(F.sort==='name')shown.sort((a,b)=>String(a.n).localeCompare(String(b.n),'zh-Hant'));
    // 分批畫格子：先畫 PAGE 張，捲到底再補（全部一次畫，iPhone 會記憶體不足）
    lim=PAGE;drawn=0;grid.innerHTML=shown.length?'':`<p class="small cdnone">${F.q?'找不到名稱符合的收藏，換個關鍵字試試看。':'沒有符合條件的收藏，換個篩選試試看。'}</p>`;more();
    if(F.ids){sumQ.textContent=`・所有分頁找到 ${shown.length} 筆`;return}
    const more$=F.q?L.filter(c=>secOf(c)&&secOf(c)!==cur$()&&hit(c)).length:0;
    sumQ.innerHTML=F.q?`・找到 ${count(shown)} ${cur$().u}（${shown.length} 款）${more$?`，其他分頁還有 ${more$} 筆 <button type="button" class="chip" data-call>全部一起看</button>`:''}`:''};
  const cell=(c,i)=>`<button type="button" class="cdcell${c.kind==='frame'&&incs(c).length>1?' wide':''}" data-i="${i}" aria-label="${E(c.n)}${c.set?'，'+E(c.set):''}${c.no?'，'+E(c.no):''}${c.rar?'，'+E(c.rar):''}${grade(c)?'，'+E(grade(c)):''}">${cardHTML(c,0)}<span class="cdcap"><b data-noi18n>${E(c.n)}${qty(c)>1?' ×'+qty(c):''}</b><span>${(c.kind==='frame'?[incs(c).length?incs(c).length+' 張卡':'',c.set]:c.kind==='pack'?[c.set,c.lang]:[c.rar,grade(c)||(c.kind==='promo'?'特典':'')]).filter(Boolean).map(E).join('・')}</span></span></button>`;
  const PAGE=48;let lim=0,drawn=0;
  const tail=box.querySelector('.cdcab').appendChild(document.createElement('div'));tail.className='cdmore';
  function more(){
    const to=Math.min(shown.length,Math.max(lim,drawn));
    if(to>drawn){grid.insertAdjacentHTML('beforeend',shown.slice(drawn,to).map((c,k)=>cell(c,drawn+k)).join(''));drawn=to}
    tail.innerHTML=drawn<shown.length?`<button type="button" class="btn" data-more>再顯示 ${Math.min(PAGE,shown.length-drawn)} 張（還有 ${shown.length-drawn}）</button>`:''}
  const grow=()=>{if(drawn<shown.length){lim=drawn+PAGE;more()}};
  tail.addEventListener('click',e=>{if(e.target.closest('[data-more]'))grow()});
  if('IntersectionObserver' in window)new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting))grow()},{rootMargin:'600px 0px'}).observe(tail);
  const cbOn=()=>box.classList.contains('cb-on');
  box.querySelector('.cdtabs')?.addEventListener('click',e=>{
    if(e.target.closest('[data-cbtab]')){if(cbOn())return;box.classList.add('cb-on');box.querySelectorAll('.cdtab').forEach(x=>x.setAttribute('aria-selected',x.hasAttribute('data-cbtab')));
      if(dlg.open)dlg.close();window.FWbinders?.show(box);window.FW?.sfx?.('tick');return}
    const b=e.target.closest('[data-sec]');if(!b||(b.dataset.sec===F.sec&&!cbOn()&&!F.ids))return;
    // 從卡冊回來：卡冊用過的檢視窗清單（openIn）要換回格子的清單，所以一定重畫
    if(cbOn()){box.classList.remove('cb-on');window.FWbinders?.hide()}
    const ch=b.dataset.sec!==F.sec||!!F.ids;F.ids=null;F.sec=b.dataset.sec;
    box.querySelectorAll('.cdtab').forEach(x=>x.setAttribute('aria-selected',x===b));if(ch)bar();render();window.FW?.sfx?.('tick')});
  box.querySelector('.cdbar').addEventListener('change',e=>{const s=e.target.closest('[data-cf]');if(!s)return;F[s.dataset.cf]=s.value;render()});
  box.querySelector('.cdbar').addEventListener('click',e=>{const b=e.target.closest('[data-cc]');if(!b)return;F[b.dataset.cc]=b.dataset.v;
    box.querySelectorAll(`[data-cc="${b.dataset.cc}"]`).forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
  bar();render();

  // ---------- 檢視窗：傾斜、反光、翻面 ----------
  let cur=0,flip=false,gyro=null;
  const dl=c=>c.kind==='frame'?[['框內卡片',incs(c).join('、')],['系列',c.set],['卡號',c.no],['語言',c.lang],['稀有度',c.rar],['持有組數',qty(c)>1?qty(c)+' 組':''],['收藏者',WN[c.who]],['入手日',c.got]].filter(x=>x[1])
    :c.kind==='pack'?[['系列',c.set],['語言',c.lang],['持有包數',qty(c)+' 包'],['類型','未開封卡包'],['收藏者',WN[c.who]],['入手日',c.got]].filter(x=>x[1])
    :[['系列',c.set],['卡號',c.no],['語言',c.lang],['稀有度',c.rar],['持有張數',qty(c)+' 張'],['類型',KN[c.kind]+(HN[c.holo]?'・'+HN[c.holo]:'')],['鑑定',grade(c)],['特典來源',c.src],['收藏者',WN[c.who]],['入手日',c.got]].filter(x=>x[1]);
  const open=i=>{cur=(i+shown.length)%shown.length;flip=false;const c=shown[cur];
    view.innerHTML=`<div class="cdstage" id="cdstage"><div class="cdt" id="cdt">${cardHTML(c,1)}</div></div>
      <div class="cdinfo"><h3 data-noi18n>${E(c.n)}</h3>${c.rar||grade(c)?`<p class="cdtags">${c.rar?`<span>${E(c.rar)}</span>`:''}${grade(c)?`<span class="g">${E(grade(c))}</span>`:''}${c.kind==='promo'?'<span>特典</span>':''}</p>`:''}
        <dl>${dl(c).map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>${c.info?`<p class="cdmeta">${E(c.info)}</p>`:''}${c.story?`<p class="cdstory">${E(c.story)}</p>`:''}
        ${c.x?`<a class="cdx" href="${E(IMG(c.x,'f'))}" target="_blank" rel="noopener"><img ${IMGA(E(c.x),'120px')} alt="" loading="lazy">實拍照（另開視窗）</a>`:''}</div>
      <div class="cdctl"><button class="btn" type="button" data-cd="prev" aria-label="上一張">‹</button>${canFlip(c)?'<button class="btn" type="button" data-cd="flip">↻ 翻面</button>':''}${'DeviceOrientationEvent' in window&&matchMedia('(pointer:coarse)').matches?`<button class="btn" type="button" data-cd="gyro" aria-pressed="${!!gyro}">📱 傾斜手機看反光</button>`:''}<button class="btn" type="button" data-cd="next" aria-label="下一張">›</button><button class="btn" type="button" data-cd="link" title="複製這張的網址，傳給朋友可以直接打開">🔗 分享</button><button class="btn" type="button" data-cd="x">關閉</button></div>`;
    if(c.kind==='frame'){const fi=view.querySelector('#cdt .cdface:not(.bk) img');const ar=()=>{if(fi.naturalWidth)T().style.setProperty('--ar',(fi.naturalWidth/fi.naturalHeight).toFixed(3))};if(fi){fi.complete?ar():fi.addEventListener('load',ar,{once:true})}}
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}
    window.FW?.sfx?.('slide');reset()};
  const T=()=>view.querySelector('#cdt');
  const set=(px,py,on)=>{const t=T();if(!t)return;px=Math.max(0,Math.min(1,px));py=Math.max(0,Math.min(1,py));const dx=px-.5,dy=py-.5;
    t.style.setProperty('--mx',(px*100).toFixed(1)+'%');t.style.setProperty('--my',(py*100).toFixed(1)+'%');
    t.style.setProperty('--ry',(dx*(RM.matches?8:28)).toFixed(2)+'deg');t.style.setProperty('--rx',(-dy*(RM.matches?6:22)).toFixed(2)+'deg');
    t.style.setProperty('--gl',on?(.35+Math.min(1,Math.hypot(dx,dy)*1.6)*.65).toFixed(3):'0')};
  const reset=()=>{const t=T();if(!t)return;t.classList.add('rest');set(.5,.5,false);clearTimeout(reset.t);reset.t=setTimeout(()=>T()?.classList.remove('rest'),450)};
  let drag=false;
  view.addEventListener('pointerdown',e=>{const t=e.target.closest('#cdt');if(!t||e.pointerType==='mouse')return;drag=true;t.setPointerCapture?.(e.pointerId)});
  view.addEventListener('pointermove',e=>{const t=e.target.closest('#cdt')||(drag&&T());if(!t||(e.pointerType!=='mouse'&&!drag))return;t.classList.remove('rest');
    const r=t.getBoundingClientRect();set((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,true)});
  const up=()=>{if(drag){drag=false;reset()}};
  view.addEventListener('pointerup',up);view.addEventListener('pointercancel',up);
  view.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.closest('#cdt')&&!e.relatedTarget?.closest?.('#cdt'))reset()});
  const onTilt=e=>{if(e.gamma==null||e.beta==null)return;const t=T();if(!t)return;t.classList.remove('rest');set(.5+Math.max(-1,Math.min(1,e.gamma/35))/2,.5+Math.max(-1,Math.min(1,(e.beta-40)/35))/2,true)};
  const gyroOff=()=>{if(gyro){removeEventListener('deviceorientation',gyro);gyro=null}};
  view.addEventListener('click',async e=>{const b=e.target.closest('[data-cd]');if(!b)return;const k=b.dataset.cd;
    if(k==='prev')open(cur-1);else if(k==='next')open(cur+1);else if(k==='x')dlg.close();
    else if(k==='link'){const c=shown[cur];if(!c)return;const u=new URL(location.href.split('#')[0].split('?')[0]);u.searchParams.set('card',c.id);u.hash='cards';const t=u.href;
      try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:c.n+'｜伍輪卡牌收藏櫃',url:t});return}await navigator.clipboard.writeText(t);b.textContent='✅ 已複製';setTimeout(()=>{b.textContent='🔗 分享'},1800)}catch(x){if(x?.name!=='AbortError')prompt('請手動複製',t)}}
    else if(k==='flip'){flip=!flip;T()?.querySelector('.cdk')?.classList.toggle('fl',flip);reset();window.FW?.sfx?.('tick')}
    else if(k==='gyro'){if(gyro){gyroOff();reset()}else{try{if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')return}catch(x){return}
      gyro=onTilt;addEventListener('deviceorientation',gyro)}b.setAttribute('aria-pressed',!!gyro)}});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{gyroOff();view.innerHTML=''});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){open(cur+1);e.preventDefault()}else if(e.key==='ArrowLeft'){open(cur-1);e.preventDefault()}});
  grid.addEventListener('click',e=>{const c=e.target.closest('.cdcell');if(c)open(+c.dataset.i)});
  // 格子小卡：滑鼠移過去也有一點反光
  grid.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const k=e.target.closest('.cdcell .cdk');if(!k)return;const r=k.getBoundingClientRect();
    k.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');k.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');k.style.setProperty('--gl','.6')});
  grid.addEventListener('pointerout',e=>{const k=e.target.closest('.cdcell .cdk');if(k&&!e.relatedTarget?.closest?.('.cdcell .cdk'))k.style.setProperty('--gl','0')});
  window.FWcards={list:()=>L.slice(),show:showIds,
    // 卡冊：用卡冊裡的順序當檢視窗的上一張／下一張（格子在卡冊分頁時是藏起來的，回到其他分頁會重畫）
    openIn:(ids,id,at)=>{const M=new Map(L.map(c=>[c.id,c])),A=ids.map(x=>M.get(x)).filter(Boolean);const i=A[at]?.id===id?at:A.findIndex(c=>c.id===id);if(i<0)return;shown=A;open(i)},
    open:id=>{let i=shown.findIndex(c=>c.id===id);
    if(i<0&&cbOn()){box.querySelector('.cdtabs [data-sec]')?.click()}i=shown.findIndex(c=>c.id===id);
    if(i<0){const c=L.find(x=>x.id===id),s=c&&secOf(c);if(!s||!SECS.includes(s))return;F.sec=s.k;box.querySelectorAll('[data-sec]').forEach(x=>x.setAttribute('aria-selected',x.dataset.sec===s.k));qi.value='';F.q='';F.ids=null;bar();render();i=shown.findIndex(x=>x.id===id)}
    if(i>=0)open(i)}};
  // 分享網址 ?card=<id>#cards：直接打開那一張
  {const q=new URLSearchParams(location.search).get('card');if(q&&L.some(c=>c.id===q))setTimeout(()=>{if(location.hash!=='#cards')location.hash='#cards';setTimeout(()=>window.FWcards.open(q),150)},200)}
};
{let done=false,p=null;const run=()=>{if(done)return;done=true;FWcardsInit()};
  const has=typeof CD!=='undefined'&&Array.isArray(CD)&&CD.length;
  if(has||/[?&](mock=true|cdemo=1)\b/.test(location.search)){window.FWcardsLoad=()=>Promise.resolve(typeof CD!=='undefined'?CD:[]);run()}
  else{
    // 第一次需要卡牌時才下載 cards/cd.json（約 400 KB），下載完才畫卡牌櫃；失敗時顯示可以重試的訊息
    window.FWcardsLoad=()=>p||(p=fetch('cards/cd.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})
      .then(a=>{if(Array.isArray(a)&&typeof CD!=='undefined'&&!CD.length)CD.push(...a);run();return CD})
      .catch(()=>{p=null;const b=document.getElementById('cdroom');if(b)b.innerHTML='<p class="small">卡牌資料載入失敗，<button type="button" class="btn" data-cdretry>再試一次</button></p>';return []}));
    document.getElementById('cdroom')?.addEventListener('click',e=>{if(e.target.closest('[data-cdretry]'))window.FWcardsLoad()});
    const need=()=>location.hash==='#cards'||new URLSearchParams(location.search).has('card');
    const box=document.getElementById('cdroom');if(box&&!box.innerHTML.trim())box.innerHTML='<p class="small">卡牌收藏櫃載入中……</p>';
    if(need())window.FWcardsLoad();addEventListener('hashchange',()=>{if(need())window.FWcardsLoad()})}}
