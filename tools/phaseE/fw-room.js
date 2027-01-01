/* fw-room（2026-12-25）：博物館展間共用佈景（.rm-room 的每一頁）。樣式在 fw-room.css，圖在 assets/museum/。
   - 一天的四個時段（台北時間，2026-12-27 珞珞定的）只寫在這裡的 FWper()：3 凌晨 03–07、0 早上 07–15、1 傍晚 15–19、2 晚上 19–隔天 03；訪客在「參觀設定」選了白天或夜晚就固定那一種
     音樂動態、月台、起居室、走進房間、紀念品店都用它；博物館遊戲在另一個 repo（museum2.html 的 periodNow），要一起改
   - 頁尾「去別間逛逛」：籌備中的展間（選單裡沒有的）不列 */
window.FWper=(d=new Date())=>{const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(d),l=window.FWP?.p.li;if(l==='day')return 0;if(l==='night')return 2;return h<3||h>=19?2:h<7?3:h<15?0:1};
{const R=[...document.querySelectorAll('.rm-room')];
  const time=()=>{const t=FWper();R.forEach(P=>P.dataset.t=t)};
  time();setInterval(time,60000);document.addEventListener('fw-prefs',time);
  // 明體只有這些頁用，打開才下載
  let font=0;const on=()=>{if(font||!R.some(P=>P.classList.contains('on')))return;font=1;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&display=swap';document.head.append(l)};
  R.forEach(P=>new MutationObserver(on).observe(P,{attributes:true,attributeFilter:['class']}));on();
  const IC=['museum','games','songs','vinyl','cards','closet','gear','books','films','fanart','timeline','toys','want','pets','treasure','posters'];
  const L=FWG.HALLS.filter(([h])=>IC.includes(h)&&document.querySelector(`#ddm3 a[href="#${h}"]`));
  R.forEach(P=>{P.querySelector('.rm-halls').innerHTML=L.map(([h,n])=>`<a href="#${h}"${h===P.id||h==='pets'&&P.id==='petp'?' aria-current="page"':''}><i aria-hidden="true" style="background-position:${-64*IC.indexOf(h)}px 0"></i>${n.replace(/^[^\p{L}\p{N}]+/u,'')}</a>`).join('');
    P.append(P.querySelector('.rm-go'),P.querySelector('.rm-floor'))});   // 上一間／下一間是後來才加的，佈景要排在它後面
}
