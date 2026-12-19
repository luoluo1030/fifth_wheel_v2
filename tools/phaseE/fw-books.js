/* fw-books：博物館「📚 萬象藏書閣」（#books，2026-12-19）
   - 資料：資料 repo 的 books 集合 → 匯出成 const BK=[...]（封面在網站 books/<id>.jpg，2:3，旁邊有 _thumb_400w／_full_1200w.webp）
     id n(書名) au(作者) press(出版社) isbn st(reading 在讀／done 讀完／want 想讀) who(l/n/b) sd(開始) ed(讀完) YYYY、YYYY-MM 或 YYYY-MM-DD
     rate(0.5～5) one(一句心得) note(心得) quote(金句) tags[] link(https) img
     私人筆記 priv 本來就不匯出
   - 版面：書脊書架。書側立只露出書脊（顏色、高度、樣式由書名決定，心得越長越厚），分三層：正在讀（露出書籤緞帶）、讀完、想讀（斜靠著）；誰讀的＋標籤篩選
   - 點一本會從書架抽出來，翻開成一本書：左頁封面與資料、右頁一句心得、金句、心得、標籤
   - 同一份資料另外寫成 books/bk.json，給博物館遊戲 2F 藏書閣讀
   - ?mock=true 或 ?bdemo=1 且沒有資料時，用內建示範資料 */
