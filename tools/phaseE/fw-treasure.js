/* fw-treasure：博物館「🧪 私房藏寶庫」（#treasure，2026-12-19）——飲料、美食、餐廳推薦
   - 資料：資料 repo 的 eats 集合 → 匯出成 const EA=[...]（照片在網站 eats/<id>.jpg，1:1，旁邊有 _thumb_400w／_full_1200w.webp）
     id k(drink 飲料／food 美食／rest 餐廳) n(品項；餐廳就是店名) s(店名) city area(店家所在縣市、行政區)
     map(店家地圖連結 https) who(l/n/b) rate(0.5～5) lv(價位 1～3) how(怎麼點) x(短評) hot(本日推薦) tags img
   - 版面：不用格子，做成 RPG 遊戲裡的「冒險者道具屋」。上面是老闆的對話框，左邊是商品清單（▶ 游標、價格用 G 金幣），
     右邊是道具說明視窗：稀有度（依評分）、美味度／荷包傷害量表、使用方法（怎麼點）、效果（短評）、取得地點（店家縣市區）、鑑定師（推薦人）。
     飲料＝藥水、美食＝料理、餐廳＝旅店。hot 是「店長推薦」，排在最前面。
     手機版：點商品開出說明視窗（dialog）。鍵盤可以用 ↑↓ 選商品。
   - 篩選：分類（頁籤）、鑑定師、縣市、關鍵字
   - 隱私：只顯示店家本身的縣市／行政區與店家地圖連結（資料本來就只存這些）
   - ?eat=<id>#treasure 直接選到某一樣
   - ?mock=true 或 ?eatdemo=1 且沒有資料時，用內建示範資料 */
