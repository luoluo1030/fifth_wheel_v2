/* fw-station（2026-12-26）：實況中心四個分頁的月台。樣式在 fw-station.css，圖在 assets/station/。
   - 窗外照台北時間換（data-t：3 清晨、0 白天、1 傍晚、2 晚上，跟音樂動態一樣）；深色主題加 dk，只把場景調暗；時鐘走台北時間
   - 內容要滿版時（窄螢幕、多視角、兩台以上同時開台、開聊天室、精華 3 部以上）加 .wide，內容下面會多留一段月台
   - 兩節電車偶爾進站：打開頁面幾秒後第一班，之後約 45～90 秒一班，深綠和藍色隨機；減速停在月台、開門、關門、再開走。分頁沒開、切到別的視窗、系統設定減少動態時不開。圖到第一班才下載
   - 長椅上的兩人：電車進站和開走時回頭看（.look），開門時跟電車打招呼（.hi） */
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
  /* 停的位置：第二節的前門對準看板右邊的空位（滿版時整列置中，手機對準畫面中間），開關門才看得到 */
  const DOORS=[165,563,1049.2,1447.2],T={open:.5,stay:4.6,close:2.1};
  const wait=s=>new Promise(r=>setTimeout(r,s*1000));
  const calm=matchMedia('(prefers-reduced-motion:reduce)');let TM=0,run=null;
  const next=ms=>{clearTimeout(TM);TM=setTimeout(go,ms)},go=async()=>{const p=$('.sta.on');if(!p||document.hidden||calm.matches||run)return;
    const k=Math.random()<.5?'a':'b',el=document.createElement('div'),im=new Image();duo=p.querySelector('.duo'),pose=c=>{duo.classList.remove('look','hi');c&&duo.classList.add(c)};let lt=0;run=el;el.className='tram';im.alt='';im.src='assets/station/tram-'+k+'.webp';
    el.append(im);DOORS.forEach(x=>el.insertAdjacentHTML('beforeend',`<b style="left:${x/16.64}%"><i></i><i></i></b>`));
    try{await Promise.all([im.decode(),new Promise(r=>{const d=new Image();d.onload=d.onerror=r;d.src='assets/station/door.webp'})]);if(!p.classList.contains('on'))return;p.querySelector('.rail').after(el);
      const w=el.offsetWidth,W=p.clientWidth,u=w/1628,x=[W+10,p.querySelector('.wide')?(W<760?W/2-1052*u:(W-w)/2):W/2+(440-1052)*u,-w-10],v=u*400,d1=(x[0]-x[1])/v*1.8,d2=(x[1]-x[2])/v*1.8,mv=(a,b,d,e)=>el.animate([{transform:`translateX(${a}px)`},{transform:`translateX(${b}px)`}],{duration:d*1000,easing:e,fill:'forwards'}).finished;
      lt=setTimeout(pose,d1*300,'look');await mv(x[0],x[1],d1,'cubic-bezier(.3,.6,.4,1)');await wait(T.open);el.classList.add('open');pose('hi');await wait(T.stay);el.classList.remove('open');await wait(T.close);pose('look');lt=setTimeout(pose,d2*600);
      await mv(x[1],x[2],d2,'cubic-bezier(.6,0,.75,.45)')}catch{}
    finally{pose();clearTimeout(lt);el.remove();run=null;next(45000+Math.random()*45000)}};
  const wake=()=>{if($('.sta.on')&&!document.hidden&&!run)next(3500)};
  addEventListener('hashchange',()=>setTimeout(wake,50));document.addEventListener('visibilitychange',wake);wake()}
