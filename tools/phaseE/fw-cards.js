/* fw-cards：博物館「🃏 卡牌收藏櫃」（#cards，2026-12-19）
   - 資料：資料 repo 的 cards 集合 → 匯出成 const CD=[...]（照片在網站 cards/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp）
     欄位：id n(卡名) f/b(正面/背面照) x(實拍照，選填) set(系列) no(卡號) lang(語言) rar(稀有度)
           kind(raw 一般／slab 鑑定／promo 特典／pack 未開封卡包／frame 卡框展示組) inc(卡框裡的卡，一行一張) holo(none／holo 閃卡／rev 反閃／full 全圖) gco/gr(鑑定公司／分數)
           clear('1' 透明卡：照片是有透明的 png，透出後面的展示櫃，2026-12-25) land('1' 橫式卡：88:63 橫放；'2' 窄版卡：54:85 直放，信用卡大小，2026-12-25) src(特典來源) who(l/n/b) got(入手日) info(卡片資訊：繪師、版本、標誌)
   - 版面：木框玻璃展示櫃格子；點一張卡打開檢視窗，滑鼠移動、手指拖曳或手機陀螺儀讓卡片傾斜反光，↻ 翻面看背面
   - 展示櫃與卡背都是伍輪自己的樣式，不模仿任何卡牌遊戲的官方外觀；卡片照片照原樣顯示
   - 上方四個藏品分頁：🃏 卡片（一般＋特典）／🏅 鑑定卡／📦 卡包／🖼 卡框展示組（整組實拍照原比例，可翻面），篩選和搜尋只作用在目前分頁（2026-12-20）
   - 📒 卡冊分頁（2026-12-21）：const CB 有卡冊時多一個分頁，畫面由 fw-binders.js（FWbinders.show）負責；
     切到卡冊時 #cdroom 加 cb-on，藏起篩選列和展示櫃
   - ?mock=true 或 ?cdemo=1 且沒有資料時，用內建示範卡
   - 分享網址（2026-12-31）：?card=<id> 一張卡；?csec／cq／call／cf_*／csort 分頁、關鍵字、全部一起看、篩選、排序；?desk=<id,id,id>&dn&dt 展桌。
     都要在 #cards（或沒有 # 分頁）才生效；離開卡牌櫃時 fw-tidy.js 會把它們從網址拿掉
   - 2026-12-22：卡牌資料從首頁搬到 cards/cd.json（首頁的 const CD 是空的），打開 #cards、帶 ?card=、或搜尋時才下載。
     首頁的 const CD 有資料時（舊版匯出）照舊直接用 */
