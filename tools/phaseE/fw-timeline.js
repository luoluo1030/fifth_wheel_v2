/* fw-timeline：博物館「⏳ 伍輪編年表」（#timeline，2026-12-19）——網站與頻道年表
   - 資料：資料 repo 的 timeline 集合 → 匯出成 const TL=[...]（照片在網站 timeline/<id>.jpg，4:3，旁邊有 _thumb_400w／_full_1200w.webp）
     id d(日期 YYYY、YYYY-MM 或 YYYY-MM-DD) t(標題) x(說明) k(site 網站／channel 頻道／event 聯動活動／life 生活紀念)
     who(l/n/b，沒有＝伍輪) e(標本瓶裡的 emoji) star(true＝重要里程碑，瓶子比較大) img link(https)
   - 版面：不用格子，一座古董時鐘櫃（fw-timelineroom.css）裡面是「時光地層」剖面，櫃頂的指針走台北時間。最上面是地表（今天），往下捲就是往過去挖；每一年是一層顏色不同的土，
     里程碑是埋在土裡的玻璃標本瓶，瓶口掛著手寫標籤。左邊是深度尺，可以直接跳到某一年。
     篩選：分類、誰的；也可以切成「從最早開始」（起點在最上面）。
   - 點瓶子打開「標本卡」檢視窗（博物館典藏卡樣式，有編號 FW-年份-流水號）
   - ?tl=<id>#timeline 直接打開某一個標本
   - ?mock=true 或 ?tldemo=1 且沒有資料時，用內建示範資料 */
