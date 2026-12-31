/* fw-gear：博物館「🎙 實況裝備庫」（#gear，2026-12-19）
   - 資料：資料 repo 的 gear 集合 → 匯出成 const GR=[...]（照片在網站 gear/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp）
     t='pc' 一台主機：id n(名稱) mdl(型號／組裝說明) spec(一句話規格) yr(入手 YYYY 或 YYYY-MM) who(l/n/b) st(on 現役／off 退役) note img tag(一句吐槽，直接顯示在卡片上) mov(循環短片 gear/<id>.mp4，要有 img 當封面)
     t='item' 一件裝備：同上，再加 cat(分類) pc(屬於哪台主機的 id；有填就是那台主機的零件)
   - 最上面選「珞珞／諾琳／兩人比較」（2026-12-25），預設兩人比較：主機並排，下面依分類左右對照，型號一樣標「同款」
     只有一個人有登記裝備時沒有這排按鈕，直接列出全部
   - 第二排選範圍，預設「全部」（2026-12-22）：主機規格單在上、器材架在下
     🎙 實況裝備：器材架，依分類一層一層擺（沒有掛在主機底下的裝備都在這裡）
     🖥 電腦配備：每台主機一張規格單，零件照 CPU→顯卡→…的順序列出
   - 造型（2026-12-25，fw-gearroom.css）：主機在復古電腦的螢幕裡，規格印在下面吐出來的報表紙上；
     實況裝備在播音控制台裡，有人開台時 ON AIR 燈牌會亮（聽主程式的 twitch 事件）
   - 每件裝備前面放商品圖（2026-12-27，取代分類 emoji）：橫式小卡、比較表、規格單都有，沒有圖的顯示「？」
   - 「📋 複製配備清單」：複製成 Twitch 面板可以直接貼的 Markdown
   - 點一件打開檢視窗看大圖、入手年份與使用心得。價格本來就不匯出
   - ?mock=true 或 ?gdemo=1 且沒有資料時，用內建示範資料 */
