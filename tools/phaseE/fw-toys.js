/* fw-toys：博物館「🧸 微奢收藏櫃」（#toys，2026-12-19）
   - 資料：資料 repo 的 toys 集合 → 匯出成 const TS=[...]（照片 toys/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp）
     id n(名稱) k(blind 盒玩／fig 模型／gacha 扭蛋) ser(系列) br(品牌) no(款號) sec(隱藏款) sc(比例) sz(尺寸) who(l/n/b)
     got(入手 YYYY-MM 或 YYYY-MM-DD) story img(主照片；去背照片匯出成 .png，櫥窗上不加邊緣淡出，直接站在層架上) spin(多視角固定 4 格 [正面,右側,背面,左側]，空格是 null；2026-12-20 起不再支援一圈 24～36 張) glb(3D 模型 toys/<id>.glb)
     ph(實拍照，最多 6 張，2026-12-25；跟封面 img 分開)
   - 版面：一座法式精品展示櫃（fw-toysroom.css），每件站在黃銅底座的玻璃罩裡，一層一個系列，層架可以左右滑；隱藏款發金光、銅牌是黑金色
   - 點一件打開「玻璃罩展示台」：按 ◀ ▶ 轉展品
       有多視角照片：按 ◀ ▶ 換面（正面／右側／背面／左側，沒放的面跳過），換面有轉台動畫
       有實拍照：不裁切，多張用 ◀ ▶ 換
       展示方式的順序固定是 多角度 → 3D → 照片，沒有的不出現（2026-12-25 珞珞指定）。封面只給櫥窗用，三種都沒有時才在台上輕輕擺動
       3D 下面固定寫「由 ChatGPT 生成，僅供參考」（2026-12-25 珞珞要求）
       有 3D 模型（2026-12-20 晚上恢復）：<model-viewer>（Google 開源元件，第一次打開才載入）滑鼠或手指拖著轉、可縮放，◀ ▶ 一次轉 90 度
        降低被抓檔：不給下載、擋右鍵與長按選單；但網頁上的檔案懂技術的人還是抓得到，後台會提醒上傳減面的展示版
   - ?toy=<id> 直接打開那一件；價格、店家本來就不匯出
   - ?mock=true 或 ?tdemo=1 且沒有資料時，用內建示範資料（其他展品用圖示代替照片；熊熊和小熊有示範多視角 toys/demo-spin/，小熊另有示範 3D 模型 toys/demo-bear.glb） */
