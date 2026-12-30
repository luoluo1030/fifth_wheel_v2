/* 首頁「合作與委託」：詢問信產生器、常見問題、開發者投遞、媒體素材包收成可展開的標題（2026-12-16） */
(()=>{const B=document.getElementById('fw5biz');if(!B||B.querySelector('.fwfolds'))return;
  const box=document.createElement('div');box.className='fwfolds';
  const kitH=[...document.querySelectorAll('#biz .bz2 > div > h3')].find(h=>/媒體素材包/.test(h.textContent));
  const L=[[document.getElementById('fw5q'),'📨','合作詢問信產生器','勾選需求，自動寫好一封詢問信'],
    [document.querySelector('#fw5biz .fw5faq'),'❓','合作常見問題','費用、內容、數據、授權、檔期'],
    [document.getElementById('fw5indie'),'🎮','獨立遊戲開發者投遞','把你的遊戲丟給我們'],
    [kitH&&kitH.parentElement,'🗂','媒體素材包','Logo、頭像、品牌色碼']];
  for(const [el,ic,t,sub] of L){if(!el)continue;const col=el.parentElement;
    const d=document.createElement('details');d.className='fwfold';
    const h=el.querySelector('h3');if(h)h.hidden=true;
    const ps=h&&h.nextElementSibling;let s2=sub;if(ps&&ps.matches('p.small')){s2=ps.textContent.trim();ps.hidden=true}
    d.innerHTML=`<summary><b>${ic} ${t}</b><span></span></summary>`;d.querySelector('span').textContent=s2;
    d.appendChild(el);box.appendChild(d);
    if(col&&col!==B&&!col.querySelector('*:not([hidden])')&&!col.id)col.remove()}
  const k=document.getElementById('fw5k');(k?k.after(box):B.prepend(box));
  const open=()=>{const id=location.hash.slice(1);if(!id)return;let e=null;try{e=document.getElementById(decodeURIComponent(id))}catch(x){}
    const d=e&&e.closest('.fwfold');if(d&&!d.open){d.open=true;e.scrollIntoView()}};
  addEventListener('hashchange',open);open();
})();
// 手機上太長的清單先收起一部分（2026-12-30）：n 個以後的加 .fw-mo，按鈕放在 host 後面；只有手機寬度會收（fw-touch.css）
window.FWmore=(host,items,n,txt)=>{if(!host||items.length<=n+1)return;items.forEach((e,i)=>e.classList.toggle('fw-mo',i>=n));host.classList.add('fw-fd');
  const b=document.createElement('button');b.type='button';b.className='btn fw-mob';b.textContent=txt(items.length-n);
  b.onclick=()=>{host.classList.remove('fw-fd');b.remove();const f=items[n];(f.matches('button,a,[tabindex]')?f:f.querySelector('button,a,[tabindex]'))?.focus({preventScroll:true})};host.after(b)};
