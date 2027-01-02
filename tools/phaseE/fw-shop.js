/* fw-shop（2026-12-26）：粉絲專區（#fans）改成博物館紀念品店。樣式在 fw-shop.css，圖在 assets/shop/。
   - 不改原本的內容和 id，只把節點搬進場景：公約＝牆上的告示板，許願和點歌＝明信片，護照＝攤開的護照本，隨機小問答＝扭蛋紙條，
     九宮格＝金框，梗詞典＝旅遊指南，投稿進度＝包裹單；店裡的東西點下去，對應的那一張直接在店裡攤開（.sh-pan），瓷盤直接換頁
   - 沒有固定位置的格子（支持、規範、登機證…）留在店面下方
   - 櫃台店員 assets/shop/clerk.webp 是 8 格動作橫排（見 P），滑過或點東西會換動作和台詞，答題時也會跟著反應
   - 要在 fw-wishq 之後執行（投稿進度那格由它產生） */
(()=>{
  const pg=document.getElementById('fans'),old=pg?.querySelector('.wrap'),fg=document.getElementById('fg'),f4=document.getElementById('fw4');if(!old||!fg||!f4)return;
  const $=id=>document.getElementById(id),mk=(t,c,h)=>{const e=document.createElement(t);e.className=c;if(h)e.innerHTML=h;return e};
  const put=(b,...n)=>{b.append(...n.filter(Boolean));return b};
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const box=q=>[...fg.children].find(b=>b.querySelector(q));   // 用內容認，不看標題：英文版的標題已經翻過了
  const rules=box('.rl'),memes=box('.mg'),wish=box('[href="#wishform"]'),song=box('[href="#songform"]'),wq=$('wq');
  const quiz=$('fw4quiz'),pass=$('fw4pass'),grid=$('fw4grid');
  if(memes)memes.id='shmeme';if(wish)wish.id='shwish';if(song)song.id='shsong';
  const P={idle:0,blink:1,hi:2,talk:3,shut:4,card:5,stamp:6,parcel:7};
  const h=+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',hourCycle:'h23'}).format(new Date());
  const hey=['','傍晚好！','晚安！','這麼晚還沒睡呀？'][FWper()]||(h<11?'早安！':'午安！');
  const SAY={hi:[hey+'歡迎光臨紀念品店，店裡的東西都可以點點看。','hi'],
    wish:['想看哪款遊戲，寫在明信片上交給我就好。','card'],song:['想聽大狼唱什麼？留聲機旁邊可以點歌。','talk'],
    ask:['不想留名字的話，投進那個紅色郵筒。','talk'],year:['瓷盤是年度紀念款，一年只出一個。','talk'],
    pass:['護照借我一下，我幫你蓋章。','stamp'],quiz:['扭蛋機裡有十題，全對的人不多喔。','talk'],
    grid:['金框裡可以放九張你最想推坑的。','talk'],wq:['你的包裹嗎？給我查詢碼，我幫你找。','parcel'],
    meme:['聽不懂台上在講什麼？翻這本就對了。','talk'],
    a:['公約只有兩條，貼在那邊牆上。','talk'],b:['慢慢逛，不買也沒關係。','hi'],c:['鈴不用一直按，我就站在這裡。','blink'],
    sent:['你的明信片我收到了，謝謝！進度在包裹單上查。','card'],ok:['','hi'],ng:['','blink']};

  /* ---- 場景。座標都是原圖 1536×1024 的像素（x,y,w,h） ---- */
  const at=(e,x,y,w,hh)=>{e.style.cssText+=`--x:${x};--y:${y};--w:${w};--h:${hh}`;e.classList.add('at');return e};
  const im=(n,x,y,w,hh)=>at(Object.assign(mk('img','sh-im'),{loading:'lazy',src:`assets/shop/${n}.webp`,alt:''}),x,y,w,hh);
  const hot=(k,go,t,c)=>{const e=mk(go[1]==='>'?'a':'button','sh-hot '+(c||''),`<span>${t}</span>`);if(e.tagName==='A')e.href='#'+go.slice(2);else{e.type='button';e.dataset.go=go.slice(1)}e.dataset.say=k;return e};
  const sh=mk('div','sh'),mid=mk('div','sh-mid'),obs=mk('div','sh-obs');
  const sign=at(put(mk('div','sh-sign'),old.querySelector('h2')),520,90,496,70);
  // 展示板：第一張是「寫明信片」，後面放票數最高的兩個許願，還不夠兩個時放風景明信片和點歌
  const W=(Array.isArray(WL)?WL:[]).filter(x=>x&&x.n&&x.st!=='不考慮'&&x.st!=='已受苦').sort((a,b)=>(+b.v||0)-(+a.v||0)).slice(0,2);
  const pcs=W.map(x=>`<button type="button" class="sh-pc" data-go="shwish" data-say="wish"><b>${E(x.n)}</b><small>${+x.v||0} 票・${E(x.st||'考慮中')}</small></button>`);
  if(!W[0])pcs.push('<button type="button" class="sh-pc pic" data-go="shwish" data-say="wish" aria-label="看遊戲許願池"></button>');
  if(!W[1])pcs.push('<a class="sh-pc nt" href="#songform" data-say="song"><b>我想聽這首</b><small>點一首歌</small></a>');
  const line=at(mk('div','sh-line','<a class="sh-pc nt" href="#wishform" data-say="wish"><b>推薦一款糞作</b><small>寫一張明信片</small></a>'+pcs.join('')),512,222,514,150);
  const bub=at(mk('div','sh-bub','<p aria-live="polite"></p>'),512,398,274,140);
  const clerk=mk('button','sh-ck','<i></i>');clerk.type='button';clerk.setAttribute('aria-label','和店員說話');at(clerk,794,386,212,266);
  const bell=at(mk('button','sh-bell','<img loading="lazy" src="assets/shop/bell.webp" alt="">'),655,622,62,58);bell.type='button';bell.setAttribute('aria-label','按服務鈴');
  const book=at(hot('meme','#shmeme','台內梗詞典','bk'),492,566,120,122);book.prepend(Object.assign(new Image(),{loading:'lazy',src:'assets/shop/stand.webp',alt:''}));
  put(mid,sign,line,bub,clerk,im('till',968,560,108,108),im('ink',734,602,50,78),bell,book);
  // 八樣東西：電腦版是蓋在圖上的透明按鈕，手機版各自變成一格（背景是同一張圖切出來的那一塊）
  const ob=(k,e,x,y,w,hh)=>{at(e,x,y,w,hh);e.dataset.k=k;obs.append(e);return e};
  if(rules)ob('rule',put(mk('div','sh-rule'),rules),28,160,300,236);
  const gf=ob('grid',hot('grid','#fw4grid','推坑九宮格','gf'),1212,148,304,284);gf.prepend(mk('div','sh-nine'));
  ob('song',hot('song','#shsong','點歌敲碗'),40,556,240,338);
  ob('ask',hot('ask','#shask','匿名提問箱'),281,584,134,316);
  ob('quiz',hot('quiz','#fw4quiz','隨機小問答'),1264,440,180,236);
  ob('year',hot('year','#>wrapped','年度回顧','yr'),98,394,156,156);
  ob('wq',hot('wq','#wq','投稿進度'),1102,644,180,244);
  const tb=ob('pass',hot('pass','#fw4pass','粉絲護照','tb'),1290,664,224,276);tb.prepend(Object.assign(new Image(),{loading:'lazy',src:'assets/shop/stamper.webp',alt:'',className:'s'}),Object.assign(new Image(),{loading:'lazy',src:`assets/shop/pc${window.FW?.pass?.coverAt?.()||0}.webp`,alt:'',className:'p'}));
  tb.querySelector('.p').dataset.pcv='';
  put(sh,mid,obs);

  /* ---- 原本的每一格換成紙，點了才在店裡攤開；一次只攤一張 ---- */
  const tab=mk('div','sh-tab'),inn=mk('div','sh-tin'),lede=old.querySelector('.lede');
  [quiz,pass,grid,wq,...f4.querySelectorAll('.fbox')].forEach(b=>{const t=b?.querySelector('h3');if(t&&b!==wq)t.textContent=t.textContent.replace(/^[^\p{L}\p{N}]+/u,'')});
  wish?.classList.add('pc');song?.classList.add('pc');pass.classList.add('ps');memes?.classList.add('bk');
  // 東西多的時候明信片和書頁放不下，改用會變長的便條紙
  [[wish,'.wi',0],[song,'.wi',0],[memes,'.mg>div',4]].forEach(([b,q,n])=>b&&b.querySelectorAll(q).length>n&&b.classList.add('lg'));quiz.classList.add('nt');grid.classList.add('nt');
  const clip=wq&&put(mk('div','sh-clip'),Object.assign(new Image(),{loading:'lazy',src:'assets/shop/clip.webp',alt:'',className:'c'}),wq);
  const qk=mk('div','sh-ck sh-qk','<i></i>');
  const qz=put(mk('div','sh-quiz'),qk,quiz,Object.assign(new Image(),{loading:'lazy',src:'assets/shop/cap.webp',alt:'',className:'cap'}));
  const fr=mk('div','sh-fr');fr.setAttribute('aria-hidden','true');
  const env=mk('div','sh-env','<h3>匿名提問箱</h3><p>想問什麼都可以，不會留下名字。</p><a class="btn p" href="#ask">寫一封信</a>');
  const pan=mk('div','sh-pan'),st=mk('div','sh-st','<button type="button" class="sh-x" aria-label="收起來">✕</button>'),pin=mk('div','sh-in sh-tin');
  const pg1=(k,...n)=>{n=n.filter(Boolean);if(!n.length)return;const d=put(mk('div','sh-pg'),...n);d.dataset.p=k;d.hidden=true;d.tabIndex=-1;d.setAttribute('role','group');pin.append(d)};
  pg1('wish',wish);pg1('song',song);pg1('pass',pass);pg1('quiz',qz);pg1('meme',memes);pg1('grid',fr,grid);pg1('wq',clip);env.id='shask';pg1('ask',env);
  pan.hidden=true;put(pan,put(st,pin));
  put(inn,lede,fg,f4);
  put(tab,inn);old.remove();const w=put(mk('div','shw'),sh,pan);pg.prepend(w,tab);pg.classList.add('shop');
  if(!fg.children.length)fg.classList.add('none');

  /* ---- 金框：挑好的封面放進格子 ---- */
  const cell=it=>{const d=mk('i','');if(!it)return d;d.append(Object.assign(mk('b',''),{textContent:it.n}));
    if(it.img&&!/^\s*(javascript|data):/i.test(it.img)){const g=Object.assign(new Image(),{alt:'',loading:'lazy'});g.onerror=()=>g.remove();g.src=it.img;d.append(g)}return d};
  const nine=()=>{const l=window.FW?.gpick?.list()||[];[gf.querySelector('.sh-nine'),fr].forEach(b=>b.replaceChildren(...Array.from({length:9},(_,i)=>cell(l[i]))))};
  document.addEventListener('fw-grid',nine);nine();

  /* ---- 店員 ---- */
  const calm=matchMedia('(prefers-reduced-motion: reduce)'),txt=bub.querySelector('p');
  const mkc=el=>{const base=el.querySelector('i');let T=[],busy=0,last=0;const raw=f=>{base.style.setProperty('--f',f);last=f};
    const pose=f=>{if(f===last)return;if(calm.matches||f===P.blink||last===P.blink)return raw(f);const n=base.cloneNode();n.style.setProperty('--f',f);n.className='in';el.append(n);T.push(setTimeout(()=>{raw(f);n.remove()},200))};
    const clear=()=>{T.forEach(clearTimeout);T=[];el.querySelectorAll('.in').forEach(n=>n.remove())};
    const act=(p,ms=4200)=>{clear();busy=1;pose(P[p]);if(p==='talk'&&!calm.matches)for(let k=1;k<9;k++)T.push(setTimeout(()=>raw(k%2?P.shut:P.talk),240+k*190));T.push(setTimeout(()=>{busy=0;pose(P.idle)},ms))};
    const bl=()=>setTimeout(()=>{if(!busy&&!calm.matches&&!document.hidden&&pg.classList.contains('on')){raw(P.blink);setTimeout(()=>{if(!busy)raw(P.idle)},150)}bl()},2600+Math.random()*3200);bl();return act};
  const A=mkc(clerk),B=mkc(qk);let now='';
  const say=k=>{const s=SAY[k];if(!s||k===now)return;now=k;txt.textContent=s[0];A(s[1])};
  let i=0;const L=['a','wish','b','meme','c','pass','hi'],next=()=>say(L[i++%L.length]);
  const hello=()=>{if(location.hash!=='#fans')return;let q=[];try{q=JSON.parse(localStorage.getItem('fw-wq')||'[]')}catch(e){}now='';say(Array.isArray(q)&&q[0]&&Date.now()-q[0].at<6e5?'sent':'hi')};
  addEventListener('hashchange',hello);txt.textContent=SAY.hi[0];hello();
  let cur='',from=null;
  const shut=back=>{if(!cur)return;cur='';pan.hidden=true;w.classList.remove('open');w.querySelectorAll('.sh-hot.sel').forEach(b=>b.classList.remove('sel'));if(back)from?.focus({preventScroll:true});window.FWback?.sync()};
  const open=(k,b)=>{const p=[...pin.children].find(d=>d.dataset.p===k);if(!p)return;
    for(const d of pin.children)d.hidden=d!==p;cur=k;from=b||null;st.dataset.p=k;pan.hidden=false;w.classList.add('open');w.querySelectorAll('.sh-hot').forEach(h=>h.classList.toggle('sel',h.dataset.say===k));
    pin.scrollTop=0;if(!calm.matches)st.animate([{opacity:0,scale:.94,translate:'0 24px'},{}],{duration:220,easing:'ease-out'});p.focus({preventScroll:true});window.FWback?.add({key:st,on:()=>!!cur,off:()=>shut(1)});st.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})};
  window.FWshop=k=>{say(k);open(k)};   // 別的地方要直接打開某一張紙
  addEventListener('hashchange',()=>shut());
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cur&&!document.querySelector('dialog[open]'))shut(1)});
  document.addEventListener('click',e=>{if(e.target.closest?.('#fw-gpt'))setTimeout(()=>open('grid'),120)});   // 別頁的「九宮格 n/9」點過來，直接打開金框
  // 紙的底圖平常藏著不會載入，進到這頁先抓好，點開才不會空白一下
  const warm=()=>{if(warm.d||!pg.classList.contains('on'))return;warm.d=1;setTimeout(()=>['card','note',(innerWidth>640?'po':'pm')+(window.FW?.pass?.coverAt?.()||0),'book','frame','env','pad','marks'].forEach(n=>{new Image().src=`assets/shop/${n}.webp`}),1200)};
  addEventListener('hashchange',()=>setTimeout(warm,60));setTimeout(warm,300);
  w.addEventListener('click',e=>{const t=e.target;if(t.closest('.sh-x'))return shut(1);const bg=t.closest('[data-pg]');if(bg){say(bg.dataset.pg);return open(bg.dataset.pg)}   // 護照上的徽章：換成那一張紙
    if(e.composedPath().some(n=>n.parentNode?.classList?.contains('sh-pg')))return;   // 用路徑認：測驗選項按下去就重畫，原本那顆已經不在頁面上
   
    const s=t.closest('[data-say]'),g=t.closest('[data-go]');if(t.closest('.sh-ck,.sh-bell')){if(t.closest('.sh-bell'))window.FW?.sfx?.('pop');shut();return next()}
    if(s)say(s.dataset.say);if(g)return cur===g.dataset.say?shut(1):open(g.dataset.say,g);if(!s)shut(1)});
  const pre=e=>{const s=e.target.closest?.('[data-say]');if(s)say(s.dataset.say)};
  if(matchMedia('(hover:hover)').matches)w.addEventListener('pointerover',pre);w.addEventListener('focusin',pre);
  // 答題：答對揮手、答錯閉眼，考完拿著證書
  new MutationObserver(()=>{const z=$('fw4qz');if(z.querySelector('.fw-qs'))B('stamp',6000);else if(z.querySelector('.fw-ng'))B('blink',900);else if(z.querySelector('.fw-ok'))B('hi',900)}).observe($('fw4qz'),{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
})();
