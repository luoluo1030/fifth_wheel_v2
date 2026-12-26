/* fw-music（2026-12-26）：音樂動態（#spotify）。樣式在 fw-music.css。
   - 資料是 fw-spotify Worker 的 /api（SPW）；只有開著這頁時每 15 秒讀一次，內容沒變就不重畫
   - 播放機的螢幕：正在聽就放現在這首，沒在聽就放上一次聽的那首；按鈕播那個人的歌單（data-bgmplay 由主程式接手）
   - Spotify 元素照官方規定（developer.spotify.com/documentation/design）：標誌不能重畫、像素化、改色或蓋在封面上；綠色標誌只放黑底或白底；封面不裁切、圓角 4px
   - 人物之後重畫好再加：放在 .mu-duo 裡、播放機旁邊（珞珞 2026-12-26 說先不做）
   - 播放機中間的小螢幕是像素音量條，那個人正在聽歌時才會跳（裝飾，不是真的音量） */
{const P=document.getElementById('spotify'),D=document.getElementById('mudevs'),L=document.getElementById('mulow');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const ago=s=>{const m=Math.max(1,Math.round((Date.now()-Date.parse(s))/6e4));return m<60?m+' 分鐘前':m<1440?Math.round(m/60)+' 小時前':Math.round(m/1440)+' 天前'};
  const ok=u=>/^https:\/\/open\.spotify\.com\//.test(u||''),pic=x=>/^https:\/\//.test(x?.img||'')?`<img src="${esc(x.img)}" alt="">`:'<div class="mu-no"></div>';
  const K=[['luo','珞珞','luoluo'],['nor','諾琳','noreen']],PL=window.FWPL||{},PR={luo:[['headphones',5,16],['books',27,23],['plant',61,21]],nor:[['lamp',5,18],['turntable',28,34]]};let play=[false,false],last='',picks=null;
  const dev=(p,[k,n,pl])=>{const x=p?.now||p?.recent?.[0],o=PL[pl];
    return `<div class="mu-p ${k}${p?.now?' play':''}"><div class="mu-dev"><img class="mu-body" src="assets/music/player.webp" alt=""><i class="mu-led" aria-hidden="true"></i><div class="mu-pr" aria-hidden="true">${PR[k].map(([f,l,w])=>`<img class="${f}" src="assets/music/p-${f}.webp" alt="" style="--x:${l}%;--w:${w}%">`).join('')}</div>
<div class="mu-scr">${pic(x)}<div class="mu-in"><p class="mu-st">${p?.now?'正在聽':x?`上次聽：${ago(x.at)}`:p?.ok?'現在沒在聽，可能在打糞作 🦍':'還沒連上 Spotify。'}</p>
${x?`<p class="mu-t">${esc(x.name)}</p><p class="mu-a">${esc(x.artist)}</p>${ok(x.url)?`<a class="mu-sp" href="${esc(x.url)}" target="_blank" rel="noopener"><img src="assets/music/spotify-icon.svg" alt="">在 Spotify 開啟</a>`:''}`:''}</div></div>
<span class="mu-n">${n}</span><canvas class="mu-eq" width="44" height="18" aria-hidden="true"></canvas>${o?`<button class="mu-btn" type="button" data-bgmplay="${esc(o.id)}" data-title="${esc(o.name)}"><i aria-hidden="true"></i><span>${esc(o.name.replace(/^[^\p{L}]+/u,''))}</span></button>`:''}</div></div>`};
  const list=(p,[k,n])=>{const R=(p?.recent||[]).slice(p?.now?0:1);return R.length?`<section class="mu-l ${k}"><h3>${n}最近聽過</h3><ol>${R.map(x=>`<li>${pic(x)}<div><b>${ok(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`:esc(x.name)}</b><span>${esc(x.artist)}</span></div><time datetime="${esc(x.at)}">${ago(x.at)}</time></li>`).join('')}</ol></section>`:''};
  const rec=()=>{picks??=window.FWspPicks?.()||[];return picks.length?`<section class="mu-rec"><h3>伍輪精選推薦</h3><p>兩位現在都沒在聽歌，先聽聽黑膠收藏間裡的這幾張。</p><div class="mu-recs">${picks.map(v=>`<button class="mu-rc" type="button" data-bgmplay="${esc(v.id)}" data-title="${esc(v.t)}"><span class="mu-sl"><img src="${esc(v.f)}" alt=""></span><span><b>${esc(v.t)}</b><small>${esc(v.a)}</small></span></button>`).join('')}</div></section>`:''};
  const draw=(d,bad)=>{const Q=K.map(k=>(d.people||[]).find(p=>p?.who===k[1]));play=Q.map(p=>!!p?.now);
    const h=[K.map((k,i)=>dev(Q[i],k)).join('')+'<img class="mu-mug" src="assets/music/p-mug.webp" alt="">',(play.some(Boolean)?'':rec())+`<div class="mu-by"><i role="img" aria-label="Spotify"></i><span>歌曲資料和封面來自 Spotify</span></div><div class="mu-ls">${K.map((k,i)=>list(Q[i],k)).join('')}</div>`+(bad?'<p class="mu-tip">暫時連不上 Spotify，15 秒後會再試一次。</p>':'')];
    if(last!==h.join()){last=h.join();[D.innerHTML,L.innerHTML]=h}tick(true)};
  const load=async()=>{if(location.hash!=='#spotify'||document.hidden)return;theme();
    try{const r=(window.__fwSp?await window.__fwSp.finally(()=>{window.__fwSp=null}):null)??await fetch(SPW,{cache:'no-store'});draw(await r.json())}catch(e){if(!last)draw({},true)}};
  // 白天／晚上的房間圖跟著主題；像素音量條一格 3px、間隔 1px，11 條、4 格高
  const theme=()=>{const d=+getComputedStyle(P).color.match(/\d+/)[0]>128;P.classList.toggle('dk',d);P.classList.toggle('lt',!d)},still=matchMedia('(prefers-reduced-motion:reduce)');let f=0;
  const tick=now=>{if(!P.classList.contains('on')||document.hidden)return;if(now)theme();if(!now&&(still.matches||!play.some(Boolean)))return;f++;
    D.querySelectorAll('.mu-eq').forEach((c,s)=>{const g=c.getContext('2d');g.clearRect(0,0,44,18);for(let i=0;i<11;i++){const t=play[s]?1+Math.round(3*Math.abs(Math.sin(f*.42+i*1.7+s)*Math.cos(f*.17+i*.6))):1;for(let y=0;y<t;y++){g.fillStyle=play[s]?'#1ed760':'#3a3a3a';g.fillRect(i*4,14-y*4,3,3)}}})};
  setInterval(tick,130);tick(true);new MutationObserver(()=>tick(true)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>tick(true));
  addEventListener('hashchange',load);document.addEventListener('visibilitychange',load);setInterval(load,15000);load();
}
