/* fw-closet：博物館「👗 穿搭大衣櫃」（#closet，2026-12-19）
   - 資料：資料 repo 的 outfits 集合 → 匯出成 const OF=[...]（新的在前；照片在網站 outfits/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp）
     欄位：id d(日期 YYYY-MM-DD) img(全身照，3:4) t(主題) occ(場合) note(搭配說明)
           items:[{c 分類 top/outer/bottom/dress/shoes/bag/acc/other, n 品名, u 網址(https)}]
   - 穿搭由 ChatGPT 每天搭一套，珞珞在後台「👗 穿搭大衣櫃」貼上存檔
   - 版面：上方「今日穿搭」打開的衣櫃（今天沒有就顯示最新一套）；下方衣桿上掛著每天的穿搭，點開看單品與連結
   - ?mock=true 或 ?ofdemo=1 且沒有資料時，用內建示範穿搭 */
(()=>{
  const box=document.getElementById('ofroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  // 照片放在 GitHub Pages（英文版 en/ 也讀得到）
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('outfits/')?GHV+p:p;
  const CAT={top:['👚','上衣'],outer:['🧥','外套'],bottom:['👖','下身'],dress:['👗','洋裝／連身'],shoes:['👟','鞋子'],bag:['👜','包包'],acc:['💍','配件'],other:['✨','其他']};
  const CO=Object.keys(CAT);
  const WD='日一二三四五六';
  const today=()=>new Date(Date.now()+8*36e5).toISOString().slice(0,10); // 台北日期
  const md=d=>{const [y,m,dd]=d.split('-').map(Number);const w=new Date(Date.UTC(y,m-1,dd)).getUTCDay();return `${m}/${dd}（${WD[w]}）`};
  const okU=u=>typeof u==='string'&&/^https:\/\//.test(u);
  const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
  const demo=()=>{const svg=(a,b,t)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800"><rect width="600" height="800" fill="${a}"/><circle cx="300" cy="150" r="70" fill="#f1d3b8"/><path d="M190 250h220l40 260H150z" fill="${b}"/><path d="M200 510h90l-10 230h-60zM310 510h90l-20 230h-60z" fill="#3d3a4a"/><text x="300" y="780" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#1b1410" opacity=".55">${t}</text></svg>`);
    const d=n=>new Date(Date.now()+8*36e5-n*864e5).toISOString().slice(0,10);
    return [
      {id:'of1',d:d(0),img:svg('#f6eedd','#e98a6b','DEMO 1'),t:'暖橘毛衣日',occ:'直播',note:'今天冷，橘色毛衣配深色寬褲，鏡頭前顏色很亮。',items:[{c:'top',n:'粗針織高領毛衣（橘）',u:'https://example.com/a'},{c:'bottom',n:'深灰直筒寬褲',u:'https://example.com/b'},{c:'shoes',n:'白色厚底球鞋'},{c:'acc',n:'金色小圓耳環',u:'https://example.com/c'}]},
      {id:'of2',d:d(1),img:svg('#dfe8f2','#5b7fb5','DEMO 2'),t:'藍色週末',occ:'外出',items:[{c:'outer',n:'牛仔外套',u:'https://example.com/d'},{c:'top',n:'白 T'},{c:'bottom',n:'米色長裙'},{c:'bag',n:'帆布托特包',u:'https://example.com/e'}]},
      {id:'of3',d:d(2),img:svg('#efe3f5','#9b6bc0','DEMO 3'),t:'紫色連身裙',occ:'約會',note:'一件就搞定的懶人穿搭。',items:[{c:'dress',n:'紫色針織連身裙'},{c:'shoes',n:'黑色瑪莉珍鞋',u:'https://example.com/f'}]},
      {id:'of4',d:d(9),img:svg('#e9f2e3','#6c9a5a','DEMO 4'),t:'綠色上班日',occ:'日常',items:[{c:'top',n:'抹茶綠襯衫'},{c:'bottom',n:'黑色西裝褲'},{c:'acc',n:'玳瑁髮夾'}]},
      {id:'of5',d:d(35),img:svg('#f5ece0','#b88b5a','DEMO 5'),t:'奶茶色系',occ:'日常',items:[{c:'outer',n:'駝色大衣'},{c:'top',n:'奶茶色毛衣'},{c:'shoes',n:'短靴'}]}]};
  const SRC=(typeof OF!=='undefined'&&Array.isArray(OF))?OF:[];
  const L=(SRC.length?SRC:(/[?&](mock=true|ofdemo=1)\b/.test(location.search)?demo():[]))
    .filter(o=>o&&/^\d{4}-\d{2}-\d{2}$/.test(o.d)).map(o=>({...o,img:fx(o.img),items:(Array.isArray(o.items)?o.items:[]).filter(i=>i&&i.n).map(i=>({...i,c:CAT[i.c]?i.c:'other'}))}))
    .sort((a,b)=>b.d.localeCompare(a.d));
  if(!L.length){box.innerHTML='<p class="small">衣櫃整理中，第一套穿搭很快就會掛上來！</p>';return}

  // ---------- 一套穿搭的內容（今日穿搭和檢視窗共用） ----------
  const pic=(o,big)=>o.img?(big?`<img src="${E(IMG(o.img,'f'))}" alt="${E(md(o.d))}的穿搭${o.t?'：'+E(o.t):''}" decoding="async">`
      :`<img ${IMGA(E(o.img),'(max-width:760px) 42vw, 200px')} alt="${E(md(o.d))}的穿搭" loading="lazy" decoding="async">`)
    :`<div class="ofph"><span>👗</span><b>${E(o.t||md(o.d))}</b></div>`;
  const items=o=>o.items.length?`<ul class="ofitems">${[...o.items].sort((a,b)=>CO.indexOf(a.c)-CO.indexOf(b.c)).map(i=>`<li><span class="ofic" aria-hidden="true">${CAT[i.c][0]}</span><span class="ofin"><small>${CAT[i.c][1]}</small><b>${E(i.n)}</b></span>${okU(i.u)?`<a class="btn ofgo" href="${E(i.u)}" target="_blank" rel="noopener nofollow" title="${E(host(i.u))}">看單品 ↗</a>`:''}</li>`).join('')}</ul>`:'<p class="small">這套還沒有列單品。</p>';
  const detail=(o,big,lab)=>`<div class="ofshow"><div class="ofhang"><i class="ofhook" aria-hidden="true"></i><div class="ofpic">${pic(o,big)}</div></div>
    <div class="ofinfo"><p class="oflab">${lab?`<span class="oftoday">${lab}</span>`:''}<span>${E(md(o.d))}</span>${o.occ?`<span class="ofocc">${E(o.occ)}</span>`:''}</p>
      ${o.t?`<h3>${E(o.t)}</h3>`:''}${items(o)}${o.note?`<p class="ofnote">${E(o.note)}</p>`:''}<p class="ofai">🤖 由 ChatGPT 每日搭配</p></div></div>`;

  // ---------- 今日穿搭＋衣桿 ----------
  const T=today(),hero=L.find(o=>o.d===T)||L[0],heroLab=hero.d===T?'今日穿搭':'最新一套';
  const months=[...new Set(L.map(o=>o.d.slice(0,7)))],occs=[...new Set(L.map(o=>o.occ).filter(Boolean))];
  const F={m:'',occ:'',q:''};
  box.innerHTML=`<div class="ofward"><i class="ofdoor l" aria-hidden="true"></i><div class="ofinside">${detail(hero,1,heroLab)}</div><i class="ofdoor r" aria-hidden="true"></i></div>
    <h3 class="ofh">衣櫃裡的每一天 <small>共 ${L.length} 套</small></h3>
    <div class="ofbar">${occs.length>1?`<div class="ofchips" role="group" aria-label="場合"><button type="button" class="chip" data-oc="" aria-pressed="true">全部場合</button>${occs.map(o=>`<button type="button" class="chip" data-oc="${E(o)}" aria-pressed="false">${E(o)}</button>`).join('')}</div>`:''}
      <div class="ofsels">${months.length>1?`<label class="ofsel"><span>月份</span><select data-of="m"><option value="">全部</option>${months.map(m=>`<option value="${m}">${m.slice(0,4)} 年 ${+m.slice(5)} 月</option>`).join('')}</select></label>`:''}
      <label class="ofsel"><span>找單品</span><input type="search" data-of="q" placeholder="例如：毛衣、靴子" maxlength="30"></label></div></div>
    <div class="ofrack"><div class="ofrod" aria-hidden="true"></div><div class="ofgrid" id="ofgrid"></div></div>
    <dialog class="ofdlg" id="ofdlg" aria-label="穿搭檢視"><div id="ofview"></div></dialog>`;
  const grid=box.querySelector('#ofgrid'),dlg=box.querySelector('#ofdlg'),view=box.querySelector('#ofview');
  let shown=[];
  const render=()=>{const q=F.q.trim().toLowerCase();
    shown=L.filter(o=>(!F.m||o.d.startsWith(F.m))&&(!F.occ||o.occ===F.occ)&&(!q||[o.t,o.note,...o.items.map(i=>i.n+' '+CAT[i.c][1])].join(' ').toLowerCase().includes(q)));
    grid.innerHTML=shown.length?shown.map((o,i)=>`<button type="button" class="ofcell${o.d===T?' now':''}" data-i="${i}" aria-label="${E(md(o.d))}${o.t?'，'+E(o.t):''}"><i class="ofhook" aria-hidden="true"></i><span class="ofpic">${pic(o,0)}</span><span class="ofcap"><b>${E(md(o.d))}</b><span>${E(o.t||o.occ||'')}</span></span></button>`).join('')
      :'<p class="small ofnone">沒有符合條件的穿搭，換個篩選試試看。</p>'};
  const bar=box.querySelector('.ofbar');
  bar.addEventListener('change',e=>{const s=e.target.closest('[data-of]');if(s){F[s.dataset.of]=s.value;render()}});
  bar.addEventListener('input',e=>{const s=e.target.closest('[data-of="q"]');if(s){F.q=s.value;render()}});
  bar.addEventListener('click',e=>{const b=e.target.closest('[data-oc]');if(!b)return;F.occ=b.dataset.oc;bar.querySelectorAll('[data-oc]').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
  render();

  // ---------- 檢視窗 ----------
  let cur=0;
  const open=i=>{cur=(i+shown.length)%shown.length;const o=shown[cur];
    view.innerHTML=detail(o,1,o.d===T?'今日穿搭':'')+`<div class="ofctl"><button class="btn" type="button" data-ov="prev" aria-label="前一天">‹ 前一天</button><button class="btn" type="button" data-ov="x">關閉</button><button class="btn" type="button" data-ov="next" aria-label="後一天">後一天 ›</button></div>`;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}window.FW?.sfx?.('slide')};
  // shown 是新到舊：「前一天」= 下一個
  view.addEventListener('click',e=>{const b=e.target.closest('[data-ov]');if(!b)return;const k=b.dataset.ov;if(k==='prev')open(cur+1);else if(k==='next')open(cur-1);else dlg.close()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){open(cur+1);e.preventDefault()}else if(e.key==='ArrowRight'){open(cur-1);e.preventDefault()}});
  grid.addEventListener('click',e=>{const c=e.target.closest('.ofcell');if(c)open(+c.dataset.i)});
  window.FWcloset={list:()=>L.slice(),open:id=>{const i=shown.findIndex(o=>o.id===id);if(i>=0)open(i)}};
})();
