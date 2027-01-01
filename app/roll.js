/* fw-roll：遊戲收藏館「🎲 抽一款」（糞作輪盤＋積灰遊戲榜；頁面的樣式在 fw-rollroom.css）與 OBS 輪盤（?obs=roll，/obs/roll/）
   - 資料直接用前台的 G（珞珞）、G2（諾琳）、GC（合併）；h 是分鐘。主程式包在 {} 裡，所以由 build_index_e.py 交出 window.FWG
   - 範圍：還沒玩（0 分鐘）／玩過但不到 1 小時／兩種都算／全部／候選清單（積灰榜按「丟進輪盤」加入，最多 100 款，存在這台裝置）
   - 排除條件（R10-18）在 sift()：cd 抽過（7 或 30 天）、np 玩過（14 或 30 天）、dn 已破關、rf 已退款、no 暫時不想玩、un 資料不夠也跳過。
     退款和不想玩是主播自己標的（FL，存在這台裝置）。OBS 網址帶 cd、np、bt（已破關）、un 和 out=標過的 id；舊網址的 cd=1（30 天）、np=1（兩週）照樣能用
   - 抽選紀錄（R10-20）：每抽一次記時間、範圍、排除條件、候選名單、是不是重抽、最後有沒有開玩；名單存當時的樣子，之後改遊戲庫不會變
   - 誰的遊戲庫：珞珞／諾琳／兩人都有／全部
   - 抽選方式：每款機率一樣（原本的），或加權。加權規則在 WT，同時符合幾條就全部相乘；機率＝這款的權重÷全部權重。OBS 網址帶 wt=倍率、fan、pk
   - 篩選和加權的函式交給直播抽選台用（window.FWROLL，fw-stage.js）
   - OBS：/obs/roll/?who=l&pool=dust&tag=模擬，載入就抽一次；點畫面或按空白鍵再抽（OBS 來源按右鍵「互動」，或重新整理來源） */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SRC=window.FWG;if(!SRC||!SRC.G)return;
  const HR=m=>m>=6000?Math.floor(m/60).toLocaleString('en-US')+' 小時':m>=60?Math.floor(m/60)+' 小時'+(m%60?` ${m%60} 分`:''):m>0?'不到 1 小時':'還沒玩';
  const COV=g=>{try{return SRC.cover(g)}catch(e){return '<div class="cv no" aria-hidden="true">STEAM</div>'}};
  const STEAM=g=>'https://store.steampowered.com/app/'+g.id+'/';
  const LS='fw-roll-pick';
  const pick=()=>{try{return JSON.parse(localStorage.getItem(LS)||'[]').filter(Number.isFinite)}catch(e){return[]}};
  const MAX=100,setPick=a=>{try{localStorage.setItem(LS,JSON.stringify([...new Set(a)].slice(0,MAX)))}catch(e){}};
  // 抽選紀錄：最近 100 次 {id,n,at,k 範圍,w 誰的,t 標籤,r 排除條件,N 候選幾款,c 候選名單,re 重抽,pl 有沒有開玩 y／n}；候選名單只留最近 30 次
  const HS='fw-roll-hist',hist=()=>{try{const a=JSON.parse(localStorage.getItem(HS)||'[]');return Array.isArray(a)?a.filter(x=>x&&x.id&&x.at):[]}catch(e){return[]}};
  const setHist=a=>{try{localStorage.setItem(HS,JSON.stringify(a.slice(0,100).map((x,i)=>{if(i<30||!x.c)return x;const{c,...y}=x;return y})))}catch(e){}};
  // m＝{w,t,r,L 候選}；10 分鐘內、上一款還沒說要玩就再抽，算重抽
  const log=(g,k,m)=>{if(!g)return;const H=hist(),p=H[0],L=m?.L;setHist([{id:g.id,n:g.n,at:Math.max(Date.now(),(p?.at||0)+1),k,...(m?{w:m.w,t:m.t||'',r:m.r,N:L.length,c:L.length>120?L.map(g=>g.id):L.map(g=>[g.id,g.n]),re:!!p&&p.pl!=='y'&&Date.now()-p.at<6e5}:{})},...H])};
  const FK='fw-roll-no',FL={get(){try{const o=JSON.parse(localStorage.getItem(FK)||'{}');return o&&typeof o==='object'?o:{}}catch(e){return{}}},set(id,v){const o=FL.get();if(v)o[id]=v;else delete o[id];try{localStorage.setItem(FK,JSON.stringify(o))}catch(e){}}};
  // 遊戲清單（統一成 {n,id,t,h,hl,hn}；hl/hn = 珞珞／諾琳的分鐘，沒有這款就是 null）
  const list=who=>who==='l'?SRC.G.map(g=>({n:g.n,id:g.id,t:g.t||[],w:g.w||0,h:g.h||0,hl:g.h||0,hn:null,last:g.last||'',a:g.a}))
    :who==='n'?SRC.G2.map(g=>({n:g.n,id:g.id,t:g.t||[],w:g.w||0,h:g.h||0,hl:null,hn:g.h||0,a:g.a}))
    :SRC.GC.filter(g=>who==='b'?g.own==='b':true).map(g=>({n:g.n,id:g.id,t:g.t||[],w:g.w||0,h:g.h||0,hl:g.hl,hn:g.hn,last:g.own==='l'?g.last||'':'',a:g.a}));
  const POOLS={dust:['🕸 積灰（還沒玩）',g=>!g.h],lt1:['⏳ 玩過但不到 1 小時',g=>g.h>0&&g.h<60],low:['⏳ 還沒玩＋不到 1 小時',g=>g.h<60],all:['🎮 全部遊戲',()=>true],pick:['⭐ 候選清單',g=>pick().includes(g.id)]};
  const WHO={l:'🦍 珞珞',n:'🐺 諾琳',b:'🦍＋🐺 兩人都有',a:'全部'};
  const pool=(who,p,tag,ids)=>{const f=p==='pick'&&ids?g=>ids.includes(g.id):(POOLS[p]||POOLS.dust)[1];return list(who).filter(g=>f(g)&&(!tag||g.t.includes(tag)))};
  // 跳過的規則：回傳 [留下的, 因為抽過跳過幾款, 因為玩過跳過幾款]
  // x＝網址帶來的抽過紀錄（id.抽中的日子,…）：OBS 讀不到瀏覽器裡的紀錄，複製網址時一起帶過去
  const day=t=>Math.floor(t/864e5);
  const R0={cd:0,np:0,dn:0,rf:0,no:0,un:0,co:0},rclean=o=>{const n=(v,L,t)=>v===true||+v===1?t:L.includes(+v)?+v:0;return{cd:n(o?.cd,[7,30],30),np:n(o?.np,[14,30],14),dn:o?.dn?1:0,rf:o?.rf?1:0,no:o?.no?1:0,un:o?.un?1:0,co:n(o?.co,[1,2],1)}};
  const GPS=()=>typeof GP!=='undefined'&&Array.isArray(GP)?GP:[];
  // 玩過：y 是、n 不是、? 看不出來。珞珞有最後遊玩日，諾琳只知道近兩週有沒有玩
  const played=(g,d)=>g.w>0?'y':!g.h?'n':d<=14?'n':g.last?Date.now()-Date.parse(g.last+'T00:00:00+08:00')<d*864e5?'y':'n':'?';
  const beat=g=>!g.h?'n':g.a&&g.a[1]>0&&g.a[0]===g.a[1]||GPS().some(r=>r&&r.id===g.id&&/^(已破關|全成就)$/.test(r.st))?'y':GPS().some(r=>r&&r.id===g.id&&r.st)?'n':'?';
  // 能不能一起玩只看 Steam 標籤：co 1 要有合作、2 合作或多人都可以。沒有標籤的遊戲不猜，算無法判定
  const coop=(g,c)=>!g.t?.length?'?':g.t.some(t=>/合作/.test(t)||c===2&&/^(多人|大型多人連線|玩家對戰|派對遊戲)$/.test(t))?'n':'y';
  const WHY={cd:r=>`${r.cd} 天內抽過`,np:r=>r.np===14?'近兩週玩過':`近 ${r.np} 天玩過`,dn:()=>'已破關',rf:()=>'已退款',no:()=>'暫時不想玩',un:()=>'資料不夠，無法判定',co:r=>r.co===2?'沒有合作或多人標籤':'沒有合作標籤'};
  // 回傳 {R 留下的, out 每個原因跳過幾款, un 留下來但資料不夠的有幾款}；x＝別處帶來的 {抽過的 id:幾天前}，f＝標過的
  const sift=(L,o,x={},f=FL.get())=>{const r=rclean(o),out={},old=new Set(Object.entries(x).filter(([,d])=>d<r.cd).map(([i])=>+i));if(r.cd)hist().forEach(h=>{if(Date.now()-h.at<r.cd*864e5)old.add(h.id)});let un=0;
    const R=L.filter(g=>{const p=r.np?played(g,r.np):'n',b=r.dn?beat(g):'n',c=r.co?coop(g,r.co):'n',u=p==='?'||b==='?'||c==='?',k=r.rf&&f[g.id]==='rf'?'rf':r.no&&f[g.id]==='no'?'no':r.cd&&old.has(g.id)?'cd':p==='y'?'np':b==='y'?'dn':c==='y'?'co':r.un&&u?'un':'';if(k){out[k]=(out[k]||0)+1;return false}if(u)un++;return true});return{r,R,out,un}};
  const skip=(L,cd,np)=>{const s=sift(L,{cd:cd?30:0,np:np?14:0});return[s.R,s.out.cd||0,s.out.np||0]};
  // 排除條件的選單，輪盤頁和直播抽選台共用；n 是 data 屬性的名字
  const ruleUI=(o,n)=>{const r=rclean(o),s=(k,t,L)=>`<label>${t}<select data-${n}="${k}">${L.map(([v,x])=>`<option value="${v}"${r[k]===v?' selected':''}>${x}</option>`).join('')}</select></label>`,c=(k,t)=>`<label class="rr-c"><input type="checkbox" data-${n}="${k}"${r[k]?' checked':''}> ${t}</label>`;
    return `<div class="rr-g">${s('cd','抽過的',[[0,'不排除'],[7,'排除 7 天內抽過'],[30,'排除 30 天內抽過']])}${s('np','玩過的',[[0,'不排除'],[14,'排除近兩週玩過'],[30,'排除近 30 天玩過']])}${s('co','幾個人玩',[[0,'不限'],[1,'只要能合作的'],[2,'能合作或多人的']])}${s('un','資料不夠判定的',[[0,'保留'],[1,'也排除']])}</div><div class="rr-k">${c('dn','排除已破關')}${c('rf','排除已退款')}${c('no','排除暫時不想玩')}</div>`};
  const ruleSay=s=>{const k=Object.keys(s.out);return (k.length?`，排除 ${k.map(k=>`${WHY[k](s.r)} ${s.out[k]} 款`).join('、')}`:'')+(s.un?`，其中 ${s.un} 款資料不夠、無法判定`:'')};
  // 全部被排除：列出原因，每個原因一顆放寬的按鈕，不會自己把排除的抽回來
  const relax=(s,n)=>`<div class="rr-0"><b>這個範圍的遊戲都被排除了</b><ul>${Object.keys(s.out).map(k=>`<li><span>${WHY[k](s.r)}：${s.out[k]} 款</span><button class="btn" type="button" data-${n}off="${k}">放寬這一項</button></li>`).join('')}</ul></div>`;
  /* 加權：[代號, 條件, 預設倍率]；最後遊玩日只有珞珞的遊戲庫有，兩人都有的那款不知道諾琳的，所以不算「超過一年」 */
  const WT=[['new','從未玩過',2],['old','超過一年沒玩',1.5],['fan','粉絲推薦',2],['pick','成員指定',3],['rec','最近玩過',.2]],WS='fw-roll-wt',KN=WT.map(x=>x[0]);
  const wclean=o=>({on:!!o?.on,v:WT.map(([k,,d],i)=>{const n=+(o?.v?.[i]??d);return n>=0&&n<=20?Math.round(n*100)/100:d})});
  const wget=()=>{try{return wclean(JSON.parse(localStorage.getItem(WS)||'{}'))}catch(e){return wclean()}},wset=o=>{try{localStorage.setItem(WS,JSON.stringify(wclean(o)))}catch(e){}};
  const fans=()=>{const L=typeof WL!=='undefined'&&Array.isArray(WL)?WL:[],n=new Set(L.filter(x=>x&&x.n&&x.st!=='不考慮'&&x.st!=='已受苦').map(x=>String(x.n).trim().toLowerCase()));return n};
  const why=(g,pk,fn)=>{const y=g.last?(Date.now()-Date.parse(g.last))/864e5:0;return{new:!g.h,old:g.h>0&&!g.w&&y>365,fan:fn.has(g.n.trim().toLowerCase()),pick:pk.includes(g.id),rec:g.w>0}};
  // 回傳每一款的 {g, k 符合的條件, w 權重, p 機率}
  const weigh=(L,c=wget(),pk=pick())=>{const fn=c.on?fans():new Set(),R=L.map(g=>{const y=c.on?why(g,pk,fn):{},k=KN.filter(x=>y[x]);return{g,k,w:k.reduce((a,x)=>a*c.v[KN.indexOf(x)],1)}}),s=R.reduce((a,x)=>a+x.w,0);R.forEach(x=>x.p=s?x.w/s:0);return R};
  const roll=(R,r)=>{const s=R.reduce((a,x)=>a+x.w,0);if(!(s>0))return null;if(r==null){const a=new Uint32Array(2);crypto.getRandomValues(a);r=(a[0]*2097152+(a[1]>>>11))/2**53}let t=r*s;for(const x of R){if(x.w>0&&(t-=x.w)<0)return x.g}return R.filter(x=>x.w>0).at(-1).g};
  const hrs=g=>[g.hl!=null?`🦍 ${HR(g.hl)}`:'',g.hn!=null?`🐺 ${HR(g.hn)}`:''].filter(Boolean).join('　');
  const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
  // snd＝一定出聲（OBS 網址帶 snd=1）；沒帶就跟著網站的音效開關
  // 轉盤動畫：名字快速輪播、越轉越慢，最後停在抽中的那款
  function spin(box,arr,done,snd,c,pk){if(box._spin)return;const win=arr.length?roll(weigh(arr,c,pk)):null;if(!win){done(null);return}
    const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce||arr.length===1){done(win);return}
    box._spin=1;let i=0,d=30;const steps=18+rnd(5);
    const tick=()=>{const g=i>=steps?win:arr[rnd(arr.length)];box.innerHTML=`<div class="rl-reel"><b>${E(g.n)}</b></div>`;window.FW?.sfx?.('tick',snd);
      if(i++>=steps){box._spin=0;done(win);window.FW?.sfx?.('win',snd);return}d=Math.min(220,d*1.22);setTimeout(tick,d)};tick()}

  window.FWROLL={FL,rclean,sift,ruleUI,ruleSay,relax,WHY,played,beat,list,pool,skip,weigh,roll,WHO,POOLS,WT,wget,pick,hist,log,HR};

  /* ---------- OBS 輪盤 ---------- */
  const q=new URLSearchParams(location.search);
  if(q.get('obs')==='roll'){
    document.documentElement.classList.add('fw-obs');const o=document.createElement('div');o.id='fwobs';o.className='fw-obs-roll';document.body.append(o);
    const who=WHO[q.get('who')]?q.get('who'):'a',p=POOLS[q.get('pool')]?q.get('pool'):'dust',tag=q.get('tag')||'';
    const ids=(q.get('ids')||'').split(',').map(Number).filter(Number.isFinite).filter(Boolean);
    const base=pool(who,p,tag,ids.length?ids:null),xs=Object.fromEntries((q.get('x')||'').split(',').map(v=>v.split('.').map(Number)).filter(([i])=>i).map(([i,d])=>[i,day(Date.now())-d])),no=Object.fromEntries((q.get('out')||'').split(',').map(Number).filter(Boolean).map(i=>[i,'no'])),ru=rclean({cd:q.get('cd'),np:q.get('np'),dn:q.get('bt')==='1',un:q.get('un')==='1',co:q.get('co'),no:q.has('out')}),arr=()=>sift(base,ru,xs,no).R;
    const wt=q.get('wt'),wc=wclean(wt?{on:true,v:wt.split(',').map(Number)}:{}),pk=(q.get('pk')||'').split(',').map(Number).filter(Boolean);
    const st=document.createElement('style');st.textContent=`#fwobs.fw-obs-roll{display:flex;justify-content:center;padding:max(16px,5vh) max(16px,5vw);cursor:pointer}
.fw-obs-roll .rl-o{width:min(100%,620px);background:rgb(20 14 10/.82);border:3px solid #ffd54a;border-radius:22px;padding:18px 22px;text-align:center;color:#fff}
.fw-obs-roll .rl-h{font-size:22px;font-weight:900;color:#ffd54a;margin:0 0 10px}.fw-obs-roll .rl-reel b,.fw-obs-roll .rl-w b{display:block;font-size:40px;line-height:1.25;font-weight:900}
.fw-obs-roll .rl-w img,.fw-obs-roll .rl-w .cv{width:100%;max-width:460px;aspect-ratio:460/215;object-fit:cover;border-radius:12px;margin:0 auto 10px;display:block}
.fw-obs-roll .rl-w small{display:block;font-size:20px;opacity:.9;margin-top:6px}.fw-obs-roll .rl-s{min-height:120px;display:flex;align-items:center;justify-content:center}`;document.head.append(st);
    o.innerHTML=`<div class="rl-o"><p class="rl-h">🎲 伍輪糞作輪盤・${E(POOLS[p][0].replace(/^\S+ /,''))}${tag?'・'+E(tag):''}</p><div class="rl-s"></div></div>`;
    const s=o.querySelector('.rl-s');
    const go=()=>{const L=arr();spin(s,L,g=>{log(g,p,{w:who,t:tag,r:ru,L});s.innerHTML=g?`<div class="rl-w">${COV(g)}<b>${E(g.n)}</b><small>${E(hrs(g))}</small></div>`:`<div class="rl-w"><b>${base.length?'這個範圍都抽過或玩過了':'這個範圍沒有遊戲'}</b></div>`;if(g)window.FW?.confetti?.(1500)},q.get('snd')==='1',wc,pk)};
    o.addEventListener('click',go);addEventListener('keydown',e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();go()}});
    setTimeout(go,400);return}

  /* ---------- 網站頁面 #games-roll ---------- */
  const at=document.getElementById('games');if(!at)return;
  const sec=document.createElement('section');sec.className='band page rm-room';sec.id='games-roll';
  const tabs=at.querySelector('.ptabs')?.outerHTML||'';
  const bare=t=>t.replace(/^\S+ /,'');   // 頁面上不放表情符號，OBS 輪盤照舊
  sec.innerHTML=`<div class="rm-beam" aria-hidden="true"></div><div class="rm-ivy l" aria-hidden="true"></div><div class="rm-ivy r" aria-hidden="true"></div><div class="wrap"><h2>博物館</h2><hr class="mdiv">${tabs}
  <h3 class="rm-t">糞作輪盤</h3>
  <p class="lede">不知道今天玩什麼？從遊戲庫抽一款。預設只抽「買了還沒玩」的積灰遊戲，抽到就是命運。</p>
  <div class="gwho" role="group" aria-label="誰的遊戲庫" data-rwho>${Object.entries(WHO).map(([k,v])=>`<button class="chip" type="button" data-k="${k}" aria-pressed="${k==='a'}">${v}</button>`).join('')}</div>
  <p class="rl-two"><button class="btn" type="button" data-rtwo>今晚兩個人玩什麼</button><span class="small">一鍵選好：兩人都有、有合作標籤的遊戲。只看標籤，實際人數以 Steam 頁面為準。</span></p>
  <div class="rl-ctl"><select class="chip" data-rpool aria-label="抽的範圍">${Object.entries(POOLS).map(([k,v])=>`<option value="${k}">${bare(v[0])}</option>`).join('')}</select>
    <select class="chip" data-rtag aria-label="標籤"><option value="">所有標籤</option></select><input class="chip" type="search" data-rtq placeholder="找標籤" aria-label="找標籤"><span class="count" data-rn role="status"></span></div>
  <details class="rl-his rl-ru"><summary>排除條件</summary><div data-rru></div><p class="small">諾琳只查得到近兩週有沒有玩；破關看全成就和進度紀錄，沒有紀錄就算無法判定。退款和不想玩的，抽到之後自己標。</p><div data-rno></div></details>
  <div data-rz></div>
  <div class="rl-ctl rl-wt"><div class="gwho" role="group" aria-label="抽選方式"><button class="chip" type="button" data-rwt="0">每款機率一樣</button><button class="chip" type="button" data-rwt="1">加權</button></div></div>
  <div class="rl-wb" hidden><p>同時符合幾個條件，倍率就全部相乘；都不符合是 1 倍。</p><div class="rl-wv">${WT.map(([k,n],i)=>`<label>${n}<span>×<input type="number" min="0" max="20" step="0.1" data-rwv="${i}" aria-label="${n}的倍率"></span><small data-rwn="${k}"></small></label>`).join('')}</div>
    <p class="small">「成員指定」是下面積灰榜按星星的候選清單；「粉絲推薦」是許願池裡還沒玩的遊戲；「超過一年沒玩」只看得到珞珞的紀錄。</p>
    <details><summary>看每款的機率</summary><table><thead><tr><th>遊戲</th><th>符合的條件</th><th>權重</th><th>機率</th></tr></thead><tbody></tbody></table><p class="small" data-rwm></p></details><p class="fw-act"><button class="btn" type="button" data-rwd>倍率改回預設</button></p></div>
  <div class="rl-m"><button class="rl-gacha" type="button" data-rgo tabindex="-1" aria-hidden="true"><i></i></button>
    <div class="rl-box"><div class="rl-stage" aria-live="polite"><div class="rl-idle"><i aria-hidden="true"></i><p>轉一下扭蛋機，看今天是哪一款</p></div></div>
      <div class="rl-act"><button class="btn rl-go" type="button" data-rgo>抽一款！</button><button class="btn" type="button" data-robs>複製 OBS 輪盤網址</button><button class="btn" type="button" data-sfx></button></div>
      <p class="small rl-tip">打開音效再複製，OBS 裡的輪盤也會有聲音。想玩盲抽、雙人命運或聊天室淘汰賽，到<a href="#draw-live">直播抽選台</a>；其他小工具在 <a href="#obs-tools">OBS 工具總控台</a>。</p></div></div>
  <details class="rl-his rl-log" hidden><summary>抽選紀錄</summary><div class="rl-top"></div><ol></ol><p class="rl-hm"><button class="btn" type="button" data-hmore>顯示全部</button></p><p><button class="btn" type="button" data-hclr>清空紀錄</button></p></details>
  <h3 class="rm-s">積灰遊戲榜</h3>
  <p class="lede">買了還沒玩、或玩過但不到 1 小時的遊戲。按星星丟進輪盤的候選清單，再把上面的範圍換成「候選清單」來抽。<b data-pn role="status"></b></p>
  <div class="rl-dust">${['l','n'].map(k=>`<div class="rl-pp" data-dust="${k}"></div>`).join('')}</div>
  </div><div class="wrap rm-go"><h3 class="rm-s">去別間逛逛</h3><nav class="rm-halls" aria-label="所有展間"></nav></div><div class="rm-floor" aria-hidden="true"><div class="rm-props"><i class="r1"></i><i class="r2"></i><i class="r3"></i><i class="r4"></i></div></div>`;
  at.after(sec);
  // 分頁列：遊戲收藏館自己的分頁列（有「通關神作」的那排）才加上「🎲 抽一款」，博物館大廳那排不加
  document.querySelectorAll('nav.ptabs').forEach(n=>{if(n.querySelector('a[href="#games-done"]')&&!n.querySelector('a[href="#games-roll"]'))n.insertAdjacentHTML('beforeend','<a href="#games-roll">🎲 抽一款</a>')});
  SRC.PG?.push('games-roll');
  let who='a',hall=false;const $=s=>sec.querySelector(s),RS='fw-roll-rule',rget=()=>{try{return rclean(JSON.parse(localStorage.getItem(RS)||'{}'))}catch(e){return{...R0}}},rput=o=>{try{localStorage.setItem(RS,JSON.stringify(rclean(o)))}catch(e){}},rui=()=>{$('[data-rru]').innerHTML=ruleUI(rget(),'rr')};
  const cur=()=>sift(pool(who,$('[data-rpool]').value,$('[data-rtag]').value),rget());
  const tags=()=>{const sel=$('[data-rtag]'),v=sel.value;const c={};pool(who,$('[data-rpool]').value,'').forEach(g=>g.t.forEach(t=>c[t]=(c[t]||0)+1));
    // 選好的標籤在這個範圍變成 0 款也留著，不會自己跳回「所有標籤」
    if(v&&!c[v])c[v]=0;const s=$('[data-rtq]').value.trim().toLowerCase(),op=L=>L.map(([t,n])=>`<option value="${E(t)}">${E(t)}（${n}）</option>`).join('');
    const A=Object.entries(c).filter(([t])=>!s||t===v||t.toLowerCase().includes(s)).sort((a,b)=>b[1]-a[1]);
    sel.innerHTML=`<option value="">${s?`找到 ${A.filter(([t])=>t.toLowerCase().includes(s)).length} 個標籤`:'所有標籤'}</option>`+(s?op(A):`<optgroup label="常見">${op(A.slice(0,40))}</optgroup>${A.length>40?`<optgroup label="其他">${op(A.slice(40).sort((a,b)=>a[0].localeCompare(b[0],'zh-Hant')))}</optgroup>`:''}`);sel.value=v};
  // 機率：少於 0.1% 也要看得出不是 0
  const pct=p=>p&&p<.001?'小於 0.1%':(p*100).toFixed(1)+'%';
  const wdraw=L=>{const c=wget();sec.querySelectorAll('[data-rwt]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.rwt==='1')===c.on)));$('.rl-wb').hidden=!c.on;if(!c.on)return;
    const R=weigh(L,c);sec.querySelectorAll('[data-rwv]').forEach(i=>{if(i!==document.activeElement)i.value=c.v[i.dataset.rwv]});WT.forEach(([k])=>{$(`[data-rwn="${k}"]`).textContent=R.filter(x=>x.k.includes(k)).length+' 款'});
    const T=[...R].sort((a,b)=>b.p-a.p||a.g.n.localeCompare(b.g.n,'zh-Hant'));$('.rl-wb tbody').innerHTML=T.slice(0,30).map(x=>`<tr><td>${E(x.g.n)}</td><td>${x.k.map(k=>WT[KN.indexOf(k)][1]).join('、')||'沒有'}</td><td>${+x.w.toFixed(3)}</td><td>${pct(x.p)}</td></tr>`).join('');$('[data-rwm]').textContent=T.length>30?`只列機率最高的 30 款，全部有 ${T.length} 款。`:''};
  const count=()=>{const S=cur(),L=S.R;wdraw(L);$('[data-rn]').textContent=`這個範圍有 ${L.length} 款`+ruleSay(S);$('[data-rz]').innerHTML=!L.length&&Object.keys(S.out).length?relax(S,'rr'):'';
    const F=FL.get(),fi=Object.keys(F),nm=i=>list('a').find(g=>g.id===+i)?.n||'Steam '+i;$('[data-rno]').innerHTML=fi.length?`<p><b>你標過的 ${fi.length} 款</b></p><ul>${fi.map(i=>`<li><span>${E(nm(i))}</span><small>${F[i]==='rf'?'已退款':'暫時不想玩'}</small><button type="button" class="btn" data-fl="${i}|">取消</button></li>`).join('')}</ul>`:'';sec.querySelectorAll('[data-rgo]').forEach(b=>b.disabled=!L.length||!weigh(L).some(x=>x.w>0));
    const n=pick().length;$('[data-pn]').textContent=n?` 候選 ${n}／${MAX} 款${n>=MAX?'，已經滿了，先拿掉一款才能再加':''}`:'';
    const H=hist(),tm=t=>new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});$('.rl-log').hidden=!H.length;$('.rl-hm').hidden=hall||H.length<=10;
    // 最常跳過：自己標「沒玩」，或還沒說要玩就被重抽掉
    const T={};H.forEach((x,i)=>{if(x.pl==='n'||x.pl!=='y'&&H[i-1]?.re){const o=T[x.id]??={n:x.n,c:0};o.c++}});const top=Object.values(T).sort((a,b)=>b.c-a.c).slice(0,5);
    $('.rl-top').innerHTML=top.length?`<p><b>抽中之後最常跳過</b></p><ol>${top.map(x=>`<li><b>${E(x.n)}</b><small>${x.c} 次</small></li>`).join('')}</ol>`:'';
    const op=[...sec.querySelectorAll('.rl-log [data-hc][open]')].map(d=>d.dataset.hc),rs=r=>{const c=rclean(r);return Object.keys(WHY).filter(k=>c[k]).map(k=>WHY[k](c)).join('、')};
    $('.rl-log>ol').innerHTML=H.slice(0,hall?100:10).map(x=>`<li><time>${tm(x.at)}</time><b>${E(x.n)}</b><small>${E(bare((POOLS[x.k]||POOLS.all)[0]))}${x.re?'・重抽':''}</small><select data-hpl="${x.at}" aria-label="${E(x.n)} 有沒有開玩">${[['','待確認'],['y','開玩了'],['n','沒玩，跳過']].map(([v,t])=>`<option value="${v}"${(x.pl||'')===v?' selected':''}>${t}</option>`).join('')}</select><button type="button" data-hrm="${x.at}" aria-label="刪掉這筆：${E(x.n)}">✕</button>
      ${x.N?`<details data-hc="${x.at}"${op.includes(String(x.at))?' open':''}><summary>當時的候選 ${x.N} 款</summary><p>${E(bare(WHO[x.w]||''))}${x.t?`・標籤 ${E(x.t)}`:''}${rs(x.r)?`・排除 ${rs(x.r)}`:'・沒有排除條件'}</p><div data-hl></div></details>`:''}</li>`).join('');sec.querySelectorAll('[data-hc][open]').forEach(cand)};
  // 候選名單打開才列；只記了編號的，從遊戲庫找名字，已經不在的就寫編號
  const cand=d=>{const x=hist().find(x=>x.at===+d.dataset.hc),b=d.querySelector('[data-hl]');if(!x||!b||b.childElementCount)return;if(!x.c){b.innerHTML='<p>名單只保留最近 30 次的。</p>';return}
    const M=new Map(list('a').map(g=>[g.id,g.n]));b.innerHTML=`<ul data-noi18n>${x.c.map(c=>`<li>${E(Array.isArray(c)?c[1]:M.get(c)||'Steam '+c)}</li>`).join('')}</ul>`};
  sec.addEventListener('toggle',e=>{if(e.target.matches?.('[data-hc]')&&e.target.open)cand(e.target)},true);
  const win=(g,L)=>{$('.rl-stage').innerHTML=g?`<div class="rl-w">${COV(g)}<b>${E(g.n)}</b><small>${E(hrs(g))}</small><div class="tg">${g.t.slice(0,6).map(t=>`<span>${E(t)}</span>`).join('')}</div><a class="btn" href="${STEAM(g)}" target="_blank" rel="noopener">Steam 頁面</a><p class="rl-as"><button class="btn" type="button" data-rpl="y">決定玩這款</button><button class="btn" type="button" data-rpl="n">先跳過</button><button class="btn" type="button" data-fl="${g.id}|no">暫時不想玩</button><button class="btn" type="button" data-fl="${g.id}|rf">已經退款了</button></p><p class="note" role="status"></p></div>`:'<p class="note">這個範圍沒有遊戲，換個範圍試試</p>';if(g){log(g,$('[data-rpool]').value,{w:who,t:$('[data-rtag]').value,r:rget(),L});count();window.FW?.confetti?.(1200)}};
  sec.addEventListener('click',e=>{const w=e.target.closest('[data-rwho] [data-k]');if(w){who=w.dataset.k;sec.querySelectorAll('[data-rwho] [data-k]').forEach(b=>b.setAttribute('aria-pressed',b===w));tags();count();return}
    if(e.target.closest('[data-rgo]')){const m=$('.rl-m');m.classList.add('go');const L=cur().R;spin($('.rl-stage'),L,g=>{m.classList.remove('go');win(g,L)});return}
    if(e.target.closest('[data-rtwo]')){who='b';sec.querySelectorAll('[data-rwho] [data-k]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k==='b'));$('[data-rpool]').value='all';$('[data-rtq]').value='';$('[data-rtag]').value='';rput({...rget(),co:1});rui();tags();count();$('.rl-ru').open=true;$('[data-rgo]:not(.rl-gacha)')?.focus({preventScroll:true});return}
    const ro=e.target.closest('[data-rroff]')?.dataset.rroff;if(ro){rput({...rget(),[ro]:0});rui();count();return}
    const pl=e.target.closest('[data-rpl]')?.dataset.rpl;if(pl){const H=hist();if(H[0]){H[0].pl=pl;setHist(H);count();$('.rl-w .note').textContent=pl==='y'?'記下來了：開玩了。':'記下來了：這次跳過。'}return}
    const fl=e.target.closest('[data-fl]')?.dataset.fl;if(fl){const [id,v]=fl.split('|');FL.set(id,v);if(v)rput({...rget(),[v]:1});rui();count();const n=$('.rl-w .note');if(v&&n)n.textContent=v==='rf'?'標成已退款，之後不會再抽到。':'標成暫時不想玩，之後不會再抽到。要恢復就到排除條件裡取消。';return}
    if(e.target.closest('[data-hmore]')){hall=true;count();return}
    const wm=e.target.closest('[data-rwt]');if(wm){wset({...wget(),on:wm.dataset.rwt==='1'});count();return}
    if(e.target.closest('[data-rwd]')){wset({on:true});count();return}
    if(e.target.closest('[data-robs]')){const u=new URL('obs/roll/',location.href.split('#')[0].replace(/[^/]*$/,''));u.searchParams.set('who',who);u.searchParams.set('pool',$('[data-rpool]').value);
      if($('[data-rtag]').value)u.searchParams.set('tag',$('[data-rtag]').value);if($('[data-rpool]').value==='pick')u.searchParams.set('ids',pick().join(','));
      const ru=rget(),F=FL.get();if(ru.cd){u.searchParams.set('cd',ru.cd);const x=hist().filter(x=>Date.now()-x.at<ru.cd*864e5).map(x=>x.id+'.'+day(x.at));if(x.length)u.searchParams.set('x',x.join(','))}if(ru.np)u.searchParams.set('np',ru.np);if(ru.dn)u.searchParams.set('bt','1');if(ru.un)u.searchParams.set('un','1');if(ru.co)u.searchParams.set('co',ru.co);const no=Object.keys(F).filter(i=>ru[F[i]]);if(no.length)u.searchParams.set('out',no.join(','));
      const wc=wget();if(wc.on){u.searchParams.set('wt',wc.v.join(','));if(pick().length)u.searchParams.set('pk',pick().join(','))}
      if(window.FW?.sfxOn?.())u.searchParams.set('snd','1');
      navigator.clipboard?.writeText(u.href).then(()=>alertish(`已複製 OBS 網址（${cur().R.length} 款），貼到 OBS「瀏覽器來源」`)).catch(()=>prompt('複製這個網址到 OBS「瀏覽器來源」',u.href));return}
    const s=e.target.closest('[data-star]');if(s){const id=+s.dataset.star,p=pick();if(!p.includes(id)&&p.length>=MAX){count();$('[data-pn]').animate?.([{opacity:.2},{opacity:1}],400);return}
      setPick(p.includes(id)?p.filter(x=>x!==id):[...p,id]);dust();tags();count();return}
    const h=e.target.closest('[data-hrm]');if(h){setHist(hist().filter(x=>x.at!==+h.dataset.hrm));count();return}
    if(e.target.closest('[data-hclr]')){setHist([]);count();return}
    const m=e.target.closest('[data-more]');if(m){m.closest('[data-dust]').dataset.all='1';dust()}});
  const alertish=m=>{const t=document.createElement('p');t.className='note';t.textContent=m;$('.rl-act').after(t);setTimeout(()=>t.remove(),4000)};
  sec.addEventListener('change',e=>{if(e.target.matches('[data-rpool]'))tags();const i=e.target.dataset.rwv;const rr=e.target.dataset.rr;if(rr)rput({...rget(),[rr]:e.target.type==='checkbox'?e.target.checked:+e.target.value});const hp=e.target.dataset.hpl;if(hp)setHist(hist().map(x=>x.at===+hp?{...x,pl:e.target.value}:x));if(i){const c=wget(),n=parseFloat(e.target.value);if(n>=0&&n<=20)c.v[i]=n;wset(c);e.target.value=wget().v[i]}count()});
  $('[data-rtq]').addEventListener('input',tags);
  function dust(){const P=pick();sec.querySelectorAll('[data-dust]').forEach(box=>{const k=box.dataset.dust;const L=list(k).filter(g=>g.h<60).sort((a,b)=>a.h-b.h||a.n.localeCompare(b.n,'zh-Hant'));
    const z=L.filter(g=>!g.h).length;const all=box.dataset.all==='1';const show=all?L:L.slice(0,15);
    box.innerHTML=`<h4>${WHO[k]}：還沒玩 ${z} 款、玩過但不到 1 小時 ${L.length-z} 款</h4><ol>${show.map(g=>`<li><a href="${STEAM(g)}" target="_blank" rel="noopener">${E(g.n)}</a><small>${g.h?'不到 1 小時':'還沒玩'}</small><button type="button" data-star="${g.id}" aria-pressed="${P.includes(g.id)}" aria-label="${P.includes(g.id)?'從候選清單移除':'丟進輪盤候選清單'}：${E(g.n)}">★</button></li>`).join('')}</ol>${!all&&L.length>15?`<p style="margin:10px 0 0"><button class="btn" type="button" data-more>顯示全部 ${L.length} 款</button></p>`:''}`})}
  rui();tags();count();dust();window.FW?.sfxSync?.();
  // 網址是 #games-roll 時重新觸發一次換頁（這一頁是載入後才加上的）
  if(location.hash==='#games-roll')dispatchEvent(new HashChangeEvent('hashchange'));
})();
