/* fw-want：博物館「🛒 館長想入手」（#want，2026-12-23）
   - 資料：資料 repo 的 want 集合 → 匯出成 const WT=[...]，同一份另存 want/wt.json 給博物館遊戲珍品館的許願櫃讀
     id n(名稱) k(類別) why(想要的理由) lv(想要程度 1～3) st(want 想要／save 存錢中／got 已入手，排在最後) link(https) img(want/<id>.jpg，去背的是 .png)
     ask 申請日 gotd 入手日 col 館藏編號（跟 k 同一館）　st=drop 撤回申請：dropx 原因 dropd 日期（重新申請後仍留著，寫在申請單下面）
     入手又連到館藏＝蓋「核准入藏」章，兩邊互相連；入手還沒連＝「整理中」。撤回的收進最下面的抽屜，不算在還想要、已入手
   - 價格、店家本來就不匯出
   - ?mock=true 且沒有資料時用內建示範資料；?wtdemo=1 一律用示範資料（自動測試用，有真的資料之後也測得到） */
(()=>{
  const box=document.getElementById('wantroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${E(u)}"`;
  const KIND={game:['🎮','遊戲'],vinyl:['💿','黑膠'],card:['🃏','卡牌'],toy:['🧸','盒玩模型'],book:['📚','書'],gear:['🎙','裝備'],wear:['👗','穿搭'],other:['🎁','其他']};
  const ST={want:'想要',save:'存錢中',got:'已入手',drop:'撤回申請'};
  const A=n=>{try{const v=Function('return typeof '+n+'!=="undefined"?'+n+':[]')();return Array.isArray(v)?v:[]}catch(e){return []}};
  const DEMOTOY=()=>A('TS')[0]?.id||'';
  // 各館怎麼找、怎麼開。卡牌資料用到才下載，先相信後台填的編號
  const HALL={toy:['#toys','TS',id=>window.FWtoys?.open(id)],gear:['#gear','GR',id=>window.FWgear?.open(id)],book:['#books','BK',id=>window.FWbooks?.open(id)],wear:['#closet','OF',id=>window.FWcloset?.open(id)],
    vinyl:['#vinyl','VN',id=>window.FWvinylAt?.(A('VN').find(v=>v.id===id))],card:['#cards','',id=>window.FWcardsLoad?window.FWcardsLoad().then(()=>window.FWcards?.open(id)):window.FWcards?.open(id)],game:['#games','',id=>window.FWG?.find(id)]};
  const inHall=x=>{const h=x.st==='got'&&x.col&&HALL[x.k];return h&&(!h[1]||A(h[1]).some(o=>String(o.id)===String(x.col)))};
  const fd=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?d.split('-').map(Number).join('/'):'';
  const days=(a,b)=>fd(a)&&fd(b)&&b>=a?Math.round((Date.parse(b)-Date.parse(a))/864e5):-1;
  const demo=()=>[
    {id:'w1',n:'示範：復古掌機',k:'game',why:'小時候只能看同學玩，現在想自己收一台。',lv:3,st:'save',link:'https://example.com/'},
    {id:'w2',n:'示範：限量彩膠',k:'vinyl',why:'封面好看，歌回也用得到。',lv:2,st:'want'},
    {id:'w3',n:'示範：森林小動物隱藏款',k:'toy',lv:1,st:'got',ask:'2026-11-01',gotd:'2026-12-01'},
    {id:'w4',n:'示範：會發光的水族箱',k:'other',lv:2,st:'drop',why:'晚上看起來很療癒。',ask:'2026-10-02',dropd:'2026-10-05',dropx:'冷靜三天後突然不想要了。'},
    {id:'w5',n:'示範：伊布模型',k:'toy',lv:2,st:'got',why:'尾巴太可愛。',ask:'2026-08-01',gotd:'2026-08-11',col:DEMOTOY(),dropd:'2026-07-01',dropx:'家裡真的放不下。'}];
  const SRC=typeof WT!=='undefined'&&Array.isArray(WT)?WT:[];
  const ALL=(/[?&]wtdemo=1\b/.test(location.search)?demo():SRC.length?SRC:/[?&]mock=true\b/.test(location.search)?demo():[]).filter(x=>x&&x.n);
  const L=ALL.filter(x=>x.st!=='drop'),OUT=ALL.filter(x=>x.st==='drop');
  const log=x=>{const n=days(x.ask,x.gotd),T=[fd(x.ask)&&`${fd(x.ask)} 申請`,x.st==='got'&&fd(x.gotd)&&`${fd(x.gotd)} 入手${n>0?`，等了 ${n} 天`:''}`].filter(Boolean);
    return (T.length?`<p class="wt-log">${T.map(t=>`<span>${t}</span>`).join('')}</p>`:'')+(x.st!=='drop'&&(x.dropx||fd(x.dropd))?`<p class="wt-log">${fd(x.dropd)?`<span>${fd(x.dropd)} 曾經撤回</span>`:'<span>曾經撤回</span>'}${x.dropx?`<q>${E(x.dropx)}</q>`:''}</p>`:'')};
  const out=x=>`<li id="want-${E(x.id)}" tabindex="-1">${x.img?`<img ${IMGA(x.img,'120px')} alt="" loading="lazy" decoding="async">`:`<i aria-hidden="true">${(KIND[x.k]||KIND.other)[0]}</i>`}<div><b data-noi18n>${E(x.n)}</b>${fd(x.dropd)?`<small>${fd(x.dropd)} 撤回</small>`:''}${x.why?`<p><span>當初想要：</span>${E(x.why)}</p>`:''}${x.dropx?`<p><span>撤回原因：</span>${E(x.dropx)}</p>`:''}</div></li>`;
  const row=(x,i)=>{const k=KIND[x.k]||KIND.other,st=ST[x.st]?x.st:'want',lv=Math.max(1,Math.min(3,+x.lv||1));
    return `<li class="wt-row ${st}" id="want-${E(x.id)}" tabindex="-1">
      <div class="wt-ph">${x.img?`<img ${IMGA(x.img,'300px')} alt="${E(x.n)}" loading="lazy" decoding="async">`:`<span aria-hidden="true">${k[0]}</span>`}</div>
      <div class="wt-tx"><span class="wt-no" aria-hidden="true">No. ${i+1}</span><b data-noi18n>${E(x.n)}</b><small><span>${k[1]}</span>　<span class="wt-star" role="img" aria-label="想要程度 ${lv}／3">${'★'.repeat(lv)}${'☆'.repeat(3-lv)}</span></small>${x.why?`<p>${E(x.why)}</p>`:''}${log(x)}${inHall(x)?`<button type="button" class="btn" data-wcol="${E(x.id)}">到展館看這件</button>`:st==='got'&&HALL[x.k]?'<p class="wt-log">整理中，還沒正式入館</p>':''}${/^https:\/\//.test(x.link||'')?`<a href="${E(x.link)}" target="_blank" rel="noopener noreferrer">看商品 ↗</a>`:''}</div>
      <span class="wt-st">${inHall(x)?'核准入藏':ST[st]}</span></li>`};
  const left=L.filter(x=>x.st!=='got').length;
  box.innerHTML=`<div class="wt-cq"><div class="wt-desk"><div class="wt-in"><div class="wt-head"><h4>入藏申請單</h4>${L.length?`<p>還想要 ${left} 件・已入手 ${L.length-left} 件</p>`:''}</div>${L.length?`<ol class="wt-list">${L.map(row).join('')}</ol>`:'<p class="wt-none">館長還在想要什麼，過陣子再來看看。</p>'}${OUT.length?`<details class="wt-dr"><summary>撤回申請的抽屜（${OUT.length}）</summary><ul>${OUT.map(out).join('')}</ul></details>`:''}<div class="wt-tools" aria-hidden="true">${[1,2,3,4,5,6,7,8].map(n=>`<i class="d${n}"></i>`).join('')}</div></div></div></div>`;
  // 換頁有轉場動畫，要多久不一定；等目的地那一頁真的出現（最多 5 秒）、館名拿過焦點（fw-a11y）之後再做，慢的手機也不會搶輸
  const go=(h,fn)=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());if(location.hash!==h)location.hash=h;const t=Date.now(),p=document.querySelector(h),w=()=>!p||p.classList.contains('on')||Date.now()-t>5e3?setTimeout(fn,150):setTimeout(w,50);w()};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-wcol]'),x=b&&ALL.find(y=>y.id===b.dataset.wcol);if(x)go(HALL[x.k][0],()=>HALL[x.k][2](x.col))});
  // 各館的詳細頁用：這件當初有申請單，就給一顆按鈕回來看
  window.FWask=(k,id)=>{const x=ALL.find(y=>y.k===k&&String(y.col)===String(id)&&inHall(y));return x?`<button type="button" class="btn" data-wask="${E(x.id)}">看當初的申請單</button>`:''};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-wask]');if(b){e.stopPropagation();go('#want',()=>window.FWwant.open(b.dataset.wask))}},true);
  window.FWwant={list:()=>L,open:id=>{const r=document.getElementById('want-'+id);if(!r)return;const d=r.closest('details');if(d)d.open=true;r.scrollIntoView({block:'center'});r.focus({preventScroll:true})}};
})();
