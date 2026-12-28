/* fw-want：博物館「🛒 館長想入手」（#want，2026-12-23）
   - 資料：資料 repo 的 want 集合 → 匯出成 const WT=[...]，同一份另存 want/wt.json 給博物館遊戲珍品館的許願櫃讀
     id n(名稱) k(類別) why(想要的理由) lv(想要程度 1～3) st(want 想要／save 存錢中／got 已入手，排在最後) link(https) img(want/<id>.jpg，去背的是 .png)
   - 價格、店家本來就不匯出
   - ?mock=true 且沒有資料時用內建示範資料；?wtdemo=1 一律用示範資料（自動測試用，有真的資料之後也測得到） */
(()=>{
  const box=document.getElementById('wantroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${E(u)}"`;
  const KIND={game:['🎮','遊戲'],vinyl:['💿','黑膠'],card:['🃏','卡牌'],toy:['🧸','盒玩模型'],book:['📚','書'],gear:['🎙','裝備'],wear:['👗','穿搭'],other:['🎁','其他']};
  const ST={want:'想要',save:'存錢中',got:'已入手'};
  const demo=()=>[
    {id:'w1',n:'示範：復古掌機',k:'game',why:'小時候只能看同學玩，現在想自己收一台。',lv:3,st:'save',link:'https://example.com/'},
    {id:'w2',n:'示範：限量彩膠',k:'vinyl',why:'封面好看，歌回也用得到。',lv:2,st:'want'},
    {id:'w3',n:'示範：森林小動物隱藏款',k:'toy',lv:1,st:'got'}];
  const SRC=typeof WT!=='undefined'&&Array.isArray(WT)?WT:[];
  const L=(/[?&]wtdemo=1\b/.test(location.search)?demo():SRC.length?SRC:/[?&]mock=true\b/.test(location.search)?demo():[]).filter(x=>x&&x.n);
  const row=(x,i)=>{const k=KIND[x.k]||KIND.other,st=ST[x.st]?x.st:'want',lv=Math.max(1,Math.min(3,+x.lv||1));
    return `<li class="wt-row ${st}" id="want-${E(x.id)}" tabindex="-1">
      <div class="wt-ph">${x.img?`<img ${IMGA(x.img,'300px')} alt="${E(x.n)}" loading="lazy" decoding="async">`:`<span aria-hidden="true">${k[0]}</span>`}</div>
      <div class="wt-tx"><span class="wt-no" aria-hidden="true">No. ${i+1}</span><b data-noi18n>${E(x.n)}</b><small><span>${k[1]}</span>　<span class="wt-star" role="img" aria-label="想要程度 ${lv}／3">${'★'.repeat(lv)}${'☆'.repeat(3-lv)}</span></small>${x.why?`<p>${E(x.why)}</p>`:''}${/^https:\/\//.test(x.link||'')?`<a href="${E(x.link)}" target="_blank" rel="noopener noreferrer">看商品 ↗</a>`:''}</div>
      <span class="wt-st">${ST[st]}</span></li>`};
  const left=L.filter(x=>x.st!=='got').length;
  box.innerHTML=`<div class="wt-cq"><div class="wt-desk"><div class="wt-in"><div class="wt-head"><h4>入藏申請單</h4>${L.length?`<p>還想要 ${left} 件・已入手 ${L.length-left} 件</p>`:''}</div>${L.length?`<ol class="wt-list">${L.map(row).join('')}</ol>`:'<p class="wt-none">館長還在想要什麼，過陣子再來看看。</p>'}<div class="wt-tools" aria-hidden="true">${[1,2,3,4,5,6,7,8].map(n=>`<i class="d${n}"></i>`).join('')}</div></div></div></div>`;
  window.FWwant={list:()=>L,open:id=>{const r=document.getElementById('want-'+id);if(!r)return;r.scrollIntoView({block:'center'});r.focus({preventScroll:true})}};
})();
