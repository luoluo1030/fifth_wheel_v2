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
