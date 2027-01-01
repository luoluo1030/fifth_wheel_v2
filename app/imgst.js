/* fw-imgst（2026-12-31）：圖片的狀態和載入過場。
   - 大圖超過 0.6 秒還沒來：寫「館員正在搬運展品」，保留位置；有快取的不會閃
   - 圖載不到（webp 和原圖都試過）：換成「暫時維修中」，點圖可以只重試這一張（圖在連結或按鈕裡時照樣打開，不攔）；畫面右下另外有一顆按鈕給鍵盤用，頁面都不會跳
   - 分享連結指到已經撤下的展品：說明已經撤展
   - 卡牌櫃、像素博物館載入超過 0.6 秒才出現過場動畫（豆包玩毛線球），失敗會停下來並給重試 */
{const {E}=FWK,SVG=(t,d)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><rect width="300" height="300" fill="#e9d9b8"/><path d="M0 250h300v50H0z" fill="#b98a55"/>${d}<text x="150" y="222" text-anchor="middle" font-family="sans-serif" font-weight="700" font-size="24" fill="#4a2b26">${t}</text></svg>`);
  const fixd='<path d="M95 185 135 60h30l40 125h-18l-8-26h-58l-8 26zM126 143h48l-7-22h-34z" fill="#805035"/><path d="M60 185h180v10H60z" fill="#4a2b26"/>',bad=new Set(),held=i=>i.closest('a,button,label,summary,[role=button],[tabindex]'),en=()=>FWK.lang()==='en';
  const inPage=i=>i.closest('.page,dialog,#links')&&!i.closest('#hudb,#obs,.fwpl');
  const bar=document.createElement('button');bar.type='button';bar.id='fw-imr';bar.className='btn';bar.hidden=true;document.body.append(bar);
  const tell=()=>{for(const i of[...bad])if(!i.isConnected)bad.delete(i);const n=[...bad].filter(i=>i.offsetParent).length;bar.hidden=!n;bar.textContent=`${n} 張圖載不到，再試一次`};
  const again=i=>{const o=i._fw;if(!o)return;bad.delete(i);i.classList.remove('fw-imx');delete i._fw;i.title=o.title;if(!o.title)i.removeAttribute('title');if(o.set)i.srcset=o.set;const u=o.src;i.src='';i.src=u+(/^(data|blob):/.test(u)?'':(u.includes('?')?'&':'?')+'r='+Date.now());tell()};
  addEventListener('error',e=>{const i=e.target;if(!(i instanceof HTMLImageElement)||!inPage(i)||i._fw||/^data:/.test(i.src)||!i.getAttribute('src'))return;
    // 還有退路的先讓它自己換（fwImgA 的 onerror 會退回原圖）
    if(i.onerror||i.hasAttribute('onerror')&&i.srcset)return;setTimeout(()=>{if(i._fw||i.complete&&i.naturalWidth||!i.isConnected)return;i._fw={src:i.getAttribute('src').replace(/[?&]r=\d+$/,''),set:i.getAttribute('srcset')||'',title:i.title};i.removeAttribute('srcset');i.classList.add('fw-imx');const h=held(i);if(!h)i.title=en()?'Click to load this picture again':'點一下重新載入這張圖';i.src=SVG(en()?h?'Under repair':'Under repair. Tap to retry':h?'暫時維修中':'暫時維修中，點我重試',fixd);bad.add(i);tell()},0)},true);
  document.addEventListener('click',e=>{const i=e.target.closest?.('img.fw-imx')||e.target.querySelector?.(':scope>img.fw-imx,:scope>span>img.fw-imx');if(i&&e.detail&&!held(i)){e.preventDefault();e.stopPropagation();again(i)}},true);
  bar.addEventListener('click',()=>{[...bad].filter(i=>i.offsetParent).forEach(again)});addEventListener('hashchange',()=>setTimeout(tell,300));
  // 彈窗裡的大圖等太久
  new MutationObserver(R=>{for(const r of R)for(const n of r.addedNodes){if(n.nodeType!==1)continue;for(const i of n.matches('dialog img')?[n]:n.closest('dialog')?n.querySelectorAll('img'):[]){if(i.complete)continue;setTimeout(()=>{if(i.complete||!i.isConnected||i._fw||i.clientWidth&&i.clientWidth<120||!i.parentElement||i.parentElement.querySelector('.fw-mv'))return;
      const s=document.createElement('span');s.className='fw-mv';s.setAttribute('role','status');s.textContent='館員正在搬運展品……';i.after(s);const off=()=>s.remove();i.addEventListener('load',off,{once:true});i.addEventListener('error',off,{once:true})},600)}}}).observe(document.body,{childList:true,subtree:true});
  // 撤展：分享連結的編號已經不在館裡
  {const q=FWK.q,K={toy:['FWtoys','toys'],film:['FWfilms','films'],art:['FWart','fanart'],poster:['FWposters','posters'],tl:['FWtl','timeline'],eat:['FWtreasure','treasure'],card:['','cards']};
    const tell2=(hall)=>{const p=document.getElementById(hall)?.querySelector('.wrap .lede');if(p&&!document.querySelector('.fw-gone'))p.insertAdjacentHTML('afterend','<p class="fw-gone" role="status"><i class="fw-dust" aria-hidden="true"></i><span><b>這件展品已經撤展</b>連結沒有錯，只是它現在不在館裡。先看看其他展品吧。</span></p>')};
    for(const[k,[w,h]]of Object.entries(K)){const id=q.get(k);if(!id)continue;setTimeout(()=>{if(k==='card'){if(location.hash==='#cards'||!location.hash)Promise.resolve(window.FWcardsLoad?.()).then(L=>{const all=typeof CD!=='undefined'?CD:[];if(all.length&&!all.some(c=>c.id===id)&&!(typeof fwCardId==='function'&&all.some(c=>c.id===fwCardId(all,id))))tell2(h)});return}
      const L=window[w]?.list?.()||[];if(L.length&&!L.some(x=>String(x.id)===id))tell2(h)},400)}}
  // 載入過場
  const cat=t=>`<div class="fw-wait" role="status"><i aria-hidden="true"></i><p>${t}</p></div>`;
  {const c=document.getElementById('cdroom');let tm;const see=()=>{const p=c.firstElementChild;if(c.children.length===1&&p.matches('p.small')&&/載入中/.test(p.textContent)){clearTimeout(tm);tm=setTimeout(()=>{if(p.isConnected)p.outerHTML=cat('卡牌有點多，館員正在推車過來……')},600)}else if(!c.querySelector('.fw-wait'))clearTimeout(tm)};if(c){new MutationObserver(see).observe(c,{childList:true});
      const f=window.FWcardsLoad;if(f)window.FWcardsLoad=()=>{if(c.querySelector('[data-cdretry]'))c.innerHTML='<p class="small">卡牌收藏櫃載入中……</p>';return f()};see()}}
  {const f=document.getElementById('musif'),w=document.getElementById('musw');if(f&&w){let t1,t2;const go=()=>{if(location.hash!=='#museum'||!w.isConnected||t1)return;t1=setTimeout(()=>{if(w.isConnected)w.innerHTML=cat('博物館大門正在打開……')},600);t2=setTimeout(()=>{if(!w.isConnected)return;w.innerHTML='<span class="fw-wf"><b>博物館開門開得有點久</b><button type="button" class="btn p">重新載入博物館</button><a class="btn" href="museum/" target="_blank" rel="noopener">在新分頁打開</a></span>'},20000)};
      w.addEventListener('click',e=>{if(!e.target.closest('button'))return;clearTimeout(t2);t1=0;w.textContent='博物館載入中……';f.src=f.dataset.src+(f.dataset.src.includes('?')?'&':'?')+'r='+Date.now();go()});addEventListener('hashchange',go);go()}}
  FWK.en({'館員正在搬運展品……':'Bringing out the exhibit……','這件展品已經撤展':'This item is off display','連結沒有錯，只是它現在不在館裡。先看看其他展品吧。':'The link is fine, the item just is not here right now. Have a look at the others.','卡牌有點多，館員正在推車過來……':'So many cards. The cart is on its way……','博物館大門正在打開……':'Opening the museum doors……','博物館開門開得有點久':'The museum is taking a while','重新載入博物館':'Reload the museum','在新分頁打開':'Open in a new tab'},[[/^(\d+) 張圖載不到，再試一次$/,(m,a)=>`${a} picture${a==='1'?'':'s'} failed. Try again`]]);
}
