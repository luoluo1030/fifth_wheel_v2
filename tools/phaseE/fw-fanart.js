/* fw-fanart：博物館「🎨 異想創意館」（#fanart，2026-12-19）
   - 資料：資料 repo 的 fanart 集合 → 匯出成 const FA=[...]（圖在網站 fanart/<id>.jpg，旁邊有 _thumb_400w／_full_1200w.webp）
     id n(作品名) ar(作者署名) al(作者連結 https) k(fan 觀眾二創／com 委託／gift 贈圖) who(l/n/b 畫的是誰) aid(作者識別碼，改名也不變) dt(日期) one(作者的話) note(伍輪的感想) tags[] img w h(圖的寬高)
     沒勾作者同意 ok 的、私人筆記 priv 本來就不匯出
   - 版面：畫家的畫室。大拱窗外的天空跟著台北時間變，窗前畫架放最新的一件；其他作品大小錯落，用鍊子掛在黃銅掛畫軌，
     觀眾二創用木框、委託作品用金框，每幅上面有一盞畫燈。點作品打開「展品說明牌」檢視窗，可以左右翻上一件／下一件
   - 防下載（網頁沒辦法真的防止，只能嚇阻）：圖在後台上傳時就縮小並燒進浮水印；網站上圖片上面蓋一層透明遮罩、
     禁止右鍵、拖曳、iOS 長按選單；不提供原圖連結。截圖擋不了
   - ?art=<id>#fanart 直接打開一件
   - ?mock=true 且沒有資料時用內建示範資料；?adem=1 一律用示範資料（自動測試用，有真的資料之後也測得到）（SVG 色塊畫） */
