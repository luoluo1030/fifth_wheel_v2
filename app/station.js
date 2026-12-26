/* fw-station（2026-12-26）：實況中心四個分頁的歐式復古車站。樣式在 fw-station.css，圖在 assets/station/。
   - 窗外照台北時間換（data-t：3 清晨、0 白天、1 傍晚、2 晚上，跟音樂動態一樣）；深色主題加 dk，只把場景調暗
   - 月台立鐘的指針走台北時間
   - 精華不到 3 部時，牆上補空的海報框 */
{const P=[...document.querySelectorAll('.sta')];
  const tick=()=>{const [h,m]=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(new Date()).split(':').map(Number);
    P.forEach(p=>{p.dataset.t=h<6?3:h<16?0:h<19?1:2;p.style.setProperty('--hh',(h%12*30+m/2)+'deg');p.style.setProperty('--mm',m*6+'deg')})};
  const dark=()=>{const s=document.createElement('i');s.style.color='light-dark(#000,#fff)';document.body.append(s);const d=getComputedStyle(s).color.includes('255');s.remove();P.forEach(p=>p.classList.toggle('dk',d))};
  tick();setInterval(tick,20000);dark();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',dark);
  new MutationObserver(dark).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','style','class']});
  const g=document.getElementById('clg'),fill=()=>{const n=g.querySelectorAll('.clc').length;if(n&&n<3&&!g.querySelector('.mt'))g.insertAdjacentHTML('beforeend','<div class="mt"><p>下一張海報<br>還在印</p></div>'.repeat(3-n))};
  new MutationObserver(fill).observe(g,{childList:true});fill()}
