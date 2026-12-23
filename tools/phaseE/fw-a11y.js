/* fw-a11y：鍵盤與朗讀（2026-12-23）
   - 「跳到主要內容」：只移動焦點和捲動，不改網址的 #（網址的 # 是用來換頁的）
   - 換頁後把焦點移到新頁面的大標，朗讀軟體才會知道換頁了；同一頁裡切換分頁、第一次打開網站時不動焦點
   - 每頁的大標是第一層標題（首頁本來就有 h1） */
(()=>{
  const main=document.getElementById('main');if(!main)return;
  document.querySelector('.fwskip')?.addEventListener('click',e=>{e.preventDefault();(head()||main).focus({preventScroll:true});scrollTo(0,0)});
  const page=()=>document.querySelector('.page.on');
  const shown=e=>e.getClientRects().length>0;
  // 目前頁面的大標：第一個看得到的 h1／h2；沒有的話用整個內容區
  function head(){const p=page();if(!p)return null;const h=[...p.querySelectorAll('h1,h2')].find(shown);if(!h)return null;
    if(p.id!=='home'&&h.tagName==='H2'){p.querySelectorAll('[data-fwh]').forEach(x=>{if(x!==h){x.removeAttribute('data-fwh');x.removeAttribute('role');x.removeAttribute('aria-level')}});h.setAttribute('role','heading');h.setAttribute('aria-level','1')}
    h.dataset.fwh='';if(!h.hasAttribute('tabindex'))h.tabIndex=-1;return h}
  let cur=page()?.id,hash=location.hash;
  // 有些頁面的大標是切過去才畫的（寵物、成員），等畫好再找
  addEventListener('hashchange',()=>{const first=hash;hash=location.hash;setTimeout(()=>{const p=page(),moved=p?.id!==cur||(/^#pet\//.test(hash)&&first!==hash);cur=p?.id;
    const h=head();if(!moved)return;const a=document.activeElement;
    if(a&&a!==document.body&&(p?.contains(a)&&shown(a)||a.closest('dialog[open]')))return;
    // 首頁的區塊連結（例如 #links）移到那一區的標題
    const s=hash&&document.getElementById(hash.slice(1));const t=s&&s!==p&&s.matches('.page-home,.page-crew')?s.querySelector('h2'):null;
    if(t&&shown(t)){t.dataset.fwh='';t.tabIndex=-1;t.focus({preventScroll:true})}else(h||main).focus({preventScroll:true})},60)});
  head();
})();
