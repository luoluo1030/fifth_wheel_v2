{
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TZ='Asia/Taipei';
const DN=['日','一','二','三','四','五','六'];

{const tp=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());const wd=x=>new Date(x+'T00:00:00Z').getUTCDay();const add=(x,n)=>{const d=new Date(x+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};const mon=add(tp,-((wd(tp)+6)%7)),sun=add(mon,6);if(SCHST.until&&tp>SCHST.until)SCHST.st='';const SCHB=SCH.slice();const W=(Array.isArray(SCH30)?SCH30:[]).filter(r=>r&&r.date>=mon&&r.date<=sun);if(W.length){const rows=[];[1,2,3,4,5,6,0].forEach(d=>{const L=W.filter(r=>wd(r.date)===d);if(L.length)L.forEach(r=>{const o={...r,d};delete o.date;rows.push(o)});else rows.push(...SCH.filter(r=>+r.d===d))});SCH.splice(0,SCH.length,...rows)}window.FWS=()=>({SCH,SCHB,SCH30,SCHST,MEMS,mon,tp})}
if(!SCHST.st&&!SCH.some(r=>r.who))SCHST.st='unpub';
if(['unpub','off'].includes(SCHST.st))SCH.splice(0,SCH.length,...[1,2,3,4,5,6,0].map(d=>({d,who:'',t:'',g:SCHST.st==='off'?'這週休假':'週表還沒公布'})));
const mem=k=>k==='w'?{k:'w',name:'伍輪全員',color:'#9fe3b0',s:'伍'}:(MEMS.find(m=>m.k===k)||{k,name:'',color:'#dddddd',s:'?'});
const okC=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#dddddd';
const whoTag=k=>{const m=mem(k);return `<span class="who" style="background:${okC(m.color)};color:#1b1410">${esc(m.s)}</span>`};
const whoName=k=>{const m=mem(k);return (m.name||'').split('・')[0]||'伍輪'};
document.getElementById('legend').innerHTML=MEMS.map(m=>`<p>${whoTag(m.k)}${esc(m.name)}</p>`).join('');
document.getElementById('pjs').innerHTML=PJ.map(p=>`<article class="card"><h3>${esc(p.name)}</h3>${p.role?`<p class="role">${esc(p.role)}</p>`:''}${p.desc?`<p style="white-space:pre-line">${esc(p.desc)}</p>`:''}${p.items&&p.items.length?`<ul>${p.items.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${Array.isArray(p.p)&&p.p.length?`<p class="pp" style="margin:0 0 8px">👥 參與：${p.p.map(esc).join('、')}</p>`:''}${/^https:\/\//.test(p.link||'')?`<p><a class="btn" href="${esc(p.link)}" target="_blank" rel="noopener">查看更多</a></p>`:''}</article>`).join('')||'<p class="small">目前沒有進行中的專案。</p>';
const tp=()=>{const p=new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false,weekday:'short'}).formatToParts(new Date());const o={};p.forEach(x=>o[x.type]=x.value);return o};
const now=tp();const y=+now.year,m=+now.month,dd=+now.day;const wd=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(now.weekday);
const base=new Date(Date.UTC(y,m-1,dd));const mon=new Date(base);mon.setUTCDate(dd-((wd+6)%7));
const dateOf=d=>{const x=new Date(mon);x.setUTCDate(mon.getUTCDate()+((d+6)%7));return x};
const ymd=x=>`${x.getUTCFullYear()}${String(x.getUTCMonth()+1).padStart(2,'0')}${String(x.getUTCDate()).padStart(2,'0')}`;
const CHN={l:'luoluo1030',n:'noreen_cani'};
const calUrl=(r,x)=>{const [h,mi]=r.t.split(':').map(Number),n=+r.dur||180,tv='https://www.twitch.tv/',W='https://luoluo1030.github.io/fifth_wheel_v2/#schedule',u=CHN[r.who]?tv+CHN[r.who]:'',f=m=>new Date(+x+m*6e4).toISOString().replace(/[-:]/g,'').slice(0,15),s=h*60+(mi||0);
  const d=[r.s,others(r).length?'參與：'+others(r).join('、'):'',r.dur?'':'下播時間是預估的（以 3 小時計算）',u?'看直播：'+u:'直播頻道待確認，以週表為準',r.who==='w'?'珞珞：'+tv+CHN.l+'\n諾琳：'+tv+CHN.n:'','週表：'+W].filter(Boolean).join('\n');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('【'+whoName(r.who)+'】'+(r.g||'開台'))+'&dates='+f(s)+'/'+f(s+n)+'&ctz='+TZ+'&details='+encodeURIComponent(d)+'&location='+encodeURIComponent(u||'直播頻道待確認')};
const others=r=>{const host=r.who==='w'?MEMS.map(m=>whoName(m.k)):[whoName(r.who)];return (r.p||[]).filter(n=>!host.includes(n))};
const stT=r=>r.st==='tbd'?'未定':/^\d{1,2}:\d\d$/.test(r.t||'')?`<time data-tz="${dateOf(r.d).toISOString().slice(0,10)}T${r.t.padStart(5,'0')}">${r.t}</time>`:esc(r.t||'');const stB=r=>r.st==='cancel'?'<span class="sst cx">取消</span>':r.st==='tbd'?'<span class="sst">時間未定</span>':'';
const rowHTML=(r,same)=>{const x=dateOf(r.d);const on=!!r.who;const today=r.d===wd;return `<li class="${on?'':'off'} ${today?'today':''}${same?' cont':''}${on&&r.st==='cancel'?' cxl':''}"${on?` data-sd="${x.toISOString().slice(0,10)}|${r.who}|${r.st==='tbd'?'':esc(r.t||'')}"`:''}>${same?'<div class="d"></div>':`<div class="d">週${DN[r.d]}<small>${x.getUTCMonth()+1}/${x.getUTCDate()}${today?' 今天':''}</small></div>`}<div class="t lat">${on?stT(r):SCHST.st==='unpub'?'未定':'停駛'}</div><div class="w"><b>${on?`${whoTag(r.who)}`:''}${on?stB(r):''}${esc(r.g)}</b>${r.s?`<span>${esc(r.s)}</span>`:''}${on&&wf&&r.who!==wf&&r.who!=='w'?`<span class="pp">${esc(whoName(wf)+'作客'+whoName(r.who)+'台')}</span>`:''}${on&&others(r).some(n=>!String(r.s||'').includes(n))?`<span class="pp">👥 ${others(r).map(esc).join('、')}</span>`:''}</div>${on&&!r.st?`<a class="cal" href="${calUrl(r,x)}">加到日曆</a>`:'<span></span>'}</li>`};
const inSlot=(r,k)=>!!r.who&&(r.who===k||r.who==='w'||(r.p||[]).includes(whoName(k)));
let wf='';
const WKX=['unpub','off'].includes(SCHST.st);
const wkNote=()=>`<b>${SCHST.st==='off'?'伍輪這週休假中':'這週的週表還沒公布'}</b><span>${SCHST.st==='off'?'休息一下，很快就回來。':'排好會馬上更新在這裡。先追隨 Twitch 或訂閱行事曆，開台就不會錯過。'}</span><span class="wkb"><a class="btn" href="https://www.twitch.tv/luoluo1030" target="_blank" rel="noopener">追隨珞珞</a><a class="btn" href="https://www.twitch.tv/noreen_cani" target="_blank" rel="noopener">追隨諾琳</a><a class="btn" href="https://calendar.google.com/calendar/r?cid=webcal://luoluo1030.github.io/fifth_wheel_v2/schedule.ics" target="_blank" rel="noopener">📅 訂閱行事曆</a></span>`;
const renderWeek=()=>{if(WKX){document.getElementById('wtabs').hidden=true;document.getElementById('week').innerHTML=`<li class="wkx">${wkNote()}</li>`;return}const order=[];SCH.forEach(r=>{if(!order.includes(r.d))order.push(r.d)});
  document.getElementById('week').innerHTML=order.map(d=>{const all=SCH.filter(r=>r.d===d);
    let rs=wf?all.filter(r=>inSlot(r,wf)):all;
    if(!rs.length){const rest=all.find(r=>!r.who);rs=[{d,who:'',t:'',g:rest?rest.g:whoName(wf)+'這天沒有開台'}]}
    return rs.map((r,i)=>rowHTML(r,i>0)).join('')}).join('');
  document.querySelectorAll('#wtabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===wf))};
{const wt=document.getElementById('wtabs');
  wt.innerHTML=`<button class="chip" type="button" data-k="" aria-pressed="true">伍輪</button>`+MEMS.map(m=>`<button class="chip" type="button" data-k="${esc(m.k)}" aria-pressed="false">${esc(whoName(m.k))}</button>`).join('');
  wt.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;wf=b.dataset.k;renderWeek()})}
renderWeek();
{const days=[];SCH.forEach(r=>{let g=days.find(x=>x.d===r.d);if(!g){g={d:r.d,rs:[]};days.push(g)}g.rs.push(r)});document.getElementById('mw').innerHTML=WKX?`<div class="wkx">${wkNote()}</div>`:days.map(g=>{const x=dateOf(g.d);const on=g.rs.some(r=>r.who);const rs=on?g.rs.filter(r=>r.who):g.rs;return `<div class="${on?'':'off'} ${g.d===wd?'today':''}"><span class="d">週${DN[g.d]}<span class="small"> ${x.getUTCMonth()+1}/${x.getUTCDate()}</span></span><span class="sls">${rs.map(r=>`<span class="sl${r.who&&r.st==='cancel'?' cxl':''}"><span class="t lat">${r.who?stT(r):SCHST.st==='unpub'?'未定':'休'}</span><b>${r.who?whoTag(r.who):''}${r.who?stB(r):''}${esc(r.g)}</b></span>`).join('')}</span></div>`}).join('')}
const mins=(+now.hour)*60+(+now.minute);
const tmin=t=>{const a=String(t||'20:00').split(':');return (+a[0])*60+(+a[1]||0)};
let nx=null;for(let k=0;k<8&&!nx;k++){const d=(wd+k)%7;const rs=SCH.filter(s=>s.d===d&&s.who&&s.st!=='cancel').sort((a,b)=>tmin(a.t)-tmin(b.t));const r=k===0?rs.find(s=>mins<tmin(s.t)+(+s.dur||180)):rs[0];if(r)nx={r,k}}
const nextFor=f=>{for(let k=0;k<8;k++){const d=(wd+k)%7;const rs=SCH.filter(s=>s.d===d&&s.who&&s.st!=='cancel'&&f(s)).sort((a,b)=>tmin(a.t)-tmin(b.t));const r=k===0?rs.find(s=>mins<tmin(s.t)+(+s.dur||180)):rs[0];if(r)return {r,k}}return null};
const showNext=(n,a,b)=>{const A=document.getElementById(a),B=document.getElementById(b);if(!A)return;if(!n){A.textContent=SCHST.st==='unpub'?'這週的週表還沒公布':SCHST.st==='off'?'這週休假中':'這週還沒排開台';B.textContent=SCHST.st==='unpub'?'排好會馬上更新，敬請期待！':'';return}
  const tb=n.r.st==='tbd';A.textContent=(n.k===0?(tb?'今天 ':'今晚 '):n.k===1?'明天 ':'週'+DN[n.r.d]+' ')+(tb?'開台（時間未定）':n.r.t+' 開台');B.textContent=(whoName(n.r.who)+'：')+n.r.g+'（依週表推算）';let c=B.parentElement.querySelector('.nxcd');if(tb){c&&c.remove();return}if(!c){c=document.createElement('small');c.className='nxcd';B.after(c)}c.dataset.at=Date.now()+((n.k*1440+tmin(n.r.t))-mins)*60000;c.dataset.ch=CHN[n.r.who]||'';c.dataset.dur=n.r.dur||'';nxcd()};const nxcd=()=>document.querySelectorAll('.nxcd').forEach(c=>{const m=Math.ceil((+c.dataset.at-Date.now())/60000);const tw=window.__tw,st=tw&&tw.st||{},on=c.dataset.ch?st[c.dataset.ch]:st[CHN.l]||st[CHN.n];if(on){c.textContent='';return}c.textContent=(m<=-(+c.dataset.dur||180)?'⏱ 這場的時間已經過了，之後的開台請看週表':m<=0?(!tw?'⏱ 時間到了，正在確認有沒有開台':tw.ok?'⏱ 時間到了，等待開台中':'⏱ 時間到了，暫時無法確認開台狀態'):'⏱ 還有 '+(m>=1440?Math.floor(m/1440)+' 天 ':'')+(m>=60?Math.floor(m%1440/60)+' 小時 ':'')+(m<1440?m%60+' 分':'')).trim()});setInterval(nxcd,30000);document.addEventListener('twitch',nxcd);
{const TW={l:'luoluo1030',n:'noreen_cani'};for(const [k,a,b] of [['l','nx','nxs'],['n','nx2','nxs2']]){const n=nextFor(s=>inSlot(s,k));showNext(n,a,b);const h=n&&n.r.who;if(!h||h===k||!TW[h])continue;
  const B=document.getElementById(b),c=B.closest('.slide').querySelector('.ctas .btn.p'),own=[c.href,c.textContent];B.textContent=whoName(k)+'作客'+whoName(h)+'台：'+n.r.g+'（依週表推算）';
  const to=me=>{[c.href,c.textContent]=me?own:['https://www.twitch.tv/'+TW[h],'到'+whoName(h)+'台看直播']};to(0);document.addEventListener('twitch',e=>to(e.detail.st[TW[k]]))}}
{const hero=document.getElementById('home');const sl=[...hero.querySelectorAll('.slide')];const bs=[...hero.querySelectorAll('.hdots [data-s]')];const pb=document.getElementById('hplay');
  let cur=0,timer=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,hold=false;
  const go=i=>{cur=(i+sl.length)%sl.length;sl.forEach((x,j)=>{x.classList.toggle('on',j===cur);x.setAttribute('aria-hidden',j!==cur);x.inert=j!==cur});bs.forEach((b,j)=>b.setAttribute('aria-pressed',j===cur));hero.dataset.cur=cur};
  const arm=()=>{clearInterval(timer);if(!paused)timer=setInterval(()=>{if(!hold&&!document.hidden&&hero.dataset.live!=='1')go(cur+1)},7000)};
  const setP=v=>{paused=v;pb.textContent=v?'▶':'❚❚';pb.setAttribute('aria-label',v?'繼續輪播':'暫停輪播');arm()};
  bs.forEach((b,j)=>b.addEventListener('click',()=>{go(j);arm()}));pb.addEventListener('click',()=>setP(!paused));
  hero.addEventListener('mouseenter',()=>hold=true);hero.addEventListener('mouseleave',()=>hold=false);
  hero.addEventListener('focusin',()=>hold=true);hero.addEventListener('focusout',()=>hold=false);
  go(0);setP(paused);hero.goTo=i=>{go(i);arm()}}
{/* Twitch 開台偵測：只在能連外的網址（GitHub Pages）運作，Claude 頁面會安靜略過 */
  const hero=document.getElementById('home');const LV=[{c:'luoluo1030',s:0,nx:'nx',nxs:'nxs'},{c:'noreen_cani',s:1,nx:'nx2',nxs:'nxs2'},{c:'plumulq'},{c:'kitoseshiria'}];const ST={};const on={};let first=true;
  const set=(L,up)=>{ST[L.c]=up||'';if(L.s==null)return;const sl=document.getElementById('sl'+L.s);const sc=sl&&sl.querySelector('.scene');if(!sc)return;const dot=hero.querySelector(`.hdots [data-s="${L.s}"]`);const A=document.getElementById(L.nx),B=document.getElementById(L.nxs);
    if(up){if(!on[L.c]){A.dataset.o=A.textContent;B.dataset.o=B.textContent;sc.classList.add('is-live');sc.setAttribute('aria-label',L.c+' 的 Twitch 直播');
        const f=document.createElement('iframe');f.src=`https://player.twitch.tv/?channel=${L.c}&parent=${location.hostname}&muted=true&autoplay=true`;f.allowFullscreen=true;f.title='Twitch 直播';
        const b=document.createElement('span');b.className='lvb';sc.append(b,f);dot&&dot.classList.add('live');}
      sc.querySelector('.lvb').textContent='🔴 LIVE・已開台 '+up;A.textContent='🔴 現在正在直播！';B.textContent='已開台 '+up+'，直接在這裡看，或到 Twitch 一起聊天';on[L.c]=1}
    else if(on[L.c]){sc.classList.remove('is-live');sc.querySelectorAll('iframe,.lvb').forEach(x=>x.remove());dot&&dot.classList.remove('live');if(A.dataset.o!=null){A.textContent=A.dataset.o;B.textContent=B.dataset.o}delete on[L.c]}};
  const zh=t=>t.replace(/(\d+) hours?/,'$1 小時').replace(/(\d+) minutes?/,'$1 分').replace(/,?\s*\d+ seconds?/,'').replace(/,\s*/g,' ').trim()||'剛開台';
  const check=async()=>{let ok=false;const was=Object.keys(on).length;
    for(const L of LV){try{const r=await fetch('https://decapi.me/twitch/uptime/'+L.c,{cache:'no-store'});const t=r.ok?(await r.text()).trim():'',live=/^\d+ (year|month|week|day|hour|minute|second)/i.test(t);if(!live&&!/offline/i.test(t))throw 0;ok=true;L.miss=0;
      const up=live;const was1=!!on[L.c];set(L,up?zh(t):'');if(up&&!was1&&L.s!=null&&hero.goTo)hero.goTo(L.s)}catch(e){L.miss=(L.miss||0)+1;if(L.miss>=3)set(L,'')}}
    const n=Object.keys(on).length;hero.dataset.live=n===1?'1':'';first=false;window.__tw={st:{...ST},ok};document.dispatchEvent(new CustomEvent('twitch',{detail:window.__tw}));return ok};
  check();setInterval(()=>{if(!document.hidden)check()},60000)}
{/* 直播中心 */
  const CH=[{c:'luoluo1030',n:'珞珞',t:'伍輪・猩猩',img:'珞珞的 Twitch 頭像'},{c:'noreen_cani',n:'諾琳',t:'伍輪・大狼',img:'諾琳的 Twitch 頭像'},{c:'plumulq',n:'普露梅莉亞',t:'實況夥伴・大梅',img:'普露梅莉亞的 Twitch 頭像'},{c:'kitoseshiria',n:'塞西莉亞',t:'實況夥伴・CC',img:'塞西莉亞的 Twitch 頭像'}];
  const box=document.getElementById('lvg'),note=document.getElementById('lvn'),nav=document.getElementById('navlive');const chat={},play={};let st={},ok=null;
  const pic=a=>{const i=[...document.querySelectorAll('img.pfp')].find(x=>x.alt===a);return i?i.src:''};
  const H=location.hostname;
  const vis=()=>location.hash==='#live';
  const lvpf=c=>`<iframe src="https://player.twitch.tv/?channel=${c.c}&parent=${H}&muted=true&autoplay=true" allow="autoplay; fullscreen" allowfullscreen title="${esc(c.n)} 的 Twitch 直播"></iframe>`;
  const card=c=>{const up=st[c.c];const live=!!up&&vis();const src=pic(c.img);
    return `<article class="card lc${live?' on':''}${live&&chat[c.c]?' wc':''}" data-c="${c.c}"><div class="lch">${src?`<img src="${src}" alt="">`:''}<div><b>${esc(c.n)}</b><small>${esc(c.t)}</small></div><span class="st">${ok===null?'檢查中…':live?'🔴 直播中・'+esc(up):'離線'}</span></div>
      ${live?`<div class="lvw${chat[c.c]?' chat':''}"><div class="lvp">${play[c.c]?lvpf(c):`<button class="fwpl" type="button" data-lvplay="${c.c}">${src?`<img src="${src}" alt="">`:''}<span class="fwpb"><b>▶ 在這裡看直播</b><small>${esc(c.n)}・點了才會連到 Twitch</small></span></button>`}</div>${chat[c.c]?`<div class="cht"><iframe src="https://www.twitch.tv/embed/${c.c}/chat?parent=${H}${document.documentElement.dataset.theme==='dark'||matchMedia('(prefers-color-scheme: dark)').matches?'&darkpopout':''}" title="${esc(c.n)} 的聊天室"></iframe></div>`:''}</div>`
        :`<div class="lvo">${ok===false?'這個網址看不到即時狀態，請到 Twitch 看看有沒有開台':'還沒發車，下次見！'}</div>`}
      <div class="lca"><a class="btn p" href="https://www.twitch.tv/${c.c}">到 Twitch @${c.c}</a><a class="btn" href="#multi" data-mvadd="${c.c}">＋ 多視角</a>${live?`<button class="btn" type="button" data-chat="${c.c}">${chat[c.c]?'收起聊天室':'打開聊天室'}</button>`:''}</div></article>`};
  const draw=()=>{const list=[...CH].sort((a,b)=>(!!st[b.c])-(!!st[a.c]));
    const keep={};box.querySelectorAll('.lc.on').forEach(x=>keep[x.dataset.c]=x);
    /* 已在播的卡片不重建，避免影片重新載入 */
    const sig=vis()+'|'+list.map(c=>c.c+':'+(st[c.c]?1:0)+(chat[c.c]?'c':'')).join(',');
    if(box.dataset.sig===sig){box.querySelectorAll('.lc').forEach(x=>{const up=st[x.dataset.c];x.querySelector('.st').textContent=ok===null?'檢查中…':up?'🔴 直播中・'+up:'離線'});}
    else{box.innerHTML=list.map(card).join('');box.dataset.sig=sig}
    const n=CH.filter(c=>st[c.c]).length;nav.classList.toggle('live',n>0);box.classList.toggle('one',n===1);
    if(ok===false){note.hidden=false;note.innerHTML='這個版本的網站不能連到 Twitch，看不到即時直播。請到 <a href="https://luoluo1030.github.io/fifth_wheel_v2/#live">伍輪官網的實況中心</a> 觀看。'}
    else{note.hidden=n===0;note.textContent=n?`現在有 ${n} 位正在直播！`:''}};
  box.addEventListener('click',e=>{const v=e.target.closest('[data-lvplay]');if(v){const c=CH.find(x=>x.c===v.dataset.lvplay),p=v.parentElement;play[c.c]=1;p.innerHTML=lvpf(c);const f=p.firstElementChild;f.tabIndex=0;f.focus();return}
    const b=e.target.closest('[data-chat]');if(!b)return;chat[b.dataset.chat]=!chat[b.dataset.chat];box.dataset.sig='';draw()});
  const take=d=>{st=d.st||{};ok=d.ok;draw()};
  document.addEventListener('twitch',e=>take(e.detail));addEventListener('hashchange',draw);
  if(window.__tw)take(window.__tw);else draw();
  setTimeout(()=>{if(ok===null){ok=false;draw()}},12000)}


{/* 關於伍輪：直播狀態與下次開台 */
  const lv=st=>document.querySelectorAll('.pc[data-ch]').forEach(c=>{const on=!!(st&&st[c.dataset.ch]);c.querySelector('.pclive').hidden=!on});
  document.addEventListener('twitch',e=>lv(e.detail.st));if(window.__tw)lv(window.__tw.st);
  [['l','l'],['n','n']].forEach(([k,id])=>{const el=document.getElementById('pcnx-'+id);if(!el)return;try{const n=nextFor(s=>inSlot(s,k));
    el.textContent=n?((n.k===0?'今天 ':n.k===1?'明天 ':'週'+DN[n.r.d]+' ')+n.r.t+'・'+n.r.g):'這週還沒排';}catch(e){el.textContent='看週表'}})}

{/* 多視角 */
  const PRE=[['luoluo1030','珞珞'],['noreen_cani','諾琳'],['plumulq','普露梅莉亞'],['kitoseshiria','塞西莉亞']];const NM=Object.fromEntries(PRE);
  const LAY=[['grid','▦ 平均格狀'],['focus','◧ 主畫面＋側欄'],['top','⬒ 主畫面在上'],['cols','▥ 左右並排'],['rows','▤ 上下排列'],['pip','◲ 75/25 畫中畫']];
  const ok=c=>/^[a-z0-9_]{3,25}$/.test(c);const H=location.hostname;
  const CAN=!/claude/i.test(H);
  let S={chs:['luoluo1030','noreen_cani'],extra:[],lay:'grid',main:'luoluo1030',aud:['luoluo1030'],vol:{},chat:''};
  try{const v=JSON.parse(localStorage.getItem('fw-mv')||'null');if(v&&Array.isArray(v.chs))S={...S,...v}}catch(e){}
  try{const q=new URLSearchParams(location.search);const m=(q.get('mv')||'').toLowerCase().split(',').filter(ok);
    if(m.length){S.chs=[...new Set(m)].slice(0,9);S.extra=[...new Set([...S.extra,...S.chs.filter(c=>!NM[c])])];S.lay=LAY.some(l=>l[0]===q.get('l'))?q.get('l'):S.lay;S.main=S.chs[0];S.aud=[S.chs[0]]}}catch(e){}
  S.chs=S.chs.filter(ok);if(!S.chs.includes(S.main))S.main=S.chs[0]||'';if(!Array.isArray(S.aud))S.aud=S.audio?[S.audio]:[];delete S.audio;if(!S.vol||typeof S.vol!=='object')S.vol={};S.aud=S.aud.filter(c=>S.chs.includes(c));
  const save=()=>{try{localStorage.setItem('fw-mv',JSON.stringify(S))}catch(e){}};
  const stage=document.getElementById('stage'),wrap=document.getElementById('mvwrap'),pick=document.getElementById('mvpick'),lay=document.getElementById('mvlay'),sel=document.getElementById('mvchat'),cbox=document.getElementById('mvcbox'),note=document.getElementById('mvn');
  const T=new Map();let api=null,apiP=null,st={};
  const name=c=>NM[c]||c;
  const loadApi=()=>apiP||(apiP=new Promise(res=>{if(window.Twitch&&Twitch.Player)return res(Twitch);const sc=document.createElement('script');sc.src='https://player.twitch.tv/js/embed/v1.js';sc.onload=()=>res(window.Twitch&&Twitch.Player?Twitch:null);sc.onerror=()=>res(null);document.head.append(sc);setTimeout(()=>res(window.Twitch&&Twitch.Player?Twitch:null),6000)}));
  const vis=()=>location.hash==='#multi';
  const drawPick=()=>{const all=[...PRE.map(x=>x[0]),...S.extra.filter(c=>!NM[c])];
    pick.innerHTML=all.map(c=>`<button class="chip mvc" type="button" data-t="${c}" aria-pressed="${S.chs.includes(c)}"><i class="${st[c]?'on':''}"></i>${esc(name(c))}${NM[c]?'':`<u data-forget="${c}" title="從清單移除" aria-label="從清單移除 ${c}">✕</u>`}</button>`).join('');
    lay.innerHTML=LAY.map(([k,l])=>`<button class="chip" type="button" data-l="${k}" aria-pressed="${S.lay===k}">${l}</button>`).join('');
    sel.innerHTML='<option value="">不顯示</option>'+S.chs.map(c=>`<option value="${c}"${S.chat===c?' selected':''}>${esc(name(c))}</option>`).join('')};
  const src=(c,m)=>`https://player.twitch.tv/?channel=${c}&parent=${H}&muted=${m}&autoplay=true`;
  const hear=c=>S.aud.includes(c);const vol=c=>Math.max(0,Math.min(100,S.vol[c]??60));
  const mkTile=c=>{const d=document.createElement('div');d.className='tile';d.dataset.c=c;
    d.innerHTML=`<div class="th" draggable="true"><i></i><b></b><button type="button" class="mvmv" data-a="l" aria-label="往前移">◀</button><button type="button" class="mvmv" data-a="r" aria-label="往後移">▶</button><button type="button" data-a="m" aria-label="設為主畫面">⭐</button><button type="button" data-a="s" aria-label="開關這台的聲音">🔇</button><input type="range" class="mvvol" min="0" max="100" step="5" aria-label="這台的音量" hidden><button type="button" data-a="x" aria-label="關掉這台">✕</button></div><div class="tv"><div id="tv-${c}" style="position:absolute;inset:0"></div></div>`;
    d.querySelector('b').textContent=name(c);stage.append(d);const t={el:d,p:null};T.set(c,t);
    loadApi().then(TW=>{if(!T.has(c)||T.get(c)!==t)return;const box=d.querySelector('#tv-'+c);
      if(TW){try{t.p=new TW.Player('tv-'+c,{channel:c,parent:[H],width:'100%',height:'100%',muted:!hear(c),autoplay:true});t.api=1;try{t.p.addEventListener(TW.Player.READY,()=>audio())}catch(e){}return}catch(e){}}
      box.innerHTML=`<iframe src="${src(c,!hear(c))}" allowfullscreen title="${esc(name(c))} 的直播"></iframe>`;t.m=!hear(c)});
    return t};
  const audio=()=>{T.forEach((t,c)=>{const m=!hear(c);t.el.classList.toggle('snd',!m);const b=t.el.querySelector('[data-a=s]');b.textContent=m?'🔇':'🔊';b.setAttribute('aria-pressed',!m);
    const r=t.el.querySelector('.mvvol');r.hidden=m||!t.api;r.value=vol(c);
    if(t.api&&t.p){try{t.p.setMuted(m);if(!m)t.p.setVolume(vol(c)/100)}catch(e){}}
    else if(t.m!==undefined&&t.m!==m){const f=t.el.querySelector('iframe');if(f){f.src=src(c,m);t.m=m}}})};
  const layout=()=>{const n=S.chs.length;const mob=innerWidth<760;const L=mob?'rows':(n<2&&S.lay!=='grid'?'grid':S.lay);
    const ord=[...S.chs];if(['focus','top','pip'].includes(L)||mob){ord.splice(ord.indexOf(S.main),1);ord.unshift(S.main)}
    const cols=L==='grid'?(n<=1?1:n<=4?2:3):L==='focus'?2:L==='top'?Math.max(1,n-1):L==='cols'?n:1;
    stage.style.gridTemplateColumns=L==='focus'?'minmax(0,3fr) minmax(0,1fr)':`repeat(${cols},minmax(0,1fr))`;
    ord.forEach((c,i)=>{const t=T.get(c);if(!t)return;const e=t.el.style;e.order=i;e.gridColumn='';e.gridRow='';
      if(L==='focus'&&i===0){e.gridColumn='1';e.gridRow=`1 / span ${Math.max(1,n-1)}`}else if(L==='focus'){e.gridColumn='2'}
      if(L==='top'&&i===0){e.gridColumn='1 / -1'}
      if(L==='grid'&&n===3&&i===2){e.gridColumn='1 / -1'}
      t.el.classList.toggle('fw-pip',L==='pip'&&i>0);e.removeProperty('--k');if(L==='pip'){e.gridColumn='1';e.gridRow='1';if(i>0)e.setProperty('--k',i-1)}
      t.el.querySelector('[data-a=m]').setAttribute('aria-pressed',c===S.main)});
    wrap.classList.toggle('chat',!!S.chat);cbox.hidden=!S.chat;
    const want=S.chat&&vis()&&CAN?`https://www.twitch.tv/embed/${S.chat}/chat?parent=${H}${matchMedia('(prefers-color-scheme: dark)').matches?'&darkpopout':''}`:'';
    if(cbox.dataset.u!==want){cbox.dataset.u=want;cbox.innerHTML=want?`<iframe src="${want}" title="聊天室"></iframe>`:''}};
  const dots=()=>{T.forEach((t,c)=>t.el.querySelector('.th i').classList.toggle('on',!!st[c]));pick.querySelectorAll('[data-t] i').forEach(i=>i.classList.toggle('on',!!st[i.parentNode.dataset.t]))};
  const sync=()=>{save();drawPick();fwAudQ();
    if(!vis()||!CAN){T.forEach(t=>t.el.remove());T.clear();stage.innerHTML='';layout();return}
    T.forEach((t,c)=>{if(!S.chs.includes(c)){t.el.remove();T.delete(c)}});
    S.chs.forEach(c=>{if(!T.has(c))mkTile(c)});audio();layout();dots()};
  const add=c=>{c=String(c||'').trim().toLowerCase().replace(/^.*twitch\.tv\//,'').replace(/[/?#].*$/,'').replace(/^@/,'');if(!ok(c))return false;
    if(!NM[c]&&!S.extra.includes(c))S.extra.push(c);if(!S.chs.includes(c)){if(S.chs.length>=9)return false;S.chs.push(c)}if(!S.main)S.main=c;return true};
  const drop=c=>{S.chs=S.chs.filter(x=>x!==c);if(S.main===c)S.main=S.chs[0]||'';S.aud=S.aud.filter(x=>x!==c);if(S.chat===c)S.chat=''};
  function fwAudQ(){const two=['luoluo1030','noreen_cani'];const a=S.aud;document.querySelectorAll('#fwmvaud [data-aud]').forEach(b=>{const k=b.dataset.aud;
    b.setAttribute('aria-pressed',k==='both'?two.every(c=>a.includes(c)):a.length===1&&a[0]===k)})}
  document.getElementById('fwmvaud')?.addEventListener('click',e=>{const b=e.target.closest('[data-aud]');if(!b)return;const k=b.dataset.aud;const L=k==='both'?['luoluo1030','noreen_cani']:[k];
    L.forEach(c=>add(c));S.aud=L;sync()});
  pick.addEventListener('click',e=>{const f=e.target.closest('[data-forget]');if(f){e.stopPropagation();const c=f.dataset.forget;S.extra=S.extra.filter(x=>x!==c);drop(c);sync();return}
    const b=e.target.closest('[data-t]');if(!b)return;const c=b.dataset.t;if(S.chs.includes(c))drop(c);else add(c);sync()});
  document.getElementById('mvadd').addEventListener('submit',e=>{e.preventDefault();const i=document.getElementById('mvin');if(add(i.value)){i.value='';sync()}else{i.setCustomValidity(S.chs.length>=9?'最多 9 台':'請輸入 Twitch 帳號（英文、數字、底線）');i.reportValidity();setTimeout(()=>i.setCustomValidity(''),2500)}});
  lay.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;S.lay=b.dataset.l;save();drawPick();layout()});
  sel.addEventListener('change',()=>{S.chat=sel.value;save();layout()});
  stage.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const c=b.closest('.tile').dataset.c;const a=b.dataset.a;const i=S.chs.indexOf(c);
    if(a==='x'){drop(c);sync();return}
    if(a==='m'){S.main=c}
    if(a==='s'){S.aud=hear(c)?S.aud.filter(x=>x!==c):[...S.aud,c];audio()}
    if(a==='l'&&i>0){[S.chs[i-1],S.chs[i]]=[S.chs[i],S.chs[i-1]]}
    if(a==='r'&&i<S.chs.length-1){[S.chs[i+1],S.chs[i]]=[S.chs[i],S.chs[i+1]]}
    save();drawPick();layout()});
  stage.addEventListener('input',e=>{const r=e.target.closest('.mvvol');if(!r)return;const c=r.closest('.tile').dataset.c;S.vol[c]=+r.value;const t=T.get(c);if(t&&t.p&&t.api){try{t.p.setVolume(+r.value/100)}catch(x){}}save()});
  let dg=null;
  stage.addEventListener('dragstart',e=>{const t=e.target.closest('.tile');if(!t)return;dg=t.dataset.c;t.classList.add('drag');e.dataTransfer.effectAllowed='move';try{e.dataTransfer.setData('text/plain',dg)}catch(x){}});
  stage.addEventListener('dragend',()=>{stage.querySelectorAll('.tile').forEach(t=>t.classList.remove('drag','over'));dg=null});
  stage.addEventListener('dragover',e=>{const t=e.target.closest('.tile');if(!t||!dg)return;e.preventDefault();stage.querySelectorAll('.over').forEach(x=>x!==t&&x.classList.remove('over'));t.classList.add('over')});
  stage.addEventListener('drop',e=>{const t=e.target.closest('.tile');if(!t||!dg)return;e.preventDefault();const a=S.chs.indexOf(dg),b=S.chs.indexOf(t.dataset.c);
    if(a>-1&&b>-1&&a!==b){[S.chs[a],S.chs[b]]=[S.chs[b],S.chs[a]];if(S.main===dg||S.main===t.dataset.c){/* 主畫面跟著換位 */S.main=S.main===dg?t.dataset.c:dg}save();layout()}
    stage.querySelectorAll('.tile').forEach(x=>x.classList.remove('over','drag'))});
  document.getElementById('mvfs').addEventListener('click',()=>{try{if(document.fullscreenElement)document.exitFullscreen();else wrap.requestFullscreen().catch(()=>{})}catch(e){}});
  const sh=document.getElementById('mvshare');sh.addEventListener('click',async()=>{const u=`${location.origin}${location.pathname}?mv=${S.chs.join(',')}&l=${S.lay}#multi`;
    try{await navigator.clipboard.writeText(u);sh.textContent='✅ 已複製連結'}catch(e){sh.textContent='連結：'+u}setTimeout(()=>sh.textContent='🔗 複製這組視角的連結',4000)});
  document.addEventListener('click',e=>{const a=e.target.closest('[data-mvadd]');if(a){add(a.dataset.mvadd);save()}});
  document.addEventListener('twitch',e=>{st=e.detail.st||{};dots();if(e.detail.ok===false)showNote()});
  const showNote=()=>{if(!CAN||(window.__tw&&window.__tw.ok===false)){note.hidden=false;note.innerHTML='這個版本的網站不能播放 Twitch。請到 <a href="https://luoluo1030.github.io/fifth_wheel_v2/#multi">伍輪官網的多視角</a> 使用。'}};
  if(window.__tw)st=window.__tw.st||{};
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(layout,150)});
  addEventListener('hashchange',sync);showNote();sync()}

