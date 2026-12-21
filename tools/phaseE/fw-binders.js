/* fw-binders：卡牌收藏櫃的「📒 卡冊」分頁（2026-12-21）
   - 資料：資料 repo 的 binders 集合 → 匯出成 const CB=[...]（放在 const CD 前面，fw-cards.js 才看得到要不要加這個分頁）
     欄位：id n(冊名) br(品牌型號) c(書背顏色) sp(書背照) cv(封面照) pk(每頁格數 4/9/12) pg(頁數) who story
           sl {"頁-格": 卡片 id}（頁從 1 起、格從 0 起；只會有已公開的卡）
   - 版面：左邊卡冊清單，右邊書櫃裡並排的卡冊書背；點清單（或書背），那本卡冊會從書櫃抽出來，
     下面出現封面和介紹，按「📖 翻開」打開卡冊：電腦一次兩頁、手機一次一頁，卡袋裡的卡點一下用卡牌檢視窗看（反光、翻面）
   - 卡冊沒有照片時用顏色＋冊名畫書背和封面（伍輪自己的樣式）
   - fw-cards.js 切到這個分頁時呼叫 FWbinders.show(容器) */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('cards/')?GHV+p:p;
  const RM=matchMedia('(prefers-reduced-motion:reduce)'),WIDE=matchMedia('(min-width:880px)');
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
  const COLS={4:2,9:3,12:4};
  const HEX=/^#[0-9a-f]{6}$/i,PAL=['#7a3b2e','#2f4f6f','#3f6b4a','#6a4a7a','#8a6a2a','#22303a'];
  const SL=/^(\d+)-(\d+)$/;
  let B=null,cardsById=null;
  // 資料：真的卡冊，或 ?mock=true／?cdemo=1 時用示範卡排出兩本示範卡冊
  const load=()=>{if(B)return B;
    const L=window.FWcards?.list?.()||[];cardsById=new Map(L.map(c=>[c.id,c]));
    let src=(typeof CB!=='undefined'&&Array.isArray(CB))?CB:[];
    if(!src.length&&/[?&](mock=true|cdemo=1)\b/.test(location.search)){const ids=L.filter(c=>c.kind==='raw'||c.kind==='promo').map(c=>c.id);
      const sl=(a)=>Object.fromEntries(a.map((id,i)=>[`${1+Math.floor(i/9)}-${i%9}`,id]));
      src=[{id:'cb1',n:'示範卡冊・閃卡本',br:'9 格卡冊（示範）',c:'#7a3b2e',pk:9,pg:6,who:'l',story:'示範用的卡冊：點卡袋裡的卡可以拿出來看。',sl:sl(ids.concat(ids))},
        {id:'cb2',n:'示範卡冊・特典',c:'#2f4f6f',pk:4,pg:4,who:'n',sl:Object.fromEntries(ids.slice(0,3).map((id,i)=>['1-'+i,id]))},
        {id:'cb3',n:'示範卡冊・空的',c:'#3f6b4a',pk:12,pg:4,who:'b',sl:{}}]}
    B=src.filter(b=>b&&b.n).map((b,i)=>{const pk=COLS[b.pk]?+b.pk:9,pg=Number.isSafeInteger(+b.pg)&&+b.pg>=1?Math.min(+b.pg,200):10;
      const sl={};for(const [k,v] of Object.entries(b.sl||{})){const m=SL.exec(k);if(m&&+m[1]>=1&&+m[1]<=pg&&+m[2]<pk&&cardsById.has(v))sl[`${+m[1]}-${+m[2]}`]=v}
      return {...b,pk,pg,sl,c:HEX.test(b.c||'')?b.c:PAL[i%PAL.length],sp:fx(b.sp),cv:fx(b.cv)}});
    return B};
  const nIn=b=>Object.keys(b.sl).length;
  // 卡冊裡的卡照頁、格排好：[["頁-格", 卡片 id], ...]
  const order=b=>Object.entries(b.sl).map(([k,v])=>{const m=SL.exec(k);return [(+m[1])*1000+(+m[2]),k,v]}).sort((a,b)=>a[0]-b[0]).map(x=>[x[1],x[2]]);
  // 書背：有照片用照片，沒有就畫顏色＋直書冊名
  const spine=b=>b.sp?`<img src="${E(b.sp)}" alt="" decoding="async">`
    :`<span class="cbsp-band"></span><span class="cbsp-lab" aria-hidden="true">${[...String(b.n)].slice(0,14).map(ch=>ch.trim()?`<i>${E(ch)}</i>`:'<i class="sp"></i>').join('')}</span><span class="cbsp-band b2"></span><span class="cbsp-ring"></span>`;
  const cover=b=>b.cv?`<img ${IMGA(E(b.cv),'420px')} alt="${E(b.n)} 封面" decoding="async">`
    :`<div class="cbcv-art"><span class="cbcv-emb">FIFTH WHEEL</span><b>${E(b.n)}</b>${b.br?`<small>${E(b.br)}</small>`:''}<i></i></div>`;

  let root=null,sel=0;
  function show(host){
    const L=load();
    if(root){root.hidden=false;return}
    root=document.createElement('div');root.className='cbroom';host.appendChild(root);
    if(!L.length){root.innerHTML='<p class="small cbempty">卡冊整理中，卡冊書櫃很快就會擺上第一本！</p>';return}
    root.innerHTML=`<div class="cbwrap">
      <nav class="cblist" aria-label="卡冊清單"><h4>📒 卡冊清單 <small>${L.length} 本</small></h4><p class="cbhint">點一下抽出，雙擊翻開</p><div class="cblis">${L.map((b,i)=>`<button type="button" class="cbli" data-b="${i}" aria-pressed="false"><i style="background:${E(b.c)}"></i><span><b>${E(b.n)}</b><small>${nIn(b)} 張${b.who?'・'+E(WN[b.who]||''):''}</small></span></button>`).join('')}</div></nav>
      <div class="cbcase"><div class="cbshelf" role="group" aria-label="書櫃中並排的卡冊"><div class="cbrow">${L.map((b,i)=>`<button type="button" class="cbbook${b.sp?' ph':''}" data-b="${i}" style="--c:${E(b.c)}" aria-label="${E(b.n)}，${nIn(b)} 張卡">${spine(b)}</button>`).join('')}</div></div></div></div>
      <dialog class="cbdlg" aria-label="翻開的卡冊"><div class="cbopen"></div></dialog>`;
    // 點一下抽出；雙擊（或再點一下已抽出的那本）就抽出後翻開
    root.addEventListener('click',e=>{const t=e.target.closest('[data-b]');if(!t)return;const i=+t.dataset.b;
      if(i===sel&&root.querySelector('.cbbook.out'))openBinder(i);else pick(i,true)});
    const dlg=root.querySelector('.cbdlg');
    dlg.addEventListener('click',e=>{if(e.target===dlg){dlg.close();return}const k=e.target.closest('[data-cbk]')?.dataset.cbk;
      if(k==='prev')turn(-1);else if(k==='next')turn(1);else if(k==='x')dlg.close();
      const s=e.target.closest('[data-cbs]')?.dataset.cbs;
      if(s==='back'||e.target.classList.contains('cbshow')){putBack();return}
      if(s==='prev'||s==='next'){showStep(s==='next'?1:-1);return}
      if(s==='zoom'&&cur){const O=order(L[sel]);window.FWcards?.openIn?.(O.map(x=>x[1]),cur.id,O.findIndex(x=>x[0]===cur.k));return}
      const p=e.target.closest('.cbpk[data-id]');if(p)pullOut(p)});
    dlg.addEventListener('keydown',e=>{const f=cur?showStep:turn;if(e.key==='ArrowRight'){f(1);e.preventDefault()}else if(e.key==='ArrowLeft'){f(-1);e.preventDefault()}});
    // Esc：先把拿出來的卡放回去，再按一次才闔上卡冊
    dlg.addEventListener('cancel',e=>{if(cur){e.preventDefault();putBack()}});
    dlg.addEventListener('close',()=>{cur=null;dlg.querySelector('.cbopen').innerHTML='';dlg.querySelector('.cbshow')?.remove()});
    // 手機左右滑翻頁
    let sx=null;dlg.addEventListener('touchstart',e=>{sx=e.touches.length===1?e.touches[0].clientX:null},{passive:true});
    dlg.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)(cur?showStep:turn)(dx<0?1:-1)},{passive:true});
    WIDE.addEventListener?.('change',()=>{if(dlg.open)draw()});
    }

  // 從書櫃抽出一本：清單和書背同步標示
  let pickedAt=0;
  function pick(i,user){sel=i;pickedAt=performance.now();
    root.querySelectorAll('.cbli').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.b===i));
    root.querySelectorAll('.cbbook').forEach(x=>{x.classList.toggle('out',+x.dataset.b===i);x.setAttribute('aria-pressed',+x.dataset.b===i)});
    const bk=root.querySelector(`.cbbook[data-b="${i}"]`);if(user&&bk)bk.scrollIntoView({block:'nearest',inline:'center',behavior:RM.matches?'auto':'smooth'});
    if(user)window.FW?.sfx?.('tick')}

  // ---------- 翻開的卡冊 ----------
  let page=1;
  const per=()=>WIDE.matches?2:1;
  const lastPage=b=>{let m=0;for(const k in b.sl)m=Math.max(m,+SL.exec(k)[1]);return Math.max(1,Math.min(b.pg,m||1))};
  let busy=false;
  function openBinder(i){if(busy)return;const b=load()[i],dlg=root.querySelector('.cbdlg');if(!b||dlg.open)return;
    if(sel!==i||!root.querySelector('.cbbook.out'))pick(i,true);
    sel=i;page=1;const bk=root.querySelector(`.cbbook[data-b="${i}"]`);
    const show=()=>{try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}};
    if(RM.matches||!bk||!bk.animate){show();draw(true);window.FW?.sfx?.('slide');return}
    busy=true;
    // 先讓書從書櫃抽出來，再飛到眼前轉成封面，最後封面翻開
    setTimeout(()=>{
      const r0=bk.getBoundingClientRect();
      show();draw(true,true);
      const box=dlg.querySelector('.cbopen'),flap=box.querySelector('.cbflap'),r1=(flap||box.querySelector('.cbbk')).getBoundingClientRect();
      box.style.visibility='hidden';
      const fly=document.createElement('div');fly.className='cbfly';fly.style.setProperty('--c',b.c);fly.innerHTML=cover(b)+'<i class="cbfly-sp"></i>';
      dlg.appendChild(fly);window.FW?.sfx?.('slide');
      const at=(r,t)=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',transform:t});
      const mid={left:(r0.left+r1.left)/2,top:Math.max(8,Math.min(r0.top,r1.top)-20),width:(r0.width+r1.width)/2,height:(r0.height+r1.height)/2};
      const a=fly.animate([
        {...at(r0,'perspective(1200px) rotateY(82deg)'),opacity:.9,offset:0},
        {...at({left:r0.left,top:r0.top-40,width:r0.width,height:r0.height},'perspective(1200px) rotateY(80deg)'),opacity:1,offset:.22},
        {...at(mid,'perspective(1200px) rotateY(38deg)'),offset:.62},
        {...at(r1,'perspective(1200px) rotateY(0deg)'),offset:1}
      ],{duration:820,easing:'cubic-bezier(.45,.05,.25,1)',fill:'forwards'});
      const done=()=>{fly.remove();box.style.visibility='';busy=false;
        const f=box.querySelector('.cbflap');if(f)requestAnimationFrame(()=>requestAnimationFrame(()=>f.classList.add('go')))};
      a.onfinish=done;a.oncancel=done;
    },Math.max(0,380-(performance.now()-pickedAt)))}
  function turn(d){const b=load()[sel],n=per(),max=Math.ceil(b.pg/n)*n-n+1;const to=Math.max(1,Math.min(max,page+d*n));if(to===page)return;
    const book=root.querySelector('.cbbk');page=to;
    if(book&&!RM.matches){book.classList.remove('tl','tr');void book.offsetWidth;book.classList.add(d>0?'tr':'tl')}
    draw();window.FW?.sfx?.('tick')}
  const pocket=(b,p,s)=>{const id=b.sl[`${p}-${s}`],c=id&&cardsById.get(id);
    return c?`<button type="button" class="cbpk" data-id="${E(c.id)}" data-k="${p}-${s}" aria-label="${E(c.n)}${c.rar?'，'+E(c.rar):''}">${c.f?`<img ${IMGA(E(c.f),'(max-width:880px) 30vw, 120px')} alt="" loading="lazy" decoding="async">`:`<span class="cbph">${E(c.n)}</span>`}</button>`
      :'<span class="cbpk e" aria-hidden="true"></span>'};
  const pageHTML=(b,p)=>p>b.pg?'<section class="cbpg blank" aria-hidden="true"></section>'
    :`<section class="cbpg" aria-label="第 ${p} 頁" style="--cols:${COLS[b.pk]}"><div class="cbgr">${Array.from({length:b.pk},(_,s)=>pocket(b,p,s)).join('')}</div><span class="cbpn">${p}</span></section>`;
  function draw(first,hold){const b=load()[sel],n=per(),box=root.querySelector('.cbopen');
    if(page>b.pg)page=Math.max(1,b.pg-(b.pg-1)%n);if(n===2&&page%2===0)page--;
    const pages=[];for(let k=0;k<n;k++)pages.push(page+k);
    const last=lastPage(b);
    box.innerHTML=`<div class="cbhead"><h3>${E(b.n)}${b.br?`<small>${E(b.br)}</small>`:''}</h3><span>${n===2&&page+1<=b.pg?`第 ${page}–${page+1} 頁`:`第 ${page} 頁`}／共 ${b.pg} 頁・${nIn(b)} 張</span></div>
      <div class="cbbk${n===2?' two':''}" style="--c:${E(b.c)}">${pages.map(p=>pageHTML(b,p)).join('')}${first&&!RM.matches?`<div class="cbflap">${cover(b)}</div>`:''}</div>
      <div class="cbctl"><button class="btn" type="button" data-cbk="prev" aria-label="上一頁"${page<=1?' disabled':''}>‹ 上一頁</button>
        <span class="small">${last<b.pg?`卡片放到第 ${last} 頁`:''}</span>
        <button class="btn" type="button" data-cbk="next" aria-label="下一頁"${page+n>b.pg?' disabled':''}>下一頁 ›</button><button class="btn" type="button" data-cbk="x">闔上</button></div>`;
    const flap=box.querySelector('.cbflap');if(flap&&!hold)requestAnimationFrame(()=>requestAnimationFrame(()=>flap.classList.add('go')))}

  // ---------- 從卡袋抽出一張卡：卡往上滑出卡袋，飛到左邊展示，右邊顯示資料 ----------
  const KN={raw:'一般',slab:'鑑定',promo:'特典',pack:'卡包',frame:'卡框'},HN={none:'',holo:'閃卡',rev:'反閃',full:'全圖閃'};
  let cur=null;// {k:'頁-格', id}
  const rows=c=>[['系列',c.set],['卡號',c.no],['語言',c.lang],['稀有度',c.rar],['類型',(KN[c.kind]||'')+(HN[c.holo]?'・'+HN[c.holo]:'')],
    ['鑑定',c.kind==='slab'?[c.gco,c.gr].filter(Boolean).join(' '):''],['特典來源',c.src],['收藏者',WN[c.who]],['入手日',c.got]].filter(x=>x[1]);
  const where=k=>{const m=SL.exec(k);return `第 ${m[1]} 頁・第 ${+m[2]+1} 格`};
  function showHTML(c,k){const O=order(load()[sel]),i=O.findIndex(x=>x[0]===k);
    return `<div class="cbsh-card${c.holo&&c.holo!=='none'?' holo':''}">${c.f?`<img ${IMGA(E(c.f),'(max-width:760px) 70vw, 360px')} alt="${E(c.n)}" decoding="async">`:`<span class="cbph">${E(c.n)}</span>`}</div>
      <div class="cbsh-info"><p class="cbsh-at">📒 ${where(k)}</p><h3>${E(c.n)}</h3>
        <dl>${rows(c).map(([a,v])=>`<dt>${a}</dt><dd>${E(v)}</dd>`).join('')}</dl>${c.story?`<p class="cbsh-story">${E(c.story)}</p>`:''}
        <div class="cbsh-btn"><button class="btn" type="button" data-cbs="prev"${i<=0?' disabled':''} aria-label="上一張">‹</button><span class="small">${i+1} / ${O.length}</span><button class="btn" type="button" data-cbs="next"${i>=O.length-1?' disabled':''} aria-label="下一張">›</button>
          <button class="btn" type="button" data-cbs="zoom">🔍 反光・翻面</button><button class="btn p" type="button" data-cbs="back">放回卡冊</button></div></div>`}
  const rectOf=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  function pullOut(p){if(cur)return;const c=cardsById.get(p.dataset.id),dlg=root.querySelector('.cbdlg');if(!c)return;
    cur={k:p.dataset.k,id:c.id};
    const ov=document.createElement('div');ov.className='cbshow';ov.setAttribute('role','group');ov.setAttribute('aria-label',c.n);
    ov.innerHTML=`<div class="cbsh-in">${showHTML(c,cur.k)}</div>`;dlg.appendChild(ov);window.FW?.sfx?.('slide');
    const im=p.querySelector('img'),slot=ov.querySelector('.cbsh-card');
    if(RM.matches||!im||!im.animate){ov.classList.add('on');ov.querySelector('[data-cbs="back"]').focus({preventScroll:true});return}
    const r0=im.getBoundingClientRect(),r1=slot.getBoundingClientRect();
    const fly=im.cloneNode();fly.removeAttribute('loading');fly.className='cbfly2';dlg.appendChild(fly);
    p.classList.add('out');slot.classList.add('wait');requestAnimationFrame(()=>ov.classList.add('on'));
    const up={left:r0.left,top:r0.top-r0.height*.62,width:r0.width,height:r0.height};
    const a=fly.animate([{...rectOf(r0),transform:'rotate(0)'},{...rectOf(up),transform:'rotate(-3deg)',offset:.35},{...rectOf(r1),transform:'rotate(0)'}],
      {duration:700,easing:'cubic-bezier(.4,.05,.2,1)',fill:'forwards'});
    const done=()=>{fly.remove();slot.classList.remove('wait');ov.querySelector('[data-cbs="back"]')?.focus({preventScroll:true})};a.onfinish=done;a.oncancel=done}
  function putBack(){if(!cur)return;const dlg=root.querySelector('.cbdlg'),ov=dlg.querySelector('.cbshow'),k=cur.k;cur=null;
    const p=dlg.querySelector(`.cbpk[data-k="${k}"]`),im=p&&p.querySelector('img'),slot=ov&&ov.querySelector('.cbsh-card img');
    const end=()=>{ov?.remove();p?.classList.remove('out');p?.focus({preventScroll:true})};
    if(!ov)return end();
    if(RM.matches||!p||!im||!slot||!slot.animate){end();return}
    const r0=slot.getBoundingClientRect(),r1=im.getBoundingClientRect();
    const fly=slot.cloneNode();fly.className='cbfly2';dlg.appendChild(fly);slot.parentNode.style.visibility='hidden';ov.classList.remove('on');
    const up={left:r1.left,top:r1.top-r1.height*.62,width:r1.width,height:r1.height};
    const a=fly.animate([{...rectOf(r0)},{...rectOf(up),offset:.65},{...rectOf(r1)}],{duration:560,easing:'cubic-bezier(.4,.05,.2,1)',fill:'forwards'});
    const done=()=>{fly.remove();end()};a.onfinish=done;a.oncancel=done;window.FW?.sfx?.('tick')}
  // 展示中換上一張／下一張：卡冊跟著翻到那一頁，卡袋標成空的
  function showStep(d){if(!cur)return;const O=order(load()[sel]),i=O.findIndex(x=>x[0]===cur.k),nx=O[i+d];if(!nx)return;
    const dlg=root.querySelector('.cbdlg');dlg.querySelector(`.cbpk[data-k="${cur.k}"]`)?.classList.remove('out');
    cur={k:nx[0],id:nx[1]};const pg=+SL.exec(nx[0])[1],n=per(),want=n===2?pg-((pg-1)%2):pg;
    if(want!==page){page=want;draw()}
    dlg.querySelector(`.cbpk[data-k="${cur.k}"]`)?.classList.add('out');
    const ov=dlg.querySelector('.cbshow .cbsh-in');ov.innerHTML=showHTML(cardsById.get(nx[1]),nx[0]);
    ov.classList.remove('sw');void ov.offsetWidth;ov.classList.add('sw');window.FW?.sfx?.('tick')}

  window.FWbinders={show,hide:()=>{if(root)root.hidden=true},count:()=>load().length,list:()=>load().slice()};
})();
