/* fw-store：粉絲互動「🚃 移動商店」（#store，2026-12-31，珞珞選的草圖 B）——三節商店車廂：一號車自製周邊、二號車二手收藏、三號車數位商品
   - 只展示，不收款：購買鈕開新分頁到外部賣場（7-11 賣貨便、數位賣場…），這一頁沒有購物車、不收個資。
   - 資料：資料 repo 的 store 集合 → 匯出成 const MT=[...]（照片在網站 store/<id>.jpg，去背的是 .png）
     id k(goods 自製周邊／used 二手收藏／dl 數位商品) n(名稱) amt(售價，新台幣整數) st(on 販售中／pre 預購中／sold 已售出)
     size mat(自製：尺寸、材質) cond flaw(二手：成色、瑕疵) fmt use(數位：檔案、使用範圍) x(介紹) ph[](照片，第一張放車窗) url(賣場連結 https) mk(賣場名稱)
   - 網站不知道外部賣場的庫存，「已售出」是後台手動改的。
   - 一節車廂一次擺 6 件（兩層、每層 3 件），多的用車廂上的 ‹ › 翻；1100px 以下一次看一節，下面列出那一節全部商品。
   - ?item=<id>#store 直接打開某一件；?storedemo=1 用示範資料（有真資料時也是，測試才不會跟著真資料變） */
