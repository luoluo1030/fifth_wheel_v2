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
  const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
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
  const PK='fw-pass-v1';
  const blank=()=>({id:'FW-'+Math.random().toString(36).slice(2,6).toUpperCase()+Math.floor(Math.random()*90+10),days:[],quiz:0,vinyl:[],wish:0,b:[]});
  const load=()=>{const p=ls.get(PK,null);const o={...blank(),...(p&&typeof p==='object'?p:{})};
    ['days','vinyl','b'].forEach(k=>{if(!Array.isArray(o[k]))o[k]=[]});o.quiz=Math.max(0,Math.min(10,+o.quiz||0));o.wish=Math.max(0,+o.wish||0);if(!/^FW-[A-Z0-9]{4}\d{2}$/.test(o.id))o.id=blank().id;return o};
  const BADGES=[['day1','👋','初來乍到','第一次來伍輪',p=>p.days.length>=1],['day7','📅','常客','來訪 7 天',p=>p.days.length>=7],['day30','🏠','住在這裡','來訪 30 天',p=>p.days.length>=30],
    ['quiz6','🧠','默契及格','測驗 6 分以上',p=>p.quiz>=6],['quiz10','💯','靈魂伴侶','測驗滿分',p=>p.quiz>=10],
    ['vin3','💿','唱片迷','看過 3 張唱片',p=>p.vinyl.length>=3],['vin10','🎧','黑膠收藏家','看過 10 張唱片',p=>p.vinyl.length>=10],
    ['wish1','📮','推坑新手','送出 1 次許願',p=>p.wish>=1],['wish5','🔥','推坑大師','送出 5 次許願',p=>p.wish>=5],
    ['egg','🥚','彩蛋獵人','找到隱藏彩蛋',p=>p.b.includes('egg')],['grid','🧩','推坑設計師','做過九宮格',p=>p.b.includes('grid')]];
  const pass={
    get:load,
    save(p){ls.set(PK,p)},
    visit(){const p=load(),t=tpe();if(!p.days.includes(t)){p.days.push(t);p.days=p.days.slice(-400);pass.save(p)}return p},
    vinyl(id){const p=load();if(id&&!p.vinyl.includes(id)){p.vinyl.push(String(id).slice(0,40));p.vinyl=p.vinyl.slice(-500);pass.save(p)}},
    quiz(n){const p=load();if(n>p.quiz){p.quiz=n;pass.save(p)}},
    wish(){const p=load();p.wish++;pass.save(p)},
    badge(k){const p=load();if(!p.b.includes(k)){p.b.push(k);pass.save(p)}},
    badges:(p=load())=>BADGES.map(([k,i,t,d,f])=>({k,i,t,d,on:!!f(p)})),
    // 匯出代碼：FW1. + base64(JSON)
    exp:()=>'FW1.'+btoa(unescape(encodeURIComponent(JSON.stringify(load())))),
    imp(code){try{const s=String(code||'').trim();if(!s.startsWith('FW1.'))return false;const o=JSON.parse(decodeURIComponent(escape(atob(s.slice(4)))));if(!o||typeof o!=='object')return false;
      const cur=load();const m={id:o.id||cur.id,days:[...new Set([...cur.days,...(o.days||[])])].filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d)).sort().slice(-400),quiz:Math.max(cur.quiz,+o.quiz||0),vinyl:[...new Set([...cur.vinyl,...(o.vinyl||[])])].slice(-500),wish:Math.max(cur.wish,+o.wish||0),b:[...new Set([...cur.b,...(o.b||[])])]};
      ls.set(PK,m);return!!load()}catch(e){return false}}};
  FW.pass=pass;

  /* ---------- 圖卡：下載／分享 ---------- */
  FW.shareCanvas=async(cv,name)=>{let blob=null;try{blob=await new Promise(r=>cv.toBlob(r,'image/png'))}catch(e){return false}if(!blob)return false;const file=new File([blob],name,{type:'image/png'});
    if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'FIFTH WHEEL 伍輪'});return true}catch(e){if(e.name==='AbortError')return true}}
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500);return true};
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