const clks=['clk','clk2'].map(i=>document.getElementById(i)).filter(Boolean);const tick=()=>{const t=new Intl.DateTimeFormat('zh-TW',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());clks.forEach(c=>c.textContent=t)};tick();setInterval(tick,15000);

[G,G2].forEach(a=>a.forEach(g=>{if(g&&Array.isArray(g.t))g.t=g.t.filter(t=>!['色情內容','裸露'].includes(t))}));window.FWR=RV;const RVM={};RV.forEach(r=>{if(r&&r.id)(RVM[r.id]=RVM[r.id]||[]).push(r)});
const RVN=['珞珞','諾琳'];const rvOf=g=>{const a=RVM[g.id]||[];return a.find(r=>r.who===RVN[WHO])||a.find(r=>/^伍輪/.test(r.who||''))||(WHO===2?a[0]:null)||null};
const GCODE="luoluo1030";
/* Cloudflare Web Analytics（不用 cookie）：THEME.cfa 有填才載入 */{const t=(THEME&&THEME.cfa)||'';if(/^[0-9a-f]{32}$/.test(t)&&!(window.FW&&FW.mock)){const s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';s.setAttribute('data-cf-beacon',JSON.stringify({token:t}));document.head.append(s)}}
/* Phase 0：?mock=true 時注入假資料；FW.data 提供套用 Fallback 後的新結構（SCHEMA_REFERENCE），舊畫面照舊讀原陣列 */
if(window.FW){if(FW.injectMock({RV,GP,SG,VN,WL,RQ})){for(const k in RVM)delete RVM[k];RV.forEach(r=>{if(r&&r.id)(RVM[r.id]=RVM[r.id]||[]).push(r)})}
  let fwData=null;Object.defineProperty(FW,'data',{configurable:true,get:()=>fwData??=FW.from({G,G2,RV,GP,SG,VN,WL,RQ,hasCover:id=>CV.has(id)})})}
(()=>{let T=THEME,pv=false;
  try{const q=new URLSearchParams(location.search).get('tp');if(q){const b=atob(q.replace(/-/g,'+').replace(/_/g,'/'));T=JSON.parse(new TextDecoder().decode(Uint8Array.from(b,c=>c.charCodeAt(0))));pv=true}}catch(e){console.warn('排版預覽參數無法讀取',e)}
  if(!T||typeof T!=='object')return;
  const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v),num=(v,a,b)=>typeof v==='number'&&isFinite(v)&&v>=a&&v<=b;
  const DK={bg:'#15110c',ink:'#f6eedd',soft:'#bfb29d',ban:'#3b2f0c',card:'#211a12',bark:'#c98d5a'};
  const c=T.c||{},f=T.f||{},sp=T.sp||{},vs=[];let css='';
  for(const k in DK)if(hex(c[k]))vs.push(`--${k}:light-dark(${c[k]},${DK[k]})`);
  if(hex(c.pur))vs.push(`--pur:${c.pur}`);
  if(vs.length)css+=`:root{${vs.join(';')}}`;
  const FN={serif:['"Noto Serif TC"','Noto+Serif+TC:wght@400;700;900'],kai:['"LXGW WenKai TC"','LXGW+WenKai+TC:wght@400;700'],round:['"Huninn"','Huninn']};
  if(FN[f.body]){const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family='+FN[f.body][1]+'&display=swap';document.head.appendChild(l);
    css+=`body,h1,h2,h3,h4,button,input,select,textarea{font-family:${FN[f.body][0]},"Noto Sans TC",system-ui,sans-serif}`}
  if(num(f.s,85,125)&&f.s!==100)css+=`body{font-size:${(16*f.s/100).toFixed(2)}px}`;
  if(num(f.h,80,135)&&f.h!==100){const k=f.h/100;css+=`h2{font-size:clamp(${(28*k).toFixed(1)}px,${(4*k).toFixed(2)}vw,${(40*k).toFixed(1)}px)}`}
  if(num(sp.band,50,160)&&sp.band!==100){const k=sp.band/100;css+=`.band{padding-block:clamp(${(36*k).toFixed(1)}px,${(5*k).toFixed(2)}vw,${(72*k).toFixed(1)}px)}`}
  if([1000,1240,1440].includes(sp.w)&&sp.w!==1240)css+=`.wrap{max-width:${sp.w}px}#multi .wrap{max-width:1800px}`;
  const B=['annsec','home','wkblk','fanblk','intro','links','bizgo'],BM=a=>a.map(x=>x==='biz'?'bizgo':x).filter(x=>B.includes(x)),hide=Array.isArray(T.hide)?BM(T.hide):[];
  if(hide.length)css+=hide.map(id=>'#'+id).join(',')+'{display:none!important}';
  if(css){const st=document.createElement('style');st.id='themecss';st.textContent=css;document.head.appendChild(st)}
  if(Array.isArray(T.o)){const ord=[...new Set(BM(T.o))];B.forEach(x=>{if(!ord.includes(x))ord.push(x)});
    const els=ord.map(id=>document.getElementById(id)).filter(Boolean),first=B.map(id=>document.getElementById(id)).find(Boolean);
    if(first&&els.length){const mk=document.createComment('theme-order');first.parentNode.insertBefore(mk,first);els.forEach(el=>mk.parentNode.insertBefore(el,mk));mk.remove()}}
  if(pv){const b=document.createElement('div');b.setAttribute('role','status');b.textContent='排版預覽中：這個樣子還沒上線，只有開這個連結的人看得到';b.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;background:#1b1410;color:#ffd23f;font-weight:700;padding:8px 16px;border-radius:99px;box-shadow:0 4px 14px rgba(0,0,0,.25);font-size:14px;max-width:92vw;text-align:center';document.body.appendChild(b)}
})();
const GPM={};GP.forEach(r=>{if(r&&r.id)(GPM[r.id]=GPM[r.id]||[]).push(r)});
const gpOf=g=>{const a=GPM[g.id]||[];return a.find(r=>r.who===RVN[WHO])||a.find(r=>/^伍輪/.test(r.who||''))||(WHO===2?a[0]:null)||null};
const GPI={'遊玩中':'🎮','暫停中':'⏸️','已破關':'🏁','全成就':'💯','棄坑':'🪦','想玩':'📌'};
const gpChip=g=>{const r=gpOf(g);if(!r)return '';const pc=Math.max(0,Math.min(100,r.pc|0));return `<div class="gpc"><b>${GPI[r.st]||'🎮'} ${esc(r.st)}${r.who?`・${esc(r.who)}`:''}</b>${r.where?`<span>${esc(r.where)}</span>`:''}<i><u style="width:${pc}%"></u></i><small>${pc}%${r.d?`・${esc(r.d)} 更新`:''}</small></div>`};
const stars=(n,mx,ch,off)=>ch.repeat(Math.max(0,Math.min(mx,n|0)))+(off?off.repeat(Math.max(0,mx-(n|0))):'');
const rvChip=g=>(window.FW?.gpick?.btn({k:'g',id:g.id,n:g.n,img:CV.has(g.id)?'covers/'+g.id+'.jpg':''})??'')+rvChip0(g);const rvChip0=g=>{const vs=window.FW?.vsChip?.(FW.ratings(g,RVM[g.id]))??'';const r=rvOf(g);return vs+(r?`<button type="button" class="rvc" data-rv="${g.id}" data-who="${esc(r.who||'')}"><b>💬 ${esc(r.who||'伍輪')}評：${stars(r.r,5,'⭐')}${r.f?` 💩×${r.f|0}`:''}</b>${r.s?`<span>${esc(r.s)}</span>`:''}<i>看完整評論 →</i></button>`:'')};


const full=a=>!!a&&a[1]>0&&a[0]===a[1];const FL=[['全部',()=>true],['近兩週有玩',g=>g.w>0],['今年玩過',g=>g.last>=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric'}).format(new Date())],['100 小時以上',g=>g.h>=6000,null,'p'],['兩人合計滿 100 小時',g=>g.h>=6000,null,'c'],['任一人滿 100 小時',g=>Math.max(g.hl||0,g.hn||0)>=6000,null,'c'],['模擬器',g=>/simulator|模擬/i.test(g.n)||(g.t||[]).some(x=>/模擬/.test(x))],['10 小時以下',g=>g.h>0&&g.h<=600,null,'p'],['兩人合計 10 小時以下',g=>g.h>0&&g.h<=600,null,'c'],['還沒玩',g=>g.h===0],['全成就達成 💯',g=>full(g.a),null,'p'],['任一人全成就 💯',g=>full(g.al)||full(g.an),null,'c'],['兩人都全成就 💯',g=>full(g.al)&&full(g.an),null,'c'],['有評論 💬',g=>!!rvOf(g)],['正在玩 🎮',g=>{const r=gpOf(g);return !!r&&r.st==='遊玩中'}],['已破關 🏁',g=>{const r=gpOf(g);return !!r&&(r.st==='已破關'||r.st==='全成就')}],['🔥 雙人評價最兩極',g=>FW.diverge(FW.ratings(g,RVM[g.id]))!=null,(a,b)=>FW.diverge(FW.ratings(b,RVM[b.id]))-FW.diverge(FW.ratings(a,RVM[a.id]))],['🏁 通關神作',g=>{const r=gpOf(g);return (!!g.a&&g.a[1]>0&&g.a[0]===g.a[1])||(!!r&&(r.st==='已破關'||r.st==='全成就'))}]];let so='last';
let fi=0;
const fmt=d=>{if(!d)return '';const [yy,mm,da]=d.split('-');return `${yy}/${+mm}/${+da}`};
const hr=m=>m>=6000?Math.floor(m/60).toLocaleString('en-US')+' 小時':m>=60?Math.floor(m/60)+' 小時'+(m%60?` ${m%60} 分`:''):m>0?'不到 1 小時':'';
const steam=g=>g.id?'https://store.steampowered.com/app/'+g.id+'/':'https://store.steampowered.com/search/?term='+encodeURIComponent(g.en||g.zh);
const cover=g=>CV.has(g.id)?`<img class="cv" src="covers/${g.id}_thumb_400w.webp" alt="" loading="lazy" decoding="async" width="300" height="140" onload="this.classList.add('ld')" onerror="this.onerror=null;this.src='covers/${g.id}.jpg'">`:'<div class="cv no" aria-hidden="true">STEAM</div>';
let D=G,DS=GS,WHO=0,CM='b';
const AC=(l,n)=>{const v=x=>x&&x[1]?x[0]/x[1]:-1;return l||n?{a:v(n)>v(l)?n:l||n,al:l||null,an:n||null}:{}};
const GC=(()=>{const m2=new Map(G2.map(g=>[g.id,g])),m1=new Map(G.map(g=>[g.id,g]));const out=[];
  G.forEach(a=>{const b=m2.get(a.id);out.push({n:a.n,id:a.id,t:(a.t&&a.t.length?a.t:(b&&b.t)||[]),h:(a.h||0)+(b?b.h||0:0),w:(a.w||0)+(b?b.w||0:0),last:a.last||'',hl:a.h||0,hn:b?b.h||0:null,own:b?'b':'l',...AC(a.a,b&&b.a)})});
  G2.forEach(b=>{if(!m1.has(b.id))out.push({n:b.n,id:b.id,t:b.t||[],h:b.h||0,w:b.w||0,last:'',hl:null,hn:b.h||0,own:'n',...AC(null,b.a)})});return out})();
window.FWG={G,G2,GC,cover};
// 架上的名牌和小標（共同遊戲庫兩個人的時數並排）
FWG.lab=g=>{const w=m=>m==null?'沒有':m?(g.own?hr(m).replace(/ \d+ 分$/,''):hr(m)):'還沒玩';const f=(rvOf(g)?'<i>有評論</i>':'')+(g.own?(full(g.al)?'<i class="a">珞珞全成就</i>':'')+(full(g.an)?'<i class="a">諾琳全成就</i>':''):full(g.a)?'<i class="a">全成就</i>':'');
  return `${f?`<span class="rm-fl">${f}</span>`:''}<button type="button" class="rm-lab" aria-haspopup="dialog"><b>${esc(g.n)}</b><small>${g.own?`<span>🦍 ${w(g.hl)}</span><span>🐺 ${w(g.hn)}</span>`:w(g.h)}</small></button>`};const GCN={b:GC.filter(g=>g.own==='b').length,l:GC.filter(g=>g.own==='l').length,n:GC.filter(g=>g.own==='n').length};
const coHrs=g=>`<div class="coh"><i style="background:#b7b8ff">🦍 ${g.hl==null?'沒有':g.hl?hr(g.hl):'還沒玩'}</i><i style="background:#ffb0b0">🐺 ${g.hn==null?'沒有':g.hn?hr(g.hn):'還沒玩'}</i></div>${g.hl&&g.hn?`<span class="hrs">兩人合計 ${hr(g.h)}（各玩各的也算）</span>`:''}`;
const head=()=>{const rw=D.filter(g=>g.w>0).sort((a,b)=>b.w-a.w),top=rw.length?rw:D.filter(g=>g.h>0).sort((a,b)=>b.h-a.h);document.getElementById('grt').textContent=(WHO===2?{b:'兩人都有的遊戲',l:'珞珞獨有收藏',n:'諾琳獨有收藏'}[CM]:WHO?'大狼最近在受苦':'猩猩最近在受苦')+(rw.length?'':'：累計玩最久');document.getElementById('recent').innerHTML=top.slice(0,3).map(g=>`<div class="rc" data-id="${g.id}">${cover(g)}<button type="button" class="rm-lab" aria-haspopup="dialog"><b>${esc(g.n)}</b><small>${g.w?'近兩週玩了 '+hr(g.w):g.last?'最近遊玩 '+fmt(g.last):''}</small><small>總計 ${hr(g.h)}</small></button></div>`).join('');document.getElementById('gstat').textContent=WHO===2?`共同遊戲庫：兩人都有 ${GCN.b} 款、只有珞珞有 ${GCN.l} 款、只有諾琳有 ${GCN.n} 款（${fmt(GS.date)}）；最近遊玩日期只有珞珞的 Steam 有公開`:`${WHO?'諾琳':'珞珞'}的 Steam 帳號共 ${DS.count} 款，累計遊玩約 ${DS.hrs.toLocaleString('en-US')} 小時（${fmt(DS.date)} 統計）${D.length<DS.count?`；這裡查得到其中 ${D.length} 款`:''}${WHO?'，她的 Steam 沒有公開最近遊玩日期，所以依時數排列':''}`;};head();
const chips=document.getElementById('chips');chips.innerHTML=FL.map((f,i)=>`<button class="chip" type="button" data-i="${i}" aria-pressed="${i===0}"${f[3]==='c'?' hidden':''}>${f[0]}</button>`).join('');
const q=document.getElementById('q');
const tsel=document.getElementById('tag');let tg='';const tagOpts=()=>{const c={};D.forEach(g=>(g.t||[]).forEach(x=>c[x]=(c[x]||0)+1));tsel.innerHTML='<option value="">所有標籤</option>'+Object.entries(c).filter(e=>e[1]>=3).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<option value="${esc(k)}">${esc(k)}（${v}）</option>`).join('')};tagOpts();
const pct=g=>g.a?g.a[0]/g.a[1]:-1;const ach=g=>g.own?['al','an'].filter(k=>g[k]&&g[k][1]).map(k=>ach({a:g[k]}).replace('title="成就','title="'+(k==='al'?'珞珞':'諾琳')+'的成就').replace(/(💯|🏆)/,(k==='al'?'🦍':'🐺')+' $1')).join(''):g.a?`<div class="ach${g.a[0]===g.a[1]?' full':''}" title="成就 ${g.a[0]} / ${g.a[1]}">${g.a[0]===g.a[1]?'💯':'🏆'} ${g.a[0]}/${g.a[1]}<i><u style="width:${Math.round(pct(g)*100)}%"></u></i>${Math.round(pct(g)*100)}%</div>`:'';
const tags=g=>(g.t&&g.t.length)?`<div class="tg">${g.t.slice(0,4).map(x=>`<button type="button" data-t="${esc(x)}" aria-pressed="${x===tg}">${esc(x)}</button>`).join('')}</div>`:'';
let LIM=24;const render=more=>{if(more!==true)LIM=24;const s=q.value.trim().toLowerCase();const list=D.filter(FL[fi][1]).filter(g=>!tg||(g.t||[]).includes(tg)).filter(g=>!s||g.n.toLowerCase().includes(s)||(g.t||[]).some(x=>x.toLowerCase().includes(s))).sort(FL[fi][2]||(so==='h'?(a,b)=>b.h-a.h:so==='a'?(a,b)=>pct(b)-pct(a)||b.h-a.h:(a,b)=>b.last.localeCompare(a.last)||b.h-a.h));document.getElementById('count').textContent=`${list.length} / ${D.length} 款`;document.getElementById('grid').innerHTML=list.length?list.slice(0,LIM).map(FWG.card=g=>`<article class="g" data-id="${g.id}">${cover(g)}${FWG.lab(g)}<b>${esc(g.n)}</b>${tags(g)}${gpChip(g)}${ach(g)}${rvChip(g)}${g.own?coHrs(g):`<span class="hrs">${g.h?`已玩 ${hr(g.h)}${g.w?`・近兩週 ${hr(g.w)}`:''}`:'還沒玩過，躺在遊戲庫裡'}</span>`}<div class="ft"><span>${g.last?'最近遊玩 '+fmt(g.last):g.h?'':'從未開啟'}</span></div><a href="https://store.steampowered.com/app/${g.id}/">在 Steam 查看</a></article>`).join(''):window.FWnone('games',q.value.trim()||tg);const mb=document.getElementById('gmore');if(mb){const left=list.length-Math.min(LIM,list.length);mb.hidden=left<=0;mb.querySelector('small').textContent=`已顯示 ${Math.min(LIM,list.length)} / ${list.length} 款`}};
document.getElementById('sort').addEventListener('change',e=>{so=e.target.value;render()});
chips.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;fi=+b.dataset.i;chips.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b));render()});
q.addEventListener('input',render);
tsel.addEventListener('change',e=>{tg=e.target.value;render()});
{const d=document.getElementById('rvd');document.getElementById('rvx').addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{if(e.target===d)d.close()});
  document.addEventListener('click',e=>{const b=e.target.closest('.rvc');if(!b)return;const r=(RVM[b.dataset.rv]||[]).find(x=>(x.who||'')===b.dataset.who);if(!r)return;const g=[...G,...G2].find(x=>String(x.id)===String(b.dataset.rv))||{n:''};
    document.getElementById('rvb').innerHTML=`<h3 id="rvt">${esc(g.n)}</h3><p class="sc">推薦度 ${stars(r.r,5,'⭐','☆')}　糞作指數 ${r.f?stars(r.f,5,'💩'):'0（意外地正常）'}</p>${r.s?`<blockquote>${esc(r.s)}</blockquote>`:''}${r.t?`<p class="tx">${esc(r.t)}</p>`:''}<p class="by">— ${esc(r.who||'伍輪')}${r.d?`・${esc(r.d)}`:''}</p>${window.FW?.vsChip?.(FW.ratings(g,RVM[g.id]))??''}${window.FWrel?.forGame(g)??''}`;
    FW.vt(()=>{if(d.showModal)d.showModal();else d.setAttribute('open','')})})}
document.getElementById('grid').addEventListener('click',e=>{const b=e.target.closest('.tg button');if(!b)return;tg=tg===b.dataset.t?'':b.dataset.t;tsel.value=tg;if(tsel.value!==tg){tsel.insertAdjacentHTML('beforeend',`<option value="${esc(tg)}">${esc(tg)}</option>`);tsel.value=tg}render();document.getElementById('count').scrollIntoView({block:'nearest',behavior:'smooth'})});
{const gw=document.getElementById('gwho');const T=[['猩猩 Steam 遊戲庫裡的每一款遊戲都在這裡，玩過的、買了還沒開的都有，時數不會說謊。','猩猩最近在受苦'],['大狼 Steam 遊戲庫裡的每一款遊戲都在這裡，一起受苦的、自己偷玩的都有，時數不會說謊。','大狼最近在受苦'],['兩個人的 Steam 遊戲庫疊在一起：連動要挑遊戲先看這裡，誰玩比較久、誰還沒買，一眼就知道。','兩人都有的遊戲']];
  const gco=document.getElementById('gco');const CMS=[['b','🤝 兩人都有'],['l','🦍 只有珞珞有'],['n','🐺 只有諾琳有']];
  const drawCo=()=>{gco.innerHTML=CMS.map(([k,l])=>`<button class="chip" type="button" data-cm="${k}" aria-pressed="${CM===k}">${l}（${GCN[k]}）</button>`).join('')};
  const setWho=w=>{WHO=w;D=w===2?GC.filter(g=>g.own===CM):w?G2:G;DS=w===2?{count:D.length,hrs:Math.round(D.reduce((n,g)=>n+g.h,0)/60),date:GS.date}:w?GS2:GS;gco.hidden=w!==2;if(w===2)drawCo();gw.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.w==w));document.getElementById('glede').textContent=T[w][0];
    const hasLast=D.some(g=>g.last);if(!hasLast&&so==='last'){so='h';document.getElementById('sort').value='h'}else if(hasLast&&so==='h'&&!w){}
    document.querySelector('#sort option[value="last"]').hidden=!hasLast;const no=i=>i===2?!hasLast:FL[i][3]===(w===2?'p':'c');chips.querySelectorAll('.chip').forEach(c=>{c.hidden=no(+c.dataset.i)});if(no(fi)){fi=0;chips.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.i==='0'))}
    tg='';tagOpts();tsel.value='';head();render()};
  gw.addEventListener('click',e=>{const b=e.target.closest('.chip');if(b)setWho(+b.dataset.w)});
  gco.addEventListener('click',e=>{const b=e.target.closest('[data-cm]');if(!b)return;CM=b.dataset.cm;setWho(2)});
  // 搜尋、分享連結指到一款遊戲：換到有這款的遊戲庫、清掉其他篩選，再用名稱找
  window.FWG.find=id=>{const has=L=>L.some(g=>String(g.id)===String(id)),g=GC.find(x=>String(x.id)===String(id));if(!g)return;fi=0;chips.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c.dataset.i==='0'));q.value=g.n;setWho(has(D)?WHO:has(G)?0:1)}}
render();
document.querySelector('#gmore button').addEventListener('click',()=>{LIM+=24;render(true)});
{/* Phase 1：#games-done＝通關神作 Tab；從神作回到 #games 時恢復全部 */
  const DONE=FL.length-1;let wasDone=false;
  const syncTab=()=>{const on=location.hash==='#games-done';if(on===wasDone&&!on)return;
    if(on||wasDone){fi=on?DONE:0;chips.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.i===fi));render()}wasDone=on};
  addEventListener('hashchange',syncTab);syncTab()}
const PG=[...document.querySelectorAll('.page')].map(x=>x.id);FWG.PG=PG;
const HS=[...document.querySelectorAll('.page-home[id]')].map(x=>x.id);
const AL={buddies:'crew',about:'crew',projects:'crew','games-done':'games',dex:'museum'};FWG.AL=AL;
const go=()=>{const h=location.hash.slice(1).replace(/^show\/.*/,'show');const isPet=h.startsWith('pet/');const id=isPet?'petp':PG.includes(h)?h:(AL[h]||'home');if(isPet&&window.__petShow)window.__petShow(decodeURIComponent(h.slice(4)));const sub=HS.includes(h)?h:'';document.querySelectorAll('.page').forEach(x=>x.classList.toggle('on',x.id===id));document.querySelectorAll('.page-home').forEach(x=>x.classList.toggle('on',id==='home'));document.querySelectorAll('.page-crew').forEach(x=>x.classList.toggle('on',id==='crew'));document.querySelectorAll('.nav nav a').forEach(a=>a.getAttribute('href')==='#'+(sub||(id==='petp'?'pets':h==='projects'?'projects':id==='kuso'||id==='games-roll'||id==='games-tomb'?'games':id))?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));document.querySelectorAll('.nav .dd').forEach(d=>{if(d.querySelector('.sub a[aria-current]'))d.querySelector(':scope>a').setAttribute('aria-current','page')});document.querySelectorAll('.ptabs a').forEach(a=>a.getAttribute('href')==='#'+(h==='games-done'?h:id)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(sub)document.getElementById(sub).scrollIntoView();else if(AL[h]&&document.getElementById(h))document.getElementById(h).scrollIntoView();else if(h==='games-done')document.getElementById('chips').scrollIntoView({behavior:'instant'});else window.scrollTo(0,0)};
const DDS=[...document.querySelectorAll('.nav .dd')];const dset=(d,o)=>DDS.forEach(x=>{const on=x===d&&o;x.querySelector('.sub').classList.toggle('on',on);x.querySelector(':scope>button').setAttribute('aria-expanded',on)});
DDS.forEach(d=>{const b=d.querySelector(':scope>button'),m=d.querySelector('.sub');b.addEventListener('click',e=>{e.stopPropagation();dset(d,!m.classList.contains('on'))});
  m.addEventListener('click',e=>{dset(null,false);const l=e.target.closest('a');if(l&&l.getAttribute('href')===location.hash)go()})});
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))dset(null,false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')dset(null,false)});
FWG.D={HL,SG,MK,MK2,span:(...M)=>{const d=M.flatMap(m=>[m?.from,m?.date]).filter(Boolean).sort(),a=d[0],b=d[d.length-1],f=(x,y)=>(y?x.slice(0,4)+'/':'')+ +x.slice(5,7)+'/'+ +x.slice(8,10);return !a?'':a===b?f(a,1):f(a,1)+'–'+f(b,a.slice(0,4)!==b.slice(0,4))}};{const n=v=>v.toLocaleString('en-US');const wan=v=>v>=10000?`約 ${(v/10000).toFixed(1)} 萬`:n(v);
  const R=[['X',MK.xShown],['Instagram',n(MK.ig)],['Twitch',n(MK.twitch)],['Dcard',n(MK.dcard)],['YouTube',n(MK.yt)]];const tot=MK.x+MK.ig+MK.twitch+MK.dcard+MK.yt;
  document.getElementById('mk').innerHTML=`<div class="tot"><span>珞珞・${R.length} 個平台合計</span><b>${wan(tot)}</b></div>`+R.map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');
  const P2=[['Twitch','twitch'],['YouTube','yt'],['X','x'],['Instagram','ig'],['Dcard','dcard']].filter(p=>typeof MK2[p[1]]==='number');const tot2=P2.reduce((s,p)=>s+MK2[p[1]],0);
  document.getElementById('mk2').innerHTML=`<div class="tot"><span>諾琳・${P2.length} 個平台合計</span><b>${wan(tot2)}</b></div>`+P2.map(p=>`<div><span>${p[0]}</span><b>${n(MK2[p[1]])}</b></div>`).join('');
  document.getElementById('mkall').innerHTML=`<div class="tot"><span>伍輪全平台合計</span><b>${wan(tot+tot2)}</b></div>`;
  document.getElementById('mkd').textContent=`資料期間 ${FWG.D.span(MK,MK2)}（各平台更新日不同），每週更新一次。珞珞的 X 依平台顯示為約略數字。合計是各平台追蹤數相加，未去除重複追蹤的人。`}
const cpm=document.getElementById('cpm');cpm.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('cheryl.hsieh.1030@gmail.com');cpm.textContent='已複製'}catch(e){cpm.textContent='請手動複製'}setTimeout(()=>cpm.textContent='複製信箱',2000)});
(()=>{const f=document.getElementById('musif');if(!f)return;const load=()=>{if(location.hash==='#museum'&&!f.src){f.src=f.dataset.src}};f.addEventListener('load',()=>{const w=document.getElementById('musw');if(w)w.remove()});addEventListener('hashchange',load);load();
  addEventListener('message',e=>{if(e.source!==f.contentWindow||!e.data)return;const d=e.data;if(d.fw==='museum-h'&&d.h>200){f.style.height=Math.ceil(d.h)+'px';document.getElementById('musw')?.remove()}if(d.fw==='museum-go'&&/^#[a-z][a-z0-9-]{0,30}$/.test(d.hash)){location.hash=d.hash;scrollTo({top:0});if(d.hash==='#films'&&typeof d.film==='string'&&/^[\w-]{1,40}$/.test(d.film))setTimeout(()=>window.FWfilms?.open(d.film),120)}})})();
(()=>{const box=document.getElementById('dayban');if(!box)return;
  const t=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Taipei'}));const md=String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');const key='fw-dayban-'+t.getFullYear()+md;
  try{if(localStorage.getItem(key))return}catch(e){}
  const L=[];(Array.isArray(DAYS)?DAYS:[]).forEach(x=>{if(x&&x.md===md&&x.t){const n=x.y&&x.k==='anniv'?t.getFullYear()-x.y:0;L.push((x.k==='bday'?'🎂 今天是':'🎉 今天是')+x.t+(n>0?`（第 ${n} 週年）`:'')+'！')}});
  (Array.isArray(PETS)?PETS:[]).forEach(p=>{const m=String(p.bday||'').match(/(?:\d{4}\D+)?(\d{1,2})\D+(\d{1,2})/);if(m&&m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0')===md)L.push('🐾 今天是'+p.name+'的生日！')});
  if(!L.length)return;box.innerHTML='<span class="dbt"></span><button type="button" class="dbx" aria-label="關閉生日橫幅">✕</button>';box.querySelector('.dbt').textContent=L.join('　')+' 🎈';box.hidden=false;
  box.querySelector('.dbx').addEventListener('click',()=>{box.hidden=true;try{localStorage.setItem(key,'1')}catch(e){}})})();
(()=>{if(typeof GCODE!=='string'||!/^[a-z0-9-]{2,40}$/.test(GCODE)||!/github\.io$/.test(location.hostname))return;const s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.v5.js';s.crossOrigin='anonymous';s.integrity='sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ';s.dataset.goatcounter='https://'+GCODE+'.goatcounter.com/count';s.dataset.goatcounterSettings='{"allow_local":false}';document.body.appendChild(s);
  window.addEventListener('hashchange',()=>{try{window.goatcounter&&window.goatcounter.count({path:location.pathname+location.hash.replace(/^#/,'')})}catch(e){}})})();
window.addEventListener('hashchange',()=>FW.vt(go,1));go();
window.FWown=o=>{const m=/^(\S+)\s*[&＆、]\s*(\S+)$/.exec(o||'');return m?`${m[1]}與${m[2]}共同飼養`:o||''};
{/* 動物夥伴圖鑑 */
  const IMG=u=>/^pets\/[\w-]+\.(jpg|jpeg|png|webp)$/.test(u||'')?u:'';
  const P=(Array.isArray(PETS)?PETS:[]).filter(x=>x&&x.id&&x.name);
  const PH=(Array.isArray(PPH)?PPH:[]).filter(x=>x&&IMG(x.src));
  const DI=(Array.isArray(PDI)?PDI:[]).filter(x=>x&&x.pet);
  const col=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#ffd23f';
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  const ageOf=p=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(p.bday||'');if(!m)return p.age||'';const end=(/^\d{4}-\d{2}-\d{2}$/.test(p.rip||'')?p.rip:today).split('-').map(Number);
    let mo=(end[0]-+m[1])*12+(end[1]-+m[2]);if(end[2]<+m[3])mo--;if(mo<0)return '';const y=Math.floor(mo/12),r=mo%12;return y?`${y} 歲${r?` ${r} 個月`:''}`:`${r} 個月`};
  const bdOf=p=>{const m=/^(?:(\d{4})-)?(\d{2})-(\d{2})$/.exec(p.bday||'');return m?`${m[1]?m[1]+'/':''}${m[2]}/${m[3]}`:(p.bday||'')};
  const fld=(l,v,w)=>(v=/^[?？\s]+$/.test(v||'')?'尚未測量':v)?`<div${w?' class="w"':''}><dt>${l}</dt><dd>${esc(v)}</dd></div>`:'';
  const photo=p=>{const a=IMG(p.cover),b=IMG(p.hover);return `<div class="ptph" style="--c:${col(p.color)}">${a?`<img ${fwImgA(a,'(max-width:760px) 92vw, 480px')} alt="${esc(p.name)}的照片" loading="lazy">`:`<span class="ne" aria-hidden="true">🐾</span>`}${a&&b?`<img class="h2" ${fwImgA(b,'(max-width:760px) 92vw, 480px')} alt="" loading="lazy">`:''}${p.st?`<span class="ptst">${esc(p.st)}</span>`:''}</div>`};
  const card=p=>`<a class="ptc" href="#pet/${encodeURIComponent(p.id)}" style="--c:${col(p.color)}">${photo(p)}<div class="ptb"><h3>${esc(p.name)}</h3>${p.title?`<span class="ttl">${esc(p.title)}</span>`:''}<p class="ptnow" data-pet="${esc(p.id)}" hidden></p><dl class="ptf">${fld('物種',p.kd)}${fld('品種',p.sp)}${fld('生日',bdOf(p))}${fld(p.rip?'享年':'年齡',ageOf(p))}${fld('性別',p.sex)}${fld('體重',p.wt)}${fld('身高／體長',p.ht)}${fld('喜歡的食物',p.food)}${fld('興趣',p.hobby,1)}</dl></div></a>`;
  document.getElementById('ptg').innerHTML=P.length?P.map(card).join(''):'<p class="lvo">動物夥伴們正在整理儀容，敬請期待 🐾</p>';
  let LB=[],LI=0;const lb=document.getElementById('plb');const $l=id=>document.getElementById(id);
  const lbShow=()=>{const x=LB[LI];if(!x)return;const im=$l('plbi');im.onerror=()=>{im.onerror=null;im.src=x.src};im.src=fwImg(x.src,'f');$l('plbi').alt=x.cap||'照片';$l('plbc').textContent=[x.d,x.cap].filter(Boolean).join('　');$l('plbp').disabled=LB.length<2;$l('plbn').disabled=LB.length<2};
  const lbOpen=(list,i)=>{LB=list;LI=i;lbShow();if(lb.showModal)lb.showModal()};
  $l('plbp').addEventListener('click',()=>{LI=(LI-1+LB.length)%LB.length;lbShow()});
  $l('plbn').addEventListener('click',()=>{LI=(LI+1)%LB.length;lbShow()});
  $l('plbx').addEventListener('click',()=>lb.close());lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});
  lb.addEventListener('keydown',e=>{if(e.key==='ArrowLeft')$l('plbp').click();if(e.key==='ArrowRight')$l('plbn').click()});
  const show=id=>{const p=P.find(x=>x.id===id);const box=$l('ptd');
    if(!p){box.innerHTML='<p class="fbk"><a href="#pets">← 小夥伴起居室</a></p><p class="lvo">找不到這位動物夥伴。</p>';return}
    const ph=PH.filter(x=>x.pet===p.id).sort((a,b)=>String(b.d||'').localeCompare(a.d||''));const ds=DI.filter(x=>x.pet===p.id).sort((a,b)=>String(b.d||'').localeCompare(a.d||''));
    const i=P.indexOf(p),prev=P[(i-1+P.length)%P.length],next=P[(i+1)%P.length];
    box.innerHTML=`<p class="fbk"><a href="#pets">← 小夥伴起居室</a></p>
      <div class="pthero" style="--c:${col(p.color)}">${photo(p)}<div class="ptb" style="padding:0"><h2 style="margin:0">${esc(p.name)}</h2>${p.title?`<span class="ttl">${esc(p.title)}</span>`:''}${(p.tags||[]).length?`<div class="pttags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}<p class="ptnow" data-pet="${esc(p.id)}" hidden></p>${p.intro?`<p class="ptintro">${esc(p.intro)}</p>`:''}
        <dl class="ptf">${fld('物種',p.kd)}${fld('品種',p.sp)}${fld('性別',p.sex)}${fld('狀態',p.st)}${fld('生日',bdOf(p))}${fld(p.rip?'享年':'年齡',ageOf(p))}${fld('到家日',p.home)}${fld('體重',p.wt)}${fld('身高／體長',p.ht)}${fld('家人',FWown(p.owner))}${fld('喜歡的食物',p.food,1)}${fld('討厭的東西',p.hate,1)}${fld('興趣',p.hobby,1)}${fld('招牌技能',p.skill,1)}${fld('常出沒的台',p.ch,1)}${fld('回到星星的日子',p.rip,1)}</dl></div></div>
      ${window.FWmo.pet(p,ph,ds)}
      <h3 class="rm-s">相片牆 <small>${ph.length} 張</small></h3>
      ${ph.length?`<div class="pwall">${ph.map((x,j)=>`<button type="button" data-pw="${j}"><img ${fwImgA(x.src,'(max-width:760px) 46vw, 260px')} alt="${esc(x.cap||p.name+'的照片')}" loading="lazy">${x.cap||x.d?`<span>${esc([x.d,x.cap].filter(Boolean).join('　'))}</span>`:''}</button>`).join('')}</div>`:'<p class="lvo">照片整理中 📷</p>'}
      <h3 class="rm-s">${esc(p.name)}的日記</h3>
      ${ds.length?`<div class="pdl">${ds.map((d,j)=>`<article class="pde"><time>${esc(d.d||'')}${d.who?'・'+esc(d.who)+' 記錄':''}</time>${d.t?`<h4>${esc(d.t)}</h4>`:''}${d.x?`<p>${esc(d.x)}</p>`:''}${(d.ph||[]).filter(IMG).length?`<div class="dph">${d.ph.filter(IMG).map((u,k)=>`<button type="button" data-dj="${j}" data-dk="${k}"><img ${fwImgA(u,'160px')} alt="" loading="lazy"></button>`).join('')}</div>`:''}</article>`).join('')}</div>`:'<p class="lvo">還沒有日記，下次再來看看！</p>'}
      ${P.length>1?`<div class="ptnav"><a class="btn" href="#pet/${encodeURIComponent(prev.id)}">← ${esc(prev.name)}</a><a class="btn" href="#pet/${encodeURIComponent(next.id)}">${esc(next.name)} →</a></div>`:''}`;
    box.onclick=e=>{const w=e.target.closest('[data-pw]');if(w){lbOpen(ph,+w.dataset.pw);return}const d=e.target.closest('[data-dj]');if(d){const en=ds[+d.dataset.dj];lbOpen(en.ph.filter(IMG).map(u=>({src:u,d:en.d,cap:en.t})),+d.dataset.dk)}}};
  window.__petShow=id=>{show(id);window.FWpetnow?.()};
  const h=location.hash.slice(1);if(h.startsWith('pet/'))show(decodeURIComponent(h.slice(4)))}

if(FORMS&&typeof FORMS==='object'&&FORMS.wish&&!FORMS.kuso)FORMS.kuso=FORMS.wish;
document.addEventListener('submit',e=>{const f=e.target;if(!f.matches?.('form[data-form=kuso]'))return;const h=f.elements.hrs.value,w=f.elements.why0.value.trim();f.elements.why.value=('💩糞作推坑｜預計坐牢 '+(h||'不確定')+'｜'+w).slice(0,500)},true);
if(window.FW?.mock&&FAN&&typeof FAN==='object'){/* ?mock=true：Phase 4 假資料（不會寫入任何地方） */
  const pad=n=>String(n).padStart(2,'0');const t=new Date(Date.now()+3*36e5+8*36e5);const at=`${t.getUTCFullYear()}-${pad(t.getUTCMonth()+1)}-${pad(t.getUTCDate())} ${pad(t.getUTCHours())}:00`;
  FAN.memes=[{w:'蛋腸',d:'基隆以外的鄉下人吃不到的人間美味',c:'https://www.youtube.com/watch?v=dQw4w9WgXcQ'},{w:'南部',d:'基隆以南都是南部'}];
  FAN.art=[{img:'https://example.com/mock-art-1.jpg',by:'MOCK 繪師 A',u:'https://example.com/a',t:'猩猩與大狼'},{img:'https://example.com/mock-art-2.jpg',by:'MOCK 繪師 B',t:'糞作鑑定所'}];
  FAN.loot=[{t:'MOCK 手機桌布',d:'公開領取',u:'https://example.com/wallpaper'},{t:'MOCK 會員限定音檔',d:'密碼是 fifth',enc:'MOCK'}];
  FAN.events=[{at,t:'MOCK 伍輪三週年企劃',d:'開台抽獎＋雙人連線'}];
  FAN.egg={msg:'MOCK 彩蛋：你真的很閒 🤫',word:'伍輪萬歲'};
  if(Array.isArray(DAYS)){const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date()).slice(5);DAYS.push({t:'MOCK 紀念日',md:d,k:'anniv'})}
  window.FW.crypt?.seal('https://example.com/members-only','fifth').then(x=>{const l=FAN.loot.find(v=>v.enc==='MOCK');if(l)l.enc=x})}
{/* 推薦／點歌表單：送到 Google 表單，回覆記錄在試算表 */
  const H=location.hostname;const CAN=!/claude/i.test(H);const OFF='https://luoluo1030.github.io/fifth_wheel_v2/';
  const FM=FORMS&&typeof FORMS==='object'?FORMS:{};
  const sr=Array.isArray((WC||{}).songRules)?WC.songRules:[];if(sr.length){const e=document.getElementById('sgrules');e.textContent='點歌規則：'+sr.join('／');e.hidden=false}
  let n=0;
  document.querySelectorAll('form[data-form]').forEach(f=>{const k=f.dataset.form;const cfg=FM[k];const msg=f.querySelector('.fmsg');const btn=f.querySelector('button[type=submit]');
    if(!CAN){msg.innerHTML=`這個預覽版不能送出，請到<a href="${OFF}#${k}form">官方網站</a>填寫。`;btn.disabled=true;return}
    if(!cfg||!/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/formResponse$/.test(cfg.a||'')){msg.textContent='表單準備中，晚點再來！';btn.disabled=true;return}
    f.addEventListener('input',e=>{if(e.target.matches('[aria-invalid]'))e.target.removeAttribute('aria-invalid');if(e.target.name==='to')e.target.closest('.tow').removeAttribute('aria-invalid')});
    f.addEventListener('submit',e=>{e.preventDefault();if(f.website.value)return;
      const req=[...f.querySelectorAll('[required]')];const bad=req.filter(x=>!x.value.trim());req.forEach(x=>x.toggleAttribute('aria-invalid',bad.includes(x)));
      const tw=f.querySelector('.tow');const twBad=tw&&!f.elements.to.value;if(tw)tw.toggleAttribute('aria-invalid',twBad);
      if(bad.length||twBad){msg.textContent='請填寫必填欄位';(bad[0]||tw.querySelector('input')).focus();return}
      if(f.u&&f.u.value.trim()&&!/^https?:\/\//.test(f.u.value.trim())){f.u.setAttribute('aria-invalid','true');msg.textContent='連結要是 http:// 或 https:// 開頭';f.u.focus();return}
      let last=0;try{last=+localStorage.getItem('fw_'+k)||0}catch(x){}
      if(Date.now()-last<60000){msg.textContent='送太快了，休息一分鐘再送下一筆吧';return}
      /* 送出（tools/phaseE/fw-send.js）：先請 fw-live Worker 代送，它會回報 Google 有沒有收下。
         Worker 連不上、或說「改用直接送出」時，才用隱藏 iframe 直接送到 Google，這條路看不到結果，所以只說「已經送出」 */
      const v={};Object.entries(cfg.f||{}).forEach(([fld,entry])=>{const src=f.elements[fld];if(src&&/^entry\.\d+$/.test(entry))v[fld]=src.value.trim()});
      const sentTo=v.to||'';btn.disabled=true;msg.textContent='送出中…';
      const done=t=>{try{localStorage.setItem('fw_'+k,Date.now())}catch(x){}f.reset();btn.disabled=false;if(k!=='song')window.FW?.pass?.wish(f.dataset.wq);msg.textContent=t};
      const fail=t=>{btn.disabled=false;f.dispatchEvent(new CustomEvent('fw-sendfail',{bubbles:true}));msg.textContent=t+'。你填的內容還在'};
      const thx=()=>k==='kuso'?'收到了！糞作鑑定所會認真受苦的 💩':k==='wish'?({'珞珞':'收到了！謝謝推坑，猩猩已經在發抖了 🦍','諾琳':'收到了！謝謝推坑，大狼會好好研究的 🐺'}[sentTo]||'收到了！謝謝推坑，伍輪全員收到 🎮'):'收到了！大狼會看到你的點歌 🐺';
      const direct=()=>{const nm='fwif'+(++n);const ifr=document.createElement('iframe');ifr.name=nm;ifr.hidden=true;ifr.title='送出';document.body.appendChild(ifr);
        const out=document.createElement('form');out.method='POST';out.action=cfg.a;out.target=nm;out.hidden=true;
        Object.entries(v).forEach(([fld,val])=>{const i=document.createElement('input');i.type='hidden';i.name=cfg.f[fld];i.value=val;out.appendChild(i)});document.body.appendChild(out);
        let ok=false;ifr.addEventListener('load',()=>{if(ok)return;ok=true;done('已經送出，但這次沒辦法確認有沒有收到。過幾分鐘可以用查詢碼看進度');setTimeout(()=>{out.remove();ifr.remove()},1500)});
        setTimeout(()=>{if(!ok){ok=true;out.remove();ifr.remove();fail('好像沒有送出去，請稍後再試一次')}},15000);
        out.submit()};
      const lu=window.FW?.live?.url?.()||'',api=lu&&lu!=='mock'?lu.replace(/\/api\/live$/,'/api/form'):'';
      if(!api){direct();return}
      const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),15000);
      fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({k,c:cfg,v,website:''}),signal:ac.signal})
        .then(async r=>({s:r.status,d:await r.json()})).then(({s,d})=>{if(s===200&&d.ok)done(thx());else if(d.fallback||s===404||(s>=500&&!d.error))direct();else fail(d.error||'沒有送出去，請稍後再試')},()=>direct())
        .finally(()=>clearTimeout(tm))})})}

