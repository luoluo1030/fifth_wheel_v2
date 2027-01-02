/* fw-treasure：博物館「🧁 美食藏寶櫃」（#treasure，2026-12-26 照博物館展間重做）——飲料、美食、餐廳推薦
   - 資料：資料 repo 的 eats 集合 → 匯出成 const EA=[...]（照片在網站 eats/<id>.jpg，1:1，旁邊有 _thumb_400w／_full_1200w.webp）
     id k(drink 飲料／food 美食／rest 餐廳) n(品項；餐廳就是店名) s(店名) city area(店家所在縣市、行政區)
     map(店家地圖連結 https) who(l/n/b) rate(0.5～5) lv(價位 1～3) how(怎麼點) x(短評) hot(本日推薦) tags img
   - 版面：一座彎玻璃甜點櫃（珞珞給的參考圖），上層放飲料、下層放美食、櫃台下的開放架立著餐廳的菜單小卡。
     每一層放不下就左右捲。點一樣東西，跳出一張店家收據卡，紅色圓章蓋推薦人。
     櫃子切成左、中、右三塊（assets/museum/ea_case_*.webp），中段一格一盞燈，畫面多寬櫃子就多長。
   - 架上的小圖示依品名猜（珍奶、咖啡、茶、雞排、拉麵…），照片只放在收據卡上
   - 隱私：只顯示店家本身的縣市／行政區與店家地圖連結（資料本來就只存這些）
   - ?eat=<id>#treasure 直接打開某一樣
   - ?mock=true 或 ?eatdemo=1 且沒有資料時，用內建示範資料 */
