/* fw-first（2026-12-31，外部精修 R01-02）：首頁第一屏的「先看 30 秒」。
   - 沒開台時，主視覺的文字下面放代表作（後台精華勾「首頁」的第一支）和博物館入口，主按鈕是「先看 30 秒」，直接播放
   - 有人開台就收起來，主按鈕回到「看直播」；開台狀態查不到時當作沒開台
   - 後台還沒有代表作時，主視覺維持原來的樣子。播放沿用 main.js 的 data-cl 視窗 */
{const src=document.querySelector('#introg [data-cl]'),hero=document.getElementById('home');
  if(src&&hero){const n=src.dataset.cl,art=src.closest('article'),t=art.querySelector('.cb b')?.textContent||'',th=src.querySelector('img')?.src||'',E=FWK.E;
    for(const sl of hero.querySelectorAll('.slide')){const c=sl.querySelector('.ctas');
      c.insertAdjacentHTML('afterbegin',`<button type="button" class="btn p hv-p" data-cl="${n}">先看 30 秒</button>`);
      c.insertAdjacentHTML('afterend',`<div class="hv"><button type="button" class="hv-v" data-cl="${n}" aria-label="播放：${E(t)}"><i>${th?`<img src="${E(th)}" alt="" onerror="this.remove()">`:''}</i><b>30 秒認識伍輪</b><small data-noi18n>${E(t)}</small></button><a class="hv-m" href="#museum"><i aria-hidden="true"></i><b>逛博物館</b><small>兩層樓的像素小遊戲</small></a></div>`)}
    const set=st=>hero.classList.toggle('hv-on',!Object.values(st||{}).some(Boolean));
    document.addEventListener('twitch',e=>set(e.detail?.st));set(window.__tw?.st);
    FWK.en({'先看 30 秒':'Watch 30 seconds','30 秒認識伍輪':'Meet us in 30 seconds','逛博物館':'Visit the museum','兩層樓的像素小遊戲':'A two-floor pixel game'})}}
