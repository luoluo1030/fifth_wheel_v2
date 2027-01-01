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
/* 分頁和「誰的遊戲庫」按鈕（2027-01-02）：照卡牌收藏櫃的做法，黃銅名牌＋像素圖示＋名稱＋數量；館名移到分頁上面、前面放圖示。
   遊戲收藏館、糞作鑑定所、糞作輪盤、棄坑墓園四頁共用。數量跟著目前選的遊戲庫換，和書架右上角的數字一致。圖示是 gm_icons.webp 的第幾格 */
{const T={'#games':0,'#games-done':1,'#kuso':2,'#games-roll':3,'#games-tomb':4},H={games:8,kuso:9,'games-roll':10,'games-tomb':4},W={0:5,1:6,2:7,l:5,n:6,b:7,a:0};
  const ic=n=>`<i class="gm-i" aria-hidden="true" style="--i:${n}"></i>`,bare=t=>t.replace(/^[^\p{L}\p{N}]+/u,'').trim(),$=s=>document.querySelector(s);
  const put=(b,n)=>{b.innerHTML=`${ic(n)}<span><b>${bare(b.textContent)}</b><small></small></span>`};
  for(const h in H){const P=document.getElementById(h);if(!P)continue;const t=P.querySelector('.rm-t'),n=P.querySelector('.ptabs');
    n.before(t);t.insertAdjacentHTML('afterbegin',ic(H[h]));n.classList.add('gm-tabs');const A=n.querySelectorAll('a');n.style.setProperty('--n',A.length);n.classList.toggle('odd',A.length%2>0);A.forEach(a=>put(a,T[a.getAttribute('href')]))}
  const who=[...document.querySelectorAll('#gwho [data-w],[data-rwho] [data-k]')];who.forEach(b=>{b.parentElement.classList.add('gm-who');put(b,W[b.dataset.w??b.dataset.k])});
  document.querySelectorAll('#chips .chip').forEach(c=>{c.textContent=c.textContent.replace(/^[^\p{L}\p{N}]+|\s+[^\p{L}\p{N}\s]+$/gu,'')});   // 篩選按鈕和卡牌頁一樣只留字
  const N=n=>n.toLocaleString('en-US'),B=FWG.GC.filter(g=>g.own==='b').length,C={0:FWG.G.length,1:FWG.G2.length,2:B,l:FWG.G.length,n:FWG.G2.length,b:B,a:FWG.GC.length};
  who.forEach(b=>b.querySelector('small').textContent=N(C[b.dataset.w??b.dataset.k])+' 款');
  const cnt=()=>{document.querySelectorAll('#gco .chip').forEach(c=>{const t=bare(c.textContent);if(t!==c.textContent)c.textContent=t});
    const w=+$('#gwho [aria-pressed=true]').dataset.w,m=$('#gco [aria-pressed=true]')?.dataset.cm||'b',D=w<2?[FWG.G,FWG.G2][w]:FWG.GC.filter(g=>g.own===m);
    const V={'#games':N(D.length)+' 款','#games-done':N(D.filter(FWG.isDone).length)+' 款','#kuso':N(FWkuso.rows.length)+' 份鑑定','#games-roll':N(FWG.GC.filter(g=>!g.h).length)+' 款積灰','#games-tomb':N(window.FWtomb?.list().length||0)+' 款'};
    document.querySelectorAll('.gm-tabs a').forEach(a=>{const s=a.querySelector('small'),v=V[a.getAttribute('href')];if(s.dataset.v!==v)s.textContent=s.dataset.v=v})};
  cnt();const mo=new MutationObserver(cnt);['#gwho','#gco'].forEach(s=>mo.observe($(s),{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']}))}