(()=>{
  const box=document.getElementById('artroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('fanart/')?GHV+p:p;
  const WN={l:'珞珞',n:'諾琳',b:'珞珞與諾琳'};
  const K={fan:['💌','二創'],com:['🖌','委託'],gift:['🎁','贈圖']};
  const HASH=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
  const svg=(w,h,a,b,c)=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w*.62}" cy="${h*.38}" r="${Math.min(w,h)*.22}" fill="${c}" opacity=".85"/><path d="M0 ${h*.8} Q ${w*.3} ${h*.6} ${w*.55} ${h*.78} T ${w} ${h*.7} V ${h} H 0Z" fill="#0003"/></svg>`);
  const demo=()=>[
    {id:'a1',n:'雪夜的伍輪',ar:'小雪繪工房',al:'https://x.com/',k:'fan',who:'b',dt:'2026-12-10',w:900,h:1200,img:svg(900,1200,'#1d3557','#a8dadc','#f1faee'),one:'看了聖誕節的那場直播，想畫兩個人在雪地裡比賽堆雪人！',note:'收到的時候真的超感動，諾琳的圍巾顏色完全對！',tags:['聖誕','Q版']},
    {id:'a2',n:'珞珞的生日蛋糕',ar:'阿綠',aid:'dm2',k:'fan',who:'l',dt:'2026-11-03',w:1200,h:900,img:svg(1200,900,'#ffb4a2','#e5989b','#fff3b0'),one:'生日快樂！把直播時許的願望畫成蛋糕上的蠟燭。',tags:['生日']},
    {id:'a3',n:'新衣裝立繪',ar:'Mochi',al:'https://www.pixiv.net/',k:'com',who:'n',dt:'2026-10-20',w:800,h:1400,img:svg(800,1400,'#3d405b','#81b29a','#f2cc8f'),one:'這次的設計主題是「秋天的森林圖書館」。',note:'諾琳的新衣裝立繪，已經在開台畫面用上了。',tags:['立繪','委託']},
    {id:'a4',n:'糞作輪盤之夜',ar:'路人甲',k:'fan',who:'b',dt:'2026-09-14',w:1200,h:1200,img:svg(1200,1200,'#6a4c93','#1982c4','#ffca3a'),one:'輪盤轉到那款遊戲的瞬間，聊天室笑翻。',tags:['迷因','直播回顧']},
    {id:'a5',n:'貓咪店長',ar:'Kumo',k:'fan',who:'l',dt:'2026-08-01',w:1000,h:800,img:svg(1000,800,'#f4a261','#2a9d8f','#e9c46a'),tags:['小夥伴']},
    {id:'a6',n:'伍輪 Logo 動態圖',ar:'Pixel 小舖',al:'https://www.instagram.com/',k:'com',who:'b',dt:'2026-06-18',w:1400,h:800,img:svg(1400,800,'#264653','#e76f51','#e9c46a'),one:'把 Logo 做成像素風，開台前的倒數畫面會用到。',tags:['Logo','像素']},
    {id:'a7',n:'一起打電動',ar:'綠綠',aid:'dm2',k:'gift',who:'b',dt:'2026-05-05',w:900,h:900,img:svg(900,900,'#90be6d','#277da1','#f9c74f'),tags:['日常']}];
  const SRC=(typeof FA!=='undefined'&&Array.isArray(FA))?FA:[];
  const ALL=(/[?&]adem=1\b/.test(location.search)?demo():SRC.length?SRC:/[?&]mock=true\b/.test(location.search)?demo():[]).filter(a=>a&&a.img&&a.ar)
    .map(a=>({...a,n:a.n||'無題',k:K[a.k]?a.k:'fan',tags:Array.isArray(a.tags)?a.tags.filter(Boolean):[],img:fx(a.img),ar_:(+a.w>0&&+a.h>0)?Math.max(.45,Math.min(2.2,a.w/a.h)):.8}));
  // 畫室一角：大拱窗、畫架、矮櫃；h 是畫架上的畫布，side 是旁邊的字
  const scene=(h,side)=>`<div class="fa-scene"><div class="fa-win"><i class="fa-sky" aria-hidden="true"></i><i class="fa-window" aria-hidden="true"></i><i class="fa-stool" aria-hidden="true"></i><div class="fa-easel">${h}</div></div><div class="fa-side">${side}<i class="fa-chest" aria-hidden="true"></i></div></div>`;
  if(!ALL.length){box.innerHTML=scene('<div class="fa-hero fa-canvas"><p>異想創意館佈展中，作品很快就會掛上牆！</p></div>','')
    +`<div class="fa-wall fa-empty" aria-hidden="true">${[['gold',.8],['paint',1.3],['wood',1],['oval',.8]].map(([f,a])=>`<div class="fa-pc fa-s" style="--dy:0px;--ar:${a}"><div class="fa-hang"><span class="fa-frame fa-f-${f}"><span class="fa-art"></span></span></div></div>`).join('')}</div>`;return}

  const dTxt=d=>{const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(d||'');if(!m)return '';return m[1]+' 年'+(m[2]?` ${+m[2]} 月`:'')+(m[3]?` ${+m[3]} 日`:'')};
  // 每件作品的畫框、大小、掛的高度依 id 固定，重新整理也不會亂跳
  const look=a=>{const h=HASH(a.id),oval=a.ar_>=.68&&a.ar_<=.95&&h%3===0;
    return {fr:a.k==='com'?(oval?'oval':'gold'):h%2?'wood':'paint',sz:['m','s','m','l','s','m'][(h>>3)%6],dy:((h>>9)%4)*13}};
  // 同一位作者：看識別碼 aid，沒有的才看署名
  const AK=a=>a.aid||'n:'+a.ar;
  // 篩選
  const F={k:'',ar:'',who:''};
  const nameOf=W=>[...W].sort((a,b)=>String(b.dt||'').localeCompare(String(a.dt||'')))[0].ar;
  const ARS=[...new Set(ALL.map(AK))].map(k=>{const W=ALL.filter(a=>AK(a)===k);return [nameOf(W),W.length,k]}).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
  const WHOS=['l','n','b'].filter(w=>ALL.some(a=>a.who===w));
  const cnt=k=>ALL.filter(a=>!k||a.k===k).length;
  box.innerHTML=`<div class="fa-ctl"><div class="fa-tabs" role="tablist" aria-label="展區"><button type="button" role="tab" data-ak="" aria-selected="true">全部展品 <small>${cnt('')}</small></button>${Object.keys(K).filter(cnt).map(k=>`<button type="button" role="tab" data-ak="${k}" aria-selected="false">${K[k][1]} <small>${cnt(k)}</small></button>`).join('')}</div>
      <div class="fa-bar">${ARS.length>1?`<label class="fa-sel"><span>創作者</span><select data-as="ar"><option value="">全部</option>${ARS.map(([n,c,k])=>`<option value="${E(k)}">${E(n)}（${c}）</option>`).join('')}</select></label>`:''}
      ${WHOS.length>1?`<div class="cdchips" role="group" aria-label="畫的是誰"><button type="button" class="chip" data-aw="" aria-pressed="true">全部</button>${WHOS.map(w=>`<button type="button" class="chip" data-aw="${w}" aria-pressed="false">${E(w==='b'?'兩個人':WN[w])}</button>`).join('')}</div>`:''}</div></div>
    <div id="fawall" aria-live="polite"></div>
    <p class="small fa-legal">🎨 每件作品的著作權都屬於原作者，經作者同意後展出。圖片有浮水印，僅供欣賞，請勿下載、轉載或商業使用。</p>
    <dialog class="fa-dlg" id="fadlg" aria-label="展品說明"><div id="faview"></div></dialog>
    <dialog class="fa-dlg fa-adlg" id="faadlg" aria-label="繪師展牆"><div id="faaview"></div></dialog>`;
  const wall=box.querySelector('#fawall'),dlg=box.querySelector('#fadlg'),view=box.querySelector('#faview');
  const list=()=>ALL.filter(a=>(!F.k||a.k===F.k)&&(!F.ar||AK(a)===F.ar)&&(!F.who||a.who===F.who||a.who==='b'));
  let cur=[];
  const lab=a=>E(a.n+'，作者 '+a.ar+'，'+K[a.k][1]);
  const piece=a=>{const L=look(a);
    return `<figure class="fa-pc fa-${L.sz}" style="--dy:${L.dy}px;--ar:${a.ar_}"><div class="fa-hang"><span class="fa-lamp" aria-hidden="true"></span>
      <button type="button" class="fa-frame fa-f-${L.fr}" data-a="${E(a.id)}" aria-label="${lab(a)}"><span class="fa-art">
      <img ${IMGA(E(a.img),'(max-width:760px) 45vw, 360px')} alt="" loading="lazy" decoding="async" draggable="false"></span></button></div>
      <figcaption class="fa-plate"><b>${E(a.n)}</b><span>© ${E(a.ar)}</span></figcaption></figure>`};
  // 畫架上放日期最新的一件（換篩選就換成那個展區最新的），其他照原本順序掛牆上
  const render=()=>{const L=list(),top=L.reduce((m,a)=>!m||String(a.dt||'')>String(m.dt||'')?a:m,null);cur=top?[top,...L.filter(a=>a!==top)]:[];
    wall.innerHTML=top?scene(`<button type="button" class="fa-hero" style="--ar:${top.ar_}" data-a="${E(top.id)}" aria-label="${lab(top)}"><span class="fa-art"><img ${IMGA(E(top.img),'460px')} alt="" decoding="async" draggable="false"></span></button>`,
      `<div class="fa-new"><small>最新作品</small><b>${E(top.n)}</b><span>© ${E(top.ar)}</span>${top.one?`<q>${E(top.one)}</q>`:''}</div>`)
      +(cur.length>1?`<div class="fa-wall">${cur.slice(1).map(piece).join('')}</div>`:''):'<p class="fa-none">這個展區還沒有作品，換個篩選看看。</p>';
    box.querySelectorAll('[data-ak]').forEach(b=>b.setAttribute('aria-selected',b.dataset.ak===F.k))};
  render();

  box.addEventListener('click',e=>{const t=e.target.closest('[data-ak]');if(t){F.k=t.dataset.ak;render();return}
    const w=e.target.closest('[data-aw]');if(w){F.who=w.dataset.aw;box.querySelectorAll('[data-aw]').forEach(x=>x.setAttribute('aria-pressed',x===w));render();return}
    const a=e.target.closest('[data-a]');if(a&&!dlg.contains(a))open(a.dataset.a)});
  box.addEventListener('input',e=>{const s=e.target.closest('[data-as]');if(!s)return;F[s.dataset.as]=s.value;render()});

  // ---------- 防下載（嚇阻用）：右鍵、拖曳、長按都擋掉，並提醒一下 ----------
  let tip=null;const warn=(x,y)=>{tip?.remove();tip=document.createElement('div');tip.className='fa-tip';tip.setAttribute('role','status');
    tip.textContent='🎨 作品版權屬於作者，請勿下載或轉載';tip.style.left=Math.min(x,innerWidth-260)+'px';tip.style.top=(y+12)+'px';document.body.append(tip);
    const t=tip;setTimeout(()=>t.remove(),1800)};
  const art=e=>e.target.closest&&e.target.closest('.fa-art,.fa-big');
  box.addEventListener('contextmenu',e=>{if(art(e)){e.preventDefault();warn(e.clientX,e.clientY)}});
  box.addEventListener('dragstart',e=>{if(art(e))e.preventDefault()});
  box.addEventListener('selectstart',e=>{if(art(e))e.preventDefault()});

  // ---------- 展品說明牌（檢視窗） ----------
  let at=-1;
  const open=id=>{let i=cur.findIndex(x=>x.id===id),L=cur;if(i<0){L=ALL;i=ALL.findIndex(x=>x.id===id)}if(i<0)return;cur=L;at=i;const a=L[i];window.FWitem?.('fanart',a.id,a.n);
    const dl=[['類型',K[a.k][0]+' '+K[a.k][1]],['主角',WN[a.who]],['日期',dTxt(a.dt)]].filter(x=>x[1]);
    view.innerHTML=`<div class="fa-v"><div class="fa-stage"><div class="fa-big fa-f-${look(a).fr==='oval'?'gold':look(a).fr}" style="--ar:${a.ar_}"><img src="${E(IMG(a.img,'f'))}" alt="${E(a.n+'，作者 '+a.ar)}" decoding="async" draggable="false"></div>
      ${L.length>1?`<button type="button" class="fa-nv fa-prev" data-an="-1" aria-label="上一件">‹</button><button type="button" class="fa-nv fa-next" data-an="1" aria-label="下一件">›</button>`:''}</div>
      <div class="fa-label"><p class="fa-no">No. ${String(i+1).padStart(3,'0')} / ${String(L.length).padStart(3,'0')}</p><h3>${E(a.n)}</h3>
        <p class="fa-by">© <button type="button" class="fa-arb" data-aa="${E(AK(a))}" title="看這位繪師的所有作品">${E(a.ar)}</button>${a.al&&/^https:\/\//.test(a.al)?` <a href="${E(a.al)}" target="_blank" rel="noopener">前往作者頁面 ↗</a>`:''}</p>
        <dl>${dl.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>
        ${a.one?`<blockquote class="fa-one"><small>作者的話</small>${E(a.one)}</blockquote>`:''}
        ${a.note?`<p class="fa-note"><small>伍輪的感想</small>${E(a.note)}</p>`:''}
        ${a.tags.length?`<p class="fa-tg">${a.tags.map(t=>`<span>#${E(t)}</span>`).join('')}</p>`:''}
        <p class="fa-cr">本作品著作權屬於 ${E(a.ar)}，經作者同意展出。僅供欣賞，請勿下載、轉載或商業使用。</p>
        <div class="fa-x"><button class="btn" type="button" data-ax>關閉</button></div></div></div>`;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}window.FW?.sfx?.('slide')}};
  const step=d=>{if(cur.length<2)return;open(cur[(at+d+cur.length)%cur.length].id)};
  view.addEventListener('click',e=>{if(e.target.closest('[data-ax]')){dlg.close();return}const w=e.target.closest('[data-aa]');if(w){dlg.close();artist(w.dataset.aa);return}const n=e.target.closest('[data-an]');if(n)step(+n.dataset.an)});
  dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key==='ArrowRight'){e.preventDefault();step(1)}});// 擋掉全站的左右鍵，不然會一次跳兩件
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  // ---------- 繪師展牆：同一位繪師的作品照年份排 ----------
  const ad=box.querySelector('#faadlg'),av=box.querySelector('#faaview');
  const artist=k=>{const W=ALL.filter(a=>AK(a)===k).sort((a,b)=>String(b.dt||'').localeCompare(String(a.dt||'')));if(!W.length)return;
    const now=nameOf(W),old=[...new Set(W.map(a=>a.ar))].filter(n=>n!==now),first=W.map(a=>a.dt).filter(Boolean).sort()[0],link=W.map(a=>a.al).find(u=>/^https:\/\//.test(u||''));
    const Y=[...new Set(W.map(a=>(a.dt||'').slice(0,4)))];
    av.innerHTML=`<div class="fa-aw"><h3>${E(now)}</h3>${old.length?`<p class="fa-old">曾用署名：${old.map(E).join('、')}</p>`:''}
      <p class="fa-ast">展出 ${W.length} 件作品${first?`，第一件是 ${E(dTxt(first))}`:''}</p>${link?`<p><a class="btn" href="${E(link)}" target="_blank" rel="noopener">前往作者頁面 ↗</a></p>`:''}
      ${Y.map(y=>`<h4>${y?y+' 年':'未註明年份'}</h4><div class="fa-ag">${W.filter(a=>(a.dt||'').slice(0,4)===y).map(a=>`<button type="button" data-ao="${E(a.id)}" aria-label="${lab(a)}"><span class="fa-art" style="aspect-ratio:${a.ar_}"><img ${IMGA(E(a.img),'(max-width:760px) 42vw, 220px')} alt="" loading="lazy" decoding="async" draggable="false"></span><b>${E(a.n)}</b></button>`).join('')}</div>`).join('')}
      <div class="fa-x"><button class="btn" type="button" data-ax>關閉</button></div></div>`;
    try{ad.showModal()}catch(e){ad.setAttribute('open','')}ad.scrollTop=0;window.FW?.sfx?.('slide')};
  ad.addEventListener('click',e=>{if(e.target===ad||e.target.closest('[data-ax]')){ad.close();return}const b=e.target.closest('[data-ao]');if(b){ad.close();open(b.dataset.ao)}});
  // ?art=<id>#fanart 可以直接打開某一件
  let did=false;const deep=()=>{if(did||location.hash!=='#fanart')return;const id=new URLSearchParams(location.search).get('art');if(id){did=true;setTimeout(()=>open(id),80)}};
  addEventListener('hashchange',deep);deep();
  window.FWart={list:()=>ALL.slice(),open,artist};
})();