// 展桌只記公開識別碼，不變更卡片或卡冊的原始資料。
// 2026-12-25 以前，識別碼超過 40 個字的卡在網站上只留前 40 個字；舊的分享連結和展桌紀錄要認得出來
const fwCardId=(L,id)=>{if(typeof id!=='string'||id.length!==40||L.some(c=>c.id===id))return id;const m=L.filter(c=>c.id.startsWith(id));return m.length===1?m[0].id:id};
// 分享：手機叫出系統分享，電腦複製網址，按鈕短暫顯示「已複製」
async function fwCardShare(b,title,url){
  try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title,url});return}
    await navigator.clipboard.writeText(url);b.dataset.t??=b.textContent;b.textContent='✅ 已複製';setTimeout(()=>{b.textContent=b.dataset.t},1800)}
  catch(x){if(x?.name!=='AbortError')prompt('請手動複製',url)}
}
const fwCardURL=q=>{const u=new URL(location.href.split('#')[0].split('?')[0]);for(const [k,v] of Object.entries(q))if(v!=null&&v!=='')u.searchParams.set(k,v);u.hash='cards';return u.href};
function fwCreateCardExhibit(box,L,E,IMG){
  const key='fw.cards.exhibit.v1',themes=['#302958','#70233b','#ffedc9'];
  const desk=box.querySelector('.cd-desk'),list=desk.querySelector('.cd-order');
  const title=desk.querySelector('input'),poster=desk.querySelector('canvas'),save=desk.querySelector('[data-save]');
  const notice=desk.querySelector('[role=status]'),counter=box.querySelector('[data-count]');
  const items=new Map(L.map(c=>[c.id,c]));
  let ids=[],theme=0,pending='',turn=0,drag=-1,guest=false;  // guest：正在看朋友分享的展桌，不能改、也不寫進自己的紀錄
  const books=()=>{for(const b of window.FWbinders?.list()||[])items.set(b.id,{...b,f:b.cv,kind:'book'})};
  const persist=()=>{if(guest)return;try{localStorage.setItem(key,JSON.stringify({ids,theme,name:title.value}))}catch{}};
  const has=id=>ids.includes(id);
  // 同名的卡很多，要連系列和卡號一起唸；有沒有放上由 aria-pressed 表示，名稱不跟著變
  const lbl=c=>'放上展桌：'+[c.n,c.set,c.no,c.rar,c.kind==='slab'?[c.gco,c.gr].filter(Boolean).join(' '):'',c.kind==='pack'?'卡包':c.kind==='frame'?'卡框':c.kind==='promo'?'特典':''].filter(Boolean).join('，');
  function update(){
    counter.textContent=ids.length+'/3';
    for(const b of box.querySelectorAll('[data-pick]')){
      const on=has(b.dataset.pick);
      b.setAttribute('aria-pressed',String(on));
      b.textContent=b.classList.contains('cd-add')?(on?'✓':'＋'):(on?'✓ 已放上展桌':'＋ 放上展桌');
    }
  }
  function restore(){
    try{
      const r=JSON.parse(localStorage.getItem(key));
      if(!r||!Array.isArray(r.ids))return;
      books();
      ids=[...new Set(r.ids.map(x=>fwCardId(L,x)))].filter(id=>items.has(id)).slice(0,3);
      theme=Number.isInteger(r.theme)&&themes[r.theme]?r.theme:0;
      title.value=typeof r.name==='string'?r.name.slice(0,18):'';
    }catch{}
    update();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restore,{once:true});else queueMicrotask(restore);
  const add=(c,compact=true)=>`<button type="button" class="${compact?'cd-add':'btn'}" data-pick="${E(c.id)}" aria-label="${E(lbl(c))}" aria-pressed="${has(c.id)}">${compact?(has(c.id)?'✓':'＋'):(has(c.id)?'✓ 已放上展桌':'＋ 放上展桌')}</button>`;
  const art=c=>IMG(c?.f,'t');
  const images=new Map();
  // 四張合起來的卡：先把四張拼到同一塊畫布，再當成一張圖用
  async function preload(c){
    if(!c?.pt)return load(c);
    const A=await Promise.all(c.pt.map(load));if(A.includes(null))return null;
    const w=A[0].naturalWidth,h=A[0].naturalHeight,cv=document.createElement('canvas'),x=cv.getContext('2d');
    cv.width=cv.naturalWidth=w*2;cv.height=cv.naturalHeight=h*2;
    A.forEach((im,i)=>x.drawImage(im,i%2*w,(i>>1)*h,w,h));return cv;
  }
  function load(c){
    const url=art(c);if(!url)return Promise.resolve(null);
    if(!images.has(url)){
      const im=new Image();im.crossOrigin='anonymous';
      images.set(url,new Promise(resolve=>{
        const timeout=setTimeout(()=>resolve(null),8000);
        im.onload=()=>{clearTimeout(timeout);resolve(im)};
        im.onerror=()=>{clearTimeout(timeout);resolve(null)};im.src=url;
      }));
    }
    return images.get(url);
  }
  // 預覽和下載共用同一塊畫布。缺照片的館藏以展牌呈現。
  function draw(){
    const ctx=poster.getContext('2d'),gold=theme===2?'#744422':'#ffdf96';
    const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    const label=(s,x,y,w,sz,c)=>{
      ctx.font='bold '+sz+'px "Noto Sans TC",sans-serif';ctx.fillStyle=c;
      ctx.textAlign='center';ctx.fillText(s,x,y,w)
    };
    rect(0,0,1440,1000,'#57321f');rect(12,12,1416,976,'#af713a');rect(24,24,1392,952,themes[theme]);
    ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.strokeRect(45,45,1350,910);
    label('✦',110,136,70,54,gold);label('✦',1330,136,70,54,gold);
    label(title.value.trim()||'我的三件小展',720,146,1080,72,gold);
    rect(50,754,1340,30,'#78401c');rect(50,754,1340,8,'#da9755');
    for(let i=0;i<3;i++){
      const x=274+i*446,c=items.get(ids[i]),im=loaded[i];
      const g=ctx.createLinearGradient(0,222,0,745);
      g.addColorStop(0,'#ffce7480');g.addColorStop(1,'#fff6cb00');
      ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x-75,219);ctx.lineTo(x+75,219);
      ctx.lineTo(x+235,742);ctx.lineTo(x-235,742);ctx.fill();
      rect(x-80,206,160,16,'#a35e27');rect(x-75,222,150,7,'#ffe4a1');
      if(im){
        const scale=Math.min(400/im.naturalWidth,478/im.naturalHeight);
        const w=im.naturalWidth*scale,h=im.naturalHeight*scale;
        ctx.save();ctx.shadowColor='#21110b99';ctx.shadowBlur=18;ctx.shadowOffsetY=9;
        ctx.drawImage(im,x-w/2,501-h/2,w,h);ctx.restore();
      }else{
        rect(x-149,288,298,430,c?(c.kind==='book'?'#374b43':'#724538'):'#0002');
        ctx.strokeStyle=gold;ctx.strokeRect(x-136,302,272,402);
        label(c?(c.kind==='book'?'卡冊':'館藏展牌'):'＋',x,470,244,40,c?'#fff':gold);
        label(c?(c.no||'FIFTH WHEEL'):'挑選藏品',x,556,242,26,c?'#fff':gold);
      }
      rect(x-195,778,390,78,'#b88b51');rect(x-190,783,380,68,'#ffebbc');
      label(c?.n||'空展位',x,828,360,32,'#352118');
    }
    label('✧   FIFTH WHEEL   ·   伍輪奇物博物館   ✧',720,919,1080,30,gold);
    poster.setAttribute('aria-label',(title.value.trim()||'我的三件小展')+'：'+ids.map(id=>items.get(id).n).join('、'));
  }
  let loaded=[];
  async function paint(){
    const t=++turn;
    loaded=[];draw();save.disabled=true;
    const pics=await Promise.all(ids.map(id=>preload(items.get(id))));
    if(t!==turn)return;
    loaded=pics;draw();
    save.disabled=ids.length!==3||!!pending;
    notice.textContent=guest?'這是朋友分享的展桌，你自己的展桌還在':pending?'展桌已滿，請選擇要替換的藏品':ids.length<3?'再挑 '+(3-ids.length)+' 件就能下載紀念展卡':pics.includes(null)?'未載入的圖片會以展牌呈現':'已集齊三件，可拖曳調整順序';
  }
  function refresh(){
    desk.querySelectorAll('[data-tone]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tone===theme)));
    list.innerHTML=ids.map((id,i)=>{
      const c=items.get(id);
      return `<li data-at="${i}" draggable="${!pending&&!guest}">${c.f?`<img alt="" src="${E(art(c))}">`:'▤'}<b>${E(c.n)}</b>${guest?'':pending?
        `<button type="button" data-do="replace">替換</button>`:
        `<button type="button" data-do="up" aria-label="上移${E(c.n)}" ${i?'':'disabled'}>↑</button><button type="button" data-do="down" aria-label="下移${E(c.n)}" ${i<ids.length-1?'':'disabled'}>↓</button><button type="button" data-do="remove" aria-label="移除${E(c.n)}">×</button>`}</li>`
    }).join('');
    desk.querySelector('[data-return]').textContent=guest?'逛卡牌收藏櫃':pending?'取消替換':'返回選件';
    desk.querySelector('[data-send]').disabled=!ids.length||!!pending;
    title.readOnly=guest;desk.querySelector('h3').textContent=guest?'朋友的三件小展':'我的三件小展';desk.querySelector('.cd-tones').hidden=guest;
    paint();
  }
  function show(id=''){
    books();pending=id;images.clear();refresh();desk.showModal();
  }
  // 朋友分享的展桌：關掉之後換回自己的
  function visit(q){
    books();const g=[...new Set(q.get('desk').split(',').map(x=>fwCardId(L,x)))].filter(id=>items.has(id)).slice(0,3);
    if(!g.length)return;
    guest=true;ids=g;const t=+q.get('dt');theme=themes[t]?t:0;title.value=(q.get('dn')||'').slice(0,18);show();
  }
  const changed=()=>{update();persist();if(desk.open)refresh()};
  box.addEventListener('click',e=>{
    const b=e.target.closest('[data-pick]');
    if(!b)return;
    const id=b.dataset.pick;
    if(!items.has(id))books();
    if(!items.has(id))return;
    if(has(id))ids=ids.filter(x=>x!==id);
    else if(ids.length===3){show(id);return}
    else ids.push(id);
    changed();
  });
  function move(i,j){
    if(i<0||j<0||i>=ids.length||j>=ids.length||pending)return;
    ids.splice(j,0,ids.splice(i,1)[0]);changed();
    list.children[j].querySelector('button:not(:disabled)')?.focus();
  }
  list.addEventListener('dragstart',e=>{
    const li=e.target.closest('[data-at]');if(!li||pending)return;
    drag=+li.dataset.at;e.dataTransfer.setData('text/plain',String(drag));
  });
  list.addEventListener('dragover',e=>{if(drag>=0)e.preventDefault()});
  list.addEventListener('drop',e=>{
    e.preventDefault();const li=e.target.closest('[data-at]');if(li)move(drag,+li.dataset.at);drag=-1;
  });
  list.addEventListener('dragend',()=>{drag=-1});
  title.addEventListener('input',()=>{draw();persist()});
  desk.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    if(b.hasAttribute('data-return')){desk.close();return}
    if(b.hasAttribute('data-send')){fwCardShare(b,(title.value.trim()||'我的三件小展')+'｜伍輪卡牌收藏櫃',fwCardURL({desk:ids.join(','),dn:title.value.trim(),dt:theme||''}));return}
    if(b.hasAttribute('data-tone')){theme=+b.dataset.tone;persist();refresh();return}
    if(b.hasAttribute('data-save')){
      try{poster.toBlob(blob=>{
        if(!blob){notice.textContent='無法產生圖片，請稍後再試';return}
        const a=document.createElement('a');a.download='伍輪_三件小展.png';a.href=URL.createObjectURL(blob);
        a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
      })}catch{notice.textContent='這張圖無法匯出，請更換藏品後重試'}
      return;
    }
    const i=+b.closest('[data-at]').dataset.at;
    if(b.dataset.do==='remove'){ids.splice(i,1);changed()}
    else if(b.dataset.do==='replace'){ids[i]=pending;pending='';changed()}
    else move(i,i+(b.dataset.do==='up'?-1:1));
  });
  desk.addEventListener('close',()=>{pending='';turn++;loaded=[];images.clear();if(guest){guest=false;ids=[];theme=0;title.value='';restore()}});
  box.querySelector('[data-desk]').addEventListener('click',()=>show());
  return {add,update,visit};
}