(()=>{
  const box=document.getElementById('trroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('eats/')?GHV+p:p;
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
  const K={drink:['🧪','藥水','飲料'],food:['🍖','料理','美食'],rest:['🏨','旅店','餐廳']},KO=Object.keys(K);
  const demo=()=>[
    {id:'d1',k:'drink',n:'黑糖珍珠鮮奶',s:'示範茶飲',city:'台北市',area:'大安區',who:'l',rate:5,lv:1,how:'微糖去冰',hot:true,x:'珍珠 Q 到會彈，黑糖香不死甜。開台前一杯，三小時都有精神。',tags:['必點','開台前']},
    {id:'d2',k:'drink',n:'四季春青茶',s:'示範手搖',city:'新北市',area:'板橋區',who:'n',rate:4,lv:1,how:'無糖少冰',x:'清爽解膩，配炸物剛好。'},
    {id:'d3',k:'drink',n:'燕麥拿鐵',s:'示範咖啡',city:'台中市',area:'西區',who:'b',rate:4.5,lv:2,how:'熱的、燕麥奶'},
    {id:'d4',k:'food',n:'炸雞排',s:'示範炸物',city:'台北市',area:'士林區',who:'l',rate:4.5,lv:1,how:'不切、加辣',hot:true,x:'皮超脆，咬下去會噴汁。宵夜首選。',tags:['宵夜']},
    {id:'d5',k:'food',n:'抹茶巴斯克',s:'示範甜點',city:'台北市',area:'中山區',who:'n',rate:5,lv:2,x:'抹茶很濃，微苦剛剛好。',tags:['甜點']},
    {id:'d6',k:'food',n:'蔥抓餅加蛋',s:'示範早餐',city:'高雄市',area:'苓雅區',who:'b',rate:3.5,lv:1},
    {id:'d7',k:'rest',n:'示範拉麵屋',city:'台北市',area:'信義區',who:'b',rate:4.5,lv:2,how:'豚骨叉燒、麵硬',x:'湯頭濃到黏嘴唇，叉燒入口即化。假日要排隊。',tags:['約會','排隊']},
    {id:'d8',k:'rest',n:'示範火鍋',city:'新竹市',area:'東區',who:'l',rate:4,lv:3,x:'和牛拼盤很值得，聚餐好去處。',tags:['聚餐']}];
  const SRC=(typeof EA!=='undefined'&&Array.isArray(EA))?EA:[];
  const ALL=(SRC.length?SRC:(/[?&](mock=true|eatdemo=1)\b/.test(location.search)?demo():[])).filter(x=>x&&x.n)
    .map(x=>({...x,k:K[x.k]?x.k:'food',who:WN[x.who]?x.who:'',img:fx(x.img),tags:Array.isArray(x.tags)?x.tags:[]}));
  if(!ALL.length){box.innerHTML='<p class="small">道具屋還在進貨，老闆說很快就開張！</p>';return}

  // 點陣風字型（數字、英文、標題用）：Google Fonts DotGothic16，載不到就用系統字
  if(!document.getElementById('fw-trfont')){const l=document.createElement('link');l.id='fw-trfont';l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family=DotGothic16&display=swap';document.head.appendChild(l)}

  // 稀有度依評分；價格依價位換成金幣（只是好玩的換算，不是真的價錢）
  const RAR=r=>r>=5?['傳說','leg']:r>=4.5?['史詩','epi']:r>=4?['稀有','rar']:r>=3?['優良','unc']:['普通','com'];
  const GOLD={1:50,2:180,3:500};
  const price=x=>x.lv?GOLD[x.lv]+' G':'??? G';
  const place=x=>[x.city,x.area].filter(Boolean).join(' ');
  const bar=(v,max,cls,lab)=>`<div class="tr-stat"><span>${lab}</span><i class="tr-bar ${cls}" role="img" aria-label="${lab} ${v}／${max}"><b style="width:${Math.round(v/max*100)}%"></b></i><em>${v}/${max}</em></div>`;
  const CITIES=[...new Set(ALL.map(x=>x.city).filter(Boolean))];
  const WHO=['l','n'].filter(w=>ALL.some(x=>x.who===w));
  const F={k:'',who:'',city:'',q:''};
  const GREET=['歡迎光臨！冒險者，今天想補點什麼？','這些都是珞珞和諾琳親自鑑定過的好貨喔。','肚子餓的時候，HP 會一直往下掉的。','店長推薦的那幾樣，賣得最快！'];

  box.innerHTML=`<div class="tr-shop" role="region" aria-label="伍輪冒險者道具屋">
      <div class="tr-sign"><span class="tr-lamp" aria-hidden="true"></span><b>伍輪冒險者道具屋</b><small>ITEM SHOP</small><span class="tr-lamp" aria-hidden="true"></span></div>
      <div class="tr-win tr-talk"><span class="tr-face" aria-hidden="true">🧙</span><p><b>道具屋老闆</b><span id="trsay">${E(GREET[0])}</span><i class="tr-next" aria-hidden="true">▼</i></p></div>
      <div class="tr-tabs" role="tablist" aria-label="分類"><button type="button" role="tab" class="tr-tab" data-f="k" data-v="" aria-selected="true">🎒 全部</button>${KO.filter(k=>ALL.some(x=>x.k===k)).map(k=>`<button type="button" role="tab" class="tr-tab" data-f="k" data-v="${k}" aria-selected="false">${K[k][0]} ${K[k][1]}<small>${K[k][2]}</small></button>`).join('')}</div>
      <div class="tr-main">
        <div class="tr-win tr-listw">
          <div class="tr-tools">${WHO.length>1?`<label><span class="sr-only">鑑定師</span><select data-fw><option value="">🔍 全部鑑定師</option>${WHO.map(w=>`<option value="${w}">${WN[w]}</option>`).join('')}</select></label>`:''}
            ${CITIES.length>1?`<label><span class="sr-only">縣市</span><select data-fc><option value="">🗺 全部地區</option>${CITIES.map(c=>`<option>${E(c)}</option>`).join('')}</select></label>`:''}
            <label class="tr-q"><span class="sr-only">搜尋道具</span><input type="search" data-fq placeholder="搜尋道具…" maxlength="30"></label></div>
          <ul class="tr-list" id="trlist" role="listbox" aria-label="商品清單" tabindex="0"></ul>
          <p class="tr-purse"><span>持有道具 <b id="trcount">0</b> 種</span><span>💰 <b class="tr-px">9,999</b> G</span></p>
        </div>
        <div class="tr-win tr-info" id="trinfo" aria-live="polite"></div>
      </div>
      <p class="tr-foot">※ 價格是道具屋的金幣換算，不是真的價錢；店家資訊僅供參考，營業時間請以店家公告為準。</p>
    </div>
    <dialog class="tr-dlg" id="trdlg" aria-label="道具說明"><div class="tr-win tr-info" id="trview"></div></dialog>`;
  const list=box.querySelector('#trlist'),info=box.querySelector('#trinfo'),dlg=box.querySelector('#trdlg'),view=box.querySelector('#trview'),say=box.querySelector('#trsay');
  const narrow=matchMedia('(max-width:759px)');
  let L=[],cur='';

  const row=x=>{const r=RAR(x.rate||0);return `<li role="option" class="tr-row tr-r-${r[1]}" data-e="${E(x.id)}" aria-selected="${x.id===cur}">
      <span class="tr-cur" aria-hidden="true">▶</span>
      <span class="tr-ic" aria-hidden="true">${x.img?`<img ${IMGA(E(x.img),'48px')} alt="" loading="lazy" decoding="async">`:K[x.k][0]}</span>
      <span class="tr-nm"><b>${E(x.n)}</b>${x.hot?'<em class="tr-sale">店長推薦</em>':''}<small>${E([x.k==='rest'?'':x.s,place(x)].filter(Boolean).join('・'))}</small></span>
      <span class="tr-pr">${E(price(x))}</span></li>`};
  const detail=x=>{if(!x)return '<p class="tr-empty">選一樣道具看看說明吧。</p>';const r=RAR(x.rate||0),shop=x.k==='rest'?'':x.s;
    return `<article class="tr-item tr-r-${r[1]}">
      <header><span class="tr-frame">${x.img?`<a href="${E(IMG(x.img,'f'))}" target="_blank" rel="noopener"><img src="${E(IMG(x.img,'t'))}" alt="${E(x.n)} 的照片" decoding="async"></a>`:`<span aria-hidden="true">${K[x.k][0]}</span>`}</span>
        <div><small class="tr-kind">${K[x.k][0]} ${K[x.k][1]}・${K[x.k][2]}</small><h4>${E(x.n)}</h4><p class="tr-rar">【${r[0]}】${x.hot?' <em class="tr-sale">店長推薦</em>':''}</p></div></header>
      <div class="tr-stats">${x.rate?bar(x.rate,5,'hp','美味度'):''}${x.lv?bar(x.lv,3,'mp','荷包傷害'):''}</div>
      <dl>${shop?`<dt>商店</dt><dd>${E(shop)}</dd>`:''}${place(x)?`<dt>取得地點</dt><dd>${E(place(x))}</dd>`:''}${x.how?`<dt>使用方法</dt><dd>${E(x.how)}</dd>`:''}${x.who?`<dt>鑑定師</dt><dd>${E(WN[x.who])}</dd>`:''}</dl>
      ${x.x?`<p class="tr-eff"><b>效果</b>${E(x.x)}</p>`:''}
      ${x.tags.length?`<p class="tr-buff">${x.tags.map(t=>`<span>✦ ${E(t)}</span>`).join('')}</p>`:''}
      <div class="tr-ctl">${x.map&&/^https:\/\//.test(x.map)?`<a class="btn p" href="${E(x.map)}" target="_blank" rel="noopener">🗺 前往取得地點</a>`:''}<button class="btn" type="button" data-share>🔗 分享這樣道具</button>${narrow.matches?'<button class="btn" type="button" data-tx>關閉</button>':''}</div></article>`};

  const render=()=>{const q=F.q.trim().toLowerCase();
    L=ALL.filter(x=>(!F.k||x.k===F.k)&&(!F.who||!x.who||x.who==='b'||x.who===F.who)&&(!F.city||x.city===F.city)
      &&(!q||[x.n,x.s,x.area,x.how,x.x,...x.tags].join(' ').toLowerCase().includes(q)))
      .sort((a,b)=>(b.hot?1:0)-(a.hot?1:0));
    if(!L.some(x=>x.id===cur))cur=L[0]?.id||'';
    list.innerHTML=L.length?L.map(row).join(''):'<li class="tr-none">這裡什麼都沒有… 換個條件找找？</li>';
    box.querySelector('#trcount').textContent=L.length;
    info.innerHTML=detail(L.find(x=>x.id===cur))};
  const pick=(id,openDlg)=>{const x=ALL.find(v=>v.id===id);if(!x)return;cur=id;
    list.querySelectorAll('.tr-row').forEach(li=>li.setAttribute('aria-selected',li.dataset.e===id));
    info.innerHTML=detail(x);
    say.textContent=x.hot?`「${x.n}」是店長推薦，眼光不錯喔！`:x.rate>=5?`哇，「${x.n}」可是傳說級的道具！`:GREET[1+Math.floor(Math.random()*3)];
    if(openDlg&&narrow.matches){view.innerHTML=detail(x);if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}}
    window.FW?.sfx?.('slide')};

  box.addEventListener('click',e=>{const t=e.target.closest('[data-f]');if(t){F[t.dataset.f]=t.dataset.v;box.querySelectorAll(`[data-f="${t.dataset.f}"]`).forEach(b=>b.setAttribute('aria-selected',b===t));render();return}
    const li=e.target.closest('.tr-row');if(li){pick(li.dataset.e,true);return}
    const sh=e.target.closest('[data-share]');if(sh){const u=location.origin+location.pathname+'?eat='+encodeURIComponent(cur)+'#treasure';
      (navigator.clipboard?.writeText(u)||Promise.reject()).then(()=>{sh.textContent='✅ 已複製連結'},()=>{prompt('複製這個連結：',u)})}});
  view.addEventListener('click',e=>{if(e.target.closest('[data-tx]'))dlg.close();const sh=e.target.closest('[data-share]');if(sh){const u=location.origin+location.pathname+'?eat='+encodeURIComponent(cur)+'#treasure';(navigator.clipboard?.writeText(u)||Promise.reject()).then(()=>{sh.textContent='✅ 已複製連結'},()=>{})}});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  list.addEventListener('keydown',e=>{if(!['ArrowDown','ArrowUp','Enter'].includes(e.key)||!L.length)return;e.preventDefault();
    let i=L.findIndex(x=>x.id===cur);if(e.key==='Enter'){pick(cur,true);return}
    i=Math.max(0,Math.min(L.length-1,i+(e.key==='ArrowDown'?1:-1)));pick(L[i].id,false);list.querySelector(`[data-e="${CSS.escape(L[i].id)}"]`)?.scrollIntoView({block:'nearest'})});
  box.querySelector('[data-fw]')?.addEventListener('change',e=>{F.who=e.target.value;render()});
  box.querySelector('[data-fc]')?.addEventListener('change',e=>{F.city=e.target.value;render()});
  let qt;box.querySelector('[data-fq]').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>{F.q=e.target.value;render()},150)});
  render();

  let did=false;const deep=()=>{if(did||location.hash!=='#treasure')return;const id=new URLSearchParams(location.search).get('eat');if(id&&ALL.some(x=>x.id===id)){did=true;setTimeout(()=>pick(id,true),80)}};
  addEventListener('hashchange',deep);deep();
  window.FWeat={list:()=>ALL.slice(),open:id=>pick(id,true)};
})();
