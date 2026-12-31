/* fw-music（2026-12-26）：音樂動態（#spotify）。樣式在 fw-music.css。
   - 資料是 fw-spotify Worker 的 /api（SPW）；只有開著這頁時每 15 秒讀一次，內容沒變就不重畫。讀不到（err）時留著上一次的紀錄，連舊的都沒有才說讀不到
   - 車廂螢幕：正在聽就放現在這首，沒在聽就放上一次聽的那首；按鈕播那個人的歌單（data-bgmplay 由主程式接手）
   - Spotify 元素照官方規定（developer.spotify.com/documentation/design）：標誌不能重畫、像素化、改色或蓋在封面上；綠色標誌只放黑底或白底；封面不裁切、圓角 4px
   - 最近聽過的歌用對話講：點座位上的人物，或按「再問一首」。台詞在 SAY，只講 Spotify 查得到的事（歌名、歌手、什麼時候聽的）；英文在 fw-i18n.js 的 RX
   - 對話框是一張火車票：左邊票身（頭像、歌名、封面），右邊票根（按鈕），手機票根在下面
   - 頭像 4 欄是時段（跟座位上的人物同一個 --col），6 列是平常、反應一、反應二閉嘴、反應二張嘴、收回一、收回二
   - 台詞在說話的人頭上（#mubub），珞珞的往左長、諾琳的往右長，不會蓋到另一個人
   - 車聲：程式即時合成（低沉的輪軌聲＋每 1.6 秒一次的喀噠喀噠），跟全站的介面音效同一個開關、預設靜音；只在這頁播，切走、切分頁或開始播歌單就淡出
   - 螢幕右上角是像素音量條，那個人正在聽歌時才會跳（裝飾，不是真的音量） */
{const P=document.getElementById('spotify'),D=document.getElementById('mudevs'),L=document.getElementById('mulow'),T=document.getElementById('mutalk'),B=document.getElementById('mubub');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const ago=s=>{const m=Math.max(1,Math.round((Date.now()-Date.parse(s))/6e4));return m<60?m+' 分鐘前':m<1440?Math.round(m/60)+' 小時前':Math.round(m/1440)+' 天前'};
  const ok=u=>/^https:\/\/open\.spotify\.com\//.test(u||''),pic=x=>/^https:\/\//.test(x?.img||'')?`<img src="${esc(x.img)}" alt="">`:'<div class="mu-no"></div>';
  const K=[['luo','珞珞','luoluo'],['nor','諾琳','noreen']],PL=window.FWPL||{};let play=[false,false],last='',picks=null;
  const dev=(p,[k,n,pl])=>{const x=p?.now||p?.recent?.[0],o=PL[pl];
    return `<div class="mu-p ${k}${p?.now?' play':''}"><div class="mu-dev"><div class="mu-scr">${pic(x)}<div class="mu-in"><div class="mu-tx"><p class="mu-st"><b class="mu-n">${n}</b><i></i><span>${p?.now?'正在聽':x?`上次聽：${ago(x.at)}`:p?.err?'暫時讀不到聽歌紀錄':p?.ok?'現在沒在聽，可能在打糞作 🦍':'還沒連上 Spotify。'}</span></p>
${x?`<p class="mu-t">${esc(x.name)}</p><p class="mu-a">${esc(x.artist)}</p>`:''}</div><div class="mu-go">${ok(x?.url)?`<a class="mu-sp" href="${esc(x.url)}" target="_blank" rel="noopener"><img src="assets/music/spotify-icon.svg" alt="">在 Spotify 開啟</a>`:''}${o?`<button class="mu-btn" type="button" data-bgmplay="${esc(o.id)}" data-title="${esc(o.name)}"><i aria-hidden="true"></i><span>${esc(o.name.replace(/^[^\p{L}]+/u,''))}</span></button>`:''}</div></div></div>
<canvas class="mu-eq" width="44" height="18" aria-hidden="true"></canvas></div></div>`};
  const list=(p,[k,n])=>{const R=(p?.recent||[]).slice(p?.now?0:1);return R.length?`<section class="mu-l ${k}"><h3>${n}最近聽過</h3><ol>${R.map(x=>`<li>${pic(x)}<div><b>${ok(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`:esc(x.name)}</b><span>${esc(x.artist)}</span></div><time datetime="${esc(x.at)}">${ago(x.at)}</time></li>`).join('')}</ol></section>`:''};
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  // 對話：who 是誰在講（0 珞珞、1 諾琳），at 是第幾句
  const SAY=[{now:x=>`我現在正在聽 ${x.artist} 的〈${x.name}〉。`,first:x=>`我上次聽的是 ${x.artist} 的〈${x.name}〉，${ago(x.at)}。`,same:x=>`又是 ${x.artist}，這首叫〈${x.name}〉。`,more:[x=>`再來是 ${x.artist} 的〈${x.name}〉。`,x=>`還有 ${x.artist} 的〈${x.name}〉，${ago(x.at)}聽的。`],end:'我最近聽的就這些了。想聽更多，我的深夜歌單給你。',no:'我最近還沒聽歌，你先問問諾琳吧。',err:'車上訊號不太好，我聽過的歌暫時叫不出來。'},
    {now:x=>`噓，我正在聽 ${x.artist} 的〈${x.name}〉。`,first:x=>`上次聽的啊？${x.artist} 的〈${x.name}〉，${ago(x.at)}。`,same:x=>`還是 ${x.artist}，換成〈${x.name}〉。`,more:[x=>`然後聽了 ${x.artist} 的〈${x.name}〉。`,x=>`也聽了 ${x.artist} 的〈${x.name}〉，${ago(x.at)}聽的。`],end:'就這些了。想聽我唱哪一首，可以點給我。',no:'我最近還沒聽歌，你先問問珞珞吧。',err:'訊號斷了，歌名一時想不起來，等等再問我。'}];
  // 說出口的歌名、歌手用短的（去掉 feat. 和「- Remaster」這類尾巴），完整的寫在車票上
  const short=x=>{const t=x.name.replace(/\s*[([（]\s*(feat|ft|with)\b.*$/i,'').replace(/\s+-\s+.*$/,'')||x.name,a=x.artist.length>34?x.artist.split('、')[0]:x.artist,k=s=>s.length>40?s.slice(0,38).trim()+'…':s;return {...x,name:k(t),artist:k(a)}};
  let who=0,at=0,Q=[],said='';
  const talk=anim=>{const p=Q[who],S=SAY[who],o=PL[K[who][2]],all=[...(p?.now?[p.now]:[]),...(p?.recent||[])],n=all.length;at=n?at%(n+1):0;
    const x=all[at],y=all[at-1],z=x&&short(x),line=!n?(p?.err?S.err:S.no):!x?S.end:at===0?(p.now?S.now(z):S.first(z)):y.artist===x.artist?S.same(z):S.more[at%2](z);
    const b=Q[1-who],also=x&&[b?.now,...(b?.recent||[])].some(z=>z&&z.artist===x.artist);
    const h=`<div class="mu-box ${K[who][0]}"><div class="mu-tk"><div class="mu-hd"><span>伍輪號列車</span>${x?`<span>第 ${at+1} 首，共 ${n} 首</span>`:''}</div><div class="mu-who"><i aria-hidden="true"></i><h3>${K[who][1]}</h3></div><div class="mu-say"><p class="mu-now">${x?`<b>${esc(x.name)}</b><span>${esc(x.artist)}</span><small>${at===0&&p.now?'正在聽':ago(x.at)}</small>`:n&&o?`<b>${esc(o.name.replace(/^[^\p{L}]+/u,''))}</b>`:''}</p>${also?`<p class="mu-also">${K[1-who][1]}最近也聽了 ${esc(z.artist)}。</p>`:''}</div>${x?pic(x):''}</div>
<div class="mu-ask">${n?`<button type="button" data-next>${x?'再問一首':'從頭再問一次'}</button>`:''}${!x&&n&&o?`<button type="button" data-bgmplay="${esc(o.id)}" data-title="${esc(o.name)}">播放歌單</button>`:''}${!x&&n&&who?'<a href="#songform">點一首歌</a>':''}<button type="button" data-who="${1-who}">換問${K[1-who][1]}</button>${ok(x?.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">在 Spotify 開啟</a>`:''}</div></div>`;
    if(said!==h+line){if(said.slice(0,h.length)!==h||!T.firstChild)T.innerHTML=h;said=h+line;B.className='mu-bub '+K[who][0];B.innerHTML=`<p class="mu-line">${esc(line)}</p>`}
    if(anim){[B,T.firstChild].forEach(b=>b.classList.remove('in'));void B.offsetWidth;[B,T.firstChild].forEach(b=>b.classList.add('in'));const m=innerWidth<901?72:12,t=B.getBoundingClientRect().top-(document.querySelector('header')?.offsetHeight||64)-22,e=T.getBoundingClientRect().bottom+m-innerHeight,y=t<0?t:e>0?Math.min(e,t):0;if(y)scrollBy({top:y,behavior:still.matches?'auto':'smooth'})}
    P.querySelectorAll('.mu-ch').forEach((c,i)=>{c.classList.toggle('on',i===who);c.classList.toggle('play',play[i])});flaps=Math.min(9,Math.ceil(line.length/4));paint()};
  // 點到人物：反應一 → 反應二（講話）→ 收回一 → 收回二 → 平常，每次換姿勢都疊化過去，不會突然跳一下。座位上的人和車票頭像用同一個狀態，所以會同步
  // mood 0 是平常，1–4 照上面的順序。諾琳清晨跳過收回一：那格手是鬆開的，接在兩格抱緊的中間會一鬆一緊
  // 人物和頭像都畫在 canvas 上，換姿勢在同一張 canvas 裡疊化（2026-12-26）。以前是換背景圖再疊一層複本，iPhone 的 Safari 每次都要重新解碼整張大圖，人物會先消失 0.1 秒，看起來一直閃
  // 圖依時段分成四個檔（-0 清晨、-1 白天、-2 傍晚、-3 晚上），只下載現在這個時段的，先切成一格一格；還沒載入的姿勢就維持原本的樣子，不會空掉
  const CUT={},cells=(n,rows)=>{const c={3:0,1:2,2:3}[P.dataset.t]??1,k=n+c;if(k in CUT)return CUT[k];CUT[k]=null;
    const m=new Image();m.onload=()=>{const w=m.width,h=m.height/rows;for(let j=0;j<4;j++)if(j!==c)delete CUT[n+j];CUT[k]=Array.from({length:rows},(_,y)=>{const v=document.createElement('canvas');v.width=w;v.height=h;v.getContext('2d').drawImage(m,0,y*h,w,h,0,0,w,h);return v});paint()};
    m.onerror=()=>setTimeout(()=>{delete CUT[k]},15000);m.src=`assets/music/${n}-${c}.webp`;return null};
  const SP=[{},{},{}];let mood=0,moodT,moodAt=0,flaps=0,raf=0; // SP：珞珞、諾琳、車票頭像
  const paint=()=>{const now=performance.now(),dt=now-moodAt,els=[...P.querySelectorAll('.mu-ch i'),T.querySelector('.mu-who i')];let busy=false;
    els.forEach((el,j)=>{if(!el)return;const o=SP[j],w=j<2?j:who,m=w===who?mood:0,n=K[w][0];
      if(!el.firstChild){const old=o.w===w&&o.cv;o.cv=el.appendChild(document.createElement('canvas'));[o.cv.width,o.cv.height]=j<2?[384,512]:[264,344];o.g=o.cv.getContext('2d');if(old)o.g.drawImage(old,0,0);else o.to=o.t0=null;o.w=w}
      const [L,d]=w?[5400,2000]:[4600,0],blink=!still.matches&&((w===who?dt:now)+d)%L>L*.62?1:0,open=!still.matches&&dt<flaps*260&&dt%260<130?1:0;
      const c=j<2?(m?cells(n+'-act',4)?.[m-1]:cells(n,2)?.[blink]):cells('face-'+n,6)?.[[0,1,2+open,4,5][m]];
      if(c&&c!==o.to){if(o.to&&o.m!==m&&!still.matches){o.old??=document.createElement('canvas');o.old.width=o.cv.width;o.old.height=o.cv.height;o.old.getContext('2d').drawImage(o.cv,0,0);o.t0=now}o.to=c;o.m=m;o.dirty=true}
      if(!o.to||!(o.dirty||o.t0))return;const t=o.t0?Math.min(1,(now-o.t0)/320):1,g=o.g;o.dirty=false;if(t===1)o.t0=null;else busy=true;
      g.globalCompositeOperation='copy';g.globalAlpha=t;g.drawImage(o.to,0,0);if(t<1){g.globalCompositeOperation='lighter';g.globalAlpha=1-t;g.drawImage(o.old,0,0)}});
    if(busy||(mood===2&&dt<flaps*260&&!still.matches))raf||=requestAnimationFrame(()=>{raf=0;paint()})};
  const act=m=>{clearTimeout(moodT);mood=m;moodAt=performance.now();paint();if(m)moodT=setTimeout(()=>act(m===2&&who&&P.dataset.t==='3'?4:(m+1)%5),[0,1100,2500,900,900][m])};
  setInterval(()=>{if(P.classList.contains('on')&&!document.hidden)paint()},130);
  P.addEventListener('click',e=>{const b=e.target.closest('[data-who],[data-next]');if(!b)return;const ch=b.classList.contains('mu-ch');
    if('next' in b.dataset||+b.dataset.who===who)at++;else{who=+b.dataset.who;at=0}talk(true);act('who' in b.dataset||!mood?1:2);if(!ch)(T.querySelector('next' in b.dataset?'[data-next]':'[data-who]')||T.querySelector('button'))?.focus({preventScroll:true})});
  const rec=()=>{picks??=window.FWspPicks?.()||[];return picks.length?`<section class="mu-rec"><h3>伍輪精選推薦</h3><p>${Q.some(p=>p?.err)?'先聽聽黑膠收藏間裡的這幾張。':'兩位現在都沒在聽歌，先聽聽黑膠收藏間裡的這幾張。'}</p><div class="mu-recs">${picks.map(v=>`<button class="mu-rc" type="button" data-bgmplay="${esc(v.id)}" data-title="${esc(v.t)}"><span class="mu-sl"${/^#[0-9a-f]{3,8}$/i.test(v.c)?` style="--lp:${v.c}"`:''}><i class="mu-lp">${v.d?`<img ${fwImgA(esc(v.d),'120px')} alt="">`:''}</i><img class="mu-cv" ${fwImgA(esc(v.f),'104px')} alt=""></span><span><b>${esc(v.t)}</b><small>${esc(v.a)}</small></span></button>`).join('')}</div></section>`:''};
  const draw=(d,bad)=>{Q=K.map((k,i)=>{const p=(d.people||[]).find(p=>p?.who===k[1]);return p?.err&&!p.recent?.length&&Q[i]?.recent?.length?{...Q[i],now:null}:p});play=Q.map(p=>!!p?.now);
    const h=[K.map((k,i)=>dev(Q[i],k)).join(''),(play.some(Boolean)?'':rec())+`<div class="mu-by"><i role="img" aria-label="Spotify"></i><span>歌曲資料和封面來自 Spotify</span></div><details class="mu-all"><summary>看完整清單</summary><div class="mu-ls">${K.map((k,i)=>list(Q[i],k)).join('')}</div></details>`+(bad||Q.some(p=>p?.err&&!p.recent?.length)?`<p class="mu-tip">${bad?'暫時連不上 Spotify，15 秒後會再試一次。':'Spotify 暫時不讓我們讀取，恢復後會自動出現。'}</p>`:'')];
    if(last!==h.join()){const op=L.querySelector('.mu-all')?.open;last=h.join();[D.innerHTML,L.innerHTML]=h;for(const [k] of K){cells(k+'-act',4);cells('face-'+k,6)}if(op)L.querySelector('.mu-all').open=true}talk();tick(true)};
  const load=async()=>{if(location.hash!=='#spotify'||document.hidden)return;theme();
    try{const r=(window.__fwSp?await window.__fwSp.finally(()=>{window.__fwSp=null}):null)??await fetch(SPW,{cache:'no-store'});draw(await r.json())}catch(e){if(!last)draw({},true)}};
  // 車廂亮度跟著主題，窗外的時段照台北時間；像素音量條一格 3px、間隔 1px，11 條、4 格高
  const theme=()=>{const d=+getComputedStyle(P).color.match(/\d+/)[0]>128;P.classList.toggle('dk',d);P.classList.toggle('lt',!d);P.dataset.t=FWper()};let f=0;
  const tick=now=>{if(!P.classList.contains('on')||document.hidden)return;if(now)theme();if(!now&&(still.matches||!play.some(Boolean)))return;f++;
    D.querySelectorAll('.mu-eq').forEach((c,s)=>{const g=c.getContext('2d');g.clearRect(0,0,44,18);for(let i=0;i<11;i++){const t=play[s]?1+Math.round(3*Math.abs(Math.sin(f*.42+i*1.7+s)*Math.cos(f*.17+i*.6))):1;for(let y=0;y<t;y++){g.fillStyle=play[s]?'#1ed760':'#3a3a3a';g.fillRect(i*4,14-y*4,3,3)}}})};
  setInterval(tick,130);tick(true);new MutationObserver(()=>tick(true)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>tick(true));
  addEventListener('hashchange',load);document.addEventListener('visibilitychange',load);setInterval(load,15000);load();
  // 車聲：6.4 秒一圈。底聲頭尾交疊，接回開頭時聽不出斷點
  const loop=c=>{const R=c.sampleRate,n=Math.round(R*6.4),x=R>>1,b=c.createBuffer(1,n,R),d=b.getChannelData(0),w=new Float32Array(n+x);let a=0,h=0;
    for(let i=0;i<n+x;i++){const r=Math.random()*2-1;a+=(r-a)*.018;h+=(r-h)*.12;w[i]=a*.9+(h-a)*.03}
    for(let i=0;i<n;i++){const k=i/x,v=i<x?w[i]*Math.sqrt(k)+w[n+i]*Math.sqrt(1-k):w[i];d[i]=v*(1+.18*Math.sin(i/n*Math.PI*8))}
    for(let j=0;j<4;j++)[[.12,1],[.27,.8],[.74,.62],[.89,.5]].forEach(([t,v])=>{const s=Math.round((j*1.6+t)*R),f=88+(j%2)*7;let p=0,q=0;
      for(let i=0;i<R*.16;i++){const u=i/R,r=Math.random()*2-1;p+=(r-p)*.22;q+=(p-q)*.05;d[(s+i)%n]+=v*Math.min(1,u*900)*(Math.sin(6.283*f*u)*Math.exp(-u*30)*.34+(p-q)*Math.exp(-u*75)*.8)}});return b};
  const S=P.querySelector('[data-rail]');let au=null,vol=0;
  const rail=()=>{const on=!!(FW.bgOn||FW.sfxOn)?.(),want=on&&navigator.userActivation?.hasBeenActive!==false&&location.hash==='#spotify'&&!document.hidden&&!document.getElementById('fw-bgm');
    S.setAttribute('aria-pressed',on);const l=on?'關掉車聲':'打開車聲';if(S.lastChild.textContent!==l)S.lastChild.textContent=l;S.firstChild.textContent=on?'🔊':'🔇';
    try{if(want&&!au){const c=new (window.AudioContext||window.webkitAudioContext)(),g=c.createGain(),src=c.createBufferSource();g.gain.value=0;src.buffer=loop(c);src.loop=true;src.connect(g).connect(c.destination);src.start();au={c,g}}
      if(!au)return;if(want&&au.c.state==='suspended')au.c.resume();
      const to=want?.4*(window.FWP?.p.bv??70)/100:0;if(to!==vol){vol=to;au.g.gain.setTargetAtTime(vol,au.c.currentTime,want?.6:.15);if(!want)setTimeout(()=>{if(!vol)au.c.suspend()},900)}}catch(e){}};
  S.addEventListener('click',()=>FWP.set({bg:!FW.bgOn()}));document.addEventListener('fw-prefs',()=>rail());document.addEventListener('click',()=>setTimeout(rail));document.addEventListener('visibilitychange',rail);addEventListener('hashchange',rail);setInterval(rail,1000);rail();window.__fwRail={loop,get vol(){return vol},get st(){return au?.c.state}};
}