(()=>{
  const box=document.getElementById('tlroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('timeline/')?GHV+p:p;
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
  const K={site:['🌐','網站'],channel:['📺','頻道'],event:['🎉','聯動活動'],life:['💞','生活紀念']},KO=Object.keys(K);
  const demo=()=>[
    {id:'d1',d:'2020-11-08',t:'珞珞初次開台',k:'channel',who:'l',e:'🎙',star:true,x:'第一次按下「開始直播」，聊天室只有兩三個人，但緊張到手一直抖。'},
    {id:'d2',d:'2020-11-21',t:'成為 Twitch 實況盟友',k:'channel',who:'l',e:'💜',x:'開台第 13 天就達成 Affiliate 條件。'},
    {id:'d3',d:'2022',t:'諾琳開始實況',k:'channel',who:'n',e:'🌷'},
    {id:'d4',d:'2023-02-22',t:'累計開台 1,000 小時',k:'channel',who:'l',e:'⏱',star:true},
    {id:'d5',d:'2024-10-30',t:'珞與諾的結婚紀念日',k:'life',who:'b',e:'💍',star:true},
    {id:'d6',d:'2026-12-10',t:'伍輪官網誕生',k:'site',e:'🌐',star:true,x:'遊戲圖鑑、直播中心、人物卡和週表一起上線。'},
    {id:'d7',d:'2026-12-11',t:'博物館開館',k:'site',e:'🏛',x:'遊戲圖鑑、歌回圖鑑、動物夥伴圖鑑開放參觀。'},
    {id:'d8',d:'2026-12-16',t:'伍輪 2.0 上線',k:'site',e:'🚀'}];
  const SRC=(typeof TL!=='undefined'&&Array.isArray(TL))?TL:[];
  const DRE=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/;
  const ALL=(SRC.length?SRC:(/[?&](mock=true|tldemo=1)\b/.test(location.search)?demo():[])).filter(x=>x&&x.t&&DRE.test(x.d||''))
    .map(x=>({...x,k:K[x.k]?x.k:'site',who:WN[x.who]?x.who:'',img:fx(x.img)}));
  if(!ALL.length){box.innerHTML='<p class="small">標本還在清理中，很快就會展出！</p>';return}

  // 標本編號 FW-年份-流水號：用後台存好的 no，之後補登更早的事也不會讓舊編號跳號；還沒編號的接在那一年最大號後面
  ALL.sort((a,b)=>a.d.localeCompare(b.d)||(+a.order||0)-(+b.order||0));
  const NRE=/^FW-(\d{4})-(\d{3,})$/,seq={};ALL.forEach(x=>{const m=NRE.exec(x.no||'');if(m)seq[m[1]]=Math.max(seq[m[1]]||0,+m[2]);else x.no=''});
  ALL.forEach(x=>{if(x.no)return;const y=x.d.slice(0,4);seq[y]=(seq[y]||0)+1;x.no=`FW-${y}-${String(seq[y]).padStart(3,'0')}`});
  const dTxt=d=>{const m=DRE.exec(d||'');if(!m)return '';return m[1]+' 年'+(m[2]?` ${+m[2]} 月`:'')+(m[3]?` ${+m[3]} 日`:'')};
  const tagD=d=>{const m=DRE.exec(d);return m[3]?`${+m[2]}.${+m[3]}`:m[2]?`${+m[2]} 月`:'這一年'};
  const icon=x=>x.e||K[x.k][0];
  const NOW=new Date(Date.now()+8*36e5).toISOString().slice(0,10);
  // 從最早那年一路排到今年，中間沒有標本的年份也留一層薄薄的土，地層才連得起來
  const old=ALL[0].d.slice(0,4),top=String(Math.max(+NOW.slice(0,4),+ALL[ALL.length-1].d.slice(0,4)));
  const YRS=[];for(let y=+top;y>=+old;y--)YRS.push(String(y));

  // ---------- 外框：地表＋篩選＋深度尺＋地層 ----------
  const F={k:'',who:'',asc:false};
  const KS=KO.filter(k=>ALL.some(x=>x.k===k));
  const WS=['l','n'].filter(w=>ALL.some(x=>x.who===w));
  box.innerHTML=`<div class="tl-bar">${KS.length>1?`<div class="cdchips" role="group" aria-label="分類"><span class="tl-lb" aria-hidden="true">類別</span><button type="button" class="chip" data-tc="k" data-v="" aria-pressed="true">全部</button>${KS.map(k=>`<button type="button" class="chip" data-tc="k" data-v="${k}" aria-pressed="false">${K[k][0]} ${K[k][1]}</button>`).join('')}</div>`:''}
        ${WS.length>1?`<div class="cdchips" role="group" aria-label="誰的"><span class="tl-lb" aria-hidden="true">人物</span><button type="button" class="chip" data-tc="who" data-v="" aria-pressed="true">兩個人</button>${WS.map(w=>`<button type="button" class="chip" data-tc="who" data-v="${w}" aria-pressed="false">${WN[w]}</button>`).join('')}</div>`:''}
        <button type="button" class="chip tl-flip" data-tflip aria-pressed="false">⇅ 從最早開始看</button></div>
    <div class="tl-cq"><div class="tl-case"><div class="tl-face" aria-hidden="true"><i></i><i></i></div>
      <div class="tl-surface"><div><p>地表・今天 <b>${E(NOW.replace(/-/g,'.'))}</b></p>
        <p>已出土 <b>${ALL.length}</b> 件標本，最深挖到 <b>${E(old)}</b> 年</p></div></div>
      <div class="tl-dig"><nav class="tl-gauge" aria-label="跳到年份"></nav><div class="tl-strata" id="tlbody" aria-live="polite"></div></div></div></div>
    <dialog class="tl-dlg" id="tldlg" aria-label="標本卡"><div id="tlview"></div></dialog>`;
  const body=box.querySelector('#tlbody'),gauge=box.querySelector('.tl-gauge'),dlg=box.querySelector('#tldlg'),view=box.querySelector('#tlview');

  // 櫃頂的時鐘：台北時間
  const face=box.querySelector('.tl-face'),tick=()=>{const m=Math.floor(Date.now()/6e4)+480;face.style.setProperty('--h',m%720/2+'deg');face.style.setProperty('--m',m%60*6+'deg')};
  tick();setInterval(tick,1e4);

  // 標本瓶：重要的比較大；有照片的瓶子裡放照片，沒有就放 emoji
  const jar=(x,i)=>`<button type="button" class="tl-jar tl-k-${x.k}${x.star?' big':''}" data-t="${E(x.id)}" style="--r:${[-3,2,-1,3,-2,1][i%6]}deg;--y:${[0,14,4,20,8,2][i%6]}px"
      aria-label="${E(dTxt(x.d)+'，'+x.t)}"><span class="tl-glass">
      <span class="tl-in">${x.img?`<img ${IMGA(E(x.img),'120px')} alt="" loading="lazy" decoding="async">`:`<span aria-hidden="true">${E(icon(x))}</span>`}</span></span>
      <span class="tl-tag"><small>${E(tagD(x.d))}</small><b>${E(x.t)}</b>${x.who?`<i>${E(WN[x.who])}</i>`:''}</span></button>`;
  const render=()=>{const L=ALL.filter(x=>(!F.k||x.k===F.k)&&(!F.who||!x.who||x.who==='b'||x.who===F.who));
    const ys=F.asc?[...YRS].reverse():YRS,n=YRS.length;
    const layer=y=>{const J=L.filter(x=>x.d.startsWith(y)).sort((a,b)=>F.asc?a.d.localeCompare(b.d):b.d.localeCompare(a.d));
      const dep=YRS.indexOf(y);// 0＝最上面的土（今年），越大越深
      return `<section class="tl-layer${J.length?'':' empty'}" id="tl-y${y}" style="--dep:${dep};--mx:${Math.max(n-1,1)}" aria-label="${y} 年地層">
        <header class="tl-plq"><b>${y}</b><small>${J.length?`${J.length} 件標本`:'這一層還沒挖到標本'}</small></header>
        <div class="tl-jars">${J.map(jar).join('')}<span class="tl-fs f${dep%6+1}${J.length%2?'':' ev'}" aria-hidden="true"></span></div></section>`};
    body.innerHTML=ys.map(layer).join('')+`<p class="tl-rock">${F.asc?'往上是更早以前・往下繼續挖到今天':'基岩：再往下就是伍輪開始之前了'}</p>`;
    gauge.innerHTML=ys.map(y=>`<a href="#tl-y${y}" data-ty="${y}"><span>${y}</span><i aria-hidden="true">−${YRS.indexOf(y)}m</i></a>`).join('')};
  box.addEventListener('click',e=>{const c=e.target.closest('[data-tc]');if(c){F[c.dataset.tc]=c.dataset.v;box.querySelectorAll(`[data-tc="${c.dataset.tc}"]`).forEach(b=>b.setAttribute('aria-pressed',b===c));render();return}
    const fl=e.target.closest('[data-tflip]');if(fl){F.asc=!F.asc;fl.setAttribute('aria-pressed',F.asc);fl.textContent=F.asc?'⇅ 從今天開始看':'⇅ 從最早開始看';render();return}
    const g=e.target.closest('[data-ty]');if(g){e.preventDefault();box.querySelector('#tl-y'+g.dataset.ty)?.scrollIntoView({behavior:'smooth',block:'start'});return}
    const j=e.target.closest('[data-t]');if(j&&!dlg.contains(j))open(j.dataset.t)});
  render();

  // ---------- 標本卡 ----------
  // 照片外框看年代：2023 以前的頻道紀錄用錄影帶、其他用老相紙，2024 起用典藏名牌；沒有日期不猜，用中性木框（框在 fw-props.css，照片本身不改）
  const yf=x=>{const y=+String(x.d||'').slice(0,4);return !y?'plain':y>2023?'plaque':x.k==='channel'?'tape':'photo'};
  const open=id=>{const x=ALL.find(v=>v.id===id);if(!x)return;window.FWitem?.('timeline',x.id,x.t);
    view.innerHTML=`<article class="tl-card tl-k-${x.k}"><span class="tl-pin" aria-hidden="true"></span><span class="tl-stamp" aria-hidden="true">已典藏</span>
      <header><small>伍輪博物館・伍輪編年表</small><span class="tl-no">No. ${E(x.no)}</span></header>
      <div class="tl-cv">${x.img?`<a class="tl-ph yf yf-${yf(x)}" href="${E(IMG(x.img,'f'))}" target="_blank" rel="noopener"><img src="${E(IMG(x.img,'f'))}" alt="${E(x.t)} 的照片" decoding="async"></a>`:`<span class="tl-big" aria-hidden="true">${E(icon(x))}</span>`}
      <div><h3>${x.star?'<span class="tl-st" title="重要里程碑">★</span> ':''}${E(x.t)}</h3>
      <dl><dt>採集日期</dt><dd>${E(dTxt(x.d))}</dd><dt>分類</dt><dd>${K[x.k][0]} ${K[x.k][1]}</dd><dt>所屬</dt><dd>${E(x.who?WN[x.who]:'伍輪 FIFTH WHEEL')}</dd></dl></div></div>
      ${x.x?`<p class="tl-x">${E(x.x)}</p>`:''}
      <div class="tl-ctl">${x.link&&/^https:\/\//.test(x.link)?`<a class="btn p" href="${E(x.link)}" target="_blank" rel="noopener">相關連結</a>`:''}<button class="btn" type="button" data-tx>放回地層</button></div></article>`;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}window.FW?.sfx?.('slide')};
  view.addEventListener('click',e=>{if(e.target.closest('[data-tx]'))dlg.close()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  let did=false;const deep=()=>{if(did||location.hash!=='#timeline')return;const id=new URLSearchParams(location.search).get('tl');if(id){did=true;setTimeout(()=>open(id),80)}};
  addEventListener('hashchange',deep);deep();
  window.FWtl={list:()=>ALL.slice(),open};
})();
