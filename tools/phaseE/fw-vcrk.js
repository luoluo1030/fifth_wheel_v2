/* 黑膠詳情：Spotify 播放時自動加上黑膠底噪（2026-12-16）
   - 用 Spotify 官方嵌入 API（open.spotify.com/embed/iframe-api/v1）監聽播放／暫停，底噪淡入淡出
   - 開關放在 Spotify 播放器下方；沒有 Spotify 的唱片不顯示
   - iPhone 不准網頁自己出聲：在使用者點擊黑膠頁時先建立靜音的音訊，之後才能直接調大音量
   - API 載不到時保留原本的播放器，只是不會自動配底噪 */
(()=>{const FW=window.FW||{};const sec=document.getElementById('vinyl');if(!sec)return;
  const AK='fw-crk-auto';const auto=()=>{if(window.FWP?.p.bg===false)return false;try{return localStorage.getItem(AK)!=='0'}catch(e){return true}};
  const setAuto=v=>{try{localStorage.setItem(AK,v?'1':'0')}catch(e){}};
  /* ---- 底噪音源（同 2.2 的炒豆聲＋嘶聲），用 gain 淡入淡出 ---- */
  let A=null;const LV=()=>.7*(window.FWP?.p.bv??70)/100;
  document.addEventListener('fw-prefs',()=>{if(A?.on)A.g.gain.setTargetAtTime(LV(),A.c.currentTime,.05)});
  const prime=()=>{if(A){if(A.c.state==='suspended')A.c.resume().catch(()=>{});return A}
    try{const c=new (window.AudioContext||window.webkitAudioContext)();const s=4,b=c.createBuffer(1,c.sampleRate*s,c.sampleRate),d=b.getChannelData(0);
      for(let i=0;i<d.length;i++){d[i]=(Math.random()*2-1)*.012;if(Math.random()<.00035){const a=(Math.random()*.6+.25)*(Math.random()<.5?-1:1);for(let k=0;k<40&&i+k<d.length;k++)d[i+k]+=a*Math.exp(-k/6)}}
      const src=c.createBufferSource();src.buffer=b;src.loop=true;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=120;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;
      const g=c.createGain();g.gain.value=0;src.connect(hp).connect(lp).connect(g).connect(c.destination);src.start();A={c,g,on:false};return A}catch(e){return null}};
  const fade=on=>{const a=on?prime():A;if(!a||a.on===on)return;a.on=on;const t=a.c.currentTime;if(on&&a.c.state==='suspended')a.c.resume().catch(()=>{});
    a.g.gain.cancelScheduledValues(t);a.g.gain.setValueAtTime(a.g.gain.value,t);a.g.gain.linearRampToValueAtTime(on?LV():0,t+(on?1.2:.6));drawBtns()};
  FW.vcrk={prime,fade,auto,playing:()=>!!(A&&A.on)};
  // 使用者在黑膠頁按下任何地方：先把音訊準備好（靜音）
  sec.addEventListener('pointerdown',()=>{if(auto())prime()},{capture:true,passive:true});
  /* ---- 開關按鈕 ---- */
  const drawBtns=()=>document.querySelectorAll('.fw-crka').forEach(b=>{const on=auto();b.setAttribute('aria-pressed',String(on));
    b.textContent=on?(A&&A.on?'🎧 黑膠底噪：播放中':'🎧 黑膠底噪：自動'):'🎧 黑膠底噪：關閉'});
  document.addEventListener('click',e=>{const b=e.target.closest('.fw-crka');if(!b)return;const on=!auto();setAuto(on);if(on&&window.FWP?.p.bg===false)FWP.set({bg:true});if(on){prime();if(cur&&cur.playing)fade(true)}else fade(false);drawBtns()});
  /* ---- Spotify 嵌入 API ---- */
  let API=null,waiting=[],cur=null;
  const loadApi=()=>{if(API||document.getElementById('fw-spapi'))return;const prev=window.onSpotifyIframeApiReady;
    window.onSpotifyIframeApiReady=x=>{API=x;try{prev&&prev(x)}catch(e){}const w=waiting;waiting=[];w.forEach(f=>f())};
    const s=document.createElement('script');s.id='fw-spapi';s.src='https://open.spotify.com/embed/iframe-api/v1';s.async=true;s.onerror=()=>{waiting=[];document.querySelectorAll('.fw-crkrow').forEach(x=>x.remove())};document.head.appendChild(s)};
  const hook=ifr=>{if(ifr.dataset.crk)return;ifr.dataset.crk='1';
    const m=(ifr.getAttribute('src')||'').match(/open\.spotify\.com\/embed\/(album|playlist|track)\/([A-Za-z0-9]+)/);if(!m)return;
    ifr.insertAdjacentHTML('afterend','<p class="fw-crkrow"><button class="btn fw-crka" type="button"></button><span class="small">Spotify 播放時自動加上唱針沙沙聲</span></p>');drawBtns();
    const go=()=>{if(!ifr.isConnected)return;const ph=document.createElement('div');ifr.before(ph);
      try{API.createController(ph,{uri:`spotify:${m[1]}:${m[2]}`,width:'100%',height:ifr.offsetHeight||352},ctl=>{
        const nf=ctl.iframeElement||(ph.isConnected?null:ifr.previousElementSibling);
        if(nf&&nf!==ifr){nf.classList.add('vsp');nf.dataset.crk='1';nf.title=ifr.title;ifr.remove()}
        const st={ctl,el:nf||ifr,playing:false};cur=st;
        ctl.addListener('playback_update',e=>{const d=e&&e.data||{};st.playing=!d.isPaused&&!d.isBuffering&&!(d.duration&&d.position>=d.duration);
          if(cur===st&&auto())fade(st.playing)})})}catch(e){ph.remove()}};
    if(API)go();else if(document.getElementById('fw-spapi')&&!window.onSpotifyIframeApiReady){}else{waiting.push(go);loadApi()}};
  const scan=()=>{sec.querySelectorAll('iframe.vsp:not([data-crk])').forEach(hook);
    if(cur&&(!cur.el.isConnected||!cur.el.offsetParent)){if(A&&A.on)fade(false);if(!cur.el.isConnected){try{cur.ctl.destroy&&cur.ctl.destroy()}catch(e){}cur=null}}};
  new MutationObserver(scan).observe(sec,{childList:true,subtree:true});
  addEventListener('hashchange',()=>setTimeout(scan,50));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&A&&A.on)fade(false);else if(!document.hidden&&cur&&cur.playing&&auto())fade(true)});
  scan();
})();
