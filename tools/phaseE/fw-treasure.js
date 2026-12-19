/* fw-treasure：博物館「🧋 私房藏寶庫」（#treasure，2026-12-19）——飲料、美食、餐廳推薦
   - 資料：資料 repo 的 eats 集合 → 匯出成 const EA=[...]（照片在網站 eats/<id>.jpg，1:1，旁邊有 _thumb_400w／_full_1200w.webp）
     id k(drink 飲料／food 美食／rest 餐廳) n(品項；餐廳就是店名) s(店名) city area(店家所在縣市、行政區)
     map(店家地圖連結 https) who(l/n/b) rate(0.5～5) lv(價位 1～3) how(怎麼點) x(短評) hot(本日推薦) tags img
   - 版面：不用格子，做成咖啡廳的「手寫黑板菜單」。木框黑板、粉筆字，三個分區（飲料／美食／餐廳）像菜單一樣一行一道，
     品名和評分中間用點點虛線連起來；hot 的放在最上面「本日推薦」用粉筆圈起來。下方是粉筆槽。
     點一道菜，黑板上貼出一張「便利貼」：拍立得照片、怎麼點、短評、標籤、店家地圖連結。
   - 篩選：分類、推薦人、縣市、關鍵字
   - 隱私：只顯示店家本身的縣市／行政區與店家地圖連結（資料本來就只存這些）
   - ?eat=<id>#treasure 直接打開某一道
   - ?mock=true 或 ?eatdemo=1 且沒有資料時，用內建示範資料 */
