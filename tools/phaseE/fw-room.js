/* fw-room（2026-12-25）：博物館展間共用佈景（.rm-room 的每一頁）。樣式在 fw-room.css，圖在 assets/museum/。
   - 依台北時間換白天／傍晚／夜晚／凌晨（和博物館遊戲同樣的分界：6、16、19、0 點）
   - 頁尾「去別間逛逛」：籌備中的展間（選單裡沒有的）不列 */
{const R=[...document.querySelectorAll('.rm-room')];
  const time=()=>{const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(new Date()),t=h<6?3:h<16?0:h<19?1:2;R.forEach(P=>P.dataset.t=t)};
  time();setInterval(time,60000);
  // 明體只有這些頁用，打開才下載
  let font=0;const on=()=>{if(font||!R.some(P=>P.classList.contains('on')))return;font=1;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&display=swap';document.head.append(l)};
  R.forEach(P=>new MutationObserver(on).observe(P,{attributes:true,attributeFilter:['class']}));on();
  const IC=['museum','games','songs','vinyl','cards','closet','gear','books','films','fanart','timeline','toys','want','pets','treasure'];
  const L=FWG.HALLS.filter(([h])=>IC.includes(h)&&document.querySelector(`#ddm3 a[href="#${h}"]`));
  R.forEach(P=>{P.querySelector('.rm-halls').innerHTML=L.map(([h,n])=>`<a href="#${h}"${h===P.id||h==='pets'&&P.id==='petp'?' aria-current="page"':''}><i aria-hidden="true" style="background-position:${-64*IC.indexOf(h)}px 0"></i>${n.replace(/^[^\p{L}\p{N}]+/u,'')}</a>`).join('');
    P.append(P.querySelector('.rm-go'),P.querySelector('.rm-floor'))});   // 上一間／下一間是後來才加的，佈景要排在它後面
}
