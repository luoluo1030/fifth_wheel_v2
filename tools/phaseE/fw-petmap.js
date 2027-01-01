/* fw-petmap（2026-12-31）：小夥伴起居室的「小夥伴關係圖」。
   左邊是飼主，中間是小夥伴，右邊的箭頭是關係。只畫後台資料寫的單向關係，不反推：
   - 「討厭」欄剛好是另一位的名字 → 最討厭　- 「狀態」欄提到另一位的名字 → 照原句顯示
   點名字進個人頁，點關係看那一句。手機同一張圖，下面還有文字清單。
   寬螢幕（內容寬 880px 以上）改成橫的：小夥伴排成一列、飼主在上、箭頭往下彎；12 位以內才橫排，再多就維持直的 */
{const {E,A}=FWK,P=A(()=>PETS),at=document.getElementById('fssec'),by=[['諾琳',/^諾琳$/],['珞珞',/^珞珞$/],['珞珞和諾琳一起養',/珞珞.*諾琳|諾琳.*珞珞/]];
  const G=by.map(([n,r])=>[n,P.filter(p=>r.test(String(p.owner||'').trim()))]).filter(g=>g[1].length),L=G.flatMap(g=>g[1]),ix=id=>L.findIndex(p=>p.id===id);
  const R=[];for(const a of L)for(const b of L)if(a!==b){if(String(a.hate||'').trim()===b.name)R.push({a,b,k:'最討厭',t:`${a.name}最討厭${b.name}`});else if(b.name&&String(a.st||'').includes(b.name))R.push({a,b,k:a.st,t:`${a.name}現在的狀態：${a.st}`,s:1})}
  if(at&&R.length){const H=62,sec=document.createElement('section');sec.className='pm-box';sec.setAttribute('aria-label','小夥伴關係圖');at.after(sec);
    // 線從 a 的右邊彎到 b 的右邊，每條線往外多彎一點才不會疊在一起
    const arc=(r,i)=>{const y1=ix(r.a.id)*H+H/2+(i%2?6:-6),y2=ix(r.b.id)*H+H/2+(i%2?6:-6),x=40+i*30;return`<path d="M0 ${y1}C${x} ${y1} ${x} ${y2} 8 ${y2}" class="${r.s?'s':''}" data-pr="${i}" marker-end="url(#pmar)"/>`};
    // 橫排的線要照實際寬度畫，不然拉寬後線和箭頭會變形；隔越遠彎越深
    const arcH=w=>{const c=w/L.length;return R.map((r,i)=>{const a=ix(r.a.id),b=ix(r.b.id),s=Math.sign(b-a),x1=(a+.5)*c+s*5,x2=(b+.5)*c-s*13,d=46+Math.abs(b-a)*26+i%2*8;return`<path d="M${x1} 2C${x1} ${d} ${x2} ${d} ${x2} 10" class="${r.s?'s':''}" data-pr="${i}" marker-end="url(#pmah)"/>`}).join('')};
    const HH=Math.ceil(.75*(54+26*Math.max(...R.map(r=>Math.abs(ix(r.a.id)-ix(r.b.id))))))+8,mk=id=>`<defs><marker id="${id}" markerWidth="9" markerHeight="9" refX="1" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M9 0L0 4.5 9 9z" transform="rotate(180 4.5 4.5)"/></marker></defs>`;
    sec.innerHTML=`<div class="pm-in${L.length<=12?' pm-w':''}"><h3 class="rm-s">小夥伴關係圖</h3><p class="pm-lg">箭頭指向誰，就是在說誰。只照大家的檔案畫，被討厭的那位不一定也討厭回去。</p>
      <div class="pm-g" style="--h:${H}px;--n:${L.length}"><div class="pm-o">${G.map(([n,g])=>`<div style="--c:${g.length}"><span>${n}</span></div>`).join('')}</div>
      <div class="pm-p">${L.map(p=>`<a href="#pet/${encodeURIComponent(p.id)}">${p.cover?`<img ${FWK.imgA(p.cover,'90px')} alt="" loading="lazy" decoding="async">`:'<i aria-hidden="true"></i>'}<b data-noi18n>${E(p.name)}</b></a>`).join('')}</div>
      <svg class="pm-a" viewBox="0 0 150 ${L.length*H}" preserveAspectRatio="none" style="height:${L.length*H}px" aria-hidden="true">${mk('pmar')}${R.map(arc).join('')}</svg>
      <svg class="pm-a pm-h" style="height:${HH}px" aria-hidden="true">${mk('pmah')}<g></g></svg></div>
      <ul class="pm-r">${R.map((r,i)=>`<li><button type="button" data-pr="${i}" aria-expanded="false"><b data-noi18n>${E(r.a.name)}</b><span${r.s?' data-noi18n':''}>${E(r.k)}</span><i aria-hidden="true">→</i><b data-noi18n>${E(r.b.name)}</b></button><p hidden></p></li>`).join('')}</ul></div>`;
    const sh=sec.querySelector('.pm-h');new ResizeObserver(()=>{const w=sh.clientWidth;if(!w)return;sh.lastElementChild.innerHTML=arcH(w);const o=sec.querySelector('.pm-r [aria-expanded=true]');if(o)hi(o.dataset.pr,true)}).observe(sh);
    const hi=(i,v)=>sec.querySelectorAll(`path[data-pr="${i}"]`).forEach(p=>p.classList.toggle('on',v));
    const open=i=>{const b=sec.querySelector(`button[data-pr="${i}"]`),p=b.nextElementSibling,o=p.hidden;sec.querySelectorAll('.pm-r p').forEach(x=>{x.hidden=true;x.previousElementSibling.setAttribute('aria-expanded',false)});R.forEach((r,j)=>hi(j,false));
      if(o){const r=R[i];p.innerHTML=`${E(r.t)}。<a href="#pet/${encodeURIComponent(r.a.id)}">看${E(r.a.name)}的檔案</a>`;p.hidden=false;b.setAttribute('aria-expanded',true);hi(i,true)}};
    sec.addEventListener('click',e=>{const x=e.target.closest('[data-pr]');if(x)open(+x.dataset.pr)});
    for(const[t,v]of[['pointerover',1],['pointerout',0]])sec.addEventListener(t,e=>{const x=e.target.closest('[data-pr]');if(x&&sec.querySelector(`button[data-pr="${x.dataset.pr}"]`).getAttribute('aria-expanded')!=='true')hi(x.dataset.pr,!!v)})}
  FWK.en({'小夥伴關係圖':'Who dislikes whom','箭頭指向誰，就是在說誰。只照大家的檔案畫，被討厭的那位不一定也討厭回去。':'Each arrow points at the one being talked about. Drawn from their profiles only, so it is not always mutual.','珞珞和諾琳一起養':'Both','最討厭':'dislikes most'});
}
