/* fw-toys：博物館「🧸 微奢收藏櫃」（#toys，2026-12-19）
   - 資料：資料 repo 的 toys 集合 → 匯出成 const TS=[...]（照片 toys/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp；3D 模型 toys/<id>.glb）
     id n(名稱) k(blind 盒玩／fig 模型／gacha 扭蛋) ser(系列) br(品牌) no(款號) sec(隱藏款) sc(比例) sz(尺寸) who(l/n/b)
     got(入手 YYYY-MM 或 YYYY-MM-DD) story img(主照片) spin(360° 環拍照片，照順序) glb(3D 模型)
   - 版面：精品櫥窗。黑絲絨層架＋每格一盞聚光燈，一層一個系列，層架可以左右滑；隱藏款發金光、銅牌是黑金色
   - 點一件打開「玻璃罩展示台」：可以按住拖動轉展品
       有 3D 模型：用 <model-viewer>（Google 的開源元件，第一次打開才載入）真的 3D 轉、可以縮放
       有環拍照片：左右拖換角度，像轉台一樣轉一圈
       只有一張照片：拖動會讓展品在台上傾斜轉動（有反光），放開會彈回
   - ?toy=<id> 直接打開那一件；價格、店家本來就不匯出
   - ?mock=true 或 ?tdemo=1 且沒有資料時，用內建示範資料（沒有照片，用圖示代替；小熊有示範 3D 模型） */
