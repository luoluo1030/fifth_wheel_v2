/* fw-music（2026-12-26）：音樂動態（#spotify）。樣式在 fw-music.css。
   - 資料是 fw-spotify Worker 的 /api（SPW）；只有開著這頁時每 15 秒讀一次，內容沒變就不重畫
   - 車廂螢幕：正在聽就放現在這首，沒在聽就放上一次聽的那首；按鈕播那個人的歌單（data-bgmplay 由主程式接手）
   - Spotify 元素照官方規定（developer.spotify.com/documentation/design）：標誌不能重畫、像素化、改色或蓋在封面上；綠色標誌只放黑底或白底；封面不裁切、圓角 4px
   - 最近聽過的歌用對話講：點座位上的人物，或按「再問一首」。台詞在 SAY，只講 Spotify 查得到的事（歌名、歌手、什麼時候聽的）；英文在 fw-i18n.js 的 RX
   - 對話框是一張火車票：左邊票身（頭像、封面、台詞），右邊票根（按鈕），手機票根在下面；上面的小三角指向正在講話的人
   - 螢幕右上角是像素音量條，那個人正在聽歌時才會跳（裝飾，不是真的音量） */
{const P=document.getElementById('spotify'),D=document.getElementById('mudevs'),L=document.getElementById('mulow'),T=document.getElementById('mutalk');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const ago=s=>{const m=Math.max(1,Math.round((Date.now()-Date.parse(s))/6e4));return m<60?m+' 分鐘前':m<1440?Math.round(m/60)+' 小時前':Math.round(m/1440)+' 天前'};
  const ok=u=>/^https:\/\/open\.spotify\.com\//.test(u||''),pic=x=>/^https:\/\//.test(x?.img||'')?`<img src="${esc(x.img)}" alt="">`:'<div class="mu-no"></div>';
  const K=[['luo','珞珞','luoluo'],['nor','諾琳','noreen']],PL=window.FWPL||{};let play=[false,false],last='',picks=null;
  const dev=(p,[k,n,pl])=>{const x=p?.now||p?.recent?.[0],o=PL[pl];
    return `<div class="mu-p ${k}${p?.now?' play':''}"><div class="mu-dev"><div class="mu-scr">${pic(x)}<div class="mu-in"><div class="mu-tx"><p class="mu-st"><b class="mu-n">${n}</b><i></i><span>${p?.now?'正在聽':x?`上次聽：${ago(x.at)}`:p?.ok?'現在沒在聽，可能在打糞作 🦍':'還沒連上 Spotify。'}</span></p>
${x?`<p class="mu-t">${esc(x.name)}</p><p class="mu-a">${esc(x.artist)}</p>`:''}</div><div class="mu-go">${ok(x?.url)?`<a class="mu-sp" href="${esc(x.url)}" target="_blank" rel="noopener"><img src="assets/music/spotify-icon.svg" alt="">在 Spotify 開啟</a>`:''}${o?`<button class="mu-btn" type="button" data-bgmplay="${esc(o.id)}" data-title="${esc(o.name)}"><i aria-hidden="true"></i><span>${esc(o.name.replace(/^[^\p{L}]+/u,''))}</span></button>`:''}</div></div></div>
<canvas class="mu-eq" width="44" height="18" aria-hidden="true"></canvas></div></div>`};
  const list=(p,[k,n])=>{const R=(p?.recent||[]).slice(p?.now?0:1);return R.length?`<section class="mu-l ${k}"><h3>${n}最近聽過</h3><ol>${R.map(x=>`<li>${pic(x)}<div><b>${ok(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`:esc(x.name)}</b><span>${esc(x.artist)}</span></div><time datetime="${esc(x.at)}">${ago(x.at)}</time></li>`).join('')}</ol></section>`:''};
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  // 對話：who 是誰在講（0 珞珞、1 諾琳），at 是第幾句
  const SAY=[{now:x=>`我現在正在聽 ${x.artist} 的〈${x.name}〉。`,first:x=>`我上次聽的是 ${x.artist} 的〈${x.name}〉，${ago(x.at)}。`,same:x=>`又是 ${x.artist}，這首叫〈${x.name}〉。`,more:[x=>`再來是 ${x.artist} 的〈${x.name}〉。`,x=>`還有 ${x.artist} 的〈${x.name}〉，${ago(x.at)}聽的。`],end:'我最近聽的就這些了。想聽更多，我的深夜歌單給你。',no:'我最近還沒聽歌，你先問問諾琳吧。'},
    {now:x=>`噓，我正在聽 ${x.artist} 的〈${x.name}〉。`,first:x=>`上次聽的啊？${x.artist} 的〈${x.name}〉，${ago(x.at)}。`,same:x=>`還是 ${x.artist}，換成〈${x.name}〉。`,more:[x=>`然後聽了 ${x.artist} 的〈${x.name}〉。`,x=>`也聽了 ${x.artist} 的〈${x.name}〉，${ago(x.at)}聽的。`],end:'就這些了。想聽我唱哪一首，可以點給我。',no:'我最近還沒聽歌，你先問問珞珞吧。'}];
  let who=0,at=0,Q=[],said='';
  const talk=anim=>{const p=Q[who],S=SAY[who],o=PL[K[who][2]],all=[...(p?.now?[p.now]:[]),...(p?.recent||[])],n=all.length;at=n?at%(n+1):0;
    const x=all[at],y=all[at-1],line=!n?S.no:!x?S.end:at===0?(p.now?S.now(x):S.first(x)):y.artist===x.artist?S.same(x):S.more[at%2](x);
    const b=Q[1-who],also=x&&[b?.now,...(b?.recent||[])].some(z=>z&&z.artist===x.artist);
    const h=`<div class="mu-box ${K[who][0]}"><div class="mu-tk"><div class="mu-hd"><span>伍輪號列車</span>${x?`<span>第 ${at+1} 首，共 ${n} 首</span>`:''}</div><div class="mu-who"><i aria-hidden="true"></i><h3>${K[who][1]}</h3></div>${x?pic(x):''}<div class="mu-say"><p class="mu-line">${esc(line)}</p>${also?`<p class="mu-also">${K[1-who][1]}最近也聽了 ${esc(x.artist)}。</p>`:''}</div></div>
<div class="mu-ask">${n?`<button type="button" data-next>${x?'再問一首':'從頭再問一次'}</button>`:''}${!x&&n&&o?`<button type="button" data-bgmplay="${esc(o.id)}" data-title="${esc(o.name)}">播放歌單</button>`:''}${!x&&n&&who?'<a href="#songform">點一首歌</a>':''}<button type="button" data-who="${1-who}">換問${K[1-who][1]}</button>${ok(x?.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">在 Spotify 開啟</a>`:''}</div></div>`;
    if(said!==h){said=h;T.innerHTML=h}if(anim){T.firstChild.classList.add('in');T.scrollIntoView({block:'nearest',behavior:still.matches?'auto':'smooth'})}
    P.querySelectorAll('.mu-ch').forEach((c,i)=>{c.classList.toggle('on',i===who);c.classList.toggle('play',play[i])})};
  P.addEventListener('click',e=>{const b=e.target.closest('[data-who],[data-next]');if(!b)return;const ch=b.classList.contains('mu-ch');
    if('next' in b.dataset||+b.dataset.who===who)at++;else{who=+b.dataset.who;at=0}talk(true);if(!ch)(T.querySelector('next' in b.dataset?'[data-next]':'[data-who]')||T.querySelector('button'))?.focus({preventScroll:true})});
  const rec=()=>{picks??=window.FWspPicks?.()||[];return picks.length?`<section class="mu-rec"><h3>伍輪精選推薦</h3><p>兩位現在都沒在聽歌，先聽聽黑膠收藏間裡的這幾張。</p><div class="mu-recs">${picks.map(v=>`<button class="mu-rc" type="button" data-bgmplay="${esc(v.id)}" data-title="${esc(v.t)}"><span class="mu-sl"><img src="${esc(v.f)}" alt=""></span><span><b>${esc(v.t)}</b><small>${esc(v.a)}</small></span></button>`).join('')}</div></section>`:''};
  const draw=(d,bad)=>{Q=K.map(k=>(d.people||[]).find(p=>p?.who===k[1]));play=Q.map(p=>!!p?.now);
    const h=[K.map((k,i)=>dev(Q[i],k)).join(''),(play.some(Boolean)?'':rec())+`<div class="mu-by"><i role="img" aria-label="Spotify"></i><span>歌曲資料和封面來自 Spotify</span></div><details class="mu-all"><summary>看完整清單</summary><div class="mu-ls">${K.map((k,i)=>list(Q[i],k)).join('')}</div></details>`+(bad?'<p class="mu-tip">暫時連不上 Spotify，15 秒後會再試一次。</p>':'')];
    if(last!==h.join()){const op=L.querySelector('.mu-all')?.open;last=h.join();[D.innerHTML,L.innerHTML]=h;if(op)L.querySelector('.mu-all').open=true}talk();tick(true)};
  const load=async()=>{if(location.hash!=='#spotify'||document.hidden)return;theme();
    try{const r=(window.__fwSp?await window.__fwSp.finally(()=>{window.__fwSp=null}):null)??await fetch(SPW,{cache:'no-store'});draw(await r.json())}catch(e){if(!last)draw({},true)}};
  // 車廂亮度跟著主題，窗外的時段照台北時間；像素音量條一格 3px、間隔 1px，11 條、4 格高
  const theme=()=>{const d=+getComputedStyle(P).color.match(/\d+/)[0]>128;P.classList.toggle('dk',d);P.classList.toggle('lt',!d);const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(new Date());P.dataset.t=h<6?3:h<16?0:h<19?1:2};let f=0;
  const tick=now=>{if(!P.classList.contains('on')||document.hidden)return;if(now)theme();if(!now&&(still.matches||!play.some(Boolean)))return;f++;
    D.querySelectorAll('.mu-eq').forEach((c,s)=>{const g=c.getContext('2d');g.clearRect(0,0,44,18);for(let i=0;i<11;i++){const t=play[s]?1+Math.round(3*Math.abs(Math.sin(f*.42+i*1.7+s)*Math.cos(f*.17+i*.6))):1;for(let y=0;y<t;y++){g.fillStyle=play[s]?'#1ed760':'#3a3a3a';g.fillRect(i*4,14-y*4,3,3)}}})};
  setInterval(tick,130);tick(true);new MutationObserver(()=>tick(true)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>tick(true));
  addEventListener('hashchange',load);document.addEventListener('visibilitychange',load);setInterval(load,15000);load();
}