(()=>{
  const box=document.getElementById('trroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('eats/')?GHV+p:p;
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'},WS={l:'珞',n:'諾',b:'珞諾'};
  const K={drink:['🧋','飲料','DRINKS'],food:['🍙','美食','BITES'],rest:['🍽','餐廳','RESTAURANTS']},KO=Object.keys(K);
  const demo=()=>[
    {id:'d1',k:'drink',n:'黑糖珍珠鮮奶',s:'示範茶飲',city:'台北市',area:'大安區',who:'l',rate:5,lv:1,how:'微糖去冰',hot:true,x:'珍珠 Q 到會彈，黑糖香不死甜。開台前一杯，三小時都有精神。',tags:['必點','開台前']},
    {id:'d2',k:'drink',n:'四季春青茶',s:'示範手搖',city:'新北市',area:'板橋區',who:'n',rate:4,lv:1,how:'無糖少冰',x:'清爽解膩，配炸物剛好。'},
    {id:'d3',k:'drink',n:'燕麥拿鐵',s:'示範咖啡',city:'台中市',area:'西區',who:'b',rate:4.5,lv:2,how:'熱的、燕麥奶'},
    {id:'d4',k:'food',n:'炸雞排',s:'示範炸物',city:'台北市',area:'士林區',who:'l',rate:4.5,lv:1,how:'不切、加辣',hot:true,x:'皮超脆，咬下去會噴汁。宵夜首選。',tags:['宵夜']},
    {id:'d5',k:'food',n:'抹茶巴斯克',s:'示範甜點',city:'台北市',area:'中山區',who:'n',rate:5,lv:2,x:'抹茶很濃，微苦剛剛好。',tags:['甜點']},
    {id:'d6',k:'food',n:'蔥抓餅加蛋',s:'示範早餐',city:'高雄市',area:'苓雅區',who:'b',rate:4,lv:1},
    {id:'d7',k:'rest',n:'示範拉麵屋',city:'台北市',area:'信義區',who:'b',rate:4.5,lv:2,how:'豚骨叉燒、麵硬',x:'湯頭濃到黏嘴唇，叉燒入口即化。假日要排隊。',tags:['約會','排隊']},
    {id:'d8',k:'rest',n:'示範火鍋',city:'新竹市',area:'東區',who:'l',rate:4,lv:3,x:'和牛拼盤很值得，聚餐好去處。',tags:['聚餐']}];
  const SRC=(typeof EA!=='undefined'&&Array.isArray(EA))?EA:[];
  const ALL=(SRC.length?SRC:(/[?&](mock=true|eatdemo=1)\b/.test(location.search)?demo():[])).filter(x=>x&&x.n)
    .map(x=>({...x,k:K[x.k]?x.k:'food',who:WN[x.who]?x.who:'',img:fx(x.img),tags:Array.isArray(x.tags)?x.tags:[]}));
  if(!ALL.length){box.innerHTML='<p class="small">老闆還在寫黑板，菜單很快就會掛出來！</p>';return}

  // 手寫字：用 Google Fonts 的霞鶩文楷（只下載畫面上用到的字），載不到就用系統楷體
  if(!document.getElementById('fw-trfont')){const l=document.createElement('link');l.id='fw-trfont';l.rel='stylesheet';
    l.href='https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@400;700&family=Caveat:wght@600&display=swap';document.head.appendChild(l)}

  const stars=r=>r?'★'.repeat(Math.floor(r))+(r%1?'½':''):'';
  const yen=v=>v?'$'.repeat(v):'';
  const place=x=>[x.city,x.area].filter(Boolean).join(' ');
  const CITIES=[...new Set(ALL.map(x=>x.city).filter(Boolean))];
  const WHO=['l','n'].filter(w=>ALL.some(x=>x.who===w));
  const F={k:'',who:'',city:'',q:''};
  const TODAY=new Date(Date.now()+8*36e5);
  const WD='日一二三四五六'[TODAY.getUTCDay()];

  box.innerHTML=`<div class="tr-board" role="region" aria-label="私房藏寶庫黑板菜單">
      <div class="tr-slate">
        <header class="tr-head"><small class="tr-en">FIFTH WHEEL'S SECRET MENU</small>
          <h4 class="tr-title">伍輪私房藏寶庫</h4>
          <p class="tr-date">${TODAY.getUTCMonth()+1} 月 ${TODAY.getUTCDate()} 日（${WD}）・今天也要好好吃飯</p></header>
        <div class="tr-hot" id="trhot"></div>
        <div class="tr-bar">
          <div class="tr-tabs" role="group" aria-label="分類"><button type="button" class="tr-chalk" data-f="k" data-v="" aria-pressed="true">全部</button>${KO.filter(k=>ALL.some(x=>x.k===k)).map(k=>`<button type="button" class="tr-chalk tr-c-${k}" data-f="k" data-v="${k}" aria-pressed="false">${K[k][0]} ${K[k][1]}</button>`).join('')}</div>
          ${WHO.length>1?`<div class="tr-tabs" role="group" aria-label="推薦人"><button type="button" class="tr-chalk" data-f="who" data-v="" aria-pressed="true">誰推薦都好</button>${WHO.map(w=>`<button type="button" class="tr-chalk tr-w-${w}" data-f="who" data-v="${w}" aria-pressed="false">${WN[w]}</button>`).join('')}</div>`:''}
          <div class="tr-tools">${CITIES.length>1?`<label class="tr-sel"><span class="sr-only">縣市</span><select data-fc><option value="">📍 全部縣市</option>${CITIES.map(c=>`<option>${E(c)}</option>`).join('')}</select></label>`:''}
            <label class="tr-q"><span class="sr-only">找一找</span><input type="search" data-fq placeholder="找品項、店名…" maxlength="30"></label></div>
        </div>
        <div class="tr-menu" id="trmenu" aria-live="polite"></div>
        <p class="tr-foot">＊ 店家資訊僅供參考，營業時間與價格請以店家公告為準 ＊</p>
      </div>
      <div class="tr-tray" aria-hidden="true"><i class="w"></i><i class="p"></i><i class="b"></i><i class="y"></i><span class="tr-eraser"></span></div>
    </div>
    <dialog class="tr-dlg" id="trdlg" aria-label="推薦便利貼"><div id="trview"></div></dialog>`;
  const menu=box.querySelector('#trmenu'),hot=box.querySelector('#trhot'),dlg=box.querySelector('#trdlg'),view=box.querySelector('#trview');

  const sign=x=>x.who?`<i class="tr-sig tr-w-${x.who}" title="${E(WN[x.who])}推薦">${E(WS[x.who])}</i>`:'';
  const line=x=>`<li><button type="button" class="tr-it" data-e="${E(x.id)}">
      <span class="tr-n">${E(x.n)}${x.hot?' <em class="tr-new">推！</em>':''}</span><span class="tr-dots" aria-hidden="true"></span><span class="tr-r" aria-label="${x.rate?`${x.rate} 顆星`:''}">${stars(x.rate)}</span>
      <span class="tr-sub">${E([x.k==='rest'?'':x.s,place(x)].filter(Boolean).join('・'))}${x.lv?` <b class="tr-lv">${yen(x.lv)}</b>`:''}${sign(x)}</span></button></li>`;
  const render=()=>{const q=F.q.trim().toLowerCase();
    const L=ALL.filter(x=>(!F.k||x.k===F.k)&&(!F.who||!x.who||x.who==='b'||x.who===F.who)&&(!F.city||x.city===F.city)
      &&(!q||[x.n,x.s,x.area,x.how,x.x,...x.tags].join(' ').toLowerCase().includes(q)));
    const H=L.filter(x=>x.hot);
    hot.innerHTML=H.length&&!q?`<p class="tr-hott">✦ 本日推薦 ✦</p><ul>${H.slice(0,4).map(x=>`<li><button type="button" class="tr-hi tr-c-${x.k}" data-e="${E(x.id)}"><span aria-hidden="true">${K[x.k][0]}</span> ${E(x.n)}${sign(x)}</button></li>`).join('')}</ul>`:'';
    hot.hidden=!hot.innerHTML;
    const sec=KO.filter(k=>L.some(x=>x.k===k)).map(k=>{const M=L.filter(x=>x.k===k);
      return `<section class="tr-sec tr-c-${k}" aria-label="${K[k][1]}"><h5><span aria-hidden="true">${K[k][0]}</span> ${K[k][1]} <small>${K[k][2]}</small></h5><ul>${M.map(line).join('')}</ul></section>`});
    menu.innerHTML=sec.length?sec.join(''):'<p class="tr-none">黑板上找不到… 換個關鍵字試試？</p>';
    menu.dataset.n=sec.length};
  box.addEventListener('click',e=>{const c=e.target.closest('[data-f]');if(c){F[c.dataset.f]=c.dataset.v;box.querySelectorAll(`[data-f="${c.dataset.f}"]`).forEach(b=>b.setAttribute('aria-pressed',b===c));render();return}
    const j=e.target.closest('[data-e]');if(j&&!dlg.contains(j))open(j.dataset.e)});
  box.querySelector('[data-fc]')?.addEventListener('change',e=>{F.city=e.target.value;render()});
  let qt;box.querySelector('[data-fq]').addEventListener('input',e=>{clearTimeout(qt);qt=setTimeout(()=>{F.q=e.target.value;render()},150)});
  render();

  // ---------- 便利貼 ----------
  const open=id=>{const x=ALL.find(v=>v.id===id);if(!x)return;
    const shop=x.k==='rest'?x.n:x.s;
    view.innerHTML=`<article class="tr-note tr-c-${x.k}"><span class="tr-tape" aria-hidden="true"></span>
      ${x.img?`<a class="tr-pola" href="${E(IMG(x.img,'f'))}" target="_blank" rel="noopener"><img src="${E(IMG(x.img,'t'))}" alt="${E(x.n)} 的照片" decoding="async"></a>`:`<span class="tr-big" aria-hidden="true">${K[x.k][0]}</span>`}
      <small class="tr-kind">${K[x.k][0]} ${K[x.k][1]}${x.hot?'・本日推薦':''}</small>
      <h3>${E(x.n)}</h3>
      ${x.rate||x.lv?`<p class="tr-meta">${x.rate?`<span class="tr-st" aria-label="${x.rate} 顆星">${stars(x.rate)}</span>`:''}${x.lv?`<span class="tr-lv" title="價位">${yen(x.lv)}</span>`:''}</p>`:''}
      <dl>${shop&&x.k!=='rest'?`<dt>店家</dt><dd>${E(shop)}</dd>`:''}${place(x)?`<dt>地區</dt><dd>${E(place(x))}</dd>`:''}${x.how?`<dt>${x.k==='drink'?'這樣點':'必點'}</dt><dd>${E(x.how)}</dd>`:''}</dl>
      ${x.x?`<p class="tr-x">${E(x.x)}</p>`:''}
      ${x.tags.length?`<p class="tr-tags">${x.tags.map(t=>`<span>#${E(t)}</span>`).join('')}</p>`:''}
      ${x.who?`<p class="tr-by">— ${E(WN[x.who])} 推薦</p>`:''}
      <div class="tr-ctl">${x.map&&/^https:\/\//.test(x.map)?`<a class="btn p" href="${E(x.map)}" target="_blank" rel="noopener">📍 店家地圖</a>`:''}<button class="btn" type="button" data-tx>撕下來</button></div></article>`;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}window.FW?.sfx?.('slide')};
  view.addEventListener('click',e=>{if(e.target.closest('[data-tx]'))dlg.close()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  let did=false;const deep=()=>{if(did||location.hash!=='#treasure')return;const id=new URLSearchParams(location.search).get('eat');if(id){did=true;setTimeout(()=>open(id),80)}};
  addEventListener('hashchange',deep);deep();
  window.FWeat={list:()=>ALL.slice(),open};
})();
