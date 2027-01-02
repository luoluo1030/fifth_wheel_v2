/* fw-show（2026-12-31，外部精修 R08-10、R08-11）：單場節目頁 #show/<日期>-<誰>，和固定節目檔案 #show/<節目代號>。
   - 同一個網址開台前、直播中、結束後都能用：開台前有倒數，直播中連到正確的主台，結束後放回放和精華；還沒有回放就寫「整理中」，不放按鈕
   - 場次：這週和未來 30 天直接讀週表（FWS），過去的讀 shows.json（tools/phase6/gen_shows.py 每次把週表存下來）
   - 有沒有真的開台只看 streams.json（下播時自動記的），沒有紀錄就不算進集數；改期（同一天）是同一場，停播不算
   - 回放來自 streams.json 的 vod，精華來自後台精華的「直播日期」（HL 的 d）和歌回那一天的精華連結 */
{const {E,A,tpe,imgA}=FWK,W=window.FWS?.()||{};
  // 固定節目：代號、名稱、週表上的節目名稱怎麼認
  const PROG=[{k:'maji',n:'週日麻吉之夜',re:/麻吉之夜/,x:'珞珞、諾琳和麻吉們的固定聚會，每週日晚上一起玩。'}];
  const CH={l:'luoluo1030',n:'noreen_cani'},NM={l:'珞珞',n:'諾琳',w:'伍輪全員'},ART={l:'assets/home/luoluo-banner-720w.webp',n:'assets/home/noreen-day-banner-720w.webp'},DAY=864e5;
  for(const m of A(()=>W.MEMS))NM[m.k]=String(m.name||'').split('・')[0]||m.k;
  const add=(d,n)=>new Date(Date.parse(d+'T00:00Z')+n*DAY).toISOString().slice(0,10),wd=d=>new Date(d+'T00:00Z').getUTCDay();
  const md=d=>`${+d.slice(5,7)}/${+d.slice(8)}（${'日一二三四五六'[wd(d)]}）`,full=d=>d.replace(/-0?/g,'/');
  const key=n=>String(n||'').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu,''),GM=new Map(A(()=>FWG.GC).map(g=>[key(g.n),g]));
  const start=x=>/^\d{1,2}:\d\d$/.test(x.t||'')&&x.st!=='tbd'?Date.parse(`${x.d}T${x.t.padStart(5,'0')}:00+08:00`):null,chs=x=>x.who==='w'?Object.values(CH):[CH[x.who]].filter(Boolean);
  // 週表攤成一場一場，id 的規則和 gen_shows.py 的 ids() 一樣
  const now30=()=>{const o={},T=W.tp||tpe(),P=A(()=>W.SCH30).filter(r=>r.date),paused=['unpub','off'].includes(W.SCHST?.st);
    for(let i=0;i<=30;i++){const d=add(T,i),mon=add(d,-((wd(d)+6)%7)),wk0=mon<=W.mon;if(wk0&&paused)continue;
      if(!wk0&&!P.some(r=>r.date>=mon&&r.date<=add(mon,6)))continue;
      const one=P.filter(r=>r.date===d),L=(wk0?A(()=>W.SCH).filter(r=>+r.d===wd(d)):one.length?one:A(()=>W.SCHB).filter(r=>+r.d===wd(d))).filter(r=>r.who),n={};
      for(const r of [...L].sort((a,b)=>a.who<b.who?-1:a.who>b.who?1:(a.t||'99').padStart(5,'0').localeCompare((b.t||'99').padStart(5,'0')))){n[r.who]=(n[r.who]||0)+1;const id=`${d}-${r.who}${n[r.who]>1?'-'+n[r.who]:''}`;o[id]={...r,id,d}}}
    return o};
  let S=now30(),LIVE=window.__tw?.st||{},ST=[],got=0;
  const load=async()=>{if(got)return;got=1;const j=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);const [a,b]=await Promise.all([j('shows.json'),j('streams.json')]);
    const old=Object.fromEntries((Array.isArray(a?.list)?a.list:[]).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&x.id).map(x=>[x.id,x]));S={...old,...S};ST=(Array.isArray(b?.list)?b.list:Array.isArray(b)?b:[]).filter(x=>x&&x.c&&x.start);if(!a||!b)got=0;draw()};
  // 同一台同一天排兩場時，一段直播只算離開播時間最近的那一場
  const near=(x,c,t)=>{const s=start(x);if(!s)return true;const g=Math.abs(t-s);return!Object.values(S).some(y=>{const z=y.id!==x.id&&y.st!=='cancel'&&!y.gone&&chs(y).includes(c)?start(y):null;if(!z)return false;const h=Math.abs(t-z);return h<g||h===g&&z<s})};
  const rec=x=>{const s=start(x);return ST.filter(r=>chs(x).includes(r.c)&&(s?Math.abs(Date.parse(r.start)-s)<4*36e5&&near(x,r.c,Date.parse(r.start)):tpe(new Date(r.start))===x.d))};
  const now2=(x,c)=>{const s=start(x),t=Date.now();if(!s)return true;const Z=Object.values(S).filter(y=>y.st!=='cancel'&&!y.gone&&chs(y).includes(c)).map(start).filter(z=>z&&t>z-54e5&&t<z+(x.dur||180)*6e4+216e5),past=Z.filter(z=>z<=t);return s===(past.length?Math.max(...past):Math.min(...Z))};
  const on=x=>chs(x).filter(c=>LIVE[c]&&now2(x,c));
  // 這一場現在是哪個階段
  const phase=x=>{if(x.st==='cancel')return'cancel';if(x.gone)return'gone';const s=start(x),t=Date.now(),R=rec(x);
    if(R.length)return'after';if(on(x).length&&(s?t>s-54e5&&t<s+(x.dur||180)*6e4+216e5:x.d===tpe()))return'live';return s?t<s+18e5?'before':'after':x.d>=tpe()?'before':'after'};
  const who=x=>{const g=[...(x.p||[]),...String(x.s||'').split(/[、,，／/]/)].map(s=>s.replace(/^\s*(ft\.?|feat\.?)\s*/i,'').trim()).filter(s=>s&&s.length<13);return[...new Set([...(x.who==='w'?[NM.l,NM.n]:[NM[x.who]||x.who]),...g])]};
  const prog=x=>PROG.find(p=>p.re.test(x.g||'')),L=()=>Object.values(S).filter(x=>!x.gone).sort((a,b)=>(a.d+(a.t||'')).localeCompare(b.d+(b.t||'')));
  const clips=x=>[...A(()=>HL).filter(h=>h.d===x.d&&/^https:/.test(h.url||'')).map(h=>[h.title,h.url]),...A(()=>SG).flatMap(g=>(g.p||[]).filter(p=>p.d===x.d&&/^https:/.test(p.c||'')&&(x.who==='w'||g.who===NM[x.who])).map(p=>[`歌回：${g.t}`,p.c]))];
  const games=x=>[...new Set(rec(x).map(r=>r.game).filter(g=>g&&!/^(just chatting|music|special events|art)$/i.test(g)))];
  const LB={before:'開台前',live:'正在直播',after:'已結束',cancel:'停播',gone:'已從週表移除'};
  const row=x=>`<li class="${x.st==='cancel'?'cx':''}"><a href="#show/${E(x.id)}"><time>${md(x.d)}${x.t&&x.st!=='tbd'?` <span class="lat">${E(x.t)}</span>`:''}</time><b data-noi18n>${E(x.g||'開台')}</b><small>${LB[phase(x)]}</small></a></li>`;
  const sec=FWK.page('show','節目單','<div id="shb"></div>');sec.querySelector('h2').textContent='實況中心';const B=sec.querySelector('#shb');
  const share=`<button type="button" class="btn" data-shc>複製這頁的網址</button>`;
  const one=x=>{const f=phase(x),s=start(x),g=GM.get(key(x.g))||games(x).map(n=>GM.get(key(n))).find(Boolean),p=prog(x),R=rec(x),C=clips(x),v=R.find(r=>/^https:/.test(r.vod||'')),live=on(x),G=games(x);
    const art=g&&A(()=>[...CV]).includes(g.id)?`<img src="covers/${g.id}.jpg" alt="">`:(x.who==='w'?['l','n']:[ART[x.who]?x.who:'l']).map(k=>`<img src="${ART[k]}" alt="">`).join('');
    const end=s&&x.dur?new Date(s+x.dur*6e4+288e5).toISOString().slice(11,16):'';
    const st={before:s?`<p class="sh-cd" data-at="${s}"></p>`:'<p class="sh-cd">時間還沒定，排好會更新在這裡。</p>',
      live:`<p class="sh-cd">現在正在直播！</p><p class="fw-act">${live.map((c,i)=>`<a class="btn${i?'':' p'}" href="https://www.twitch.tv/${c}" target="_blank" rel="noopener">到${NM[Object.keys(CH).find(k=>CH[k]===c)]}台看直播</a>`).join('')}</p>`,
      after:v?`<p class="fw-act"><a class="btn p" href="${E(v.vod)}" target="_blank" rel="noopener">看完整回放</a></p>`:'<p class="sh-cd">回放整理中，整理好會放在這裡。</p>',
      cancel:'<p class="sh-cd">這場停播了，下一場請看週表。</p>',gone:'<p class="sh-cd">這場已經不在週表上，下一場請看週表。</p>'}[f];
    const O=L().filter(y=>y.id!==x.id&&(p?p===prog(y):y.who===x.who)),nx=O.filter(y=>y.d>=tpe()),rel=[...nx.slice(0,3),...O.filter(y=>y.d<tpe()).slice(-3).reverse()].slice(0,4);
    B.innerHTML=`<article class="sh-c" data-f="${f}"><div class="sh-a${x.who==='w'&&!g?' two':''}">${art}<span>${LB[f]}</span></div><div class="sh-i"><h4 data-noi18n>${E(x.g||'開台')}</h4>
      <dl><div><dt>日期</dt><dd>${full(x.d)} <span>${md(x.d).slice(-3)}</span></dd></div><div><dt>時間</dt><dd>${s?`<time data-tz="${x.d}T${x.t.padStart(5,'0')}">${E(x.t)}</time>${end?` <span>到 ${end} 左右</span>`:''}`:'<span>未定</span>'}</dd></div>
      <div><dt>主台</dt><dd><span data-noi18n>${E(NM[x.who]||x.who)}</span></dd></div><div><dt>出場</dt><dd data-noi18n>${who(x).map(E).join('、')}</dd></div>${G.length?`<div><dt>玩的遊戲</dt><dd data-noi18n>${G.map(E).join('、')}</dd></div>`:''}</dl>
      ${st}<p class="fw-act">${f==='before'?'<a class="btn" href="#schedule">看週表、加到行事曆</a>':''}${p?`<a class="btn" href="#show/${p.k}">看這個節目的檔案</a>`:''}${share}</p></div></article>
      ${f==='after'&&C.length?`<h3 class="rm-s">這場的精華</h3><ul class="sh-l">${C.map(([t,u])=>`<li><a href="${E(u)}" target="_blank" rel="noopener"><b data-noi18n>${E(t)}</b><small>看影片</small></a></li>`).join('')}</ul>`:''}
      ${rel.length?`<h3 class="rm-s">相關場次</h3><ul class="sh-l">${rel.map(row).join('')}</ul>`:''}<p class="sh-bk"><a class="btn" href="#schedule">回週表</a></p>`;tick()};
  const file=p=>{const all=L().filter(x=>prog(x)===p),air=all.filter(x=>x.st!=='cancel'&&rec(x).length),ns=[...new Set(all.filter(x=>x.st!=='cancel').flatMap(who))],G=[...new Set(air.flatMap(games))],C=air.flatMap(clips),next=all.find(x=>['before','live'].includes(phase(x))),past=all.filter(x=>x!==next&&!['before','live'].includes(phase(x))).reverse(),fut=all.filter(x=>x!==next&&phase(x)==='before');
    B.innerHTML=`<article class="sh-f"><h4 data-noi18n>${E(p.n)}</h4><p>${p.x}</p><dl><div><dt>最早的紀錄</dt><dd>${air[0]?`<span>${full(air[0].d)}</span>`:'<span>還沒有</span>'}</dd></div><div><dt>已播集數</dt><dd>${air.length?`<span>${air.length} 集</span>`:'<span>還沒有</span>'}</dd></div><div><dt>出場成員</dt><dd data-noi18n>${ns.map(E).join('、')||'—'}</dd></div>${G.length?`<div><dt>玩過的遊戲</dt><dd data-noi18n>${G.map(E).join('、')}</dd></div>`:''}</dl>
      <p class="small">從 2027 年 1 月開始記錄。有下播紀錄的才算一集，停播的不算；更早的場次沒有紀錄，所以不列。</p><p class="fw-act">${share}</p></article>
      ${next?`<h3 class="rm-s">下一集</h3><ul class="sh-l">${row(next)}</ul>`:''}${fut.length?`<h3 class="rm-s">之後的場次</h3><ul class="sh-l">${fut.map(row).join('')}</ul>`:''}${C.length?`<h3 class="rm-s">代表精華</h3><ul class="sh-l">${C.slice(0,6).map(([t,u])=>`<li><a href="${E(u)}" target="_blank" rel="noopener"><b data-noi18n>${E(t)}</b><small>看影片</small></a></li>`).join('')}</ul>`:''}
      ${past.length?`<h3 class="rm-s">歷次場次</h3><ul class="sh-l">${past.map(row).join('')}</ul>`:''}<p class="sh-bk"><a class="btn" href="#schedule">回週表</a></p>`};
  const at=()=>{let h=location.hash;try{h=decodeURIComponent(h)}catch(e){}return h==='#show'?'maji':h.startsWith('#show/')?h.slice(6):null};
  const draw=()=>{const k=at();if(k===null)return;const p=PROG.find(p=>p.k===k),x=S[k];if(p)return file(p);if(x)return one(x);
    B.innerHTML=got?'<div class="sh-f"><h4>找不到這一場</h4><p>可能是網址少了幾個字，或是這場比網站開始記錄還早。</p><p class="fw-act"><a class="btn p" href="#schedule">看週表</a></p></div>':'<p class="lvo">讀取中…</p>'};
  const tick=()=>{const c=B.querySelector('[data-at]');if(!c)return;const m=Math.ceil((+c.dataset.at-Date.now())/6e4);c.textContent=m<=0?'時間到了，正在等開台。':m<60?`再 ${m} 分鐘開台`:m<1440?`再 ${Math.floor(m/60)} 小時 ${m%60} 分鐘開台`:`再 ${Math.floor(m/1440)} 天 ${Math.floor(m%1440/60)} 小時開台`};
  setInterval(()=>{if(at()!==null&&!document.hidden){const x=S[at()],a=B.querySelector('.sh-c');if(x&&a&&a.dataset.f!==phase(x))draw();else tick()}},2e4);
  document.addEventListener('twitch',e=>{LIVE=e.detail?.st||{};if(S[at()]&&B.querySelector('.sh-c')?.dataset.f!==phase(S[at()]))draw()});
  addEventListener('hashchange',()=>{if(at()!==null){draw();load()}});if(at()!==null){draw();load()}
  B.addEventListener('click',async e=>{const b=e.target.closest('[data-shc]');if(!b)return;const u=location.href;try{await navigator.clipboard.writeText(u);b.textContent='已複製網址'}catch(x){prompt('這頁的網址',u)}setTimeout(()=>b.textContent='複製這頁的網址',2500)});
  // 週表、未來 30 天的每一場都連到自己的節目頁
  const mark=()=>document.querySelectorAll('#week [data-sd],#sch30 [data-sd]').forEach(r=>{if(r.querySelector('.sh-go'))return;const [d,w,t]=r.dataset.sd.split('|'),x=Object.values(S).find(x=>x.d===d&&x.who===w&&(x.st==='tbd'?'':x.t||'')===t);if(!x)return;
    (r.querySelector('.w,.s30g')||r).insertAdjacentHTML('beforeend',`<a class="sh-go" href="#show/${E(x.id)}">節目單</a>`)});
  const wk=document.getElementById('week');if(wk){new MutationObserver(mark).observe(wk,{childList:true});mark()}
  window.FWshow={list:()=>S,phase};
  FWK.en({'節目單':'Programme','實況中心':'Live','開台前':'Coming up','正在直播':'Live now','已結束':'Ended','停播':'Cancelled','已從週表移除':'Removed from the schedule','日期':'Date','時間':'Time','主台':'Host channel','出場':'With','玩的遊戲':'Games','看週表、加到行事曆':'Schedule and calendar','看這個節目的檔案':'About this show','複製這頁的網址':'Copy this link','已複製網址':'Link copied','這場的精華':'Highlights','看影片':'Watch','相關場次':'Related streams','回週表':'Back to schedule','看週表':'See the schedule',
    '時間還沒定，排好會更新在這裡。':'The time is not set yet. It will be updated here.','現在正在直播！':'Live right now!','看完整回放':'Watch the full replay','回放整理中，整理好會放在這裡。':'The replay is not ready yet. It will appear here.','這場停播了，下一場請看週表。':'This stream was cancelled. See the schedule for the next one.','這場已經不在週表上，下一場請看週表。':'This stream is no longer on the schedule. See the schedule for the next one.','時間到了，正在等開台。':"It's time. Waiting for the stream to start.",
    '最早的紀錄':'Earliest record','已播集數':'Episodes aired','還沒有':'None yet','出場成員':'Members','玩過的遊戲':'Games played','下一集':'Next episode','之後的場次':'After that','代表精華':'Highlights','歷次場次':'Past streams','找不到這一場':"We can't find this stream",'可能是網址少了幾個字，或是這場比網站開始記錄還早。':'The link may be incomplete, or the stream is older than our records.','珞珞、諾琳和麻吉們的固定聚會，每週日晚上一起玩。':'Luoluo, Noreen and friends play together every Sunday night.','從 2027 年 1 月開始記錄。有下播紀錄的才算一集，停播的不算；更早的場次沒有紀錄，所以不列。':'Records start in January 2027. Only streams with an end-of-stream record count as episodes; cancelled ones do not. Older streams are not listed.'},
    [[/^再 (\d+) 分鐘開台$/,(m,a)=>`Starts in ${a} min`],[/^再 (\d+) 小時 (\d+) 分鐘開台$/,(m,a,b)=>`Starts in ${a} h ${b} min`],[/^再 (\d+) 天 (\d+) 小時開台$/,(m,a,b)=>`Starts in ${a} d ${b} h`],[/^(\d+) 集$/,(m,a)=>a],[/^到 (\S+) 左右$/,(m,a)=>`until about ${a}`],[/^到(珞珞|諾琳)台看直播$/,(m,a)=>`Watch on ${a==='珞珞'?'Luoluo':'Noreen'}'s channel`],
     [/^(\d+\/\d+)?（([日一二三四五六])）$/,(m,a,b)=>`${a?a+' ':''}(${['Sun','Mon','Tue','Wed','Thu','Fri','Sat']['日一二三四五六'.indexOf(b)]})`]])}
