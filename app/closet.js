/* fw-closet：博物館「👗 穿搭大衣櫃」（#closet，2026-12-19）
   - 資料：資料 repo 的 outfits 集合 → 匯出成 const OF=[...]（新的在前；照片在網站 outfits/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp）
     欄位照 ChatGPT「每日穿搭 STYLE JOURNAL」PDF：id d no(LOOK) t sub occ note hair disc bd(身形)，img(主圖 2:3) ref(對照原圖) abc(美感練習示意圖)
           items:[{c 分類 top/outer/bottom/dress/shoes/bag/acc/other, cl 類別名, b 品牌, n 品名, v 顏色尺寸, u 網址(https)}]
           colors[{n,h,x}] tips[{t,x,cr 從主圖裁切的位置}] fits[{k,x}] st stx rt rd rc lt ld lc sq sqd sopt[{k,n}] sans sax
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
const CAT={top:'上衣',outer:'外套',bottom:'下身',dress:'洋裝／連身',shoes:'鞋子',bag:'包包',acc:'配件',other:'其他'};
  // 單品圖示：先看分類名稱（長裙、吊飾、襪子…），再看品名，都對不到才用大類的圖示
  // 單品前面的線條圖示（不放表情符號）：襪子、首飾看名字，其他看分類，配件和其他用吊牌
  const ICO={top:'M8 4 4 6.5 2.5 11l3 1V20h13v-8l3-1L20 6.5 16 4c-.6 1.8-2 2.8-4 2.8S8.6 5.8 8 4z',outer:'M8.5 3 5 5.5 3 15h3v6h12v-6h3L19 5.5 15.5 3 12 8zM12 8v13',bottom:'M7 3h10l1.5 18h-5L12 9l-1.5 12h-5zM6.8 6.5h10.4',dress:'M9 3v3L7.5 9.5 10 12 5 21h14l-5-9 2.5-2.5L15 6V3l-3 2.5zM10 12h4',shoes:'M3 8.5V17h18c0-3-2-4-5-4.5C13 12 11 10.5 10 8c-2 1.5-5 2-7 .5zM3 17v2.5h18V17',bag:'M5 10h14l1.5 10h-17zM8.5 10V8a3.5 3.5 0 0 1 7 0v2',gem:'M7 4h10l4 5-9 11L3 9zM3 9h18M9 9l3 11 3-11',sock:'M9 3h7v9l-6 7a3.6 3.6 0 0 1-5-5l4-4zM9 6.5h7',tag:'M4 4h8l8.5 8.5-8 8L4 12zM8 8h.01'};
  const ico=i=>{const t=(i.cl||'')+(i.c==='acc'?i.n:''),k=/襪/.test(t)?'sock':/項鍊|戒指|耳環|耳針|耳夾|手鍊|胸針/.test(t)?'gem':ICO[i.c]?i.c:'tag';
    return `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${ICO[k]}"/></svg>`};
  const CO=Object.keys(CAT);
  const WD='日一二三四五六';
  const today=()=>new Date(Date.now()+8*36e5).toISOString().slice(0,10); // 台北日期
  const md=d=>{const [y,m,dd]=d.split('-').map(Number);const w=new Date(Date.UTC(y,m-1,dd)).getUTCDay();return `${m}/${dd}（${WD[w]}）`};
  const okU=u=>typeof u==='string'&&/^https:\/\//.test(u);
  const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};
  const demo=()=>{const svg=(a,b,t)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 900"><rect width="600" height="900" fill="${a}"/><circle cx="300" cy="150" r="70" fill="#f1d3b8"/><path d="M190 250h220l40 260H150z" fill="${b}"/><path d="M200 510h90l-10 230h-60zM310 510h90l-20 230h-60z" fill="#3d3a4a"/><path d="M200 740h80v40h-80zM320 740h80v40h-80z" fill="#bba4d5"/><text x="300" y="870" text-anchor="middle" font-family="sans-serif" font-size="30" fill="#1b1410" opacity=".55">${t}</text></svg>`);
    const d=n=>new Date(Date.now()+8*36e5-n*864e5).toISOString().slice(0,10);
    return [
      {id:'of1',d:d(0),no:'08',img:svg('#f6eedd','#e98a6b','DEMO 1'),ref:svg('#e6e0ef','#252327','REF'),abc:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 130"><rect width="1200" height="130" fill="#fff"/>'+[0,1,2].map(i=>`<rect x="${40+i*400}" y="10" width="320" height="110" rx="10" fill="#efe5d7"/><rect x="${120+i*400}" y="${30+i*20}" width="160" height="${70-i*20}" fill="#bba4d5"/><text x="${60+i*400}" y="40" font-size="28" font-family="sans-serif">${'ABC'[i]}</text>`).join('')+'</svg>'),
        t:'暖橘毛衣日',sub:'週六午後 / 直播前',occ:'直播',note:'今天冷，橘色毛衣配深色寬褲，鏡頭前顏色很亮。',
        colors:[{n:'暖橘',h:'#e98a6b',x:'從毛衣帶到唇色'},{n:'石墨灰',h:'#45434b',x:'寬褲壓住下半身'},{n:'丁香紫',h:'#bba4d5',x:'襪口露一點'}],hair:'雙頰掃一層淡橘，瀏海撥鬆。',
        tips:[{t:'領口翻一摺',x:'讓高領不要太緊。',cr:{x:.33,y:.12,w:.34,h:.16}},{t:'襪口露一點',x:'褲腳摺一圈。',cr:{x:.25,y:.78,w:.5,h:.16}}],
        items:[{c:'top',cl:'毛衣',b:'示範品牌',n:'粗針織高領毛衣',v:'橘 / L',u:'https://example.com/a'},{c:'bottom',cl:'褲子',n:'深灰直筒寬褲',v:'深灰 / L',u:'https://example.com/b'},{c:'shoes',n:'白色厚底球鞋'},{c:'acc',n:'金色小圓耳環',u:'https://example.com/c'}],
        bd:'168 cm / 58 kg 肩 40 胸 85 腰 75 臀 92 cm',fits:[{k:'毛衣',x:'L 號胸寬 56 cm，比胸圍多一些，手臂抬起不緊。'},{k:'寬褲',x:'腰圍 76 cm，坐下也舒服。'}],
        st:'讓一點紫色，從領口走到腳邊',stx:'同一個人，兩天的穿搭放在一起看。',rt:'01 書店的百褶短裙',rd:'短裙在膝上展開。',rc:['#a5988f','#252327','#bca5bc'],lt:'08 直播前的暖橘',ld:'橘色毛衣讓鏡頭前更亮。',lc:['#e98a6b','#45434b','#bba4d5'],
        sq:'褲腳要摺多高？',sqd:'同一雙襪子，只改褲腳高度。',sopt:[{k:'A',n:'蓋住襪口'},{k:'B',n:'露出一小截'},{k:'C',n:'露出半截襪筒'}],sans:'B',sax:'我選 B，紫色剛好和領口呼應。',disc:'示範資料，圖片為示意。'},
      {id:'of2',d:d(1),img:svg('#dfe8f2','#5b7fb5','DEMO 2'),t:'藍色週末',occ:'外出',items:[{c:'outer',n:'牛仔外套',u:'https://example.com/d'},{c:'top',n:'白 T'},{c:'bottom',n:'米色長裙'},{c:'bag',n:'帆布托特包',u:'https://example.com/e'}]},
      {id:'of3',d:d(2),img:svg('#efe3f5','#9b6bc0','DEMO 3'),t:'紫色連身裙',occ:'約會',note:'一件就搞定的懶人穿搭。',items:[{c:'dress',n:'紫色針織連身裙'},{c:'shoes',n:'黑色瑪莉珍鞋',u:'https://example.com/f'}]},
      {id:'of4',d:d(9),img:svg('#e9f2e3','#6c9a5a','DEMO 4'),t:'綠色上班日',occ:'日常',items:[{c:'top',n:'抹茶綠襯衫'},{c:'bottom',n:'黑色西裝褲'},{c:'acc',n:'玳瑁髮夾'}]},
      {id:'of5',d:d(35),img:svg('#f5ece0','#b88b5a','DEMO 5'),t:'奶茶色系',occ:'日常',items:[{c:'outer',n:'駝色大衣'},{c:'top',n:'奶茶色毛衣'},{c:'shoes',n:'短靴'}]}]};
  const SRC=(typeof OF!=='undefined'&&Array.isArray(OF))?OF:[];
  const L=(SRC.length?SRC:(/[?&](mock=true|ofdemo=1)\b/.test(location.search)?demo():[]))
    .filter(o=>o&&/^\d{4}-\d{2}-\d{2}$/.test(o.d)).map(o=>({...o,img:fx(o.img),ref:fx(o.ref),abc:fx(o.abc),items:(Array.isArray(o.items)?o.items:[]).filter(i=>i&&i.n).map(i=>({...i,c:CAT[i.c]?i.c:'other'}))}))
    .sort((a,b)=>b.d.localeCompare(a.d));
  if(!L.length){box.innerHTML='<p class="small">衣櫃整理中，第一套穿搭很快就會掛上來！</p>';return}

  // ---------- 一套穿搭的內容（今日穿搭和檢視窗共用） ----------
  const HX=h=>typeof h==='string'&&/^#[0-9a-fA-F]{6}$/.test(h)?h:'';
  const cssU=u=>String(u).replace(/["'\\()\s<>]/g,c=>'%'+c.charCodeAt(0).toString(16).padStart(2,'0'));
  const pic=(o,big)=>o.img?(big?`<img src="${E(IMG(o.img,'f'))}" alt="${E(md(o.d))}的穿搭${o.t?'：'+E(o.t):''}" loading="lazy" decoding="async">`
      :`<img ${IMGA(E(o.img),'(max-width:760px) 42vw, 200px')} alt="${E(md(o.d))}的穿搭" loading="lazy" decoding="async">`)
    :`<div class="ofph"><b>${E(o.t||md(o.d))}</b></div>`;
  const items=o=>o.items.length?`<ul class="ofitems">${[...o.items].sort((a,b)=>CO.indexOf(a.c)-CO.indexOf(b.c)).map(i=>`<li><span class="ofic" aria-hidden="true">${ico(i)}</span><span class="ofin"><small>${E(i.cl||CAT[i.c])}${i.b?` · ${E(i.b)}`:''}</small><b>${E(i.n)}</b>${i.v?`<em>${E(i.v)}</em>`:''}</span>${okU(i.u)?`<a class="btn ofgo" href="${E(i.u)}" target="_blank" rel="noopener nofollow" title="${E(host(i.u))}">看單品 ↗</a>`:''}</li>`).join('')}</ul>`:'<p class="small">這套還沒有列單品。</p>';
  const dots=L=>(L||[]).map(HX).filter(Boolean).map(h=>`<i style="background:${h}" title="${h}"></i>`).join('');
  // 細節圖：從主圖照記下的位置裁出來（cr 是 0～1 的比例）
  const crop=(o,cr)=>{if(!o.img||!cr||!(cr.w>0&&cr.h>0))return '';const w=Math.min(1,cr.w),h=Math.min(1,cr.h),cl=v=>Math.min(100,Math.max(0,v));
    const px=w<1?cl(cr.x/(1-w)*100):0,py=h<1?cl(cr.y/(1-h)*100):0;
    return `<span class="ofcrop" style="aspect-ratio:${(w*2/(h*3)).toFixed(3)};background-image:url(&quot;${E(cssU(IMG(o.img,'f')))}&quot;);background-size:${(100/w).toFixed(2)}% ${(100/h).toFixed(2)}%;background-position:${px.toFixed(2)}% ${py.toFixed(2)}%" aria-hidden="true"></span>`};
  const sec=(t,body,op)=>body?`<details class="ofsec"${op?' open':''}><summary>${t}</summary><div class="ofsecb">${body}</div></details>`:'';
  const more=o=>{
    const tips=(o.tips||[]).filter(x=>x&&x.t).map(x=>`<li>${crop(o,x.cr)}<span><b>${E(x.t)}</b>${x.x?`<small>${E(x.x)}</small>`:''}</span></li>`).join('');
    const fits=(o.fits||[]).filter(x=>x&&x.k&&x.x).map(x=>`<li><b>${E(x.k)}</b><span>${E(x.x)}</span></li>`).join('');
    const vs=o.ref||o.rt||o.lt?`${o.st?`<p class="ofst"><b>${E(o.st)}</b>${o.stx?`<br>${E(o.stx)}`:''}</p>`:''}<div class="ofvs">
      <figure>${o.ref?`<img src="${E(IMG(o.ref,'f'))}" alt="對照原圖" loading="lazy" decoding="async">`:''}<figcaption>${o.rt?`<b>${E(o.rt)}</b>`:''}${o.rd?`<span>${E(o.rd)}</span>`:''}<span class="ofdots">${dots(o.rc)}</span></figcaption></figure>
      <figure>${o.img?`<img src="${E(IMG(o.img,'f'))}" alt="今日穿搭" loading="lazy" decoding="async">`:''}<figcaption>${o.lt?`<b>${E(o.lt)}</b>`:''}${o.ld?`<span>${E(o.ld)}</span>`:''}<span class="ofdots">${dots(o.lc)}</span></figcaption></figure></div>`:'';
    const opts=(o.sopt||[]).filter(x=>x&&x.k);
    const qz=o.sq?`<p class="ofq"><b>${E(o.sq)}</b>${o.sqd?`<br>${E(o.sqd)}`:''}</p>${o.abc?`<img class="ofabc" src="${E(IMG(o.abc,'f'))}" alt="${E(o.sq)}的示意圖" loading="lazy" decoding="async">`:''}
      ${opts.length?`<ol class="ofopts">${opts.map(x=>`<li${x.k===o.sans?' class="me"':''}><b>${E(x.k)}</b> ${E(x.n)}${x.k===o.sans?' <span>← 我選這個</span>':''}</li>`).join('')}</ol>`:''}${o.sax?`<p class="ofsax">${E(o.sax)}</p>`:''}`:'';
    return sec('細節重點',tips?`<ul class="oftips">${tips}</ul>`:'')
      +sec('珞珞的試穿筆記',o.bd||fits?`${o.bd?`<p class="ofbd">${E(o.bd)}</p>`:''}${fits?`<ul class="offits">${fits}</ul>`:''}`:'')
      +sec('兩套造型對照',vs)+sec('美感練習',qz)};
  const detail=(o,big,lab)=>`<div class="ofshow"><div class="ofhang"><i class="ofhook" aria-hidden="true"></i><div class="ofpic">${pic(o,big)}</div></div>
    <div class="ofinfo"><p class="oflab">${lab?`<span class="oftoday">${lab}</span>`:''}${o.no?`<span class="ofno">LOOK ${E(o.no)}</span>`:''}<span>${E(md(o.d))}</span>${o.occ?`<span class="ofocc">${E(o.occ)}</span>`:''}</p>
      ${o.t?`<h3>${E(o.t)}</h3>`:''}${o.sub?`<p class="ofsub">${E(o.sub)}</p>`:''}${o.note?`<p class="ofnote">${E(o.note)}</p>`:''}
      ${(o.colors||[]).length?`<ul class="ofcols" aria-label="配色">${o.colors.filter(c=>c&&c.n).map(c=>`<li>${HX(c.h)?`<i style="background:${HX(c.h)}" aria-hidden="true"></i>`:''}<span><b>${E(c.n)}</b>${c.x?`<small>${E(c.x)}</small>`:''}</span></li>`).join('')}</ul>`:''}
      ${items(o)}${o.hair?`<p class="ofhair">${E(o.hair)}</p>`:''}
      ${more(o)}<p class="ofai">由 ChatGPT 每日搭配${o.disc?`。${E(o.disc)}`:''}</p></div></div>`;

  // ---------- 今日穿搭＋衣桿 ----------
  const T=today(),hero=L.find(o=>o.d===T)||L[0],heroLab=hero.d===T?'今日穿搭':'最新一套';
  const months=[...new Set(L.map(o=>o.d.slice(0,7)))],occs=[...new Set(L.map(o=>o.occ).filter(Boolean))];
  const F={m:'',occ:'',q:''};
  box.innerHTML=`<div class="ofward"><div class="rm-lamps" aria-hidden="true"><i></i><i></i></div>${detail(hero,1,heroLab)}</div>
    <h3 class="ofh rm-s">衣櫃裡的每一天 <small>共 ${L.length} 套</small></h3>
    <div class="ofbar">${occs.length>1?`<div class="ofchips" role="group" aria-label="場合"><button type="button" class="chip" data-oc="" aria-pressed="true">全部場合</button>${occs.map(o=>`<button type="button" class="chip" data-oc="${E(o)}" aria-pressed="false">${E(o)}</button>`).join('')}</div>`:''}
      <div class="ofsels">${months.length>1?`<label class="ofsel"><span>月份</span><select data-of="m"><option value="">全部</option>${months.map(m=>`<option value="${m}">${m.slice(0,4)} 年 ${+m.slice(5)} 月</option>`).join('')}</select></label>`:''}
      <label class="ofsel"><span>找單品</span><input type="search" data-of="q" placeholder="例如：毛衣、靴子" maxlength="30"></label>${L.length>1?'<button type="button" class="btn ofcmp" data-cmp>穿搭比較</button>':''}</div></div>
    <div class="ofrail"><div class="ofrack"><div class="ofgrid" id="ofgrid"></div></div></div>
    <dialog class="ofdlg" id="ofdlg" aria-label="穿搭檢視"><div id="ofview"></div></dialog>
    <dialog class="ofdlg ofcdlg" id="ofcdlg" aria-label="穿搭比較"><div id="ofcview"></div></dialog>`;
  const grid=box.querySelector('#ofgrid'),dlg=box.querySelector('#ofdlg'),view=box.querySelector('#ofview');
  let shown=[];
  const render=()=>{const q=F.q.trim().toLowerCase();
    shown=L.filter(o=>(!F.m||o.d.startsWith(F.m))&&(!F.occ||o.occ===F.occ)&&(!q||[o.t,o.sub,o.note,...(o.colors||[]).map(c=>c&&c.n),...o.items.map(i=>[i.n,i.b,i.cl,i.v,CAT[i.c]].join(' '))].join(' ').toLowerCase().includes(q)));
    grid.innerHTML=shown.length?shown.map((o,i)=>`<button type="button" class="ofcell${o.d===T?' now':''}" data-i="${i}" aria-label="${E(md(o.d))}${o.t?'，'+E(o.t):''}"><i class="ofhook" aria-hidden="true"></i><span class="ofpic">${pic(o,0)}</span><span class="ofcap"><b>${E(md(o.d))}</b><span>${o.no?'LOOK '+E(o.no)+' ':''}${E(o.t||o.occ||'')}</span></span></button>`).join('')
      :window.FWnone('closet')};
  const bar=box.querySelector('.ofbar');
  bar.addEventListener('change',e=>{const s=e.target.closest('select[data-of]');/* 搜尋框離開時也會觸發 change，重畫會吃掉剛點的那一下 */if(s){F[s.dataset.of]=s.value;render()}});
  bar.addEventListener('input',e=>{const s=e.target.closest('[data-of="q"]');if(s){F.q=s.value;render()}});
  bar.addEventListener('click',e=>{if(e.target.closest('[data-cmp]')){cmp();return}const b=e.target.closest('[data-oc]');if(!b)return;F.occ=b.dataset.oc;bar.querySelectorAll('[data-oc]').forEach(x=>x.setAttribute('aria-pressed',x===b));render()});
  render();

  // ---------- 檢視窗 ----------
  // V＝這次可以翻的清單（新到舊）：從衣桿點開就是篩選後的那幾套，按鈕直接寫會翻到哪一天，到頭就不能再按
  let cur=0,V=[];
  const nav=(k,o)=>`<button class="btn" type="button" data-ov="${k}"${o?` aria-label="${k==='prev'?'上一套':'下一套'}，${E(md(o.d))}${o.t?' '+E(o.t):''}"`:' disabled'}>${k==='prev'?'‹ 上一套':'下一套'}${o?` ${E(md(o.d))}`:''}${k==='next'?' ›':''}</button>`;
  const open=(i,list)=>{V=list||V;if(!V[i])return;cur=i;const o=V[cur];
    view.innerHTML=detail(o,1,o.d===T?'今日穿搭':'')+`<div class="ofctl">${V.length>1?nav('prev',V[cur+1]):''}${L.length>1?'<button class="btn" type="button" data-ov="cmp">跟別套比較</button>':''}${window.FWask?.('wear',o.id)||''}<button class="btn" type="button" data-ov="x">關閉</button>${V.length>1?nav('next',V[cur-1]):''}</div>`;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}dlg.tabIndex=-1;dlg.focus({preventScroll:true});dlg.scrollTop=0;window.FWitem?.('closet',o.id,o.t||o.d);window.FW?.sfx?.('slide')};
  view.addEventListener('click',e=>{const b=e.target.closest('[data-ov]');if(!b)return;const k=b.dataset.ov;if(k==='prev')open(cur+1);else if(k==='next')open(cur-1);else if(k==='cmp'){const o=V[cur];dlg.close();cmp(o)}else dlg.close()});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){open(cur+1);e.preventDefault()}else if(e.key==='ArrowRight'){open(cur-1);e.preventDefault()}});
  grid.addEventListener('click',e=>{const c=e.target.closest('.ofcell');if(c)open(+c.dataset.i,shown)});

  // ---------- 穿搭比較：兩套並排，換其中一套時另一套和衣桿的篩選都不動 ----------
  const cd=box.querySelector('#ofcdlg'),cv=box.querySelector('#ofcview');let C=[];
  const cell={
    '主色':o=>(o.colors||[]).filter(c=>c&&c.n).map(c=>`<span class="ofcc">${HX(c.h)?`<i style="background:${HX(c.h)}" aria-hidden="true"></i>`:''}${E(c.n)}</span>`).join(''),
    ...Object.fromEntries(CO.map(k=>[CAT[k],o=>o.items.filter(i=>i.c===k).map(i=>`<span>${E(i.n)}</span>`).join('')])),
    '場合':o=>E(o.occ||'未標註'),'情境':o=>E(o.sub||'')};
  const cdraw=()=>{const sel=n=>`<label class="ofsel"><span>${n?'右邊':'左邊'}</span><select data-cs="${n}">${L.map((o,i)=>`<option value="${i}"${o===C[n]?' selected':''}>${E(md(o.d))} ${E(o.t||'')}</option>`).join('')}</select></label>`;
    const rows=Object.entries(cell).map(([k,f])=>[k,...C.map(f)]).filter(r=>r[1]||r[2]);
    cv.innerHTML=`<h3 class="ofct">穿搭比較</h3><div class="ofcs">${sel(0)}${sel(1)}</div>
      <div class="ofch">${C.map((o,n)=>`<button type="button" data-co="${n}" aria-label="打開 ${E(md(o.d))} 的穿搭"><span class="ofpic">${pic(o,0)}</span><b>${E(o.t||md(o.d))}</b></button>`).join('')}</div>
      <dl class="ofcr">${rows.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]||'<em>沒有</em>'}</dd><dd>${r[2]||'<em>沒有</em>'}</dd></div>`).join('')}</dl>
      <div class="ofctl"><button class="btn" type="button" data-cx>關閉</button></div>`};
  const cmp=o=>{C=[o||C[0]||L[0]];const b=L.find(x=>x!==C[0]);C[1]=b;cdraw();try{cd.showModal()}catch(e){cd.setAttribute('open','')}cd.scrollTop=0;window.FW?.sfx?.('slide')};
  cd.addEventListener('change',e=>{const s=e.target.closest('[data-cs]');if(!s)return;const n=+s.dataset.cs,o=L[+s.value];if(o===C[1-n])C[1-n]=C[n];/* 選到同一套就左右對調 */C[n]=o;const y=cd.scrollTop;cdraw();cd.scrollTop=y;cv.querySelector(`[data-cs="${n}"]`).focus({preventScroll:true})});
  cd.addEventListener('click',e=>{if(e.target===cd||e.target.closest('[data-cx]')){cd.close();return}const b=e.target.closest('[data-co]');if(b){const o=C[+b.dataset.co];cd.close();open(L.indexOf(o),L)}});
  window.FWcloset={list:()=>L.slice(),open:id=>open(L.findIndex(o=>o.id===id),L)};
})();
