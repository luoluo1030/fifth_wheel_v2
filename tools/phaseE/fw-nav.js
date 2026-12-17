/* 導覽列語言下拉：按鈕顯示目前的語言（中文版「中 ▾」、英文版「EN ▾」）（2026-12-17 改；原本顯示可切換的語言），選單切換中文／English（2026-12-16） */
(()=>{document.querySelectorAll('.fw-langdd').forEach(d=>{const b=d.querySelector(':scope>button');
  const cur=()=>/^en/.test(document.documentElement.lang)?'en':'zh';
  const draw=()=>{const c=cur();b.textContent=(c==='en'?'EN':'中')+' ▾';d.querySelectorAll('[data-setlang]').forEach(x=>x.setAttribute('aria-current',String(x.dataset.setlang===c)))};
  d.querySelector('.sub').addEventListener('click',e=>{const x=e.target.closest('[data-setlang]');if(x&&window.FW&&FW.i18n)FW.i18n.set(x.dataset.setlang);setTimeout(draw,0)});
  new MutationObserver(draw).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});draw()});
})();
