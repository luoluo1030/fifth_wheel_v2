/* fw-crypt：Phase 4 訂閱者專屬下載連結加解密（前台解密、後台加密共用）
   PBKDF2-SHA256（15 萬次）→ AES-GCM 256。存的是 base64(salt16 + iv12 + 密文)，公開 JSON 裡看不到原始連結。 */
(()=>{
  const FW=window.FW;const te=new TextEncoder(),td=new TextDecoder();
  const b64=u=>btoa(String.fromCharCode(...u));const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const key=async(pw,salt)=>{const k=await crypto.subtle.importKey('raw',te.encode(String(pw).normalize('NFKC')),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
  FW.crypt={
    async seal(text,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
      const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pw,salt),te.encode(text)));
      const out=new Uint8Array(28+ct.length);out.set(salt);out.set(iv,16);out.set(ct,28);return b64(out)},
    // 密碼錯誤回傳 null
    async open(blob,pw){try{const a=unb64(blob);const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(16,28)},await key(pw,a.slice(0,16)),a.slice(28));return td.decode(pt)}catch(e){return null}}
  };
})();
/* fw-fun：Phase 4 前台共用元件（微粒、彩帶、Konami、粉絲護照、圖卡下載）
   不讀主程式資料；需要資料的部分在 build_index_p4.py 的接線裡 */