const FWcardsInit=()=>{
  const box=document.getElementById('cdroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  // 卡片照片放在 GitHub Pages（英文版 en/ 也讀得到）
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('cards/')?GHV+p:p;
  const RM=matchMedia('(prefers-reduced-motion:reduce)');
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
  const KN={raw:'一般',slab:'鑑定',promo:'特典',pack:'卡包',frame:'卡框'};
  // 分頁：每個分頁收哪些類型、計數單位
  const SEC=[{k:'card',n:'🃏 卡片',ks:['raw','promo'],u:'張'},{k:'slab',n:'🏅 鑑定卡',ks:['slab'],u:'張'},{k:'pack',n:'📦 卡包',ks:['pack'],u:'包'},{k:'frame',n:'🖼 卡框展示組',ks:['frame'],u:'組'}];
  const incs=c=>String(c.inc||'').split('\n').map(x=>x.trim()).filter(Boolean);
  const secOf=c=>SEC.find(s=>s.ks.includes(c.kind));
  const HN={none:'',holo:'閃卡',rev:'反閃',full:'全圖閃'};
  const demo=()=>{const svg=(a,b,t)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 630 880"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="630" height="880" rx="30" fill="#f3ead8"/><rect x="34" y="34" width="562" height="812" rx="18" fill="url(#g)"/><rect x="64" y="120" width="502" height="380" rx="10" fill="#fff" opacity=".35"/><circle cx="315" cy="310" r="120" fill="#fff" opacity=".55"/><text x="64" y="96" font-family="sans-serif" font-size="44" font-weight="700" fill="#1b1410">${t}</text><rect x="64" y="540" width="502" height="250" rx="10" fill="#fff" opacity=".5"/><text x="315" y="680" text-anchor="middle" font-family="sans-serif" font-size="34" fill="#1b1410" opacity=".6">DEMO CARD</text></svg>`);
    return [
      {id:'cd1',n:'示範閃卡 A',f:svg('#ffd23f','#ff7a59','示範閃卡 A'),set:'示範系列 第 1 彈',no:'012/100',lang:'日文',rar:'SR',kind:'raw',holo:'holo',who:'l',got:'2026-11-02',info:'繪師：示範繪師'},
      {id:'cd2',n:'示範鑑定卡',f:svg('#9fe3b0','#2f7a8c','示範鑑定卡'),set:'示範系列 第 1 彈',no:'101/100',lang:'日文',rar:'SAR',kind:'slab',holo:'full',gco:'PSA',gr:'10',who:'n',got:'2026-10-18'},
      {id:'cd3',n:'示範特典卡',f:svg('#b7b8ff','#6a1fe0','示範特典卡'),set:'活動特典',no:'P-001',lang:'中文',rar:'PR',kind:'promo',holo:'rev',src:'2026 台北卡牌展入場禮',who:'b',got:'2026-09-30'},
      {id:'cd4',n:'示範普卡',f:svg('#ffb0b0','#c0563b','示範普卡'),set:'示範系列 第 2 彈',no:'033/090',lang:'英文',rar:'C',kind:'raw',holo:'none',who:'l',got:'2026-08-14'},
      {id:'cd5',n:'示範全圖卡',f:svg('#83fff7','#7894ff','示範全圖卡'),set:'示範系列 第 2 彈',no:'095/090',lang:'日文',rar:'AR',kind:'raw',holo:'full',who:'n',got:'2026-12-01'},
      {id:'cd6',n:'示範鑑定卡 B',f:svg('#f6eedd','#bfb29d','示範鑑定卡 B'),set:'示範系列 第 2 彈',no:'001/090',lang:'英文',rar:'R',kind:'slab',holo:'holo',gco:'BGS',gr:'9.5',who:'l',got:'2026-07-20'},
      {id:'cd7',n:'示範擴充包',f:svg('#ffd6f0','#a33ea1','示範擴充包'),set:'示範系列 第 3 彈',lang:'日文',kind:'pack',qty:3,who:'b',got:'2026-12-10'},
      {id:'cd8',n:'示範特典包',f:svg('#d8f5ff','#2f7ac0','示範特典包'),set:'活動特典',lang:'中文',kind:'pack',who:'l',got:'2026-11-20'},
      {id:'cd9',n:'示範橫式卡',f:svg('#ffe9a8','#3f8a5c','示範橫式卡'),set:'示範系列 第 3 彈',no:'050/090',lang:'英文',rar:'R',kind:'raw',land:'1',holo:'none',who:'l',got:'2026-12-05'}]};
  const SRC=(typeof CD!=='undefined'&&Array.isArray(CD))?CD:[];
  const L=(SRC.length?SRC:(/[?&](mock=true|cdemo=1)\b/.test(location.search)?demo():[])).filter(c=>c&&c.n).map(c=>({...c,f:fx(c.f),b:fx(c.b),x:fx(c.x),kind:KN[c.kind]?c.kind:'raw',holo:c.kind!=='pack'&&c.kind!=='frame'&&c.holo in HN?c.holo:'none'}));
  if(!L.length){box.innerHTML='<p class="small">卡牌櫃整理中，第一批收藏很快就會上架！</p>';return}

  // V-UNION：四張拼成一幅圖的卡。同卡名、系列、語言，而且四張卡號連著，就合成一張大卡展示（2026-12-26）
  // UN：四張裡任一張的識別碼 → 合起來的那張（識別碼沿用左上那張，分享連結和展桌才通用）
  const UN=new Map();
  {const G=new Map(),mm=c=>/^(.*?)(\d+)(\/\d+)?$/.exec(String(c.no||'').trim())||[],nn=c=>+mm(c)[2]||0;   // 卡號「S8bF 056/184」取 056
    for(const c of L)if(/V-?UNION/i.test(c.n)&&c.f&&nn(c)&&(c.kind==='raw'||c.kind==='promo')){const k=[c.n,c.set,c.lang,c.kind].join('|');G.set(k,[...(G.get(k)||[]),c])}
    for(const A of G.values()){A.sort((a,b)=>nn(a)-nn(b));
      for(let i=0;i+3<A.length;){const pt=A.slice(i,i+4);if(!pt.every((c,j)=>nn(c)===nn(pt[0])+j)){i++;continue}
        const no=pt.map(c=>mm(c)[2]),by=/繪師：[^；。]+/.exec(pt.map(c=>c.info||'').join('；'));
        const u={...pt[0],pt,no:mm(pt[0])[1]+no[0]+'～'+no[3]+(mm(pt[0])[3]||''),info:`四張拼成一幅圖：左上 ${no[0]}、右上 ${no[1]}、左下 ${no[2]}、右下 ${no[3]}${by?'；'+by[0]:''}`};
        pt.forEach(c=>UN.set(c.id,u));i+=4}}}
  // 清單裡有四張的任何一張，就換成合起來的那張（只出現一次）
  const fold=A=>[...new Set(A.map(c=>UN.get(c.id)||c))];

  // ---------- 一張卡（格子小卡和檢視窗大卡共用） ----------
  const quad=(A,k,big)=>`<div class="cdu">${A.map(p=>p[k]?`<img ${big?`src="${E(IMG(p[k],'f'))}"`:IMGA(E(p[k]),'(max-width:760px) 24vw, 100px')+' loading="lazy"'} alt="${E(p.n)} ${E(p.no)}${k==='b'?' 背面':''}" decoding="async">`:'<div class="cdbk"><b>FIFTH<br>WHEEL</b></div>').join('')}</div>`;
  const back=c=>c.pt?quad([1,0,3,2].map(i=>c.pt[i]),'b',1):c.b?`<img src="${E(IMG(c.b,'f'))}" alt="${E(c.n)} 背面" decoding="async">`
    :`<div class="cdbk" aria-label="卡背"><b>FIFTH<br>WHEEL</b><span>伍輪收藏</span></div>`;
  // 列表照片實際顯示多寬：多張的卡框橫跨兩格，照一般卡的寬度挑圖會拿到小縮圖，放大就糊
  const SZ=c=>c.kind==='frame'&&incs(c).length>1?'(max-width:760px) 72vw, 490px':'(max-width:760px) 30vw, 180px';
  const front=(c,big)=>c.pt?quad(c.pt,'f',big):c.f?(big?`<img src="${E(IMG(c.f,'f'))}" alt="${E(c.n)}" decoding="async">`:`<img ${IMGA(E(c.f),SZ(c))} alt="${E(c.n)}" loading="lazy" decoding="async">`)
    :`<div class="cdph"><b data-noi18n>${E(c.n)}</b><span>照片準備中</span></div>`;
  const grade=c=>c.kind==='slab'?[c.gco,c.gr].filter(Boolean).join(' '):'';
  const label=(c,side)=>c.kind!=='slab'?'':`<div class="cdlab"><div><b>${E(c.gco||'鑑定')}</b><small>${E(side?'CERTIFIED':[c.set,c.no].filter(Boolean).join('・'))}</small><span>${E(c.n)}</span></div>${c.gr?`<em>${E(c.gr)}</em>`:''}</div>`;
  // 透明卡（透卡）：照片透明的地方直接看到後面；彩虹箔用同一張照片當遮罩，只出現在有印刷的地方
  const isClear=c=>c.clear==='1'&&c.kind!=='pack'&&c.kind!=='frame';
  // 去背的卡包和卡框（照片是 png）：照原本的外形顯示，後面看得到展示櫃
  const isCut=c=>(c.kind==='pack'||c.kind==='frame')&&/\.png(?:$|[?#])/i.test(c.f||'');
  // 橫式卡：只有一般卡和特典卡可以橫放
  const isLand=c=>c.land==='1'&&(c.kind==='raw'||c.kind==='promo');
  // 窄版卡（54:85，信用卡大小）：照原比例顯示，不壓寬成 63:88
  const isSlim=c=>c.land==='2'&&(c.kind==='raw'||c.kind==='promo');
  // 格子小卡不放反光／彩虹箔圖層：近千張卡每張都疊混色圖層，iPhone 會因記憶體不足關掉分頁（2026-12-21）
  const face=(c,side,big)=>`<div class="cdface${side?' bk':''}">${label(c,side)}<div class="cdwin">${side?back(c):front(c,big)}${big&&!side?`<i class="cdfoil"${isClear(c)&&c.f?` style="--cdm:url('${E(new URL(IMG(c.f,'f'),document.baseURI).href)}')"`:''}></i>`:''}${big?`<i class="cdglare"${isCut(c)&&(side?c.b:c.f)?` style="--cdm:url('${E(new URL(IMG(side?c.b:c.f,'f'),document.baseURI).href)}')"`:''}></i>`:''}</div></div>`;
  // 依卡牌識別碼選擇實拍校準材質；沒有個別設定的收藏維持通用閃卡。
  const FOIL_FX=Object.freeze({
    cd_pokemon_jp_m6a_160_103:'fx-pkmn',
    cd_ws_jp_sfn_s136_074r:'fx-ws-rrr'
  });
  const foilFX=c=>c.f&&c.holo!=='none'&&Object.prototype.hasOwnProperty.call(FOIL_FX,c.id)?' '+FOIL_FX[c.id]:'';
  // 卡包沒有背面照就不翻面
  const canFlip=c=>(c.kind!=='pack'&&c.kind!=='frame')||!!c.b;
  const cardHTML=(c,big)=>`<div class="cdk${c.kind==='slab'?' slab':c.kind==='pack'?' pack':c.kind==='frame'?' frame':''} h-${c.holo}${isClear(c)?' clear':''}${isCut(c)?' cut':''}${isLand(c)?' land':''}${isSlim(c)?' slim':''}${c.pt?' union':''}${foilFX(c)}"><div class="cdin">${face(c,0,big)}${big&&canFlip(c)?face(c,1,big):''}</div></div>`;

  // ---------- 篩選 ----------
  const IN=s=>L.filter(c=>secOf(c)===s);
  const SECS=SEC.filter(s=>IN(s).length);
  const F={sec:SECS[0].k,set:'',rar:'',kind:'',who:'',cnt:'',sort:'shelf',q:'',ids:null,all:false};
  // ids：跨分頁的搜尋結果（全站搜尋的「看全部」、或分頁裡按「全部一起看」），有值時不管分頁和篩選
  // all：進了「全部一起看」之後，改關鍵字仍然找全部，直到點分頁
  // 卡框依框內張數分類（框內卡片一行一張；四張含以上）
  const ncnt=c=>Math.min(incs(c).length,4);const CNTN=['','單張','兩張','三張','四張'];
  const cntChips=A=>`<div class="cdchips" role="group" aria-label="框內張數"><button type="button" class="chip" data-cc="cnt" data-v="" aria-pressed="true">全部張數</button>${[1,2,3,4].map(k=>{const n=A.filter(c=>ncnt(c)===k).length;if(!n)return "";return `<button type="button" class="chip" data-cc="cnt" data-v="${k}" aria-pressed="false"${n?'':' disabled'}>${CNTN[k]}<small> ${n}</small></button>`}).join('')}</div>`;
  const cur$=()=>SEC.find(s=>s.k===F.sec);
  const uniq=(A,k)=>[...new Set(A.map(c=>c[k]).filter(Boolean))];
  // 名稱搜尋：卡名／系列／卡號，不分大小寫、全形半形
  const nq=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  const hit=c=>!F.q||[c.n,c.set,c.no,c.inc].some(v=>nq(v).includes(F.q));
  const sel=(k,lab,opts)=>opts.length>1?`<label class="cdsel"><span>${lab}</span><select data-cf="${k}"><option value="">全部</option>${opts.map(o=>`<option value="${E(o)}">${E(o)}</option>`).join('')}</select></label>`:'';
  const chips=(k,lab,opts,nm)=>opts.length>1?`<div class="cdchips" role="group" aria-label="${lab}"><button type="button" class="chip" data-cc="${k}" data-v="" aria-pressed="true">全部${lab}</button>${opts.map(o=>`<button type="button" class="chip" data-cc="${k}" data-v="${E(o)}" aria-pressed="false">${E(nm[o]||o)}</button>`).join('')}</div>`:'';
  const one=c=>Number.isSafeInteger(+c.qty)&&+c.qty>=1?Math.min(+c.qty,9999):1;
  const qty=c=>c.pt?c.pt.reduce((s,p)=>s+one(p),0):one(c);
  // 列表上的「×N」：合起來的卡算有幾組
  const sets=c=>c.pt?Math.min(...c.pt.map(one)):one(c);
  const count=cards=>cards.reduce((s,c)=>s+qty(c),0);

  // 卡冊數（資料行 CB 在 CD 前面；示範模式有三本示範卡冊）
  const NB=(typeof CB!=='undefined'&&Array.isArray(CB)?CB.filter(b=>b&&b.n).length:0)||(!SRC.length&&L.length?3:0);
  // 六幅透明小圖共用一張圖檔，從前台腳本位置解析，兼容子目錄部署。
  const assets=new URL('../assets/',document.querySelector('script[src*="app/"]')?.src||GHV+'app/cards.js');
  const texture=(key,file)=>box.style.setProperty('--cd-'+key,`url("${new URL(file,assets).href}")`);
  texture('icons','card-cabinet-stars-v1.png');
  texture('panel','cabinet/panel.jpg');
  for(const part of ['crown','cornice','crest','posts','shelf','ends','diamond']){
    texture(part,'cabinet/'+part+'.png');
  }
  const icon=k=>k==='dice'
    ?`<svg aria-hidden="true" class="cd-icon" viewBox="0 0 24 24" fill="none" stroke="#352313" stroke-linejoin="round" stroke-width="1.35"><path fill="#fff7e9" d="M2 6l10-5 10 5v12l-10 5-10-5z"/><path fill="#e8be81" d="M2 6l10 5v12L2 18z"/><path d="M12 11l10-5"/><path stroke-width="2.4" d="M5 11h1m2 5h1m6 2h1m2-6h1"/><circle cx="12" cy="6" r="1.65" fill="#c8462a" stroke="none"/></svg>`
    :`<span aria-hidden="true" class="cd-art cd-art-${k}"></span>`;
  const tabTitle=(k,n,num,u)=>`${icon(k)}<span>${n}<small>${num.toLocaleString('en-US')} ${u}</small></span>`;
  const tabs=SECS.length>1||NB?`<div class="cdtabs" role="tablist" aria-label="收藏分類">${SECS.map(s=>`<button type="button" role="tab" class="cdtab" data-sec="${s.k}" aria-selected="${s.k===F.sec}">${tabTitle(s.k,s.n.split(' ')[1],count(IN(s)),s.u)}</button>`).join('')}${NB?`<button type="button" role="tab" class="cdtab" data-cbtab aria-selected="false">${tabTitle('book','卡冊',NB,'本')}</button>`:''}</div>`:'';
  box.innerHTML=`<div class="cd-top">
      <h2>${icon('cabinet')}卡牌收藏櫃</h2>
      <button type="button" class="cd-action cd-dice" aria-label="隨機賞一件" title="隨機賞一件">${icon('dice')}<span>隨機賞一件</span></button>
      <button type="button" class="cd-action" data-desk><span>我的</span>展桌 <b data-count aria-live="polite">0/3</b></button>
    </div>
    <dialog class="cd-desk" aria-label="我的三件小展">
      <div class="cd-heading"><h3>我的三件小展</h3><button type="button" class="cd-action" data-return>返回選件</button></div>
      <div class="cd-editor"><canvas width="1440" height="1000" role="img"></canvas>
        <div class="cd-options"><label>展覽名稱<input type="text" maxlength="18" placeholder="我的三件小展" autocomplete="off"></label>
          <div class="cd-tones">展牆顏色${['珞珞深藍紫','諾琳深酒紅','奶油白'].map((n,i)=>`<button type="button" data-tone="${i}" title="${n}" aria-label="${n}"></button>`).join('')}</div>
          <strong>展品順序</strong><ol class="cd-order"></ol>
          <small role="status"></small><button type="button" class="cd-action" data-save disabled>↓ 下載紀念展卡</button><button type="button" class="cd-action" data-send disabled>🔗 分享展桌</button>
        </div>
      </div>
    </dialog>
    ${tabs}<p class="cdsum" aria-live="polite"></p>
    <div class="cdbar"><label class="cdq"><span aria-hidden="true">🔎</span><input type="search" data-cq placeholder="搜尋卡名、系列或卡號" aria-label="搜尋名稱" autocomplete="off" enterkeyhint="search"></label><button type="button" class="cd-action cd-filter" aria-expanded="false">篩選</button><div class="cdflt"></div><div class="cdsels"><label class="cdsel"><span>排序</span><select data-cf="sort"><option value="shelf">櫃子順序</option>${L.some(c=>c.got)?'<option value="new">最新入手</option><option value="old">最早入手</option>':''}<option value="name">名稱</option></select></label></div></div>
    <div class="cdcab"><div class="cdgrid" id="cdgrid"></div></div>
    <dialog class="cddlg" id="cddlg" aria-label="卡牌檢視"><div class="cdview" id="cdview"></div></dialog>`;
  const grid=box.querySelector('#cdgrid'),dlg=box.querySelector('#cddlg'),view=box.querySelector('#cdview');
  let shown=[],remaining=[];
  // 原本的圖源說明與操作方式保留在收藏櫃下方，首屏直接展示卡圖。
  const host=box.parentElement;
  host.querySelector('h2')?.remove();host.querySelector('.mdiv')?.remove();host.querySelector('h3')?.remove();
  for(const p of host.querySelectorAll(':scope > p'))host.appendChild(p);
  const exhibit=fwCreateCardExhibit(box,L.map(c=>UN.get(c.id)?.id===c.id?UN.get(c.id):c),E,IMG);
  const filter=box.querySelector('.cd-filter'),dice=box.querySelector('.cd-dice');
  filter.addEventListener('click',()=>{
    const expanded=box.querySelector('.cdbar').classList.toggle('expanded');
    filter.setAttribute('aria-expanded',String(expanded));
  });
  dice.addEventListener('click',()=>{
    if(!remaining.length)remaining=shown.map((c,i)=>c.f?i:-1).filter(i=>i>=0);
    if(remaining.length)open(remaining.splice(Math.floor(Math.random()*remaining.length),1)[0]);
  });
  const sumQ=box.querySelector('.cdsum').appendChild(document.createElement('span'));
  box.querySelector('[data-cq]').addEventListener('input',e=>{F.q=nq(e.target.value);if(F.all&&F.q)wide(L.filter(c=>secOf(c)&&hit(c)).map(c=>c.id));else if(F.ids)leave();render()});
  // 分享現在看到的樣子：分頁、關鍵字、篩選、排序；什麼都沒選就回傳空字串（頁尾改用卡牌介紹頁的網址）
  const FK=['kind','who','cnt','set','rar','gco','gr'];
  const shareURL=()=>{if(cbOn())return fwCardURL({csec:'book'});
    const q={cq:qi.value.trim(),csort:F.sort==='shelf'?'':F.sort};
    if(F.ids)q.call=1;else{if(F.sec!==SECS[0].k)q.csec=F.sec;for(const k of FK)q['cf_'+k]=F[k]}
    return Object.values(q).some(Boolean)?fwCardURL(q):''};
  sumQ.addEventListener('click',e=>{const sb=e.target.closest('[data-cshare]');if(sb){fwCardShare(sb,(qi.value.trim()||'卡牌收藏櫃')+'｜伍輪卡牌收藏櫃',shareURL());return}if(e.target.closest('[data-call]'))showIds(L.filter(c=>secOf(c)&&hit(c)).map(c=>c.id),qi.value.trim())});
  // 換分頁時重畫這個分頁自己的篩選（類型、收藏者、系列、稀有度）
  const flt=box.querySelector('.cdflt'),qi=box.querySelector('[data-cq]');
  const bar=()=>{const A=IN(cur$());Object.assign(F,{set:'',rar:'',kind:'',who:'',cnt:'',gco:'',gr:''});
    flt.innerHTML=`${F.sec==='card'?chips('kind','類型',uniq(A,'kind'),KN):''}${F.sec==='frame'?cntChips(A):''}${chips('who','收藏者',uniq(A,'who'),WN)}<div class="cdsels">${sel('set','系列',uniq(A,'set'))}${F.sec==='slab'?sel('gco','機構',uniq(A,'gco'))+sel('gr','分數',uniq(A,'gr').map(String).sort((a,b)=>b-a)):''}${F.sec==='card'||F.sec==='slab'?sel('rar','稀有度',uniq(A,'rar')):''}</div>`;
    grid.classList.toggle('fr',F.sec==='frame');
    qi.placeholder=F.sec==='frame'?'搜尋卡框或框裡的卡名':F.sec==='pack'?'搜尋卡包名稱或系列':'搜尋卡名、系列或卡號'};
  const tabSel=()=>box.querySelectorAll('.cdtab').forEach(x=>x.setAttribute('aria-selected',!F.ids&&x.dataset.sec===F.sec));
  const leave=()=>{F.ids=null;bar();tabSel()};
  const wide=ids=>{F.ids=new Set(ids);flt.innerHTML='';grid.classList.remove('fr');qi.placeholder='搜尋卡名、系列或卡號';tabSel()};
  const showIds=(ids,raw)=>{if(cbOn()){dice.hidden=false;box.classList.remove('cb-on');window.FWbinders?.hide()}
    qi.value=raw||'';F.q=nq(raw);F.all=true;wide(ids);render()};
  const render=()=>{
    shown=fold(F.ids?L.filter(c=>F.ids.has(c.id)):IN(cur$()).filter(c=>(!F.set||c.set===F.set)&&(!F.rar||c.rar===F.rar)&&(!F.kind||c.kind===F.kind)&&(!F.who||c.who===F.who)&&(!F.cnt||ncnt(c)===+F.cnt)&&(!F.gco||c.gco===F.gco)&&(!F.gr||String(c.gr)===F.gr)&&hit(c)));
    grid.dataset.section=F.ids?'all':F.sec;
    const filtered=FK.filter(k=>F[k]).length,SB=' <button type="button" class="chip" data-cshare>🔗 分享結果</button>';
    filter.textContent=filtered?'篩選 '+filtered:'篩選';
    dice.disabled=!shown.some(c=>c.f);remaining=[];
    if(F.sort==='shelf'&&F.sec==='pack'&&!F.ids)shown.sort((a,b)=>Number(!a.f)-Number(!b.f));
    if(F.sort==='new')shown.sort((a,b)=>String(b.got||'').localeCompare(String(a.got||'')));
    else if(F.sort==='old')shown.sort((a,b)=>String(a.got||'9999').localeCompare(String(b.got||'9999')));
    else if(F.sort==='name')shown.sort((a,b)=>String(a.n).localeCompare(String(b.n),'zh-Hant'));
    // 分批畫格子：先畫 PAGE 張，按「再顯示」才補，這樣捲得到頁尾（全部一次畫，iPhone 會記憶體不足）
    lim=PAGE;drawn=0;grid.innerHTML=shown.length?'':window.FWnone('cards',F.q);more();
    if(F.ids){sumQ.innerHTML=`<span>所有分頁找到 ${shown.length} 筆</span>${F.q&&shown.length?SB:''}`;return}
    const more$=F.q?L.filter(c=>secOf(c)&&secOf(c)!==cur$()&&hit(c)).length:0;
    sumQ.innerHTML=F.q||filtered?`找到 ${count(shown)} ${cur$().u}（${shown.length} 款）${more$?`，其他分頁還有 ${more$} 筆 <button type="button" class="chip" data-call>全部一起看</button>`:''}${shown.length?SB:''}`:''};
  const cell=(c,i)=>`<div class="cd-slot${c.kind==='frame'&&incs(c).length>1?' wide':''}"><div class="cd-piece"><button type="button" class="cdcell" data-i="${i}" aria-label="${E(c.n)}${c.set?'，'+E(c.set):''}${c.no?'，'+E(c.no):''}${c.rar?'，'+E(c.rar):''}${grade(c)?'，'+E(grade(c)):''}">${cardHTML(c,0)}<span class="cdcap"><b data-noi18n>${E(c.n)}${sets(c)>1?' ×'+sets(c):''}</b><span>${(c.kind==='frame'?[incs(c).length?incs(c).length+' 張卡':'',c.set]:c.kind==='pack'?[c.set,c.lang]:[c.no,c.rar,grade(c)||(c.pt?'4 張合體':c.kind==='promo'?'特典':'')]).filter(Boolean).map(E).join('・')}</span></span></button>${exhibit.add(c)}</div></div>`;
  const PAGE=innerWidth>760?48:24;let lim=0,drawn=0;
  const tail=box.querySelector('.cdcab').appendChild(document.createElement('div'));tail.className='cdmore';
  function more(){
    const to=Math.min(shown.length,Math.max(lim,drawn));
    if(to>drawn){grid.insertAdjacentHTML('beforeend',shown.slice(drawn,to).map((c,k)=>cell(c,drawn+k)).join(''));drawn=to}
    tail.innerHTML=drawn<shown.length?`<button type="button" class="btn" data-more>再顯示 ${Math.min(PAGE,shown.length-drawn)} 張（還有 ${shown.length-drawn}）</button>`:''}
  const grow=()=>{if(drawn<shown.length){lim=drawn+PAGE;more()}};
  tail.addEventListener('click',e=>{if(!e.target.closest('[data-more]'))return;const n=drawn;grow();grid.querySelector(`[data-i="${n}"]`)?.focus({preventScroll:true})});
  const cbOn=()=>box.classList.contains('cb-on');
  box.querySelector('.cdtabs')?.addEventListener('click',e=>{
    if(e.target.closest('[data-cbtab]')){if(cbOn())return;box.classList.add('cb-on');box.querySelectorAll('.cdtab').forEach(x=>x.setAttribute('aria-selected',x.hasAttribute('data-cbtab')));
      if(dlg.open)dlg.close();window.FWbinders?.show(box,exhibit.add);exhibit.update();dice.hidden=true;window.FW?.sfx?.('tick');return}
    const b=e.target.closest('[data-sec]');if(!b||(b.dataset.sec===F.sec&&!cbOn()&&!F.ids))return;
    // 從卡冊回來：卡冊用過的檢視窗清單（openIn）要換回格子的清單，所以一定重畫
    if(cbOn()){dice.hidden=false;box.classList.remove('cb-on');window.FWbinders?.hide()}
    const ch=b.dataset.sec!==F.sec||!!F.ids;F.ids=null;F.all=false;F.sec=b.dataset.sec;
    box.querySelectorAll('.cdtab').forEach(x=>x.setAttribute('aria-selected',x===b));if(ch)bar();render();window.FW?.sfx?.('tick')});
  box.querySelector('.cdbar').addEventListener('change',e=>{const s=e.target.closest('[data-cf]');if(!s)return;F[s.dataset.cf]=s.value;render()});
  box.querySelector('.cdbar').addEventListener('click',e=>{const b=e.target.closest('[data-cc]');if(!b)return;F[b.dataset.cc]=b.dataset.v;
    box.querySelectorAll(`[data-cc="${b.dataset.cc}"]`).forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
  bar();render();

  // ---------- 檢視窗：傾斜、反光、翻面 ----------
  let cur=0,flip=false,gyro=null;
  // 圖片說明（2026-12-27）：很多張共用同一張卡背圖時寫清楚；另有實拍照也寫。正面是不是參考圖沒有記錄，不猜，看頁面上方的說明
  const BN=new Map();for(const c of L)if(c.b)BN.set(c.b,(BN.get(c.b)||0)+1);
  const picNote=c=>[c.b&&BN.get(c.b)>1&&c.kind!=='frame'?'背面是同款卡共用的卡背圖':'',c.x?'另有實拍照':''].filter(Boolean).join('；');
  const dl=c=>c.kind==='frame'?[['框內卡片',incs(c).join('、')],['系列',c.set],['卡號',c.no],['語言',c.lang],['稀有度',c.rar],['持有組數',qty(c)>1?qty(c)+' 組':''],['收藏者',WN[c.who]],['入手日',c.got]].filter(x=>x[1])
    :c.kind==='pack'?[['系列',c.set],['語言',c.lang],['持有包數',qty(c)+' 包'],['類型','未開封卡包'],['收藏者',WN[c.who]],['入手日',c.got]].filter(x=>x[1])
    :[['系列',c.set],['卡號',c.no],['語言',c.lang],['稀有度',c.rar],['持有張數',qty(c)+' 張'],['類型',KN[c.kind]+(HN[c.holo]?'・'+HN[c.holo]:'')],['鑑定',grade(c)],['特典來源',c.src],['收藏者',WN[c.who]],['入手日',c.got],['圖片',picNote(c)]].filter(x=>x[1]);
  const open=i=>{cur=(i+shown.length)%shown.length;flip=false;const c=shown[cur];window.FWseen?.('cards',c.id,c.n,c.f);
    view.innerHTML=`<div class="cdstage" id="cdstage"><div class="cdt" id="cdt">${cardHTML(c,1)}</div></div>
      <div class="cdinfo"><h3 data-noi18n>${E(c.n)}</h3>${c.rar||grade(c)?`<p class="cdtags">${c.rar?`<span>${E(c.rar)}</span>`:''}${grade(c)?`<span class="g">${E(grade(c))}</span>`:''}${c.kind==='promo'?'<span>特典</span>':''}</p>`:''}
        <dl>${dl(c).map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>${c.info?`<p class="cdmeta">${E(c.info)}</p>`:''}
        ${c.x?`<a class="cdx" href="${E(IMG(c.x,'f'))}" target="_blank" rel="noopener"><img ${IMGA(E(c.x),'120px')} alt="" loading="lazy">實拍照（另開視窗）</a>`:''}</div>
      <div class="cdctl">${exhibit.add(c,false)}${window.FWask?.('card',c.id)||''}<button class="btn" type="button" data-cd="prev" aria-label="上一張">‹</button>${canFlip(c)?'<button class="btn" type="button" data-cd="flip"><svg class="fwfl" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>翻面</button>':''}${c.pt?'<button class="btn" type="button" data-cd="split" aria-pressed="false">拆成四張</button>':''}${'DeviceOrientationEvent' in window&&matchMedia('(pointer:coarse)').matches?`<button class="btn" type="button" data-cd="gyro" aria-pressed="${!!gyro}">📱 傾斜手機看反光</button>`:''}<button class="btn" type="button" data-cd="next" aria-label="下一張">›</button><button class="btn" type="button" data-cd="link" title="複製這張的網址，傳給朋友可以直接打開">🔗 分享</button><button class="btn" type="button" data-cd="x">關閉</button></div>`;
    if(c.kind==='frame'){const fi=view.querySelector('#cdt .cdface:not(.bk) img');const ar=()=>{if(fi.naturalWidth)T().style.setProperty('--ar',(fi.naturalWidth/fi.naturalHeight).toFixed(3))};if(fi){fi.complete?ar():fi.addEventListener('load',ar,{once:true})}}
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}
    window.FW?.sfx?.('slide');reset()};
  const T=()=>view.querySelector('#cdt');
  const set=(px,py,on)=>{const t=T();if(!t)return;px=Math.max(0,Math.min(1,px));py=Math.max(0,Math.min(1,py));const dx=px-.5,dy=py-.5;
    t.style.setProperty('--mx',(px*100).toFixed(1)+'%');t.style.setProperty('--my',(py*100).toFixed(1)+'%');
    t.style.setProperty('--ry',(dx*(RM.matches?8:28)).toFixed(2)+'deg');t.style.setProperty('--rx',(-dy*(RM.matches?6:22)).toFixed(2)+'deg');
    t.style.setProperty('--gl',on?(.35+Math.min(1,Math.hypot(dx,dy)*1.6)*.65).toFixed(3):'0')};
  const reset=()=>{const t=T();if(!t)return;t.classList.add('rest');set(.5,.5,false);clearTimeout(reset.t);reset.t=setTimeout(()=>T()?.classList.remove('rest'),450)};
  let drag=false;
  view.addEventListener('pointerdown',e=>{const t=e.target.closest('#cdt');if(!t||e.pointerType==='mouse')return;drag=true;t.setPointerCapture?.(e.pointerId)});
  view.addEventListener('pointermove',e=>{const t=e.target.closest('#cdt')||(drag&&T());if(!t||(e.pointerType!=='mouse'&&!drag))return;t.classList.remove('rest');
    const r=t.getBoundingClientRect();set((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,true)});
  const up=()=>{if(drag){drag=false;reset()}};
  view.addEventListener('pointerup',up);view.addEventListener('pointercancel',up);
  view.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.closest('#cdt')&&!e.relatedTarget?.closest?.('#cdt'))reset()});
  const onTilt=e=>{if(e.gamma==null||e.beta==null)return;const t=T();if(!t)return;t.classList.remove('rest');set(.5+Math.max(-1,Math.min(1,e.gamma/35))/2,.5+Math.max(-1,Math.min(1,(e.beta-40)/35))/2,true)};
  const gyroOff=()=>{if(gyro){removeEventListener('deviceorientation',gyro);gyro=null}};
  view.addEventListener('click',async e=>{const b=e.target.closest('[data-cd]');if(!b)return;const k=b.dataset.cd;
    if(k==='prev')open(cur-1);else if(k==='next')open(cur+1);else if(k==='x')dlg.close();
    else if(k==='link'){const c=shown[cur];if(c)fwCardShare(b,c.n+'｜伍輪卡牌收藏櫃',fwCardURL({card:c.id}))}
    else if(k==='flip'){flip=!flip;T()?.querySelector('.cdk')?.classList.toggle('fl',flip);reset();window.FW?.sfx?.('tick')}
    else if(k==='split'){const on=T().querySelector('.cdk').classList.toggle('apart');b.textContent=on?'合起來':'拆成四張';b.setAttribute('aria-pressed',on);window.FW?.sfx?.('tick')}
    else if(k==='gyro'){if(gyro){gyroOff();reset()}else{try{if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted')return}catch(x){return}
      gyro=onTilt;addEventListener('deviceorientation',gyro)}b.setAttribute('aria-pressed',!!gyro)}});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{gyroOff();view.innerHTML=''});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){open(cur+1);e.preventDefault()}else if(e.key==='ArrowLeft'){open(cur-1);e.preventDefault()}});
  grid.addEventListener('click',e=>{const c=e.target.closest('.cdcell');if(c)open(+c.dataset.i)});
  // 格子小卡：滑鼠移過去也有一點反光
  grid.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const k=e.target.closest('.cdcell .cdk');if(!k)return;const r=k.getBoundingClientRect();
    k.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(1)+'%');k.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(1)+'%');k.style.setProperty('--gl','.6')});
  grid.addEventListener('pointerout',e=>{const k=e.target.closest('.cdcell .cdk');if(k&&!e.relatedTarget?.closest?.('.cdcell .cdk'))k.style.setProperty('--gl','0')});
  window.FWcards={list:()=>L.slice(),show:showIds,share:shareURL,
    // 卡冊：用卡冊裡的順序當檢視窗的上一張／下一張（格子在卡冊分頁時是藏起來的，回到其他分頁會重畫）
    openIn:(ids,id,at)=>{const M=new Map(L.map(c=>[c.id,c])),A=ids.map(x=>M.get(x)).filter(Boolean);const i=A[at]?.id===id?at:A.findIndex(c=>c.id===id);if(i<0)return;shown=A;open(i)},
    open:id=>{id=fwCardId(L,id);id=UN.get(id)?.id||id;let i=shown.findIndex(c=>c.id===id);
    if(i<0&&cbOn()){box.querySelector('.cdtabs [data-sec]')?.click()}i=shown.findIndex(c=>c.id===id);
    if(i<0){const c=L.find(x=>x.id===id),s=c&&secOf(c);if(!s||!SECS.includes(s))return;F.sec=s.k;box.querySelectorAll('[data-sec]').forEach(x=>x.setAttribute('aria-selected',x.dataset.sec===s.k));qi.value='';F.q='';F.ids=null;F.all=false;bar();render();i=shown.findIndex(x=>x.id===id)}
    if(i>=0)open(i)}};
  // 分享網址：照著網址排出同樣的分頁、關鍵字、篩選和排序；或打開朋友的展桌
  {const q=new URLSearchParams(location.search),at=!location.hash||location.hash==='#cards',has=[...q.keys()].some(k=>/^(cq|csec|csort|call|cf_\w+|desk)$/.test(k));
    if(at&&has){if(!location.hash)location.hash='#cards';
      const so=box.querySelector('[data-cf=sort]');if([...so.options].some(o=>o.value===q.get('csort')))so.value=F.sort=q.get('csort');
      const raw=(q.get('cq')||'').slice(0,60),s=SECS.find(x=>x.k===q.get('csec'));
      if(q.get('call')&&raw){F.q=nq(raw);showIds(L.filter(c=>secOf(c)&&hit(c)).map(c=>c.id),raw)}
      else{if(s){F.sec=s.k;tabSel();bar()}qi.value=raw;F.q=nq(raw);
        for(const k of FK){const v=q.get('cf_'+k);if(!v)continue;const e=box.querySelector(`select[data-cf="${k}"]`),B=[...box.querySelectorAll(`[data-cc="${k}"]`)];
          if(e&&[...e.options].some(o=>o.value===v)){e.value=v;F[k]=v}else if(B.some(x=>x.dataset.v===v)){B.forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===v));F[k]=v}}
        render()}
      // 卡冊和展桌要等 fw-binders.js（排在這支後面）載入
      const later=()=>{if(q.get('csec')==='book')box.querySelector('[data-cbtab]')?.click();if(q.get('desk'))exhibit.visit(q)};
      setTimeout(later,200)}}
  // 分享網址 ?card=<id>#cards：直接打開那一張（已經在別頁就不搶）
  {const q=fwCardId(L,new URLSearchParams(location.search).get('card'));if(q&&(!location.hash||location.hash==='#cards')&&L.some(c=>c.id===q))setTimeout(()=>{if(!location.hash)location.hash='#cards';if(location.hash!=='#cards')return;setTimeout(()=>window.FWcards.open(q),150)},200)}
};
{let done=false,p=null;const run=()=>{if(done)return;done=true;FWcardsInit()};
  const has=typeof CD!=='undefined'&&Array.isArray(CD)&&CD.length;
  if(has||/[?&](mock=true|cdemo=1)\b/.test(location.search)){window.FWcardsLoad=()=>Promise.resolve(typeof CD!=='undefined'?CD:[]);run()}
  else{
    // 第一次需要卡牌時才下載 cards/cd.json（約 400 KB），下載完才畫卡牌櫃；失敗時顯示可以重試的訊息
    window.FWcardsLoad=()=>p||(p=fetch('cards/cd.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()})
      .then(a=>{if(Array.isArray(a)&&typeof CD!=='undefined'&&!CD.length)CD.push(...a);run();if(window.FWsxCD)window.FW?.palette?.build?.();return CD})
      .catch(()=>{p=null;const b=document.getElementById('cdroom');if(b)b.innerHTML='<p class="small">卡牌資料載入失敗，<button type="button" class="btn" data-cdretry>再試一次</button></p>';return []}));
    document.getElementById('cdroom')?.addEventListener('click',e=>{if(e.target.closest('[data-cdretry]'))window.FWcardsLoad()});
    const need=()=>location.hash==='#cards'||!location.hash&&/[?&](card|cq|csec|csort|call|cf_\w+|desk)=/.test(location.search);
    const box=document.getElementById('cdroom');if(box&&!box.innerHTML.trim())box.innerHTML='<p class="small">卡牌收藏櫃載入中……</p>';
    if(need())window.FWcardsLoad();addEventListener('hashchange',()=>{if(need())window.FWcardsLoad()})}}
