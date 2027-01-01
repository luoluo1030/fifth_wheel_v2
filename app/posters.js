/* fw-posters：博物館「📌 定格海報牆」（#posters，2027-01-01）
   - 資料：資料 repo 的 posters 集合 → 匯出成 const PO=[...]（圖在網站 posters/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp）
     id n(海報名稱) k(類別) ser(作品或活動) who(l/n/b 誰的) dt(入手日，可以只填年或年月) size(尺寸) story(入手故事) img w h(正面和寬高) img2(背面，有才有翻面按鈕)
     價格 pr、店家 shop 本來就不匯出
   - 版面：老街轉角的紅磚牆，海報用紙膠帶貼著，直式橫式混著排；張數少的時候每張比較大。點一張看大圖、入手故事，雙面的可以翻面
   - ?poster=<id>#posters 直接打開一張
   - ?mock=true 且沒有資料時用內建示範資料；?podemo=1 一律用示範資料（自動測試用，有真的資料之後也測得到） */
(()=>{
  const box=document.getElementById('poroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${E(u)}"`;
  const K={game:'遊戲',anime:'動畫',movie:'電影',live:'演唱會',illust:'插畫',other:'其他'},WN={l:'珞珞',n:'諾琳',b:'珞珞與諾琳'};
  const svg=(w,h,a,b,t)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${a}"/><circle cx="${w/2}" cy="${h*.48}" r="${Math.min(w,h)*.27}" fill="${b}"/><path d="M0 ${h*.8}q${w*.25}-${h*.16} ${w*.5} 0t${w*.5}-${h*.03}V${h}H0z" fill="#0005"/><text x="${w/2}" y="${h*.17}" font-size="${w*.1}" font-weight="900" fill="#fff3dc" text-anchor="middle" font-family="serif">${t}</text></svg>`);
  const demo=()=>[
    {id:'p1',n:'示範：貓咪大冒險',k:'game',ser:'貓咪大冒險',who:'l',dt:'2026-11-08',size:'B2',w:700,h:1000,img:svg(700,1000,'#c8702f','#f0b64a','貓咪大冒險'),img2:svg(700,1000,'#2b2440','#c8402f','這是背面'),story:'預購特典。\n背面還有另一張圖，猶豫很久要貼哪一面。'},
    {id:'p2',n:'示範：星空列車',k:'anime',who:'n',dt:'2026-08',size:'A3',w:700,h:1000,img:svg(700,1000,'#1d2b52','#fbe7a8','星空列車'),story:'看完電影當天在大廳拿到的。'},
    {id:'p3',n:'示範：海的那一邊',k:'movie',who:'b',dt:'2025',w:1200,h:800,img:svg(1200,800,'#3f8a86','#fff3dc','海的那一邊')},
    {id:'p4',n:'示範：夏夜演唱會',k:'live',who:'l',dt:'2025-07-20',w:700,h:1000,img:svg(700,1000,'#a03050','#ffe3b0','夏夜演唱會'),img2:svg(1000,700,'#5b1c3d','#ffe3b0','歌單在背面')},
    {id:'p5',n:'示範：森林信箱',k:'anime',who:'n',w:700,h:1000,img:svg(700,1000,'#4d7a3f','#f3d36b','森林信箱')},
    {id:'p6',n:'示範：古堡之夜',k:'game',who:'l',w:800,h:1000,img:svg(800,1000,'#7a2e2a','#e2a24c','古堡之夜')}];
  const SRC=typeof PO!=='undefined'&&Array.isArray(PO)?PO:[],Q=location.search;
  const ALL=(/[?&]podemo=1\b/.test(Q)?demo():SRC.length?SRC:/[?&]mock=true\b/.test(Q)?demo():[]).filter(p=>p&&p.n&&p.img)
    .map(p=>({...p,k:K[p.k]?p.k:'other',ar:+p.w>0&&+p.h>0?Math.max(.4,Math.min(2.6,p.w/p.h)):.7}));
  const street=h=>`<div class="po-street"><i class="po-ivy l" aria-hidden="true"></i><i class="po-ivy r" aria-hidden="true"></i><i class="po-crack l" aria-hidden="true"></i><i class="po-crack r" aria-hidden="true"></i><p class="po-sign" aria-hidden="true">定格海報牆</p><i class="po-lamp l" aria-hidden="true"></i><i class="po-lamp r" aria-hidden="true"></i>${h}<i class="po-fern" aria-hidden="true"></i><i class="po-tree" aria-hidden="true"></i>${['mail','bench','pail','roll'].map(k=>`<i class="po-p po-${k}" aria-hidden="true"></i>`).join('')}</div>`;
  if(!ALL.length){box.innerHTML=street(`<p class="po-none">海報還在路上，貼好就看得到。</p><div class="po-wall" style="--h:260px" aria-hidden="true">${[.7,.7,1.5].map((a,i)=>`<span class="po-it po-gap" style="--ar:${a};--r:${[-1.5,1,-.8][i]}deg"></span>`).join('')}</div>`);return}

  const dTxt=d=>{const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(d||'');return m?`${m[1]} 年${m[2]?` ${+m[2]} 月`:''}${m[3]?` ${+m[3]} 日`:''}`:''};
  // 歪的角度、大小依 id 固定，重新整理不會亂跳
  const HASH=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
  const KS=Object.keys(K).filter(k=>ALL.some(p=>p.k===k));let kind='',cur=ALL,at=-1,back=false;
  box.innerHTML=`${KS.length>1?`<div class="po-tabs" role="group" aria-label="海報類別"><button type="button" class="chip" data-pk="" aria-pressed="true">全部 ${ALL.length}</button>${KS.map(k=>`<button type="button" class="chip" data-pk="${k}" aria-pressed="false">${K[k]} ${ALL.filter(p=>p.k===k).length}</button>`).join('')}</div>`:''}${street('<div class="po-wall" id="powall"></div>')}
    <dialog class="po-dlg" id="podlg" aria-label="海報介紹"><div id="poview"></div></dialog>`;
  const wall=box.querySelector('#powall'),dlg=box.querySelector('#podlg'),view=box.querySelector('#poview');
  const item=p=>{const h=HASH(p.id);
    return `<button type="button" class="po-it${p.ar>1.1?' po-w':''}" data-po="${E(p.id)}" style="--ar:${p.ar};--r:${[-1.6,1.2,-.8,1.8,-1.2,.7][h%6]}deg;--s:${[1,.9,1,.94][(h>>4)%4]}" aria-label="${E(`${p.n}，${K[p.k]}海報${p.img2?'，正反兩面':''}`)}" aria-haspopup="dialog"><img ${IMGA(E(p.img),'(max-width:760px) 90vw, 560px')} alt="" loading="lazy" decoding="async">${p.img2?'<span class="po-two" aria-hidden="true">正反兩面</span>':''}</button>`};
  const render=()=>{cur=ALL.filter(p=>!kind||p.k===kind);const n=cur.length;
    wall.style.setProperty('--h',(n<4?470:n<7?390:330)+'px');wall.innerHTML=cur.map(item).join('');
    box.querySelectorAll('[data-pk]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pk===kind))};
  render();

  // ---------- 看大圖、入手故事、翻面 ----------
  const turn=()=>{const f=view.querySelector('.po-flip'),b=view.querySelector('[data-pflip]'),a=view.querySelector('.po-full'),p=cur[at];if(!b)return;
    f.classList.toggle('bk',back);[...f.children].forEach((x,i)=>x.setAttribute('aria-hidden',(i===1)!==back));
    b.textContent=back?'翻回正面':'翻到背面';a.href=IMG(back?p.img2:p.img,'f');view.querySelector('.po-side').textContent=back?'背面':'正面'};
  const open=id=>{let i=cur.findIndex(p=>String(p.id)===String(id));if(i<0){i=ALL.findIndex(p=>String(p.id)===String(id));if(i<0)return;cur=ALL}
    at=i;back=false;const p=cur[i];window.FWseen?.('posters',p.id,p.n,p.img);
    const dl=[['類別',K[p.k]],['作品',p.ser],['收藏者',WN[p.who]],['入手',dTxt(p.dt)],['尺寸',p.size]].filter(x=>x[1]);
    view.innerHTML=`<div class="po-v"><div class="po-stage"><div class="po-flip"><figure><img src="${E(IMG(p.img,'f'))}" alt="${E(p.n)}${p.img2?'，正面':''}" decoding="async"></figure>${p.img2?`<figure aria-hidden="true"><img src="${E(IMG(p.img2,'f'))}" alt="${E(p.n)}，背面" decoding="async"></figure>`:''}</div>${p.img2?'<span class="po-side" role="status">正面</span>':''}</div>
      <div class="po-card"><p class="po-no">第 ${i+1} 張，共 ${cur.length} 張</p><h3 data-noi18n>${E(p.n)}</h3><dl>${dl.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>${p.story?`<h4>入手故事</h4><p class="po-story">${E(p.story)}</p>`:''}
        <div class="po-act">${p.img2?'<button type="button" class="btn p" data-pflip>翻到背面</button>':''}<a class="btn po-full" href="${E(IMG(p.img,'f'))}" target="_blank" rel="noopener">看大圖</a></div>
        <div class="po-act po-end">${cur.length>1?'<button type="button" class="btn" data-pn="-1">上一張</button><button type="button" class="btn" data-pn="1">下一張</button>':''}<button type="button" class="btn" data-px>關閉</button></div></div></div>`;
    dlg.scrollTop=0;if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}window.FW?.sfx?.('slide')}};
  const flip=()=>{if(!cur[at]?.img2)return;back=!back;turn();dlg.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});window.FW?.sfx?.('slide')};
  const step=d=>{if(cur.length<2)return;open(cur[(at+d+cur.length)%cur.length].id);view.querySelector(`[data-pn="${d}"]`)?.focus({preventScroll:true})};
  box.addEventListener('click',e=>{const k=e.target.closest('[data-pk]'),p=e.target.closest('[data-po]');if(k){kind=k.dataset.pk;render()}else if(p)open(p.dataset.po)});
  view.addEventListener('click',e=>{const n=e.target.closest('[data-pn]');if(e.target.closest('[data-px]'))dlg.close();else if(n)step(+n.dataset.pn);else if(e.target.closest('[data-pflip],.po-flip'))flip()});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();step(e.key==='ArrowLeft'?-1:1)}});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  let did=false;const deep=()=>{if(did||location.hash!=='#posters')return;const id=new URLSearchParams(location.search).get('poster');if(id){did=true;setTimeout(()=>open(id),80)}};
  addEventListener('hashchange',deep);deep();
  window.FWposters={list:()=>ALL.slice(),open};
})();