(()=>{
  const box=document.getElementById('trroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${E(u)}"`;
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'},STAMP={l:'珞珞',n:'諾琳',b:'兩人'};
  const KN={drink:'飲料',food:'美食',rest:'餐廳'};
  const demo=()=>[
    {id:'d1',k:'drink',n:'黑糖珍珠鮮奶',s:'示範茶飲',city:'台北市',area:'大安區',who:'l',rate:5,lv:1,how:'微糖去冰',hot:true,x:'珍珠 Q 到會彈，黑糖香不死甜。開台前一杯，三小時都有精神。',tags:['必點','開台前']},
    {id:'d2',k:'drink',n:'四季春青茶',s:'示範手搖',city:'台北市、新北市、台中市',who:'n',rate:4,lv:1,how:'無糖少冰',x:'清爽解膩，配炸物剛好。'},
    {id:'d3',k:'drink',n:'燕麥拿鐵',s:'示範咖啡',city:'台中市',area:'西區',who:'b',rate:4.5,lv:2,how:'熱的、燕麥奶'},
    {id:'d9',k:'drink',n:'百香多多綠',s:'示範飲料店',city:'台北市',area:'中正區',who:'n',rate:3.5,lv:1},
    {id:'d4',k:'food',n:'炸雞排',s:'示範炸物',city:'台北市',area:'士林區',who:'l',rate:4.5,lv:1,how:'不切、加辣',hot:true,x:'皮超脆，咬下去會噴汁。宵夜首選。',tags:['宵夜']},
    {id:'d5',k:'food',n:'抹茶巴斯克',s:'示範甜點',city:'台北市',area:'中山區',who:'n',rate:5,lv:2,x:'抹茶很濃，微苦剛剛好。',tags:['甜點']},
    {id:'d6',k:'food',n:'鮮肉小籠包',s:'示範點心',city:'高雄市',area:'苓雅區',who:'b',rate:3.5,lv:1},
    {id:'d7',k:'rest',n:'示範拉麵屋',city:'台北市',area:'信義區',who:'b',rate:4.5,lv:2,how:'豚骨叉燒、麵硬',x:'湯頭濃到黏嘴唇，叉燒入口即化。假日要排隊。',tags:['約會','排隊']},
    {id:'d8',k:'rest',n:'示範火鍋',city:'全台',who:'l',rate:4,lv:3,x:'和牛拼盤很值得，聚餐好去處。',tags:['聚餐']},
    {id:'d10',k:'rest',n:'示範義式小館',city:'台南市',area:'中西區',who:'n',rate:4.5,lv:2,how:'松露燉飯'}];
  const SRC=typeof EA!=='undefined'&&Array.isArray(EA)?EA:[];
  const ALL=(SRC.length?SRC:(/[?&](mock=true|eatdemo=1)\b/.test(location.search)?demo():[])).filter(x=>x&&x.n)
    .map((x,i)=>({...x,k:KN[x.k]?x.k:'food',who:WN[x.who]?x.who:'',tags:Array.isArray(x.tags)?x.tags:[],_i:i}))
    .sort((a,b)=>(b.hot?1:0)-(a.hot?1:0)||a._i-b._i);
  // 架上的小圖示（ea_food.webp 的第幾格）：0 珍奶 1 拿鐵 2 熱茶 3 水果氣泡飲 4 蛋糕 5 雞排 6 小籠包 7 拉麵 8 麵包 9 義大利麵 10 火鍋 11 牛排
  const pic=x=>{const t=[x.n,x.s,...x.tags].join(' ');
    if(x.k==='drink')return /珍珠|波霸|粉圓|奶茶|鮮奶|奶蓋|豆漿/.test(t)?0:/咖啡|拿鐵|美式|摩卡|卡布|coffee|latte/i.test(t)?1:/果|檸|梅|多多|氣泡|蘇打|冰沙|汁/.test(t)?3:/茶|tea/i.test(t)?2:3;
    return /麵包|可頌|吐司|貝果|三明治|漢堡|餅|早餐/.test(t)?8:/義大利麵|義麵|燉飯|披薩|pasta/i.test(t)?9:/火鍋|鍋|湯/.test(t)?10:/雞|炸|鹽酥|薯/.test(t)?5:/包|餃|點心|燒賣|粽/.test(t)?6:/牛排|排|燒肉|肉/.test(t)?11:/麵|拉麵|粉/.test(t)?7:4};
  /* 縣市可複選，存成「台北市、新北市」；「全台」＝到處都有 */
  const cities=x=>String(x.city||'').split(/[、，,\s]+/).filter(Boolean);
  const place=x=>{const L=cities(x);return L.includes('全台')?'全台':L.length>1?L.join('、'):[L[0],x.area].filter(Boolean).join(' ')};
  const cityShort=x=>{const L=cities(x);return L.includes('全台')?'全台':L.length>1?L[0]+'等 '+L.length+' 地':L[0]||''};
  const stars=r=>{r=Math.max(0,Math.min(5,Math.round((+r||0)*2)/2));return r?`<span class="ea-star" role="img" aria-label="評分 ${r}／5">${'★'.repeat(Math.floor(r))}${r%1?'<i>★</i>':''}${'☆'.repeat(5-Math.ceil(r))}</span>`:''};
  const WHOS=['l','n'].filter(w=>ALL.some(x=>x.who===w||x.who==='b'));
  let who='';
  const item=x=>x.k==='rest'
    ?`<button type="button" class="ea-it ea-mn m${x._i%3}" data-ea="${E(x.id)}" aria-haspopup="dialog"><b data-noi18n>${E(x.n)}</b>${x.city?`<small>${E(cityShort(x))}</small>`:''}${x.hot?'<em aria-label="本日推薦">推</em>':''}</button>`
    :`<button type="button" class="ea-it" data-ea="${E(x.id)}" aria-haspopup="dialog"><span class="ea-pic" aria-hidden="true"><i style="--p:${pic(x)}"></i></span><span class="ea-tag"><b data-noi18n>${E(x.n)}</b></span>${x.hot?'<em aria-label="本日推薦">推</em>':''}</button>`;
  const DECO={drink:'<i class="ea-deco vase" aria-hidden="true"></i>',food:'<i class="ea-deco dome" aria-hidden="true"></i>',rest:''};
  const EMPTY={drink:'飲料還在備料',food:'甜點還在烤',rest:'菜單還在寫'};
  const shelf=(k,cls)=>`<div class="ea-zone ${cls}"><div class="ea-sh" data-k="${k}" role="group" aria-label="${KN[k]}"></div><button type="button" class="ea-ar l" aria-label="${KN[k]}往左看" hidden>‹</button><button type="button" class="ea-ar r" aria-label="${KN[k]}往右看" hidden>›</button></div>`;
  box.innerHTML=`${WHOS.length>1?`<div class="ea-bar" role="group" aria-label="誰推薦的"><button type="button" class="chip" data-w="" aria-pressed="true">全部</button>${WHOS.map(w=>`<button type="button" class="chip" data-w="${w}" aria-pressed="false">${WN[w]}推薦</button>`).join('')}</div>`:''}
  <div class="ea-cq"><div class="ea-case">
    <i class="ea-bg l" aria-hidden="true"></i><i class="ea-bg m" aria-hidden="true"></i><i class="ea-bg r" aria-hidden="true"></i>
    ${shelf('drink','up')}${shelf('food','lo')}${shelf('rest','op')}
    <i class="ea-glass" aria-hidden="true"></i>
  </div></div>
  <dialog class="ea-dlg" aria-labelledby="eadt"><div class="ea-rc" id="earc"></div><form method="dialog"><button class="ea-x" aria-label="關閉">✕</button></form></dialog>`;
  const sh=[...box.querySelectorAll('.ea-sh')];
  const arrows=z=>{const s=z.querySelector('.ea-sh'),m=s.scrollWidth-s.clientWidth;z.querySelector('.l').hidden=s.scrollLeft<4;z.querySelector('.r').hidden=m-s.scrollLeft<4};
  const draw=()=>{const L=ALL.filter(x=>!who||x.who===who||x.who==='b');
    sh.forEach(s=>{const k=s.dataset.k,l=L.filter(x=>x.k===k);s.innerHTML=l.length?l.map(item).join('')+DECO[k]:`<p class="ea-none">${EMPTY[k]}</p>${DECO[k]}`;s.scrollLeft=0;arrows(s.parentNode)});
    const b=document.querySelector('#treasure .rm-props .e1'),H=L.filter(x=>x.hot);if(b)b.hidden=!H.length,b.innerHTML=`<span class="ea-chalk"><b>今日<br>推薦</b>${[['drink','杯飲料'],['food','份美食'],['rest','家餐廳']].map(([k,u])=>[H.filter(x=>x.k===k).length,u]).map(([n,u])=>n?`<span><em>${n}</em> ${u}</span>`:'').join('')}</span>`};
  box.querySelectorAll('.ea-zone').forEach(z=>{const s=z.querySelector('.ea-sh');s.addEventListener('scroll',()=>arrows(z),{passive:true});
    z.querySelectorAll('.ea-ar').forEach(a=>a.addEventListener('click',()=>s.scrollBy({left:(a.classList.contains('l')?-.8:.8)*s.clientWidth,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})))});
  new ResizeObserver(()=>box.querySelectorAll('.ea-zone').forEach(arrows)).observe(box);
  box.querySelector('.ea-bar')?.addEventListener('click',e=>{const b=e.target.closest('[data-w]');if(!b)return;who=b.dataset.w;box.querySelectorAll('.ea-bar [data-w]').forEach(c=>c.setAttribute('aria-pressed',c===b));draw()});
  // 收據卡
  const dlg=box.querySelector('dialog'),rc=box.querySelector('#earc');
  const open=id=>{const x=ALL.find(y=>String(y.id)===String(id));if(!x)return;cur=x;window.FWseen?.('treasure',x.id,x.n,x.img);
    const lv=+x.lv>=1&&+x.lv<=3?'$'.repeat(+x.lv):'';
    rc.innerHTML=`<p class="ea-k">${KN[x.k]}${x.hot?'・本日推薦':''}</p>
      <h3 id="eadt" data-noi18n>${E(x.n)}</h3>${x.k!=='rest'&&x.s?`<p class="ea-s" data-noi18n>${E(x.s)}</p>`:''}
      ${x.img?`<figure class="ea-ph"><img ${IMGA(x.img,'240px')} alt="${E(x.n)}" loading="lazy" decoding="async"></figure>`:''}
      <dl>${x.rate?`<div><dt>評分</dt><dd>${stars(x.rate)}</dd></div>`:''}${lv?`<div><dt>價位</dt><dd class="ea-lv" aria-label="價位 ${lv.length}／3">${lv}<span>${'$'.repeat(3-lv.length)}</span></dd></div>`:''}${place(x)?`<div><dt>店在</dt><dd>${E(place(x))}</dd></div>`:''}${x.how?`<div><dt>${x.k==='rest'?'必點':'怎麼點'}</dt><dd data-noi18n>${E(x.how)}</dd></div>`:''}</dl>
      ${x.x?`<p class="ea-x2" data-noi18n>${E(x.x)}</p>`:''}${x.tags.length?`<p class="ea-tags">${x.tags.map(t=>`<span>#${E(t)}</span>`).join('')}</p>`:''}${window.FWmo?.eat(x)||''}
      ${/^https:\/\//.test(x.map||'')?`<a class="ea-map" href="${E(x.map)}" target="_blank" rel="noopener noreferrer">在地圖上看店家 ↗</a>`:''}
      <p class="ea-tk"><button type="button" class="btn" data-etk>存成點餐小票</button><small role="status"></small></p>
      <span class="ea-stamp" aria-label="推薦人：${x.who?WN[x.who]:'伍輪'}"><b>${x.who?STAMP[x.who]:'伍輪'}</b><small>推薦</small></span>`;
    if(!dlg.open)dlg.showModal();rc.scrollTop=0};
  // 點餐小票：畫成一張長圖存進手機，點餐時直接給店員看。「無糖去冰」拆成甜度、冰量兩格，拆不出來就整句放「怎麼點」
  const how=t=>{t=String(t||'').trim();const a=/^((?:正常|全|半|少|微|無|[一二三四五六七八九\d]分?)(?:甜|糖)|不加糖)[\s、，,／/]*((?:正常|多|少|微|去|完全去)冰|熱|溫|常溫)(?:的|飲)?$/.exec(t);return a?{sugar:a[1],ice:a[2]}:{how:t}};
  const ticket=async x=>{const F='"Noto Sans TC",sans-serif',H='"Noto Serif TC","Noto Sans TC",serif',W=1080,P=90,h=how(x.how);
    try{await Promise.all(['900 90px '+H,'900 60px '+F,'500 40px '+F].map(f=>document.fonts.load(f,x.n+(x.s||'')+(x.how||''))))}catch(e){}
    const cv=document.createElement('canvas'),c=cv.getContext('2d');let y=0,draw=false;
    const wrap=(t,w)=>{const out=[];for(const q of String(t).split('\n')){let l='';for(const ch of q.match(/[A-Za-z0-9'’&.-]+|[\s\S]/g)||[]){if(l&&c.measureText(l+ch).width>w){out.push(l);l=ch.trim()}else l+=ch}out.push(l)}return out};
    const txt=(t,f,col,lh,al='left',ax=P,w=W-P*2)=>{c.font=f;for(const l of wrap(t,w)){y+=lh;if(draw){c.fillStyle=col;c.textAlign=al;c.fillText(l,al==='center'?ax+w/2:ax,y-lh*.24)}}};
    const dash=()=>{y+=34;if(draw){c.strokeStyle='#b08a5c';c.lineWidth=3;c.setLineDash([14,12]);c.beginPath();c.moveTo(P,y);c.lineTo(W-P,y);c.stroke();c.setLineDash([])}y+=30};
    const cell=(k,v,x0,w)=>{const y0=y;if(draw){c.fillStyle='#fffaf0';c.strokeStyle='#5b3727';c.lineWidth=5;c.fillRect(x0,y0,w,230);c.strokeRect(x0,y0,w,230)}y=y0+16;txt(k,'700 36px '+F,'#7a4a22',52,'center',x0,w);txt(v,'900 88px '+F,'#2b1410',122,'center',x0,w);y=y0};
    const paint=()=>{y=70;txt('點餐小票','700 36px '+F,'#7a4a22',54,'center');
      const shop=x.k==='rest'?x.n:x.s;if(shop)txt(shop,'900 64px '+H,'#2b1410',88,'center');dash();
      if(x.k!=='rest')txt(x.n,'900 '+(x.n.length>16?74:90)+'px '+H,'#2b1410',x.n.length>16?102:122,'center');y+=26;
      if(h.sugar){const w=(W-P*2-30)/2;cell('甜度',h.sugar,P,w);cell('冰量',h.ice,P+w+30,w);y+=230}
      else if(h.how){txt(x.k==='rest'?'必點':'怎麼點','700 36px '+F,'#7a4a22',54,'center');txt(h.how,'900 72px '+F,'#2b1410',100,'center')}
      dash();txt((x.who?WN[x.who]:'伍輪')+'推薦'+(x.rate?`　${x.rate}／5`:''),'700 42px '+F,'#b3261e',62);
      if(x.x)txt('「'+x.x+'」','500 42px '+F,'#3b2417',66);y+=20;txt('FIFTH WHEEL 伍輪・美食藏寶櫃','500 30px '+F,'#7a4a22',46);y+=60};
    cv.width=W;paint();cv.height=y;draw=true;c.fillStyle='#fdf3dd';c.fillRect(0,0,W,y);
    c.save();c.globalCompositeOperation='destination-out';for(let i=0;i<W;i+=40){for(const b of [0,y]){c.beginPath();c.moveTo(i,b);c.lineTo(i+20,b?b-20:20);c.lineTo(i+40,b);c.fill()}}c.restore();
    c.globalCompositeOperation='source-over';paint();
    c.globalCompositeOperation='destination-over';c.fillStyle='#8a5a34';c.fillRect(0,0,W,cv.height);return cv};
  if(window.FW?.ren)FW.ren.eat=[({id})=>{const x=ALL.find(y=>String(y.id)===id);return x?ticket(x):null}];
  let cur=null;
  rc.addEventListener('click',async e=>{const b=e.target.closest('[data-etk]');if(!b||!cur)return;const m=b.nextElementSibling;b.disabled=true;
    let ok=false;try{ok=await window.FW.shareCanvas(await ticket(cur),'點餐小票_'+cur.n.replace(/[\\/:*?"<>|]/g,'')+'.png');if(ok==='saved'||ok==='shared')FW.keep('eat',cur.id,cur.n,{id:String(cur.id)})}catch(x){console.warn(x)}
    b.disabled=false;m.textContent=ok?'小票做好了':'小票做不出來，請換個瀏覽器試試'});
  box.addEventListener('click',e=>{const b=e.target.closest('[data-ea]');if(b)open(b.dataset.ea)});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  draw();
  const q=new URLSearchParams(location.search).get('eat');if(q&&ALL.some(x=>String(x.id)===q))setTimeout(()=>{if(location.hash==='#treasure')open(q)},400);
  window.FWtreasure={list:()=>ALL,open,ticket,how};
})();