(()=>{
  const box=document.getElementById('gearroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('gear/')?GHV+p:p;
  const WN={l:'珞珞',n:'諾琳',b:'共用'};
  // 分類：cpu 之前是實況器材（console 遊戲主機、gamepad 搖桿，2027-01-01），後面是電腦零件（規格單照這個順序排）
  const CAT={mic:['🎙','麥克風'],arm:['🦾','麥克風支架'],cable:['🔗','線材'],iface:['🎚','錄音介面／混音器'],hp:['🎧','耳機／監聽'],cam:['📷','攝影機'],light:['💡','燈光'],cap:['📼','擷取卡'],ctrl:['🎛','控制器／Stream Deck'],audio:['💿','唱盤／音響'],
    console:['👾','遊戲主機'],gamepad:['🕹','搖桿'],cpu:['🧠','CPU'],gpu:['🎮','顯示卡'],ram:['🧩','記憶體'],mb:['🔌','主機板'],ssd:['💾','儲存裝置'],psu:['⚡','電源'],case:['🗄','機殼'],cool:['❄️','散熱'],mon:['🖥','螢幕'],kb:['⌨️','鍵盤'],mouse:['🖱','滑鼠'],pad:['🔋','滑鼠墊'],desk:['🪵','桌子'],chair:['🪑','椅子'],other:['📦','其他']};
  const CO=Object.keys(CAT);
  const demo=()=>[
    {id:'pc1',t:'pc',n:'珞珞的實況主機',mdl:'自組 ATX 白色主機',spec:'Ryzen 7 / RTX 4070 / 32GB',yr:'2024-03',who:'l',st:'on',tag:'設備很貴，技術很便宜。',note:'開台、剪片、玩 3A 大作都靠它，機殼是透側白色的，燈光調成伍輪黃。'},
    {id:'g1',t:'item',cat:'cpu',pc:'pc1',n:'處理器',mdl:'AMD Ryzen 7 7800X3D',spec:'8 核 16 緒',yr:'2024-03',st:'on',tag:'沒有一核用在操作上'},
    {id:'g2',t:'item',cat:'gpu',pc:'pc1',n:'顯示卡',mdl:'NVIDIA GeForce RTX 4070',spec:'12GB',yr:'2024-03',st:'on',note:'開 OBS 編碼也不太掉幀。'},
    {id:'g3',t:'item',cat:'ram',pc:'pc1',n:'記憶體',mdl:'DDR5-6000',spec:'16GB × 2',yr:'2024-03',st:'on'},
    {id:'g4',t:'item',cat:'ssd',pc:'pc1',n:'系統碟',mdl:'NVMe M.2 SSD',spec:'2TB',yr:'2024-03',st:'on'},
    {id:'g5',t:'item',cat:'mon',pc:'pc1',n:'主螢幕',mdl:'27 吋 2K 165Hz',yr:'2023-08',st:'on'},
    {id:'g6',t:'item',cat:'mic',n:'主麥克風',mdl:'動圈式 XLR 麥克風',yr:'2023',who:'l',st:'on',tag:'完整收錄每一聲慘叫',note:'唱歌回的主力，收音很乾淨，鍵盤聲幾乎收不到。'},
    {id:'g7',t:'item',cat:'iface',n:'錄音介面',mdl:'2 進 2 出 USB 介面',yr:'2023',who:'l',st:'on'},
    {id:'g8',t:'item',cat:'hp',n:'監聽耳機',mdl:'封閉式監聽耳機',yr:'2022',who:'l',st:'on',note:'戴整晚也不會夾頭。'},
    {id:'g9',t:'item',cat:'cam',n:'視訊鏡頭',mdl:'1080p 網路攝影機',yr:'2023',who:'n',st:'on'},
    {id:'g10',t:'item',cat:'ctrl',n:'場控按鈕',mdl:'15 鍵控制器',yr:'2024',who:'b',st:'on',note:'切場景、放音效、開投票都在這裡。'},
    {id:'g11',t:'item',cat:'audio',n:'黑膠唱盤',mdl:'直驅式唱盤',yr:'2025',who:'l',st:'on',note:'聽歌台的主角。'},
    {id:'g12',t:'item',cat:'mic',n:'第一支麥克風',mdl:'USB 電容麥克風',yr:'2021',who:'l',st:'off',note:'剛開台時用的，現在退休當備用。'}];
  const SRC=(typeof GR!=='undefined'&&Array.isArray(GR))?GR:[];
  const ALL=(SRC.length?SRC:(/[?&](mock=true|gdemo=1)\b/.test(location.search)?demo():[])).filter(g=>g&&g.n)
    .map(g=>({...g,t:g.t==='pc'?'pc':'item',cat:CAT[g.cat]?g.cat:'other',st:g.st==='off'?'off':'on',img:fx(g.img),mov:g.img?fx(g.mov):''}));
  if(!ALL.length){box.innerHTML='<p class="small">裝備庫整理中，器材很快就會上架！</p>';return}
  const PCS=ALL.filter(g=>g.t==='pc'),pcIds=new Set(PCS.map(p=>p.id));
  const ITEMS=ALL.filter(g=>g.t==='item'),RACK=ITEMS.filter(g=>!pcIds.has(g.pc));
  const partsOf=id=>ITEMS.filter(g=>g.pc===id).sort((a,b)=>CO.indexOf(a.cat)-CO.indexOf(b.cat));
  const age=yr=>{const m=/^(\d{4})(?:-(\d{2}))?$/.exec(yr||'');if(!m)return '';const now=new Date(),mo=(now.getFullYear()-m[1])*12+(now.getMonth()+1-(+m[2]||1));
    if(!m[2]){const y=now.getFullYear()-m[1];return y<1?'今年入手':`用了約 ${y} 年`}  // 只填年份就不算到月
    return mo<1?'剛入手':mo<12?`用了 ${mo} 個月`:`用了 ${Math.floor(mo/12)} 年${mo%12?` ${mo%12} 個月`:''}`};
  const yrTxt=yr=>yr?yr.replace('-',' 年 ').replace(/^(\d{4})$/,'$1 年').replace(/ 年 (\d{2})$/,(x,m)=>` 年 ${+m} 月`):'';
  const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;  // 訪客設了減少動態：只放照片
  const badge=g=>g.st==='off'?'<span class="gr-off">退役</span>':'<span class="gr-on">現役</span>';
  const ph=(g,sz)=>g.img?`<img ${IMGA(E(g.img),sz)} alt="${E(g.n)}"  loading="lazy" decoding="async">${g.t==='pc'&&g.mov&&!CALM?`<video data-src="${E(g.mov)}" muted loop playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`:''}`:'<span class="gr-ic" aria-hidden="true">？</span>';
  const pic=(g,px)=>`<span class="gr-ph gr-pi">${ph(g,px+'px')}</span>`;  // 表格裡的小張商品圖

  // 主機動態圖：滑到看得見才載入播放，離開就暫停；載不到或不能自動播放就維持照片
  const IO='IntersectionObserver' in window?new IntersectionObserver(L=>L.forEach(({target:v,isIntersecting:on})=>{
    if(!on){v.pause();return}if(!v.src){v.muted=true;v.addEventListener('playing',()=>v.classList.add('on'),{once:true});v.src=v.dataset.src}v.play().catch(()=>{})}),{threshold:.25}):null;

  // ---------- 篩選 ----------
  const F={tab:PCS.length&&RACK.length?'all':PCS.length?'pc':'rack',st:'on',who:''};
  const WHOS=[...new Set(ALL.map(g=>g.who).filter(Boolean))];
  const CMP=WHOS.includes('l')&&WHOS.includes('n');  // 兩個人都有裝備才能比較；F.who 空白＝兩人比較
  const nOff=ALL.filter(g=>g.st==='off').length;
  box.innerHTML=`${CMP?`<div class="gr-tabs" role="group" aria-label="看誰的裝備">${[['l','珞珞'],['n','諾琳'],['','⚔️ 兩人比較']].map(([w,t])=>`<button type="button" data-gc="who" data-v="${w}" aria-pressed="${!w}">${t}</button>`).join('')}</div>`:''}
    <div class="gr-bar">${PCS.length&&RACK.length?`<div class="cdchips" role="group" aria-label="裝備庫分類">${[['all','全部'],['pc','🖥 電腦配備'],['rack','🎙 實況裝備']].map(([v,t])=>`<button type="button" class="chip" data-gc="tab" data-v="${v}" aria-pressed="${v==='all'}">${t}</button>`).join('')}</div>`:''}
      ${CMP?`<div class="cdchips" role="group" aria-label="比較方式" data-eq>${[['','同款和差異都看'],['same','只看同款'],['diff','只看差異']].map(([v,t])=>`<button type="button" class="chip" data-gc="eq" data-v="${v}" aria-pressed="${!v}">${t}</button>`).join('')}</div>`:''}
      ${nOff?`<div class="cdchips" role="group" aria-label="狀態"><button type="button" class="chip" data-gc="st" data-v="on" aria-pressed="true">只看現役</button><button type="button" class="chip" data-gc="st" data-v="" aria-pressed="false">含退役（${nOff}）</button></div>`:''}</div>
    <div id="grbody"></div>
    <p class="gr-copy"><button class="btn" type="button" data-gcopy>📋 複製配備清單</button> <span class="small" role="status" id="grcp"></span></p>
    <dialog class="gr-dlg" id="grdlg" aria-label="裝備檢視"><div id="grview"></div></dialog>`;
  const body=box.querySelector('#grbody'),dlg=box.querySelector('#grdlg'),view=box.querySelector('#grview');
  const ok=g=>(!F.st||g.st===F.st)&&(!F.who||g.who===F.who||g.who==='b'||!g.who);
  const own=g=>WHOS.length>1&&(!F.who||g.who==='b')&&WN[g.who]||'';  // 只看一個人時不用再標名字，共用的才標
  // 橫式小卡：左邊商品圖，右邊型號當標題
  const item=g=>`<button type="button" class="gr-item np${g.st==='off'?' off':''}" data-g="${E(g.id)}"><span class="gr-ph">${ph(g,'112px')}</span>
    <span class="gr-it"><b>${E(g.mdl||g.n)}</b>${g.mdl&&g.n!==CAT[g.cat][1]?`<span class="gr-mdl">${E(g.n)}</span>`:''}${g.tag?`<span class="gr-tag">${E(g.tag)}</span>`:''}${own(g)||g.yr||g.st==='off'?`<span class="gr-meta">${[own(g),g.yr&&E(g.yr.slice(0,4)),g.st==='off'&&'退役'].filter(Boolean).join(' ・ ')}</span>`:''}</span></button>`;
  const crt=(scr,paper)=>`<div class="gr-cq"><div class="gr-crt"><div class="gr-scr">${scr}</div></div>${paper?`<div class="gr-paper">${paper}</div>`:''}</div>`;
  const con=h=>`<div class="gr-cq"><div class="gr-con"><p class="gr-air" aria-hidden="true">ON AIR</p><div class="gr-in">${h}</div></div></div>`;
  const rack=()=>{const L=RACK.filter(ok);if(!L.length)return window.FWnone('gear');
    return con(`<div class="gr-rack">${CO.filter(c=>L.some(g=>g.cat===c)).map(c=>`<section class="gr-shelf"><h4>${CAT[c][1]}</h4>
      <div class="gr-row">${L.filter(g=>g.cat===c).map(item).join('')}</div></section>`).join('')}</div>`)};
  const pch=p=>`<button type="button" class="gr-pch" data-g="${E(p.id)}"><span class="gr-ph">${ph(p,'(max-width:760px) 92vw, 460px')}</span>
        <span class="gr-pct"><b>${E(p.n)}</b>${p.mdl?`<span class="gr-mdl">${E(p.mdl)}</span>`:''}${p.spec?`<span class="gr-spec">${E(p.spec)}</span>`:''}${p.tag?`<span class="gr-tag">${E(p.tag)}</span>`:''}
        <span class="gr-meta">${[p.who&&WN[p.who],p.yr&&yrTxt(p.yr)+' 入手'].filter(Boolean).map(E).join('・')} ${badge(p)}</span></span></button>`;
  const pcs=()=>{const L=PCS.filter(ok);if(!L.length)return '<p class="small gr-none">還沒有登記主機。</p>';
    return L.map(p=>{const parts=partsOf(p.id).filter(g=>!F.st||g.st===F.st);
      return crt(`<article class="gr-pc${p.img?' has-img':''}${p.st==='off'?' off':''}">${pch(p)}</article>`,
        parts.length?`<table class="gr-spec-t"><caption class="sr-only">${E(p.n)} 規格</caption><tbody>${parts.map(g=>`<tr data-g="${E(g.id)}" tabindex="0"${g.st==='off'?' class="off"':''}><th scope="row">${CAT[g.cat][1]}</th><td><div class="gr-pr">${pic(g,72)}<div><b>${E(g.mdl||g.n)}</b>${g.spec?` <small>${E(g.spec)}</small>`:''}${g.st==='off'?' <small>（退役）</small>':''}${g.tag?`<span class="gr-tag">${E(g.tag)}</span>`:''}</div></div></td></tr>`).join('')}</tbody></table>`:'<p class="small">零件清單整理中。</p>')}).join('')};
  // ---------- 兩人比較 ----------
  const partOk=g=>!F.st||g.st===F.st;
  const key=g=>/神秘/.test(g.mdl||'')?'':String(g.mdl||'').toLowerCase().replace(/\s+/g,'');  // 「神秘電供」不知道型號，不算同款
  // 兩人在同一個分類有一樣的型號＝同款；F.eq 只在兩人比較時有用
  const usr=g=>g.pc?PCS.find(p=>p.id===g.pc)?.who:g.who;
  const twin=g=>!!key(g)&&ALL.some(x=>x.t!=='pc'&&x.cat===g.cat&&key(x)===key(g)&&partOk(x)&&((usr(x)==='l'&&usr(g)==='n')||(usr(x)==='n'&&usr(g)==='l')));
  const unk=g=>!key(g);  // 型號還不確定：同款、差異都不算
  const eqOk=g=>!CMP||F.who||!F.eq||('ln'.includes(usr(g)||'b')&&!unk(g)&&twin(g)===(F.eq==='same'));
  const cell=(g,same)=>`<button type="button" class="gr-ci${g.st==='off'?' off':''}" data-g="${E(g.id)}">${pic(g,96)}<span class="gr-ct"><b>${E(g.mdl||g.n)}</b>${same?' <span class="gr-same">同款</span>':''}${unk(g)?' <span class="gr-off">型號尚未確認</span>':''}${g.st==='off'?' <span class="gr-off">退役</span>':''}${g.spec?`<small>${E(g.spec)}</small>`:''}${g.tag?`<span class="gr-tag">${E(g.tag)}</span>`:''}</span></button>`;
  const cmp=()=>{const hasP=F.tab!=='rack',hasR=F.tab!=='pc',pc=w=>PCS.filter(p=>p.who===w&&ok(p));
    const heads=hasP&&(pc('l').length||pc('n').length)?`<div class="gr-duo">${['l','n'].map(w=>`<div>${pc(w).map(p=>`<article class="gr-pc has-img">${pch(p)}</article>`).join('')||`<p class="small gr-none">${WN[w]}還沒有登記主機。</p>`}</div>`).join('')}</div>`:'';
    const table=(t,L)=>{let same=0;const cs=CO.filter(c=>L.some(x=>x.g.cat===c));if(!cs.length)return '';  // L=[{g,w}]，w 是使用人
      const body=cs.map(c=>{const of=w=>L.filter(x=>x.g.cat===c&&x.w===w).map(x=>x.g),l=of('l'),n=of('n'),b=of('b');
        const dup=new Set(l.map(key).filter(k=>k&&n.some(g=>key(g)===k)));same+=dup.size;
        const el=l.filter(eqOk),en=n.filter(eqOk),eb=b.filter(eqOk);if(F.eq&&!el.length&&!en.length&&!eb.length)return '';
        const td=(L,w)=>`<td role="cell" class="gr-c${w}">${L.map(g=>cell(g,dup.has(key(g)))).join('')||'<span class="gr-nil">還沒登記</span>'}</td>`;
        return `<tr role="row"><th role="rowheader" scope="row">${CAT[c][1]}</th>${el.length||en.length?td(el,'l')+td(en,'n'):''}${eb.length?`<td role="cell" class="gr-cb" colspan="2"><span class="gr-nil">兩人共用</span>${eb.map(g=>cell(g)).join('')}</td>`:''}</tr>`}).join('');return body&&`<table class="gr-cmp" role="table"><caption class="sr-only">珞珞和諾琳的${t.replace(/^\S+ /,'')}比較</caption><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">${same?`${same} 件同款`:'<span class="sr-only">分類</span>'}</th><th role="columnheader" scope="col" class="gr-cl">珞珞</th><th role="columnheader" scope="col" class="gr-cn">諾琳</th></tr></thead><tbody role="rowgroup"><tr class="gr-ch" role="row"><th role="columnheader" colspan="3">${t}</th></tr>${body}</tbody></table>`};
    const P=hasP?table('🖥 電腦配備',PCS.filter(ok).flatMap(p=>partsOf(p.id).filter(partOk).map(g=>({g,w:p.who||'b'})))):'',R=hasR?table('🎙 實況裝備',RACK.filter(ok).map(g=>({g,w:g.who||'b'}))):'';
    const none=heads&&!P&&F.eq?`<div class="gr-eqn"><p>${F.eq==='same'?'目前沒有確認同款的零件。':'目前沒有確認不同的零件。'}</p><button type="button" class="chip" data-gall>看全部配備</button></div>`:'';
    if(!heads&&!P&&!R)return window.FWnone('gear');
    return (heads?crt(heads,P||none):P&&`<div class="gr-cq"><div class="gr-paper">${P}</div></div>`)+(R&&con(R))};
  const render=()=>{IO?.disconnect();const q=box.querySelector('[data-eq]');if(q)q.hidden=!!F.who;const P=()=>`<div class="gr-pcs">${pcs()}</div>`,all=F.tab==='all',hp=PCS.some(ok),hr=RACK.some(ok);
    body.innerHTML=CMP&&!F.who?cmp():!all?(F.tab==='pc'?P():rack()):hp||hr?[hp&&P(),hr&&rack()].filter(Boolean).join(''):rack();
    body.querySelectorAll('.gr-cmp,.gr-spec-t').forEach(t=>window.FWmore?.(t,[...t.tBodies[0].rows],5,k=>`再看 ${k} 類`));body.querySelectorAll('.gr-rack').forEach(t=>window.FWmore?.(t,[...t.children],4,k=>`再看 ${k} 類`));
    body.querySelectorAll('video').forEach(v=>IO?.observe(v))};
  box.addEventListener('click',e=>{
    const c=e.target.closest('[data-gc]');if(c){F[c.dataset.gc]=c.dataset.v;box.querySelectorAll(`[data-gc="${c.dataset.gc}"]`).forEach(x=>x.setAttribute('aria-pressed',x===c));render();return}
    if(e.target.closest('[data-gall]')){box.querySelector('[data-gc="eq"][data-v=""]').click();return}
    if(e.target.closest('[data-gcopy]')){copy();return}
    const g=e.target.closest('#grbody [data-g]');if(g)open(g.dataset.g)});
  body.addEventListener('keydown',e=>{const r=e.target.closest('tr[data-g]');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open(r.dataset.g)}});
  // 照目前的篩選複製，格式是 Markdown（Twitch 面板可以直接貼）；兩人比較時一個人一段
  const copy=async()=>{const msg=box.querySelector('#grcp'),duo=CMP&&!F.who,line=g=>`**${CAT[g.cat][1]}**｜${!g.pc&&!duo&&own(g)?own(g)+'・':''}${g.mdl||g.n}${g.spec?` ${g.spec}`:''}${g.tag?`（${g.tag}）`:''}`;
    const list=f=>{const L=[];if(F.tab!=='rack')PCS.filter(f).forEach(p=>{const ps=partsOf(p.id).filter(g=>partOk(g)&&eqOk(g));if(duo&&F.eq&&!ps.length)return;L.push([`**🖥 ${p.n}**`,p.tag].filter(Boolean).join('\n\n'),...ps.map(line))});
      if(F.tab!=='pc')L.push(...RACK.filter(g=>f(g)&&eqOk(g)).sort((a,b)=>CO.indexOf(a.cat)-CO.indexOf(b.cat)).map(line));return L};
    const L=duo?['l','n','b'].flatMap(w=>{const x=list(g=>ok(g)&&(g.who||'b')===w);return x.length?[`## ${WN[w]}`,...x]:[]}):list(ok);
    if(!L.length){msg.textContent='這個條件沒有東西可以複製，換個條件試試';setTimeout(()=>{msg.textContent=''},4000);return}
    try{await navigator.clipboard.writeText(L.join('\n\n'));msg.textContent='已複製！'}catch(e){msg.textContent='瀏覽器不讓網頁複製，請換個瀏覽器試試'}
    setTimeout(()=>{msg.textContent=''},4000)};
  render();
  const air=()=>box.classList.toggle('air',Object.values(window.__tw?.st||{}).some(Boolean));document.addEventListener('twitch',air);air();

  // ---------- 檢視窗 ----------
  const open=id=>{const g=ALL.find(x=>x.id===id);if(!g)return;window.FWseen?.('gear',g.id,g.mdl||g.n,g.img);const pc=g.pc&&PCS.find(p=>p.id===g.pc);
    const dl=[['分類',g.t==='pc'?'主機':CAT[g.cat][1]],['型號',g.mdl],['規格',g.spec],['屬於',pc&&pc.n],['使用人',WN[g.who]],['入手',g.yr&&`${yrTxt(g.yr)}（${age(g.yr)}）`]].filter(x=>x[1]);
    view.innerHTML=`<div class="gr-v">${g.mov?`<div class="gr-big"><video src="${E(g.mov)}" poster="${E(IMG(g.img,'f'))}" controls muted loop playsinline${CALM?'':' autoplay'} aria-label="${E(g.n)}"></video></div>`:g.img?`<a class="gr-big${g.t==='pc'?'':' gr-w'}" href="${E(IMG(g.img,'f'))}" target="_blank" rel="noopener"><img src="${E(IMG(g.img,'f'))}" alt="${E(g.n)}" decoding="async"></a>`:'<div class="gr-big gr-ic">？</div>'}
      <div class="gr-vi"><h3>${E(g.n)} ${badge(g)}</h3><dl>${dl.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>${g.tag?`<p class="gr-tag">${E(g.tag)}</p>`:''}${g.note?`<p class="gr-note">${E(g.note)}</p>`:''}${window.FWmo?.gear(g,ALL)||''}
      ${g.t==='pc'&&partsOf(g.id).length?`<p class="small">零件：${partsOf(g.id).map(x=>E(x.mdl||x.n)).join('、')}</p>`:''}
      <div class="gr-ctl">${window.FWask?.('gear',g.id)||''}<button class="btn" type="button" data-gx>關閉</button></div></div></div>`;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}window.FW?.sfx?.('slide')};
  view.addEventListener('click',e=>{if(e.target.closest('[data-gx]'))dlg.close()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  window.FWgear={list:()=>ALL.slice(),open};
})();
