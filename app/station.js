/* fw-station（2026-12-26）：實況中心四個分頁的月台。樣式在 fw-station.css，圖在 assets/station/。
   - 窗外照台北時間換（data-t：3 清晨、0 白天、1 傍晚、2 晚上，跟音樂動態一樣）；深色主題加 dk，只把場景調暗；時鐘走台北時間
   - 內容要滿版時（窄螢幕、多視角、兩台以上同時開台、開聊天室、精華 3 部以上）加 .wide，內容下面會多留一段月台
   - 三節電車偶爾進站：打開頁面幾秒後第一班，之後約 45～90 秒一班，深綠和藍色隨機；減速停在月台、開門、關門、再開走。分頁沒開、切到別的視窗、系統設定減少動態時不開。圖到第一班才下載
   - 音效（進站的車輪聲和煞車、叮叮鈴、開關門的氣壓聲、發車的馬達聲）用程式合成，跟著導覽列的音效開關（FW.sfxOn），預設是關的；正在放背景音樂時不出聲
     window.__fwTram 給測試用：plan(c,t,d1,d2) 把一整班車的聲音排進 AudioContext，T 是停靠的時間表（秒） */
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
  const DOORS=[165,563,995.2,1393.2,1879.4,2277.4],T={open:.5,stay:4.6,close:1.4,bell:.7};
  const env=(g,t,pts)=>{g.gain.setValueAtTime(0,t);pts.forEach(([d,v])=>g.gain.linearRampToValueAtTime(v,t+d))};
  const nz=(c,t,dur,type,f,q,pts)=>{if(!c._nz){const b=c._nz=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);let x=7;for(let i=0;i<d.length;i++){x=x*16807%2147483647;d[i]=x/1073741824-1}}
    const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=c._nz;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;env(g,t,pts);s.connect(fl).connect(g).connect(c._out);s.start(t,(t*.37)%1.5);s.stop(t+dur+.05)};
  const tone=(c,t,dur,type,f0,f1,pts,lp)=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dur);env(g,t,pts);
    if(lp){const fl=c.createBiquadFilter();fl.frequency.value=lp;o.connect(fl).connect(g)}else o.connect(g);g.connect(c._out);o.start(t);o.stop(t+dur+.05)};
  const bell=(c,t)=>[0,.3].forEach(d=>{tone(c,t+d,.7,'sine',1320,1320,[[.005,.07],[.7,0]]);tone(c,t+d,.5,'sine',1975,1975,[[.005,.03],[.5,0]])});
  const door=(c,t)=>{nz(c,t,1,'bandpass',3200,.8,[[.05,.06],[.75,.025],[1,0]]);tone(c,t+.95,.14,'sine',95,60,[[.005,.14],[.14,0]])};
  const roll=(c,t,dur,out)=>{nz(c,t,dur,'lowpass',260,.5,out?[[dur*.5,.2],[dur,0]]:[[dur*.35,.2],[dur,0]]);
    for(let k=0,x=out?1.2:.3;x<dur-.4;k++){const u=out?1-x/dur:x/dur,v=.16*(out?Math.min(1,1.6*(1-u)):1-u*.6);[0,.11].forEach(d=>nz(c,t+x+d,.07,'lowpass',520,1,[[.004,v],[.07,0]]));x+=.3+.75*u*u}};
  const plan=(c,t,d1,d2)=>{if(!c._out){c._out=c.createGain();c._out.gain.value=1.5;c._out.connect(c.destination)}
    roll(c,t,d1,0);tone(c,t+d1-1.5,1.5,'sine',2500,1850,[[.5,.012],[1.2,.012],[1.5,0]]);bell(c,t+d1+.05);
    let x=t+d1+T.open;door(c,x);x+=T.stay;door(c,x);x+=T.close;bell(c,x);x+=T.bell;
    tone(c,x,d2,'sawtooth',52,150,[[d2*.3,.07],[d2,0]],420);roll(c,x,d2,1)};
  let A=null;const quiet=()=>!FW.sfxOn?.()||navigator.userActivation?.hasBeenActive===false||!!document.getElementById('fw-bgm');
  document.addEventListener('click',()=>setTimeout(()=>{if(A)quiet()?A.suspend():A.resume()}));
  const wait=s=>new Promise(r=>setTimeout(r,s*1000));
  const calm=matchMedia('(prefers-reduced-motion:reduce)');let TM=0,run=null;
  const next=ms=>{clearTimeout(TM);TM=setTimeout(go,ms)},go=async()=>{const p=$('.sta.on');if(!p||document.hidden||calm.matches||run)return;
    const k=Math.random()<.5?'a':'b',el=document.createElement('div'),im=new Image();run=el;el.className='tram';im.alt='';im.src='assets/station/tram-'+k+'.webp';
    el.append(im);DOORS.forEach(x=>el.insertAdjacentHTML('beforeend',`<b style="left:${x/24.94}%"><i></i><i></i></b>`));
    try{await Promise.all([im.decode(),new Promise(r=>{const d=new Image();d.onload=d.onerror=r;d.src='assets/station/door.webp'})]);if(!p.classList.contains('on'))return;p.querySelector('.rail').after(el);
      const w=el.offsetWidth,W=p.clientWidth,x=[W+10,(W-w)/2,-w-10],v=w/2440*400,d1=(x[0]-x[1])/v*1.8,d2=(x[1]-x[2])/v*1.8,mv=(a,b,d,e)=>el.animate([{transform:`translateX(${a}px)`},{transform:`translateX(${b}px)`}],{duration:d*1000,easing:e,fill:'forwards'}).finished;
      window.__fwTram.on?.({k,d1,d2});
      try{if(!quiet()){A=A||new (window.AudioContext||window.webkitAudioContext)();await A.resume();plan(A,A.currentTime+.05,d1,d2)}}catch{}
      await mv(x[0],x[1],d1,'cubic-bezier(.3,.6,.4,1)');await wait(T.open);el.classList.add('open');await wait(T.stay);el.classList.remove('open');await wait(T.close+T.bell);
      await mv(x[1],x[2],d2,'cubic-bezier(.6,0,.75,.45)')}catch{}
    finally{el.remove();run=null;next(45000+Math.random()*45000)}};
  window.__fwTram={plan,T};
  const wake=()=>{if($('.sta.on')&&!document.hidden&&!run)next(3500)};
  addEventListener('hashchange',()=>setTimeout(wake,50));document.addEventListener('visibilitychange',wake);wake()}
