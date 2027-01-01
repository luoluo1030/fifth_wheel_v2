/* fw-posters：博物館「📌 定格海報牆」（#posters，2027-01-01）
   - 資料：資料 repo 的 posters 集合 → 匯出成 const PO=[...]（圖在網站 posters/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp）
     id n(海報名稱) k(類別) ser(作品或活動) who(l/n/b 誰的) dt(入手日，可以只填年或年月) size(尺寸) story(入手故事) img w h(正面和寬高) img2(背面，有才有翻面按鈕) fold(true 三折摺頁、2 對折一次：img 外側攤開、img2 內側攤開，可以一折一折打開)
     bt(沒有背面照時，翻過去看到的一段話，寫在牛皮紙上；有 img2 就不用)
     holo(雷射紙，轉動時變色) keep(雷射海報上用一般油墨印、不會變色的範圍，「x,y x,y …」百分比)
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
    {id:'p6',n:'示範：古堡之夜',k:'game',who:'l',w:800,h:1000,img:svg(800,1000,'#7a2e2a','#e2a24c','古堡之夜')},
    {id:'p7',n:'示範：三折摺頁',k:'movie',who:'l',w:1500,h:700,fold:true,img:svg(1500,700,'#35618a','#f0b64a','摺頁外側'),img2:svg(1500,700,'#2f6b57','#fff3dc','摺頁內側')},
    {id:'p10',n:'示範：對折宣傳單',k:'movie',who:'l',w:1416,h:1000,fold:2,img:svg(1416,1000,'#3f5f8f','#f4c95d','對折外側'),img2:svg(1416,1000,'#7a4b6b','#fff3dc','對折內側')},
    {id:'p8',n:'示範：雷射海報',k:'illust',who:'l',w:700,h:1000,holo:true,keep:'20,30 80,30 80,66 20,66',img:svg(700,1000,'#5a8fd0','#f0b64a','雷射海報')},
    {id:'p9',n:'示範：還沒拆的海報',k:'illust',who:'n',w:700,h:1000,img:svg(700,1000,'#2b2b2b','#6fa0d8','還沒拆'),bt:'背面長怎樣？\n館長也不知道。'}];
  const SRC=typeof PO!=='undefined'&&Array.isArray(PO)?PO:[],Q=location.search;
  const ALL=(/[?&]podemo=1\b/.test(Q)?demo():SRC.length?SRC:/[?&]mock=true\b/.test(Q)?demo():[]).filter(p=>p&&p.n&&p.img)
    .map(p=>({...p,bt:p.img2?'':String(p.bt||''),k:K[p.k]?p.k:'other',ar:+p.w>0&&+p.h>0?Math.max(.4,Math.min(2.6,p.w/p.h)):.7}));
  const street=h=>`<div class="po-street"><i class="po-ivy l" aria-hidden="true"></i><i class="po-ivy r" aria-hidden="true"></i><i class="po-crack l" aria-hidden="true"></i><i class="po-crack r" aria-hidden="true"></i><p class="po-sign" aria-hidden="true">定格海報牆</p><i class="po-lamp l" aria-hidden="true"></i><i class="po-lamp r" aria-hidden="true"></i>${h}<i class="po-fern" aria-hidden="true"></i><i class="po-tree" aria-hidden="true"></i>${['mail','bench','pail','roll'].map(k=>`<i class="po-p po-${k}" aria-hidden="true"></i>`).join('')}</div>`;
  if(!ALL.length){box.innerHTML=street(`<p class="po-none">海報還在路上，貼好就看得到。</p><div class="po-wall" style="--h:260px" aria-hidden="true">${[.7,.7,1.5].map((a,i)=>`<span class="po-it po-gap" style="--ar:${a};--r:${[-1.5,1,-.8][i]}deg"></span>`).join('')}</div>`);return}

  const dTxt=d=>{const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(d||'');return m?`${m[1]} 年${m[2]?` ${+m[2]} 月`:''}${m[3]?` ${+m[3]} 日`:''}`:''};
  // 歪的角度、大小依 id 固定，重新整理不會亂跳
  const HASH=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
  const KS=Object.keys(K).filter(k=>ALL.some(p=>p.k===k));let kind='',cur=ALL,at=-1,back=false,leaf=0;
  box.innerHTML=`${KS.length>1?`<div class="po-tabs" role="group" aria-label="海報類別"><button type="button" class="chip" data-pk="" aria-pressed="true">全部 ${ALL.length}</button>${KS.map(k=>`<button type="button" class="chip" data-pk="${k}" aria-pressed="false">${K[k]} ${ALL.filter(p=>p.k===k).length}</button>`).join('')}</div>`:''}${street('<div class="po-wall" id="powall"></div>')}
    <dialog class="po-dlg" id="podlg" aria-label="海報介紹"><div id="poview"></div></dialog>`;
  const wall=box.querySelector('#powall'),dlg=box.querySelector('#podlg'),view=box.querySelector('#poview');
  const FOLD=p=>p.fold&&p.img2?p.fold===2?2:3:0;   // 分成幾折，0 不是摺頁
  // 摺頁在牆上只露出封面：外側圖的最右邊那一折
  const item=p=>{const h=HASH(p.id),N=FOLD(p)||1,ar=p.ar/N;
    return `<button type="button" class="po-it${ar>1.1?' po-w':''}" data-po="${E(p.id)}" style="--ar:${ar};--r:${[-1.6,1.2,-.8,1.8,-1.2,.7][h%6]}deg;--s:${[1,.9,1,.94][(h>>>4)%4]}" aria-label="${E(`${p.n}，${K[p.k]}海報${p.img2?'，正反兩面':p.bt?'，背面有一段話':''}`)}" aria-haspopup="dialog"><img ${IMGA(E(p.img),`(max-width:760px) ${90*N}vw, ${560*N}px`)}${N>1?' style="object-position:100%"':''} alt="" loading="lazy" decoding="async">${p.img2?'<span class="po-two" aria-hidden="true">'+(p.fold?'可以打開':'正反兩面')+'</span>':p.bt?'<span class="po-two" aria-hidden="true">翻過來看</span>':p.holo?'<span class="po-two" aria-hidden="true">雷射變色</span>':''}</button>`};
  const render=()=>{cur=ALL.filter(p=>!kind||p.k===kind);const n=cur.length;
    wall.style.setProperty('--h',(n<4?470:n<7?390:330)+'px');wall.innerHTML=cur.map(item).join('');
    box.querySelectorAll('[data-pk]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pk===kind))};
  render();

  // ---------- 看大圖、入手故事、翻面 ----------
  // 三折摺頁：外側攤開是「折進去的那折｜封底｜封面」，內側攤開是「封面背後｜中間｜折進去那折的背後」。
  // leaf 0 合起來只看到封面、1 打開封面、2 全部攤開；中間那折不動，左右兩折繞著摺線往前蓋。
  // 對折一次（fold:2）：外側攤開是「封底｜封面」、內側是「左頁｜右頁」，右頁不動、只有左邊那折會翻，leaf 只有 0、1
  // 停著的時候每折是一整片；翻的時候換成 NS 條直條接起來，才彎得像紙
  const NS=14,RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  const foldHTML=p=>{const N=FOLD(p),bg=(u,x,n)=>`background-image:url('${E(u)}'),url('${E(IMG(u,'f'))}');background-size:${n*100}% 100%;background-position:${x/(n-1)*100}% 0`;
    const pg=(k,u,x,n)=>`<i class="po-pg ${k}" style="${bg(u,x,n)}"><b></b></i>`;
    const lf=(s,a,b)=>{let h='';for(let i=NS-1;i>=0;i--){const c=s==='l'?NS-1-i:i;h=`<div class="po-st">${pg('a',p.img2,a*NS+c,N*NS)}${pg('b',p.img,b*NS+NS-1-c,N*NS)}${h}</div>`}
      return `<div class="po-lf ${s}"><div class="po-fl">${pg('a',p.img2,a,N)}${pg('b',p.img,b,N)}</div>${h}</div>`};
    return `<div class="po-flip po-fold${N===2?' po-f2':''}" role="img" style="--ar:${p.ar}"><div class="po-sheet"><div class="po-lf m">${pg('a',p.img2,1,N)}${pg('b',p.img,N-2,N)}</div>${N===3?lf('r',2,0):''}${lf('l',0,N-1)}<i class="po-sh l"></i>${N===3?'<i class="po-sh r"></i>':''}</div></div>`};
  // 雷射海報：彩虹層只換底圖的色相（黑線、白底不動），keep 圈起來的地方疊回原圖。
  // 看滑鼠、手指或手機的角度決定顏色，沒人動的時候慢慢晃；系統設定減少動態時只跟著手動
  const pic=p=>{const im=`<img src="${E(IMG(p.img,'f'))}" alt="${E(p.n)}${p.img2?'，正面':''}" decoding="async">`;if(!p.holo)return im;
    const k=/^(\d{1,3}(\.\d+)?,\d{1,3}(\.\d+)?( |$)){3,}$/.test(p.keep||'')?p.keep.trim().split(' ').map(a=>a.split(',').map(v=>v+'%').join(' ')).join(','):'';
    return `<span class="po-holo" style="--ar:${p.ar}">${im}<i class="po-foil"></i>${k?`<img class="po-keep" src="${E(IMG(p.img,'f'))}" alt="" style="clip-path:polygon(${k})">`:''}<i class="po-shine"></i></span>`};
  const IOS=()=>typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function';
  let aim=null,gyro=false,g0=null;const clamp=v=>Math.max(-1,Math.min(1,v));
  const onGyro=e=>{if(e.gamma==null)return;g0=g0||[e.gamma,e.beta];aim=[clamp((e.gamma-g0[0])/28),clamp((e.beta-g0[1])/28)]};
  const gyroOn=()=>{if(!gyro){gyro=true;g0=null;addEventListener('deviceorientation',onGyro)}},gyroOff=()=>{if(gyro){gyro=false;removeEventListener('deviceorientation',onGyro)}aim=null};
  const holo=()=>{const h=view.querySelector('.po-holo');if(!h)return;let x=0,y=0,t0=0;aim=null;if(!IOS())gyroOn();
    const tick=t=>{if(!h.isConnected)return;t0=t0||t;const s=(t-t0)/1000,[a,b]=aim||(RM()?[0,0]:[Math.sin(s*.7)*.55,Math.sin(s*.43)*.35]);x+=(a-x)*.09;y+=(b-y)*.09;
      h.style.setProperty('--x',x.toFixed(4));h.style.setProperty('--y',y.toFixed(4));h.style.setProperty('--a',Math.min(1,Math.hypot(x,y)*1.5).toFixed(3));requestAnimationFrame(tick)};requestAnimationFrame(tick)};
  view.addEventListener('pointermove',e=>{const s=e.target.closest('.po-stage'),h=s?.querySelector('.po-holo');if(!h)return;const r=h.getBoundingClientRect();aim=[clamp((e.clientX-r.left)/r.width*2-1),clamp((e.clientY-r.top)/r.height*2-1)]});
  view.addEventListener('pointerout',e=>{if(e.target.closest('.po-stage')&&!e.relatedTarget?.closest?.('.po-stage'))aim=null});
  // iPhone 會照排版的尺寸先畫好每一折，再用 transform 放大，放大幾倍就糊幾倍。
  // 所以停著的時候直接用看到的大小排版（M＝排版放大幾倍，transform 剛好 1 倍）；翻的途中先不重排，停好才換，位置完全一樣看不出來
  let M=1;
  const fit=snap=>{const f=view.querySelector('.po-fold');if(!f)return;const a=cur[at].ar,w=f.clientWidth,h=f.clientHeight,W=Math.min(w,h*a),K=Math.min(w/(W*(leaf+1)/FOLD(cur[at])),h/(W/a)),s=f.firstElementChild,set=(k,v)=>f.style.setProperty(k,v);
    if(snap){M=K;s.style.transition='none'}
    set('--w',W*M+'px');set('--m',M);set('--k',K/M);set('--d',Math.min(1,M/K));if(snap){s.offsetWidth;s.style.transition=''}};
  addEventListener('resize',()=>fit(true));
  // 翻一折：手捏著外緣掀過頂點（外緣先走、摺線跟上，紙往前彎），放手後靠重力落下，
  // 空氣阻力讓外緣落後、快貼到桌面時氣墊減速，最後外緣慢一點貼平。a 是摺線的角度，q 是外緣多彎的角度
  // 合起來時兩折不能互相穿過：內折快貼平了封面才跟上，封面立起來的同時把內折壓平（A 記兩折現在的角度）
  let run=0,A={};
  const swing=(s,close,wait,id)=>{const L=view.querySelector('.po-lf.'+s),sh=view.querySelector('.po-sh.'+s),st=[...L.querySelectorAll('.po-st')],P=Math.PI,dir=s==='l'?1:-1;
    let a=0,v=0,q=0,w=0,t=0,last=0,held=true;A[s]=0;
    const draw=()=>{let pre=0;st.forEach((e,i)=>{let x=Math.max(0,Math.min(P,a+q*i/(NS-1)));if(close&&s==='r'){const k=Math.max(0,Math.min(1,(A.l/P-.02)/.13));x=P-(P-x)*(1-k*k*(3-2*k))}const r=dir*(close?x:P-x);e.style.transform=`rotateY(${r-pre}rad)`;pre=r;
        const d=.94*Math.cos(r)-.34*Math.sin(r);[d,-d].forEach((d,j)=>{const k=d-.94;e.children[j].style.filter=`brightness(${(k>0?1+k*1.6:1-Math.min(.62,-k*.5)).toFixed(3)})`})});
      sh.style.opacity=.55*Math.sin(a)*(wait?Math.max(0,Math.min(1,(a/P-.15)/.15)):1);sh.style.transform=`translateZ(calc(1.5px*var(--m,1))) scaleX(${.25+.75*Math.abs(Math.cos(a))})`};
    return new Promise(ok=>{draw();L.classList.add('mv');
      const tick=now=>{if(id!==run||!L.isConnected)return ok(false);let dt=last?Math.min(.05,(now-last)/1000):0;last=now;if(wait&&A.r<P*.85)dt=0;
        for(;dt>0;dt-=.004){t+=.004;let acc,bend;const u=Math.min(1,t/.7),hand=P*.75*(u*u*(3-2*u));if(a>P*.56)held=false;
          if(held){acc=110*(hand-a)-20*v;bend=.8*(hand-a)}else{acc=-12*Math.cos(a)-(1.4+.5/Math.max(.06,P-a))*v;bend=-.08*v}
          v+=acc*.004;a+=v*.004;if(a>=P){a=P;v=0}if(a<0){a=0;v=0}
          w+=(120*(bend-q)-24*w)*.004;q+=w*.004}
        A[s]=a;draw();if(t>2.6||(a>P-.004&&Math.abs(q)<.015&&Math.abs(w)<.3)){L.classList.remove('mv');sh.style.opacity=0;return ok(true)}
        requestAnimationFrame(tick)};requestAnimationFrame(tick)})};
  const fold=(was,first)=>{const mv=[],p=cur[at],two=FOLD(p)===2,f=view.querySelector('.po-fold'),t=back?'背面':(two?['封面','內側攤開']:['封面','打開封面','內側攤開'])[leaf],b=view.querySelector('[data-pleaf]'),id=++run;A={l:0,r:0};
    f.querySelectorAll('.mv').forEach(x=>x.classList.remove('mv'));f.querySelectorAll('.po-sh').forEach(x=>x.style.opacity=0);
    if(was!=null&&was!==leaf&&!RM()){if(leaf===1)mv.push(swing('l',false,false,id));else if(leaf===2)mv.push(swing('r',false,false,id));else{if(!two)mv.push(swing('r',true,false,id));mv.push(swing('l',true,!two,id))}}
    f.dataset.leaf=leaf;f.classList.toggle('bk',back);f.setAttribute('aria-label',`${p.n}，${t}`);view.querySelector('.po-side').textContent=t;
    b.hidden=back;b.textContent=(two?['打開','合起來']:['打開封面','全部攤開','合起來'])[leaf];view.querySelector('[data-pflip]').textContent=back?'翻回正面':'翻到背面';
    view.querySelector('.po-full').href=back||!leaf?p.img:p.img2;fit(first);
    if(!first)Promise.all([...mv,...f.firstElementChild.getAnimations().map(x=>x.finished.catch(()=>{}))]).then(()=>{if(id===run&&f.isConnected)fit(true)})};
  const turn=()=>{if(FOLD(cur[at]))return fold();const f=view.querySelector('.po-flip'),b=view.querySelector('[data-pflip]'),a=view.querySelector('.po-full'),p=cur[at];if(!b)return;
    f.classList.toggle('bk',back);[...f.children].forEach((x,i)=>x.setAttribute('aria-hidden',(i===1)!==back));
    b.textContent=back?'翻回正面':'翻到背面';a.href=back&&p.img2||p.img;view.querySelector('.po-side').textContent=back?'背面':'正面'};
  const open=id=>{let i=cur.findIndex(p=>String(p.id)===String(id));if(i<0){i=ALL.findIndex(p=>String(p.id)===String(id));if(i<0)return;cur=ALL}
    at=i;back=false;leaf=0;const p=cur[i];window.FWseen?.('posters',p.id,p.n,p.img);
    const dl=[['類別',K[p.k]],['作品',p.ser],['收藏者',WN[p.who]],['入手',dTxt(p.dt)],['尺寸',p.size]].filter(x=>x[1]);
    view.innerHTML=`<div class="po-v"><div class="po-stage">${FOLD(p)?foldHTML(p):`<div class="po-flip"><figure${p.holo?' class="po-hf"':''}>${pic(p)}</figure>${p.img2?`<figure aria-hidden="true"><img src="${E(IMG(p.img2,'f'))}" alt="${E(p.n)}，背面" decoding="async"></figure>`:p.bt?`<figure class="po-bt" aria-hidden="true"><div style="--ar:${p.ar}"><p>${E(p.bt)}</p></div></figure>`:''}</div>`}${p.img2||p.bt?'<span class="po-side" role="status">正面</span>':''}</div>
      <div class="po-card"><p class="po-no">第 ${i+1} 張，共 ${cur.length} 張</p><h3 data-noi18n>${E(p.n)}</h3><dl>${dl.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>${p.story?`<h4>入手故事</h4><p class="po-story">${E(p.story)}</p>`:''}
        <div class="po-act">${FOLD(p)?'<button type="button" class="btn p" data-pleaf>打開</button>':''}${p.img2||p.bt?'<button type="button" class="btn p" data-pflip>翻到背面</button>':''}${p.holo&&IOS()?'<button type="button" class="btn p" data-ptilt>轉動手機看變色</button>':''}<a class="btn po-full" href="${E(p.img)}" target="_blank" rel="noopener">看大圖</a></div>
        <div class="po-act po-end">${cur.length>1?'<button type="button" class="btn" data-pn="-1">上一張</button><button type="button" class="btn" data-pn="1">下一張</button>':''}<button type="button" class="btn" data-px>關閉</button></div></div></div>`;
    dlg.scrollTop=0;if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}window.FW?.sfx?.('slide')}if(FOLD(p))fold(null,true);if(p.holo)holo()};
  const flip=()=>{if(!cur[at]?.img2&&!cur[at]?.bt)return;back=!back;turn();dlg.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});window.FW?.sfx?.('slide')};
  const unfold=()=>{if(back)return flip();const was=leaf;leaf=(leaf+1)%FOLD(cur[at]);fold(was);dlg.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});window.FW?.sfx?.('slide')};
  const step=d=>{if(cur.length<2)return;open(cur[(at+d+cur.length)%cur.length].id);view.querySelector(`[data-pn="${d}"]`)?.focus({preventScroll:true})};
  box.addEventListener('click',e=>{const k=e.target.closest('[data-pk]'),p=e.target.closest('[data-po]');if(k){kind=k.dataset.pk;render()}else if(p)open(p.dataset.po)});
  view.addEventListener('click',e=>{const n=e.target.closest('[data-pn]');if(e.target.closest('[data-px]'))dlg.close();else if(e.target.closest('[data-ptilt]'))DeviceOrientationEvent.requestPermission().then(r=>{if(r==='granted'){gyroOn();e.target.closest('[data-ptilt]').hidden=true}}).catch(()=>{});else if(n)step(+n.dataset.pn);else if(e.target.closest('[data-pleaf],.po-fold'))unfold();else if(e.target.closest('[data-pflip],.po-flip'))flip()});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();step(e.key==='ArrowLeft'?-1:1)}});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML='';gyroOff()});
  let did=false;const deep=()=>{if(did||location.hash!=='#posters')return;const id=new URLSearchParams(location.search).get('poster');if(id){did=true;setTimeout(()=>open(id),80)}};
  addEventListener('hashchange',deep);deep();
  window.FWposters={list:()=>ALL.slice(),open};
})();