{/* 公告、精華、合作實績、受眾、糞作鑑定所、粉絲專區 */
  const H=location.hostname;const CAN=!/claude/i.test(H);const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  const https=u=>/^https:\/\/\S+$/.test(u||'');
  const an=(Array.isArray(AN)?AN:[]).filter(a=>a&&a.text&&(!a.until||a.until>=today));
  if(an.length){const box=document.getElementById('annl');box.innerHTML=an.map(a=>`<p><i>公告</i>${https(a.url)?`<a href="${esc(a.url)}">${esc(a.text)}</a>`:esc(a.text)}</p>`).join('');document.getElementById('annsec').hidden=false}
  const yt=u=>{const m=String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|live\/|embed\/))([\w-]{11})/);return m?m[1]:''};
  const tc=u=>{const m=String(u).match(/clips\.twitch\.tv\/([\w-]+)|twitch\.tv\/\w+\/clip\/([\w-]+)/);return m?(m[1]||m[2]):''};
  const tv=u=>{const m=String(u).match(/twitch\.tv\/videos\/(\d+)/);return m?m[1]:''};
  const emb=u=>yt(u)?`https://www.youtube-nocookie.com/embed/${yt(u)}?autoplay=1`:tc(u)?`https://clips.twitch.tv/embed?clip=${tc(u)}&parent=${H}&autoplay=true`:tv(u)?`https://player.twitch.tv/?video=${tv(u)}&parent=${H}&autoplay=true`:'';
  const WC={'珞珞':'#b7b8ff','諾琳':'#ffb0b0'};
  const L=(Array.isArray(HL)?HL:[]).filter(c=>c&&c.title&&https(c.url)&&emb(c.url));
  const chn=c=>String(c.ch||c.who||'');const pps=c=>Array.isArray(c.p)?c.p.filter(x=>typeof x==='string'&&x):[];
  const mds=c=>Array.isArray(c.md)?c.md.filter(x=>typeof x==='string'&&x):[];const card=(c,i)=>{const id=yt(c.url);return `<article class="clc"><button class="th0" type="button" data-cl="${i}" aria-label="播放：${esc(c.title)}">${id?`<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">`:''}<span class="pl" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z" fill="#1b1410"/></svg></span>${chn(c)?`<span class="wtag" style="background:${WC[chn(c)]||'#ffd23f'}" title="頻道">${esc(chn(c))} 台</span>`:''}<span class="src">${id?'YouTube':'Twitch'}</span></button><div class="cb"><b>${esc(c.title)}</b>${c.quip?`<span>「${esc(c.quip)}」</span>`:''}${pps(c).length?`<small class="clp">參與：${pps(c).map(esc).join('、')}</small>`:''}${mds(c).length?`<p class="mo-md">${mds(c).map(m=>`<span>${esc(m)}</span>`).join('')}</p>`:''}</div></article>`};
  const home=L.filter(c=>c.home).slice(0,6);
  if(home.length){document.getElementById('introg').innerHTML=home.map(c=>card(c,L.indexOf(c))).join('');document.getElementById('intro').hidden=false}
  let cw='',cm='';const clf=document.getElementById('clf'),clm=document.createElement('div'),cms=[...new Set(L.flatMap(mds))];clm.id='clm';clm.className=clf.className;clm.setAttribute('role','group');clm.setAttribute('aria-label','情緒');if(cms.length)clf.after(clm);clm.addEventListener('click',e=>{const b=e.target.closest('[data-cm]');if(b){cm=b.dataset.cm;drawC();clm.querySelector(`[data-cm="${cm}"]`)?.focus()}});document.getElementById('clg').addEventListener('click',e=>{if(e.target.closest('[data-cx]')){cw=cm='';drawC()}});const whos=[...new Set(L.flatMap(c=>[chn(c),...pps(c)]).filter(w=>w&&w!=='伍輪全員'))];
  const drawC=()=>{clf.innerHTML=['全部',...whos].map((w,i)=>`<button class="chip" type="button" data-cw="${i?esc(w):''}" aria-pressed="${(i?w:'')===cw}">${esc(w)}</button>`).join('');
    clm.innerHTML=['全部情緒',...cms].map((m,i)=>`<button class="chip" type="button" data-cm="${i?esc(m):''}" aria-pressed="${(i?m:'')===cm}">${esc(m)}</button>`).join('');const l=L.filter(c=>(!cw||chn(c)===cw||pps(c).includes(cw))&&(!cm||mds(c).includes(cm)));document.getElementById('clg').innerHTML=!l.length&&L.length?'<p class="lvo">這個組合還沒有精華　<button type="button" class="btn" data-cx>清除條件</button></p>':l.length?l.map(c=>card(c,L.indexOf(c))).join(''):'<p class="lvo">精華整理中，敬請期待 🎬</p>'};
  clf.addEventListener('click',e=>{const b=e.target.closest('[data-cw]');if(b){cw=b.dataset.cw;drawC()}});drawC();
  const d=document.getElementById('cld'),fr=document.getElementById('cldf');const close=()=>{fr.innerHTML='';d.close()};
  document.getElementById('cldx').addEventListener('click',close);d.addEventListener('click',e=>{if(e.target===d)close()});d.addEventListener('close',()=>{fr.innerHTML=''});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-cl]');if(!b)return;const c=L[+b.dataset.cl];if(!c)return;
    if(!CAN||!d.showModal){window.location.href=c.url;return}
    document.getElementById('cldt').textContent=c.title;document.getElementById('cldo').href=c.url;
    d.classList.toggle('v',/\/shorts\//.test(c.url));
    fr.innerHTML=`<iframe src="${esc(emb(c.url))}" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen title="${esc(c.title)}"></iframe>`;d.showModal()});
  // 合作實績
  const cs=(Array.isArray(CS)?CS:[]).filter(c=>c&&c.title);
  if(cs.length){document.getElementById('csg').innerHTML=cs.map(c=>`<article class="clc csc"><div class="cb"><span style="font-weight:700;color:var(--ink)">${esc(c.type||'合作')}${c.date?'・'+esc(String(c.date).slice(0,7).replace('-','/')):''}</span><b>${esc(c.title)}</b>${c.brand?`<span>${esc(c.brand)}</span>`:''}${(c.stats||[]).length?`<ul>${c.stats.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${c.quote?`<span>「${esc(c.quote)}」</span>`:''}${https(c.url)?`<a href="${esc(c.url)}">看 VOD 或精華 →</a>`:''}</div></article>`).join('');document.getElementById('cases').hidden=false}
  // 受眾
  const AF=[['ccv','平均同時觀看'],['peak','最高同時觀看'],['hours','每月直播時數'],['age','主要年齡層'],['gender','性別比例'],['region','主要地區'],['genres','常玩遊戲類型']];
  const au=AU&&typeof AU==='object'?AU:{};const af=AF.filter(([k])=>au[k]);
  if(af.length){document.getElementById('audg').innerHTML=af.map(([k,l])=>`<div><b>${esc(au[k])}</b><span>${l}</span></div>`).join('');document.getElementById('audp').textContent=au.period?'統計期間：'+au.period:'';document.getElementById('audn').textContent=au.note||'';document.getElementById('aud').hidden=false}
  document.getElementById('cptpl').addEventListener('click',async e=>{const t='【合作洽談】\n品牌／窗口：\n合作內容（遊戲、產品或聯動）：\n希望檔期：\n預算範圍：\n交付需求（直播、短影音、貼文）：\n其他說明：';const b=e.currentTarget;try{await navigator.clipboard.writeText(t);b.textContent='✅ 已複製，貼到信裡填寫就好'}catch(x){b.textContent='請手動抄下上面的項目'}setTimeout(()=>b.textContent='複製來信範本 Copy template',3500)});
  // 糞作鑑定所
  const K5=[['kuso','糞作指數','年度糞作榜'],['fun','趣味性','趣味性榜'],['show','節目效果','節目效果榜'],['pol','精神污染','精神污染榜'],['buy','推薦購買','推薦購買榜']];
  const GM=new Map([...G2,...G].map(g=>[g.id,g]));
  const val=(r,k)=>r.sc&&r.sc[k]!=null?+r.sc[k]:k==='kuso'&&r.f!=null&&!r.sc?r.f*2:k==='buy'&&r.r!=null&&!r.sc?r.r*2:null;
  const RR=[...(Array.isArray(RV)?RV:[]),...(window.FWkdemo||[])].filter(r=>r&&r.id);let km='kuso',kyr='';
  /* 重新鑑定（2026-12-31）：r 是最新的一份，舊的在 r.vs（新到舊）。榜單一律用最新版本；卡片可以切換看舊的 */
  const VS=new Map(),VN_=new Map(),vers=r=>{if(!VS.has(r))VS.set(r,[r,...(Array.isArray(r.vs)?r.vs:[]).map(o=>({...o,id:r.id,n:r.n,who:r.who}))]);return VS.get(r)},cur=r=>vers(r)[VN_.get(r)||0]||r,vsel=r=>vers(r).length<2?'':`<span class="ks-vs" role="group" aria-label="鑑定版本">${vers(r).map((o,i)=>`<button type="button" data-kvs="${RR.indexOf(r)}|${i}" aria-pressed="${i===(VN_.get(r)||0)}">${esc(o.ver||(i?'舊版本':'最新版本'))}${o.d?` ${esc(o.d.slice(0,7).replace('-','/'))}`:''}</button>`).join('')}</span>`;
  const LV=[[10,'伍輪國家級指定糞作'],[8,'人類文明的考驗'],[6,'精神耐力測試'],[4,'開始不對勁'],[2,'略有異味'],[0,'意外地正常']],lvOf=v=>v==null?'':LV.find(([n])=>v>=n)?.[1]||'';
  document.querySelector('#kuso .ks-tools').insertAdjacentHTML('afterbegin','<button class="chip" type="button" data-km="all" aria-pressed="false">全部鑑定（新到舊）</button>');
  const yrs=[...new Set(RR.map(r=>String(r.d||'').slice(0,4)).filter(Boolean))].sort().reverse();
  const ky=document.getElementById('ky');ky.innerHTML='<option value="">全部</option>'+yrs.map(y=>`<option>${y}</option>`).join('');
  const drawK=()=>{document.getElementById('kt').innerHTML=K5.map(([k,,t])=>`<button class="ks-b" type="button" data-km="${k}" aria-pressed="${k===km}"><i></i><span>${t}</span></button>`).join('');
    const l=RR.filter(r=>!kyr||String(r.d||'').startsWith(kyr)).map(r=>({r,v:val(r,km)}))/* 糞作榜只列有分數的；全部鑑定（all）每一份都列，依日期 */.filter(x=>km==='all'||x.v!=null&&(km!=='kuso'||x.v>0)).sort((a,b)=>km==='all'?String(b.r.d||'').localeCompare(a.r.d||''):b.v-a.v||String(b.r.d||'').localeCompare(a.r.d||''));const cnt=l.length,gn=new Set(l.map(x=>x.r.id)).size;if(km!=='all')l.length=Math.min(20,cnt);document.querySelector('#kuso .ks-tools [data-km]').setAttribute('aria-pressed',km==='all');
    document.getElementById('kn').textContent=cnt?`${gn} 款遊戲、${cnt} 份鑑定${cnt>l.length?`，列出前 ${l.length} 名`:''}。每項滿分 10 分${l.some(x=>vers(x.r).length>1)?'，榜單用最新版本的分數':''}`:'';
    const $=i=>document.getElementById(i),nm=r=>GM.get(r.id)?.n||r.n||'Steam '+r.id;
    const pic=r=>`<div class="cv">${CV.has(r.id)?`<img src="covers/${r.id}.jpg" alt="" loading="lazy">`:'<div class="noc"></div>'}</div>`;
    const txt=(R,i,r=cur(R))=>`<small class="rk">${km==='all'?i===1?'最新鑑定':`第 ${i} 份`:`第 ${i} 名`}</small><h3>${esc(nm(r))}</h3><span class="meta">${esc(r.who||'伍輪')}鑑定${r.d?'・'+esc(r.d.replace(/-/g,'/')):''}</span>${vsel(R)}`;
    const say=(R,r=cur(R))=>`${lvOf(val(r,'kuso'))?`<span class="ks-lv">鑑定等級：${lvOf(val(r,'kuso'))}</span>`:''}${r.s?`<q>${esc(r.s)}</q>`:''}<button class="ks-ct" type="button" data-kcert="${RR.indexOf(R)}" data-kcv="${VN_.get(R)||0}">看鑑定證書</button>${https(r.v)?`<a href="${esc(r.v)}">看這段 VOD →</a>`:''}`;
    const seal=(R,r=cur(R))=>`<span class="ks-seals" aria-hidden="true">${val(r,'kuso')>=6?'<i class="ks-sp"></i>':''}${val(r,'buy')>=8?'<i class="ks-ss"></i>':''}</span>`;
    const top=l[0]?.r;$('ksc').innerHTML=top?`${pic(top)}<div class="ks-i">${txt(top,1)}${say(top)}</div>${seal(top)}`:'<p class="ks-none">等待送驗<small>還沒有鑑定紀錄。成員在後台寫評論時給五項分數，就會出現在這裡。</small></p>';
    if(!$('kst').children.length)$('kst').innerHTML=K5.map(([k,l])=>`<div class="ks-t ${k}" data-k="${k}"><b aria-hidden="true"><u></u></b><span>${l}</span><strong></strong></div>`).join('');
    for(const t of $('kst').children){const v=top?val(cur(top),t.dataset.k):null;t.style.setProperty('--v',Math.max(0,Math.min(10,v||0)));t.classList.toggle('on',t.dataset.k===km);t.lastElementChild.textContent=v==null?'—':v}
    $('ksc').dataset.rid=top?top.id:'';$('ksr').hidden=l.length<2;
    $('kl').innerHTML=l.slice(1).map(({r},i)=>`<article class="kc" data-rid="${esc(r.id)}">${pic(r)}${txt(r,i+2)}<div class="kb5">${K5.map(([k,l])=>{const v=val(cur(r),k);return `<div class="${k===km?'on':''}"><span>${l}</span><u><i style="width:${v==null?0:v*10}%"></i></u><b>${v==null?'—':v}</b></div>`}).join('')}</div>${say(r)}${seal(r)}</article>`).join('')};
  document.getElementById('kt').addEventListener('click',e=>{const b=e.target.closest('[data-km]');if(b){km=b.dataset.km;drawK()}});document.querySelector('#kuso .ks-tools [data-km]').addEventListener('click',()=>{km=km==='all'?'kuso':'all';drawK()});ky.addEventListener('change',()=>{kyr=ky.value;drawK()});drawK();
  document.getElementById('kuso').addEventListener('click',e=>{const b=e.target.closest('[data-kvs]');if(!b)return;const[i,n]=b.dataset.kvs.split('|').map(Number);VN_.set(RR[i],n);drawK();document.querySelector(`[data-kvs="${i}|${n}"]`)?.focus({preventScroll:true})});window.FWkuso={rows:RR,vers,D:K5,val,lv:lvOf,name:r=>GM.get(r.id)?.n||r.n||'Steam '+r.id,no:r=>`FW-KS-${(r.d||'').replace(/-/g,'')||'0'}-${r.id}`,pic:r=>CV.has(r.id)?`covers/${r.id}.jpg`:'',open:id=>{const r=RR.find(r=>String(r.id)===String(id));if(!r)return;kyr=ky.value='';const at=()=>[...document.querySelectorAll('#ksc,#kl .kc')].find(e=>e.dataset.rid===String(id));
    for(const [k] of K5){if(val(r,k)==null)continue;km=k;drawK();if(at())break}let e=at();if(!e){km='all';drawK();e=at()}if(!e)return;
    if(location.hash!=='#kuso')location.hash='#kuso';setTimeout(()=>{e.scrollIntoView({block:'center',behavior:'instant'});e.classList.add('fw-hit');setTimeout(()=>e.classList.remove('fw-hit'),4000)},200)}};
  // 粉絲專區
  const F=FAN&&typeof FAN==='object'?FAN:{};const out=[];
  const rules=(F.rules&&F.rules.length?F.rules:[{t:'好玩最重要',d:''},{t:'拒絕任何情緒勒索',d:''}]);
  out.push(`<div class="fbox"><h3>聊天室公約</h3><ol class="rl">${rules.map(x=>`<li><div><b>${esc(x.t)}</b>${x.d?`<span>${esc(x.d)}</span>`:''}</div></li>`).join('')}</ol></div>`);
  const memes=F.memes&&F.memes.length?F.memes:[{w:'猩猩',d:'珞珞本人，糞作模擬器開箱擔當'},{w:'大狼',d:'諾琳本人，歌唱擔當，脾氣很差請小心'}];
  out.push(`<div class="fbox"><h3>台內梗詞典</h3><div class="mg">${memes.map(x=>`<div><b>${esc(x.w)}</b>${x.d?`<span>${esc(x.d)}</span>`:''}${https(x.c)?`<a class="fw-mc" href="${esc(x.c)}" target="_blank" rel="noopener">▶ 看梗的出處</a>`:''}</div>`).join('')}</div></div>`);
  if(F.support&&F.support.length)out.push(`<div class="fbox"><h3>想支持我們</h3><div class="spg">${F.support.map(x=>https(x.u)?`<a href="${esc(x.u)}"><b>${esc(x.t)}</b>${x.d?`<span>${esc(x.d)}</span>`:''}</a>`:`<div><b>${esc(x.t)}</b>${x.d?`<span>${esc(x.d)}</span>`:''}</div>`).join('')}</div></div>`);
  const DC='https://discord.gg/QuZtyZVXHB';const wc=WC&&typeof WC==='object'?WC:{};
  const pool=(o)=>{const L=(Array.isArray(o.data)?o.data:[]).filter(x=>x&&o.title(x)&&x.st!=='不考慮').sort((a,b)=>(o.rank(b.st)-o.rank(a.st))||(+b.v||0)-(+a.v||0)).slice(0,12);
    return `<div class="fbox"><h3>${o.h}</h3><p style="margin:0 0 12px;color:var(--soft)">${o.p}</p>${L.length?`<div class="wl">${L.map(x=>{const st=x.st||o.st0;const ln=o.link(x);return `<div class="wi"><span class="wv"><b>${+x.v||0}</b>票</span><div><b>${esc(o.title(x))}</b><span>${esc(o.sub(x).filter(Boolean).join('・'))}</span></div>${ln?`<a class="wst" style="background:${o.col[st]||'#fff'}" href="${ln}">${esc(st)} →</a>`:`<span class="wst" style="background:${o.col[st]||'#fff'}">${esc(st)}</span>`}</div>`}).join('')}</div>`:`<p class="lvo">${o.empty}</p>`}${o.extra||''}<div style="margin-top:12px"><a class="btn p" href="${o.href}"${o.btnStyle?` style="${o.btnStyle}"`:''}>${o.btn}</a></div></div>`};
  const sgSet=new Set((Array.isArray(SG)?SG:[]).map(x=>String(x&&x.t||'').trim().toLowerCase()));
  out.push(pool({data:WL,h:'遊戲許願池',p:'想看我們玩什麼遊戲？丟過來！票數越高越快排進週表！',st0:'考慮中',
    rank:s=>({'排進週表':2,'考慮中':1,'已受苦':0})[s]??1,col:{'排進週表':'#b7f0c8','考慮中':'#fff3c4','已受苦':'#d9d4ff'},
    title:x=>x.n,sub:x=>[x.to&&x.to!=='伍輪全員'?'給'+x.to:'',x.src,x.tag,x.note],link:x=>x.st==='已受苦'?'#kuso':'',
    empty:'許願池還是空的，來當第一個推坑的人吧！',href:'#wishform',btn:'推薦一款糞作'}));
  out.push(pool({data:RQ,h:'大狼點歌敲碗',p:'想聽大狼唱什麼？票數越高越有機會在歌回出現，唱過的歌都在<a href="#songs">歌回圖鑑</a>。',st0:'收到了',
    rank:s=>({'下次歌回':3,'練習中':2,'收到了':1,'已唱':0})[s]??1,col:{'下次歌回':'#b7f0c8','練習中':'#fff3c4','收到了':'#fff','已唱':'#d9d4ff'},
    title:x=>x.t,sub:x=>[x.a,x.note],link:x=>x.st==='已唱'&&sgSet.has(String(x.t||'').trim().toLowerCase())?'#songs':'',
    empty:'還沒有人點歌，來當第一個敲碗的人吧！',extra:(wc.songRules||[]).length?`<ul class="small" style="margin:12px 0 0;padding-left:1.2em">${wc.songRules.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'',
    href:'#songform',btn:'我想聽這首',btnStyle:'background:#ffb0b0;color:#1b1410'}));
  const u=F.ugc||{};if((u.rules||[]).length||(u.tags||[]).length)out.push(`<div class="fbox"><h3>二創與剪輯規範</h3>${(u.rules||[]).length?`<ul style="margin:0;padding-left:1.2em;line-height:1.9">${u.rules.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}${(u.tags||[]).length?`<div class="tagl">${u.tags.map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}</div>`);
  document.getElementById('fg').innerHTML=out.join('')}

{const b=document.getElementById('icscp');if(b)b.addEventListener('click',async()=>{const u=document.getElementById('icsu').textContent;try{await navigator.clipboard.writeText(u);b.textContent='✅ 已複製'}catch(e){const c=document.getElementById('icsu'),p=c.closest('p');p.hidden=false;getSelection().selectAllChildren(c);b.textContent='請複製下面選好的網址';return}setTimeout(()=>b.textContent='複製訂閱網址',3000)})}
if(/claude/i.test(location.hostname)){document.querySelectorAll('.kit a').forEach(x=>{x.removeAttribute('download');x.href='https://luoluo1030.github.io/fifth_wheel_v2/'+x.getAttribute('href')});const o=document.getElementById('offi');o.hidden=false;o.querySelector('a').href='https://luoluo1030.github.io/fifth_wheel_v2/'+location.hash}
{/* 歌回圖鑑 */
  const L=Array.isArray(SG)?SG.filter(x=>x&&x.t).map(x=>({...x,g:(x.g||[]).flatMap(t=>String(t).split(/\s+(?=[#＃])/)).map(t=>t.trim()).filter(Boolean)})):[];const LC={'中文':'#ffd23f','日文':'#ffb0b0','英文':'#b7b8ff','韓文':'#9fe0c9','台語':'#ffcf99','粵語':'#e6b3ff','其他':'#dddddd'};
  const last=r=>(r.p||[]).map(x=>x.d||'').sort().pop()||'';const cnt=r=>(r.p||[]).length;
  const hs=u=>/^https:\/\//.test(u||'');const lastL=(r,k)=>{const x=[...(r.p||[])].filter(x=>hs(x[k])).sort((a,b)=>(b.d||'').localeCompare(a.d||''))[0];return x?x[k]:''};const lastU=r=>lastL(r,'u');
  const box=document.getElementById('sgg'),q=document.getElementById('sgq2'),so=document.getElementById('sgso'),ch=document.getElementById('sgch');let lf='';
  const total=L.reduce((n,r)=>n+cnt(r),0);const lastAll=L.map(last).sort().pop()||'';
  document.getElementById('sgst').innerHTML=`<div><b>${L.length}</b><span>首歌</span></div><div><b>${total}</b><span>次演唱</span></div><div><b>${lastAll?fmt(lastAll):'—'}</b><span>最近一次歌回</span></div>`;
  const langs=[...new Set(L.map(r=>r.l||'其他'))];
  ch.innerHTML=['全部',...langs].map((x,i)=>`<button class="chip" type="button" data-l="${i?esc(x):''}" aria-pressed="${!i}">${esc(x)}</button>`).join('');
  const draw=()=>{const s=q.value.trim().toLowerCase();const k=so.value;
    const list=L.filter(r=>!lf||(r.l||'其他')===lf).filter(r=>!s||(r.t||'').toLowerCase().includes(s)||(r.a||'').toLowerCase().includes(s)||FW.romajiKey(r).includes(s.replace(/[\s'’\-]/g,''))||(r.g||[]).some(x=>x.toLowerCase().includes(s)))
      .sort(k==='n'?(a,b)=>cnt(b)-cnt(a)||last(b).localeCompare(last(a)):k==='t'?(a,b)=>(a.t||'').localeCompare(b.t||'','zh-Hant'):(a,b)=>last(b).localeCompare(last(a))||cnt(b)-cnt(a));
    document.getElementById('sgcnt').textContent=L.length?`${list.length} / ${L.length} 首`:'';
    if(!L.length){box.innerHTML='<p class="lvo" style="grid-column:1/-1">大狼的歌單還在整理中，敬請期待 🎤</p>';return}
    box.innerHTML=list.length?list.map(r=>{const u=lastU(r),c=lastL(r,'c'),i=L.indexOf(r);return `<article class="sc" style="--dc:${LC[r.l]||LC['其他']}"><button type="button" class="fw-pick" data-pick="${esc(r.id)}" data-pt="${esc(r.t+(L.some(x=>x!==r&&x.t===r.t)&&r.a?`（${r.a}）`:''))}" aria-pressed="${FW.picks.has(r.id)}">想聽</button><div class="sgrec" aria-hidden="true"></div>
      <h4><button type="button" data-sg="${i}">${esc(r.t)}</button></h4><span class="ar">${r.a?esc(r.a):'原唱未填'}${r.who&&r.who!=='諾琳'?'・'+esc(r.who)+'唱':''}</span>
      <div class="tg">${[r.l||'其他',...(r.g||[])].slice(0,4).map(x=>`<button type="button" data-t="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <div class="scm"><span class="n">🎤 唱過 ${cnt(r)} 次</span>${last(r)?`<small>最近 ${fmt(last(r))}</small>`:''}${c?`<a href="${esc(c)}" target="_blank" rel="noopener">🎬 看精華</a>`:u?`<a href="${esc(u)}" target="_blank" rel="noopener">▶ 回去聽</a>`:''}</div></article>`}).join(''):'<p>找不到這首，可能大狼還沒唱過，敲碗看看？</p>'};
  q.addEventListener('input',draw);so.addEventListener('change',draw);
  ch.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;lf=b.dataset.l;ch.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',c===b));draw()});
  const d=document.getElementById('sgd');document.getElementById('sgdx').addEventListener('click',()=>d.close());d.addEventListener('click',e=>{if(e.target===d)d.close()});
  box.addEventListener('click',e=>{const t=e.target.closest('.tg [data-t]');if(t){q.value=t.dataset.t;const lb=[...ch.querySelectorAll('[data-l]')].find(x=>x.dataset.l===t.dataset.t);if(lb){q.value='';lb.click()}else draw();return}
    const b=e.target.closest('[data-sg]');if(b)show(L[+b.dataset.sg])});
  const show=(r,day)=>{if(!r)return;const ps=[...(r.p||[])].sort((a,b)=>(b.d||'').localeCompare(a.d||''));
    document.getElementById('sgdb').innerHTML=`<h3 id="sgdt">${esc(r.t)}</h3><p style="color:var(--soft);margin:4px 0">${r.a?esc(r.a)+'・':''}${esc(r.l||'')}${(r.g||[]).length?'・'+esc(r.g.join('、')):''}</p><p><b>${ps.length>1?`有紀錄的演唱 ${ps.length} 次`:ps.length?'目前有一次演唱紀錄':'還沒有演唱紀錄'}</b></p>${ps.length?`<ol class="sg-tl">${[...ps].reverse().map((x,i,L)=>`<li${x.d===day?' class="fw-hit"':''}><b>${fmt(x.d)}</b>${L.length>1&&i===0?'<em>有紀錄的第一次</em>':''}${L.length>1&&i===L.length-1?'<em>最近一次</em>':''}${hs(x.c)||hs(x.u)?`<span class="sgln">${hs(x.c)?`<a href="${esc(x.c)}" target="_blank" rel="noopener">🎬 精華</a>`:''}${hs(x.u)?`<a href="${esc(x.u)}" target="_blank" rel="noopener">📺 VOD</a>`:''}</span>`:'<p style="color:var(--soft)">沒有公開回放，只留下日期</p>'}</li>`).join('')}</ol>`:''}${window.FWmo.song(r)}`;
    if(d.showModal)d.showModal();else d.setAttribute('open','')};
  window.FWsongs={open:(id,day)=>{if(location.hash!=='#songs')location.hash='#songs';setTimeout(()=>show(L.find(r=>r.id===id),day),200)}};
  draw()}

/* 黑膠收藏室 */
(()=>{const box=document.getElementById('vroom');if(!box)return;
  const demo=()=>{const svg=(c1,c2,t)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="300" height="300" fill="url(#g)"/><circle cx="210" cy="95" r="52" fill="rgba(255,255,255,.18)"/><text x="24" y="262" font-family="sans-serif" font-size="26" font-weight="900" fill="#fff">${t}</text></svg>`);
    return [{id:'d1',t:'示範專輯 A',sub:'《伍輪》第一季原聲帶',a:'伍輪樂團',y:'2026',lb:'猩猩唱片',fmt:'黃色彩膠',shop:'猩猩唱片行',pr:'NT$1,280',gn:'City Pop, 糞作搖滾',intro:'示範用的專輯介紹。\n可以分段寫。',abio:'示範用的樂團介紹。',who:'l',got:'2026-12-14',f:svg('#ffd23f','#e2572c','DEMO A'),col:'#e2572c',tr:['A1 開場','A2 糞作進行曲','B1 深夜歌回','B2 散場'],story:'這是示範資料，正式上線會換成真的收藏。'},
      {id:'d2',t:'示範專輯 B',a:'大狼與朋友們',y:'2024',lb:'月光',fmt:'透明藍',who:'n',col:'#3a2a7a',tr:['A1 月光','A2 小夜曲','B1 晚安']},
      {id:'d3',t:'示範專輯 C',a:'伍輪全員',y:'2025',who:'b',f:svg('#1b1410','#7a5b3a','DEMO C'),col:'#7a5b3a',fmt:'3LP 彩膠',d:[{n:'Season 1',c:'#b3261e',a:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300"><circle cx="150" cy="150" r="150" fill="#f4efe6"/><g opacity=".9"><circle cx="90" cy="100" r="55" fill="#e2572c"/><circle cx="210" cy="190" r="70" fill="#3a2a7a"/><circle cx="200" cy="80" r="30" fill="#ffd23f"/><circle cx="80" cy="220" r="40" fill="#1db9a0"/></g><circle cx="150" cy="150" r="50" fill="#1b1410"/><text x="150" y="155" text-anchor="middle" font-size="14" font-family="sans-serif" fill="#ffd23f">SIDE A</text></svg>')},{n:'Season 2・Disc 1',c:'#1f5fbf',s:svg('#1f5fbf','#0b1d3a','S2-1')},{n:'Season 2・Disc 2',c:'#e0b400',s:svg('#e0b400','#7a4b00','S2-2')}],tr:['A1 一','B1 二','C1 三','D1 四','E1 五','F1 六']}]};
  const L=(/[?&]vdemo=1/.test(location.search)?demo():(Array.isArray(VN)?VN:[])).filter(v=>v&&v.t);
  // 黑膠照片放在 GitHub Pages（Claude 網站有 512 檔上限）
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('vinyl/')?GHV+p:p;
  L.forEach(v=>{v.f=fx(v.f);v.b=fx(v.b);(v.d||[]).forEach(d=>{['a','b','s','sb'].forEach(k=>d[k]=fx(d[k]))})});
  if(!L.length){box.innerHTML='<p class="small">唱片櫃整理中，第一批收藏很快就會上架！</p>';return}
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
  const spId=u=>{const m=/\/(album|playlist|track)\/([A-Za-z0-9]{22})/.exec(u||'');return m?m[1]+'/'+m[2]:''};
  const back=(v,z)=>v.b?`<div class="fc bk" style="background-image:url('${esc(fwImg(v.b,z?'f':'t'))}')"></div>`:`<div class="fc bk"><div class="gbk"><b>${esc(v.t)}</b><span>${esc(v.a)}${v.y?'・'+esc(v.y):''}</span>${(v.tr||[]).length?`<ol>${v.tr.slice(0,20).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}${v.lb?`<span style="margin-top:auto;opacity:.6">${esc(v.lb)}</span>`:''}</div></div>`;
  const sleeve=(v,z)=>`<div class="slv">${v.f?`<div class="fc" style="background-image:url('${esc(fwImg(v.f,z?'f':'t'))}')" role="img" aria-label="${esc(v.t)} 封面"></div>`:`<div class="fc"><div class="gbk" style="background:linear-gradient(160deg,${/^#[0-9a-f]{6}$/i.test(v.col||'')?v.col:'#3b2f0c'},#111);justify-content:flex-end"><b style="font-size:1.5em">${esc(v.t)}</b><span>${esc(v.a)}</span><span style="opacity:.6">封面照片準備中</span></div></div>`}${back(v,z)}</div>`;
  box.innerHTML=`<div class="jk"><div class="rm-rack"><div class="vshelf" id="vsh">${L.map((v,i)=>`<button class="vc" type="button" data-i="${i}" aria-label="${esc(v.t)}／${esc(v.a)}">${sleeve(v)}<div class="vcap"><b>${esc(v.t)}${(v.d||[]).length>1?`<span class="lpn">${v.d.length}LP</span>`:''}</b>${v.sub?`<span class="vsub">${esc(v.sub)}</span>`:''}<span>${esc(v.a)}</span></div></button>`).join('')}</div></div>
    <div class="vctl"><button class="btn" type="button" data-v="prev" aria-label="上一張">‹</button><button class="btn" type="button" data-v="flip"><svg class="fwfl" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>翻面</button><button class="btn" type="button" data-v="next" aria-label="下一張">›</button></div></div><div id="vdet"></div>`;
  const sh=box.querySelector('#vsh'),cards=[...sh.children];let cur=0,raf=0;{const n=L.length,k=n>>1;cards.forEach((c,i)=>{c.style.order=i>=n-k?i-n:i})}
  const tilt=()=>{raf=0;const c=sh.scrollLeft+sh.clientWidth/2;let best=0,bd=1e9;cards.forEach((el,i)=>{const m=el.offsetLeft+el.offsetWidth/2,d=(m-c)/el.offsetWidth;if(Math.abs(d)<bd){bd=Math.abs(d);best=i}const k=Math.max(-1.5,Math.min(1.5,d));el.style.transform=`rotateY(${-k*32}deg) scale(${1-Math.min(1,Math.abs(k))*.14})`;el.style.zIndex=10-Math.round(Math.abs(d))});cur=best;clearTimeout(tilt.t);tilt.t=setTimeout(()=>{if(cur!==shown&&dx===null)open(cur)},260)};let shown=-1;
  sh.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(tilt)},{passive:true});addEventListener('resize',tilt);
  const go=(i,now)=>{i=(i+L.length)%L.length;const el=cards[i];sh.scrollTo({left:el.offsetLeft+el.offsetWidth/2-sh.clientWidth/2,behavior:now||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})};
  // 滑鼠拖曳（手機用原生滑動）
  let dx=null,sl=0,moved=0;
  sh.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dx=e.clientX;sl=sh.scrollLeft;moved=0;sh.classList.add('drag')});
  addEventListener('pointermove',e=>{if(dx===null)return;moved=Math.max(moved,Math.abs(e.clientX-dx));sh.scrollLeft=sl-(e.clientX-dx)});
  addEventListener('pointerup',()=>{if(dx===null)return;dx=null;sh.classList.remove('drag');go(cur)});
  const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'';
  const face=(v,d,k,n)=>{const im=d[k];return `<div class="lbl l${k}${im?' full':''}"><div class="lbi" style="${im?`background-image:url('${esc(fwImg(im,'f'))}')`:`background-color:${hex(v.col)||'#c33'}`}">${im?'':`${esc(v.t)}<br>${n}`}</div></div>`};
  const discHtml=(v,n)=>{const D=(v.d&&v.d.length?v.d:[{}]),d=D[n]||{},s1='ACE'[n]||'A',s2='BDF'[n]||'B';
    return `<div class="disc ds-${FW.discStyle(v,d)}" style="--vc:${hex(d.c)||'#141414'}"><div class="grv"></div><i class="fw-ds" aria-hidden="true"></i><div class="dsk">${face(v,d,'a',s1+' 面')}${face(v,d,'b',s2+' 面')}</div></div>`};
  const slvOf=(v,n)=>{const d=(v.d||[])[n]||{};return d.s?{...v,f:d.s,b:d.sb||''}:v};
  const open=i=>{shown=i;const v=L[i],id=spId(v.sp),det=box.querySelector('#vdet'),D=(v.d&&v.d.length?v.d:[{}]);let n=0,side=0;
    det.innerHTML=`<div class="vdet"><div class="vstage">${discHtml(v,0)}${sleeve(slvOf(v,0),1)}</div><div class="rm-ledge" aria-hidden="true"><i class="p1"></i><i class="p2"></i><i class="p3"></i><i class="p4"></i></div>
      <div class="vdtab">${D.length>1?D.map((_,k)=>`<button class="btn" type="button" data-dn="${k}" aria-pressed="${k===0}">${esc(D[k].n||`第 ${k+1} 張`)}</button>`).join(''):''}<button class="btn" type="button" data-side><svg class="fwfl" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>翻到 B 面</button></div>
      <div class="rm-paper"><div class="vinfo"><div><h3 style="margin:0 0 4px;font-size:clamp(24px,3vw,32px)">${esc(v.t)}</h3>${v.sub?`<p style="margin:0 0 4px;font-weight:700">${esc(v.sub)}</p>`:''}<p style="margin:0 0 10px;color:var(--soft)">${esc(v.a)}</p>${v.gn?`<div class="vgn">${String(v.gn).split(/[,，、]/).map(x=>x.trim()).filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}
        <dl>${[['發行',v.y],['唱片公司',v.lb],['版本',v.fmt],['黑膠',D.length>1?D.length+' 張':''],['收藏者',WN[v.who]],['入手日',v.got]].filter(x=>x[1]).map(([k,x])=>`<dt>${k}</dt><dd>${esc(x)}</dd>`).join('')}</dl>${window.FWmo.lp(v)}</div>
        ${(v.tr||[]).length?`<div><h4 style="margin:0 0 8px">曲目</h4><ol>${v.tr.map(x=>`<li${window.FWmo.isTk(v,x)?' class="mo-pick"':''}>${esc(x)}${window.FWmo.isTk(v,x)?'<em>私心推薦</em>':''}</li>`).join('')}</ol></div>`:''}</div>
      ${v.intro||v.abio?`<div class="vinfo" style="margin-top:22px">${v.intro?`<div><h4 style="margin:0 0 8px">專輯介紹</h4><p class="vtx">${esc(v.intro)}</p></div>`:''}${v.abio?`<div><h4 style="margin:0 0 8px">關於 ${esc(v.a)}</h4><p class="vtx">${esc(v.abio)}</p></div>`:''}</div>`:''}
      ${id.startsWith('playlist/')?`<p class="small" style="margin:18px 0 -8px">※ Spotify 上未上架同名專輯，以播放清單展示</p>`:''}
      ${id?`<button class="fwpl vsp" type="button" data-spplay="${esc(id)}" data-t="${esc(v.t)}"><span class="fwpb"><b>▶ 用 Spotify 試聽</b><small>點了才會連到 Spotify</small></span></button>`:''}</div></div>`;
    window.FWrel?.afterVinyl(v,det);window.FW4?.vinyl(v,det);FW.sfx('slide');
    const stage=det.querySelector('.vstage'),sb=det.querySelector('[data-side]');
    const slide=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>stage.querySelector('.disc').classList.add('out')));
    const sideLbl=()=>{const s1='ACE'[n]||'A',s2='BDF'[n]||'B';sb.innerHTML='<svg class="fwfl" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>翻到 '+(side?s1:s2)+' 面'};
    // 換面／換張：先滑回封套，在裡面換好，再抽出來
    let busy=false;const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const swap=fn=>{const n0=n;if(busy)return;busy=true;const d=stage.querySelector('.disc');d.classList.remove('out');d.classList.add('back');
      setTimeout(()=>{fn();stage.querySelector('.disc').outerHTML=discHtml(v,n);if(n!==n0)stage.querySelector('.slv').outerHTML=sleeve(slvOf(v,n),1);if(side)stage.querySelector('.dsk').classList.add('fl');sideLbl();slide();setTimeout(()=>busy=false,RM?0:1100)},RM?0:560)};
    det.querySelector('.vdtab').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
      if(t.hasAttribute('data-side')){swap(()=>{side^=1});return}
      const k=+t.dataset.dn;if(k===n)return;det.querySelectorAll('[data-dn]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.dn===k));
      swap(()=>{n=k;side=0})});
    sideLbl();slide()};
  {let w=0;new ResizeObserver(()=>{const n=sh.clientWidth;if(n===w||!n)return;w=n;if(shown>=0){go(shown,1);tilt()}}).observe(sh)}
  sh.addEventListener('click',e=>{const c=e.target.closest('.vc');if(!c||moved>6){moved=0;return}const i=+c.dataset.i;if(i!==cur)go(i)});
  box.querySelector('.vctl').addEventListener('click',e=>{const a=e.target.closest('[data-v]');if(!a)return;const v=a.dataset.v;
    if(v==='prev')go(cur-1);else if(v==='next')go(cur+1);else if(v==='flip')cards[cur].querySelector('.slv').classList.toggle('flip')});
  sh.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){go(cur+1);e.preventDefault()}if(e.key==='ArrowLeft'){go(cur-1);e.preventDefault()}});
  let want=-1;const show=()=>{const i=want;want=-1;if(i>=0)open(i);go(Math.max(0,i),1);if(i<0||sh.clientWidth)tilt()};
  window.FWvinylAt=v=>{want=L.indexOf(v);if(want<0)return;if(location.hash==='#vinyl')show();else location.hash='#vinyl'};
  const once=()=>{if(location.hash==='#vinyl'){setTimeout(show,60)}};addEventListener('hashchange',once);once();
})();
/* Phase 1：手機底部選單（目前位置、開台紅點、快速搜尋） */
(()=>{const bar=document.getElementById('fwtab');if(!bar)return;
  const GRP={home:['home','','annsec','intro','wkblk'],live:['schedule','live','multi','clips','show'],dex:['museum','games','games-done','games-roll','games-tomb','kuso','songs','vinyl','cards','closet','gear','books','films','fanart','posters','timeline','toys','want','treasure','pets']};
  const cur=()=>{const h=location.hash.slice(1);const k=h.startsWith('pet/')?'dex':Object.keys(GRP).find(k=>GRP[k].includes(h))??'';
    bar.querySelectorAll('a').forEach(a=>a.dataset.tab===k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))};
  addEventListener('hashchange',cur);cur();
  bar.querySelector('[data-search]').addEventListener('click',()=>setTimeout(()=>{const q=document.getElementById('q');q?.focus();q?.scrollIntoView({block:'center'})},60));
  document.addEventListener('twitch',e=>{const st=e.detail?.st??{};bar.querySelector('.fw-dot').hidden=!Object.values(st).some(Boolean)});
})();
/* Phase 1：預測性預載：游標停在導覽項目 150ms 以上，背景先載入該頁會用到的資料 */
(()=>{const done=new Set();const pf=href=>{const l=document.createElement('link');l.rel='prefetch';l.href=href;document.head.append(l)};
  const img=srcs=>srcs.filter(Boolean).slice(0,12).forEach(u=>{const i=new Image();i.decoding='async';i.src=u});
  const recent=()=>[...G].sort((a,b)=>(b.w||0)-(a.w||0)||String(b.last).localeCompare(String(a.last))).filter(g=>CV.has(g.id)).slice(0,12).map(g=>`covers/${g.id}_thumb_400w.webp`);
  const JOB={
    games:()=>img(recent()),kuso:()=>img(recent()),'games-done':()=>img(recent()),
    vinyl:()=>img(VN.map(v=>v?.f)),
    pets:()=>img(PETS.map(p=>p?.cover).filter(u=>/^pets\//.test(u||''))),
    museum:()=>pf('museum/index.html?embed=1'),   // 要和頁面裡 iframe 的網址一樣，不然會下載兩次
    spotify:()=>{if(!window.__fwSp)window.__fwSp=fetch(SPW,{cache:'no-store'}).catch(()=>null)}};
  let t=null;
  const arm=e=>{const a=e.target.closest?.('a[href^="#"]');if(!a)return;const k=a.getAttribute('href').slice(1);if(!JOB[k]||done.has(k))return;
    clearTimeout(t);t=setTimeout(()=>{done.add(k);try{JOB[k]()}catch(x){}},150)};
  const disarm=()=>clearTimeout(t);
  for(const el of [document.getElementById('mainnav'),document.getElementById('fwtab')]){el?.addEventListener('pointerover',arm);el?.addEventListener('pointerout',disarm);el?.addEventListener('focusin',arm)}
})();
/* Phase 2：跨模組關聯（遊戲 ↔ 黑膠） */
window.FWrel=(()=>{const ALL=[...G,...G2];const seen=new Set();const games=ALL.filter(g=>!seen.has(g.id)&&seen.add(g.id));
  const vText=v=>[v.t,v.sub,v.a,v.franchise].filter(Boolean);const gText=g=>[g.n,g.franchise].filter(Boolean);
  const top=(list,score,n=4)=>list.map(x=>[x,score(x)]).filter(x=>x[1]>=4).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
  const vCard=v=>{const i=VN.indexOf(v);return `<a href="#vinyl" data-fwv="${i}"><img ${fwImgA(esc(v.f||''),'120px')} alt="" loading="lazy" decoding="async">${esc(v.t)}<small>${esc(v.a||'')}</small></a>`};
  const gCard=g=>`<a href="#games" data-fwg="${esc(g.n)}">${CV.has(g.id)?`<img class="wide" src="covers/${g.id}_thumb_400w.webp" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='covers/${g.id}.jpg'">`:''}${esc(g.n)}</a>`;
  document.addEventListener('click',e=>{const a=e.target.closest('[data-fwg]');if(a){const q=document.getElementById('q');q.value=a.dataset.fwg;q.dispatchEvent(new Event('input'));document.getElementById('rvd')?.close?.()}
    const b=e.target.closest('[data-fwv]');if(b){document.getElementById('rvd')?.close?.();window.FWvinylAt?.(VN[+b.dataset.fwv])}});
  // 動畫 ↔ 原聲帶：片名（中文或原文，4 個字以上）整段出現在唱片名或副標才算，不猜
  const nz=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');const same=(f,v)=>{const t=nz([v.t,v.sub].join('|'));return [f.n,f.on].map(nz).some(n=>n.length>=4&&t.includes(n))};
  const flms=()=>typeof FM!=='undefined'&&Array.isArray(FM)?FM.filter(f=>f&&f.n):[];
  document.addEventListener('click',e=>{const b=e.target.closest('[data-fwf]');if(b){e.preventDefault();location.hash='#films';setTimeout(()=>window.FWfilms?.open(b.dataset.fwf),150)}});
  return{
    forFilm(f){const L=VN.filter(v=>v&&v.t&&same(f,v)).slice(0,4);return L.length?`<div class="fw-rel"><h4>💿 館裡的原聲帶</h4><div class="fw-relg">${L.map(vCard).join('')}</div></div>`:''},
    forGame(g){const L=top(VN,v=>FW.relScore(gText(g),vText(v)));return L.length?`<div class="fw-rel"><h4>💿 相關黑膠原聲帶</h4><div class="fw-relg">${L.map(vCard).join('')}</div></div>`:''},
    afterVinyl(v,det){const L=top(games,g=>FW.relScore(vText(v),gText(g)));const box=det.querySelector('.vdet');if(!box)return;const fl=flms().filter(f=>same(f,v)).slice(0,4);
      {const a=window.FWask?.('vinyl',v.id);if(a)box.insertAdjacentHTML('beforeend',`<p>${a}</p>`)}
      if(fl.length)box.insertAdjacentHTML('beforeend',`<div class="fw-rel"><h4>🎞 相關動畫與影集</h4><div class="fw-relg">${fl.map(f=>`<a href="#films" data-fwf="${esc(f.id)}">${f.img?`<img class="poster" ${fwImgA(esc(f.img),'120px')} alt="" loading="lazy" decoding="async">`:''}${esc(f.n)}<small>${esc(f.sea||'')}</small></a>`).join('')}</div></div>`);
      if(L.length)box.insertAdjacentHTML('beforeend',`<div class="fw-rel"><h4>🎮 相關遊戲</h4><div class="fw-relg">${L.map(gCard).join('')}</div></div>`)}}})();
document.addEventListener('click',e=>{const b=e.target.closest('.fw-crk');if(!b)return;const on=FW.crackle.toggle();document.querySelectorAll('.fw-crk').forEach(x=>x.setAttribute('aria-pressed',on))});
/* Phase 2：介面音效開關、導覽點擊音效 */
document.addEventListener('click',e=>{if(e.target.closest('[data-sfx]')){FW.sfxToggle();return}if(e.target.closest('#mainnav a,#fwtab a,.ptabs a'))FW.sfx('tick')});FW.sfxSync();
/* Phase 2：點歌清單與動物夥伴小卡 */
FW.picks.fix(typeof SG!=='undefined'&&Array.isArray(SG)?SG:[]);FW.picks.bar();
{const pp=document.getElementById('petp');if(pp){const add=()=>{const h=location.hash;if(!h.startsWith('#pet/'))return;const id=decodeURIComponent(h.slice(5));const p=PETS.find(x=>x.id===id);const hero=pp.querySelector('.pthero');
  if(!p||!hero||pp.querySelector(`.fw-pet[data-pet="${CSS.escape(p.id)}"]`))return;pp.querySelectorAll('.fw-pet').forEach(x=>x.remove());hero.insertAdjacentHTML('afterend',FW.petCard(p))};
  new MutationObserver(add).observe(pp,{childList:true,subtree:true});addEventListener('hashchange',()=>setTimeout(add,0));add()}}
/* Phase 2：Spotify 雙人歌單（全站常駐播放）＋離線時降級為伍輪精選推薦 */
{const PL={luoluo:{name:'🦍 珞珞的深夜歌單',url:'https://open.spotify.com/playlist/7klLKCiKWiue9x5SHajepf'},noreen:{name:'🐺 諾琳的活力歌單',url:'https://open.spotify.com/playlist/270Tt0YzqKiBvDPmBASJgd'}}; // 歌單網址填在這裡（open.spotify.com/playlist/...）
  const spid=u=>{const m=/\/(album|playlist|track)\/([A-Za-z0-9]{22})/.exec(u||'');return m?m[1]+'/'+m[2]:''};
  const picks=()=>{const L=VN.filter(v=>spid(v.sp));for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L.slice(0,3)};
  const play=(id,title)=>{let b=document.getElementById('fw-bgm');if(!b){b=document.createElement('aside');b.id='fw-bgm';b.className='fw-bgm';b.setAttribute('aria-label','背景音樂');document.body.append(b)}
    b.classList.remove('min');b.innerHTML=`<header><span>🎧 ${esc(title)}</span><span><button class="btn" type="button" data-bgm="min">收合</button> <button class="btn" type="button" data-bgm="x" aria-label="關閉背景音樂">✕</button></span></header><iframe title="Spotify：${esc(title)}" src="https://open.spotify.com/embed/${id}?utm_source=generator" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;FW.sfx('tune')};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-bgm]');if(b){const box=document.getElementById('fw-bgm');if(b.dataset.bgm==='x')box?.remove();else{box.classList.toggle('min');b.textContent=box.classList.contains('min')?'展開':'收合'}return}
    const p=e.target.closest('[data-bgmplay]');if(p)play(p.dataset.bgmplay,p.dataset.title)});
  window.FWPL=Object.fromEntries(Object.entries(PL).map(([k,o])=>[k,{id:spid(o.url),name:o.name}]).filter(x=>x[1].id));
  window.FWspPicks=()=>picks().map(v=>({id:spid(v.sp),t:v.t,a:v.a||'',f:v.f||'',d:v.d?.[0]?.a||'',c:v.d?.[0]?.c||''}))}
