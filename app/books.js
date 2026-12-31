/* fw-books：博物館「📚 萬象藏書閣」（#books，2026-12-19）
   - 資料：資料 repo 的 books 集合 → 匯出成 const BK=[...]（封面在網站 books/<id>.jpg，照原圖比例，旁邊有 _thumb_400w／_full_1200w.webp）
     id n(書名) au(作者) press(出版社) isbn st(reading 在讀／done 讀完／want 想讀) who(l/n/b) sd(開始) ed(讀完) YYYY、YYYY-MM 或 YYYY-MM-DD
     rate(0.5～5) one(一句心得) note(心得) quote(金句) tags[] link(https) img
     私人筆記 priv 本來就不匯出
   - 版面：在讀立在扶手椅旁的閱讀架、想讀放在推車、讀完封面朝外放在閣樓書牆，三區同時看得到；誰讀的＋標籤篩選一起套用
   - 點一本打開檢視窗：封面、作者、日期、★評分、一句心得、金句、心得、標籤
   - 同一份資料另外寫成 books/bk.json，給博物館遊戲 2F 藏書閣讀
   - ?mock=true 且沒有資料時用內建示範資料；?bdemo=1 一律用示範資料（自動測試用，有真的書之後也測得到三區） */
(()=>{
  const box=document.getElementById('bookroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('books/')?GHV+p:p;
  const WN={l:'珞珞',n:'諾琳',b:'兩人一起'};
  const ST={reading:['📖','在讀'],done:['✅','讀完'],want:['🔖','想讀']};
  const demo=()=>[
    {id:'b1',n:'被討厭的勇氣',au:'岸見一郎、古賀史健',press:'究竟',st:'reading',who:'l',sd:'2026-12-02',one:'每讀一章就想停下來想一下自己。',tags:['心理','勵志']},
    {id:'b2',n:'原子習慣',au:'James Clear',press:'方智',st:'done',who:'l',sd:'2026-11-03',ed:'2026-11-20',rate:4.5,one:'把開台前的準備變成固定流程，真的有用。',quote:'你不會提升到目標的水準，而是會跌落到系統的水準。',note:'最有感的是「兩分鐘法則」：想讀書就先翻開一頁。現在每天開台前都會先花兩分鐘整理場景，越來越順。',tags:['自我成長','習慣']},
    {id:'b3',n:'解憂雜貨店',au:'東野圭吾',press:'皇冠',st:'done',who:'n',ed:'2026-10',rate:5,one:'一個晚上看完，結尾全部串起來的時候起雞皮疙瘩。',quote:'正因為是一張白紙，所以可以畫任何地圖。',tags:['小說','溫暖']},
    {id:'b4',n:'遊戲設計的藝術',au:'Jesse Schell',press:'碁峰',st:'done',who:'b',ed:'2026-09',rate:4,one:'玩糞作的時候終於知道它為什麼糞了。',tags:['遊戲','設計']},
    {id:'b5',n:'三體',au:'劉慈欣',st:'want',who:'n',one:'聊天室推了好多次，排進清單了。',tags:['科幻','小說']},
    {id:'b6',n:'底層邏輯',au:'劉潤',st:'want',who:'l',tags:['商業']},
    {id:'b7',n:'小王子',au:'聖修伯里',st:'done',who:'l',ed:'2026-08',rate:4.5,quote:'真正重要的東西，用眼睛是看不見的。',tags:['經典','溫暖']}];
  const SRC=(typeof BK!=='undefined'&&Array.isArray(BK))?BK:[];
  const ALL=(/[?&]bdemo=1\b/.test(location.search)?demo():SRC.length?SRC:/[?&]mock=true\b/.test(location.search)?demo():[]).filter(b=>b&&b.n)
    .map(b=>({...b,st:ST[b.st]?b.st:'done',tags:Array.isArray(b.tags)?b.tags.filter(Boolean):[],img:fx(b.img)}));

  // 書脊顏色：用書名算一個固定的顏色，沒有封面的書也有自己的樣子
  const HUE=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
  const dTxt=d=>{const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(d||'');if(!m)return '';return m[1]+' 年'+(m[2]?` ${+m[2]} 月`:'')+(m[3]?` ${+m[3]} 日`:'')};
  const days=(a,b)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(a||'')||!/^\d{4}-\d{2}-\d{2}$/.test(b||''))return 0;const n=Math.round((new Date(b)-new Date(a))/864e5)+1;return n>0?n:0};
  const stars=r=>{if(!(r>0))return '';const f=Math.floor(r),h=r-f>=.5;return `<span class="bk-stars" role="img" aria-label="${r} 顆星">${'★'.repeat(f)}${h?'<i>★</i>':''}${'☆'.repeat(5-f-(h?1:0))}</span>`};
  const cover=(b,sz)=>b.img?`<img ${IMGA(E(b.img),sz)} alt="" loading="lazy" decoding="async">`
    :`<span class="bk-blank" style="--h:${HUE(b.n)}"><b>${E(b.n)}</b>${b.au?`<small>${E(b.au)}</small>`:''}</span>`;

  // 書的外形跟著封面圖的比例走，不裁切；圖還沒載入前先當 2:3
  const cv=(b,sz)=>`<span class="bk-slot"><span class="bk-cv">${cover(b,sz)}</span></span>`;
  box.addEventListener('load',e=>{const i=e.target,c=i.closest?.('.bk-cv');if(c&&i.naturalWidth&&i.naturalHeight)c.style.setProperty('--ar',(i.naturalWidth/i.naturalHeight).toFixed(4))},true);

  // ---------- 三個位置：閱讀架（在讀）、推車（想讀）、書牆（讀完） ----------
  const F={who:'',tag:''};
  const WHOS=[...new Set(ALL.map(b=>b.who).filter(w=>WN[w]))],TAGS=[...new Set(ALL.flatMap(b=>b.tags))];
  const chip=(k,v,t)=>`<button type="button" class="chip" data-bc="${k}" data-v="${E(v)}" aria-pressed="${!v}">${E(t)}</button>`;
  box.innerHTML=`${WHOS.length>1||TAGS.length>1?`<div class="bk-bar">${WHOS.length>1?`<div class="cdchips" role="group" aria-label="誰讀的">${chip('who','','全部')}${WHOS.map(w=>chip('who',w,WN[w])).join('')}</div>`:''}
      ${TAGS.length>8?`<select class="chip" data-bs aria-label="標籤"><option value="">全部標籤</option>${TAGS.map(t=>`<option value="${E(t)}">#${E(t)}</option>`).join('')}</select>`:TAGS.length>1?`<div class="cdchips" role="group" aria-label="標籤">${chip('tag','','全部標籤')}${TAGS.map(t=>chip('tag',t,'#'+t)).join('')}</div>`:''}</div>`:''}
    <div id="bkbody"></div>
    <dialog class="bk-dlg" id="bkdlg" aria-label="書籍檢視"><div id="bkview"></div></dialog>`;
  const body=box.querySelector('#bkbody'),dlg=box.querySelector('#bkdlg'),view=box.querySelector('#bkview');
  const pick=st=>ALL.filter(b=>b.st===st&&(!F.who||!b.who||b.who===F.who||b.who==='b')&&(!F.tag||b.tags.includes(F.tag)));
  const lab=b=>E(b.n+(b.au?'，'+b.au:'')),head=(st,L)=>`<h4>${ST[st][1]}${ALL.length?` <small>${L.length}</small>`:''}</h4>`;
  const now=b=>`<button type="button" class="bk-r" data-b="${E(b.id)}" aria-label="${lab(b)}"><span class="bk-stand">${cv(b,'150px')}</span>
    <span class="bk-ri"><b>${E(b.n)}</b>${b.au?`<span>${E(b.au)}</span>`:''}${b.who||b.sd?`<small>${E([WN[b.who],b.sd&&dTxt(b.sd)+' 開始讀'].filter(Boolean).join('，'))}</small>`:''}${b.one?`<q>${E(b.one)}</q>`:''}</span></button>`;
  const sign=t=>`<div class="bk-r"><span class="bk-stand"></span><p class="bk-ri bk-sign">${t}</p></div>`;
  const small=b=>`<button type="button" class="bk-w" data-b="${E(b.id)}" aria-label="${lab(b)}" title="${E(b.n)}">${cv(b,'100px')}</button>`;
  const book=b=>`<button type="button" class="bk-book" style="--r:${(HUE(b.n)%5-2)*.6}deg" data-b="${E(b.id)}" aria-label="${lab(b)}">${cv(b,'(max-width:760px) 40vw, 170px')}
    <span class="bk-cap"><b>${E(b.n)}</b>${b.au?`<span>${E(b.au)}</span>`:''}${b.rate?stars(b.rate):''}</span></button>`;
  const render=()=>{const R=pick('reading'),W=pick('want'),D=pick('done'),none=F.who||F.tag?'沒有符合條件的書':'';
    if(none&&!R.length&&!W.length&&!D.length){body.innerHTML=window.FWnone('books');return}
    const half=W.length>3?Math.ceil(W.length/2):W.length,low=W.slice(half);
    body.innerHTML=`<div class="bk-scene${R.length>1?' many':''}"><section class="bk-nook">${head('reading',R)}${R.length>1?`<p class="bk-swipe${R.length>2?' on':''}">左右滑動看另外 ${R.length-1} 本</p>`:''}<div class="bk-seat"><i class="bk-lamp" aria-hidden="true"></i><i class="bk-chair" aria-hidden="true"></i>
        <div class="bk-now">${R.map(now).join('')||sign(!ALL.length?'藏書閣整理中，書很快就會上架！':none||'現在沒有在讀的書。')}</div></div></section>
      <section class="bk-later">${head('want',W)}<div class="bk-top">${W.slice(0,half).map(small).join('')}</div><div class="bk-cart">${low.length?`<div class="bk-low">${low.map(small).join('')}</div>`:'<i class="bk-pile" aria-hidden="true"></i>'}</div></section></div>
      <section class="bk-done">${head('done',D)}<div class="bk-cq"><i class="bk-rail" aria-hidden="true"></i><div class="bk-wall"><div class="bk-case">${D.map(book).join('')||`<p class="bk-none">${none||'書還沒上架。'}</p>`}</div><i class="bk-ladder" aria-hidden="true"></i></div></div></section>`;
    window.FWmore?.(body.querySelector('.bk-cq'),[...body.querySelectorAll('.bk-case .bk-book')],12,k=>`再看 ${k} 本`)};
  box.addEventListener('click',e=>{const c=e.target.closest('[data-bc]');if(c){F[c.dataset.bc]=c.dataset.v;box.querySelectorAll(`[data-bc="${c.dataset.bc}"]`).forEach(x=>x.setAttribute('aria-pressed',x===c));render();return}
    const b=e.target.closest('#bkbody [data-b]');if(b)open(b.dataset.b)});
  box.addEventListener('change',e=>{if(e.target.matches('[data-bs]')){F.tag=e.target.value;render()}});
  // 一排放不下時，滑鼠滾輪改成左右捲
  body.addEventListener('wheel',e=>{const h=e.target.closest('.bk-now,.bk-top,.bk-low');if(!h||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;const max=h.scrollWidth-h.clientWidth;
    if(max<=1||(e.deltaY<0&&h.scrollLeft<=0)||(e.deltaY>0&&h.scrollLeft>=max-1))return;e.preventDefault();h.scrollLeft+=e.deltaY},{passive:false});
  render();

  // ---------- 檢視窗 ----------
  const open=id=>{const b=ALL.find(x=>x.id===id);if(!b)return;window.FWseen?.('books',b.id,b.n,b.img);const n=days(b.sd,b.ed);
    const dl=[['作者',b.au],['出版社',b.press],['誰讀的',WN[b.who]],['開始讀',dTxt(b.sd)],['讀完',b.st!=='done'&&b.ed&&dTxt(b.ed)],['ISBN',b.isbn]].filter(x=>x[1]);
    view.innerHTML=`<div class="bk-v"><div class="bk-big${b.img?'':' no'}${b.st==='reading'?' mo-rb':''}">${b.img?`<a href="${E(IMG(b.img,'f'))}" target="_blank" rel="noopener"><img src="${E(IMG(b.img,'f'))}" alt="${E(b.n)} 封面" decoding="async"></a>`:cover(b)}</div>
      <div class="bk-vi"><p class="bk-st">${ST[b.st][0]} ${ST[b.st][1]}</p><h3>${E(b.n)}</h3>${b.rate?`<p class="bk-rate">${stars(b.rate)} <small>${b.rate} / 5</small></p>`:''}
      ${b.st==='done'&&window.FWmo?window.FWmo.seal(b,b.ed&&dTxt(b.ed)+(n?`（讀了 ${n} 天）`:'')):b.one?`<p class="bk-one">${E(b.one)}</p>`:''}<dl>${dl.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>
      ${b.quote?`<blockquote class="bk-q">${E(b.quote)}</blockquote>`:''}${b.note?`<p class="bk-note">${E(b.note)}</p>`:''}
      ${b.tags.length?`<p class="bk-tg">${b.tags.map(t=>`<span>#${E(t)}</span>`).join('')}</p>`:''}
      <div class="bk-ctl">${b.link&&/^https:\/\//.test(b.link)?`<a class="btn" href="${E(b.link)}" target="_blank" rel="noopener">看這本書的介紹 ↗</a>`:''}${window.FWask?.('book',b.id)||''}<button class="btn" type="button" data-bx>關閉</button></div></div></div>`;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}window.FW?.sfx?.('slide')};
  view.addEventListener('click',e=>{if(e.target.closest('[data-bx]'))dlg.close()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  window.FWbooks={list:()=>ALL.slice(),open};
})();
