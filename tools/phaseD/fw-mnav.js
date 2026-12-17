/* fw-mnav：後台手機版選單（寬度 760 以下），跟前台一樣收進 ☰。
   頂端只留 logo + ☰；展開後一列一個分類，點分類在下面展開子頁，點子頁就切過去並收起。
   最底下一列放「前台／頭像名字／登出」。電腦版不受影響。 */
(()=>{
  const css=`.fw-mb{display:none}
@media(max-width:760px){
.hw{gap:0 8px;padding:8px 14px}
.hw h1{flex:1;font-size:18px;margin:0}
.fw-mb{display:inline-flex;align-items:center;justify-content:center;width:44px;height:40px;border:2px solid var(--banI);border-radius:10px;background:transparent;color:var(--banI);font:700 20px/1 sans-serif;cursor:pointer}
header.mopen .fw-mb{background:var(--banI);color:var(--ban)}
header:not(.mopen) nav,header:not(.mopen) .front,header:not(.mopen) .me,header:not(.mopen) .gh-out{display:none!important}
header.mopen nav{flex-basis:100%;flex-direction:column;gap:0;margin:8px 0 0;border-top:2px solid var(--banI)}
header.mopen nav .grp{border-bottom:1px solid color-mix(in srgb,var(--banI) 25%,transparent)}
header.mopen nav .gt{width:100%;display:flex;justify-content:space-between;align-items:center;text-align:left;font-size:16px;padding:12px 6px;min-height:48px;border-radius:0}
header.mopen nav .grp.cur>.gt{background:transparent;color:var(--banI);text-decoration:underline;text-underline-offset:4px}
header.mopen nav .grp.open>.gt{background:var(--banI);color:var(--ban)}
header.mopen nav .gt i{display:inline-block;transition:transform .15s}header.mopen nav .grp.open>.gt i{transform:rotate(180deg)}
header.mopen nav .menu{position:static;min-width:0;margin:6px 0 10px;box-shadow:none}
header.mopen nav .menu button{min-height:44px}
header.mopen .front{margin:12px 0 4px}
header.mopen .me{flex:1;min-width:0;margin:12px 0 4px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
header.mopen .gh-out{margin:12px 0 4px}
}`;
  document.head.append(Object.assign(document.createElement('style'),{id:'fw-mnav-css',textContent:css}));
  const hd=document.querySelector('header'),h1=hd&&hd.querySelector('.hw h1'),nav=hd&&hd.querySelector('nav');
  if(!h1||!nav)return;
  const b=Object.assign(document.createElement('button'),{type:'button',className:'fw-mb',textContent:'☰'});
  b.setAttribute('aria-label','選單');b.setAttribute('aria-expanded','false');
  const set=o=>{hd.classList.toggle('mopen',o);b.setAttribute('aria-expanded',o);b.textContent=o?'✕':'☰';
    if(o){const c=nav.querySelector('.grp.cur');if(c&&!c.classList.contains('open'))c.querySelector('.gt').click()}};
  b.onclick=e=>{e.stopPropagation();set(!hd.classList.contains('mopen'))};
  h1.after(b);
  nav.addEventListener('click',e=>{if(e.target.closest('button[data-p]')&&hd.classList.contains('mopen')){set(false);scrollTo(0,0)}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&hd.classList.contains('mopen'))set(false)});
  matchMedia('(min-width:761px)').addEventListener('change',m=>{if(m.matches)set(false)});
})();
