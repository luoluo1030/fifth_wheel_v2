/* fw-lobby（2026-12-25）：博物館大廳（#museum）。樣式在 fw-lobby.css，圖是 assets/museum/lb_*。
   - 像素遊戲裝在模型展示箱裡：框和底座畫在遊戲頁面裡（同一個網域，樣式從這裡放進去），畫面大小和操作都不變（框比原本寬，所以手機版方形畫面的門檻跟著加寬）；
     箱子外層不能加 filter／z-index，不然 iPhone 的假全螢幕會被導覽列蓋住
   - 兩層樓的拱門走廊：上面 9 扇、下面 6 扇中間是服務台；選單裡沒有的展間（還沒有展品）門關著、掛「籌備中」，點了還是能進去看 */
{const P=document.getElementById('museum'),f=document.getElementById('musif');
  const css=n=>`body.emb:not(.full) .wrap{--n:${n}px;--k:calc(var(--n)/31);display:grid;grid-template-columns:minmax(0,1fr);padding:0;isolation:isolate}
body.emb:not(.full) .stage{grid-area:1/1;align-self:start;width:calc(100% - 2*var(--n));margin:var(--n);border:0;border-radius:0;box-shadow:none}
body.emb:not(.full) .wrap::before{content:"";grid-area:1/1;z-index:2;pointer-events:none;border:calc(var(--k)*45) solid transparent;border-image:url(../assets/museum/lb_case.webp) 45;filter:var(--sp)}
body.emb:not(.full) .wrap::after{content:"";grid-area:2/1/4/2;z-index:-1;border:calc(var(--k)*32) solid transparent;border-image:url(../assets/museum/lb_panel.webp) 32 fill/calc(var(--k)*32) stretch round;filter:var(--sp)}
body.emb:not(.full) .pad{grid-area:2/1;margin:calc(var(--n) + 14px) calc(var(--n) + 12px) 0}
body.emb:not(.full) .meta{grid-area:3/1;margin:calc(var(--n) + 12px) calc(var(--n) + 16px) calc(var(--n) + 14px);color:#f8e3bd;font-size:14px}
body.emb:not(.full) .pad+.meta{margin-top:calc(var(--n) + 12px)}
body.emb .meta kbd{color:#3f231b;border-color:#d9a441;background:#fff3dc}body.emb #prog{color:#ffd677;font-weight:700}
@media(max-width:808px){body.emb:not(.full) .stage{aspect-ratio:1/1}}
@media(pointer:coarse),(max-width:760px){body.emb:not(.full) .pad+.meta{margin-top:16px}}`;
  const dress=()=>{let d;try{d=f.contentDocument}catch(e){}if(!d?.body?.classList.contains('emb'))return;
    let s=d.getElementById('fw-case');if(!s){s=d.createElement('style');s.id='fw-case';d.head.append(s)}
    const c=css(innerWidth>760?24:12);if(s.textContent!==c)s.textContent=c;
    d.documentElement.style.setProperty('--sp',getComputedStyle(P).getPropertyValue('--sp'))};
  addEventListener('message',e=>{if(e.source===f.contentWindow&&e.data?.fw==='museum-h')dress()});
  f.addEventListener('load',dress);addEventListener('resize',dress);new MutationObserver(dress).observe(P,{attributes:true,attributeFilter:['data-t']});

  const IC=['museum','games','songs','vinyl','cards','closet','gear','books','films','fanart','timeline','toys','want','pets','treasure','posters'];   // icons16b.webp 的順序，和 fw-room.js 一樣
  const L=FWG.HALLS.filter(([h])=>h!=='museum'&&IC.includes(h)),nav=P.querySelector('.rm-halls');nav.className='lb-halls';
  const D=L.map(([h,n],i)=>{const on=!!document.querySelector(`#ddm3 a[href="#${h}"]`);
    return `<a href="#${h}" class="${i<9?'u':''}${on?'':' shut'}"><b>${n.replace(/^[^\p{L}\p{N}]+/u,'')}</b><span class="lb-door">${on?`<i aria-hidden="true" style="background-position:${100*IC.indexOf(h)/(IC.length-1)}% 0"></i>`:'<small>籌備中</small>'}</span></a>`});
  // 入口兩個按鈕：叫遊戲開始「第一次來」路線（遊戲還在載入就等它，最多 20 秒）；直接挑展間＝捲到下面的走廊
  const calm=matchMedia('(prefers-reduced-motion: reduce)'),to=(e,b)=>e.scrollIntoView({block:b,behavior:calm.matches?'auto':'smooth'});let wt;
  P.querySelector('.lb-way').addEventListener('click',e=>{const k=e.target.closest('[data-lb]')?.dataset.lb;if(k==='halls')return to(P.querySelector('.lb-arc'),'start');if(k!=='tour')return;
    to(P.querySelector('.lb-case'),'start');clearInterval(wt);let n=0;
    const go=()=>{let g;try{g=f.contentWindow.__fw}catch(x){}if(g?.tour){g.tour(0);f.focus({preventScroll:true});
      setTimeout(()=>{const b=f.contentDocument.getElementById('guide-route').getBoundingClientRect().bottom+f.getBoundingClientRect().top+16-innerHeight;if(b>0)scrollBy({top:b,behavior:calm.matches?'auto':'smooth'})},900)}   // 矮螢幕：再往下捲一點，看得到「前往下一站」
      return !!g?.tour};
    if(!go())wt=setInterval(()=>{if(go()||++n>40)clearInterval(wt)},500)});
  D.splice(12,0,'<div class="lb-desk"><p><b>服務台</b><span>點一扇門就能走進去</span></p></div>');nav.innerHTML=D.join('');
}