/* Phase 3.1：開台接管首頁（聊天室折疊面板＋收合直播，收合狀態記在 sessionStorage） */
{const hero=document.getElementById('home'),box=document.getElementById('fwto'),inf=document.getElementById('fwtoi'),cb=document.getElementById('fwtoc');
  const CHS=[['luoluo1030','🦍 珞珞'],['noreen_cani','🐺 諾琳']],K='fw-takeover-off',H=location.hostname,CAN=!/claude/i.test(H);
  let st={},chat='';
  const off=()=>{try{return sessionStorage.getItem(K)==='1'}catch(e){return false}};
  const setOff=v=>{try{v?sessionStorage.setItem(K,'1'):sessionStorage.removeItem(K)}catch(e){}};
  const draw=()=>{const L=CHS.filter(c=>st[c[0]]),o=off()&&L.length>0;box.hidden=!L.length;hero.classList.toggle('fw-to-off',o);
    hero.querySelectorAll('.scene iframe').forEach(f=>{if(o){if(!f.dataset.src){f.dataset.src=f.src;f.src='about:blank'}}else if(f.dataset.src){f.src=f.dataset.src;delete f.dataset.src}});
    if(chat&&(!st[chat]||o))chat='';
    if(!L.length){inf.innerHTML='';cb.innerHTML='';return}
    inf.innerHTML=`<div class="fw-toh"><b>🔴 ${L.map(c=>c[1]).join('、')} 正在直播</b><span>${o
      ?'<button class="btn p" type="button" data-to="on">▶ 展開直播</button>'
      :L.map(c=>`<button class="btn" type="button" data-to="chat" data-c="${c[0]}" aria-expanded="${chat===c[0]}">💬 ${chat===c[0]?'收起':'打開'}${L.length>1?c[1].slice(2)+'的':''}聊天室</button>`).join('')+'<button class="btn" type="button" data-to="off">收合直播，回到一般首頁</button>'}</span></div>`;
    const u=chat&&CAN?`https://www.twitch.tv/embed/${chat}/chat?parent=${H}${matchMedia('(prefers-color-scheme: dark)').matches?'&darkpopout':''}`:'';
    if(cb.dataset.u!==u){cb.dataset.u=u;cb.innerHTML=u?`<iframe src="${u}" title="Twitch 聊天室"></iframe>`:''}};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-to]');if(!b)return;const a=b.dataset.to;
    if(a==='off')setOff(true);else if(a==='on')setOff(false);else chat=chat===b.dataset.c?'':b.dataset.c;draw()});
  document.addEventListener('twitch',e=>{st=e.detail?.st||{};draw()});if(window.__tw){st=window.__tw.st||{};draw()}}