(()=>{
  const box=document.getElementById('storebox');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${E(u)}"`;
  const K=[['goods','自製周邊','一號車'],['used','二手收藏','二號車'],['dl','數位商品','三號車']],KN=Object.fromEntries(K);
  const M='assets/museum/',demo=()=>[
    {id:'s1',k:'goods',n:'示範壓克力立牌',amt:320,size:'12 × 8 cm',mat:'透明壓克力',x:'這是示範商品，用來看版面。',ph:['assets/shop/globe.webp','assets/shop/pc3.webp',M+'giftboxes.webp'],url:'https://example.com/1',mk:'7-11 賣貨便'},
    {id:'s2',k:'goods',n:'示範明信片組',amt:150,st:'pre',size:'10 × 15 cm',mat:'雙面銅版紙',ph:['assets/shop/pc3.webp'],url:'https://example.com/2',mk:'7-11 賣貨便'},
    {id:'s3',k:'goods',n:'示範帆布袋',amt:480,ph:[M+'shopbag.webp'],url:'https://example.com/3',mk:'7-11 賣貨便'},
    {id:'s4',k:'goods',n:'示範福袋',amt:1280,ph:[M+'giftboxes.webp']},
    {id:'s5',k:'goods',n:'示範扭蛋',amt:60,ph:[M+'capsules.webp'],url:'https://example.com/5'},
    {id:'s6',k:'goods',n:'示範貼紙',amt:50,url:'https://example.com/6'},
    {id:'s7',k:'goods',n:'示範吊飾',amt:200,ph:[M+'goldrec.webp'],url:'https://example.com/7'},
    {id:'u1',k:'used',n:'示範復古電視',amt:900,cond:'九成新',flaw:'右下角有小刮痕，看照片 2',ph:[M+'tv.webp',M+'tv.webp'],url:'https://example.com/8',mk:'7-11 賣貨便',x:'陪我開了兩年台，功能都正常。'},
    {id:'u2',k:'used',n:'示範書堆',amt:450,cond:'書況良好',ph:[M+'bk_stack.webp'],url:'https://example.com/9',mk:'7-11 賣貨便'},
    {id:'u3',k:'used',n:'示範耳機',amt:1500,st:'sold',cond:'八成新',ph:[M+'headphones.webp'],url:'https://example.com/10'},
    {id:'u4',k:'used',n:'示範收納箱',amt:120,ph:[M+'crate.webp'],url:'https://example.com/11'},
    {id:'d1',k:'dl',n:'示範桌布包',amt:90,fmt:'PNG，24 MB',use:'限個人使用',ph:[M+'clapper.webp'],url:'https://example.com/12',mk:'數位賣場'},
    {id:'d2',k:'dl',n:'示範音效包',amt:0,fmt:'WAV',ph:[M+'goldrec.webp'],url:'https://example.com/13',mk:'數位賣場'}];
  const SRC=/[?&]storedemo=1\b/.test(location.search)?demo():typeof MT!=='undefined'&&Array.isArray(MT)?MT:[];
  const ALL=SRC.filter(x=>x&&x.n&&KN[x.k]).map(x=>({...x,st:/^(pre|sold)$/.test(x.st)?x.st:'on',ph:Array.isArray(x.ph)?x.ph:[],url:/^https:\/\//.test(x.url||'')?x.url:''}));
  const price=x=>+x.amt>0?'NT$ '+(+x.amt).toLocaleString('en-US'):'售價看賣場';
  const cut=u=>/\.(png|webp)$/i.test(u); // 去背照片直接站在層板上，一般照片放進立框
  const FALL={goods:M+'giftboxes.webp',used:M+'crate.webp',dl:M+'goldrec.webp'};
  const pic=(x,s)=>{const u=x.ph[0];return `<span class="mt-pic${u&&!cut(u)?' fr':''}" aria-hidden="true"><img ${IMGA(u||FALL[x.k],s)} alt="" loading="lazy" decoding="async"></span>`};
  const N=6;let flt='',car=(K.find(([k])=>ALL.some(x=>x.k===k))||K[0])[0];const pg={goods:0,used:0,dl:0};
  const list=k=>ALL.filter(x=>x.k===k&&(!flt||(flt==='sold')===(x.st==='sold')));
  const NONE={'':'這節車廂還在補貨',on:'這節車廂目前都賣完了',sold:'這節車廂還沒有售出的商品'};
  const cell=x=>`<li><button type="button" class="mt-it${x.st==='sold'?' sold':''}" data-mt="${E(x.id)}" aria-haspopup="dialog">${pic(x,'160px')}<span class="mt-n" data-noi18n>${E(x.n)}</span><span class="mt-tag">${price(x)}</span>${x.st==='sold'?'<em class="mt-st">已售出</em>':x.st==='pre'?'<em class="mt-pre">預購</em>':''}</button></li>`;
  const row=x=>`<li><button type="button" class="mt-row" data-mt="${E(x.id)}" aria-haspopup="dialog">${pic(x,'96px')}<span class="mt-ri"><b data-noi18n>${E(x.n)}</b><span>${price(x)}</span>${x.st==='on'?'':`<small>${x.st==='sold'?'已售出':'預購中'}</small>`}</span><i>看商品</i></button></li>`;
  box.innerHTML=`<div class="mt-tabs" role="group" aria-label="選車廂">${K.map(([k,n])=>`<button type="button" data-mcar="${k}">${n}</button>`).join('')}</div>
    <div class="mt-train">${K.map(([k,n,c])=>`<section class="mt-car" data-car="${k}" aria-labelledby="mth-${k}"><i class="mt-roof" aria-hidden="true"></i><div class="mt-body"><div class="mt-win"><ul class="mt-sh" aria-label="${n}"></ul><p class="mt-none" hidden></p></div><i class="mt-awn" aria-hidden="true"></i>
      <div class="mt-ft"><button type="button" class="mt-ar" data-mpg="-1" aria-label="${n}上一頁">‹</button><h3 id="mth-${k}"><span>${c}</span> <span>${n}</span></h3><button type="button" class="mt-ar" data-mpg="1" aria-label="${n}下一頁">›</button></div></div>
      <i class="mt-wh" aria-hidden="true"><b></b><b></b><b></b><b></b></i></section>`).join('')}</div>
    <div class="mt-flr"><i class="mt-bench" aria-hidden="true"></i><div class="mt-chips" role="group" aria-label="篩選商品">${[['','全部'],['on','還買得到'],['sold','已售出']].map(([v,n])=>`<button type="button" data-mf="${v}">${n}</button>`).join('')}</div><i class="mt-lug" aria-hidden="true"></i></div>
    <ul class="mt-rows" aria-label="這節車廂的商品"></ul>
    <dialog class="mt-dlg" aria-labelledby="mtdt"><div class="mt-card"></div><form method="dialog"><button class="mt-x" aria-label="關閉">✕</button></form></dialog>`;
  const $$=q=>[...box.querySelectorAll(q)],tr=box.querySelector('.mt-train');
  const draw=()=>{for(const [k] of K){const c=box.querySelector(`[data-car=${k}]`),L=list(k),n=Math.max(1,Math.ceil(L.length/N));pg[k]=Math.min(pg[k],n-1);
      c.classList.toggle('cur',k===car);c.querySelector('.mt-sh').innerHTML=L.slice(pg[k]*N,pg[k]*N+N).map(cell).join('');c.querySelector('.mt-sh').hidden=!L.length;
      const p=c.querySelector('.mt-none');p.hidden=!!L.length;p.textContent=NONE[flt];
      c.querySelectorAll('.mt-ar').forEach(b=>{b.hidden=n<2;b.disabled=+b.dataset.mpg<0?!pg[k]:pg[k]>n-2})}
    $$('[data-mcar]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mcar===car));$$('[data-mf]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mf===flt));
    box.querySelector('.mt-rows').innerHTML=list(car).map(row).join('')};
  box.querySelector('.mt-chips').hidden=!ALL.some(x=>x.st==='sold')||ALL.every(x=>x.st==='sold');
  // 商品卡
  const dlg=box.querySelector('dialog'),card=box.querySelector('.mt-card');let cur=null;
  const SPEC={goods:x=>[['尺寸',x.size],['材質',x.mat],['供應',x.st==='pre'?'預購':x.st==='on'?'現貨':'']],used:x=>[['成色',x.cond],['瑕疵',x.flaw],['數量','只有這一件']],dl:x=>[['檔案',x.fmt],['使用範圍',x.use],['交付','付款後下載，不會寄實體商品']]};
  const FIX=new Set(['現貨','預購','只有這一件','付款後下載，不會寄實體商品']);
  const open=id=>{const x=ALL.find(y=>String(y.id)===String(id));if(!x)return;cur=x;window.FWseen?.('store',x.id,x.n,x.ph[0]);
    const P=x.ph.length?x.ph:[FALL[x.k]],to=x.mk||'外部賣場';
    card.innerHTML=`<div class="mt-g ${x.k}"><div class="mt-big"><img ${IMGA(P[0],'(max-width:760px) 90vw,440px')} alt="${E(x.n)}" decoding="async">${x.st==='sold'?'<em class="mt-st">已售出</em>':''}</div>
      ${P.length>1?`<div class="mt-ths" role="group" aria-label="商品照片">${P.map((u,i)=>`<button type="button" data-mph="${i}" aria-label="照片 ${i+1}" aria-pressed="${!i}"><img ${IMGA(u,'64px')} alt="" decoding="async"></button>`).join('')}</div>`:''}</div>
      <div class="mt-i"><p class="mt-k">${KN[x.k]}</p><h3 id="mtdt" data-noi18n>${E(x.n)}</h3><p class="mt-p">${price(x)}</p>
      <dl>${SPEC[x.k](x).filter(([,v])=>v).map(([a,v])=>`<div><dt>${a}</dt><dd${FIX.has(v)?'':' data-noi18n'}>${E(v)}</dd></div>`).join('')}</dl>
      ${x.x?`<p class="mt-x2" data-noi18n>${E(x.x)}</p>`:''}
      ${x.st==='sold'?'<p class="mt-no">這件已經找到新主人了。</p>':x.url?`<a class="mt-buy" href="${E(x.url)}" target="_blank" rel="noopener noreferrer"><span>${x.st==='pre'?'前往預購':'前往購買'}</span>：<span${x.mk?' data-noi18n':''}>${E(to)}</span> ↗</a><p class="mt-note">會開新分頁。付款、寄送和個資都由賣場處理，伍輪網站不收款。</p>`:'<p class="mt-no">還沒開賣，賣場上架後這裡會有購買連結。</p>'}
      <p class="mt-sr"><button type="button" data-mlink>複製這件商品的網址</button><small role="status"></small></p></div>`;
    if(!dlg.open)dlg.showModal();card.scrollTop=0};
  box.addEventListener('click',async e=>{const t=e.target,q=s=>t.closest(s);let b;
    if(b=q('[data-mt]'))return open(b.dataset.mt);
    if(b=q('[data-mcar]')){car=b.dataset.mcar;return draw()}
    if(b=q('[data-mf]')){flt=b.dataset.mf;return draw()}
    if(b=q('[data-mpg]')){pg[q('[data-car]').dataset.car]+=+b.dataset.mpg;draw();if(b.disabled)b.parentNode.querySelector('.mt-ar:not(:disabled)')?.focus();return}
    if(b=q('[data-mph]')){card.querySelector('.mt-big img').outerHTML=`<img ${IMGA(cur.ph[b.dataset.mph],'(max-width:760px) 90vw,440px')} alt="${E(cur.n)}" decoding="async">`;card.querySelectorAll('[data-mph]').forEach(c=>c.setAttribute('aria-pressed',c===b));return}
    if(b=q('[data-mlink]')){const u=new URL(location.href);u.search='';u.searchParams.set('item',cur.id);u.hash='store';const m=b.nextElementSibling;try{await navigator.clipboard.writeText(u.href);m.textContent='已複製'}catch(x){m.textContent=u.href}return}
    if(t===dlg)dlg.close()});
  // 第一次走進來：列車進站（只跑一次，減少動態效果的人不跑）
  const arrive=()=>{if(location.hash!=='#store')return;removeEventListener('hashchange',arrive);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)tr.classList.add('go')};
  addEventListener('hashchange',arrive);arrive();
  draw();
  const q=new URLSearchParams(location.search).get('item');if(q&&ALL.some(x=>String(x.id)===q))setTimeout(()=>{if(location.hash==='#store')open(q)},400);
  window.FWstore={list:()=>ALL,open};
})();
