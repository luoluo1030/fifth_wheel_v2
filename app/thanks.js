/* fw-thanks：粉絲互動「💝 特別感謝」（#thanks，2026-12-19）——電影片尾名單
   - 資料兩個來源：
     1. 後台手動新增的感謝名單：資料 repo 的 thanks 集合 → 匯出成 const TY=[{id,n(名字),r(分類),x(一句感謝),who(l/n/b),link}]
     2. Twitch 訂閱者：fw-live Worker GET /api/subs（每 5 分鐘更新；只有名字，2026-12-22 起不公開訂閱等級和贈訂份數；後台的「不公開名單」已先濾掉）
        { at, off, ch:{ l:{ok,n,l:[名字],g:[贈訂者名字],anon}, n:{...} } }
   - 版面（2026-12-27 改成博物館的名牌牆，原本是黑色銀幕）：每個名字是一塊黃銅名牌，釘在絨布展示板上自動往上捲。可以暫停、調速度、用滑鼠滾輪或手指拖曳快轉／倒帶，
     可以只看珞珞或諾琳頻道，也可以搜尋自己的名字（找到會停在那裡並發光）。「攤開看全部」改成在展示板裡自己捲（減少動態效果的設定也會預設攤開）。
   - ?mock=true 或 ?tydemo=1 用內建示範名單 */