/* Phase 3.1：休假充電模式（首頁、週表換成旅行明信片＋回歸倒數，推薦區換成補檔片單） */
{const rc=document.getElementById('fwrc'),rcb=document.getElementById('fwrcb'),rc2=document.getElementById('fwrc2');
  const card=m=>{const n=FW.live.daysLeft(m.return_date);
    return `<div class="fw-pc"><div class="fw-pci"${m.postcard_image?` style="background-image:url('${esc(m.postcard_image)}')"`:''}><span>✈ FIFTH WHEEL</span></div><div class="fw-pct"><p class="fw-stamp">休台中</p><h2>${esc(m.title||'伍輪休假充電中')}</h2>${m.message?`<p>${esc(m.message)}</p>`:''}${n==null?'':`<p class="fw-cd">${n===0?'<b>今天</b>回來開台！':`預計 <b>${n}</b> 天後回來`}<small>${esc(m.return_date.slice(0,10))}</small></p>`}</div></div>`};
  const vods=()=>{const L=HL.filter(c=>/^https?:\/\//.test(c?.url||'')).slice(0,6);
    return L.length?`<h3>📼 休台精選補檔片單</h3><div class="fw-vod">${L.map(c=>`<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)}<small>${esc(c.quip||'')}</small></a>`).join('')}</div>`
      :'<p><a class="btn p" href="#clips">去看精華片段 🎬</a></p>'};
  const set=d=>{const m=d?.recharge_mode,on=!!m?.active;rc.hidden=!on;rc2.hidden=!on;
    ['intro','wkblk'].forEach(id=>document.getElementById(id)?.classList.toggle('fw-rc-hide',on));
    if(on){rcb.innerHTML=card(m)+vods();rc2.innerHTML=card(m)}else{rcb.innerHTML='';rc2.innerHTML=''}};
  if(FW.live.on())FW.live.subscribe(set,120000,()=>document.getElementById('home')?.classList.contains('on')||location.hash==='#schedule')}