(()=>{
  const box=document.getElementById('toyroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('toys/')?GHV+p:p;
  const WN={l:'珞珞',n:'諾琳',b:'兩人一起'};
  const MV='https://ajax.googleapis.com/ajax/libs/model-viewer/4.0.0/model-viewer.min.js';
  const KIND={blind:['🎁','盒玩'],fig:['🗿','模型'],gacha:['🥚','扭蛋']},KO=Object.keys(KIND);
  const demo=()=>[
    {id:'d1',k:'blind',ser:'森林小動物',br:'示範品牌',no:'No.1',n:'兔兔',e:'🐰',who:'l',got:'2026-10',story:'第一盒就開到最想要的兔兔，耳朵還會動。'},
    {id:'d2',k:'blind',ser:'森林小動物',br:'示範品牌',no:'No.2',n:'狐狸',e:'🦊',who:'l',got:'2026-10'},
    {id:'d3',k:'blind',ser:'森林小動物',br:'示範品牌',no:'隱藏款',n:'獨角獸',e:'🦄',sec:true,who:'l',got:'2026-11',story:'第三盒就中隱藏款，那天手氣爆發，開台的時候大家一起尖叫。'},
    {id:'d4',k:'blind',ser:'森林小動物',br:'示範品牌',no:'No.4',n:'熊熊（四面示範）',e:'🐻',who:'n',got:'2026-11',img:'./toys/demo-spin/00.jpg',spin:['00','18','12','06'].map(x=>`./toys/demo-spin/${x}.jpg`),story:'示範四面展示：照正面、右側、背面、左側的順序上傳 4 張照片，按 ◀ ▶ 就會像在轉台上轉 90 度。'},
    {id:'d5',k:'fig',ser:'伍輪原創',n:'伍輪小熊（3D＋多視角示範）',glb:'./toys/demo-bear.glb',e:'🧸',sc:'Q 版',sz:'約 8 cm',who:'b',got:'2026-12-19',img:'./toys/demo-spin/00.jpg',ph:['./toys/demo-spin/06.jpg','./toys/demo-spin/18.jpg'],spin:['./toys/demo-spin/00.jpg',null,'./toys/demo-spin/12.jpg',null],story:'示範 3D 模型：拖著轉、滾輪或兩指縮放，◀ ▶ 一次轉 90 度。切到「多角度」只放了正面和背面，沒放的側面會跳過。'},
    {id:'d6',k:'fig',ser:'機甲系列',br:'示範品牌',n:'機甲 01',e:'🤖',sc:'1/100',sz:'18 cm',who:'n',got:'2026-08',story:'組了三個晚上，最後的貼紙貼到眼睛快脫窗。'},
    {id:'d7',k:'fig',ser:'精靈之森',n:'精靈少女',e:'🧝‍♀️',sc:'1/7',sz:'24 cm',who:'n',got:'2026-05'},
    {id:'d8',k:'gacha',ser:'迷你食物',n:'飯糰',e:'🍙',who:'l',got:'2026-09'},
    {id:'d9',k:'gacha',ser:'迷你食物',n:'炸蝦',e:'🍤',who:'l',got:'2026-09',story:'跟飯糰一起抽到，剛好湊一份便當。'},
    {id:'d10',k:'gacha',ser:'迷你食物',n:'布丁',e:'🍮',sec:true,no:'稀有色',who:'n',got:'2026-09'}];
  const SRC=(typeof TS!=='undefined'&&Array.isArray(TS))?TS:[];
  const ALL=(SRC.length?SRC:(/[?&](mock=true|tdemo=1)\b/.test(location.search)?demo():[])).filter(t=>t&&t.n)
    .map(t=>({...t,k:KIND[t.k]?t.k:'blind',img:fx(t.img),...faces(t.spin),ph:(Array.isArray(t.ph)?t.ph:[]).filter(u=>typeof u==='string'&&u).map(fx),glb:fx(t.glb)}));
  if(!ALL.length){box.innerHTML='<p class="small">收藏櫃佈置中，展品很快就會進場！</p>';return}
  function faces(a){const FACE=['正面','右側','背面','左側'],s=[],sf=[];(Array.isArray(a)?a:[]).slice(0,4).forEach((u,i)=>{if(typeof u==='string'&&u){s.push(fx(u));sf.push(FACE[i])}});return{spin:s,sf}}  // 空格跳過
  const icon=t=>t.e||KIND[t.k][0];
  const gotTxt=g=>{const m=/^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(g||'');return m?`${m[1]} 年 ${+m[2]} 月${m[3]?` ${+m[3]} 日`:''}`:''};
  const mode=t=>t.glb?'3D':t.spin.length>1?'360°':'';

  // ---------- 櫥窗：一層一個系列 ----------
  const F={k:'',who:''};
  const WHOS=[...new Set(ALL.map(t=>t.who).filter(w=>w==='l'||w==='n'))];
  const nSer=new Set(ALL.map(t=>t.k+'|'+(t.ser||''))).size,nSec=ALL.filter(t=>t.sec).length;
  box.innerHTML=`<div class="ts-room"><div class="ts-bar"><div class="ts-chips" role="group" aria-label="類型"><button type="button" class="chip" data-tf="k" data-v="" aria-pressed="true">全部</button>${KO.filter(k=>ALL.some(t=>t.k===k)).map(k=>`<button type="button" class="chip" data-tf="k" data-v="${k}" aria-pressed="false">${KIND[k][0]} ${KIND[k][1]}</button>`).join('')}</div>
      ${WHOS.length>1?`<div class="ts-chips" role="group" aria-label="收藏人"><button type="button" class="chip" data-tf="who" data-v="" aria-pressed="true">全部</button>${WHOS.map(w=>`<button type="button" class="chip" data-tf="who" data-v="${w}" aria-pressed="false">${WN[w]}</button>`).join('')}</div>`:''}</div>
    <p class="ts-sum">${ALL.length} 件展品・${nSer} 個系列${nSec?`・<em>${nSec} 件隱藏款</em>`:''}</p>
    <div class="ts-cq"><div class="ts-case"><div class="ts-lamps" aria-hidden="true"><i></i><i></i><i></i></div><div id="tsbody"></div></div></div></div>
    <dialog class="ts-dlg" id="tsdlg" aria-label="展品展示台"><div id="tsview"></div></dialog>`;
  const body=box.querySelector('#tsbody'),dlg=box.querySelector('#tsdlg'),view=box.querySelector('#tsview');
  let SHOWN=[];
  const item=t=>{const m=mode(t);return `<button type="button" class="ts-it${t.sec?' sec':''}${/\.png$/i.test(t.img||'')?' cut':''}" data-t="${E(t.id)}" aria-label="${E(t.n)}${t.sec?'（隱藏款）':''}">
      <span class="ts-ph">${t.img?`<img ${IMGA(E(t.img),'(max-width:760px) 34vw, 170px')} alt="" loading="lazy" decoding="async">`:`<span class="ts-ic" aria-hidden="true">${icon(t)}</span>`}</span><span class="ts-pd" aria-hidden="true"></span>
      ${m?`<span class="ts-m">${m}</span>`:''}<span class="ts-pl">${t.sec?'★ ':''}${E(t.no&&t.k!=='fig'?t.no+' '+t.n:t.n)}</span></button>`};
  const render=()=>{
    const L=ALL.filter(t=>(!F.k||t.k===F.k)&&(!F.who||t.who===F.who||t.who==='b'));SHOWN=L;
    if(!L.length){body.innerHTML=window.FWnone('toys');return}
    const G=new Map();
    for(const k of KO)for(const t of L.filter(t=>t.k===k)){const key=k+'|'+(t.ser||'');if(!G.has(key))G.set(key,[]);G.get(key).push(t)}
    SHOWN=[...G.values()].flat();
    // 只有一件的系列並排（.one），不然每層右邊都空一大片
    body.innerHTML='<div class="ts-shelves">'+[...G.entries()].map(([key,T])=>{const k=key.split('|')[0],ser=key.slice(k.length+1),brs=[...new Set(T.map(t=>t.br).filter(Boolean))];
      return `<section class="ts-shelf${T.length===1?' one':''}" data-ser="${E(ser)}"><h4><span class="ts-k">${KIND[k][0]} ${KIND[k][1]}</span>${E(ser||(k==='fig'?'單品':'未分系列'))}${brs.length===1?`<small>${E(brs[0])}</small>`:''}<small>${T.length} 件${T.some(t=>t.sec)?'・含隱藏款':''}</small></h4>
        <div class="ts-rw"><button type="button" class="ts-nav l" data-sc="-1" aria-label="往左看" hidden>‹</button><div class="ts-row">${T.map(item).join('')}</div><button type="button" class="ts-nav r" data-sc="1" aria-label="往右看" hidden>›</button></div>
        <div class="ts-board" aria-hidden="true"></div></section>`}).join('')+'</div>';
    arrows()};
  const arrows=()=>body.querySelectorAll('.ts-rw').forEach(w=>{const r=w.querySelector('.ts-row');
    w.querySelector('.l').hidden=r.scrollLeft<4;w.querySelector('.r').hidden=r.scrollLeft+r.clientWidth>=r.scrollWidth-4});
  body.addEventListener('scroll',arrows,true);addEventListener('resize',arrows);
  box.addEventListener('click',e=>{const f=e.target.closest('[data-tf]');if(f){F[f.dataset.tf]=f.dataset.v;box.querySelectorAll(`[data-tf="${f.dataset.tf}"]`).forEach(x=>x.setAttribute('aria-pressed',x===f));render();return}
    const s=e.target.closest('[data-sc]');if(s){const r=s.parentNode.querySelector('.ts-row');r.scrollBy({left:+s.dataset.sc*r.clientWidth*.8,behavior:'smooth'});return}
    const t=e.target.closest('#tsbody [data-t]');if(t)open(t.dataset.t)});
  render();

  // ---------- 玻璃罩展示台 ----------
  let cur=null,seq=0,stop=()=>{},rot=null;  // rot：目前展示方式的 ◀ ▶ 動作（換展示方式時換掉，避免舊的還在）
  const loadMV=()=>window.customElements?.get('model-viewer')?Promise.resolve():(window.__fwMV||(window.__fwMV=new Promise((ok,no)=>{
    const s=document.createElement('script');s.type='module';s.src=MV;s.onload=()=>customElements.whenDefined('model-viewer').then(ok);s.onerror=()=>{window.__fwMV=null;no()};document.head.append(s)})));
  const modes=t=>[t.spin.length>1&&['spin','🔄 多角度'],t.glb&&['3d','🧊 3D'],t.ph.length&&['ph','📷 照片']].filter(Boolean);
  const rotbar='<span class="ts-rotbar"><button type="button" class="ts-rot" data-rot="-1" aria-label="往左轉">◀</button><b class="ts-face" aria-live="polite"></b><button type="button" class="ts-rot" data-rot="1" aria-label="往右轉">▶</button></span>';
  // 3D 打不開：直接換成多角度、照片或封面，並說一聲（再按「🧊 3D」可以重試）
  const no3d=(t,msg,my)=>{if(cur!==t||my!==seq)return;stage(t,t.spin.length>1?'spin':t.ph.length?'ph':'img');const h=view.querySelector('.ts-hint');if(h)h.insertAdjacentHTML('beforeend',`<small class="ts-no3d" role="status">${msg}</small>`)};
  const stage=(t,m)=>{const my=++seq;stop();stop=()=>{};rot=null;view.querySelector('.ts-dome').classList.toggle('photo',m==='ph');const st=view.querySelector('.ts-in'),hint=view.querySelector('.ts-hint');
    view.querySelectorAll('[data-tm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tm===m));
    if(m==='3d'){window.FW?.pass?.seen('model',t.id);st.innerHTML=`<div class="ts-wait">${t.img?`<img src="${E(IMG(t.img,'f'))}" alt="" draggable="false" decoding="async">`:''}<p class="ts-load" role="status">3D 載入中…</p></div>`;hint.innerHTML=rotbar.replace(/<\/span>$/,'<button type="button" class="ts-bot" aria-pressed="false" disabled>看底部</button></span>')+'<small class="ts-ai">3D 模型由 ChatGPT 生成，僅供參考</small>';const face=hint.querySelector('.ts-face');face.textContent='拖著轉・兩指縮放';
      loadMV().then(()=>{if(cur!==t||my!==seq)return;  // 等待時已切到照片／多角度，或關掉又重開：晚到的 3D 不再蓋上去
        st.insertAdjacentHTML('beforeend',`<model-viewer src="${E(t.glb)}" alt="${E(t.n)} 的 3D 模型" camera-controls interaction-prompt="none" touch-action="pan-y" interpolation-decay="120" shadow-intensity="1.1" shadow-softness=".8" exposure="1.05" environment-image="neutral" camera-orbit="0deg 78deg auto" min-camera-orbit="auto 20deg auto" max-camera-orbit="auto 175deg auto"></model-viewer>`);
        const mv=st.querySelector('model-viewer');let th=0;
        // 下載期間先看照片和進度，載完才換成 3D（2026-12-25：大模型載入時展示台整片空白）
        const wait=st.querySelector('.ts-wait'),pct=wait.querySelector('p');
        mv.addEventListener('progress',e=>{const n=Math.round((e.detail?.totalProgress||0)*100);if(n>0&&n<100)pct.textContent=`3D 載入中 ${n}%`});
        mv.addEventListener('load',()=>wait.remove());
        mv.addEventListener('error',()=>no3d(t,'3D 模型載入失敗，先看照片。',my));
        const now=()=>{try{th=mv.getCameraOrbit().theta*180/Math.PI}catch(x){}};
        // 看底部（2027-01-01）：拖曳最低可轉到正下方；手機上下滑是捲頁面，所以另外放按鈕。再按一次或按 ◀ ▶ 回到平視
        const bot=hint.querySelector('.ts-bot'),low=on=>{bot.setAttribute('aria-pressed',on);bot.textContent=on?'回正面':'看底部'};
        mv.addEventListener('load',()=>{bot.disabled=false});
        bot.onclick=()=>{const on=bot.getAttribute('aria-pressed')!=='true';now();if(!on)th=0;low(on);mv.cameraOrbit=`${th}deg ${on?165:78}deg auto`};
        mv.addEventListener('camera-change',e=>{if(e.detail?.source!=='user-interaction')return;try{low(mv.getCameraOrbit().phi*180/Math.PI>120)}catch(x){}});
        rot=d=>{now();th-=d*90;low(false);mv.cameraOrbit=`${th}deg 78deg auto`}})
      .catch(()=>no3d(t,'3D 展示台暫時打不開（可能是網路擋住了），先看照片。',my));return}
    if(m==='spin'||m==='ph'){const P=m==='ph',S=P?t.ph:t.spin,N=S.length;let i=0,busy=false;
      // 2026-12-20：◀ ▶ 換面，用轉台動畫。多視角固定前後左右 4 格，沒放的面跳過
      const lab=k=>P?`${k+1}／${N}`:t.sf[k];
      hint.innerHTML=N>1?rotbar:'';
      st.innerHTML=`<div class="ts-turn" role="img" aria-label="${E(t.n)} 的 ${N} ${P?'張實拍照':'個角度'}"><img class="cur" src="${E(IMG(S[0],'f'))}" alt="" draggable="false" decoding="async"></div>`;
      const box=st.querySelector('.ts-turn'),face=hint.querySelector('.ts-face');
      const pre=S.map(u=>{const x=new Image();x.decoding='async';x.src=IMG(u,'f');return x});
      const setFace=()=>{if(face)face.textContent=lab(i)};setFace();
      const turn=d=>{if(busy)return;busy=true;
        {const nx=(i+d+N)%N,old=box.querySelector('img.cur'),im=document.createElement('img');
          im.src=pre[nx].src;im.alt='';im.draggable=false;im.className='in '+(d>0?'r':'l');box.append(im);
          old.className='out '+(d>0?'l':'r');i=nx;setFace();
          requestAnimationFrame(()=>requestAnimationFrame(()=>{im.className='cur'}));
          setTimeout(()=>{old.remove();busy=false},620)}};
      if(N>1)rot=turn;return}
    // 沒有多角度、3D、實拍照：封面（或圖示）：在台上輕輕擺動
    hint.textContent='';
    st.innerHTML=`<div class="ts-tilt"><div class="ts-obj">${t.img?`<img src="${E(IMG(t.img,'f'))}" alt="${E(t.n)}" draggable="false" decoding="async">`:`<span class="ts-ic" aria-hidden="true">${icon(t)}</span>`}</div></div>`;
    const ob=st.querySelector('.ts-obj');let raf=0;const t0=performance.now();
    const loop=now=>{ob.style.transform=`rotateY(${Math.sin((now-t0)/1600)*8}deg)`;raf=requestAnimationFrame(loop)};
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)raf=requestAnimationFrame(loop);
    stop=()=>cancelAnimationFrame(raf)};
  // 底座名牌只放主名稱，括號裡的原文名留給右邊的標題
  const plate=n=>n.replace(/\s*[（(][^（）()]*[）)]/g,'').trim()||n;
  // 省流量時不自動載入 3D，要自己按「🧊 3D」
  // 記住訪客自己按過的展示方式，下一件沿用（那件沒有就照預設順序）；3D 載入失敗退回照片時不改記錄
  const TM='fw-toys-mode',mGet=()=>{try{return localStorage.getItem(TM)}catch(e){return ''}},mSet=m=>{try{localStorage.setItem(TM,m)}catch(e){}};
  const open=id=>{const t=SHOWN.find(x=>x.id===id)||ALL.find(x=>x.id===id);if(!t)return;cur=t;window.FWseen?.('toys',t.id,t.n,t.img);
    const M=modes(t),L=SHOWN.includes(t)?SHOWN:ALL,ix=L.indexOf(t);
    const dl=[['類型',KIND[t.k][1]],['系列',t.ser],['款號',t.no],['品牌',t.br],['比例',t.sc],['尺寸',t.sz],['收藏人',WN[t.who]],['入手',gotTxt(t.got)]].filter(x=>x[1]);
    view.innerHTML=`<div class="ts-v${t.sec?' sec':''}">
      <div class="ts-stage"><div class="ts-dome"><div class="ts-in"></div><i class="ts-glass" aria-hidden="true"></i></div><div class="ts-ped" aria-hidden="true"><span class="ts-np">${E(plate(t.n))}</span></div>
        <p class="ts-hint"></p>${M.length>1||M.length&&window.FWP?.save()?`<div class="ts-modes" role="group" aria-label="展示方式">${M.map(([k,n])=>`<button type="button" data-tm="${k}" aria-pressed="false">${n}</button>`).join('')}</div>`:''}</div>
      <div class="ts-card"><p class="ts-cat">${KIND[t.k][0]} ${KIND[t.k][1]}${t.ser?`・${E(t.ser)}`:''}</p><h3>${E(t.n)}</h3>${t.sec?'<p class="ts-secb">★ 隱藏款</p>':''}
        <dl>${dl.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>${window.FWmo?.note(t.story,t.who,'ts-story')||''}
        <div class="ts-ctl"><button class="btn" type="button" data-tn="-1"${ix<1?' disabled':''}>‹ 上一件</button><button class="btn" type="button" data-tn="1"${ix>=L.length-1?' disabled':''}>下一件 ›</button>${window.FWask?.('toy',t.id)||''}<button class="btn" type="button" data-tx>關閉</button></div></div></div>`;
    view.dataset.ix=ix;view._L=L;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}
    const lm=mGet(),sv=m=>m[0]==='3d'&&window.FWP?.save();stage(t,(M.find(m=>m[0]===lm&&!sv(m))||M.find(m=>!sv(m)))?.[0]||'img');dlg.scrollTop=0;setTimeout(()=>{dlg.scrollTop=0},60);window.FW?.sfx?.('slide')};
  view.addEventListener('click',e=>{const r=e.target.closest('[data-rot]');if(r){rot&&rot(+r.dataset.rot);return}
    const m=e.target.closest('[data-tm]');if(m&&cur){mSet(m.dataset.tm);stage(cur,m.dataset.tm);return}
    const n=e.target.closest('[data-tn]');if(n){const L=view._L||ALL,t=L[+view.dataset.ix+ +n.dataset.tn];if(t)open(t.id);return}
    if(e.target.closest('[data-tx]'))dlg.close()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('contextmenu',e=>{if(e.target.closest('.ts-stage'))e.preventDefault()});  // 展示台不給右鍵／長按選單（另存模型、照片）
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(e.target.closest('model-viewer'))return;view.querySelector(`[data-tn="${e.key==='ArrowRight'?1:-1}"]:not([disabled])`)?.click()}});
  dlg.addEventListener('close',()=>{seq++;stop();stop=()=>{};cur=null;view.innerHTML=''});
  const q=new URLSearchParams(location.search).get('toy');if(q&&(!location.hash||location.hash==='#toys'))setTimeout(()=>{if(!location.hash&&ALL.some(t=>t.id===q))location.hash='#toys';open(q)},300);
  window.FWtoys={list:()=>ALL.slice(),open};
})();
