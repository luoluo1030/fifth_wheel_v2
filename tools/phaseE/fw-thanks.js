/* fw-thanks：粉絲互動「💝 特別感謝」（#thanks，2026-12-19）——電影片尾名單
   - 資料兩個來源：
     1. 後台手動新增的感謝名單：資料 repo 的 thanks 集合 → 匯出成 const TY=[{id,n(名字),r(分類),x(一句感謝),who(l/n/b),link}]
     2. Twitch 訂閱者：fw-live Worker GET /api/subs（每 5 分鐘更新；只有顯示名稱、Tier、贈訂者；後台的「不公開名單」已先濾掉）
        { at, off, ch:{ l:{ok,n,t:{3:[],2:[],1:[]},g:[{n,c}],anon}, n:{...} } }
   - 版面：不用格子，做成黑色銀幕上的片尾字幕，自動往上捲。可以暫停、調速度、用滑鼠滾輪或手指拖曳快轉／倒帶，
     可以只看珞珞或諾琳頻道，也可以搜尋自己的名字（找到會停在那裡並發光）。「📜 攤開名單」改成一般頁面（減少動態效果的設定也會預設攤開）。
   - ?mock=true 或 ?tydemo=1 用內建示範名單 */
(()=>{
  const box=document.getElementById('tyroom');if(!box)return;
  const W='https://fw-live.cheryl-hsieh-1030.workers.dev';
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
  const qs=new URLSearchParams(location.search),DEMO=qs.get('mock')==='true'||qs.has('tydemo');
  const demoSubs=()=>({at:Date.now(),ch:{
    l:{ok:true,n:9,t:{3:['阿土伯'],2:['NightOwl','布丁'],1:['Alice','小籠包','momo_tw','Zed','起司貓','路過的']},g:[{n:'阿土伯',c:5},{n:'Kevin',c:1}],anon:2},
    n:{ok:true,n:5,t:{3:[],2:['花椰菜'],1:['Bob','蘑菇','sunny_day','老王']},g:[{n:'花椰菜',c:2}],anon:0}}});
  const demoTY=()=>[{id:'d1',n:'小明',r:'Mod',x:'每天幫忙顧聊天室'},{id:'d2',n:'阿繪',r:'繪師',x:'伍輪的頭像與表符',who:'b'},{id:'d3',n:'某某工作室',r:'合作夥伴',x:'2026 聯動企劃'},{id:'d4',n:'每一位剪精華的觀眾',r:'特別感謝'}];
  const tyData=()=>{const L=typeof TY!=='undefined'&&Array.isArray(TY)?TY:[];return L.length?L:(DEMO?demoTY():[])};
  let S=null,who='',flat=matchMedia('(prefers-reduced-motion: reduce)').matches,play=!flat,spd=1,off=0,last=0,raf=0,built=false,loading=false;

  const t2=ms=>ms?new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ms)):'';
  const names=(l,cls)=>l.length?`<ul class="ty-names ${cls}" data-noi18n>${l.map(n=>`<li>${E(n)}</li>`).join('')}</ul>`:'';
  function manual(){const L=tyData(),G=new Map();
    L.forEach(x=>{const r=x.r||'特別感謝';if(!G.has(r))G.set(r,[]);G.get(r).push(x)});
    return [...G].map(([r,l])=>`<section class="ty-blk"><h4>${E(r)}</h4><ul class="ty-pairs">${l.map(x=>{
      const nm=x.link&&/^https:\/\//.test(x.link)?`<a href="${E(x.link)}" target="_blank" rel="noopener">${E(x.n)}</a>`:E(x.n);
      return `<li class="${x.x?'':'solo'}">${x.x?`<span>${E(x.x)}</span>`:''}<b><span data-noi18n>${nm}</span>${x.who?`<small>${WN[x.who]||''}</small>`:''}</b></li>`}).join('')}</ul></section>`).join('')}
  function chan(w){const c=S?.ch?.[w];const nm=WN[w];
    if(!c||(!c.ok&&!c.n))return S&&!S.off?`<section class="ty-blk"><h4>${nm}頻道・訂閱者</h4><p class="ty-wait">名單準備中，晚點再來看看 🎞</p></section>`:'';
    const T=c.t||{};const tier=(k,stars,lbl)=>(T[k]||[]).length?`<p class="ty-tier"><i>${stars}</i>　${lbl}・${T[k].length} 位</p>${names(T[k],'t'+k)}`:'';
    const g=(c.g||[]).length||c.anon?`<h5>🎁 贈訂天使</h5>${(c.g||[]).length?`<ul class="ty-names gift" data-noi18n>${c.g.map(x=>`<li><b>${E(x.n)}</b>${x.c>1?`<small>× ${x.c}</small>`:''}</li>`).join('')}</ul>`:''}${c.anon?`<p class="ty-note">還有 ${c.anon} 份匿名贈訂，謝謝不留名的你</p>`:''}`:'';
    return `<section class="ty-blk"><h4>${nm}頻道・訂閱者<em>${c.n} 位 Twitch 訂閱者</em></h4>${tier(3,'★★★','Tier 3')}${tier(2,'★★','Tier 2')}${tier(1,'★','Tier 1')}${c.n?'':'<p class="ty-wait">目前還沒有訂閱者，你可以當第一位 💜</p>'}${g}</section>`}
  function rollHTML(){const ws=who?[who]:['l','n'];
    return `<div class="ty-open"><small>伍輪 FIFTH WHEEL presents</small><h3>特別感謝</h3><p>Special Thanks</p></div>
      ${manual()}${ws.map(chan).join('')}
      <div class="ty-end"><p>以及每一位來看台、聊天、剪精華、</p><p>默默開著台陪我們的你</p><p class="big">謝謝你們讓伍輪一直轉下去</p>
      <p class="see">— 下次開台見 —</p>
      <p class="fine">${S&&S.at?`訂閱名單每 5 分鐘自動更新・最後更新 ${t2(S.at)}<br>`:''}不想出現在名單上？在聊天室或私訊告訴我們，馬上幫你拿掉。</p></div>`}

  function shell(){box.innerHTML=`<div class="ty-bar">
      <button type="button" class="btn" data-ty="play"></button>
      <button type="button" class="chip" data-ty="spd" title="捲動速度"></button>
      <div class="cdchips" role="group" aria-label="看誰的頻道"><button type="button" class="chip" data-tw="" aria-pressed="true">兩個人</button><button type="button" class="chip" data-tw="l" aria-pressed="false">珞珞</button><button type="button" class="chip" data-tw="n" aria-pressed="false">諾琳</button></div>
      <button type="button" class="chip" data-ty="flat" aria-pressed="false">📜 攤開名單</button>
      <form class="ty-q" role="search"><input type="search" placeholder="找找你的名字" aria-label="在名單裡找名字" maxlength="40"><button class="btn" type="submit">🔎</button></form></div>
    <div class="ty-screen" tabindex="0" aria-label="特別感謝名單（空白鍵暫停／播放，上下鍵快轉）"><div class="ty-roll" aria-live="off"></div></div>
    <p class="ty-msg" role="status"></p>`;
    built=true;sync()}
  const scr=()=>box.querySelector('.ty-screen'),roll=()=>box.querySelector('.ty-roll'),msg=t=>{box.querySelector('.ty-msg').textContent=t||''};
  function sync(){if(!built)return;const p=box.querySelector('[data-ty="play"]');p.textContent=play?'⏸ 暫停':'▶ 播放';p.hidden=flat;
    box.querySelector('[data-ty="spd"]').textContent='速度 '+spd+'×';box.querySelector('[data-ty="spd"]').hidden=flat;
    const f=box.querySelector('[data-ty="flat"]');f.setAttribute('aria-pressed',flat);f.textContent=flat?'🎞 回到片尾捲動':'📜 攤開名單';
    box.querySelectorAll('[data-tw]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tw===who));
    scr().classList.toggle('flat',flat);place();loop()}
  function draw(){const first=!built||!roll().childElementCount;if(!built)shell();roll().innerHTML=rollHTML();if(first)off=H()*0.62;place()}  // 一打開就看得到片頭標題
  // off＝已經往上捲了多少；off=0 時第一行剛好在銀幕最下面
  const H=()=>scr().clientHeight,RH=()=>roll().scrollHeight;
  function place(){if(flat){roll().style.transform='';return}const h=H(),rh=RH();
    if(off>rh+h)off=0;if(off<0)off=rh+h+off;roll().style.transform=`translateY(${(h-off).toFixed(1)}px)`}
  const vis=()=>built&&location.hash==='#thanks'&&!document.hidden;
  function loop(){cancelAnimationFrame(raf);if(flat||!play||!vis())return;last=0;
    const f=t=>{if(!play||flat||!vis())return;if(last)off+=Math.min(t-last,100)*0.035*spd;last=t;place();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
  // 找名字：停在那一行並讓它發光
  function find(q){q=q.trim().toLowerCase();box.querySelectorAll('.hit').forEach(x=>x.classList.remove('hit'));if(!q){msg('');return}
    const hit=[...roll().querySelectorAll('li')].find(li=>li.textContent.toLowerCase().includes(q));
    if(!hit){msg('名單上沒有找到「'+q+'」。剛訂閱的話，最多等 5 分鐘就會出現；如果設定成不公開也不會顯示。');return}
    hit.classList.add('hit');msg('找到了！謝謝你 💜');
    if(flat){hit.scrollIntoView({block:'center',behavior:'smooth'});return}
    play=false;const r0=roll().getBoundingClientRect(),r1=hit.getBoundingClientRect();off=(r1.top-r0.top)+r1.height/2+H()/2;sync()}

  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!box.contains(b))return;
    if(b.dataset.ty==='play'){play=!play;sync()}
    else if(b.dataset.ty==='spd'){spd=spd===1?2:spd===2?0.5:1;sync()}
    else if(b.dataset.ty==='flat'){flat=!flat;if(!flat){play=true;off=H()*0.62}sync()}
    else if('tw' in b.dataset){who=b.dataset.tw;off=H()*0.62;draw();sync()}});
  box.addEventListener('submit',e=>{e.preventDefault();find(box.querySelector('.ty-q input').value)});
  // 滾輪、拖曳、方向鍵：快轉／倒帶（攤開模式就是一般捲動）
  box.addEventListener('wheel',e=>{if(flat||!e.target.closest('.ty-screen'))return;e.preventDefault();off+=e.deltaY*(e.deltaMode===1?30:1);place()},{passive:false});
  let dy=null;
  box.addEventListener('pointerdown',e=>{const s=e.target.closest('.ty-screen');if(!s||flat||e.target.closest('a'))return;dy=e.clientY;s.classList.add('drag');s.setPointerCapture(e.pointerId)});
  box.addEventListener('pointermove',e=>{if(dy==null)return;off-=e.clientY-dy;dy=e.clientY;place()});
  const up=()=>{if(dy==null)return;dy=null;scr()?.classList.remove('drag')};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
  box.addEventListener('keydown',e=>{if(!e.target.closest('.ty-screen')||flat)return;
    if(e.key===' '){play=!play;sync();e.preventDefault()}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){off+=e.key==='ArrowDown'?120:-120;place();e.preventDefault()}});
  addEventListener('resize',()=>built&&place());
  document.addEventListener('visibilitychange',()=>vis()&&loop());

  async function load(){if(loading)return;loading=true;
    try{if(DEMO)S=demoSubs();else{const r=await fetch(W+'/api/subs',{cache:'no-store'});S=r.ok?await r.json():S}}catch(e){}
    loading=false;const q=built&&box.querySelector('.ty-q input')?.value;draw();if(q)find(q)}
  let timer=0;
  const on=()=>{if(location.hash!=='#thanks'){clearInterval(timer);timer=0;return}
    if(!built){draw();load()}else{place();loop()}
    if(!timer&&!DEMO)timer=setInterval(load,300e3)};
  addEventListener('hashchange',on);on();
  window.FWty={reload:load};
})();