/* Phase 3.3：場控遙控頁（?ctl=1 或 /obs/control/）。後台是 Claude 頁面，不能直接連 Worker，所以按鈕放在網站上；密碼只存在這台裝置 */
{const q=new URLSearchParams(location.search);if(q.get('ctl')==='1'){
  document.documentElement.classList.add('fw-ctl');const o=document.createElement('main');o.id='fwctl';document.body.append(o);
  const TK='fw-live-token';const tok=()=>{try{return localStorage.getItem(TK)||''}catch(e){return''}};let D=null,busy=false;
  o.innerHTML=`<h1>🎛 伍輪場控遙控器</h1><p class="fw-ctlst">休假模式、Steam 資料和短網址都在這裡設定。</p>
  <form id="fwctok"><label>管理員密碼（Worker 的 ADMIN_TOKEN，只存在這台裝置）<input name="t" type="password" autocomplete="off"></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn p">存在這台裝置</button><button class="btn" type="button" data-ctlout>登出這台裝置</button></div><p class="fw-ctlst" id="fwctst"></p></form>
  <h2>🧳 休假／旅行模式（需要管理員密碼）</h2><form id="fwcrc">
    <label class="fw-chk"><input type="checkbox" name="on" style="width:22px;height:22px"> 開啟休假模式（首頁與週表換成旅行明信片）</label>
    <label>標題<input name="title" maxlength="60" placeholder="例如：伍輪充電旅行中"></label>
    <label>給觀眾的話<textarea name="msg" maxlength="400" rows="2"></textarea></label>
    <label>預計回歸日期<input name="ret" type="date"></label>
    <label>明信片圖片網址（選填，https://）<input name="img" type="url"></label>
    <button class="btn p">存檔並切換</button></form>`;
  const st=(t,ok)=>{const e=document.getElementById('fwctst');e.textContent=t;e.className='fw-ctlst '+(ok?'fw-ctlok':'fw-ctlerr')};
  const fill=()=>{if(!D){st(FW.live.on()?'連不到直播小工具 Worker，稍後再試。':'還沒設定 Worker 網址。',false);return}
    if(/^連不到/.test(document.getElementById('fwctst').textContent))st('',true);
    const r=document.getElementById('fwcrc'),m=D.recharge_mode;if(!r.contains(document.activeElement)){r.on.checked=m.active;r.elements.title.value=m.title;r.msg.value=m.message;r.ret.value=(m.return_date||'').slice(0,10);r.img.value=m.postcard_image||''}};
  const post=async b=>{if(busy)return null;if(!tok()&&!FW.mock){st('請先輸入密碼',false);return null}busy=true;
    try{D=await FW.live.post(b,tok());fill();st('已更新 ✓',true);return D}catch(e){st(e.message||'更新失敗',false);return null}finally{busy=false}};
  o.addEventListener('click',e=>{
    if(e.target.closest('[data-ctlout]')){try{localStorage.removeItem(TK)}catch(x){}st('已登出這台裝置',true)}});
  o.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
    if(f.id==='fwctok'){try{localStorage.setItem(TK,f.t.value.trim())}catch(x){}f.t.value='';st(tok()?'密碼已存在這台裝置':'沒有存到密碼（瀏覽器可能封鎖了儲存）',!!tok());return}
    if(f.id==='fwcrc'){const img=f.img.value.trim();if(img&&!/^https:\/\//.test(img)){st('明信片圖片要是 https:// 開頭',false);return}
      post({op:'set',patch:{recharge_mode:{active:f.on.checked,title:f.elements.title.value.trim(),message:f.msg.value.trim(),return_date:f.ret.value||null,postcard_image:img||null}}})}});
  if(!tok()&&!FW.mock)st('第一次使用請先輸入密碼',false);
  FW.live.subscribe(d=>{if(!busy){D=d;fill()}},4000)}}