(()=>{
  const FW=window.FW;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{const t=JSON.stringify(v);localStorage.setItem(k,t);return localStorage.getItem(k)===t}catch(e){return false}}};
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tpe=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());

  /* 主題切換已移除（2026-12-16）：清掉舊的設定，保留空殼避免舊程式呼叫出錯 */
  try{localStorage.removeItem('fw-theme-v1')}catch(e){}
  FW.theme={get:()=>'duo',set(){},next(){}};

  /* ---------- 背景微粒（純 CSS，減少動態時靜止） ---------- */
  FW.particles=()=>{if(document.querySelector('.fw-ptc'))return;const d=document.createElement('div');d.className='fw-ptc';d.setAttribute('aria-hidden','true');
    d.innerHTML=Array.from({length:14},(_,i)=>`<i style="--x:${(i*37)%100}%;--d:${14+(i*7)%13}s;--s:${4+(i*5)%9}px;--o:-${(i*3)%14}s"></i>`).join('');document.body.prepend(d)};

  /* ---------- 慶祝彩帶 ---------- */
  FW.confetti=(ms=6000)=>{if(calm()||document.querySelector('.fw-cft'))return;const c=document.createElement('canvas');c.className='fw-cft';c.setAttribute('aria-hidden','true');document.body.append(c);
    const x=c.getContext('2d');const W=()=>c.width=innerWidth,H=()=>c.height=innerHeight;W();H();
    const col=['#ffd23f','#b7b8ff','#ffb0b0','#9fe3b0','#9146ff'];const P=Array.from({length:120},()=>({x:Math.random()*c.width,y:-Math.random()*c.height,r:4+Math.random()*6,v:2+Math.random()*3,a:Math.random()*6,s:.05+Math.random()*.1,c:col[Math.floor(Math.random()*col.length)]}));
    const end=performance.now()+ms;const f=t=>{x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.y+=p.v;p.a+=p.s;p.x+=Math.sin(p.a);if(p.y>c.height&&t<end)p.y=-10;x.fillStyle=p.c;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});
      if(t<end+3000)requestAnimationFrame(f);else c.remove()};requestAnimationFrame(f)};

  /* ---------- 隱藏彩蛋 ---------- */
  const KC=['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];let kp=0;
  FW.egg={cfg:{},show(){const g=FW.egg.cfg||{};let d=document.getElementById('fw-egg');if(!d){d=document.createElement('dialog');d.id='fw-egg';d.className='fw-dlg';document.body.append(d)}
      const img=/^(https:\/\/|[\w/.-]+\.(png|jpe?g|webp|gif)$)/i.test(g.img||'')?g.img:'';const au=/^https:\/\//.test(g.audio||'')?g.audio:'';
      d.innerHTML=`<h3>🥚 你找到伍輪的隱藏彩蛋了！</h3><p>${esc(g.msg||'恭喜解鎖隱藏成就「上上下下左右左右 BA」。這件事只有真粉絲知道，請保密 🤫')}</p>${img?`<img src="${esc(img)}" alt="隱藏桌布" style="max-width:100%;border-radius:12px"><p><a class="btn p" href="${esc(img)}" download>下載隱藏桌布</a></p>`:''}${au?`<audio controls src="${esc(au)}" style="width:100%"></audio>`:''}<p><button class="btn" type="button" data-close>關閉</button></p>`;
      d.querySelector('[data-close]').onclick=()=>d.close();d.showModal?.();FW.confetti(3000);FW.pass?.badge('egg')}};
  addEventListener('keydown',e=>{if(e.target.closest?.('input,textarea,select'))return;const k=e.key.length===1?e.key.toLowerCase():e.key;kp=k===KC[kp]?kp+1:(k===KC[0]?1:0);if(kp===KC.length){kp=0;FW.egg.show()}});

  /* ---------- 4.2 無註冊粉絲護照（localStorage，可匯出／匯入代碼） ---------- */
  /* 欄位：id 號碼、days 來訪日（全部留著，次數就不會停在 400）、quiz 最高分、vinyl 看過的唱片、
     wish 許願次數＝w0（以前只記次數的）＋wl（查詢碼，跨裝置才能去重）、b 手動徽章、bt 徽章拿到的日期（空字串＝以前拿的，沒記日期）、ex 各館看過的展品、cv 選用的封面 */
  const PK='fw-pass-v1',BK='fw-pass-bak',CAP=20000,DAY=/^\d{4}-\d{2}-\d{2}$/,CODE=/^[2-9A-Z]{6}$/;
  const blank=()=>({id:'FW-'+Math.random().toString(36).slice(2,6).toUpperCase().padEnd(4,'0')+Math.floor(Math.random()*90+10),days:[],quiz:0,vinyl:[],wish:0,w0:0,wl:[],b:[],bt:{},ex:{},cv:0});
  const strs=(a,f)=>[...new Set((Array.isArray(a)?a:[]).filter(x=>['string','number'].includes(typeof x)).map(x=>String(x).slice(0,60)).filter(x=>x&&(!f||f.test(x))))].slice(-CAP);
  const num=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v)||0));
  const clean=p=>{const o={...blank(),...(p&&typeof p==='object'&&!Array.isArray(p)?p:{})};
    o.days=strs(o.days,DAY).sort();o.vinyl=strs(o.vinyl);o.b=strs(o.b);o.wl=strs(o.wl,CODE);o.quiz=num(o.quiz,10);
    o.w0=p&&p.w0==null?num(o.wish,1e6):num(o.w0,1e6);o.wish=o.w0+o.wl.length;o.cv=num(o.cv,5);
    o.bt=Object.fromEntries(Object.entries(o.bt&&typeof o.bt==='object'?o.bt:{}).filter(([k,v])=>v===''||DAY.test(v)));
    o.ex=Object.fromEntries(Object.entries(o.ex&&typeof o.ex==='object'?o.ex:{}).filter(([k])=>/^[a-z]{2,10}$/.test(k)).map(([k,v])=>[k,strs(v)]));
    if(!/^FW-[A-Z0-9]{4}\d{2}$/.test(o.id))o.id=blank().id;return o};
  const load=()=>clean(ls.get(PK,null));
  const BADGES=[['day1','👋','初來乍到','第一次來伍輪',p=>p.days.length>=1],['day7','📅','常客','來訪 7 天',p=>p.days.length>=7],['day30','🏠','住在這裡','來訪 30 天',p=>p.days.length>=30],
    ['quiz6','🧠','默契及格','測驗 6 分以上',p=>p.quiz>=6],['quiz10','💯','靈魂伴侶','測驗滿分',p=>p.quiz>=10],
    ['vin3','💿','唱片迷','看過 3 張唱片',p=>p.vinyl.length>=3],['vin10','🎧','黑膠收藏家','看過 10 張唱片',p=>p.vinyl.length>=10],
    ['wish1','📮','推坑新手','送出 1 次許願',p=>p.wish>=1],['wish5','🔥','推坑大師','送出 5 次許願',p=>p.wish>=5],
    ['egg','🥚','彩蛋獵人','找到隱藏彩蛋',p=>p.b.includes('egg')],['grid','🧩','推坑設計師','做過九宮格',p=>p.b.includes('grid')],
    // 收藏成就（s:1）：各館看過幾件不同的展品。FW.have＝館藏數量；館藏還不夠達成的先不顯示，夠了自動出現。拿到過就不會再消失（bt 有記）
    ...[['cards','卡牌鑑定師','看過 50 張卡牌',50],['vinyl','唱針守護者','看過 15 張唱片',15],['books','深夜讀書人','看過 10 本藏書',10],['pets','動物溝通師','認識全部的小夥伴',0],
      ['treasure','伍輪美食家','看過 10 件藏寶',10],['gear','硬體研究員','看過 20 件裝備',20],['model','模型鑑賞家','轉過 3 件 3D 模型',3],['films','電影研究社','看過 10 部片的介紹',10]]
      .map(([k,t,d,n],m)=>{const need=()=>n||FW.have?.[k]||1;return ['c-'+k,'🏅',t,d,p=>p.bt['c-'+k]!=null||pass.count(k,p)>=need(),{h:k==='model'?'toys':k,c:k,m,need}]})];
  const on=p=>BADGES.filter(b=>b[4](p)).map(b=>b[0]);
  // 新拿到的徽章記下今天；存之前就已經有的（升級前拿的）留空字串，畫面寫「日期未記錄」
  const stamp=(p,old)=>{const had=new Set(old?on(old):[]);on(p).forEach(k=>{if(p.bt[k]==null)p.bt[k]=had.has(k)?'':tpe()});return p};
  const put=(p,old)=>ls.set(PK,stamp(p,old||load()));
  const CVN=[['牛皮紙',0],['墨綠燙金',7],['深藍燙銀',30],['酒紅燙金',100],['黑金',365],['象牙白',1000]];
  const early=(a,b)=>a&&b?(a<b?a:b):a||b||'';
  const merge=(a,o,id)=>{const U=(x,y)=>[...new Set([...x,...y])];const m={...a,id,days:U(a.days,o.days).sort(),quiz:Math.max(a.quiz,o.quiz),vinyl:U(a.vinyl,o.vinyl),w0:Math.max(a.w0,o.w0),wl:U(a.wl,o.wl),b:U(a.b,o.b),bt:{},ex:{},cv:a.cv||o.cv};
    m.wish=m.w0+m.wl.length;for(const k of U(Object.keys(a.bt),Object.keys(o.bt)))m.bt[k]=early(a.bt[k],o.bt[k]);for(const k of U(Object.keys(a.ex),Object.keys(o.ex)))m.ex[k]=U(a.ex[k]||[],o.ex[k]||[]);return clean(m)};
  const pass={
    get:load,save:p=>put(p),
    visit(){const p=load(),t=tpe();if(!p.days.includes(t)){p.days.push(t);put(p)}return p},
    vinyl(id){const p=load(),k=String(id||'').slice(0,60);if(k&&!p.vinyl.includes(k)){p.vinyl.push(k);put(p)}},
    seen(k,id){const p=load(),v=String(id??'').slice(0,60),L=p.ex[k]||(p.ex[k]=[]);if(v&&!L.includes(v)){L.push(v);put(p)}},
    quiz(n){const p=load();if(n>p.quiz){p.quiz=n;put(p)}},
    wish(code){const p=load();if(CODE.test(code||'')){if(p.wl.includes(code))return;p.wl.push(code)}else p.w0++;p.wish=p.w0+p.wl.length;put(p)},
    unwish(code){const p=load(),i=p.wl.indexOf(code);if(i>=0){p.wl.splice(i,1);p.wish=p.w0+p.wl.length;put(p)}},
    badge(k){const p=load();if(!p.b.includes(k)){p.b.push(k);put(p)}},
    cover(n){const p=load();p.cv=num(n,5);return put(p)},
    count:(k,p=load())=>k==='vinyl'?p.vinyl.length:(p.ex[k]||[]).length,
    badges:(p=load())=>BADGES.map(([k,i,t,d,f,c],m)=>({k,i,t,d,on:!!f(p),at:p.bt[k],m,...c})).filter(b=>!b.need||b.on||(FW.have?.[b.c]??1e9)>=b.need()),
    // 封面：來訪天數到了就能換；at(p)＝實際顯示哪一款
    covers:CVN,coverAt:(p=load())=>{let i=p.cv;while(i&&p.days.length<CVN[i][1])i--;return i},
    // 匯出代碼：FW1. + base64(JSON)
    exp:()=>'FW1.'+btoa(unescape(encodeURIComponent(JSON.stringify(load())))),
    // 只讀懂代碼，不寫入：回傳兩邊的紀錄和合併後的樣子，看不懂回傳 null
    peek(code){try{const s=String(code||'').replace(/\s+/g,'');if(!s.startsWith('FW1.'))return null;const o=JSON.parse(decodeURIComponent(escape(atob(s.slice(4)))));if(!o||typeof o!=='object'||Array.isArray(o)||!Array.isArray(o.days))return null;
      const cur=load(),inc=clean(o);return{cur,inc,idok:inc.id===o.id,merge:id=>merge(cur,inc,id)}}catch(e){return null}},
    // 寫入合併結果：先留一份原本的，寫完再讀回來核對；失敗回 false（原本的紀錄不會動）
    imp(k,useId){const r=typeof k==='string'?pass.peek(k):k;if(!r)return false;const m=r.merge(useId?r.inc.id:r.cur.id);
      if(!ls.set(BK,r.cur))return false;return ls.set(PK,m)},
    bak:()=>{const b=ls.get(BK,null);return b?clean(b):null},
    undo(){const b=ls.get(BK,null);if(!b||!ls.set(PK,clean(b)))return false;try{localStorage.removeItem(BK)}catch(e){}return true}};
  FW.pass=pass;

  /* ---------- 看過的館藏（最近 10 件，只存在這台裝置；可以關掉）＋各館篩選不到時的畫面 ---------- */
  // 各館打開一件展品時呼叫 FWseen(館, id, 名稱, 圖)；畫面在 fw-seen.js
  const SK='fw-seen';
  FW.seen={get(){const o=ls.get(SK,null)||{};return{off:!!o.off,L:(Array.isArray(o.L)?o.L:[]).filter(x=>x&&x.h&&x.id!=null&&x.n).slice(0,10)}},
    set(o){ls.set(SK,o);document.dispatchEvent(new CustomEvent('fw-seen'))}};
  window.FWseen=(h,id,n,img)=>{if(id==null||!n)return;if(h!=='vinyl'&&h!=='closet')pass.seen(h,id);const o=FW.seen.get();if(o.off)return;
    FW.seen.set({off:false,L:[{h,id:String(id),n:String(n).slice(0,80),img:String(img||'').slice(0,200),at:Date.now()},...o.L.filter(x=>!(x.h===h&&x.id===String(id)))].slice(0,10)})};
  const NONE={games:'難道又要增加 Steam 願望清單了？',cards:'這張卡好像還沒被館長抽到。',books:'館員翻遍了書架，還是找不到這本書。',films:'放映師翻遍片庫，沒有這捲膠卷。',gear:'工具箱翻到底了，沒有這件裝備。',toys:'展示櫃擦了三遍，沒有這件展品。',closet:'衣櫃翻到底了，沒有這一套。'};
  window.FWnone=(h,q)=>`<div class="fw-none" role="status"><b>${NONE[h]||'這裡沒有符合的展品。'}</b><p>${q?`找不到「${esc(String(q).slice(0,40))}」，`:'現在的篩選條件找不到東西，'}換個條件，或讓館員隨便挑一件給你看。</p><p class="fw-act"><button class="btn p" type="button" data-nclr>清除篩選</button><button class="btn" type="button" data-nrnd="${h}">隨機逛逛</button></p></div>`;

  /* ---------- 圖卡：下載／分享 ---------- */
  // 回傳 'shared' 分享出去了、'saved' 已下載、'cancel' 自己取消、'' 圖片做不出來
  FW.shareCanvas=async(cv,name)=>{let blob=null;try{blob=await new Promise(r=>cv.toBlob(r,'image/png'))}catch(e){return ''}if(!blob)return '';const file=new File([blob],name,{type:'image/png'});
    if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'FIFTH WHEEL 伍輪'});return 'shared'}catch(e){if(e.name==='AbortError')return 'cancel'}}
    FW.saveBlob(blob,name);return 'saved'};
  FW.saveBlob=(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)};
  // 按鈕上短暫顯示結果
  FW.shareSay=(b,r)=>{if(!b)return;b.dataset.t??=b.textContent;b.textContent={shared:'✅ 已分享',saved:'✅ 已下載',cancel:'已取消，圖片沒有存下來'}[r]||'⚠️ 圖片做不出來，請再試一次';clearTimeout(b._t);b._t=setTimeout(()=>{b.textContent=b.dataset.t;delete b.dataset.t},2600)};
  // 檔名：伍輪_種類_細節_日期.png，去掉不能當檔名的字
  FW.fname=(...a)=>'伍輪_'+[...a.map(x=>String(x??'').replace(/[\\/:*?"<>|\s]+/g,' ').trim().slice(0,24)).filter(Boolean),tpe()].join('_')+'.png';
  FW.loadImg=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.decoding='async';if(/^https:/.test(src))i.crossOrigin='anonymous';i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});
  // 圖卡共用底：伍輪黃底＋粗框
  FW.cardBase=(w,h,title)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
    x.fillStyle='#fffaf0';x.fillRect(0,0,w,h);x.fillStyle='#ffd23f';x.fillRect(0,0,w,110);x.strokeStyle='#1b1410';x.lineWidth=10;x.strokeRect(5,5,w-10,h-10);
    x.fillStyle='#1b1410';x.font='900 46px "Noto Sans TC",sans-serif';x.textBaseline='middle';x.fillText(title,40,58);x.font='700 22px "Noto Sans TC",sans-serif';x.textAlign='right';x.fillText('FIFTH WHEEL 伍輪',w-40,58);x.textAlign='left';return[c,x]};
  FW.fitText=(x,t,max)=>{t=String(t);while(t.length>1&&x.measureText(t).width>max)t=t.slice(0,-2)+'…';return t};
  /* ---------- 九宮格推坑：從遊戲卡、黑膠頁挑 3–9 個（localStorage） ---------- */
  const GK='fw-grid-v1';
  const gp={
    list(){const l=ls.get(GK,[]);return Array.isArray(l)?l.filter(x=>x&&x.k&&x.id!=null).slice(0,9):[]},
    has:(k,id)=>gp.list().some(x=>x.k===k&&String(x.id)===String(id)),
    toggle(it){const l=gp.list();const i=l.findIndex(x=>x.k===it.k&&String(x.id)===String(it.id));
      if(i>=0)l.splice(i,1);else{if(l.length>=9)return null;l.push({k:String(it.k).slice(0,2),id:String(it.id).slice(0,40),n:String(it.n||'').slice(0,60),img:String(it.img||'').slice(0,200)})}
      ls.set(GK,l);gp.sync();return i<0},
    remove(i){const l=gp.list();l.splice(i,1);ls.set(GK,l);gp.sync()},
    clear(){ls.set(GK,[]);gp.sync()},
    btn:it=>`<button type="button" class="fw-gpb" data-gpk="${esc(it.k)}" data-gpi="${esc(it.id)}" data-gpn="${esc(it.n)}" data-gpm="${esc(it.img||'')}" aria-pressed="${gp.has(it.k,it.id)}" title="加入我的九宮格" aria-label="把「${esc(it.n)}」加入九宮格">🧩${it.k==='g'||it.k==='v'?'<span class="a">加入九宮格</span><span class="b">已在九宮格</span>':''}</button>`,
    sync(msg){const l=gp.list();document.querySelectorAll('.fw-gpb').forEach(b=>b.setAttribute('aria-pressed',gp.has(b.dataset.gpk,b.dataset.gpi)));
      let t=document.getElementById('fw-gpt');
      if(!l.length&&!msg){t?.remove()}else{if(!t){t=document.createElement('a');t.id='fw-gpt';t.className='fw-gpt';t.href='#fans';t.addEventListener('click',()=>setTimeout(()=>document.getElementById('fw4grid')?.scrollIntoView({behavior:'smooth',block:'start'}),80));document.body.append(t)}
        t.textContent=msg||`🧩 九宮格 ${l.length}/9`;if(msg)setTimeout(()=>gp.sync(),1800)}
      document.dispatchEvent(new CustomEvent('fw-grid'))}};
  FW.gpick=gp;
  document.addEventListener('click',e=>{const b=e.target.closest?.('.fw-gpb');if(!b)return;e.preventDefault();e.stopPropagation();
    const r=gp.toggle({k:b.dataset.gpk,id:b.dataset.gpi,n:b.dataset.gpn,img:b.dataset.gpm});if(r===null)gp.sync('九宮格滿了，先移掉一格');else FW.sfx?.('tick')},true);
  addEventListener('DOMContentLoaded',()=>gp.sync());
})();
