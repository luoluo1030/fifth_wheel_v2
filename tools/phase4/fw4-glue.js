{/* Phase 4：雙人世界觀、社群共創與粉絲留存（需要主程式資料的部分） */
  const F4=FAN&&typeof FAN==='object'?FAN:{};const arr=a=>Array.isArray(a)?a:[];
  const okU=u=>/^https:\/\/\S+$/.test(u||'');const okImg=u=>okU(u)||/^[\w/.-]+\.(png|jpe?g|webp|gif)$/i.test(u||'');
  const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const tpeD=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Taipei'}));
  const ymd=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());const md=ymd.slice(5);
  const $=id=>document.getElementById(id);
  const copy=async(t,b,ok)=>{try{await navigator.clipboard.writeText(t);if(b){const o=b.textContent;b.textContent=ok||'✅ 已複製';setTimeout(()=>b.textContent=o,2200)}return true}catch(e){prompt('請手動複製',t);return false}};

  /* 4.1 背景微粒 */
  FW.particles();FW.pass.visit();

  /* 4.1 生日／紀念日彩帶（台北時間，一天放一次） */
  const party=[...arr(DAYS).filter(x=>x&&x.md===md).map(x=>x.t),...arr(PETS).filter(p=>p&&String(p.bday||'').slice(5)===md).map(p=>p.name+' 生日')];
  if(party.length){let done='';try{done=sessionStorage.getItem('fw-cft')||''}catch(e){}if(done!==ymd){setTimeout(()=>FW.confetti(7000),600);try{sessionStorage.setItem('fw-cft',ymd)}catch(e){}}}

  /* 4.1 隱藏彩蛋：Konami 或在搜尋框打通關密語 */
  const eg=F4.egg&&typeof F4.egg==='object'?F4.egg:{};FW.egg.cfg=eg;
  const word=String(eg.word||'').trim().toLowerCase();
  if(word)document.addEventListener('input',e=>{if(e.target.matches?.('input[type=search]')&&e.target.value.trim().toLowerCase()===word){e.target.value='';e.target.dispatchEvent(new Event('input',{bubbles:true}));FW.egg.show()}});

  /* ---------- 4.2 隨機小問答 ---------- */
  /* 每一題都有代號（r），選項的順序由考卷的種子決定：同一個分享連結在每個人的裝置上都是同一組題目、同樣的順序（R04-08）。
     v 黑膠、s 歌、o／f／k／h 動物的主人／愛吃／特技／討厭、t 標籤＋遊戲、g 四款比時數 */
  const seeded=t=>{let h=2166136261;for(const c of t)h=Math.imul(h^c.codePointAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/2**32}};
  const mix=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const qMake=(ref,seed)=>{const [k,...R]=ref.split(':'),id=R[0],rn=seeded(seed+ref);const mk=(q,a,o,x,go,at)=>{o=[...new Set(o.filter(Boolean).map(String).filter(x=>x!==String(a)))].sort();return o.length?{r:ref,q,a:String(a),x,go,at,o:mix([String(a),...mix(o,rn).slice(0,3)],rn)}:null};
    if(k==='v'){const V=arr(VN).filter(v=>v&&v.t&&v.a),v=V.find(v=>v.id===id);return v&&mk(`黑膠《${v.t}》是誰的作品？`,v.a,V.map(v=>v.a),[v.sub,v.y&&v.y+' 年發行'].filter(Boolean).join('，'),()=>window.FWvinylAt?.(v),'黑膠收藏間')}
    if(k==='s'){const S=arr(SG).filter(x=>x&&x.t&&x.a),x=S.find(x=>x.id===id);return x&&mk(`歌回唱過的〈${x.t}〉原唱是誰？`,x.a,S.map(x=>x.a),`${x.who||'我們'}在歌回唱過這首`,()=>window.FWsongs?window.FWsongs.open(x.id):location.hash='#songs','歌回典藏廳')}
    if('ofkh'.includes(k)&&k){const P=arr(PETS).filter(p=>p&&p.name),p=P.find(p=>p.id===id);if(!p)return null;const px=[p.title,p.kd].filter(Boolean).join('，'),pg=()=>{location.hash='#pet/'+encodeURIComponent(p.id)},pa='動物夥伴';
      if(k==='o'&&p.owner)return mk(`「${p.name}」是誰家的主子？`,FWown(p.owner),['珞珞','諾琳',FWown('珞珞 & 諾琳')],px,pg,pa);
      if(k==='f'&&p.food)return mk(`「${p.name}」最愛吃什麼？`,p.food,[...P.map(x=>x.food),'罐罐','肉泥','雞胸肉','乾乾'],px,pg,pa);
      if(k==='k'&&p.skill&&P.length>1)return mk(`哪位主子的特技是「${p.skill}」？`,p.name,P.map(x=>x.name),px,pg,pa);
      if(k==='h'&&p.hate)return mk(`「${p.name}」最討厭什麼？`,p.hate,[...P.map(x=>x.hate),'洗澡','吸塵器','剪指甲','看醫生'],px,pg,pa);return null}
    const hr=g=>Math.round(+g.h/60),gg=g=>()=>{location.hash='#games';setTimeout(()=>window.FWG?.find(g.id),150)},GS=arr(G).filter(g=>g&&g.n);
    if(k==='t'){const g=GS.find(g=>g.id===+id),t=R.slice(1).join(':'),T=GS.filter(g=>Array.isArray(g.t)&&g.t.length);if(!g||!arr(g.t).includes(t))return null;const no=T.filter(g=>!g.t.includes(t)).map(g=>g.n);return no.length>=3?mk(`哪款遊戲在伍輪圖鑑被標成「${t}」？`,g.n,no,'標籤：'+g.t.slice(0,4).join('、'),gg(g),'遊戲收藏館'):null}
    if(k==='g'){const four=id.split('-').map(i=>GS.find(g=>g.id===+i)).filter(g=>g&&+g.h>0);if(four.length<4)return null;const top=four.reduce((a,b)=>+b.h>+a.h?b:a);if(four.filter(g=>+g.h===+top.h).length>1)return null;return mk('這四款裡，我們玩最久的是哪一款？',top.n,four.map(g=>g.n),`玩了 ${hr(top).toLocaleString()} 小時`,gg(top),'遊戲收藏館')}
    return null};
  const qBank=()=>{const Q=[],vn=arr(VN).filter(v=>v&&v.t&&v.a&&v.id),sg=arr(SG).filter(x=>x&&x.t&&x.a&&x.id);
    if(new Set(vn.map(v=>v.a)).size>=3)shuf(vn).slice(0,6).forEach(v=>Q.push('v:'+v.id));if(new Set(sg.map(x=>x.a)).size>=3)shuf(sg).slice(0,5).forEach(x=>Q.push('s:'+x.id));
    arr(PETS).filter(p=>p&&p.name&&p.id).forEach(p=>Q.push('o:'+p.id,'f:'+p.id,'k:'+p.id,'h:'+p.id));
    const gs=arr(G).filter(g=>g&&g.n&&Array.isArray(g.t)&&g.t.length);shuf([...new Set(gs.flatMap(g=>g.t))]).slice(0,8).forEach(t=>Q.push('t:'+shuf(gs.filter(g=>g.t.includes(t)))[0].id+':'+t));
    const hs=arr(G).filter(g=>g&&g.n&&+g.h>0);for(let i=0;i<3&&hs.length>=4;i++)Q.push('g:'+shuf(hs).slice(0,4).map(g=>g.id).join('-'));
    const seed=Math.random().toString(36).slice(2,8),L=[];for(const r of shuf(Q)){const x=qMake(r,seed);if(x)L.push(x);if(L.length===10)break}return{seed,L}};
  const qCode=(seed,L)=>[seed,...L.map(q=>q.r)].join('~');
  const qRead=c=>{const [seed,...R]=String(c||'').slice(0,1500).split('~');if(!/^[a-z0-9]{3,8}$/.test(seed)||!R.length)return null;const L=R.slice(0,10).map(r=>qMake(r,seed));return{seed,L:L.filter(Boolean),lost:L.filter(x=>!x).length}};
  FW.qz={bank:qBank,code:qCode,read:qRead};
  const RANK=[[10,'伍輪靈魂伴侶'],[8,'資深車手'],[6,'小問答及格'],[3,'見習乘客'],[0,'剛上車的新朋友']];
  const rankOf=n=>RANK.find(r=>n>=r[0])[1];
  FW.ren.quiz=[({n,d,id})=>{const[c,x]=FW.cardBase(1080,1080,'伍輪隨機小問答');
        x.textAlign='center';x.fillStyle='#1b1410';x.font='900 260px "Noto Sans TC",sans-serif';x.fillText(String(n),540,430);x.font='900 60px "Noto Sans TC",sans-serif';x.fillText('/ 10 分',540,600);
        x.fillStyle='#ffd23f';x.fillRect(190,680,700,110);x.strokeStyle='#1b1410';x.lineWidth=6;x.strokeRect(190,680,700,110);x.fillStyle='#1b1410';x.font='900 54px "Noto Sans TC",sans-serif';x.fillText(rankOf(n),540,737);
        x.font='700 32px "Noto Sans TC",sans-serif';x.fillText('護照 '+id+'・'+d.replace(/-/g,'/'),540,880);x.fillText('來挑戰 → luoluo1030.github.io/fifth_wheel_v2',540,950);return c}];
  const quiz=()=>{const box=$('fw4qz');if(!box)return;let Q=[],i=0,sc=0,auto=false,seed='',from=null;
    // 歷次成績（最近 30 次，只存在這台裝置）：{n 分數, at, c 考卷}
    const HK='fw-quiz',his=()=>{try{const a=JSON.parse(localStorage.getItem(HK)||'[]');return Array.isArray(a)?a.filter(x=>x&&x.at&&x.n>=0&&x.n<=10):[]}catch(e){return[]}},hset=a=>{try{localStorage.setItem(HK,JSON.stringify(a.slice(0,30)))}catch(e){}};
    const hisHTML=()=>{const H=his();return H.length?`<details class="fw-qhis"><summary>歷次成績（${H.length} 次）</summary><ol>${H.slice(0,10).map((x,k)=>`<li><time>${new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}).format(x.at)}</time><b>${+x.n} 分</b>${x.c?`<button class="btn" type="button" data-qre="${k}">再考同一份</button>`:''}</li>`).join('')}</ol><button class="btn" type="button" data-q="hclr">清除成績紀錄</button></details>`:''};
    const start=o=>{o=o||qBank();Q=o.L;seed=o.seed;i=0;sc=0;delete box.dataset.lock;if(Q.length<(o.lost==null?5:1)){box.innerHTML='<p class="lvo">題庫還在準備中，等圖鑑資料多一點再來挑戰！</p>';return}show()};
    const show=()=>{const q=Q[i];box.innerHTML=`<p class="fw-qn">第 ${i+1} / ${Q.length} 題・目前 ${sc} 分</p><p class="fw-qq">${esc(q.q)}</p><div class="fw-qo">${q.o.map((o,k)=>`<button class="btn" type="button" data-qo="${k}">${esc(o)}</button>`).join('')}</div><div class="fw-qr" role="status"></div><label class="fw-qa"><input type="checkbox" data-qauto${auto?' checked':''}> 答完自動換題</label>`};
    const next=()=>{delete box.dataset.lock;i++;if(i<Q.length){show();box.querySelector('[data-qo]')?.focus({preventScroll:true})}else end()};
    const end=()=>{const n=Math.round(sc/Q.length*10);FW.pass.quiz(n);hset([{n,at:Date.now(),c:qCode(seed,Q)},...his()]);if(n>=10)FW.confetti(4000);
      box.innerHTML=`<p class="fw-qs"><b>${n}</b> / 10 分</p><p style="text-align:center;font-weight:900;font-size:20px;margin:0 0 12px">稱號：${esc(rankOf(n))}</p><p class="fw-act"><button class="btn p" type="button" data-q="card">📸 下載成績卡</button><button class="btn" type="button" data-q="share">把這份考卷傳給朋友</button><button class="btn" type="button" data-q="again">換一份再考</button></p><p class="small" style="text-align:center">連結只帶題目，朋友看不到你的作答和分數。</p>${Q.some(q=>q.p!==q.a)?`<h4 class="fw-qh">錯題回顧</h4><ol class="fw-ql">${Q.map((q,k)=>q.p===q.a?'':`<li><b>${esc(q.q)}</b><span>正解：${esc(q.a)}${q.x?`。${esc(q.x)}`:''}</span><small>你選了：${esc(q.p)}</small><button class="btn" type="button" data-qg="${k}">去${esc(q.at)}看</button></li>`).join('')}</ol>`:''}${hisHTML()}`;box.dataset.score=n;pass()};
    box.addEventListener('click',async e=>{const o=e.target.closest('[data-qo]');
      if(o){if(box.dataset.lock)return;box.dataset.lock=1;const q=Q[i];q.p=q.o[+o.dataset.qo];const ok=q.p===q.a;if(ok)sc++;FW.sfx?.(ok?'pop':'tick');
        box.querySelectorAll('[data-qo]').forEach(b=>{b.disabled=true;if(q.o[+b.dataset.qo]===q.a)b.classList.add('fw-ok');else if(b===o)b.classList.add('fw-ng')});
        const at=i;box.querySelector('.fw-qr').innerHTML=`<p>${ok?'答對了！':`正解是「${esc(q.a)}」。`}${esc(q.x||'')}</p><button class="btn p" type="button" data-qn>${i+1<Q.length?'下一題':'看成績'}</button>`;box.querySelector('[data-qn]').focus({preventScroll:true});
        if(auto)setTimeout(()=>{if(auto&&i===at&&box.dataset.lock)next()},ok?700:1600);return}
      if(e.target.closest('[data-qn]')){if(box.dataset.lock)next();return}
      const g=e.target.closest('[data-qg]');if(g){Q[+g.dataset.qg]?.go?.();ret();return}
      const re=e.target.closest('[data-qre]');if(re){const o=qRead(his()[+re.dataset.qre]?.c);if(o?.L.length)start(o);return}
      const b=e.target.closest('[data-q]');if(!b)return;
      if(b.dataset.q==='again'||b.dataset.q==='start')start();if(b.dataset.q==='from')start(from);if(b.dataset.q==='hclr'){hset([]);b.closest('.fw-qhis').remove();return}
      if(b.dataset.q==='share'){const u=new URL(document.baseURI.split(/[?#]/)[0]);u.searchParams.set('quiz',qCode(seed,Q));if(FW.i18n?.get()==='en')u.searchParams.set('lang','en');u.hash='fans';
        if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'伍輪隨機小問答',url:u.href});return}catch(e){if(e?.name==='AbortError')return}}copy(u.href,b,'✅ 考卷連結已複製');return}
      if(b.dataset.q==='card'){const n=+box.dataset.score||0;FW.give(b,'quiz',ymd+'-'+n,`隨機小問答 ${n} 分`,{n,d:ymd,id:FW.pass.get().id},FW.fname('隨機小問答',n+'分'))}});
    box.addEventListener('change',e=>{if(e.target.matches('[data-qauto]'))auto=e.target.checked});
    // 去展館看答案時留一顆「回到考卷」，考卷還在原本那一頁
    const ret=()=>{document.getElementById('fw-qret')?.remove();const b=document.createElement('button');b.id='fw-qret';b.type='button';b.className='btn p';b.textContent='回到考卷';b.onclick=()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='#fans';setTimeout(()=>window.FWshop?.('quiz'),250);b.remove()};document.body.append(b);
      setTimeout(()=>addEventListener('hashchange',function f(){if(location.hash==='#fans'){b.remove();removeEventListener('hashchange',f)}}),600)};
    from=qRead(new URLSearchParams(location.search).get('quiz'));
    box.innerHTML=from?.L.length?`<p><b>朋友傳來一份考卷，共 ${from.L.length} 題。</b>你們的題目和順序一樣，考完再比分數。</p>${from.lost?`<p class="small">有 ${from.lost} 題的館藏已經撤下，所以少了幾題。</p>`:''}<p class="fw-act"><button class="btn p" type="button" data-q="from">開始作答</button><button class="btn" type="button" data-q="start">改考隨機題目</button></p>`:
      `<p>10 題隨機出題，題目來自黑膠、遊戲圖鑑、歌回和動物夥伴。考完可以下載成績卡，也可以把同一份考卷傳給朋友。</p><p class="fw-act"><button class="btn p" type="button" data-q="start">開始作答</button></p>${hisHTML()}`;
    if(from?.L.length&&location.hash==='#fans')addEventListener('load',()=>setTimeout(()=>window.FWshop?.('quiz'),300))};

  /* ---------- 4.2 粉絲護照 ---------- */
  // 館藏數量：收藏成就用來判斷現在拿不拿得到
  // 有些館的資料排在這支後面才載入，所以每次畫護照時再數
  const count=()=>{const c=f=>{try{const v=f();return Array.isArray(v)?v.filter(Boolean).length:undefined}catch(e){}};
    FW.have={vinyl:c(()=>VN),books:c(()=>BK),pets:c(()=>PETS),treasure:c(()=>EA),gear:c(()=>GR),model:c(()=>TS.filter(t=>t?.glb)),films:c(()=>FM)}}
  let ptab=0;const PORD=[2,5,8,0,1,3,6,4,7];   // 翻頁的順序；代號別的地方會用到，不要改
  addEventListener('DOMContentLoaded',()=>pass());
  const pass=()=>{const box=$('fw4ps');if(!box)return;count();const p=FW.pass.get();const all=FW.pass.badges(p),bs=all.filter(b=>ptab===6?b.hid:ptab===3?b.lim:!b.lim&&!b.hid&&!!b.need===(ptab===1)),n=f=>{const L=all.filter(f);return `${L.filter(b=>b.on).length} / ${L.length}`};
    const cv=FW.pass.coverAt(p);document.querySelectorAll('[data-pcv]').forEach(i=>{const u=`assets/shop/pc${cv}.webp`;if(i.getAttribute('src')!==u)i.src=u});box.closest('.fbox').style.setProperty('--po',`url(../assets/shop/po${cv}.webp)`);box.closest('.fbox').style.setProperty('--pm',`url(../assets/shop/pm${cv}.webp)`);
    const covers=()=>`<div class="fw-cvs" role="group" aria-label="護照封面">${FW.pass.covers.map(([t,d],i)=>{const ok=p.days.length>=d;return `<button type="button" data-cvp="${i}" aria-pressed="${i===cv}"${ok?'':' disabled'}><img src="assets/shop/pc${i}.webp" alt="" width="180" height="226" loading="lazy"><b>${t}</b><small>${ok?(i===cv?'使用中':'點一下換上'):`來訪滿 ${d} 天，還差 ${d-p.days.length} 天`}</small></button>`}).join('')}</div>`;
    const ti=(t,h)=>new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',...(h?{hour:'2-digit',minute:'2-digit',hour12:false}:{})}).format(t);
    const lims=()=>`<div class="lm-n"><p>在下面的時間打開網站就會蓋章，每年一枚（台灣時間）。</p><ul>${FW.pass.lims().filter(x=>x.y).sort((a,b)=>a.from-b.from).map(x=>{const h=x.k==='last',a=ti(x.from,h),b=ti(h?x.to:x.to-1,h);return `<li><b>${x.y} ${x.n}</b><span>${a===b?a:a+' 到 '+b}</span>${x.now?'<em>現在</em>':''}</li>`}).join('')}</ul></div>`;
    box.innerHTML=`<div class="fw-pp"><div><small>護照號碼</small><b>${esc(p.id)}</b></div><div><small>來訪</small><b>${p.days.length} 天</b></div><div><small>小問答最高</small><b>${p.quiz} 分</b></div><div><small>看過唱片</small><b>${p.vinyl.length} 張</b></div><div><small>推坑</small><b>${p.wish} 次</b></div></div>${ptab===4?'':window.FWframe?.mini(p)||''}
      <div class="fw-qn fw-ptb" role="group" aria-label="護照右頁">${PORD.map(i=>`<button type="button" data-ptab="${i}" aria-pressed="${i===ptab}">${['徽章','收藏成就','換封面','限定章','展示框','入館紀錄','隱藏成就','館長留言','展館印章'][i]}<small>${[()=>n(b=>!b.need&&!b.lim&&!b.hid),()=>n(b=>b.need),()=>'',()=>all.filter(b=>b.lim).length+' 枚',()=>'',()=>p.days.length+' 天',()=>n(b=>b.hid),()=>'',()=>window.FWbook?.halls(p)||''][i]()}</small></button>`).join('')}</div><div class="fw-pgr"><button type="button" class="btn" data-pgo="-1"${ptab===PORD[0]?' disabled':''}>‹ 上一頁</button><span aria-live="polite">第 ${PORD.indexOf(ptab)+1} 頁，共 ${PORD.length} 頁</span><button type="button" class="btn" data-pgo="1"${ptab===PORD[PORD.length-1]?' disabled':''}>下一頁 ›</button></div>${ptab===2?covers():ptab===4?window.FWframe?.ui(p)||'':ptab===5||ptab>6?window.FWbook?.page(ptab,p)||'':''}<div class="fw-bdg"${[2,4,5,7,8].includes(ptab)?' hidden':''}>${bs.map(b=>`<span class="${b.on?'on':''}" title="${esc(b.d)}"><i>${b.on?b.i:'🔒'}</i>${esc(b.t)}<small>${esc(b.d)}</small></span>`).join('')}${ptab===3?lims():''}</div>
      <p class="fw-act"><button class="btn p" type="button" data-ps="card">📸 下載護照卡</button><a class="btn" href="#keep">打開紀念品櫃</a><button class="btn" type="button" data-ps="exp">匯出代碼</button><button class="btn" type="button" data-ps="imp">匯入代碼</button><button class="btn" type="button" data-ps="file">下載備份檔</button>${FW.pass.bak()?'<button class="btn" type="button" data-ps="undo">退回匯入前</button>':''}</p><p class="fw-psm" role="status"></p>
      <p class="small" style="color:var(--soft);margin:0">不用註冊，紀錄存在這台裝置的瀏覽器。換手機前先「匯出代碼」或下載備份檔，到新手機「匯入代碼」就能接續。清除瀏覽器資料會一起清掉。代碼和備份檔裡有你寫的時光膠囊和紀念日，不要貼給別人。</p>`;window.FWframe?.after(box)};
  window.FWpgo=(d,foc)=>{const i=PORD.indexOf(ptab)+d;if(i<0||i>=PORD.length)return false;ptab=PORD[i];pass();window.FWbook?.turn(d);if(foc)($('fw4ps').querySelector(`[data-pgo="${d}"]:not(:disabled)`)||$('fw4ps').querySelector('[data-pgo]:not(:disabled)')).focus({preventScroll:true});return true};
  window.FWpass=()=>pass();window.FWpsay=t=>psay(t);
  document.addEventListener('click',e=>{const t=e.target.closest('[data-ptab]'),c=e.target.closest('[data-cvp]');
    if(t){const d=PORD.indexOf(+t.dataset.ptab)-PORD.indexOf(ptab);ptab=+t.dataset.ptab;pass();window.FWbook?.turn(d);$('fw4ps').querySelector(`[data-ptab="${ptab}"]`)?.focus({preventScroll:true})}
    const g=e.target.closest('[data-pgo]');if(g)window.FWpgo(+g.dataset.pgo,1)
    if(c){const ok=FW.pass.cover(+c.dataset.cvp);pass();$('fw4ps').querySelector(`[data-cvp="${c.dataset.cvp}"]`)?.focus({preventScroll:true});psay(ok?'換好封面了':'沒有存成功，這台瀏覽器現在存不了東西')}});
  const psay=t=>{const m=$('fw4ps')?.querySelector('.fw-psm');if(m)m.textContent=t};
  // 匯入：貼代碼或選備份檔 → 先看兩邊差多少、選要用哪個號碼 → 確定才寫入
  const impDlg=()=>{let d=$('fw-imp');if(!d){d=document.createElement('dialog');d.id='fw-imp';d.className='fw-dlg';document.body.append(d);
      d.addEventListener('input',e=>{if(e.target.matches('textarea'))look(d)});
      d.addEventListener('change',async e=>{const f=e.target.matches('[type=file]')&&e.target.files[0];if(f){d.querySelector('textarea').value=f.size<4e6?await f.text().catch(()=>''):'';look(d)}});
      d.addEventListener('click',e=>{if(!e.target.closest('[data-ipok]'))return;const r=FW.pass.peek(d.querySelector('textarea').value);if(!r)return;
        if(FW.pass.imp(r,d.querySelector('[name=ipid]:checked')?.value==='inc')){d.close();pass();psay('匯入成功，兩邊的紀錄已經合併。不對的話可以按「退回匯入前」')}
        else d.querySelector('.fw-ipm').textContent='沒有存成功，這台瀏覽器現在存不了東西（可能是空間滿了或在無痕模式）。原本的紀錄沒有變。'})}
    d.innerHTML=`<h3>匯入護照</h3><label>貼上護照代碼（FW1. 開頭）<textarea rows="3" spellcheck="false" autocomplete="off"></textarea></label><label class="fw-ipf">或選備份檔 <input type="file" accept=".txt,text/plain"></label><div class="fw-ipv"></div><p class="fw-ipm" role="status"></p>`;d.showModal()};
  const look=d=>{const t=d.querySelector('textarea').value.trim(),v=d.querySelector('.fw-ipv'),m=d.querySelector('.fw-ipm');v.innerHTML=m.textContent='';if(!t)return;const r=FW.pass.peek(t);
    if(!r){m.textContent='代碼看起來不對，請確認有完整複製';return}const n=r.merge(r.cur.id),cnt=p=>FW.pass.badges(p).filter(b=>b.on).length;
    v.innerHTML=`<table><tr><th></th><th>這台</th><th>匯入的</th><th>合併後</th></tr>${[['來訪天數',p=>p.days.length],['小問答最高',p=>p.quiz],['看過唱片',p=>p.vinyl.length],['推坑次數',p=>p.wish],['徽章',cnt],['紀念品',p=>Object.keys(p.kp.s).length],['時光膠囊',p=>Object.values(p.kp.c).filter(c=>!c.x).length]].map(([l,f])=>`<tr><th>${l}</th><td>${f(r.cur)}</td><td>${f(r.inc)}</td><td><b>${f(n)}</b></td></tr>`).join('')}</table>
      ${r.idok&&r.inc.id!==r.cur.id?`<fieldset><legend>合併後用哪個護照號碼</legend><label><input type="radio" name="ipid" value="cur" checked> 這台的 ${esc(r.cur.id)}</label><label><input type="radio" name="ipid" value="inc"> 匯入的 ${esc(r.inc.id)}</label></fieldset>`:''}<p class="fw-act"><button class="btn p" type="button" data-ipok>合併進這台</button></p>`};
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-ps]');if(!b)return;const k=b.dataset.ps;
    if(k==='exp')copy(FW.pass.exp(),b,'✅ 代碼已複製');
    if(k==='imp')impDlg();
    if(k==='file'){FW.saveBlob(new Blob([FW.pass.exp()],{type:'text/plain'}),FW.fname('護照備份',FW.pass.get().id).replace(/png$/,'txt'));FW.shareSay(b,'saved')}
    if(k==='undo'){const ok=FW.pass.undo();pass();psay(ok?'已經回到匯入前的紀錄':'沒有退回成功，這台瀏覽器現在存不了東西')}
    if(k==='card'){const p=FW.pass.get();const bs=FW.pass.badges(p).filter(x=>x.on);const[c,x]=FW.cardBase(1080,1350,'伍輪粉絲護照');
      x.font='900 72px "Noto Sans TC",sans-serif';x.fillText(p.id,60,230);x.font='700 36px "Noto Sans TC",sans-serif';
      [['來訪',p.days.length+' 天'],['小問答最高',p.quiz+' 分'],['看過唱片',p.vinyl.length+' 張'],['推坑',p.wish+' 次']].forEach(([l,v],i)=>{const X=60+(i%2)*500,Y=330+Math.floor(i/2)*110;x.fillStyle='#5e5246';x.fillText(l,X,Y);x.fillStyle='#1b1410';x.font='900 48px "Noto Sans TC",sans-serif';x.fillText(v,X+200,Y);x.font='700 36px "Noto Sans TC",sans-serif'});
      x.fillText(`徽章 ${bs.length} 枚`,60,600);const fr=window.FWframe?.pick(p)||[];if(fr.length)x.drawImage(await FWframe.paint(fr.map(b=>b.k),FWK.tpe().slice(0,4)),60,640,960,599);else bs.filter(b=>!b.lim).slice(0,12).forEach((g,i)=>{const X=60+(i%4)*245,Y=650+Math.floor(i/4)*200;x.strokeStyle='#1b1410';x.lineWidth=4;x.strokeRect(X,Y,225,180);x.font='72px sans-serif';x.textAlign='center';x.fillText(g.i,X+112,Y+70);x.font='700 28px "Noto Sans TC",sans-serif';x.fillText(FW.fitText(x,g.t,210),X+112,Y+145);x.textAlign='left'});
      FW.shareSay(b,await FW.shareCanvas(c,FW.fname('護照',p.id)))}});

  /* ---------- 4.2 九宮格推坑圖 ---------- */
  const grid=()=>{const box=$('fw4gd');if(!box)return;const l=FW.gpick.list();
    box.innerHTML=`<p>在遊戲卡或黑膠頁按 <b>🧩</b> 收進來，挑 3 到 9 個就能做成一張推坑圖。</p>
      ${l.length?`<div class="fw-gl">${l.map((it,i)=>`<span>${it.k==='v'?'💿':'🎮'} ${esc(it.n)}<button type="button" data-gr="${i}" aria-label="移除 ${esc(it.n)}">✕</button></span>`).join('')}</div>`:'<p class="lvo">還沒挑任何東西，去 <a href="#games">遊戲圖鑑</a> 或 <a href="#vinyl">黑膠</a> 逛逛吧！</p>'}
      <p class="fw-act"><button class="btn p" type="button" data-gd="make" ${l.length<3?'disabled':''}>📸 下載九宮格（${l.length}/9）</button>${l.length?'<button class="btn" type="button" data-gd="clear">清空</button>':''}</p>`};
  const wrap=(x,t,w)=>{const out=[];let line='';for(const ch of String(t)){if(x.measureText(line+ch).width>w&&line){out.push(line);line=ch}else line+=ch}if(line)out.push(line);return out.slice(0,4)};
  document.addEventListener('fw-grid',grid);
  document.addEventListener('click',async e=>{const r=e.target.closest('[data-gr]');if(r){FW.gpick.remove(+r.dataset.gr);return}
    const b=e.target.closest('[data-gd]');if(!b)return;if(b.dataset.gd==='clear'){if(confirm('清空九宮格？'))FW.gpick.clear();return}
    const l=FW.gpick.list();if(l.length<3)return;b.disabled=true;b.textContent='製作中…';let h=0;for(const c of l.map(i=>i.n).join())h=(h*31+c.codePointAt(0))>>>0;
    const res=await FW.give(null,'grid',h.toString(36),`推坑九宮格 ${l.length} 格`,{l:l.map(({k,n,img})=>({k,n,img}))},FW.fname('推坑九宮格',l.length+'格')).catch(()=>'');if(res==='shared'||res==='saved')FW.pass.badge('grid');grid();pass();FW.shareSay(document.querySelector('#fw4gd [data-gd=make]'),res)});
  // 圖上的名字最多兩行：英文在空格換行，第二行還放不下才用「…」
  const two=(x,t,w)=>{t=String(t);if(x.measureText(t).width<=w)return[t];let n=1;while(n<t.length&&x.measureText(t.slice(0,n+1)).width<=w)n++;const k=t.lastIndexOf(' ',n);if(k>n*.4)n=k;return[t.slice(0,n).trim(),FW.fitText(x,t.slice(n).trim(),w)]};
  const gridArt=long=>async({l})=>{
    const cols=l.length===4?2:3,rows=Math.ceil(l.length/cols),S=cols===2?480:320,G=12,W=1080,top=140;const H=top+rows*S+(rows-1)*G+120;
    const ox=(W-(cols*S+(cols-1)*G))/2;
    const draw=async useImg=>{const[c,x]=FW.cardBase(W,H,'我的伍輪推坑九宮格');const imgs=useImg?await Promise.all(l.map(it=>FW.loadImg(okImg(it.img)?it.img:''))):l.map(()=>null);
    l.forEach((it,i)=>{const n=Math.min(cols,l.length-Math.floor(i/cols)*cols),X=(W-(n*S+(n-1)*G))/2+(i%cols)*(S+G),/* 最後一排依實際件數置中 */Y=top+Math.floor(i/cols)*(S+G),im=imgs[i];
      x.save();x.beginPath();x.rect(X,Y,S,S);x.clip();
      if(im){const k=Math.max(S/im.width,S/im.height);x.drawImage(im,X+(S-im.width*k)/2,Y+(S-im.height*k)/2,im.width*k,im.height*k);x.font='700 26px "Noto Sans TC",sans-serif';x.textBaseline='middle';const nm=long?two(x,it.n,S-24):[FW.fitText(x,it.n,S-24)],bh=nm.length>1?90:56;x.fillStyle='rgba(27,20,16,.72)';x.fillRect(X,Y+S-bh,S,bh);x.fillStyle='#fff';nm.forEach((t,j)=>x.fillText(t,X+12,Y+S-28-(nm.length-1-j)*34))}
      else{x.fillStyle=['#ffd23f','#b7b8ff','#ffb0b0','#9fe3b0'][i%4];x.fillRect(X,Y,S,S);x.fillStyle='#1b1410';x.font=`900 ${S>400?48:36}px "Noto Sans TC",sans-serif`;x.textAlign='center';x.textBaseline='middle';const ls=wrap(x,it.n,S-40);ls.forEach((t,j)=>x.fillText(t,X+S/2,Y+S/2+(j-(ls.length-1)/2)*(S>400?58:44)));x.textAlign='left'}
      x.restore();x.strokeStyle='#1b1410';x.lineWidth=5;x.strokeRect(X,Y,S,S)});
    x.fillStyle='#1b1410';x.font='700 30px "Noto Sans TC",sans-serif';x.textBaseline='middle';x.fillText('#伍輪推坑九宮格　luoluo1030.github.io/fifth_wheel_v2',ox,H-64);
    x.getImageData(0,0,1,1);return c};
    // 圖片跨網域無法輸出時改用文字格
    return draw(true).catch(()=>draw(false))};
  FW.ren.grid=[gridArt(false),gridArt(true)];  // 第 2 版（2027-01-01）：長名字改兩行；之前下載過的照第 1 版重畫

  /* ---------- 4.2 企劃登機證（活動前 48 小時開放領取） ---------- */
  const evAt=e=>Date.parse(String(e.at||'').replace(' ','T')+':00+08:00');
  FW.ren.bp=[({nick,t,at,seat})=>{const c=document.createElement('canvas');c.width=1200;c.height=560;const x=c.getContext('2d');
      x.fillStyle='#fffaf0';x.fillRect(0,0,1200,560);x.fillStyle='#ffd23f';x.fillRect(0,0,1200,110);x.fillStyle='#9146ff';x.fillRect(880,110,320,450);
      x.strokeStyle='#1b1410';x.lineWidth=8;x.strokeRect(4,4,1192,552);x.setLineDash([14,12]);x.lineWidth=4;x.beginPath();x.moveTo(880,110);x.lineTo(880,560);x.stroke();x.setLineDash([]);
      x.fillStyle='#1b1410';x.textBaseline='middle';x.font='900 46px "Noto Sans TC",sans-serif';x.fillText('BOARDING PASS 伍輪航空',40,58);
      const f=(l,v,X,Y,sz=44)=>{x.fillStyle='#5e5246';x.font='700 22px "Noto Sans TC",sans-serif';x.fillText(l,X,Y);x.fillStyle='#1b1410';x.font=`900 ${sz}px "Noto Sans TC",sans-serif`;x.fillText(FW.fitText(x,v,800),X,Y+46)};
      f('PASSENGER 乘客',nick,40,160);f('FLIGHT 企劃',t,40,280,40);f('DEPART 起飛',String(at).replace(/-/g,'/'),40,400,36);f('GATE',"5",560,400,36);
      x.fillStyle='#fff';x.font='700 26px "Noto Sans TC",sans-serif';x.fillText('紀念座號',920,170);x.font='900 120px "Noto Sans TC",sans-serif';x.fillText(seat,920,270);
      x.font='700 24px "Noto Sans TC",sans-serif';x.fillText('FIFTH WHEEL',920,420);x.fillText('伍輪',920,460);return c}];
  const ticket=()=>{const box=$('fw4tk');if(!box)return;const now=Date.now();
    const ev=arr(F4.events).filter(e=>e&&e.t&&evAt(e)>now-6*36e5).sort((a,b)=>evAt(a)-evAt(b))[0];
    if(!ev||evAt(ev)-now>30*864e5){box.hidden=true;$('fw4tkb').textContent='';return}box.hidden=false;const open=evAt(ev)-now<=48*36e5,end=evAt(ev)+6*36e5;
    $('fw4tkb').innerHTML=`<p><b>${esc(ev.t)}</b>・${esc(ev.at)}（台北時間）</p>${ev.d?`<p>${esc(ev.d)}</p>`:''}
      ${open?`<form class="fw-tkf"><label>你的暱稱<input name="nick" maxlength="20" required autocomplete="nickname"></label><button class="btn p">🎟 領取登機證</button><small>紀念座號由暱稱算出來，可能和別人一樣，不是真的劃位</small></form>`:`<p class="lvo">活動前 48 小時開放領取（${new Date(evAt(ev)-48*36e5).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} 起）</p>`}`;
    box.querySelector('form')?.addEventListener('submit',async e=>{e.preventDefault();const nick=e.target.nick.value.trim().slice(0,20);if(!nick)return;
      if(Date.now()>=end){e.target.outerHTML='<p class="lvo" role="status">領取時間已經結束了，下次活動再來！</p>';return}   // 分頁放著沒關，送出前再確認一次
      let h=0;for(const ch of nick+ev.t)h=(h*31+ch.codePointAt(0))>>>0;const seat=String(h%999+1).padStart(3,'0');
      FW.give(e.target.querySelector('button'),'bp',String(ev.at).slice(0,16)+'-'+h.toString(36),`登機證：${ev.t}`,{nick,t:ev.t,at:ev.at,seat},FW.fname('登機證',ev.t,String(ev.at).slice(5,16).replace(/\D/g,''),nick))});
    // 到了開放時間自己換成領取表單、活動開始 6 小時後自己收起來，不用重新整理
    clearTimeout(ticket.t);ticket.t=setTimeout(ticket,open?end-now+500:Math.min(evAt(ev)-48*36e5-now+500,36e5))};

  /* ---------- 4.3 二創藝廊、數位周邊 ---------- */
  const tags=arr((F4.ugc||{}).tags).filter(x=>typeof x==='string');
  const art=()=>{const L=arr(F4.art).filter(a=>a&&okU(a.img));const box=$('fw4art');if(!box||!L.length)return;box.hidden=false;
    $('fw4artg').innerHTML=L.map((a,i)=>`<figure><img src="${esc(a.img)}" alt="${esc(a.t||'粉絲二創')}" loading="lazy"><figcaption>${a.t?`<b>${esc(a.t)}</b>`:''}<span>繪師：${okU(a.u)?`<a href="${esc(a.u)}" target="_blank" rel="noopener">${esc(a.by||'匿名')}</a>`:esc(a.by||'匿名')}</span><button class="chip" type="button" data-art="${i}">複製感謝標籤</button></figcaption></figure>`).join('');
    $('fw4artg').addEventListener('click',e=>{const b=e.target.closest('[data-art]');if(!b)return;const a=L[+b.dataset.art];copy(`感謝 ${a.by||'繪師'} 的二創「${a.t||''}」！🎨 ${[...tags,'#伍輪二創'].filter((v,i,s)=>s.indexOf(v)===i).join(' ')}`.replace('「」',''),b)})};
  const loot=()=>{const L=arr(F4.loot).filter(a=>a&&a.t&&(okU(a.u)||a.enc));const box=$('fw4loot');if(!box||!L.length)return;box.hidden=false;
    $('fw4lootg').innerHTML=L.map((a,i)=>`<div class="fw-lt"><b>${esc(a.t)}</b>${a.d?`<span>${esc(a.d)}</span>`:''}${a.enc?`<form data-lt="${i}"><input name="pw" type="password" placeholder="輸入台上公布的密碼" autocomplete="off" required aria-label="${esc(a.t)} 的密碼"><button class="btn">🔓 解鎖</button><output></output></form>`:`<a class="btn p" href="${esc(a.u)}" target="_blank" rel="noopener">領取</a>`}</div>`).join('');
    $('fw4lootg').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;const a=L[+f.dataset.lt];const o=f.querySelector('output');o.textContent='解鎖中…';
      const u=await FW.crypt.open(a.enc,f.pw.value.trim());if(u&&okU(u)){o.innerHTML=`<a class="btn p" href="${esc(u)}" target="_blank" rel="noopener">✅ 領取</a>`;FW.sfx?.('pop')}else o.textContent='密碼不對，再試一次'})};

  /* ---------- 4.3 許願池篩選 ---------- */
  const wf=()=>{const h=[...document.querySelectorAll('#fg .fbox h3')].find(x=>x.textContent==='遊戲許願池');if(!h)return;const bx=h.closest('.fbox');const list=bx.querySelector('.wl');if(!list)return;
    const F=[['','全部'],['考慮中','審核中'],['排進週表','已排入週表'],['已受苦','已實現']];const row=document.createElement('div');row.className='fw-wf';row.setAttribute('role','group');row.setAttribute('aria-label','篩選許願狀態');
    row.innerHTML=F.map(([v,l],i)=>`<button class="chip" type="button" data-wf="${v}" aria-pressed="${!i}">${l}</button>`).join('');list.before(row);
    row.addEventListener('click',e=>{const b=e.target.closest('[data-wf]');if(!b)return;row.querySelectorAll('[data-wf]').forEach(x=>x.setAttribute('aria-pressed',x===b));
      list.querySelectorAll('.wi').forEach(it=>{const s=it.querySelector('.wst')?.textContent.trim()||'';it.hidden=!!b.dataset.wf&&!s.includes(b.dataset.wf)})})};

  /* 黑膠頁：計入護照、可加入九宮格 */
  window.FW4={vinyl(v,det){if(!v)return;FW.pass.vinyl(v.id||v.t);if(det&&!det.querySelector('.fw-gpb')){const p=document.createElement('p');p.className='fw-gpv';p.innerHTML=FW.gpick.btn({k:'v',id:v.id||v.t,n:v.t+(v.a?' — '+v.a:''),img:v.f||''})+' 收進我的九宮格';const h=det.querySelector('h2,h3');h?h.after(p):det.prepend(p)}}};

  quiz();pass();grid();ticket();art();loot();wf();
  addEventListener('hashchange',()=>{if(location.hash==='#fans'){pass();grid()}});
}