/* Phase 3.3：OBS 透明頁（?obs=now-playing｜schedule-ticker，也可以用 /obs/xxx/ 路徑） */
{const q=new URLSearchParams(location.search),k=q.get('obs');
  if(['now-playing','schedule-ticker'].includes(k)){
    document.documentElement.classList.add('fw-obs');const o=document.createElement('div');o.id='fwobs';o.className='fw-obs-'+k;document.body.append(o);
    if(k==='now-playing'){const who=q.get('who');const nm=who==='nor'?'諾琳':who==='luo'?'珞珞':'';
      const t=async()=>{try{const d=await(await fetch(SPW,{cache:'no-store'})).json();
        o.innerHTML=(d.people||[]).filter(p=>p?.ok&&p.now&&(!nm||p.who===nm)).map(p=>`<div class="fw-np">${p.now.img?`<img src="${esc(p.now.img)}" alt="">`:''}<span><small>🎧 ${esc(p.who)} 正在聽</small><b>${esc(p.now.name)}</b><i>${esc(p.now.artist||'')}</i></span></div>`).join('')}catch(e){o.innerHTML=''}};
      t();setInterval(t,20000)}
    if(k==='schedule-ticker'){const items=[];
      for(let i=0;i<7;i++){const d=(wd+i)%7;SCH.filter(r=>r.d===d&&r.who&&r.st!=='cancel').sort((a,b)=>tmin(a.t)-tmin(b.t)).forEach(r=>items.push(`${i===0?'今天':i===1?'明天':'週'+DN[r.d]} ${r.st==='tbd'?'時間未定':r.t}・${whoName(r.who)}：${r.g}`))}
      const draw=d=>{const m=d?.recharge_mode;const L=m?.active?[`${m.title||'伍輪休假充電中'}${m.return_date?`・${m.return_date.slice(0,10)} 回來`:''}`]:items.length?items:[SCHST.st==='off'?'伍輪這週休假中':SCHST.st==='unpub'?'這週的週表還沒公布，敬請期待！':'這週還沒排開台，敬請期待！'];
        const txt=L.join('　✦　');o.innerHTML=`<div class="fw-tk"><span>📅 伍輪週表</span><div><p style="--d:${Math.max(15,txt.length*0.35)}s">${esc(txt)}</p></div></div>`};
      draw(null);if(FW.live.on())FW.live.subscribe(draw,60000)}}}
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

  /* ---------- 4.2 默契大考驗 ---------- */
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
  const RANK=[[10,'伍輪靈魂伴侶'],[8,'資深車手'],[6,'默契及格'],[3,'見習乘客'],[0,'剛上車的新朋友']];
  const rankOf=n=>RANK.find(r=>n>=r[0])[1];
  FW.ren.quiz=[({n,d,id})=>{const[c,x]=FW.cardBase(1080,1080,'伍輪默契大考驗');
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
        if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:'伍輪默契大考驗',url:u.href});return}catch(e){if(e?.name==='AbortError')return}}copy(u.href,b,'✅ 考卷連結已複製');return}
      if(b.dataset.q==='card'){const n=+box.dataset.score||0;FW.give(b,'quiz',ymd+'-'+n,`默契大考驗 ${n} 分`,{n,d:ymd,id:FW.pass.get().id},FW.fname('默契測驗',n+'分'))}});
    box.addEventListener('change',e=>{if(e.target.matches('[data-qauto]'))auto=e.target.checked});
    // 去展館看答案時留一顆「回到考卷」，考卷還在原本那一頁
    const ret=()=>{document.getElementById('fw-qret')?.remove();const b=document.createElement('button');b.id='fw-qret';b.type='button';b.className='btn p';b.textContent='回到考卷';b.onclick=()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='#fans';setTimeout(()=>window.FWshop?.('quiz'),250);b.remove()};document.body.append(b);
      setTimeout(()=>addEventListener('hashchange',function f(){if(location.hash==='#fans'){b.remove();removeEventListener('hashchange',f)}}),600)};
    from=qRead(new URLSearchParams(location.search).get('quiz'));
    box.innerHTML=from?.L.length?`<p><b>朋友傳來一份考卷，共 ${from.L.length} 題。</b>你們的題目和順序一樣，考完再比分數。</p>${from.lost?`<p class="small">有 ${from.lost} 題的館藏已經撤下，所以少了幾題。</p>`:''}<p class="fw-act"><button class="btn p" type="button" data-q="from">開始作答</button><button class="btn" type="button" data-q="start">改考隨機題目</button></p>`:
      `<p>10 題隨機出題，題目來自黑膠、遊戲圖鑑、歌回和動物夥伴。考完可以下載成績卡，也可以把同一份考卷傳給朋友。</p><p class="fw-act"><button class="btn p" type="button" data-q="start">開始測驗</button></p>${hisHTML()}`;
    if(from?.L.length&&location.hash==='#fans')addEventListener('load',()=>setTimeout(()=>window.FWshop?.('quiz'),300))};

  /* ---------- 4.2 粉絲護照 ---------- */
  // 館藏數量：收藏成就用來判斷現在拿不拿得到
  // 有些館的資料排在這支後面才載入，所以每次畫護照時再數
  const count=()=>{const c=f=>{try{const v=f();return Array.isArray(v)?v.filter(Boolean).length:undefined}catch(e){}};
    FW.have={vinyl:c(()=>VN),books:c(()=>BK),pets:c(()=>PETS),treasure:c(()=>EA),gear:c(()=>GR),model:c(()=>TS.filter(t=>t?.glb)),films:c(()=>FM)}}
  let ptab=0;const PORD=[2,5,8,0,1,3,6,4,7];   // 翻頁的順序；代號別的地方會用到，不要改
  addEventListener('DOMContentLoaded',()=>pass());
  const GO=(k,p,c)=>{if(c?.need){const a=c.need()-FW.pass.count(c.c,p);return [`還差 ${a} 件，去看看`,'#'+c.h]}const m=k.match(/^(day|vin|wish|quiz)(\d+)$/);if(k==='grid')return ['去做九宮格','grid'];if(!m)return null;
    if(m[1]==='quiz')return [p.quiz?`最高 ${p.quiz} 分，再挑戰`:'去測驗','quiz'];const a=m[2]-{day:p.days.length,vin:p.vinyl.length,wish:p.wish}[m[1]];
    return m[1]==='day'?[`還差 ${a} 天`]:m[1]==='vin'?[`還差 ${a} 張，去看唱片`,'#vinyl']:[`還差 ${a} 次，去許願`,'#wishform']};
  const pass=()=>{const box=$('fw4ps');if(!box)return;count();const p=FW.pass.get();const all=FW.pass.badges(p),bs=all.filter(b=>ptab===6?b.hid:ptab===3?b.lim:!b.lim&&!b.hid&&!!b.need===(ptab===1)),n=f=>{const L=all.filter(f);return `${L.filter(b=>b.on).length} / ${L.length}`};
    const cv=FW.pass.coverAt(p);document.querySelectorAll('[data-pcv]').forEach(i=>{const u=`assets/shop/pc${cv}.webp`;if(i.getAttribute('src')!==u)i.src=u});box.closest('.fbox').style.setProperty('--po',`url(../assets/shop/po${cv}.webp)`);box.closest('.fbox').style.setProperty('--pm',`url(../assets/shop/pm${cv}.webp)`);
    const covers=()=>`<div class="fw-cvs" role="group" aria-label="護照封面">${FW.pass.covers.map(([t,d],i)=>{const ok=p.days.length>=d;return `<button type="button" data-cvp="${i}" aria-pressed="${i===cv}"${ok?'':' disabled'}><img src="assets/shop/pc${i}.webp" alt="" width="180" height="226" loading="lazy"><b>${t}</b><small>${ok?(i===cv?'使用中':'點一下換上'):`來訪滿 ${d} 天，還差 ${d-p.days.length} 天`}</small></button>`}).join('')}</div>`;
    const ti=(t,h)=>new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',...(h?{hour:'2-digit',minute:'2-digit',hour12:false}:{})}).format(t);
    const lims=()=>`<div class="lm-n"><p>在下面的時間打開網站就會蓋章，每年一枚（台灣時間）。</p><ul>${FW.pass.lims().filter(x=>x.y).sort((a,b)=>a.from-b.from).map(x=>{const h=x.k==='last',a=ti(x.from,h),b=ti(h?x.to:x.to-1,h);return `<li><b>${x.y} ${x.n}</b><span>${a===b?a:a+' 到 '+b}</span>${x.now?'<em>現在</em>':''}</li>`}).join('')}</ul></div>`;
    box.innerHTML=`<div class="fw-pp"><div><small>護照號碼</small><b>${esc(p.id)}</b></div><div><small>來訪</small><b>${p.days.length} 天</b></div><div><small>測驗最高</small><b>${p.quiz} 分</b></div><div><small>看過唱片</small><b>${p.vinyl.length} 張</b></div><div><small>推坑</small><b>${p.wish} 次</b></div></div>${ptab===4?'':window.FWframe?.mini(p)||''}
      <div class="fw-qn fw-ptb" role="group" aria-label="護照右頁">${PORD.map(i=>`<button type="button" data-ptab="${i}" aria-pressed="${i===ptab}">${['徽章','收藏成就','換封面','限定章','展示框','入館紀錄','隱藏成就','館長留言','展館印章'][i]}<small>${[()=>n(b=>!b.need&&!b.lim&&!b.hid),()=>n(b=>b.need),()=>'',()=>all.filter(b=>b.lim).length+' 枚',()=>'',()=>p.days.length+' 天',()=>n(b=>b.hid),()=>'',()=>window.FWbook?.halls(p)||''][i]()}</small></button>`).join('')}</div><div class="fw-pgr"><button type="button" class="btn" data-pgo="-1"${ptab===PORD[0]?' disabled':''}>‹ 上一頁</button><span aria-live="polite">第 ${PORD.indexOf(ptab)+1} 頁，共 ${PORD.length} 頁</span><button type="button" class="btn" data-pgo="1"${ptab===PORD[PORD.length-1]?' disabled':''}>下一頁 ›</button></div>${ptab===2?covers():ptab===4?window.FWframe?.ui(p)||'':ptab===5||ptab>6?window.FWbook?.page(ptab,p)||'':''}<div class="fw-bdg"${[2,4,5,7,8].includes(ptab)?' hidden':''}>${bs.map(b=>{const g=b.on?null:GO(b.k,p,b),h=`<i${b.on?` class="${b.hid?'m4':b.lim?'m3':b.need?'m2':'m1'}" style="--m:${b.m}"`:''}>${b.on?b.i:'🔒'}</i>${b.hid&&!b.on?'還沒發現':esc(b.t)}<small>${esc(b.d)}</small>${g?`<small class="fw-bgn">${g[0]}</small>`:b.on?`<small class="fw-bgn">${b.at?b.at.replace(/-/g,'/')+' 拿到':'日期未記錄'}</small>`:''}`;
        return `<span class="${b.on?'on':''}" title="${esc(b.d)}">${g&&g[1]?g[1][0]==='#'?`<a class="fw-bgo" href="${g[1]}">${h}</a>`:`<button class="fw-bgo" type="button" data-pg="${g[1]}">${h}</button>`:b.on?`<button class="fw-bgo" type="button" data-bdk="${b.k}">${h}</button>`:h}</span>`}).join('')}${ptab===3?lims():''}</div>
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
    v.innerHTML=`<table><tr><th></th><th>這台</th><th>匯入的</th><th>合併後</th></tr>${[['來訪天數',p=>p.days.length],['測驗最高',p=>p.quiz],['看過唱片',p=>p.vinyl.length],['推坑次數',p=>p.wish],['徽章',cnt],['紀念品',p=>Object.keys(p.kp.s).length],['時光膠囊',p=>Object.values(p.kp.c).filter(c=>!c.x).length]].map(([l,f])=>`<tr><th>${l}</th><td>${f(r.cur)}</td><td>${f(r.inc)}</td><td><b>${f(n)}</b></td></tr>`).join('')}</table>
      ${r.idok&&r.inc.id!==r.cur.id?`<fieldset><legend>合併後用哪個護照號碼</legend><label><input type="radio" name="ipid" value="cur" checked> 這台的 ${esc(r.cur.id)}</label><label><input type="radio" name="ipid" value="inc"> 匯入的 ${esc(r.inc.id)}</label></fieldset>`:''}<p class="fw-act"><button class="btn p" type="button" data-ipok>合併進這台</button></p>`};
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-ps]');if(!b)return;const k=b.dataset.ps;
    if(k==='exp')copy(FW.pass.exp(),b,'✅ 代碼已複製');
    if(k==='imp')impDlg();
    if(k==='file'){FW.saveBlob(new Blob([FW.pass.exp()],{type:'text/plain'}),FW.fname('護照備份',FW.pass.get().id).replace(/png$/,'txt'));FW.shareSay(b,'saved')}
    if(k==='undo'){const ok=FW.pass.undo();pass();psay(ok?'已經回到匯入前的紀錄':'沒有退回成功，這台瀏覽器現在存不了東西')}
    if(k==='card'){const p=FW.pass.get();const bs=FW.pass.badges(p).filter(x=>x.on);const[c,x]=FW.cardBase(1080,1350,'伍輪粉絲護照');
      x.font='900 72px "Noto Sans TC",sans-serif';x.fillText(p.id,60,230);x.font='700 36px "Noto Sans TC",sans-serif';
      [['來訪',p.days.length+' 天'],['測驗最高',p.quiz+' 分'],['看過唱片',p.vinyl.length+' 張'],['推坑',p.wish+' 次']].forEach(([l,v],i)=>{const X=60+(i%2)*500,Y=330+Math.floor(i/2)*110;x.fillStyle='#5e5246';x.fillText(l,X,Y);x.fillStyle='#1b1410';x.font='900 48px "Noto Sans TC",sans-serif';x.fillText(v,X+200,Y);x.font='700 36px "Noto Sans TC",sans-serif'});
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
    const res=await FW.give(null,'grid',h.toString(36),`推坑九宮格 ${l.length} 格`,{l:l.map(({k,n,img})=>({k,n,img}))},FW.fname('推坑九宮格',l.length+'格')).catch(()=>'');if(res)FW.pass.badge('grid');grid();pass();FW.shareSay(document.querySelector('#fw4gd [data-gd=make]'),res)});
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
      FW.give(e.target.querySelector('button'),'bp',String(ev.at).slice(0,10)+'-'+h.toString(36),`登機證：${ev.t}`,{nick,t:ev.t,at:ev.at,seat},FW.fname('登機證',ev.t,nick))});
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
  window.FW4={vinyl(v,det){if(!v)return;FW.pass.vinyl(v.id||v.t);if(det&&!det.querySelector('.fw-gpb')){const p=document.createElement('p');p.className='fw-gpv';p.innerHTML=FW.gpick.btn({k:'v',id:v.id||v.t,n:v.t+(v.a?' — '+v.a:''),img:v.f||''});const h=det.querySelector('h2,h3');h?h.after(p):det.prepend(p)}}};

  quiz();pass();grid();ticket();art();loot();wf();
  addEventListener('hashchange',()=>{if(location.hash==='#fans'){pass();grid()}});
}

{/* Phase 5：商務合作轉換、雙語介面、年度回顧（需要主程式資料的部分） */
  if(window.FW?.mock&&BIZ&&typeof BIZ==='object'){/* ?mock=true 假資料 */const m=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date()).slice(0,7);
    BIZ.cap={[m]:3};BIZ.gear=[{who:'珞珞',t:'MOCK 麥克風',d:'動態麥克風，吃雜音很乖'},{who:'諾琳',t:'MOCK 黑膠唱盤',d:'皮帶傳動，歌回 BGM 都靠它',u:'https://example.com/turntable'}]}
  const B=BIZ&&typeof BIZ==='object'?BIZ:{};const arr=a=>Array.isArray(a)?a:[];const $=id=>document.getElementById(id);
  const okU=u=>/^https:\/\/\S+$/.test(u||'');
  const ym0=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date()).slice(0,7);
  const addM=(ym,n)=>{const[y,m]=ym.split('-').map(Number);const d=new Date(Date.UTC(y,m-1+n,1));return d.toISOString().slice(0,7)};
  const mail=(document.querySelector('#biz .mail a[href^="mailto:"]')?.getAttribute('href')||'').replace(/^mailto:/,'');
  const copy=async(t,b)=>{try{await navigator.clipboard.writeText(t);const o=b.textContent;b.textContent='✅ 已複製';setTimeout(()=>b.textContent=o,2200)}catch(e){prompt('請手動複製',t)}};

  /* ---------- 5.1 重點數字（Media Kit 摘要） ---------- */
  {const tot=document.querySelector('#mkall b,#mkall strong')?.textContent?.trim();const ccv=(AU&&typeof AU==='object'&&AU.ccv)||'';const cs=arr(CS).filter(c=>c&&c.title).length;
    const K=[[tot,'全平台追蹤'],[ccv,'平均同時觀看'],[cs?String(cs):'','公開合作案例']].filter(x=>x[0]);
    /* 只有追蹤數時不顯示：上面的 Media Kit 已經寫過同一個數字 */if(K.length>1)$('fw5k').innerHTML=K.map(([v,l])=>`<div><b>${esc(v)}</b><span>${l}</span></div>`).join('');else $('fw5k').hidden=true}

  /* ---------- 5.1 詢問信產生器＋檔期燈號 ---------- */
  const cap=B.cap&&typeof B.cap==='object'?B.cap:null;
  const capSt=ym=>{if(!cap||cap[ym]==null)/* 後台還沒算到的月份不能說有空 */return['','歡迎來信洽詢'];const n=+cap[ym]||0;const full=Math.max(1,+B.full||3);return n>=full?['full','已滿檔']:n>=full-1?['busy','檔期緊湊']:['ok','尚有餘裕']};
  const q=$('fw5q');
  if(q){const ms=Array.from({length:6},(_,i)=>addM(ym0,i));
    q.elements.mon.innerHTML='<option value="">還不確定</option>'+ms.map(m=>{const[,t]=capSt(m);return `<option value="${m}">${m.replace('-','年')}月・${t}</option>`}).join('');
    const badge=()=>{const m=q.elements.mon.value;const o=$('fw5cap');if(!m){o.hidden=true;return}const[c,t]=capSt(m);o.hidden=false;o.className='fw5cap '+c;o.textContent=t};
    q.elements.mon.addEventListener('change',badge);
    const text=()=>{const v=new FormData(q);const ty=v.getAll('ty');const m=v.get('mon');const wh=v.getAll('who'),wt=(en=>wh.length===4?en?'All of FIFTH WHEEL (LuoLuo, Noreen, CC, 大梅)':'伍輪全員（珞珞、諾琳、CC、大梅）':wh.map(x=>en&&{珞珞:'LuoLuo',諾琳:'Noreen'}[x]||x).join(en?', ':'、'))(FW.i18n?.get()==='en');
      if(FW.i18n?.get()==='en')return `[Collaboration inquiry] ${v.get('prod')||'(game or product)'}\n\nHi LuoLuo and Noreen,\n\nBrand / contact: ${v.get('brand')||''}\nGame or product: ${v.get('prod')||''}\nType: ${ty.length?ty.map(t=>FW.i18n.dict[t]||t).join(', '):'(not decided)'}\nWho we would like to invite: ${wt||'(not decided)'} (attendance to be confirmed by the members)\nPreferred month: ${m||'not sure yet'}\nBudget: ${FW.i18n.dict[v.get('bud')]||v.get('bud')||'not decided'}\nNotes: ${v.get('note')||''}\n\nLooking forward to hearing from you!`;
      return `【合作詢問】${v.get('prod')||'（遊戲或產品名稱）'}\n\n珞珞、諾琳你們好：\n\n品牌／窗口：${v.get('brand')||''}\n遊戲或產品：${v.get('prod')||''}\n合作形式：${ty.length?ty.join('、'):'（尚未決定）'}\n邀請意向：${wt||'（尚未決定）'}（實際出席由成員確認）\n預計月份：${m?m.replace('-','年')+'月':'還不確定'}\n預算範圍：${v.get('bud')||'尚未決定'}\n其他說明：${v.get('note')||''}\n\n期待回覆，謝謝！`};
    const draw=()=>{$('fw5out').value=text()};
    // 邀請誰：雙人、全員只是快速勾選，真正的名單是那四格，所以不會重複；少一個人全員就跟著取消
    {const W=[...q.querySelectorAll('[name=who]')],Q=k=>q.querySelector(`[data-q5w=${k}]`),duo=x=>['珞珞','諾琳'].includes(x.value),sync=()=>{Q('all').checked=W.every(x=>x.checked);Q('duo').checked=W.every(x=>x.checked===duo(x))};
      q.addEventListener('change',e=>{const k=e.target.dataset.q5w;if(k)W.forEach(x=>{x.checked=e.target.checked&&(k==='all'||duo(x))});if(k||e.target.name==='who')sync()})}
    q.addEventListener('input',draw);q.addEventListener('change',draw);draw();
    q.addEventListener('click',e=>{const b=e.target.closest('[data-q5]');if(!b)return;e.preventDefault();draw();
      if(b.dataset.q5==='copy')copy($('fw5out').value,b);
      if(b.dataset.q5==='mail'){if(!mail){copy($('fw5out').value,b);return}const t=$('fw5out').value;const[s,...r]=t.split('\n');location.href=`mailto:${mail}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(r.join('\n').trim())}`}})}

  /* ---------- 5.1 FAQ 手風琴 ---------- */
  {const F=arr(B.faq).filter(x=>x&&x.q&&x.a);const L=F.length?F:[
      {q:'合作費用怎麼算？',a:'依合作形式、直播時長和交付內容個別報價。來信附上需求和預算範圍，我們三個工作天內回覆。'},
      {q:'可以指定遊玩內容或台詞嗎？',a:'可以提供重點和必提資訊，我們會用自己的風格自然帶到，不照稿念。'},
      {q:'直播結束後會提供數據嗎？',a:'會。我們會整理觀看人數、最高同時觀看、聊天互動和精華連結，做成結案報告給你。'},
      {q:'精華片段可以授權給品牌使用嗎？',a:'可以，授權範圍和期間在合作時談好就行。'},
      {q:'多久前要預約檔期？',a:cap?'建議提前 3 到 4 週聯絡。上面的月份燈號會顯示目前檔期狀況。':'建議提前 3 到 4 週聯絡。想知道哪個月有空，來信附上希望的月份，我們會回覆能不能排。'}];
    $('fw5faq').innerHTML=L.map((x,i)=>`<details${i?'':' open'}><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('')}

  /* ---------- 5.1 獨立遊戲開發者投遞：有設定 Google 表單就送表單，沒有就開 Email ---------- */
  {const f=$('fw5indie');const cfg=FORMS&&FORMS.indie;const okF=cfg&&/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/formResponse$/.test(cfg.a||'');const msg=f.querySelector('.fmsg');
    if(!okF&&!mail){f.hidden=true}
    f.addEventListener('submit',e=>{e.preventDefault();if(f.website.value)return;const n=f.elements.g.value.trim(),c=f.elements.c.value.trim();
      if(!n||!c){msg.textContent='請填遊戲名稱和聯絡方式';(n?f.elements.c:f.elements.g).focus();return}
      const u=f.elements.u.value.trim();if(u&&!/^https?:\/\//.test(u)){msg.textContent='連結要是 http:// 或 https:// 開頭';return}
      // 補充欄位：沒填的寫「還沒決定」；像序號的字串先擋下來
      const X=[['平台',[...f.querySelectorAll('[name=pf]:checked')].map(i=>i.value).join('、')],...[['支援語言','lg'],['遊玩人數','pp'],['發售日','rd'],['試玩版','dm'],['合作預算','bg'],['公開時間限制','em'],['可以直播','ls'],['可以剪精華','ed']].map(([t,k])=>[t,f.elements[k].value.trim()])];
      const all=[n,c,f.elements.m.value,...X.map(x=>x[1])].join('\n');if(/\b[A-Z0-9]{5}(-[A-Z0-9]{5}){2,4}\b/i.test(all)){msg.textContent='內容裡好像有遊戲序號，請先刪掉。序號等我們回信後再給。';return}
      const ex=X.map(([t,v])=>`${t}：${v||'還沒決定'}`).join('\n'),full=`遊戲名稱：${n}\n連結：${u||'沒有填'}\n聯絡方式：${c}\n${ex}${f.elements.m.value.trim()?`\n\n${f.elements.m.value.trim()}`:''}`;
      const send=()=>{if(okF){const nm='fw5if';let ifr=document.querySelector(`iframe[name=${nm}]`);if(!ifr){ifr=document.createElement('iframe');ifr.name=nm;ifr.hidden=true;ifr.title='送出';document.body.append(ifr)}
        if(f.dataset.busy)return;
        const o=document.createElement('form');o.method='POST';o.action=cfg.a;o.target=nm;o.hidden=true;
        Object.entries(cfg.f||{}).forEach(([k,en])=>{const s=f.elements[k];if(!s||!/^entry\.\d+$/.test(en))return;const i=document.createElement('input');i.type='hidden';i.name=en;i.value=k==='m'?(ex+'\n\n'+s.value.trim()).slice(0,1900):s.value.trim();o.append(i)});
        // 等 Google 表單真的有回應才說收到；15 秒沒回應就請對方再試，內容留著（跟推薦糞作、點歌同一套做法）
        const btn=f.querySelector('button[type=submit]');f.dataset.busy='1';if(btn)btn.disabled=true;msg.textContent='送出中…';
        const end=t=>{if(!f.dataset.busy)return;delete f.dataset.busy;clearTimeout(tm);if(btn)btn.disabled=false;ifr.onload=null;o.remove();msg.textContent=t};
        const tm=setTimeout(()=>end('好像沒有送出去，請稍後再試一次'),15000);
        document.body.append(o);ifr.onload=()=>{try{if(ifr.contentDocument?.URL==='about:blank')return}catch(e){}f.reset();end('收到了！我們看過會用你留的方式聯絡你 🎮')};o.submit();return}
      location.href=`mailto:${mail}?subject=${encodeURIComponent('【獨立遊戲投遞】'+n)}&body=${encodeURIComponent(full)}`;msg.textContent='已經幫你打開 Email，按送出就完成了！沒有打開的話，按「預覽內容」再按「複製內容」，自己貼到信裡。'};
      let d=$('fw5pv');if(!d){d=document.createElement('dialog');d.id='fw5pv';d.className='fw-dlg in-pv';d.setAttribute('aria-labelledby','fw5pvt');document.body.append(d)}
      d.innerHTML=`<h3 id="fw5pvt">送出之前看一次</h3><pre data-noi18n></pre><p class="fw-act"><button class="btn p" type="button" data-in="go">${okF?'確認送出':'打開 Email 寄出'}</button><button class="btn" type="button" data-in="cp">複製內容</button><button class="btn" type="button" data-in="no">回去修改</button></p>${okF?'':'<p class="small">寄件的是你自己的信箱，按下去之後還要在 Email 裡按送出。</p>'}`;
      d.querySelector('pre').textContent=full;d.onclick=ev=>{const k=ev.target.dataset?.in;if(k==='go'){d.close();send()}else if(k==='no')d.close();else if(k==='cp'){const b=ev.target;navigator.clipboard?.writeText(`寄到：${mail||''}\n主旨：【獨立遊戲投遞】${n}\n\n${full}`).then(()=>{b.textContent='已複製'},()=>{b.textContent='複製失敗，請自己選取文字'})}};d.showModal()})}

  /* ---------- 5.1 設備與好物（成員頁） ---------- */
  {const G=arr(B.gear).filter(x=>x&&x.t);const w=document.querySelector('#crew>.wrap');
    if(G.length&&w){const d=document.createElement('div');d.className='fw5gear';d.id='fw5gear';
      d.innerHTML=`<h2>🎙 設備與好物</h2><div class="fw5gg">${G.map(x=>`<article class="fbox"><span class="fw5gw">${esc(x.who||'伍輪')}</span>${okU(x.img)?`<img src="${esc(x.img)}" alt="" loading="lazy">`:''}<b>${esc(x.t)}</b>${x.d?`<p>${esc(x.d)}</p>`:''}${okU(x.u)?`<a href="${esc(x.u)}" target="_blank" rel="noopener">看看這個 →</a>`:''}</article>`).join('')}</div>`;w.append(d)}}

  /* ---------- 5.3 年度回顧 FIFTH WHEEL Wrapped ---------- */
  {const box=$('fw5wr');const GM=new Map([...arr(typeof G2!=='undefined'?G2:[]),...arr(G)].map(g=>[g.id,g]));
    const kv=r=>r.sc&&r.sc.kuso!=null?+r.sc.kuso:r.f!=null?r.f*2:null;
    const yrs=[...new Set([...arr(RV).map(r=>String(r?.d||'').slice(0,4)),...arr(VN).map(v=>String(v?.got||'').slice(0,4)),...arr(SG).flatMap(s=>arr(s?.p).map(p=>String(p?.d||'').slice(0,4)))].filter(y=>/^\d{4}$/.test(y)))].sort().reverse();
    // 只列有紀錄的年份（剛跨年時不會先跳出全部是 0 的新年度）；一月還在回顧去年，所以預設去年
    const y0=ym0.slice(0,4),yp=String(+y0-1);if(!yrs.length)yrs.push(y0);const yd=ym0.slice(5)==='01'&&yrs.includes(yp)?yp:yrs[0];
    const top=(a)=>{const m=new Map();a.filter(Boolean).forEach(x=>m.set(x,(m.get(x)||0)+1));return[...m].sort((a,b)=>b[1]-a[1])[0]||null};
    const stat=y=>{const rv=arr(RV).filter(r=>r&&String(r.d||'').startsWith(y));const ks=rv.filter(r=>(kv(r)||0)>0).sort((a,b)=>kv(b)-kv(a));
      const vn=arr(VN).filter(v=>v&&String(v.got||'').startsWith(y));const pf=arr(SG).flatMap(s=>arr(s&&s.p).filter(p=>String(p?.d||'').startsWith(y)).map(()=>s));
      return{y,rv:rv.length,kuso:ks.length,worstBy:ks[0]?.who||'',worst:ks[0]?(GM.get(ks[0].id)?.n||ks[0].n||''):'',worstV:ks[0]?kv(ks[0]):0,vn:vn.length,vnLast:vn.sort((a,b)=>String(b.got).localeCompare(a.got))[0]||null,
        sing:pf.length,songs:new Set(pf).size,art:top(pf.map(s=>s.a))}};
    // 遊玩時數和卡牌沒有記「哪一年」，只有到現在為止的總數，所以只放在預設的那一年，字也寫「累計」「收藏」（2026-12-30）
    const nf=n=>n.toLocaleString('en-US'),hr=m=>Math.round(m/60);
    const play=()=>{const m=new Map();let sum=0;[...arr(G),...arr(typeof G2!=='undefined'?G2:[])].forEach(g=>{const h=+g?.h||0;sum+=h;const o=m.get(g.id)||{n:g.n,h:0};o.h+=h;m.set(g.id,o)});const t=[...m.values()].sort((a,b)=>b.h-a.h)[0];return{h:hr(sum),t}};
    const cards=async()=>{if(document.readyState==='loading')await new Promise(ok=>addEventListener('DOMContentLoaded',ok,{once:true}));/* 卡牌程式排在這支後面 */const l=arr(await Promise.resolve(window.FWcardsLoad?.()).catch(()=>[])).filter(c=>c&&['raw','promo'].includes(c.kind||'raw'));/* 和卡牌收藏櫃「卡片」分頁同一個數字 */const t=top(l.map(c=>c?.set));return{n:l.reduce((a,c)=>a+(Number.isSafeInteger(+c.qty)&&+c.qty>1?+c.qty:1),0),t}};
    // 中間的海報：先放當年的「年度最糞、歌回、黑膠」，再放累計的「時數、卡牌」，取有紀錄的前三張（2026-12-31 改順序），沒紀錄的不放，才不會出現「0 次」
    // 英文版的海報直接畫英文；遊戲、系列、歌手名稱用網站同一份翻譯，查不到就保留原名（2026-12-30）
    let en=false;const L=(z,e)=>en?e:z,nm=v=>en&&v?(FW.i18n.tr(v)||v):v,pl=(n,w)=>`${nf(n)} ${w}${n===1?'':'s'}`;
    const deck=async s=>{const now=s.y===yd,P=now?play():{h:0},C=now?await cards():{n:0};return[
      {bg:'#7a1f2c',alt:`${s.y} 伍輪年度回顧，我們一起受苦了`,k:0},
      ...[s.kuso>0&&{bg:'#2f5c3a',art:'assets/museum/ks_cup.webp',a:[L('今年鑑定的糞作','Kusoge reviewed'),s.kuso,L('款',s.kuso===1?'game':'games'),L('年度最糞','Worst of the year'),nm(s.worst),(s.worstBy?L(`${s.worstBy}評・糞作指數`,`${nm(s.worstBy)}: Kusoge index`):L('糞作指數','Kusoge index'))+` ${s.worstV} / 10`],alt:`${s.y} 年鑑定的糞作 ${s.kuso} 款，年度最糞是 ${s.worst}`},
        s.sing>0&&{bg:'#23406b',art:'assets/museum/goldrec.webp',a:[L('今年歌回唱了','Karaoke this year'),s.sing,L(`次・${s.songs} 首歌`,`${s.sing===1?'performance':'performances'} of ${pl(s.songs,'song')}`),L('最常唱的歌手','Most sung artist'),s.art?nm(s.art[0]):'',s.art?L(`唱了 ${s.art[1]} 次`,'Sung '+pl(s.art[1],'time')):''],alt:`${s.y} 年歌回唱了 ${s.sing} 次，共 ${s.songs} 首歌${s.art?`，最常唱 ${s.art[0]}`:''}`},
        s.vn>0&&{bg:'#5f2748',art:'assets/museum/gramophone.webp',a:[L('今年新收的黑膠','New vinyl this year'),s.vn,L('張',s.vn===1?'record':'records'),L('最新入手','Latest find'),nm(s.vnLast.t),nm(s.vnLast.a||''),s.vnLast.f],alt:`${s.y} 年新收的黑膠 ${s.vn} 張，最新入手 ${s.vnLast.t}`},
        P.h>0&&{bg:'#2f5c3a',art:'assets/guild/stick.webp',a:[L('累計遊玩時數','Total playtime'),nf(P.h),L('小時・兩人 Steam 合計','hours on Steam, combined'),L('玩最久的一款','Most played'),nm(P.t.n),L(`${nf(hr(P.t.h))} 小時`,pl(hr(P.t.h),'hour'))],alt:`珞珞和諾琳的 Steam 累計玩了 ${nf(P.h)} 小時，玩最久的是 ${P.t.n}`},
        C.n>0&&{bg:'#23406b',art:'assets/museum/cardrack.webp',a:[L('卡牌收藏','Card collection'),nf(C.n),L('張','cards'),L('收最多的系列','Biggest set'),nm((C.t?.[0]||'').replace(/^寶可夢 (?=.*Pokémon)/,'')),C.t?L(`${C.t[1]} 張`,pl(C.t[1],'card')):''],alt:`卡牌收藏 ${nf(C.n)} 張${C.t?`，收最多的系列是 ${C.t[0]}`:''}`}].filter(Boolean).slice(0,3),
      {bg:'#24302f',alt:'明年繼續一起受苦吧！',k:4}]};
    // 海報（最多五張，2026-12-27 改成年度特展）：1080×1920 限動尺寸。牆上的金框比較矮，上下各約 70px 會被框蓋住，重要的東西都放在 110～1810 之間
    const card=async(s,p)=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');const HI='#ffe3a0',INK='#fff6de',F='"Noto Sans TC",sans-serif';
      x.fillStyle=p.bg;x.fillRect(0,0,1080,1920);x.fillStyle='#ffffff0e';for(let j=0;j<16;j++)for(let i=0;i<9;i++){const X=60+i*120+(j%2)*60,Y=60+j*120;x.beginPath();x.moveTo(X,Y-14);x.lineTo(X+9,Y);x.lineTo(X,Y+14);x.lineTo(X-9,Y);x.fill()}
      x.strokeStyle='#d6a447';x.lineWidth=8;x.strokeRect(48,118,984,1684);x.lineWidth=3;x.strokeRect(66,136,948,1648);
      x.textAlign='center';x.textBaseline='alphabetic';const T=(t,sz,y,col=INK,wt=900,w=880)=>{let z=sz;x.font=`${wt} ${z}px ${F}`;while(z>sz*.62&&x.measureText(t).width>w){z-=4;x.font=`${wt} ${z}px ${F}`}x.fillStyle=col;x.fillText(FW.fitText(x,t,w),540,y)};
      const im=async(src,y,h,w=760)=>{const g=await FW.loadImg(src);if(!g)return 0;const r=Math.min(h/g.height,w/g.width),W=g.width*r,H=g.height*r;x.save();x.shadowColor='#0007';x.shadowBlur=24;x.shadowOffsetY=14;x.imageSmoothingEnabled=r<1;x.drawImage(g,540-W/2,y+(h-H)/2,W,H);x.restore();return 1};
      T('FIFTH WHEEL '+s.y,52,224,HI,700);
      // 縮到最小還放不下的長名稱（多半是英文）從空格斷成兩行
      const name=v=>{x.font=`900 64px ${F}`;const w=String(v).split(' ');if(x.measureText(v).width<=880||w.length<2)return T(v,104,1555);let i=w.length-1;const wd=(a,b)=>x.measureText(w.slice(a,b).join(' ')).width;while(i>1&&wd(0,i)>880||i>1&&wd(0,i-1)>=wd(i-1))i--;T(w.slice(0,i).join(' '),72,1512);T(w.slice(i).join(' '),72,1592)};
      const num=async(h,n,u,l,v,e,alt)=>{T(h,92,370,HI);x.save();x.shadowColor='#0008';x.shadowOffsetY=10;T(String(n),String(n).length>4?250:320,String(n).length>4?660:680);x.restore();T(u,76,800,HI,700);if(!alt||!await im(alt,850,450,450))await im(p.art,850,450);T(l,76,1420,HI,700);name(v);if(e)T(e,66,1680,HI,700)};
      if(p.k===0){T(L('伍輪','Our year'),150,430,HI);T(L('年度回顧','in review'),200,L(660,640));await im('assets/guild/shield.webp',740,600);T(L(`${s.y} 年`,s.y),92,1490,HI,700);T(L('我們一起受苦了','We suffered together'),108,1640)}
      if(p.a)await num(...p.a);
      if(p.k===4){T(L('明年','Next year'),160,430,HI);T(L('繼續一起','we suffer'),180,630);T(L('受苦吧！','all over again!'),180,L(840,800));await im('assets/shop/globe.webp',900,540);T(L('#伍輪年度回顧','#FifthWheelInReview'),92,1580,HI,700);T('luoluo1030.github.io/fifth_wheel_v2',48,1690,INK,700)}
      return c};
    let no=0;const draw=async y=>{const me=++no,s=stat(y);en=FW.i18n?.get()==='en';$('fw5hy').textContent=y;box.setAttribute('aria-busy','true');if(en)await FW.i18n.ready();const ps=await deck(s);try{await document.fonts.load('900 90px "Noto Sans TC"',ps.map(p=>p.alt+(p.a||[]).filter(v=>typeof v==='string').join('')).join('')+'伍輪年度回顧明年繼續一起受苦吧！#OuryearinreviewWesufferedtogetherNextalover');await document.fonts.load('700 60px "Noto Sans TC"',ps.map(p=>(p.a||[]).join('')).join('')+'年')}catch(e){}/* 字型分段下載，先等這幾個字到齊再畫，不然會粗細不一 */const cur=await Promise.all(ps.map(p=>card(s,p)));if(me!==no)return;box.innerHTML='';box.removeAttribute('aria-busy');
      cur.forEach((c,i)=>{const f=document.createElement('figure');f.className='at';f.style.cssText=`--x:${[110,392,676,960,1242][i+(5-cur.length>>1)]};--y:270;--w:186;--h:304`;c.setAttribute('role','img');c.setAttribute('aria-label',ps[i].alt);const w=document.createElement('div');w.className='f5fr';w.append(c);f.append(w);const b=document.createElement('button');b.className='f5tag';b.type='button';b.innerHTML='<span>下載這張限動</span>';b.onclick=async()=>{if(!await FW.shareCanvas(c,`fifthwheel-wrapped-${y}-${i+1}${L('','-en')}.png`))alert('這張圖暫時無法下載，請稍後再試')};f.append(b);box.append(f)});box.scrollLeft=0};
    const sel=$('fw5wy');sel.innerHTML=yrs.map(y=>`<option>${y}</option>`).join('');sel.value=yd;sel.addEventListener('change',()=>draw(sel.value));
    let done=false;const go=()=>{if(location.hash==='#wrapped'&&!done){done=true;draw(sel.value)}};addEventListener('hashchange',go);go();
    addEventListener('fwlang',()=>{if(done&&en!==(FW.i18n.get()==='en'))draw(sel.value)})}

  /* 5.2 語言：依上次選擇套用 */
  if(FW.i18n){FW.i18n.set(FW.i18n._init);document.addEventListener('click',e=>{if(e.target.closest('button[data-fwlang]'))setTimeout(()=>q?.dispatchEvent(new Event('change')),0)})}
}

