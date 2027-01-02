/* fw-a11y：鍵盤與朗讀（2026-12-23）
   - 「跳到主要內容」：只移動焦點和捲動，不改網址的 #（網址的 # 是用來換頁的）
   - 換頁後把焦點移到新頁面的大標，朗讀軟體才會知道換頁了；同一頁裡切換分頁、第一次打開網站時不動焦點
   - 每頁的大標是第一層標題（首頁本來就有 h1）；展館頁的大標是館名（.rm-t），不是上面那行小字「博物館」 */
(()=>{
  const main=document.getElementById('main');if(!main)return;
  document.querySelector('.fwskip')?.addEventListener('click',e=>{e.preventDefault();(head()||main).focus({preventScroll:true});scrollTo(0,0)});
  const page=()=>document.querySelector('.page.on');
  const shown=e=>e.getClientRects().length>0;
  // 目前頁面的大標：第一個看得到的 h1／h2；沒有的話用整個內容區
  function head(){const p=page();if(!p)return null;const L=[...p.querySelectorAll('h1,h2')].filter(shown),T=p.querySelector('h3.rm-t'),h=T&&shown(T)?T:L[0];if(!h)return null;
    if(p.id!=='home'&&h.tagName!=='H1'){p.querySelectorAll('[data-fwh]').forEach(x=>{if(x!==h){x.removeAttribute('data-fwh');x.removeAttribute('role');x.removeAttribute('aria-level')}});h.setAttribute('role','heading');h.setAttribute('aria-level','1')}
    // 好幾頁的大標都是「博物館」「實況中心」，朗讀時加上目前的分頁名稱才分得出來
    const tab=p.querySelector('.ptabs a[aria-current="page"] b,.ptabs a[aria-current="page"]:not(:has(b))')?.textContent.replace(/^[^\p{L}\p{N}]+/u,'').trim();if(tab&&h!==T&&tab!==h.textContent.trim())h.setAttribute('aria-label',h.textContent.trim()+'・'+tab);
    // 館名要等資料載完才畫出來的展館（卡牌收藏櫃），先用網頁標題上的館名，不要只念「博物館」
    else if(h!==T&&/^(博物館|Museum)$/.test(h.textContent.trim()))h.setAttribute('aria-label',document.title.split(/｜| \| /)[0]);
    h.dataset.fwh='';if(!h.hasAttribute('tabindex'))h.tabIndex=-1;return h}
  let cur=page()?.id,hash=location.hash;
  // 換頁有轉場動畫（startViewTransition），新頁面要等動畫準備好才出現，等多久不一定，所以直接看哪一頁變成 .on，不靠計時器
  let wait=0;const turn=()=>{const p=page();if(!p)return;const pet=p.id==='petp'&&hash!==location.hash;if(p.id===cur&&!pet)return;cur=p.id;hash=location.hash;clearTimeout(wait);
    if(head())move(p);else wait=setTimeout(()=>{if(page()===p)move(p)},80)}; // 大標還沒畫出來的頁面，晚一點再找一次
  const mo=new MutationObserver(turn),watch=x=>mo.observe(x,{attributes:true,attributeFilter:['class'],childList:x.id==='petp',subtree:x.id==='petp'});document.querySelectorAll('.page').forEach(watch);window.FWa11y=watch; // 後面才做出來的頁面（fw-kit.js 的 page）自己來登記
  function move(p){const h=head();const a=document.activeElement;
    if(a&&a!==document.body&&(p?.contains(a)&&shown(a)||a.closest('dialog[open]')))return;
    // 首頁的區塊連結（例如 #links）移到那一區的標題
    const s=hash&&document.getElementById(hash.slice(1));const t=s&&s!==p&&s.matches('.page-home,.page-crew')?s.querySelector('h2'):null;
    if(t&&shown(t)){t.dataset.fwh='';t.tabIndex=-1;t.focus({preventScroll:true})}else(h||main).focus({preventScroll:true})}
  head();
})();
