/* fw-aboutroom（2026-12-26）：關於與專案的洋館。樣式在 fw-aboutroom.css。
   - 介紹、暱稱、連結都還在原本的 .pc 卡片裡（後台「館員證」、成員頁、Media Kit 也讀那幾張），這裡只負責畫房間、切換名冊要顯示哪一張
   - 依台北時間換白天／傍晚／夜晚／凌晨（6、16、19、0 點，和博物館一樣）
   - 房間裡的東西：[圖, 中心 x%, 離地 %, 寬 %]，由後往前排；要換或加東西改 R 就好 */
{const P=document.getElementById('crew'),bk=document.getElementById('abbook'),mid=document.getElementById('abrooms');
  const R=[
    {k:'l',ch:'luoluo1030',f:'三樓左',l:86,t:21,fu:[['museum/bk_stack',74,53,11],['museum/ks_cup',85,53,12],['museum/tv',24,32,27],['museum/carddesk',27,6,45],['museum/ks_barrel',56,6,18],['museum/ks_chest',80,5,30]]},
    {k:'n',ch:'noreen_cani',f:'三樓右',l:516,t:21,fu:[['museum/fa_window',81,53,34,'win'],['museum/mic',13,6,9],['museum/musicstand',29,6,17],['museum/piano',57,7,36],['museum/bk_stand',85,5,16],['museum/dk_books',85,33,12]]},
    {k:'p',ch:'plumulq',f:'二樓左',l:86,t:321,fu:[['about/drum',30,6,32],['museum/ks_stool',55,5,14],['museum/bk_table',81,5,21]]},
    {k:'k',ch:'kitoseshiria',f:'二樓右',l:516,t:321,fu:[['museum/fa_easel',20,4,25],['museum/fa_canvas',20,41,19],['museum/fa_chest',54,7,31],['museum/fa_palette',70,5,14],['museum/topiary',89,5,17]]}];
  // 切到英文時文字節點會被換掉，__zh 是原本的中文；讀原文，翻譯交給 fw-i18n
  const zh=e=>e?.firstChild?.__zh||e?.textContent||'';
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const card=r=>P.querySelector(`.pc[data-ch="${r.ch}"]`);
  for(const r of R){const c=card(r);r.n=zh(c.querySelector('h3')).split(/[．・·]/)[0].trim();r.r=zh(c.querySelector('.pcr')).trim()}
  mid.innerHTML=R.map(r=>`<button type="button" class="ab-r" data-k="${r.k}" aria-pressed="false" aria-controls="abbook" style="--l:${r.l};--t:${r.t}"><span class="in"><span class="bk" style="background-image:url(assets/about/back_${r.k}.webp)"></span>${r.fu.map(([s,x,b,w,cl])=>`<img src="assets/${s}.webp" alt="" loading="lazy"${cl?` class="${cl}"`:''} style="--x:${x};--b:${b};--w:${w}">`).join('')}</span><span class="ab-tag"><b>${esc(r.n)}</b><small>${esc(r.r)}</small></span><span class="ab-live" hidden>🔴 直播中</span></button>`).join('');
  const ot=bk.querySelector('.ab-ot div');ot.innerHTML=R.map(r=>`<button type="button" data-k="${r.k}"><img src="${card(r).querySelector('.pcav').src}" alt=""><span>${esc(r.n)}</span></button>`).join('');
  const fl=bk.querySelector('.ab-bh span');bk.classList.add('ab-js');
  const pick=k=>{for(const r of R){const on=r.k===k;card(r).classList.toggle('ab-cur',on);mid.querySelector(`[data-k="${r.k}"]`).setAttribute('aria-pressed',on);ot.querySelector(`[data-k="${r.k}"]`).hidden=on;if(on)fl.textContent=r.f}};
  // 手機版名冊在洋館下面，點了要帶過去；電腦版名冊就在旁邊，不用捲
  const show=()=>{if(matchMedia('(max-width:1080px)').matches)bk.scrollIntoView()};
  P.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const o=ot.contains(b);pick(b.dataset.k);if(o)fl.parentElement.focus({preventScroll:true});show()});
  pick('l');
  // 從別頁連過來：#buddies 翻到夥伴；看完成員頁回來，停在剛剛那個人
  const route=()=>{const h=location.hash;if(h==='#m/l'||h==='#m/n')pick(h[3]);else if(h==='#buddies'){if(!bk.querySelector('.pals .ab-cur'))pick('p');matchMedia('(max-width:1080px)').matches?bk.scrollIntoView():scrollTo(0,0)}};
  addEventListener('hashchange',route);route();
  const live=st=>R.forEach(r=>{mid.querySelector(`[data-k="${r.k}"] .ab-live`).hidden=!st?.[r.ch]});
  document.addEventListener('twitch',e=>live(e.detail.st));if(window.__tw)live(window.__tw.st);
  const time=()=>{const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(new Date());P.dataset.t=h<6?3:h<16?0:h<19?1:2};
  time();setInterval(time,60000);
  // 明體只有這頁和博物館用，打開才下載
  let font=0;const on=()=>{if(font||!P.classList.contains('on'))return;font=1;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&display=swap';document.head.append(l)};
  new MutationObserver(on).observe(P,{attributes:true,attributeFilter:['class']});on();
}