{/* Phase 6：Ctrl/Cmd+K 全站搜尋、彈窗鍵盤操作、離線快取 */
  const arr=a=>Array.isArray(a)?a:[];const $=id=>document.getElementById(id);
  const norm=s=>String(s||'').toLowerCase().normalize('NFKC').replace(/第\s*([一二三四五六七八九]|\d+)\s*(?=[季部期集])/g,(m,n)=>'第'+('一二三四五六七八九'.indexOf(n)+1||n));/* 「第 2 季」和「第二季」一樣 */
  /* 模糊比對：完整包含最高分，其次是字元依序出現 */
  const score=(q,t)=>{t=norm(t);if(!q||!t)return -1;const i=t.indexOf(q);if(i>=0)return 1000-i*2-t.length*.1;let j=0,gaps=0,prev=-1;for(let k=0;k<t.length&&j<q.length;k++){if(t[k]===q[j]){if(prev>=0)gaps+=k-prev-1;prev=k;j++}}return j===q.length?300-gaps-t.length*.1:-1};
  const setQ=(id,v)=>{const e=$(id);if(!e)return;e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
  const after=(h,fn)=>{if(location.hash!==h)location.hash=h;setTimeout(fn,120)};
  /* 中文、日文輸入法選字時按的 Enter 和方向鍵是給輸入法用的，不要當成搜尋的「前往」或換選項（Safari 選完字那一下只認得出 keyCode 229） */
  addEventListener('keydown',e=>{if((e.isComposing||e.keyCode===229)&&['Enter','ArrowUp','ArrowDown'].includes(e.key))e.stopImmediatePropagation()},true);
  let IDX=null;
  const build=()=>{const L=[];const add=(k,t,sub,go,ex)=>{if(t)L.push({k,t:String(t),sub:String(sub||''),go,ex})};/* ex＝另外能搜的字（黑膠曲目），對到才顯示 */
    document.querySelectorAll('header.nav nav a[href^="#"]').forEach(a=>{const h=a.getAttribute('href');if(h.length>1)add('頁面',a.textContent.trim(),h,()=>{location.hash=h})});
    [['#fans','粉絲專區・默契測驗・粉絲護照'],['#wrapped','年度回顧 Wrapped'],['#kuso','糞作鑑定所・推坑糞作'],['#wishform','推薦一款糞作'],['#songform','我想聽這首（點歌）']].forEach(([h,t])=>add('頁面',t,h,()=>{location.hash=h}));
    const seen=new Set();[...arr(typeof G2!=='undefined'?G2:[]),...arr(G)].forEach(g=>{if(!g||!g.n||seen.has(g.id))return;seen.add(g.id);add('遊戲',g.n,arr(g.t).slice(0,3).join('・'),()=>after('#games',()=>window.FWG.find(g.id)))});
    arr(VN).forEach(v=>v&&add('黑膠',v.t,v.a,()=>window.FWvinylAt?.(v),arr(v.tr)));
    arr(SG).forEach(s=>s&&add('歌回',s.t,[s.a,...arr(s.g).map(g=>String(g).replace(/#/g,''))].filter(Boolean).join('・'),()=>after('#songs',()=>setQ('sgq2',s.t))));
    arr(HL).forEach(c=>c&&c.title&&add('精華',c.title,[...new Set([c.ch||c.who,...arr(c.p)].filter(x=>typeof x==='string'&&x))].join('・'),()=>after('#clips',()=>{const b=[...document.querySelectorAll('[data-cl]')].find(x=>(x.getAttribute('aria-label')||'').includes(c.title));b?b.click():0})));
    arr(PETS).forEach(p=>p&&add('動物',p.name,[p.title,p.kd,p.sp].filter(Boolean).join('・'),()=>{location.hash='#pet/'+encodeURIComponent(p.id)}));
    const F=FAN&&typeof FAN==='object'?FAN:{};arr(F.memes).forEach(m=>m&&add('台內梗',m.w,m.d,()=>{location.hash='#fans'}));
    (window.FWSX||[]).forEach(f=>{try{f(add)}catch(e){}});
    return L};
  const IC={'想入手':'🛒','藏寶庫':'🧁','商品':'🚃','海報':'📌','卡牌':'🃏','盒玩':'🧸','穿搭':'👗','藏書':'📚','放映室':'🎞','裝備':'🎙','二創':'🎨','年表':'⏳','頁面':'🧭','遊戲':'🎮','黑膠':'💿','歌回':'🎤','精華':'🎬','動物':'🐾','台內梗':'💬'};
  const dlg=document.createElement('dialog');dlg.id='fwk';dlg.className='fw-dlg fwk';dlg.setAttribute('aria-label','全站搜尋');
  dlg.innerHTML='<div class="fwk-h"><b>全站搜尋</b><button type="button" class="fw-dx" aria-label="關閉">✕</button></div><input id="fwkq" type="search" placeholder="搜尋遊戲、卡牌、收藏、黑膠、歌、精華、頁面…" aria-label="全站搜尋" autocomplete="off" role="combobox" aria-controls="fwkl" aria-expanded="true"><ul id="fwkl" role="listbox"></ul><p class="small" style="margin:8px 0 0;color:var(--soft)">↑↓ 選擇・Enter 前往・Esc 關閉　｜　快捷鍵 Ctrl+K／⌘K</p>';
  document.body.append(dlg);dlg.querySelector('.fw-dx').addEventListener('click',()=>dlg.close());let res=[],sel=0;
  const draw=()=>{const q=norm($('fwkq').value.trim());IDX=IDX||build();
    res=q?IDX.map(x=>{const m=x.ex&&q.length>1?x.ex.filter(t=>norm(t).includes(q)):[],s=Math.max(score(q,x.t),score(q,x.sub)-50);return m.length?{x:{...x,sub:`${x.sub}・♪ ${m.slice(0,3).join('、')}${m.length>3?` 等 ${m.length} 首`:''}`},s:Math.max(s,900)}:{x,s}}).filter(r=>r.s>=0).sort((a,b)=>b.s-a.s).map(r=>r.x):IDX.filter(x=>x.k==='頁面').slice(0,12);if(q)res=window.FWSXpost?window.FWSXpost(res,$('fwkq').value.trim()):res.slice(0,30);sel=0;
    $('fwkl').innerHTML=res.length?res.map((r,i)=>`<li role="option" id="fwko${i}" aria-selected="${i===sel}" data-k="${i}"><span class="fwkt">${esc(r.k)}</span><b>${esc(r.t.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D＋]+\s*/u,''))}</b>${r.sub&&!r.sub.startsWith('#')?`<small>${esc(r.sub)}</small>`:''}</li>`).join(''):'<li class="fwk0">找不到，換個關鍵字試試</li>';
    $('fwkq').setAttribute('aria-activedescendant',res.length?'fwko0':'')};
  const mark=()=>{$('fwkl').querySelectorAll('[data-k]').forEach(li=>li.setAttribute('aria-selected',+li.dataset.k===sel));$('fwkq').setAttribute('aria-activedescendant','fwko'+sel);$('fwko'+sel)?.scrollIntoView({block:'nearest'})};
  const go=i=>{const r=res[i];if(!r)return;dlg.close();r.go()};
  const open=()=>{if(dlg.open)return;$('fwkq').value='';draw();dlg.showModal?.();$('fwkq').focus()};
  FW.palette={open,build:()=>(IDX=build())};
  $('fwkq').addEventListener('input',draw);
  $('fwkq').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){sel=Math.min(res.length-1,sel+1);mark();e.preventDefault()}if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);mark();e.preventDefault()}if(e.key==='Enter'){go(sel);e.preventDefault()}});
  $('fwkl').addEventListener('click',e=>{const li=e.target.closest('[data-k]');if(li)go(+li.dataset.k)});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dlg.open?dlg.close():open()}});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-search],button[data-fwk]');if(!b)return;e.preventDefault();e.stopPropagation();open()},true);

  /* ---------- 6.1 彈窗與詳情頁鍵盤操作：←/→ 上一筆下一筆、Space 播放暫停、Esc 關閉（原生） ---------- */
  let curV='';const fw4v=window.FW4?.vinyl;if(window.FW4)window.FW4.vinyl=(v,det)=>{curV=v?.t||'';fw4v?.(v,det)};
  addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    const dl=[...document.querySelectorAll('dialog[open]')].filter(d=>d.id!=='fwk').pop();
    if(e.key===' '){const m=(dl||document).querySelector(dl?'audio,video':'.page.on audio, .page.on video');if(m){e.preventDefault();m.paused?m.play().catch(()=>{}):m.pause()}return}
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;const nx=e.key==='ArrowRight';
    if(dl){if(dl.id==='plb')return;/* 相片燈箱原本就支援 */const b=dl.querySelector(nx?'[aria-label^="下一"],[data-next]':'[aria-label^="上一"],[data-prev]');if(b){b.click();e.preventDefault()}return}
    if(location.hash==='#vinyl'&&curV&&$('vdet')?.innerHTML.trim()){const L=[...document.querySelectorAll('#vinyl [data-i][aria-label]')];const i=L.findIndex(x=>x.getAttribute('aria-label').includes(curV));const t=L[i+(nx?1:-1)];if(t){e.preventDefault();t.click()}}});

  /* 分享預覽頁導回來時直接打開那張黑膠／那款遊戲 */
  {const sp=new URLSearchParams(location.search);const v=sp.get('v'),g=sp.get('g');
    if(v){const x=arr(VN).find(o=>o&&String(o.id)===v);if(x)after('#vinyl',()=>{const b=[...document.querySelectorAll('#vinyl [data-i][aria-label]')].find(e=>e.getAttribute('aria-label').includes(x.t));b?.click()})}
    if(g){const x=[...arr(G),...arr(typeof G2!=='undefined'?G2:[])].find(o=>o&&String(o.id)===g);if(x)after('#games',()=>window.FWG.find(x.id))}}
  /* 黑膠頁：複製分享連結（社群會顯示這張唱片的封面） */
  {const fw4v2=window.FW4?.vinyl;if(window.FW4)window.FW4.vinyl=(v,det)=>{fw4v2?.(v,det);if(!v?.id||!det||det.querySelector('.fw6sh'))return;const p=det.querySelector('.fw-gpv');if(!p)return;
    const b=document.createElement('button');b.type='button';b.className='btn fw6sh';b.textContent='🔗 複製分享連結';b.onclick=async()=>{const u=new URL('share/v/'+encodeURIComponent(String(v.id).replace(/[^\w-]/g,''))+'.html',location.href.split('#')[0].split('?')[0]).href;try{await navigator.clipboard.writeText(u);b.textContent='✅ 已複製'}catch(e){prompt('請手動複製',u)}};p.append(b)}}
  /* 每日健康檢查標記失效的精華：顯示「待補檔」 */
  if(location.protocol.startsWith('http'))fetch('health.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(h=>{const D=arr(h?.dead);if(!D.length)return;
    document.querySelectorAll('[data-cl]').forEach(b=>{const t=(b.getAttribute('aria-label')||'').replace(/^播放：/,'');if(D.some(d=>d.t===t)&&!b.closest('article')?.querySelector('.fw6dead')){const s=document.createElement('span');s.className='fw6dead';s.textContent='待補檔';b.closest('article')?.prepend(s)}})}).catch(()=>{});
  /* ---------- 6.1 PWA：Service Worker 離線快取（只在正式網址註冊） ---------- */
  if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/i.test(location.hostname)&&!FW.mock&&!new URLSearchParams(location.search).has('obs'))
    addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  const off=()=>{let b=$('fwoff');if(navigator.onLine){b?.remove();return}if(!b){b=document.createElement('div');b.id='fwoff';b.className='fw-off';b.setAttribute('role','status');b.textContent='📴 目前離線，顯示的是上次看過的資料';document.body.append(b)}};
  addEventListener('online',off);addEventListener('offline',off);off();
  /* ---------- 6.2／6.3 網站控制頁（?ctl=1）：Steam 資料代碼、/go/ 短網址 ---------- */
  {const box=$('fwctl');if(box){const U=FW.live.url();const base=U&&U!=='mock'?new URL(U).origin:'';const tok=()=>{try{return localStorage.getItem('fw-live-token')||''}catch(e){return''}};
    const sec=document.createElement('section');sec.innerHTML=`<h2>🎮 Steam 資料（給後台用）</h2><form id="fw6st"><label>Steam 商店網址或 AppID<input name="id" required placeholder="https://store.steampowered.com/app/413150/" autocomplete="off"></label><button class="btn p">抓資料</button><p class="fw-ctlst" id="fw6sto">抓到後按「複製代碼」，到後台「遊戲評論」貼上就會自動帶入。</p></form>
      <h2>🔗 短網址與點擊來源</h2><form id="fw6go"><label>代號（小寫英數和 -）<input name="c" required maxlength="40" pattern="[a-z0-9][a-z0-9-]*" placeholder="wrapped2026"></label><label>目的地（https）<input name="to" type="url" required placeholder="https://luoluo1030.github.io/fifth_wheel_v2/#wrapped"></label><label>備註<input name="note" maxlength="60"></label><button class="btn p">新增或更新</button><div id="fw6gol"><p class="fw-ctlst">需要管理員密碼。</p></div></form>`;
    box.append(sec);const st=$('fw6sto'),gl=$('fw6gol');
    $('fw6st').addEventListener('submit',async e=>{e.preventDefault();if(!base){st.textContent='還沒設定 Worker 網址（或目前是 mock 模式）。';return}st.textContent='抓取中…';
      try{const r=await fetch(base+'/api/steam?id='+encodeURIComponent(e.target.id.value.trim()));const d=await r.json();if(!r.ok||!d.ok){st.textContent=d.error||'Steam 上找不到這款';return}
        const code='FWS1.'+btoa(unescape(encodeURIComponent(JSON.stringify({id:d.id,n:d.n,desc:d.desc,tags:d.tags,img:d.img}))));
        st.innerHTML=`<b>${esc(d.n)}</b>（AppID ${d.id}）<br>${esc(d.desc)}<br>${esc((d.tags||[]).join('、'))}<br><button class="btn p" type="button" id="fw6cp">複製代碼</button>`;
        $('fw6cp').onclick=async()=>{try{await navigator.clipboard.writeText(code);$('fw6cp').textContent='✅ 已複製，去後台貼上'}catch(x){prompt('請手動複製',code)}}}catch(x){st.textContent='連不到 Worker，稍後再試。'}});
    const drawGo=d=>{const L=Object.entries(d||{});gl.innerHTML=L.length?L.map(([c,x])=>{const s=x.stats||{};const top=Object.entries(s.src||{}).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>`${esc(k)} ${n}`).join('・');
      return `<div class="fw6gi"><b>${esc(base)}/go/${esc(c)}</b><span>${esc(x.note||'')} → ${esc(x.to)}</span><span>點擊 ${s.total||0} 次${top?'｜'+top:''}</span><span><button class="btn" type="button" data-gocp="${esc(c)}">複製</button> <button class="btn" type="button" data-godel="${esc(c)}">刪除</button></span></div>`}).join(''):'<p class="fw-ctlst">還沒有短網址。</p>'};
    const api=async(body)=>{if(!base){gl.innerHTML='<p class="fw-ctlst">還沒設定 Worker 網址（或目前是 mock 模式）。</p>';return}if(!tok()){gl.innerHTML='<p class="fw-ctlst fw-ctlerr">請先在上面存好管理員密碼。</p>';return}
      try{const r=await fetch(base+'/api/go',{method:body?'POST':'GET',headers:{Authorization:'Bearer '+tok(),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const d=await r.json();
        if(!r.ok){gl.innerHTML=`<p class="fw-ctlst fw-ctlerr">${esc(r.status===401?'密碼不對，短網址只有管理員密碼能管理':d.error||'失敗')}</p>`;return}drawGo(d)}catch(x){gl.innerHTML='<p class="fw-ctlst fw-ctlerr">連不到 Worker，稍後再試。</p>'}};
    $('fw6go').addEventListener('submit',e=>{e.preventDefault();const f=e.target;api({c:f.c.value.trim().toLowerCase(),to:f.to.value.trim(),note:f.note.value.trim()})});
    gl.addEventListener('click',async e=>{const c=e.target.closest('[data-gocp]');if(c){try{await navigator.clipboard.writeText(base+'/go/'+c.dataset.gocp);c.textContent='✅'}catch(x){}}const d=e.target.closest('[data-godel]');if(d&&confirm('刪除這個短網址？'))api({c:d.dataset.godel,del:true})});
    api(null)}}
}


}
