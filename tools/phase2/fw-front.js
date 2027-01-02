/* fw-front：Phase 2 前台共用元件（接在 fw-core 後面，只放不需要讀主程式資料的部分） */
(()=>{
  const FW=window.FW;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const LS={get:(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
  FW.ls=LS;

  /* ---------- 2.1 雙人對比評分 ---------- */
  FW.diverge=rt=>rt?.luoluo!=null&&rt?.noreen!=null?Math.abs(rt.luoluo-rt.noreen):null;
  FW.vsChip=rt=>{const d=FW.diverge(rt);if(d==null)return'';
    const f=v=>Number.isInteger(v)?v:v.toFixed(1);
    return `<div class="fw-vs" title="雙人評分（10 分制）"><span class="l">🦍 ${f(rt.luoluo)}</span><i class="${d>=4?'hot':''}">${d>=4?'🔥 ':''}差 ${f(d)}</i><span class="n">🐺 ${f(rt.noreen)}</span></div>`};

  /* ---------- 跨模組關聯：用名稱、系列、標籤比對 ---------- */
  const norm=s=>String(s??'').toLowerCase().replace(/[\s:：\-–—_'’"!！?？.,，、()（）《》「」【】\[\]]+/g,' ').trim();
  const core=s=>norm(s).split(' ').filter(w=>w.length>=3&&!/^(the|and|of|vol|ost|original|soundtrack|edition|vinyl|deluxe|game|remastered)$/.test(w));
  FW.relScore=(a,b)=>{const A=norm(a.join(' ')),B=norm(b.join(' '));if(!A||!B)return 0;
    const wa=new Set(core(A)),wb=new Set(core(B));let s=0;for(const w of wb)if(wa.has(w))s+=1;
    // 整段名稱互相包含（例如遊戲名出現在專輯名裡）加重
    for(const x of a.map(norm))if(x.length>=4&&B.includes(x))s+=4;
    for(const x of b.map(norm))if(x.length>=4&&A.includes(x))s+=4;
    return s};

  /* ---------- 2.2 彩膠樣式 ---------- */
  const DS=new Set(['black','blue_translucent','emerald_cobalt','splatter','clear','custom_gradient']);
  FW.discStyle=(v,d)=>{const s=v?.disc_style??d?.style;if(DS.has(s))return s;
    const t=String(v?.fmt??'')+' '+String(d?.n??'');
    if(/透明|clear|crystal/i.test(t))return/藍|blue/i.test(t)?'blue_translucent':'clear';
    if(/噴濺|潑墨|splatter|大理石|marble/i.test(t))return'splatter';
    if(/(綠|green).*(藍|blue)|(藍|blue).*(綠|green)/i.test(t))return'emerald_cobalt';
    return FW.norm.vinyl({d:[d]}).disc_style};

  /* ---------- 2.3 日文假名轉羅馬拼音（搜尋用；漢字請在後台填 romaji） ---------- */
  const K={あ:'a',い:'i',う:'u',え:'e',お:'o',か:'ka',き:'ki',く:'ku',け:'ke',こ:'ko',さ:'sa',し:'shi',す:'su',せ:'se',そ:'so',た:'ta',ち:'chi',つ:'tsu',て:'te',と:'to',な:'na',に:'ni',ぬ:'nu',ね:'ne',の:'no',は:'ha',ひ:'hi',ふ:'fu',へ:'he',ほ:'ho',ま:'ma',み:'mi',む:'mu',め:'me',も:'mo',や:'ya',ゆ:'yu',よ:'yo',ら:'ra',り:'ri',る:'ru',れ:'re',ろ:'ro',わ:'wa',を:'o',ん:'n',が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po',ぁ:'a',ぃ:'i',ぅ:'u',ぇ:'e',ぉ:'o',ゔ:'vu'};
  const Y={ゃ:'ya',ゅ:'yu',ょ:'yo'};
  FW.kana2romaji=str=>{const s=String(str??'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60));let out='';
    for(let i=0;i<s.length;i++){const c=s[i],n=s[i+1];
      if(c==='っ'){const nx=K[n];if(nx)out+=nx[0];continue}
      if(c==='ー'){out+=out.slice(-1);continue}
      if(K[c]&&Y[n]){const b=K[c];out+=b.slice(0,-1)+(/^(shi|chi|ji)$/.test(b)?Y[n].slice(1):Y[n]);i++;continue}
      out+=K[c]??c}
    return out};
  FW.romajiKey=r=>(String(r?.romaji??r?.ro??'')+' '+FW.kana2romaji(r?.t)).toLowerCase().replace(/[\s'’\-]/g,'');

  /* ---------- 2.3 今日想聽清單（一鍵複製成 Twitch 點歌指令） ---------- */
  // 每首記 {i:歌曲編號,t:要唸的歌名}，同名的歌才分得開；舊紀錄只有歌名，fix() 會用歌名補上編號
  const PK='fw-picks-v1',MAX=20;let open=false,undo=null,msg='',mt;
  const say=t=>{msg=t;clearTimeout(mt);mt=setTimeout(()=>{msg='';undo=null;FW.picks.bar()},8000)};
  FW.picks={list:()=>{const L=LS.get(PK,[]);return (Array.isArray(L)?L:[]).map(x=>typeof x==='string'?{i:'',t:x}:x).filter(x=>x&&x.t)},
    has:i=>FW.picks.list().some(x=>x.i===i),
    fix(S){const L=FW.picks.list();let c=0;L.forEach(x=>{if(x.i)return;const s=S.find(s=>s.t===x.t);if(s){x.i=s.id;c=1}});if(c)LS.set(PK,L)},
    toggle(i,t){const L=FW.picks.list(),k=L.findIndex(x=>x.i===i);if(!undo)msg='';
      if(k<0&&L.length>=MAX){say(`清單最多 ${MAX} 首，先移除一首才能再加`);open=true;FW.picks.bar();return}
      k<0?L.push({i,t}):L.splice(k,1);LS.set(PK,L);FW.picks.bar()},
    remove(k){const L=FW.picks.list();L.splice(k,1);LS.set(PK,L);FW.picks.bar()},
    clear(){undo=FW.picks.list();LS.set(PK,[]);say('已清空');FW.picks.bar()},
    cmd:()=>'!點歌 '+FW.picks.list().map(x=>x.t).join(' / '),
    bar(){let b=document.getElementById('fw-picks');const L=FW.picks.list();
      document.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',L.some(y=>y.i===x.dataset.pick)));
      if(!L.length&&!undo){b?.remove();open=false;return}
      if(!b){b=document.createElement('div');b.id='fw-picks';b.className='fw-picks';b.setAttribute('role','region');b.setAttribute('aria-label','今日想聽清單');document.body.append(b)}
      const m=msg?`<p class="fw-pm" role="status">${esc(msg)}${undo?' <button type="button" class="btn" data-pk="undo">復原</button>':''}</p>`:'';
      b.innerHTML=L.length?`${m}<b>🎤 今日想聽 ${L.length} / ${MAX} 首</b>${open?'':`<span class="fw-pl">${L.map(x=>esc(x.t)).join(' / ')}</span>`}<button type="button" class="btn p" data-pk="copy">複製點歌指令</button><button type="button" class="btn" data-pk="open" aria-expanded="${open}">${open?'收起清單':'整理清單'}</button><button type="button" class="btn" data-pk="clear">清空</button>${open?`<ul>${L.map((x,k)=>`<li><span>${esc(x.t)}</span><button type="button" data-pk="rm" data-n="${k}" aria-label="移除 ${esc(x.t)}">✕</button></li>`).join('')}</ul>`:''}`:m}};
  document.addEventListener('click',async e=>{
    const p=e.target.closest('[data-pick]');if(p){e.preventDefault();FW.picks.toggle(p.dataset.pick,p.dataset.pt);FW.sfx('tick');return}
    const a=e.target.closest('#fw-picks [data-pk]');if(!a)return;const k=a.dataset.pk;
    if(k==='clear'){FW.picks.clear();return}
    // 清空後又加了新歌才按復原：新加的留著，原本的照順序放回去，放不下的才捨掉
    if(k==='undo'){const U=undo||[],N=FW.picks.list().filter(x=>!U.some(y=>y.i?y.i===x.i:y.t===x.t)),R=[...U.slice(0,MAX-N.length),...N];LS.set(PK,R);undo=null;msg='';if(R.length<U.length+N.length)say(`清單最多 ${MAX} 首，有 ${U.length+N.length-R.length} 首放不回來`);FW.picks.bar();return}
    if(k==='open'){open=!open;FW.picks.bar();document.querySelector('#fw-picks [data-pk=open]')?.focus();return}
    if(k==='rm'){FW.picks.remove(+a.dataset.n);return}
    try{await navigator.clipboard.writeText(FW.picks.cmd());a.textContent='✅ 已複製，貼到聊天室'}catch(x){prompt('複製這段到聊天室：',FW.picks.cmd())}
    setTimeout(()=>{if(a.isConnected)a.textContent='複製點歌指令'},2500)});

  /* ---------- 2.3 動物夥伴：今日狀態小卡、遞零食 ---------- */
  // 貓（和其他動物）、爬蟲、魚各有一組，照後台填的「物種」分
  const MOODS=['😴 睡到天荒地老','🍗 一直討罐罐','🧶 巡邏中，請勿打擾','😾 今天不給摸','💤 窩在暖暖的地方','🐾 精神超好，滿屋子跑','👀 盯著窗外看鳥','🛁 剛洗完澡，有點不爽','🎮 在鍵盤上打字（請小心）','🥰 撒嬌模式全開'],
    MOODR=['🦗 一直在等蟋蟀','🌡️ 找到最舒服的溫度了','🪨 霸佔最喜歡的躲避屋','👅 舔一舔空氣，看有沒有好吃的','🗿 定格中，不是壞掉','👀 隔著玻璃盯著你看','✨ 剛脫完皮，全身亮晶晶','🚧 把家裡重新裝潢了一遍','😤 今天不上手','😌 肚子飽飽，不想動'],
    MOODF=['🍽️ 看到人影就以為要開飯','🫧 跟著泡泡一起往上游','🌿 在水草裡玩捉迷藏','🪵 繞沉木巡邏第一百圈','👀 隔著玻璃打量你','💤 停在水裡發呆','✨ 今天鱗片特別亮','🪨 在鵝卵石縫裡找宵夜','💧 剛換完水，精神很好','😳 被自己的倒影嚇一跳'];
  const hash=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
  const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  const moods=kd=>/守宮|蜥|龜|蛇|蛙/.test(kd||'')?MOODR:/魚|櫻桃燈|蝦|螺/.test(kd||'')?MOODF:MOODS;
  FW.petToday=p=>{const m=moods(p.kd);return m[hash(p.id+'|'+today())%m.length]};
  const SK='fw-snack-v1';
  FW.snack={count:id=>LS.get(SK,{})[id]??0,give(id){const o=LS.get(SK,{});o[id]=(o[id]??0)+1;LS.set(SK,o);return o[id]}};
  FW.petCard=p=>`<div class="fw-pet" data-pet="${esc(p.id)}"><div><b>📅 今日狀態</b><span>${esc(FW.petToday(p))}</span></div><button type="button" class="btn" data-snack="${esc(p.id)}">🍖 遞零食<small>你已經遞了 <b>${FW.snack.count(p.id)}</b> 次</small></button></div>`;
  document.addEventListener('click',e=>{const b=e.target.closest('[data-snack]');if(!b)return;const n=FW.snack.give(b.dataset.snack);b.querySelector('small b').textContent=n;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');FW.sfx('tick')});

  /* ---------- 2.4 介面音效（Web Audio 即時合成，預設靜音） ---------- */
  let AC=null,OUT;const ac=()=>{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();OUT=AC.createGain();OUT.connect(AC.destination)}OUT.gain.value=(window.FWP?.p.sv??100)/100;return AC}; // 音量在參觀設定
  const SND='fw-sfx-v1';FW.sfxOn=()=>LS.get(SND,false)===true;
  const noise=(c,sec)=>{const b=c.createBuffer(1,Math.ceil(c.sampleRate*sec),c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};
  FW.sfx=(kind,force)=>{if(!force&&!FW.sfxOn())return;try{const c=ac();const t=c.currentTime,g=c.createGain();g.connect(OUT);
    if(kind==='slide'){// 黑膠滑出紙套：帶通濾波的沙沙聲往上掃
      const s=c.createBufferSource();s.buffer=noise(c,.45);const f=c.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(3200,t+.4);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.18,t+.05);g.gain.exponentialRampToValueAtTime(.001,t+.45);s.connect(f).connect(g);s.start(t);s.stop(t+.46)}
    else if(kind==='tune'){// 調頻聲
      const o=c.createOscillator(),m=c.createOscillator(),mg=c.createGain();m.frequency.value=30;mg.gain.value=60;m.connect(mg).connect(o.frequency);o.type='triangle';o.frequency.setValueAtTime(300,t);o.frequency.exponentialRampToValueAtTime(900,t+.25);
      g.gain.setValueAtTime(.08,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);o.start(t);m.start(t);o.stop(t+.3);m.stop(t+.3)}
    else if(kind==='win'){// 抽中了：三個音往上
      [523,659,784].forEach((f,i)=>{const o=c.createOscillator(),e=c.createGain(),a=t+i*.11;o.type='triangle';o.frequency.value=f;e.gain.setValueAtTime(0,a);e.gain.linearRampToValueAtTime(.12,a+.015);e.gain.exponentialRampToValueAtTime(.001,a+.35);o.connect(e).connect(OUT);o.start(a);o.stop(a+.36)})}
    else{// 短促的點擊聲
      const o=c.createOscillator();o.type='sine';o.frequency.setValueAtTime(880,t);o.frequency.exponentialRampToValueAtTime(620,t+.06);
      g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.08);o.connect(g);o.start(t);o.stop(t+.09)}
  }catch(e){}};
  FW.sfxToggle=()=>{LS.set(SND,!FW.sfxOn());if(FW.sfxOn()){ac().resume?.();FW.sfx('tune')}FW.sfxSync()};
  FW.sfxSync=()=>document.querySelectorAll('[data-sfx]').forEach(b=>{const on=FW.sfxOn();b.setAttribute('aria-pressed',on);b.innerHTML=`<i class="gm-m t" aria-hidden="true" style="--i:${on?2:3}"></i>`;b.title=on?'關閉介面音效':'開啟介面音效';b.setAttribute('aria-label','介面音效')});

  /* ---------- 2.2 黑膠底噪（炒豆聲＋輕微嘶聲，無限循環） ---------- */
  let crk=null;
  FW.crackle={on:()=>!!crk,toggle(){
    if(crk){try{crk.src.stop();crk.c.close?.()}catch(e){}crk=null;return false}
    try{const c=new (window.AudioContext||window.webkitAudioContext)();const sec=4,b=c.createBuffer(1,c.sampleRate*sec,c.sampleRate),d=b.getChannelData(0);
      for(let i=0;i<d.length;i++){d[i]=(Math.random()*2-1)*.012;if(Math.random()<.00035){const a=(Math.random()*.6+.25)*(Math.random()<.5?-1:1);for(let k=0;k<40&&i+k<d.length;k++)d[i+k]+=a*Math.exp(-k/6)}}
      const src=c.createBufferSource();src.buffer=b;src.loop=true;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=120;const g=c.createGain();g.gain.value=.7*(window.FWP?.p.bv??70)/100;
      src.connect(hp).connect(lp).connect(g).connect(c.destination);src.start();crk={c,src};return true}catch(e){crk=null;return false}}};

  /* ---------- 2.4 View Transitions（瀏覽器支援、使用者沒有關閉動態效果時才用） ---------- */
  const RM=matchMedia('(prefers-reduced-motion:reduce)');
  // page＝換頁：舊頁先淡出、新頁才淡入（樣式 html.fwpg），兩頁的字不會疊在一起；開視窗維持原本的交疊淡入
  let vn=0;FW.vt=(fn,page)=>{if(document.startViewTransition&&!RM.matches){const n=++vn,H=document.documentElement.classList;H.toggle('fwpg',!!page);const t=document.startViewTransition(fn);/* 換頁太快時瀏覽器會略過上一段動畫，不算錯誤 */t.ready.catch(()=>{});t.finished.catch(()=>{}).then(()=>{if(n===vn)H.remove('fwpg')})}else fn()};
})();
