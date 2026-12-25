/* fw-gamesroom（2026-12-25）：遊戲收藏館的介紹卡。架上只放封面和名牌；點一款打開介紹卡，內容就是原本的遊戲卡（FWG.card），標籤、九宮格、評論、進度都在裡面 */
{const P=document.getElementById('games'),$=s=>P.querySelector(s);
  const D=document.createElement('dialog');D.className='rm-d';D.setAttribute('aria-labelledby','grdt');P.append(D);
  const open=id=>{const w=+$('#gwho [aria-pressed=true]').dataset.w,g=[FWG.G,FWG.G2,FWG.GC][w].find(x=>String(x.id)===id);if(!g)return;
    D.innerHTML=FWG.card(g)+'<div class="rm-b"><button type="button" data-x>關閉</button></div>';
    const c=D.querySelector('.g'),b=c.querySelector(':scope>b'),h=document.createElement('h3');h.id='grdt';h.textContent=b.textContent;b.replaceWith(h);
    c.querySelectorAll('.rm-lab,.rm-fl').forEach(x=>x.remove());D.querySelector('.rm-b').append(c.querySelector(':scope>a'));
    D.showModal();D.scrollTop=0};
  P.addEventListener('click',e=>{const c=e.target.closest('#recent .rc,#grid .g');if(c)open(c.dataset.id)});
  D.addEventListener('click',e=>{if(e.target===D||e.target.closest('[data-x]'))return D.close();
    const t=e.target.closest('.tg button');if(!t)return;D.close();   // 標籤：關掉介紹卡，用書架上方的標籤選單篩選；再按一次同一個標籤就取消
    const s=document.getElementById('tag'),v=t.dataset.t;if(![...s.options].some(o=>o.value===v))s.add(new Option(v,v));
    s.value=s.value===v?'':v;s.dispatchEvent(new Event('change'));document.getElementById('count').scrollIntoView({block:'center'})});
}
