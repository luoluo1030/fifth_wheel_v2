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
  const capSt=ym=>{if(!cap)return['','歡迎來信洽詢'];const n=+cap[ym]||0;const full=Math.max(1,+B.full||3);return n>=full?['full','已滿檔']:n>=full-1?['busy','檔期緊湊']:['ok','尚有餘裕']};
  const q=$('fw5q');
  if(q){const ms=Array.from({length:6},(_,i)=>addM(ym0,i));
    q.elements.mon.innerHTML='<option value="">還不確定</option>'+ms.map(m=>{const[,t]=capSt(m);return `<option value="${m}">${m.replace('-','年')}月・${t}</option>`}).join('');
    const badge=()=>{const m=q.elements.mon.value;const o=$('fw5cap');if(!m){o.hidden=true;return}const[c,t]=capSt(m);o.hidden=false;o.className='fw5cap '+c;o.textContent=t};
    q.elements.mon.addEventListener('change',badge);
    const text=()=>{const v=new FormData(q);const ty=v.getAll('ty');const m=v.get('mon');
      if(FW.i18n?.get()==='en')return `[Collaboration inquiry] ${v.get('prod')||'(game or product)'}\n\nHi LuoLuo and Noreen,\n\nBrand / contact: ${v.get('brand')||''}\nGame or product: ${v.get('prod')||''}\nType: ${ty.length?ty.map(t=>FW.i18n.dict[t]||t).join(', '):'(not decided)'}\nPreferred month: ${m||'not sure yet'}\nBudget: ${FW.i18n.dict[v.get('bud')]||v.get('bud')||'not decided'}\nNotes: ${v.get('note')||''}\n\nLooking forward to hearing from you!`;
      return `【合作詢問】${v.get('prod')||'（遊戲或產品名稱）'}\n\n珞珞、諾琳你們好：\n\n品牌／窗口：${v.get('brand')||''}\n遊戲或產品：${v.get('prod')||''}\n合作形式：${ty.length?ty.join('、'):'（尚未決定）'}\n預計月份：${m?m.replace('-','年')+'月':'還不確定'}\n預算範圍：${v.get('bud')||'尚未決定'}\n其他說明：${v.get('note')||''}\n\n期待回覆，謝謝！`};
    const draw=()=>{$('fw5out').value=text()};q.addEventListener('input',draw);q.addEventListener('change',draw);draw();
    q.addEventListener('click',e=>{const b=e.target.closest('[data-q5]');if(!b)return;e.preventDefault();draw();
      if(b.dataset.q5==='copy')copy($('fw5out').value,b);
      if(b.dataset.q5==='mail'){if(!mail){copy($('fw5out').value,b);return}const t=$('fw5out').value;const[s,...r]=t.split('\n');location.href=`mailto:${mail}?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(r.join('\n').trim())}`}})}

  /* ---------- 5.1 FAQ 手風琴 ---------- */
  {const F=arr(B.faq).filter(x=>x&&x.q&&x.a);const L=F.length?F:[
      {q:'合作費用怎麼算？',a:'依合作形式、直播時長和交付內容個別報價。來信附上需求和預算範圍，我們三個工作天內回覆。'},
      {q:'可以指定遊玩內容或台詞嗎？',a:'可以提供重點和必提資訊，我們會用自己的風格自然帶到，不照稿念。'},
      {q:'直播結束後會提供數據嗎？',a:'會。我們會整理觀看人數、最高同時觀看、聊天互動和精華連結，做成結案報告給你。'},
      {q:'精華片段可以授權給品牌使用嗎？',a:'可以，授權範圍和期間在合作時談好就行。'},
      {q:'多久前要預約檔期？',a:'建議提前 3 到 4 週聯絡。上面的月份燈號會顯示目前檔期狀況。'}];
    $('fw5faq').innerHTML=L.map((x,i)=>`<details${i?'':' open'}><summary>${esc(x.q)}</summary><p>${esc(x.a)}</p></details>`).join('')}

  /* ---------- 5.1 獨立遊戲開發者投遞：有設定 Google 表單就送表單，沒有就開 Email ---------- */
  {const f=$('fw5indie');const cfg=FORMS&&FORMS.indie;const okF=cfg&&/^https:\/\/docs\.google\.com\/forms\/d\/e\/[\w-]+\/formResponse$/.test(cfg.a||'');const msg=f.querySelector('.fmsg');
    if(!okF&&!mail){f.hidden=true}
    f.addEventListener('submit',e=>{e.preventDefault();if(f.website.value)return;const n=f.elements.g.value.trim(),c=f.elements.c.value.trim();
      if(!n||!c){msg.textContent='請填遊戲名稱和聯絡方式';(n?f.elements.c:f.elements.g).focus();return}
      const u=f.elements.u.value.trim();if(u&&!/^https?:\/\//.test(u)){msg.textContent='連結要是 http:// 或 https:// 開頭';return}
      if(okF){const nm='fw5if';let ifr=document.querySelector(`iframe[name=${nm}]`);if(!ifr){ifr=document.createElement('iframe');ifr.name=nm;ifr.hidden=true;ifr.title='送出';document.body.append(ifr)}
        if(f.dataset.busy)return;
        const o=document.createElement('form');o.method='POST';o.action=cfg.a;o.target=nm;o.hidden=true;
        Object.entries(cfg.f||{}).forEach(([k,en])=>{const s=f.elements[k];if(!s||!/^entry\.\d+$/.test(en))return;const i=document.createElement('input');i.type='hidden';i.name=en;i.value=s.value.trim();o.append(i)});
        // 等 Google 表單真的有回應才說收到；15 秒沒回應就請對方再試，內容留著（跟推薦糞作、點歌同一套做法）
        const btn=f.querySelector('button[type=submit]');f.dataset.busy='1';if(btn)btn.disabled=true;msg.textContent='送出中…';
        const end=t=>{if(!f.dataset.busy)return;delete f.dataset.busy;clearTimeout(tm);if(btn)btn.disabled=false;ifr.onload=null;o.remove();msg.textContent=t};
        const tm=setTimeout(()=>end('好像沒有送出去，請稍後再試一次'),15000);
        document.body.append(o);ifr.onload=()=>{try{if(ifr.contentDocument?.URL==='about:blank')return}catch(e){}f.reset();end('收到了！我們看過會用你留的方式聯絡你 🎮')};o.submit();return}
      location.href=`mailto:${mail}?subject=${encodeURIComponent('【獨立遊戲投遞】'+n)}&body=${encodeURIComponent(`遊戲名稱：${n}\n連結：${u}\n聯絡方式：${c}\n\n${f.elements.m.value.trim()}`)}`;msg.textContent='已經幫你打開 Email，按送出就完成了！'})}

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
      return{y,rv:rv.length,kuso:ks.length,worst:ks[0]?(GM.get(ks[0].id)?.n||ks[0].n||''):'',worstV:ks[0]?kv(ks[0]):0,vn:vn.length,vnLast:vn.sort((a,b)=>String(b.got).localeCompare(a.got))[0]||null,
        sing:pf.length,songs:new Set(pf).size,art:top(pf.map(s=>s.a)),lang:top(pf.map(s=>s.l))}};
    const card=async(s,k)=>{const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');const BG=[['#ffd23f','#1b1410'],['#b7b8ff','#1b1410'],['#ffb0b0','#1b1410'],['#9fe3b0','#1b1410'],['#1b1410','#ffd23f']][k];
      x.fillStyle=BG[0];x.fillRect(0,0,1080,1920);x.strokeStyle=BG[1];x.lineWidth=14;x.strokeRect(7,7,1066,1906);x.fillStyle=BG[1];x.textBaseline='alphabetic';
      const T=(t,sz,y,w=900)=>{x.font=`900 ${sz}px "Noto Sans TC",sans-serif`;x.fillText(FW.fitText(x,t,w),90,y)};const S=(t,sz,y)=>{x.font=`700 ${sz}px "Noto Sans TC",sans-serif`;x.fillText(FW.fitText(x,t,900),90,y)};
      S('FIFTH WHEEL WRAPPED',40,150);S(s.y,40,205);
      if(k===0){T('伍輪',200,700);T('年度回顧',140,880);S(`${s.y} 年，我們一起受苦了`,54,1080);S('往右滑看看今年發生了什麼 >>',40,1700)}
      if(k===1){S('今年鑑定的糞作',60,560);T(String(s.kuso),360,960);S('款',60,1060);if(s.worst){S('年度最糞',48,1300);T(s.worst,80,1410);S(`糞作指數 ${s.worstV} / 10`,44,1490)}else S('今年還沒有鑑定紀錄',48,1300)}
      if(k===2){S('今年新收的黑膠',60,560);T(String(s.vn),360,960);S('張',60,1060);if(s.vnLast){const im=await FW.loadImg(s.vnLast.f||'');if(im){x.save();x.drawImage(im,90,1150,420,420);x.restore();x.strokeRect(90,1150,420,420)}S('最新入手',40,1110);x.save();x.translate(im?560:0,0);T(s.vnLast.t,54,1300,im?430:900);S(s.vnLast.a||'',38,1370);x.restore()}}
      if(k===3){S('今年歌回唱了',60,560);T(String(s.sing),360,960);S(`次・${s.songs} 首歌`,60,1060);if(s.art){S('最常唱的歌手',44,1300);T(s.art[0],80,1400);S(`唱了 ${s.art[1]} 次`,40,1470)}if(s.lang){S(`最常唱的語言：${s.lang[0]}`,44,1600)}}
      if(k===4){T('明年',180,700);T('繼續一起',140,880);T('受苦吧！',140,1060);S('#伍輪年度回顧',48,1500);S('luoluo1030.github.io/fifth_wheel_v2',36,1700)}
      return c};
    let cur=[];const draw=async y=>{const s=stat(y);box.innerHTML='<p class="lvo">產生中…</p>';cur=await Promise.all([0,1,2,3,4].map(k=>card(s,k)));box.innerHTML='';
      cur.forEach((c,i)=>{const f=document.createElement('figure');f.append(c);const b=document.createElement('button');b.className='btn';b.type='button';b.textContent='⬇ 下載這張';b.onclick=async()=>{if(!await FW.shareCanvas(c,`fifthwheel-wrapped-${y}-${i+1}.png`))alert('這張圖暫時無法下載，請稍後再試')};f.append(b);box.append(f)})};
    const sel=$('fw5wy');sel.innerHTML=yrs.map(y=>`<option>${y}</option>`).join('');sel.value=yd;sel.addEventListener('change',()=>draw(sel.value));
    let done=false;const go=()=>{if(location.hash==='#wrapped'&&!done){done=true;draw(sel.value)}};addEventListener('hashchange',go);go()}

  /* 5.2 語言：依上次選擇套用 */
  if(FW.i18n){FW.i18n.set(FW.i18n._init);document.addEventListener('click',e=>{if(e.target.closest('button[data-fwlang]'))setTimeout(()=>q?.dispatchEvent(new Event('change')),0)})}
}