(()=>{
  const box=document.getElementById('toyroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('toys/')?GHV+p:p;
  const MV='https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';
  const WN={l:'珞珞',n:'諾琳',b:'兩人一起'};
  const KIND={blind:['🎁','盒玩'],fig:['🗿','模型'],gacha:['🥚','扭蛋']},KO=Object.keys(KIND);
  const demo=()=>[
    {id:'d1',k:'blind',ser:'森林小動物',br:'示範品牌',no:'No.1',n:'兔兔',e:'🐰',who:'l',got:'2026-10',story:'第一盒就開到最想要的兔兔，耳朵還會動。'},
    {id:'d2',k:'blind',ser:'森林小動物',br:'示範品牌',no:'No.2',n:'狐狸',e:'🦊',who:'l',got:'2026-10'},
    {id:'d3',k:'blind',ser:'森林小動物',br:'示範品牌',no:'隱藏款',n:'獨角獸',e:'🦄',sec:true,who:'l',got:'2026-11',story:'第三盒就中隱藏款，那天手氣爆發，開台的時候大家一起尖叫。'},
    {id:'d4',k:'blind',ser:'森林小動物',br:'示範品牌',no:'No.4',n:'熊熊',e:'🐻',who:'n',got:'2026-11'},
    {id:'d5',k:'fig',ser:'伍輪原創',n:'伍輪小熊（3D 示範）',e:'🧸',sc:'Q 版',sz:'約 8 cm',who:'b',got:'2026-12-19',glb:'./toys/demo-bear.glb',story:'示範 3D 模型：按住拖動可以轉一圈，滾輪或兩指可以放大縮小。用手機 3D 掃描 App 拍自己的公仔，匯出 .glb 上傳到後台，就會像這樣展示。'},
    {id:'d6',k:'fig',ser:'機甲系列',br:'示範品牌',n:'機甲 01',e:'🤖',sc:'1/100',sz:'18 cm',who:'n',got:'2026-08',story:'組了三個晚上，最後的貼紙貼到眼睛快脫窗。'},
    {id:'d7',k:'fig',ser:'精靈之森',n:'精靈少女',e:'🧝‍♀️',sc:'1/7',sz:'24 cm',who:'n',got:'2026-05'},
    {id:'d8',k:'gacha',ser:'迷你食物',n:'飯糰',e:'🍙',who:'l',got:'2026-09'},
    {id:'d9',k:'gacha',ser:'迷你食物',n:'炸蝦',e:'🍤',who:'l',got:'2026-09',story:'跟飯糰一起抽到，剛好湊一份便當。'},
    {id:'d10',k:'gacha',ser:'迷你食物',n:'布丁',e:'🍮',sec:true,no:'稀有色',who:'n',got:'2026-09'}];
  const SRC=(typeof TS!=='undefined'&&Array.isArray(TS))?TS:[];
  const ALL=(SRC.length?SRC:(/[?&](mock=true|tdemo=1)\b/.test(location.search)?demo():[])).filter(t=>t&&t.n)
    .map(t=>({...t,k:KIND[t.k]?t.k:'blind',img:fx(t.img),spin:(Array.isArray(t.spin)?t.spin:[]).map(fx),glb:fx(t.glb)}));
  if(!ALL.length){box.innerHTML='<p class="small">收藏櫃佈置中，展品很快就會進場！</p>';return}
  const icon=t=>t.e||KIND[t.k][0];
  const gotTxt=g=>{const m=/^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(g||'');return m?`${m[1]} 年 ${+m[2]} 月${m[3]?` ${+m[3]} 日`:''}`:''};
  const mode=t=>t.glb?'3D':t.spin.length>1?'360°':'';

  // ---------- 櫥窗：一層一個系列 ----------
  const F={k:'',who:''};
  const WHOS=[...new Set(ALL.map(t=>t.who).filter(w=>w==='l'||w==='n'))];
  const nSer=new Set(ALL.map(t=>t.k+'|'+(t.ser||''))).size,nSec=ALL.filter(t=>t.sec).length;
  box.innerHTML=`<div class="ts-room">
    <header class="ts-sign"><span class="ts-brand">FIFTH WHEEL</span><b>微 奢 收 藏 櫃</b>
      <span class="ts-sum">${ALL.length} 件展品・${nSer} 個系列${nSec?`・<em>${nSec} 件隱藏款</em>`:''}</span></header>
    <div class="ts-bar"><div class="ts-chips" role="group" aria-label="類型"><button type="button" data-tf="k" data-v="" aria-pressed="true">全部</button>${KO.filter(k=>ALL.some(t=>t.k===k)).map(k=>`<button type="button" data-tf="k" data-v="${k}" aria-pressed="false">${KIND[k][0]} ${KIND[k][1]}</button>`).join('')}</div>
      ${WHOS.length>1?`<div class="ts-chips" role="group" aria-label="收藏人"><button type="button" data-tf="who" data-v="" aria-pressed="true">全部</button>${WHOS.map(w=>`<button type="button" data-tf="who" data-v="${w}" aria-pressed="false">${WN[w]}</button>`).join('')}</div>`:''}</div>
    <div id="tsbody"></div></div>
    <dialog class="ts-dlg" id="tsdlg" aria-label="展品展示台"><div id="tsview"></div></dialog>`;
  const body=box.querySelector('#tsbody'),dlg=box.querySelector('#tsdlg'),view=box.querySelector('#tsview');
  let SHOWN=[];
  const item=t=>{const m=mode(t);return `<button type="button" class="ts-it${t.sec?' sec':''}" data-t="${E(t.id)}" aria-label="${E(t.n)}${t.sec?'（隱藏款）':''}">
      <span class="ts-ph">${t.img?`<img ${IMGA(E(t.img),'(max-width:760px) 34vw, 170px')} alt="" loading="lazy" decoding="async">`:`<span class="ts-ic" aria-hidden="true">${icon(t)}</span>`}</span>
      ${m?`<span class="ts-m">${m}</span>`:''}<span class="ts-pl">${t.sec?'★ ':''}${E(t.no&&t.k!=='fig'?t.no+' '+t.n:t.n)}</span></button>`};
  const render=()=>{
    const L=ALL.filter(t=>(!F.k||t.k===F.k)&&(!F.who||t.who===F.who||t.who==='b'));SHOWN=L;
    if(!L.length){body.innerHTML='<p class="small ts-none">這個條件下沒有展品。</p>';return}
    const G=new Map();
    for(const k of KO)for(const t of L.filter(t=>t.k===k)){const key=k+'|'+(t.ser||'');if(!G.has(key))G.set(key,[]);G.get(key).push(t)}
    SHOWN=[...G.values()].flat();
    body.innerHTML=[...G.entries()].map(([key,T])=>{const k=key.split('|')[0],ser=key.slice(k.length+1),brs=[...new Set(T.map(t=>t.br).filter(Boolean))];
      return `<section class="ts-shelf"><h4><span class="ts-k">${KIND[k][0]} ${KIND[k][1]}</span>${E(ser||(k==='fig'?'單品':'未分系列'))}${brs.length===1?`<small>${E(brs[0])}</small>`:''}<small>${T.length} 件${T.some(t=>t.sec)?'・含隱藏款':''}</small></h4>
        <div class="ts-rw"><button type="button" class="ts-nav l" data-sc="-1" aria-label="往左看" hidden>‹</button><div class="ts-row">${T.map(item).join('')}</div><button type="button" class="ts-nav r" data-sc="1" aria-label="往右看" hidden>›</button></div>
        <div class="ts-board" aria-hidden="true"></div></section>`}).join('');
    arrows()};
  const arrows=()=>body.querySelectorAll('.ts-rw').forEach(w=>{const r=w.querySelector('.ts-row');
    w.querySelector('.l').hidden=r.scrollLeft<4;w.querySelector('.r').hidden=r.scrollLeft+r.clientWidth>=r.scrollWidth-4});
  body.addEventListener('scroll',arrows,true);addEventListener('resize',arrows);
  box.addEventListener('click',e=>{const f=e.target.closest('[data-tf]');if(f){F[f.dataset.tf]=f.dataset.v;box.querySelectorAll(`[data-tf="${f.dataset.tf}"]`).forEach(x=>x.setAttribute('aria-pressed',x===f));render();return}
    const s=e.target.closest('[data-sc]');if(s){const r=s.parentNode.querySelector('.ts-row');r.scrollBy({left:+s.dataset.sc*r.clientWidth*.8,behavior:'smooth'});return}
    const t=e.target.closest('#tsbody [data-t]');if(t)open(t.dataset.t)});
  render();

  // ---------- 玻璃罩展示台 ----------
  let cur=null,stop=()=>{};
  const loadMV=()=>window.customElements?.get('model-viewer')?Promise.resolve():(window.__fwMV||(window.__fwMV=new Promise((ok,no)=>{
    const s=document.createElement('script');s.type='module';s.src=MV;s.onload=()=>customElements.whenDefined('model-viewer').then(ok);s.onerror=()=>{window.__fwMV=null;no()};document.head.append(s)})));
  const modes=t=>[t.glb&&['3d','🧊 3D 模型'],t.spin.length>1&&['spin','🔄 環拍 360°'],(t.img||!t.glb)&&['ph','📷 照片']].filter(Boolean);
  const stage=(t,m)=>{stop();stop=()=>{};const st=view.querySelector('.ts-in'),hint=view.querySelector('.ts-hint');
    view.querySelectorAll('[data-tm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tm===m));
    if(m==='3d'){st.innerHTML='<p class="ts-load">展品搬進來中…</p>';hint.textContent='按住拖動轉一圈・滾輪或兩指縮放';
      loadMV().then(()=>{if(cur!==t)return;st.innerHTML=`<model-viewer src="${E(t.glb)}" alt="${E(t.n)} 的 3D 模型" camera-controls auto-rotate auto-rotate-delay="2500" rotation-per-second="24deg" interaction-prompt="none" touch-action="pan-y" shadow-intensity="1.1" shadow-softness=".8" exposure="1.05" environment-image="neutral" camera-orbit="0deg 78deg auto" min-camera-orbit="auto 20deg auto" max-camera-orbit="auto 100deg auto"></model-viewer>`;
        st.querySelector('model-viewer').addEventListener('error',()=>{st.innerHTML='<p class="ts-load">3D 模型載入失敗，先看照片吧。</p>'})})
      .catch(()=>{if(cur===t){st.innerHTML='<p class="ts-load">3D 展示台暫時打不開（可能是網路擋住了），先看照片吧。</p>'}});return}
    if(m==='spin'){const S=t.spin;let i=0,auto=true,drag=null;hint.textContent='按住左右拖動，轉一圈看看';
      st.innerHTML=`<div class="ts-spin" role="img" aria-label="${E(t.n)} 環拍 ${S.length} 張"><img src="${E(IMG(S[0],'f'))}" alt="" draggable="false" decoding="async"></div>`;
      const im=st.querySelector('img'),sp=st.querySelector('.ts-spin');
      S.forEach(u=>{const x=new Image();x.src=IMG(u,'f')});
      const show=n=>{i=(n%S.length+S.length)%S.length;im.src=IMG(S[i],'f')};
      const tm=setInterval(()=>{if(auto)show(i+1)},S.length>=16?110:260);
      sp.addEventListener('pointerdown',e=>{auto=false;drag={x:e.clientX,i};sp.setPointerCapture(e.pointerId)});
      sp.addEventListener('pointermove',e=>{if(drag)show(drag.i-Math.round((e.clientX-drag.x)/Math.max(6,sp.clientWidth/S.length/1.2)))});
      sp.addEventListener('pointerup',()=>{drag=null});sp.addEventListener('pointercancel',()=>{drag=null});
      stop=()=>clearInterval(tm);return}
    // 只有一張照片（或圖示）：在台上傾斜轉動，有反光，放開彈回
    hint.textContent='按住拖動，讓展品在台上轉一轉';
    st.innerHTML=`<div class="ts-tilt"><div class="ts-obj">${t.img?`<img src="${E(IMG(t.img,'f'))}" alt="${E(t.n)}" draggable="false" decoding="async">`:`<span class="ts-ic" aria-hidden="true">${icon(t)}</span>`}</div></div>`;
    const tl=st.querySelector('.ts-tilt'),ob=st.querySelector('.ts-obj');let rx=0,ry=0,vx=0,vy=0,drag=null,raf=0,t0=performance.now();
    const loop=now=>{if(!drag){vx+=(-rx)*.06;vy+=(-ry)*.06;vx*=.86;vy*=.86;rx+=vx;ry+=vy;
        const idle=Math.sin((now-t0)/1400)*6;ob.style.transform=`rotateX(${rx}deg) rotateY(${ry+idle}deg)`}
      raf=requestAnimationFrame(loop)};
    tl.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,rx,ry};tl.setPointerCapture(e.pointerId)});
    tl.addEventListener('pointermove',e=>{if(!drag)return;ry=Math.max(-55,Math.min(55,drag.ry+(e.clientX-drag.x)*.45));rx=Math.max(-25,Math.min(25,drag.rx-(e.clientY-drag.y)*.3));
      ob.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`});
    const up=()=>{drag=null;t0=performance.now()};tl.addEventListener('pointerup',up);tl.addEventListener('pointercancel',up);
    raf=requestAnimationFrame(loop);stop=()=>cancelAnimationFrame(raf)};
  const open=id=>{const t=SHOWN.find(x=>x.id===id)||ALL.find(x=>x.id===id);if(!t)return;cur=t;
    const M=modes(t),L=SHOWN.includes(t)?SHOWN:ALL,ix=L.indexOf(t);
    const dl=[['類型',KIND[t.k][1]],['系列',t.ser],['款號',t.no],['品牌',t.br],['比例',t.sc],['尺寸',t.sz],['收藏人',WN[t.who]],['入手',gotTxt(t.got)]].filter(x=>x[1]);
    view.innerHTML=`<div class="ts-v${t.sec?' sec':''}">
      <div class="ts-stage"><div class="ts-dome"><div class="ts-in"></div><i class="ts-glass" aria-hidden="true"></i></div><div class="ts-ped" aria-hidden="true"></div>
        <p class="ts-hint"></p>${M.length>1?`<div class="ts-modes" role="group" aria-label="展示方式">${M.map(([k,n])=>`<button type="button" data-tm="${k}" aria-pressed="false">${n}</button>`).join('')}</div>`:''}</div>
      <div class="ts-card"><p class="ts-cat">${KIND[t.k][0]} ${KIND[t.k][1]}${t.ser?`・${E(t.ser)}`:''}</p><h3>${E(t.n)}</h3>${t.sec?'<p class="ts-secb">★ 隱藏款</p>':''}
        <dl>${dl.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>${t.story?`<p class="ts-story">${E(t.story)}</p>`:''}
        <div class="ts-ctl"><button class="btn" type="button" data-tn="-1"${ix<1?' disabled':''}>‹ 上一件</button><button class="btn" type="button" data-tn="1"${ix>=L.length-1?' disabled':''}>下一件 ›</button><button class="btn" type="button" data-tx>關閉</button></div></div></div>`;
    view.dataset.ix=ix;view._L=L;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}
    stage(t,M[0][0]);dlg.scrollTop=0;setTimeout(()=>{dlg.scrollTop=0},60);window.FW?.sfx?.('slide')};
  view.addEventListener('click',e=>{const m=e.target.closest('[data-tm]');if(m&&cur){stage(cur,m.dataset.tm);return}
    const n=e.target.closest('[data-tn]');if(n){const L=view._L||ALL,t=L[+view.dataset.ix+ +n.dataset.tn];if(t)open(t.id);return}
    if(e.target.closest('[data-tx]'))dlg.close()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(e.target.closest('model-viewer'))return;view.querySelector(`[data-tn="${e.key==='ArrowRight'?1:-1}"]:not([disabled])`)?.click()}});
  dlg.addEventListener('close',()=>{stop();stop=()=>{};cur=null;view.innerHTML=''});
  const q=new URLSearchParams(location.search).get('toy');if(q)setTimeout(()=>open(q),300);
  window.FWtoys={list:()=>ALL.slice(),open};
})();