(()=>{
  const box=document.getElementById('tyroom');if(!box)return;
  const W='https://fw-live.cheryl-hsieh-1030.workers.dev';
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
  const qs=new URLSearchParams(location.search),DEMO=qs.get('mock')==='true'||qs.has('tydemo');
  const demoSubs=()=>({at:Date.now(),ch:{
    l:{ok:true,n:9,l:['Alice','momo_tw','NightOwl','Zed','小籠包','布丁','阿土伯','起司貓','路過的'],g:['Kevin','阿土伯'],anon:true},
    n:{ok:true,n:5,l:['Bob','sunny_day','老王','花椰菜','蘑菇'],g:['花椰菜'],anon:false}}});
  const demoTY=()=>[{id:'d1',n:'小明',r:'Mod',x:'每天幫忙顧聊天室'},{id:'d2',n:'阿繪',r:'繪師',x:'伍輪的頭像與表符',who:'b'},{id:'d3',n:'某某工作室',r:'合作夥伴',x:'2026 聯動企劃'},{id:'d4',n:'每一位剪精華的觀眾',r:'特別感謝'}];
  const tyData=()=>{const L=typeof TY!=='undefined'&&Array.isArray(TY)?TY:[];return L.length?L:(DEMO?demoTY():[])};
  let S=null,who='',flat=matchMedia('(prefers-reduced-motion: reduce)').matches,play=!flat,spd=1,off=NaN,last=0,raf=0,built=false,loading=false;

  const t2=ms=>ms?new Intl.DateTimeFormat('zh-TW',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(ms)):'';
  const names=(l,cls)=>l.length?`<ul class="ty-names ${cls}" data-noi18n>${l.map(n=>`<li>${E(n)}</li>`).join('')}</ul>`:'';
  function manual(){const L=tyData(),G=new Map();
    L.forEach(x=>{const r=x.r||'特別感謝';if(!G.has(r))G.set(r,[]);G.get(r).push(x)});
    return [...G].map(([r,l])=>`<section class="ty-blk"><h4>${E(r)}</h4><ul class="ty-pairs">${l.map(x=>{
      const nm=x.link&&/^https:\/\//.test(x.link)?`<a href="${E(x.link)}" target="_blank" rel="noopener">${E(x.n)}</a>`:E(x.n);
      return `<li class="${x.x?'':'solo'}">${x.x?`<span>${E(x.x)}</span>`:''}<b><span data-noi18n>${nm}</span>${x.who?`<small>${WN[x.who]||''}</small>`:''}</b></li>`}).join('')}</ul></section>`).join('')}
  function chan(w){const c=S?.ch?.[w];const nm=WN[w];
    if(!c||(!c.ok&&!c.n))return S&&!S.off?`<section class="ty-blk"><h4>${nm}頻道・訂閱者</h4><p class="ty-wait">名單準備中，晚點再來看看</p></section>`:'';
    const g=(c.g||[]).length||c.anon?`<h5>贈訂天使</h5>${names((c.g||[]).map(x=>x.n||x),'gift')}${c.anon?`<p class="ty-note">也謝謝匿名贈訂、不留名的你</p>`:''}`:'';
    return `<section class="ty-blk"><h4>${nm}頻道・訂閱者<em>${c.n} 位 Twitch 訂閱者</em></h4>${names(c.l||[],'')}${c.n?'':'<p class="ty-wait">目前還沒有訂閱者，你可以當第一位</p>'}${g}</section>`}
  function rollHTML(){const ws=who?[who]:['l','n'];
    return `<div class="ty-open"><small>伍輪 FIFTH WHEEL presents</small><h3>特別感謝</h3><p>Special Thanks</p></div>
      ${manual()}${ws.map(chan).join('')}
      <div class="ty-end"><p>以及每一位來看台、聊天、剪精華、</p><p>默默開著台陪我們的你</p><p class="big">謝謝你們讓伍輪一直轉下去</p>
      <p class="see">— 下次開台見 —</p>
      <p class="fine">${S&&S.at?`訂閱名單每 5 分鐘自動更新・最後更新 ${t2(S.at)}`:''}</p></div>`}

  // 名牌牆：中間的絨布展示板是名單，左邊橢圓框下面找名字，右邊換頻道，地板上的牌子控制捲動。座標是 assets/fans/thanks.webp 的 1536×1024
  function shell(){box.insertAdjacentHTML('beforeend',`<div class="at f5p ty-board" style="--x:456;--y:202;--w:624;--h:412"><div class="ty-screen" tabindex="0" role="group" aria-label="特別感謝名單（空白鍵暫停／播放，上下鍵快轉）"><div class="ty-roll" aria-live="off"></div></div></div>
    <div class="at ty-bar" style="--x:448;--y:884;--w:640;--h:56"><button type="button" class="btn p" data-ty="play"></button><button type="button" class="btn" data-ty="spd" title="捲動速度"></button><button type="button" class="btn" data-ty="flat" aria-pressed="false">攤開看全部</button></div>
    <div class="at f5o ty-l" style="--x:98;--y:284;--w:264;--h:300"><div class="f5in"><b class="f5tag">找找你的名字</b><form class="ty-q" role="search"><input type="search" placeholder="輸入名字，名牌會發亮" aria-label="在名單裡找名字" maxlength="40"><button class="btn p" type="submit">找</button></form><p class="ty-msg" role="status"></p></div></div>
    <div class="at f5o ty-r" style="--x:1190;--y:284;--w:240;--h:300"><div class="f5in"><b class="f5tag">看誰的名單</b><div class="ty-who" role="group" aria-label="看誰的頻道"><button type="button" class="btn" data-tw="" aria-pressed="true">兩個人</button><button type="button" class="btn" data-tw="l" aria-pressed="false">珞珞</button><button type="button" class="btn" data-tw="n" aria-pressed="false">諾琳</button></div></div></div>
    <p class="at ty-hide" style="--x:388;--y:950;--w:760;--h:52">不想出現在名單上？在聊天室或私訊告訴我們，馬上幫你拿掉。名單只放名字，不顯示訂閱等級。</p>`);
    built=true;sync()}
  const scr=()=>box.querySelector('.ty-screen'),roll=()=>box.querySelector('.ty-roll'),msg=t=>{box.querySelector('.ty-msg').textContent=t||''};
  function sync(){if(!built)return;const p=box.querySelector('[data-ty="play"]');p.textContent=play?'暫停':'播放';p.hidden=flat;
    box.querySelector('[data-ty="spd"]').textContent='速度 '+spd+'×';box.querySelector('[data-ty="spd"]').hidden=flat;
    const f=box.querySelector('[data-ty="flat"]');f.setAttribute('aria-pressed',flat);f.textContent=flat?'回到自動捲動':'攤開看全部';
    box.querySelectorAll('[data-tw]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tw===who));
    if(scr().classList.toggle('flat',flat))scr().scrollTop=0;place();loop()}
  function draw(){const first=!built||!roll().childElementCount;if(!built)shell();roll().innerHTML=rollHTML();if(first)off=NaN;place()}
  // off＝已經往上捲了多少；off=0 時第一行剛好在銀幕最下面
  const H=()=>scr().clientHeight,RH=()=>roll().scrollHeight;
  function place(){if(flat){roll().style.transform='';return}const h=H(),rh=RH();if(!h)return;if(isNaN(off))off=h*.8;   // NaN＝從頭開始：片頭標題在上半部，一打開就看得到
   
    if(off>rh+h)off=0;if(off<0)off=rh+h+off;roll().style.transform=`translateY(${(h-off).toFixed(1)}px)`}
  const vis=()=>built&&location.hash==='#thanks'&&!document.hidden;
  function loop(){cancelAnimationFrame(raf);if(flat||!play||!vis())return;last=0;
    const f=t=>{if(!play||flat||!vis())return;if(last&&off===off)off+=Math.min(t-last,100)*0.035*spd;last=t;place();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
  // 找名字：停在那一行並讓它發光
  function find(q){q=q.trim().toLowerCase();box.querySelectorAll('.hit').forEach(x=>x.classList.remove('hit'));if(!q){msg('');return}
    const hit=[...roll().querySelectorAll('li')].find(li=>li.textContent.toLowerCase().includes(q));
    if(!hit){msg('名單上沒有找到「'+q+'」。剛訂閱的話，最多等 5 分鐘就會出現；如果設定成不公開也不會顯示。');return}
    hit.classList.add('hit');msg('找到了！謝謝你');
    if(flat){const s=scr();s.scrollTo({top:s.scrollTop+hit.getBoundingClientRect().top-s.getBoundingClientRect().top-s.clientHeight/2,behavior:'smooth'});return}
    play=false;const r0=roll().getBoundingClientRect(),r1=hit.getBoundingClientRect();off=(r1.top-r0.top)+r1.height/2+H()/2;sync()}

  box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!box.contains(b))return;
    if(b.dataset.ty==='play'){play=!play;sync()}
    else if(b.dataset.ty==='spd'){spd=spd===1?2:spd===2?0.5:1;sync()}
    else if(b.dataset.ty==='flat'){flat=!flat;if(!flat){play=true;off=NaN}sync()}
    else if('tw' in b.dataset){who=b.dataset.tw;off=NaN;draw();sync()}});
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