(()=>{
  const box=document.getElementById('bookroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('books/')?GHV+p:p;
  const WN={l:'珞珞',n:'諾琳',b:'兩人一起'};
  const ST={reading:['📖','在讀'],done:['✅','讀完'],want:['🔖','想讀']},SO=['reading','done','want'];
  const demo=()=>[
    {id:'b1',n:'被討厭的勇氣',au:'岸見一郎、古賀史健',press:'究竟',st:'reading',who:'l',sd:'2026-12-02',one:'每讀一章就想停下來想一下自己。',tags:['心理','勵志']},
    {id:'b2',n:'原子習慣',au:'James Clear',press:'方智',st:'done',who:'l',sd:'2026-11-03',ed:'2026-11-20',rate:4.5,one:'把開台前的準備變成固定流程，真的有用。',quote:'你不會提升到目標的水準，而是會跌落到系統的水準。',note:'最有感的是「兩分鐘法則」：想讀書就先翻開一頁。現在每天開台前都會先花兩分鐘整理場景，越來越順。',tags:['自我成長','習慣']},
    {id:'b3',n:'解憂雜貨店',au:'東野圭吾',press:'皇冠',st:'done',who:'n',ed:'2026-10',rate:5,one:'一個晚上看完，結尾全部串起來的時候起雞皮疙瘩。',quote:'正因為是一張白紙，所以可以畫任何地圖。',tags:['小說','溫暖']},
    {id:'b4',n:'遊戲設計的藝術',au:'Jesse Schell',press:'碁峰',st:'done',who:'b',ed:'2026-09',rate:4,one:'玩糞作的時候終於知道它為什麼糞了。',tags:['遊戲','設計']},
    {id:'b5',n:'三體',au:'劉慈欣',st:'want',who:'n',one:'聊天室推了好多次，排進清單了。',tags:['科幻','小說']},
    {id:'b6',n:'底層邏輯',au:'劉潤',st:'want',who:'l',tags:['商業']},
    {id:'b7',n:'小王子',au:'聖修伯里',st:'done',who:'l',ed:'2026-08',rate:4.5,quote:'真正重要的東西，用眼睛是看不見的。',tags:['經典','溫暖']}];
  const SRC=(typeof BK!=='undefined'&&Array.isArray(BK))?BK:[];
  const ALL=(SRC.length?SRC:(/[?&](mock=true|bdemo=1)\b/.test(location.search)?demo():[])).filter(b=>b&&b.n)
    .map(b=>({...b,st:ST[b.st]?b.st:'done',tags:Array.isArray(b.tags)?b.tags.filter(Boolean):[],img:fx(b.img)}));
  if(!ALL.length){box.innerHTML='<p class="small">藏書閣整理中，書很快就會上架！</p>';return}

  // 每本書的書脊：用書名算固定的顏色、高度和樣式；心得越長書越厚
  const HS=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
  const spineOf=b=>{const h=HS(b.n+(b.au||''));const len=(b.note||'').length+(b.quote||'').length*2+(b.one||'').length;
    return {hue:h%360,sat:28+(h>>3)%30,lit:26+(h>>6)%18,ht:150+(h>>9)%64,wd:Math.min(64,34+Math.round(len/45)+(h>>12)%8),sty:['cloth','leather','paper'][(h>>15)%3]}};
  const dTxt=d=>{const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(d||'');if(!m)return '';return m[1]+' 年'+(m[2]?` ${+m[2]} 月`:'')+(m[3]?` ${+m[3]} 日`:'')};
  const days=(a,b)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(a||'')||!/^\d{4}-\d{2}-\d{2}$/.test(b||''))return 0;const n=Math.round((new Date(b)-new Date(a))/864e5)+1;return n>0?n:0};
  const stars=r=>{if(!(r>0))return '';const f=Math.floor(r),h=r-f>=.5;return `<span class="bk-stars" role="img" aria-label="${r} 顆星">${'★'.repeat(f)}${h?'<i>★</i>':''}${'☆'.repeat(5-f-(h?1:0))}</span>`};
  const blank=b=>{const k=spineOf(b);return `<span class="bk-blank" style="--h:${k.hue};--s:${k.sat}%;--l:${k.lit}%"><b>${E(b.n)}</b>${b.au?`<small>${E(b.au)}</small>`:''}</span>`};

  // ---------- 篩選 ----------
  const F={who:'',tag:''};
  const WHOS=[...new Set(ALL.map(b=>b.who).filter(w=>WN[w]))];
  const TAGS=[...new Set(ALL.flatMap(b=>b.tags))];
  box.innerHTML=`<div class="bk-bar">${WHOS.length>1?`<div class="cdchips" role="group" aria-label="誰讀的"><button type="button" class="chip" data-bc="who" data-v="" aria-pressed="true">全部</button>${WHOS.map(w=>`<button type="button" class="chip" data-bc="who" data-v="${w}" aria-pressed="false">${WN[w]}</button>`).join('')}</div>`:''}
      ${TAGS.length>1?`<div class="cdchips" role="group" aria-label="標籤"><button type="button" class="chip" data-bc="tag" data-v="" aria-pressed="true">全部標籤</button>${TAGS.map(t=>`<button type="button" class="chip" data-bc="tag" data-v="${E(t)}" aria-pressed="false">#${E(t)}</button>`).join('')}</div>`:''}</div>
    <div id="bkbody" class="bk-lib"></div>
    <dialog class="bk-dlg" id="bkdlg" aria-label="翻開的書"><div id="bkview"></div></dialog>`;
  const body=box.querySelector('#bkbody'),dlg=box.querySelector('#bkdlg'),view=box.querySelector('#bkview');
  const ok=b=>(!F.who||!b.who||b.who===F.who||b.who==='b')&&(!F.tag||b.tags.includes(F.tag));
  // 一本書的書脊：直排書名、作者、上下裝飾；在讀的書上面露出書籤緞帶，想讀的書斜靠著
  const spine=(b,i)=>{const k=spineOf(b),fs=Math.max(10,Math.min(15,Math.floor((k.ht-(b.au?70:30))/[...b.n].length)));  // 書名字數多就縮小字，盡量一行排完
    return `<button type="button" class="bk-sp bk-${k.sty} bk-${b.st}" data-b="${E(b.id)}" style="--h:${k.hue};--s:${k.sat}%;--l:${k.lit}%;--ht:${k.ht}px;--wd:${k.wd}px;--fs:${fs}px;--i:${i}"
      aria-label="${E(`${b.n}${b.au?'，'+b.au:''}，${ST[b.st][1]}${b.rate?`，${b.rate} 顆星`:''}`)}" title="${E(b.n+(b.au?'／'+b.au:''))}">
      <span class="bk-sp-t">${E(b.n)}</span>${b.au?`<span class="bk-sp-a">${E(b.au.split(/[、,，]/)[0])}</span>`:''}${b.rate>=4.5?'<span class="bk-sp-s" aria-hidden="true">★</span>':''}</button>`};
  const shelf=st=>{const L=ALL.filter(b=>b.st===st&&ok(b));if(!L.length)return '';
    return `<section class="bk-shelf bk-sh-${st}"><h4><span aria-hidden="true">${ST[st][0]}</span> ${st==='reading'?'正在讀':st==='done'?'讀完的書':'想讀清單'} <small>${L.length} 本</small></h4>
      <div class="bk-row">${L.map(spine).join('')}</div></section>`};
  const render=()=>{const h=SO.map(shelf).join('');body.innerHTML=h||'<p class="small bk-none">沒有符合條件的書。</p>'};
  box.addEventListener('click',e=>{const c=e.target.closest('[data-bc]');if(c){F[c.dataset.bc]=c.dataset.v;box.querySelectorAll(`[data-bc="${c.dataset.bc}"]`).forEach(x=>x.setAttribute('aria-pressed',x===c));render();return}
    const b=e.target.closest('#bkbody [data-b]');if(b)pull(b)});
  render();

  // ---------- 抽出來、翻開 ----------
  const RM=matchMedia('(prefers-reduced-motion:reduce)');
  const pull=el=>{if(RM.matches){open(el.dataset.b);return}el.classList.add('out');setTimeout(()=>{open(el.dataset.b);el.classList.remove('out')},260)};
  const open=id=>{const b=ALL.find(x=>x.id===id);if(!b)return;const n=days(b.sd,b.ed),k=spineOf(b);
    const dl=[['作者',b.au],['出版社',b.press],['誰讀的',WN[b.who]],['開始讀',dTxt(b.sd)],['讀完',b.ed&&dTxt(b.ed)+(n?`（${n} 天）`:'')],['ISBN',b.isbn]].filter(x=>x[1]);
    const cov=b.img?`<img src="${E(IMG(b.img,'f'))}" alt="${E(b.n)} 封面" decoding="async">`:blank(b);
    view.innerHTML=`<div class="bk-open" style="--h:${k.hue};--s:${k.sat}%;--l:${k.lit}%">
      <div class="bk-pg bk-pl"><div class="bk-cov">${b.img?`<a href="${E(IMG(b.img,'f'))}" target="_blank" rel="noopener">${cov}</a>`:cov}</div>
        <p class="bk-st">${ST[b.st][0]} ${ST[b.st][1]}</p><h3>${E(b.n)}</h3>${b.rate?`<p class="bk-rate">${stars(b.rate)} <small>${b.rate} / 5</small></p>`:''}
        <dl>${dl.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl></div>
      <div class="bk-pg bk-pr">${b.one?`<p class="bk-one">${E(b.one)}</p>`:''}${b.quote?`<blockquote class="bk-q">${E(b.quote)}</blockquote>`:''}
        ${b.note?`<p class="bk-note">${E(b.note)}</p>`:(!b.one&&!b.quote?`<p class="bk-note bk-empty">${b.st==='want'?'還沒開始讀，這一頁先空著。':'心得還在醞釀中……'}</p>`:'')}
        ${b.tags.length?`<p class="bk-tg">${b.tags.map(t=>`<span>#${E(t)}</span>`).join('')}</p>`:''}
        <div class="bk-ctl">${b.link&&/^https:\/\//.test(b.link)?`<a class="btn" href="${E(b.link)}" target="_blank" rel="noopener">書籍介紹 ↗</a>`:''}<button class="btn" type="button" data-bx>闔上書</button></div></div>
      <div class="bk-flap" aria-hidden="true">${cov}</div></div>`;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}window.FW?.sfx?.('slide')};
  view.addEventListener('click',e=>{if(e.target.closest('[data-bx]'))dlg.close()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  window.FWbooks={list:()=>ALL.slice(),open};
})();
