/* fw-stage（2026-12-31）：#draw-live「直播抽選台」和它的直播畫面（?obs=stage，/obs/stage/）。
   - 四種玩法：抽一款、盲抽、雙人命運、聊天室淘汰賽。候選遊戲、跳過規則、加權都用糞作輪盤那一套（window.FWROLL）
   - 一場的狀態全部在 S（存在這台裝置，重新整理接得回來）。直播畫面只拿 pub(S)：盲抽還沒揭曉的東西（名稱、編號、封面網址）不會放進去
   - 遙控：打開後每次改動送到 Worker 的 /api/stage（要密碼）。直播畫面每 2 秒讀一次「狀態」，不是讀「指令」，所以斷線回來只會換成目前的樣子，不會重播
   - 淘汰賽的票從 Twitch 聊天室讀（匿名、只讀）：打 1 或 2，一人一票，改打另一個數字就改票；只記暱稱的雜湊
   - 挑戰的句子在 CH，改字改這裡（英文在檔尾） */
{const {E,q,A,get,store}=FWK,RL=window.FWROLL,MEM=['珞珞','諾琳','CC','大梅'],PALB=40,PALH=19;
  const MODE={one:['抽一款','從候選遊戲抽一款，馬上揭曉。'],blind:['盲抽','先抽好、不說是哪一款，再一步一步給線索。'],duo:['雙人命運','抽遊戲、操作的人和額外挑戰。'],cup:['聊天室淘汰賽','八款或十六款兩兩對決，聊天室打 1 或 2 投票。']};
  const CH=['另一個人只能打字提示','另一個人不能說話，只能比手勢','不能看教學和攻略','每死一次就換人操作','每十分鐘換人操作','遇到選項都由另一個人決定','全程用旁白的語氣說話','不能按暫停','操作的人要反著聽指示','三十分鐘內能玩多遠算多遠'];
  // 直播主題（外框在 obs/theme.css）：先載圖，載得到才換；只換外框，場次不動
  const TH={wood:'木質館',station:'黃銅車站',theater:'酒紅劇院',night:'午夜博物館',lab:'糞作研究室',platform:'零號月台',birthday:'生日',winter:'冬季節慶'};
  const theme=(el,t,w)=>{const k=TH[t]?t:'';if(!el||el._th===k)return;el._th=k;const off=()=>{for(const c of[...el.classList])if(c==='thm'||c.startsWith('th-'))el.classList.remove(c)};if(!k)return off();
    if(!document.getElementById('fw-thcss')){const l=document.createElement('link');l.id='fw-thcss';l.rel='stylesheet';l.href='obs/theme.css';document.head.append(l)}const i=new Image();i.onload=()=>{if(el._th!==k)return;off();el.classList.add('thm','th-'+k,...(w?['th-wide']:[]))};i.onerror=()=>{if(el._th===k)off()};i.src=`assets/keep/th${w?'w':''}-${k}.webp`};
  if(q.get('obs')==='roll')theme(document.querySelector('.rl-o'),q.get('theme'));
  const STEP=['剪影','年份','類型','遊玩時數','封面','名稱'],TIE={again:'加賽一次，再平手由主持人決定',host:'主持人決定',lot:'抽籤決定'},PH=['準備中','抽選中','投票中','結果公布','休息一下'];
  const hrs=g=>[g.hl!=null?`珞珞 ${RL.HR(g.hl)}`:'',g.hn!=null?`諾琳 ${RL.HR(g.hn)}`:''].filter(Boolean).join('、');
  const ALLG=()=>ALLG.m??=new Map(RL.list('a').map(g=>[g.id,g])),game=id=>ALLG().get(id);
  const hasCv=id=>typeof CV!=='undefined'&&CV.has(id),cv=id=>hasCv(id)?`covers/${id}_full_1200w.webp`:'';
  const lite=id=>{const g=game(id);return g?{n:g.n,c:hasCv(id)?id:0}:{n:'這款已經不在遊戲庫',c:0}};
  /* ---------- 直播畫面拿得到的資料 ---------- */
  const steps=S=>[0,...(S.y?[1]:[]),2,3,4,5];
  const pub=S=>{const o={m:S.m,k:S.k||0,ph:S.ph||'',sub:S.sub||'',th:TH[S.th]?S.th:'',sc:S.sc||0,cd:!!S.cd},g=S.g?game(S.g):null;
    const full=()=>g&&Object.assign(o,{n:g.n,c:hasCv(g.id)?g.id:0,h:hrs(g),t:g.t.slice(0,5)});
    if(S.m==='one'||S.m==='duo')full();
    if(S.m==='duo'&&g)Object.assign(o,{op:S.op||'',ch:S.ch||''});
    if(S.m==='blind'&&g){const at=S.st||0;o.st=at;o.sl=S.sl||'';if(S.y&&at>=1)o.y=S.y;if(at>=2)o.t=g.t.slice(0,5);if(at>=3)o.h=hrs(g);if(at>=4)o.c=hasCv(g.id)?g.id:0;if(at>=5)o.n=g.n}
    if(S.m==='cup'&&S.cup){const c=S.cup;o.cup={n:c.n,i:c.i,on:c.on?c.end:0,tie:c.tie,M:c.M.map(m=>({a:lite(m.a),b:lite(m.b),v:tally(m),w:m.w==null?0:m.w===m.a?1:2,r:m.r,ag:m.ag||0}))}}
    return o};
  const tally=m=>{const v=[0,0];for(const k in m.vt||{})v[m.vt[k]-1]++;return v};
  /* ---------- 淘汰賽 ---------- */
  const rn=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n},shuf=L=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=rn(i+1);[L[i],L[j]]=[L[j],L[i]]}return L};
  const cup=(ids,tie,sec)=>{const M=[];for(let i=0;i<ids.length;i+=2)M.push({a:ids[i],b:ids[i+1],r:0,vt:{}});return{n:ids.length,tie,sec,M,i:0,on:0,end:0}};
  // 一場只會有一個勝方、只晉級一次；這一輪都打完才排下一輪
  const win=(c,id)=>{const m=c.M[c.i];if(!m||m.w!=null||id!==m.a&&id!==m.b)return false;m.w=id;c.on=0;c.end=0;const r=m.r,R=c.M.filter(x=>x.r===r);if(R.every(x=>x.w!=null)&&R.length>1)for(let i=0;i<R.length;i+=2)c.M.push({a:R[i].w,b:R[i+1].w,r:r+1,vt:{}});if(c.i<c.M.length-1)c.i++;else c.done=1;return true};
  // 時間到：回傳 win／again／host
  const close=c=>{const m=c.M[c.i];if(!m||!c.on)return'';c.on=0;c.end=0;const[x,y]=tally(m);if(x!==y){win(c,x>y?m.a:m.b);return'win'}if(c.tie==='lot'){m.lot=1;win(c,rn(2)?m.a:m.b);return'win'}if(c.tie==='again'&&!m.ag){m.ag=1;m.vt={};c.on=1;c.end=Date.now()+c.sec*1e3;return'again'}m.hs=1;return'host'};
  const hh=s=>{let h=5381;for(const c of s.toLowerCase())h=(h*33^c.charCodeAt(0))>>>0;return h.toString(36)};
  const cast=(c,user,text)=>{const m=c?.M[c.i],t=/^\s*([12１２])(?!\d)/.exec(text);if(!t||!c.on||Date.now()>c.end||m.w!=null)return false;const v='1１'.includes(t[1])?1:2,k=hh(user);if(m.vt[k]===v||!(k in m.vt)&&Object.keys(m.vt).length>=4000)return false;m.vt[k]=v;return true};
  const RN=(n,r)=>{const left=n>>r;return left===2?'決賽':left===4?'準決賽':left+' 強賽'};
  /* ---------- 畫面 ---------- */
  const pic=(c,cls='')=>c?`<img class="dl-cv ${cls}" src="${cv(c)}" alt="">`:`<div class="dl-cv no ${cls}" aria-hidden="true">？</div>`;
  const sil=s=>{if(!s)return'<div class="dl-cv no" role="img" aria-label="剪影">？</div>';let r='';for(let i=0;i<s.length;i++)if(s[i]==='1')r+=`M${i%PALB} ${i/PALB|0}h1v1h-1z`;return`<svg class="dl-cv dl-sil" viewBox="0 0 ${PALB} ${PALH}" preserveAspectRatio="none" role="img" aria-label="剪影"><path d="${r}"/></svg>`};
  const tg=t=>t?.length?`<p class="dl-tg">${t.map(x=>`<span>${E(x)}</span>`).join('')}</p>`:'';
  const body=o=>{
    if(o.m==='cup'){const c=o.cup;if(!c)return'<p class="dl-idle">還沒排對戰表</p>';const m=c.M[c.i],F=c.M.at(-1),done=F.w&&c.n>>F.r===2;
      if(done){const w=F.w===1?F.a:F.b;return`<div class="dl-win">${pic(w.c)}<small>聊天室選出來的是</small><b>${E(w.n)}</b></div>${tree(c)}`}
      const s=m.v[0]+m.v[1],P=i=>s?Math.round(m.v[i]/s*100):0;return`<p class="dl-rd">${RN(c.n,m.r)}　第 ${c.M.filter(x=>x.r===m.r).indexOf(m)+1} 場${m.ag?'　加賽':''}</p><div class="dl-vs">${[m.a,m.b].map((g,i)=>`<div class="s${i+1}">${pic(g.c)}<b>${E(g.n)}</b><div class="dl-bar"><i style="width:${P(i)}%"></i><span>打 ${i+1}　${m.v[i]} 票${s?`（${P(i)}%）`:''}</span></div></div>`).join('<em>對</em>')}</div><p class="dl-tm" data-end="${c.on||0}">${c.on?'':'等主持人開始投票'}</p>${tree(c)}`}
    if(o.m==='blind'&&o.st!=null){const L=[o.y&&['年份',E(o.y)],o.t&&['類型',o.t.length?o.t.map(x=>`<span>${E(x)}</span>`).join('、'):'沒有標籤'],o.h&&['遊玩時數',E(o.h)]].filter(Boolean);return`<div class="dl-one">${o.c!=null?pic(o.c):sil(o.sl)}<div><b class="dl-n">${o.n!=null?E(o.n):'這是哪一款？'}</b>${L.length?`<dl>${L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`:''}</div></div>`}
    if(o.n==null)return'<p class="dl-idle">還沒開抽</p>';
    if(o.m==='duo')return`<div class="dl-duo"><div><small>遊戲</small>${pic(o.c)}<b>${E(o.n)}</b></div><div><small>操作的人</small><b class="dl-op">${E(o.op||'還沒抽')}</b></div><div><small>挑戰</small><b>${E(o.ch||'沒有挑戰')}</b></div></div>${o.cd?info(o):''}`;
    return`<div class="dl-one">${pic(o.c)}<div><b class="dl-n">${E(o.n)}</b>${o.cd?info(o):''}</div></div>`};
  const info=o=>`${o.h?`<p class="dl-h">${E(o.h)}</p>`:''}${tg(o.t)}`;
  const tree=c=>`<ol class="dl-tr" aria-label="對戰表">${[...new Set(c.M.map(m=>m.r))].map(r=>`<li${r===c.M[c.i].r?' class="cur"':''}><small>${RN(c.n,r)}</small><div>${c.M.map((m,i)=>m.r!==r?'':`<span${i===c.i&&!m.w?' class="now"':''}><i${m.w===1?' class="w"':m.w?' class="x"':''}>${E(m.a.n)}</i><i${m.w===2?' class="w"':m.w?' class="x"':''}>${E(m.b.n)}</i></span>`).join('')}</div></li>`).join('')}</ol>`;
  const view=o=>`<div class="dl-top"><span>${o.ph?`<b class="dl-ph">${E(o.ph)}</b>`:''}${MODE[o.m]?.[0]||''}</span>${o.sc?`<span class="dl-sc" role="img" aria-label="評分 ${o.sc} 顆星，滿分 5 顆">${'★'.repeat(o.sc)}<i>${'★'.repeat(5-o.sc)}</i></span>`:''}</div><div class="dl-bd">${body(o)}</div>${o.sub?`<p class="dl-sub">${E(o.sub)}</p>`:''}`;
  // 畫進 box；新抽的那一次（k 變大）先跑名字動畫。第一次打開、斷線回來都直接顯示結果
  const paint=(box,o)=>{theme(box,o.th,1);const old=box._o;box._o=o;clearTimeout(box._t);const spin=old&&o.k>old.k&&o.m!=='cup'&&!FWK.calm()&&(o.m!=='blind'||o.st===0)&&(o.n!=null||o.m==='blind');
    if(!spin){box.innerHTML=view(o);clock(box);return}
    const N=RL.list('a');let i=0,d=40;box.innerHTML=view({...o,n:null,st:null,c:null});const b=box.querySelector('.dl-bd'),tick=()=>{if(i++>14){box.innerHTML=view(o);clock(box);return}b.innerHTML=`<p class="dl-spin">${o.m==='blind'?'？'.repeat(3+rn(5)):E(N[rn(N.length)].n)}</p>`;d*=1.2;box._t=setTimeout(tick,d)};tick()};
  const clock=box=>{const t=box.querySelector('.dl-tm'),e=+t?.dataset.end;if(!e)return;const f=()=>{if(!t.isConnected)return;const s=Math.max(0,Math.ceil((e-Date.now())/1e3));t.textContent=s?`聊天室打 1 或 2，還有 ${s} 秒`:'時間到，計票中';if(s)setTimeout(f,300)};f()};
  const URLS=()=>{const u=FW.live?.url?.();return u&&u!=='mock'?new URL('/api/stage',u).href:''};
  const SAMPLE=()=>{const L=RL.list('a').filter(g=>hasCv(g.id)).slice(0,8).map(g=>g.id),c=cup(L,'again',60);win(c,c.M[0].a);win(c,c.M[1].b);c.M[2].vt={a:1,b:1,c:2};c.on=1;c.end=Date.now()+45e3;const s=q.get('sample')||'cup';return pub({m:s,k:1,g:L[0],y:'2020',st:3,sl:Array.from({length:PALB*PALH},(_,i)=>{const x=i%PALB,y=i/PALB|0;return Math.hypot(x-13,(y-9)*1.3)<7||x>24&&y>18-(x-24)*1.1?1:0}).join(''),op:'珞珞',ch:CH[0],cup:c,ph:'投票中',sub:'範例內容',cd:true,th:q.get('theme')||''})};
  window.__fwstage={pub,cup,win,close,cast,tally,paint,view,steps,MODE,CH,TH,theme};

  /* ---------- 直播畫面：只有觀看，沒有任何按鈕 ---------- */
  if(q.get('obs')==='stage'){document.documentElement.classList.add('fw-obs');const o=document.createElement('div');o.id='fwobs';o.className='fw-obs-stage';o.innerHTML='<div class="dl-v"></div>';document.body.append(o);const b=o.firstChild,sc=parseFloat(q.get('scale'));if(sc>=.5&&sc<=3)b.style.zoom=sc;
    let rev=-1;const load=async()=>{try{const u=URLS();if(!u)return;const r=await fetch(u,{cache:'no-store'});if(!r.ok)return;const j=await r.json();if(j.rev===rev)return;rev=j.rev;o.hidden=!j.s;if(j.s)paint(b,j.s)}catch(e){console.warn('直播抽選台讀不到，等一下再試',e)}};
    if(q.get('mock')==='true')paint(b,SAMPLE());else{o.hidden=true;const go=()=>load().finally(()=>setTimeout(go,2000));go()}}
  else if(RL&&!q.has('ctl')){
  /* ---------- 控制頁 #draw-live ---------- */
  const SK='fw-stage',CK='fw-stage-set',S0=()=>({m:'one',k:0});let S=S0(),C={who:'a',pool:'dust',cd:true,np:false,mem:[0,1],ch:CH.map((_,i)=>i),my:[],n:8,tie:'again',sec:60,tw:'luoluo1030'},msg='';
  {const o=get(SK,null);if(o&&MODE[o.m])S=o;const c=get(CK,null);if(c&&typeof c==='object')C={...C,...c}}
  const sec=FWK.page('draw-live','直播抽選台','<p class="lede">開台時跟觀眾一起決定今天玩什麼。自己在家也能玩，抽的結果只存在這台裝置。</p><div class="dl-g"><div class="dl-pv"><div class="dl-v" aria-live="polite"></div><div class="dl-act"></div><p class="dl-msg" role="status"></p></div><div class="dl-set"></div></div>');
  if(sec){const $=s=>sec.querySelector(s),V=$('.dl-v'),ACT=$('.dl-act'),SET=$('.dl-set'),TK='fw-live-token',RK='fw-stage-rc';
    const say=t=>{msg=t;$('.dl-msg').textContent=t},setC=x=>{Object.assign(C,x);store(CK,C)};
    /* 遙控 */
    let rc=false,rev=0,busy=0,dirty=0,tm=0;const tok=()=>{try{return localStorage.getItem(TK)||''}catch(e){return''}};
    const post=async b=>{const r=await fetch(URLS(),{method:'POST',headers:{Authorization:'Bearer '+tok(),'Content-Type':'application/json'},body:JSON.stringify(b)});let j={};try{j=await r.json()}catch(e){}return{st:r.status,j}};
    const adopt=j=>{rev=j.rev;if(j.p&&MODE[j.p.m]){S=j.p;store(SK,S);draw(true);chat()}};
    const push=async()=>{if(!rc)return;if(busy){dirty=1;return}busy=1;dirty=0;try{const x=await post({op:'put',rev,s:pub(S),p:S});if(x.st===200)rev=x.j.rev;else if(x.st===409){adopt(x.j);say('另一台裝置剛剛改過，已經換成最新的，請再按一次。')}else if(x.st===401){rc=false;say('密碼不對，遙控關掉了。');rcui()}else say('直播畫面沒有收到，等一下會再送。'),dirty=1}catch(e){say('連不到直播畫面，等一下會再送。');dirty=1}busy=0;if(dirty&&rc)setTimeout(push,1500)};
    const pull=async()=>{if(!rc||busy||dirty||document.hidden)return;try{const x=await post({op:'get'});if(x.st===200&&!busy&&!dirty&&x.j.rev!==rev)adopt(x.j)}catch(e){}};
    setInterval(pull,5000);addEventListener('online',()=>{pull();if(dirty)push()});document.addEventListener('visibilitychange',pull);
    const connect=async()=>{if(!URLS()||!tok()){say('先輸入直播小工具的密碼。');return}try{const x=await post({op:'get'});if(x.st===401){say('密碼不對。');return}if(x.st!==200){say('直播畫面的服務暫時不能用，等一下再試。');return}rc=true;store(RK,1);rev=x.j.rev;if(x.j.p)adopt(x.j);else push();say(x.j.p?'連上了，已經接回目前的場次。':'連上了，之後的動作會同步到直播畫面。')}catch(e){say('連不到直播畫面，等一下再試。')}rcui()};
    const save=(quiet)=>{store(SK,S);draw(quiet);push()};
    /* 聊天室：匿名連線，只讀 */
    let ws=null,wst='';const chat=()=>{const on=S.m==='cup'&&S.cup?.on&&S.cup.by===DEV;if(!on){if(ws){const w=ws;ws=null;w.close()}wst='';return}if(ws)return;const c=C.tw;wst='正在連聊天室';const w=ws=new WebSocket('wss://irc-ws.chat.twitch.tv');
      w.onopen=()=>{w.send('NICK justinfan'+(10000+rn(80000)));w.send('JOIN #'+c)};w.onmessage=e=>{for(const l of String(e.data).split('\r\n')){if(l.startsWith('PING')){w.send('PONG :tmi.twitch.tv');continue}if(/ 366 /.test(l)){wst='聊天室連上了';stat()}const m=/^(?:@\S+ )?:(\w+)!\S+ PRIVMSG #\w+ :(.*)$/.exec(l);if(m)feed(m[1],m[2])}};
      w.onclose=()=>{if(ws!==w)return;ws=null;wst='聊天室斷線，正在重連';stat();setTimeout(chat,2000)}};
    const DEV=(()=>{let d=get('fw-stage-dev','');if(typeof d!=='string'||!d){d=Math.random().toString(36).slice(2,10);store('fw-stage-dev',d)}return d})();
    let vt=0;const feed=(u,t)=>{if(!cast(S.cup,u,t))return;if(vt)return;vt=setTimeout(()=>{vt=0;store(SK,S);paint(V,pub(S));push()},1500)};
    const stat=()=>{const e=$('.dl-ws');if(e)e.textContent=wst};
    // 時間到由開投票的那台結算；重新整理回來時已經過時間，就用存下來的票結算
    const timer=()=>{clearTimeout(tm);const c=S.cup;if(S.m!=='cup'||!c?.on||c.by!==DEV)return;tm=setTimeout(()=>{const m=c.M[c.i],r=close(c);if(!r)return;say(r==='win'?`${game(m.w)?.n||''} 晉級${m.lot?'（平手，抽籤決定）':''}`:r==='again'?'平手，加賽一次。':'平手，請主持人選一款。');save();timer()},Math.max(0,c.end-Date.now())+600);chat()};
    /* 抽 */
    const base=()=>RL.skip(RL.pool(C.who,C.pool,''),C.cd,C.np)[0],pickOne=()=>{const g=RL.roll(RL.weigh(base()));if(!g)say('這個範圍沒有遊戲可以抽，換個範圍試試。');return g};
    const shade=async id=>{if(!hasCv(id))return'';const im=await FW.loadImg(cv(id));if(!im)return'';try{const c=document.createElement('canvas');c.width=PALB;c.height=PALH;const x=c.getContext('2d');x.drawImage(im,0,0,PALB,PALH);const d=x.getImageData(0,0,PALB,PALH).data,L=[];for(let i=0;i<d.length;i+=4)L.push(d[i]*.3+d[i+1]*.59+d[i+2]*.11);const m=[...L].sort((a,b)=>a-b)[L.length>>1];return L.map(v=>v>m?1:0).join('')}catch(e){return''}};
    const year=async id=>{const u=FW.live?.url?.();if(!u||u==='mock')return'';try{const r=await fetch(new URL('/api/steam?id='+id,u),{signal:AbortSignal.timeout(4000)}),j=r.ok?await r.json():{};return/\b(19[89]\d|20\d\d)\b/.exec(j.date||'')?.[1]||/(\d{4}) ?年/.exec(j.date||'')?.[1]||''}catch(e){return''}};
    const keep=()=>Object.fromEntries(['ph','sub','th'].filter(k=>S[k]).map(k=>[k,S[k]])),chs=()=>[...C.ch.map(i=>CH[i]).filter(Boolean),...C.my];
    const go=async()=>{if(go.b)return;go.b=1;ACT.querySelectorAll('button').forEach(b=>b.disabled=true);say('');try{
      if(S.m==='one'){const g=pickOne();if(g){S={...keep(),m:'one',k:S.k+1,g:g.id,cd:S.cd};RL.log(g,C.pool);save()}}
      else if(S.m==='blind'){const g=pickOne();if(g){const[sl,y]=await Promise.all([shade(g.id),year(g.id)]);S={...keep(),m:'blind',k:S.k+1,g:g.id,sl,y,st:0};save()}}
      else if(S.m==='duo'){const L=S.lk||{},g=L.g&&S.g?game(S.g):pickOne(),P=C.mem.map(i=>MEM[i]).filter(Boolean),H=chs();if(!P.length){say('至少勾一個可以操作的人。');return}
        if(g){if(!(L.g&&S.g))RL.log(g,C.pool);S={...keep(),m:'duo',k:S.k+1,g:g.id,lk:L,cd:S.cd,op:L.op&&P.includes(S.op)?S.op:P[rn(P.length)],ch:L.ch&&S.ch?S.ch:H.length?H.length>1?(x=>x[rn(x.length)])(H.filter(h=>h!==S.ch)):H[0]:''};save()}}
      else{let R=RL.weigh(base()).filter(x=>x.w>0);if(R.length<C.n){say(`要 ${C.n} 款才排得出對戰表，這個範圍只有 ${R.length} 款。`);return}const L=[];while(L.length<C.n){const g=RL.roll(R);L.push(g.id);R=R.filter(x=>x.g!==g)}S={...keep(),m:'cup',k:S.k+1,cup:cup(shuf(L),C.tie,C.sec)};save()}
      }finally{go.b=0;acts()}};
    const nextStep=()=>{const L=steps(S),i=L.indexOf(S.st);if(i<L.length-1){S.st=L[i+1];if(S.st===5)RL.log(game(S.g),C.pool);save(true)}};
    /* 介面 */
    const btn=(k,t,p,x='')=>`<button type="button" class="btn${p?' p':''}" data-dl="${k}"${x}>${t}</button>`;
    const acts=()=>{const c=S.cup;let h='';
      if(S.m==='blind'&&S.g&&S.st<5){const L=steps(S),n=L[L.indexOf(S.st)+1];h=btn('step','揭曉'+STEP[n],1)+btn('all','直接揭曉')+btn('go','換一款')}
      else if(S.m==='cup'&&c&&!c.done){const m=c.M[c.i];h=(c.on?btn('stop','現在結算',1):m.hs?'':btn('open',Object.keys(m.vt).length?'重新投票':'開始投票',1))+[m.a,m.b].map((g,i)=>btn('w'+(i+1),`選 ${i+1} 晉級`)).join('')+btn('new','重排對戰表')}
      else h=btn('go',S.m==='cup'?'排對戰表':S.g||c?.done?'再抽一次':'開抽',1);
      ACT.innerHTML=h+(S.m==='duo'&&S.g?`<div class="dl-lk" role="group" aria-label="鎖定，重抽時不換">${[['g','鎖定遊戲'],['op','鎖定操作的人'],['ch','鎖定挑戰']].map(([k,t])=>`<label><input type="checkbox" data-dlk="${k}"${S.lk?.[k]?' checked':''}> ${t}</label>`).join('')}</div>`:'')+(S.m==='cup'?'<span class="dl-ws small"></span>':'');stat()};
    const opt=(o,v)=>Object.entries(o).map(([k,t])=>`<option value="${k}"${String(k)===String(v)?' selected':''}>${t}</option>`).join('');
    const bare=t=>t.replace(/^[^\p{L}\p{N}]+/u,'');
    const ui=()=>{const n=base().length;SET.innerHTML=`<div class="dl-c"><h4>玩法</h4><div class="cdchips dl-md" role="group" aria-label="玩法">${Object.entries(MODE).map(([k,[t]])=>`<button type="button" class="chip" data-dlm="${k}" aria-pressed="${S.m===k}">${t}</button>`).join('')}</div><p>${MODE[S.m][1]}</p>
        <div class="dl-f"><label>誰的遊戲<select data-dlc="who">${opt({a:'全部',l:'珞珞',n:'諾琳',b:'兩人都有'},C.who)}</select></label><label>範圍<select data-dlc="pool">${opt(Object.fromEntries(Object.entries(RL.POOLS).map(([k,v])=>[k,bare(v[0])])),C.pool)}</select></label></div>
        <label class="dl-k"><input type="checkbox" data-dlc="cd"${C.cd?' checked':''}> 跳過 30 天內抽過的</label><label class="dl-k"><input type="checkbox" data-dlc="np"${C.np?' checked':''}> 跳過近兩週玩過的</label>
        <p class="small"><b data-dln>符合的有 ${n} 款</b><span>${RL.wget().on?'目前用加權抽。':'目前每款機率一樣。'}</span><a href="#games-roll">到糞作輪盤改抽選方式和候選清單</a></p>
        ${S.m==='duo'?`<fieldset><legend>可以操作的人</legend>${MEM.map((m,i)=>`<label class="dl-k"><input type="checkbox" data-dlp="${i}"${C.mem.includes(i)?' checked':''}> ${m}</label>`).join('')}</fieldset><fieldset><legend>挑戰（和遊戲合不來的先取消勾選）</legend>${CH.map((t,i)=>`<label class="dl-k"><input type="checkbox" data-dlh="${i}"${C.ch.includes(i)?' checked':''}> ${t}</label>`).join('')}</fieldset><label class="dl-w">自己加挑戰，一行一個<textarea data-dly rows="3" maxlength="600">${E(C.my.join('\n'))}</textarea></label>`:''}
        ${S.m==='cup'?`<div class="dl-f"><label>幾強<select data-dlc="n">${opt({8:'八強，共 7 場',16:'十六強，共 15 場'},C.n)}</select></label><label>每場投票<select data-dlc="sec">${opt({30:'30 秒',60:'60 秒',90:'90 秒',180:'3 分鐘'},C.sec)}</select></label><label>聊天室<select data-dlc="tw">${opt({luoluo1030:'珞珞',noreen_cani:'諾琳'},C.tw)}</select></label><label>平手時<select data-dlc="tie">${opt(TIE,C.tie)}</select></label></div><p class="small">改了會用在下一次排的對戰表。聊天室打 1 或 2，一人一票，打另一個數字就是改票。</p>`:''}</div>
      <div class="dl-c"><h4>畫面上的字</h4><div class="dl-f"><label>活動階段<select data-dls="ph"><option value="">不顯示</option>${opt(Object.fromEntries(PH.map(x=>[x,x])),S.ph)}</select></label>${S.m==='cup'?'':`<label>評分<select data-dls="sc"><option value="0">不顯示</option>${[1,2,3,4,5].map(i=>`<option value="${i}"${S.sc===i?' selected':''}>${i} 顆星</option>`).join('')}</select></label>`}</div>
        <label class="dl-w">主題外框<select data-dls="th"><option value="">原本的樣子</option>${opt(TH,S.th)}</select></label>
        <label class="dl-w">字幕<input data-dls="sub" maxlength="60" value="${E(S.sub||'')}" autocomplete="off"></label>${S.m==='one'||S.m==='duo'?`<label class="dl-k"><input type="checkbox" data-dls="cd"${S.cd?' checked':''}> 顯示時數和類型</label>`:''}</div>
      <div class="dl-c dl-rc"></div>`;rcui()};
    const rcui=()=>{const b=$('.dl-rc');if(!b)return;b.innerHTML=`<h4>遙控直播畫面</h4>${rc?`<p><b class="dl-on">已連線</b>　這台的動作會同步到 OBS。第二台裝置打開這一頁、輸入密碼就能接手。</p><p class="fw-act">${btn('copy','複製 OBS 網址',1)}${btn('clear','清空直播畫面')}${btn('off','停止遙控')}</p>`:`<p>給伍輪成員用。手機或第二台電腦控制，OBS 只負責顯示。</p><form class="dl-tk"><label>直播小工具的密碼<input type="password" name="t" autocomplete="off" value="${tok()?'********':''}"></label><button class="btn p">連線</button></form><p class="fw-act">${btn('copy','複製 OBS 網址')}</p>`}`};
    const draw=()=>{const o=pub(S);paint(V,o);acts();ui()};
    sec.addEventListener('click',async e=>{const m=e.target.closest('[data-dlm]');if(m){const k=m.dataset.dlm;if(k===S.m)return;const o=S;if(o.m==='cup'&&o.cup&&!o.cup.done)store('fw-stage-cup',o.cup);S={...keep(),m:k,k:o.k};if(k==='cup'){const c=get('fw-stage-cup',null);if(c?.M?.length&&!c.done){S.cup=c;c.on=0}}say(S.cup?'接回上次沒打完的對戰表。':'');save(true);sec.querySelector(`[data-dlm="${k}"]`)?.focus({preventScroll:true});return}
      const b=e.target.closest('[data-dl]');if(!b)return;const d=b.dataset.dl,c=S.cup;
      if(d==='go')await go();else if(d==='step')nextStep();else if(d==='all'){S.st=5;RL.log(game(S.g),C.pool);save(true)}
      else if(d==='open'){const x=c.M[c.i];x.vt={};x.hs=0;c.on=1;c.by=DEV;c.end=Date.now()+c.sec*1e3;say('');save(true);timer()}
      else if(d==='stop'){c.by=DEV;c.end=Date.now()-600;save(true);timer()}
      else if(d==='w1'||d==='w2'){const x=c.M[c.i],g=d==='w1'?x.a:x.b;if(win(c,g)){clearTimeout(tm);say((game(g)?.n||'')+' 晉級');save(true);chat()}}
      else if(d==='new'){if(!b.dataset.ok){b.dataset.ok=1;b.textContent='確定重排？';return}clearTimeout(tm);S.cup=null;chat();await go()}
      else if(d==='copy'){const u=new URL('obs/stage/',document.baseURI.split(/[?#]/)[0]).href;try{await navigator.clipboard.writeText(u);say('已複製。OBS 瀏覽器來源的寬填 1280、高填 720。')}catch(x){prompt('複製這個網址到 OBS「瀏覽器來源」',u)}}
      else if(d==='off'){rc=false;store(RK,0);say('停止遙控了，直播畫面會停在最後的樣子。');rcui()}
      else if(d==='clear'){try{const x=await post({op:'put',rev,s:null,p:null});if(x.st===200){rev=x.j.rev;clearTimeout(tm);S={m:S.m,k:S.k};store(SK,S);chat();draw();say('直播畫面清空了。')}else if(x.st===409)adopt(x.j)}catch(x){say('連不到直播畫面，等一下再試。')}}
      if(d==='go'||d==='step'||d==='open')ACT.querySelector('button')?.focus({preventScroll:true})});
    sec.addEventListener('submit',e=>{if(!e.target.matches('.dl-tk'))return;e.preventDefault();const v=e.target.elements.t.value.trim();if(v&&v!=='********')try{localStorage.setItem(TK,v)}catch(x){}connect()});
    sec.addEventListener('change',e=>{const t=e.target,d=t.dataset,v=t.type==='checkbox'?t.checked:t.value;
      if(d.dlc){setC({[d.dlc]:d.dlc==='n'||d.dlc==='sec'?+v:v});$('[data-dln]').textContent=`符合的有 ${base().length} 款`}
      else if(d.dlp){setC({mem:MEM.map((_,i)=>i).filter(i=>sec.querySelector(`[data-dlp="${i}"]`).checked)})}
      else if(d.dlh){setC({ch:CH.map((_,i)=>i).filter(i=>sec.querySelector(`[data-dlh="${i}"]`).checked)})}
      else if('dly'in d)setC({my:t.value.split('\n').map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,12)});
      else if(d.dls){S[d.dls]=d.dls==='sc'?+v:v;store(SK,S);paint(V,pub(S));push()}
      else if(d.dlk){S.lk={...S.lk,[d.dlk]:t.checked};store(SK,S);push()}});
    const on=()=>{if(location.hash==='#draw-live')ui()};addEventListener('hashchange',on);
    if(S.m==='cup'&&S.cup?.on&&S.cup.by!==DEV&&!get(RK,0))S.cup.on=0;
    draw();timer();if(get(RK,0)&&tok()&&location.hash==='#draw-live')connect();
    Object.defineProperties(window.__fwstage,Object.getOwnPropertyDescriptors({get S(){return S},set S(x){S=x;save(true);timer()},feed,go,connect,push,pull,base,C}));
  }}
  FWK.en({"直播抽選台":"Live draw stage","開台時跟觀眾一起決定今天玩什麼。自己在家也能玩，抽的結果只存在這台裝置。":"Pick today's game together with chat. Works at home too, and draws stay on this device.","準備中":"Getting ready","抽選中":"Drawing","投票中":"Voting","結果公布":"Results","休息一下":"Short break","抽一款":"Pick one","盲抽":"Blind draw","雙人命運":"Duo fate","聊天室淘汰賽":"Chat bracket","從候選遊戲抽一款，馬上揭曉。":"Draws one game and shows it right away.","先抽好、不說是哪一款，再一步一步給線索。":"Draws in secret, then gives clues one at a time.","抽遊戲、操作的人和額外挑戰。":"Draws a game, who plays, and an extra challenge.","八款或十六款兩兩對決，聊天室打 1 或 2 投票。":"Eight or sixteen games face off. Chat types 1 or 2 to vote.","玩法":"Mode","誰的遊戲":"Whose games","範圍":"Range","兩人都有":"Both own","積灰（還沒玩）":"Backlog (unplayed)","玩過但不到 1 小時":"Under 1 hour","還沒玩＋不到 1 小時":"Unplayed + under 1 hour","全部遊戲":"All games","候選清單":"Shortlist","跳過 30 天內抽過的":"Skip games drawn in the last 30 days","跳過近兩週玩過的":"Skip games played in the last two weeks","目前每款機率一樣。":"Every game has equal odds.","目前用加權抽。":"Weighted draw is on.","到糞作輪盤改抽選方式和候選清單":"Change odds and shortlist on the roulette page","畫面上的字":"On-screen text","活動階段":"Stage","評分":"Rating","不顯示":"Hidden","字幕":"Caption","顯示時數和類型":"Show hours and tags","遙控直播畫面":"Remote control","給伍輪成員用。手機或第二台電腦控制，OBS 只負責顯示。":"For Fifth Wheel members. Control from a phone or second computer while OBS only displays.","直播小工具的密碼":"Stream tools password","連線":"Connect","複製 OBS 網址":"Copy OBS link","已連線":"Connected","這台的動作會同步到 OBS。第二台裝置打開這一頁、輸入密碼就能接手。":"What you do here shows in OBS. Open this page on another device and enter the password to take over.","清空直播畫面":"Clear the stage","停止遙控":"Stop remote","開抽":"Draw","再抽一次":"Draw again","換一款":"Another game","直接揭曉":"Reveal now","揭曉年份":"Reveal year","揭曉類型":"Reveal tags","揭曉遊玩時數":"Reveal hours","揭曉封面":"Reveal cover","揭曉名稱":"Reveal name","剪影":"Silhouette","年份":"Year","類型":"Tags","遊玩時數":"Hours","沒有標籤":"No tags","這是哪一款？":"Which game is it?","還沒開抽":"Nothing drawn yet","遊戲":"Game","操作的人":"Who plays","挑戰":"Challenge","還沒抽":"Not drawn","沒有挑戰":"No challenge","鎖定遊戲":"Lock game","鎖定操作的人":"Lock player","鎖定挑戰":"Lock challenge","鎖定，重抽時不換":"Locks, kept on redraw","可以操作的人":"Who can play","挑戰（和遊戲合不來的先取消勾選）":"Challenges (untick any that do not suit the game)","自己加挑戰，一行一個":"Your own challenges, one per line","至少勾一個可以操作的人。":"Tick at least one player.","另一個人只能打字提示":"The other may only type hints","另一個人不能說話，只能比手勢":"The other may only gesture","不能看教學和攻略":"No tutorials or guides","每死一次就換人操作":"Swap on every death","每十分鐘換人操作":"Swap every ten minutes","遇到選項都由另一個人決定":"The other makes every choice","全程用旁白的語氣說話":"Narrate everything like a documentary","不能按暫停":"No pausing","操作的人要反著聽指示":"Do the opposite of every instruction","三十分鐘內能玩多遠算多遠":"Get as far as you can in thirty minutes","對":"vs","現在結算":"Count now","開始投票":"Open voting","重新投票":"Vote again","選 1 晉級":"1 advances","選 2 晉級":"2 advances","重排對戰表":"New bracket","確定重排？":"Really start over?","排對戰表":"Make bracket","還沒排對戰表":"No bracket yet","等主持人開始投票":"Waiting for the host to open voting","時間到，計票中":"Time is up, counting","聊天室選出來的是":"Chat has chosen","對戰表":"Bracket","聊天室斷線，正在重連":"Chat dropped, reconnecting","正在連聊天室":"Connecting to chat","聊天室連上了":"Chat connected","幾強":"Bracket size","八強，共 7 場":"8 games, 7 matches","十六強，共 15 場":"16 games, 15 matches","每場投票":"Voting time","30 秒":"30 seconds","60 秒":"60 seconds","90 秒":"90 seconds","3 分鐘":"3 minutes","聊天室":"Chat","平手時":"On a tie","加賽一次，再平手由主持人決定":"One rematch, then the host decides","主持人決定":"Host decides","抽籤決定":"Coin toss","改了會用在下一次排的對戰表。聊天室打 1 或 2，一人一票，打另一個數字就是改票。":"Changes apply to the next bracket. Type 1 or 2 in chat, one vote each. Type the other number to change it.","平手，加賽一次。":"Tie. One rematch.","平手，請主持人選一款。":"Tie. Host, please pick one.","接回上次沒打完的對戰表。":"Picked up your unfinished bracket.","這個範圍沒有遊戲可以抽，換個範圍試試。":"No games in this range. Try another.","另一台裝置剛剛改過，已經換成最新的，請再按一次。":"Another device just made a change. This page is now up to date, so press again.","密碼不對，遙控關掉了。":"Wrong password. Remote is off.","密碼不對。":"Wrong password.","直播畫面沒有收到，等一下會再送。":"The stage did not get that. Trying again soon.","連不到直播畫面，等一下會再送。":"Cannot reach the stage. Trying again soon.","連不到直播畫面，等一下再試。":"Cannot reach the stage. Try again later.","先輸入直播小工具的密碼。":"Enter the stream tools password first.","直播畫面的服務暫時不能用，等一下再試。":"The stage service is unavailable. Try again later.","連上了，已經接回目前的場次。":"Connected and caught up.","連上了，之後的動作會同步到直播畫面。":"Connected. What you do now shows on the stage.","已複製。OBS 瀏覽器來源的寬填 1280、高填 720。":"Copied. Set the OBS browser source to 1280 by 720.","停止遙控了，直播畫面會停在最後的樣子。":"Remote stopped. The stage keeps its last picture.","直播畫面清空了。":"Stage cleared.","每款機率一樣":"Equal odds","加權":"Weighted","抽選方式":"Odds","同時符合幾個條件，倍率就全部相乘；都不符合是 1 倍。":"Matching several conditions multiplies them all. Matching none is 1x.","從未玩過":"Never played","超過一年沒玩":"Not played for a year","粉絲推薦":"Fan picks","成員指定":"Member picks","最近玩過":"Played recently","「成員指定」是下面積灰榜按星星的候選清單；「粉絲推薦」是許願池裡還沒玩的遊戲；「超過一年沒玩」只看得到珞珞的紀錄。":"Member picks are games starred in the backlog below. Fan picks are unplayed wishes. \"Not played for a year\" only knows LuoLuo's records.","看每款的機率":"See the odds","符合的條件":"Matches","權重":"Weight","機率":"Odds","倍率改回預設":"Reset multipliers","打開音效再複製，OBS 裡的輪盤也會有聲音。想玩盲抽、雙人命運或聊天室淘汰賽，到":"Turn sound on before copying and the OBS wheel will have sound too. For blind draw, duo fate or the chat bracket, go to","；其他小工具在":". Other tools are in"},[
    [/^符合的有 (\d+) 款$/,(m,a)=>`${a} games match`],[/^(\d+) 強賽$/,(m,a)=>`Round of ${a}`],[/^(決賽|準決賽|(\d+) 強賽)　第 (\d+) 場(　加賽)?$/,(m,r,a,n,x)=>`${a?'Round of '+a:r==='決賽'?'Final':'Semi-final'}, match ${n}${x?' (rematch)':''}`],[/^決賽$/,()=>'Final'],[/^準決賽$/,()=>'Semi-final'],
    [/^打 ([12])　(\d+) 票(?:（(\d+)%）)?$/,(m,a,n,p)=>`Type ${a}: ${n}${p?` (${p}%)`:''}`],[/^聊天室打 1 或 2，還有 (\d+) 秒$/,(m,a)=>`Type 1 or 2 in chat, ${a}s left`],[/^評分 (\d) 顆星，滿分 5 顆$/,(m,a)=>`Rated ${a} out of 5 stars`],[/^([1-5]) 顆星$/,(m,a)=>`${a} star${a==='1'?'':'s'}`],
    [/^(.+) 晉級(（平手，抽籤決定）)?$/,(m,a,t)=>`${a} advances${t?' (tie, coin toss)':''}`],[/^要 (\d+) 款才排得出對戰表，這個範圍只有 (\d+) 款。$/,(m,a,b)=>`A bracket needs ${a} games and this range has ${b}.`],[/^(從未玩過|超過一年沒玩|粉絲推薦|成員指定|最近玩過)的倍率$/,(m,a)=>`${FW.i18n.dict[a]||a} multiplier`],[/^刪掉這筆：(.+)$/,(m,a)=>`Delete: ${a}`],
    [/^(?:珞珞|諾琳) (?:還沒玩|不到 1 小時|[\d,]+ 小時(?: \d+ 分)?)(?:、諾琳 .+)?$/,m=>m.replace(/珞珞/g,'LuoLuo').replace(/諾琳/g,'Noreen').replace(/還沒玩/g,'unplayed').replace(/不到 1 小時/g,'under 1h').replace(/ 小時/g,'h').replace(/ 分/g,'m').replace(/、/g,', ')]]);
}
