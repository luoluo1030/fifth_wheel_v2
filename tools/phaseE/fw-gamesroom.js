/* fw-gamesroom（2026-12-25）：遊戲收藏館的展間佈景。樣式在 fw-gamesroom.css，圖在 assets/museum/。
   - 依台北時間換白天／傍晚／夜晚／凌晨（和博物館遊戲同樣的分界：6、16、19、0 點）
   - 架上只放封面和名牌；點一款打開介紹卡，內容就是原本的遊戲卡（FWG.card），標籤、九宮格、評論、進度都在裡面
   - 頁尾「去別間逛逛」：籌備中的展間（選單裡沒有的）不列 */
{const P=document.getElementById('games'),$=s=>P.querySelector(s);
  const time=()=>{const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(new Date());P.dataset.t=h<6?3:h<16?0:h<19?1:2};
  time();setInterval(time,60000);
  // 明體只有這一頁用，打開才下載
  let font=0;const on=()=>{if(font||!P.classList.contains('on'))return;font=1;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&display=swap';document.head.append(l)};
  new MutationObserver(on).observe(P,{attributes:true,attributeFilter:['class']});on();
  const IC=['museum','games','songs','vinyl','cards','closet','gear','books','films','fanart','timeline','toys','want','pets'];
  $('.gr-halls').innerHTML=FWG.HALLS.filter(([h])=>IC.includes(h)&&document.querySelector(`#ddm3 a[href="#${h}"]`)).map(([h,n])=>`<a href="#${h}"${h==='games'?' aria-current="page"':''}><i aria-hidden="true" style="background-position:${-64*IC.indexOf(h)}px 0"></i>${n.replace(/^[^\p{L}\p{N}]+/u,'')}</a>`).join('');
  P.append($('.gr-go'),$('.gr-floor'));   // 上一間／下一間是後來才加的，佈景要排在它後面
  const D=document.createElement('dialog');D.className='gr-d';D.setAttribute('aria-labelledby','grdt');P.append(D);
  const open=id=>{const w=+$('#gwho [aria-pressed=true]').dataset.w,g=[FWG.G,FWG.G2,FWG.GC][w].find(x=>String(x.id)===id);if(!g)return;
    D.innerHTML=FWG.card(g)+'<div class="gr-b"><button type="button" data-x>關閉</button></div>';
    const c=D.querySelector('.g'),b=c.querySelector(':scope>b'),h=document.createElement('h3');h.id='grdt';h.textContent=b.textContent;b.replaceWith(h);
    c.querySelectorAll('.gr-lab,.gr-fl').forEach(x=>x.remove());D.querySelector('.gr-b').append(c.querySelector(':scope>a'));
    D.showModal();D.scrollTop=0};
  P.addEventListener('click',e=>{const c=e.target.closest('#recent .rc,#grid .g');if(c)open(c.dataset.id)});
  D.addEventListener('click',e=>{if(e.target===D||e.target.closest('[data-x]'))return D.close();
    const t=e.target.closest('.tg button');if(!t)return;D.close();   // 標籤：關掉介紹卡，用書架上方的標籤選單篩選；再按一次同一個標籤就取消
    const s=document.getElementById('tag'),v=t.dataset.t;if(![...s.options].some(o=>o.value===v))s.add(new Option(v,v));
    s.value=s.value===v?'':v;s.dispatchEvent(new Event('change'));document.getElementById('count').scrollIntoView({block:'center'})});
}
