/* fw-station（2026-12-26）：實況中心四個分頁的月台。樣式在 fw-station.css，圖在 assets/station/。
   - 窗外照台北時間換（data-t：3 清晨、0 白天、1 傍晚、2 晚上，跟音樂動態一樣）；深色主題加 dk，只把場景調暗；時鐘走台北時間
   - 內容要滿版時（窄螢幕、多視角、兩台以上同時開台、開聊天室、精華 3 部以上）加 .wide，內容下面會多留一段月台
   - 三節電車偶爾通過：打開頁面幾秒後第一班，之後約 45～90 秒一班，深綠和藍色隨機；分頁沒開、切到別的視窗、系統設定減少動態時不開。圖到第一班才下載 */
{const P=[...document.querySelectorAll('.sta')],$=s=>document.querySelector(s);
  const tick=()=>{const [h,m]=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(new Date()).split(':').map(Number);
    P.forEach(p=>{p.dataset.t=h<6?3:h<16?0:h<19?1:2;p.style.setProperty('--hh',(h%12*30+m/2)+'deg');p.style.setProperty('--mm',m*6+'deg')})};
  const dark=()=>{const s=document.createElement('i');s.style.color='light-dark(#000,#fff)';document.body.append(s);const d=getComputedStyle(s).color.includes('255');s.remove();P.forEach(p=>p.classList.toggle('dk',d))};
  tick();setInterval(tick,20000);dark();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',dark);
  new MutationObserver(dark).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','style','class']});
  const nar=matchMedia('(max-width:1080px)'),lv=$('#lvg'),cl=$('#clg');
  const wide=()=>{const n=cl.querySelectorAll('.clc').length;if(n===1&&!cl.querySelector('.mt'))cl.insertAdjacentHTML('beforeend','<div class="mt"><p>下一張海報<br>還在印</p></div>');
    P.forEach(p=>p.querySelector('.sta-hall').classList.toggle('wide',nar.matches||p.id==='multi'||p.id==='live'&&(lv.querySelectorAll('.lc.on').length>1||!!lv.querySelector('.lc.on.wc'))||p.id==='clips'&&n>2))};
  [lv,cl].forEach(e=>new MutationObserver(wide).observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:['class']}));nar.addEventListener('change',wide);wide();
  const calm=matchMedia('(prefers-reduced-motion:reduce)');let T=0,run=null;
  const next=ms=>{clearTimeout(T);T=setTimeout(go,ms)},go=async()=>{const p=$('.sta.on');if(!p||document.hidden||calm.matches||run)return;
    const im=new Image();im.className='tram';im.alt='';im.src='assets/station/tram-'+(Math.random()<.5?'a':'b')+'.webp';run=im;
    try{await im.decode();if(!p.classList.contains('on'))return;p.querySelector('.rail').after(im);
      const w=im.offsetWidth,W=p.clientWidth;await im.animate([{transform:`translateX(${W+10}px)`},{transform:`translateX(${-w-10}px)`}],{duration:(W+w)/(w/2440*400)*1000}).finished}catch{}
    finally{im.remove();run=null;next(45000+Math.random()*45000)}};
  const wake=()=>{if($('.sta.on')&&!document.hidden&&!run)next(3500)};
  addEventListener('hashchange',()=>setTimeout(wake,50));document.addEventListener('visibilitychange',wake);wake()}
