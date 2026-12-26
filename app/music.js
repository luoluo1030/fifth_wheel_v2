/* fw-music（2026-12-26）：音樂動態（#spotify）。樣式在 fw-music.css。
   - 資料是 fw-spotify Worker 的 /api（SPW）；只有開著這頁時每 15 秒讀一次，內容沒變就不重畫
   - 播放機的螢幕：正在聽就放現在這首，沒在聽就放上一次聽的那首；按鈕播那個人的歌單（data-bgmplay 由主程式接手）
   - Spotify 元素照官方規定（developer.spotify.com/documentation/design）：標誌不能重畫、像素化、改色或蓋在封面上；綠色標誌只放黑底或白底；封面不裁切、圓角 4px
   - 人物之後重畫好再加：放在 .mu-dv 裡、播放機後面或小擺設旁邊（珞珞 2026-12-26 說先不做）
   - 背景是一張城市圖；有人正在聽歌時，那個人的半邊（左珞珞、右諾琳）會多出跳動的音量柱大樓（裝飾，不是真的音量） */
{const P=document.getElementById('spotify'),D=document.getElementById('mudevs'),L=document.getElementById('mulow'),C=document.getElementById('mucity');
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const ago=s=>{const m=Math.max(1,Math.round((Date.now()-Date.parse(s))/6e4));return m<60?m+' 分鐘前':m<1440?Math.round(m/60)+' 小時前':Math.round(m/1440)+' 天前'};
  const ok=u=>/^https:\/\/open\.spotify\.com\//.test(u||''),pic=x=>/^https:\/\//.test(x?.img||'')?`<img src="${esc(x.img)}" alt="">`:'<div class="mu-no"></div>';
  const K=[['luo','珞珞','luoluo'],['nor','諾琳','noreen']],PL=window.FWPL||{},PR={luo:[['headphones',96],['speakers',79],['eq',65]],nor:[['note',98],['records',82],['mic',100]]};let play=[false,false],last='',picks=null;
  const dev=(p,[k,n,pl])=>{const x=p?.now||p?.recent?.[0],o=PL[pl];
    return `<div class="mu-p ${k}${p?.now?' play':''}"><div class="mu-dv"><div class="mu-dev"><i aria-hidden="true"></i><div class="mu-pr" aria-hidden="true">${PR[k].map(([f,h])=>`<img src="assets/music/p-${f}.webp" alt="" style="--h:${h}">`).join('')}</div>
<div class="mu-scr">${pic(x)}<div class="mu-in"><p class="mu-st">${p?.now?'正在聽':x?`上次聽：${ago(x.at)}`:p?.ok?'現在沒在聽，可能在打糞作 🦍':'還沒連上 Spotify。'}</p>
${x?`<p class="mu-t">${esc(x.name)}</p><p class="mu-a">${esc(x.artist)}</p>${ok(x.url)?`<a class="mu-sp" href="${esc(x.url)}" target="_blank" rel="noopener"><img src="assets/music/spotify-icon.svg" alt="">在 Spotify 開啟</a>`:''}`:''}</div></div>
<div class="mu-ctl"><span class="mu-n">${n}</span>${o?`<button class="mu-btn mu-b" type="button" data-bgmplay="${esc(o.id)}" data-title="${esc(o.name)}"><i aria-hidden="true"></i><span>${esc(o.name.replace(/^[^\p{L}]+/u,''))}</span></button>`:''}</div></div></div></div>`};
  const list=(p,[k,n])=>{const R=(p?.recent||[]).slice(p?.now?0:1);return R.length?`<section class="mu-l ${k}"><h3>${n}最近聽過</h3><ol>${R.map(x=>`<li>${pic(x)}<div><b>${ok(x.url)?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`:esc(x.name)}</b><span>${esc(x.artist)}</span></div><time datetime="${esc(x.at)}">${ago(x.at)}</time></li>`).join('')}</ol></section>`:''};
  const rec=()=>{picks??=window.FWspPicks?.()||[];return picks.length?`<section class="mu-rec"><h3>伍輪精選推薦</h3><p>兩位現在都沒在聽歌，先聽聽黑膠收藏間裡的這幾張。</p><div class="mu-recs">${picks.map(v=>`<button class="mu-rc" type="button" data-bgmplay="${esc(v.id)}" data-title="${esc(v.t)}"><span class="mu-sl"><img src="${esc(v.f)}" alt=""></span><span><b>${esc(v.t)}</b><small>${esc(v.a)}</small></span></button>`).join('')}</div></section>`:''};
  const draw=(d,bad)=>{const Q=K.map(k=>(d.people||[]).find(p=>p?.who===k[1]));play=Q.map(p=>!!p?.now);
    const h=[K.map((k,i)=>dev(Q[i],k)).join(''),(play.some(Boolean)?'':rec())+`<div class="mu-by"><i role="img" aria-label="Spotify"></i><span>歌曲資料和封面來自 Spotify</span></div><div class="mu-ls">${K.map((k,i)=>list(Q[i],k)).join('')}</div>`+(bad?'<p class="mu-tip">暫時連不上 Spotify，15 秒後會再試一次。</p>':'')];
    if(last!==h.join()){last=h.join();[D.innerHTML,L.innerHTML]=h}city(true)};
  // 像素字型切成小塊，打開這頁才下載用到的
  let font=0;const load=async()=>{if(location.hash!=='#spotify'||document.hidden)return;if(!font){font=1;const l=document.createElement('link');l.rel='stylesheet';l.href='assets/music/font/px.css';document.head.append(l)}
    try{const r=(window.__fwSp?await window.__fwSp.finally(()=>{window.__fwSp=null}):null)??await fetch(SPW,{cache:'no-store'});draw(await r.json())}catch(e){if(!last)draw({},true)}};
  // 音量柱大樓：一格 12px，每棟樓的高度固定，正在聽的那一邊會跳動
  const G=12,g=C.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)'),rnd=i=>{const x=Math.sin(i*91.7)*43758.5;return x-Math.floor(x)};let f=0;
  const theme=()=>P.classList.toggle('dk',+getComputedStyle(P).color.match(/\d+/)[0]>128);
  const city=now=>{if(!P.classList.contains('on')||document.hidden)return;if(now)theme();if(!now&&(still.matches||!play.some(Boolean)))return;
    const w=Math.ceil(C.clientWidth/G),h=Math.ceil(C.clientHeight/G);if(!w)return;if(C.width!==w*6||C.height!==h*6){C.width=w*6;C.height=h*6}g.clearRect(0,0,C.width,C.height);f++;
    const dark=P.classList.contains('dk');
    const pal=dark?[['#2b2868','#6f6af5'],['#3c2350','#e85f80']]:[['#c3c5fb','#7b77ff'],['#f3cfe2','#ff748f']];
    for(let i=0;i*4<w;i++){const s=i*4+1.5<w/2?0:1,b=Math.round(h*(i*4<w*.45?.44+.2*rnd(i+3):.46+.36*rnd(i+3))),on=play[s];if(!on)continue;const t=Math.round(b*(.62+.4*Math.abs(Math.sin(f*.42+i*1.7)*Math.cos(f*.17+i*.6))));g.fillStyle=dark?'#15113e':'#d8dbfe';g.fillRect(i*24-1,(h-t)*6-1,19,t*6+1);
      for(let y=0;y<t;y++)for(let x=0;x<3;x++){const lit=y>=t-3;g.fillStyle=y>=t-1?'#1ed760':pal[s][lit?1:0];g.fillRect((i*4+x)*6,(h-1-y)*6,5,5)}}};
  setInterval(city,130);addEventListener('resize',()=>city(true));new MutationObserver(()=>city(true)).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>city(true));
  addEventListener('hashchange',load);document.addEventListener('visibilitychange',load);setInterval(load,15000);load();
}
