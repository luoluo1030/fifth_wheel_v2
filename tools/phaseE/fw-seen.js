/* fw-seen（2026-12-31，外部精修第七～十輪）：
   - 博物館大廳：上次逛到哪、最近看過的 10 件館藏（資料在 fw-fun.js 的 FW.seen，只存在這台裝置，可以清除或不要記錄）
   - 各館篩選不到東西時「清除篩選」「隨機逛逛」兩個按鈕（畫面是 fw-fun.js 的 FWnone）
   - 換日：網頁開著過了台北時間 0 點，週表和倒數還是昨天的；沒人在用就自己重新整理，有人在用就出現提示條 */
{const FW=window.FW,E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,wait=(ok,fn,n=40)=>{const v=ok();if(v)fn(v);else if(n)setTimeout(()=>wait(ok,fn,n-1),150)};
  const A=f=>{try{const v=f();return Array.isArray(v)?v:[]}catch(e){return[]}};
  // 館：[館名, 還在不在, 打開]
  let vc=0;const vinyl=id=>{const v=A(()=>VN).find(v=>(v.id||v.t)===id);if(v){vc=Date.now();window.FWvinylAt?.(v)}};
  const mod=(n,w)=>[n,id=>{const L=window[w]?.list?.();return !L||!L.length||L.some(x=>String(x.id)===id)},id=>wait(()=>window[w]?.list?.().length&&window[w],m=>m.open(id))];
  const H={cards:mod('卡牌收藏櫃','FWcards'),books:mod('萬象藏書閣','FWbooks'),films:mod('光影放映室','FWfilms'),gear:mod('實況裝備庫','FWgear'),toys:mod('微奢收藏櫃','FWtoys'),treasure:mod('私房藏寶庫','FWtreasure'),store:mod('移動商店','FWstore'),
    vinyl:['黑膠收藏間',id=>A(()=>VN).some(v=>(v.id||v.t)===id),vinyl],pets:['小夥伴起居室',id=>A(()=>PETS).some(p=>p.id===id),null]};
  const go=x=>{const h=H[x.h];if(!h)return;if(!h[1](x.id)){location.hash='#'+x.h;return}
    if(x.h==='pets'){location.hash='#pet/'+encodeURIComponent(x.id);return}location.hash='#'+x.h;setTimeout(()=>h[2](x.id),150)};
  // 黑膠和小夥伴沒有共用的打開函式，在這裡接
  for(const t of['click','keydown'])document.getElementById('vinyl')?.addEventListener(t,()=>{vc=Date.now()},true);   // 一進黑膠頁會自動攤開第一張，那張不算看過
  if(window.FW4){const f=FW4.vinyl;FW4.vinyl=(v,d)=>{f?.(v,d);if(v&&Date.now()-vc<3000)window.FWseen('vinyl',v.id||v.t,v.t,v.f)}}
  const pet=()=>{const m=location.hash.match(/^#pet\/(.+)/);if(!m)return;const p=A(()=>PETS).find(p=>p.id===decodeURIComponent(m[1]));if(p)window.FWseen('pets',p.id,p.name,p.cover||'')};
  addEventListener('hashchange',pet);pet();

  /* ---- 大廳：接著逛＋最近翻閱的館藏 ---- */
  const at=document.querySelector('#museum .lb-way');
  if(at){const box=document.createElement('div');box.className='fw-seen';box.hidden=true;at.after(box);const t0=Date.now();
    const pic=x=>x.img?`<img ${typeof window.fwImgA==='function'?window.fwImgA(E(x.img),'80px'):`src="${E(x.img)}"`} alt="" loading="lazy" decoding="async">`:'<i aria-hidden="true">◆</i>';
    const draw=()=>{const o=FW.seen.get(),L=o.L.filter(x=>H[x.h]),last=L[0];box.hidden=!o.off&&!L.length;
      box.innerHTML=o.off?'<p>現在沒有記錄你看過哪些館藏。<button type="button" class="btn" data-sn="on">重新開始記錄</button></p>'
        :!L.length?'':`${last.at<t0?`<p class="fw-snr"><span>歡迎回來！上次你在${H[last.h][0]}看到「<b data-noi18n>${E(last.n)}</b>」。</span><button type="button" class="btn p" data-sn="0">接著逛</button></p>`:''}
        <details${last.at<t0?'':' open'}><summary>最近翻閱的館藏（${L.length} 件）</summary><ul>${L.map((x,i)=>`<li><button type="button" data-sn="${i}">${pic(x)}<b data-noi18n>${E(x.n)}</b><small>${H[x.h][0]}</small></button></li>`).join('')}</ul>
        <p class="fw-act"><button type="button" class="btn" data-sn="clr">清除紀錄</button><button type="button" class="btn" data-sn="off">不要再記錄</button></p><p class="small">只存在這台裝置的瀏覽器裡。</p></details>`};
    box.addEventListener('click',e=>{const k=e.target.closest('[data-sn]')?.dataset.sn;if(k==null)return;const o=FW.seen.get();
      if(k==='clr')FW.seen.set({off:false,L:[]});else if(k==='off')FW.seen.set({off:true,L:[]});else if(k==='on')FW.seen.set({off:false,L:[]});else{const x=o.L.filter(x=>H[x.h])[+k];if(x)go(x)}});
    document.addEventListener('fw-seen',draw);draw()}

  /* ---- 篩選不到：清除篩選、隨機逛逛 ---- */
  const clr=sec=>{sec.querySelectorAll('input[type=search]').forEach(i=>{if(i.value){i.value='';i.dispatchEvent(new Event('input',{bubbles:true}))}});
    sec.querySelectorAll('select').forEach(s=>{if(s.selectedIndex>0&&!/sort/i.test(s.id+(s.getAttribute('aria-label')||'')+Object.keys(s.dataset))&&!/排序/.test(s.getAttribute('aria-label')||'')){s.selectedIndex=0;for(const t of['input','change'])s.dispatchEvent(new Event(t,{bubbles:true}))}});
    // 按鈕一次只按一顆，按了整排會重畫，所以每次重新找
    for(let i=0;i<12;i++){const b=[...sec.querySelectorAll('button[data-v=""],[data-ft=""],#chips [data-i="0"]')].find(b=>(b.getAttribute('aria-pressed')??b.getAttribute('aria-selected'))==='false'&&!b.closest('[hidden]'));if(!b)break;b.click()}};
  document.addEventListener('click',e=>{const c=e.target.closest('[data-nclr]'),r=e.target.closest('[data-nrnd]');if(!c&&!r)return;const sec=(c||r).closest('.page');if(!sec)return;
    clr(sec);if(c){(sec.querySelector('input[type=search]')||sec.querySelector('h3'))?.focus?.({preventScroll:true});return}
    const h=r.dataset.nrnd,p=L=>L[Math.floor(Math.random()*L.length)];
    if(h==='games'){const g=p(window.FWG.G);if(g)window.FWG.find(g.id);return}
    const m=window[{cards:'FWcards',books:'FWbooks',films:'FWfilms',gear:'FWgear',toys:'FWtoys',closet:'FWcloset'}[h]],x=m&&p(m.list());if(x)m.open(x.id)});

  /* ---- 換日（台北時間） ---- */
  const q=new URLSearchParams(location.search),day=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date()),D0=day();
  if(!q.has('ctl')&&q.get('obs')!=='roll'){let last=Date.now(),off='';
    for(const t of['pointerdown','keydown','wheel','touchstart'])addEventListener(t,()=>{last=Date.now()},{passive:true,capture:true});
    const busy=()=>!!document.querySelector('dialog[open]')||[...document.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=hidden]),textarea')].some(i=>!i.readOnly&&i.value!==i.defaultValue)
      ||[...document.querySelectorAll('audio,video')].some(m=>!m.paused&&!m.muted)||!!document.querySelector('#fw-bgm,.fwpl iframe,.page.on iframe')||/^#(museum|hud|games-roll)$/.test(location.hash)||!document.hidden&&Date.now()-last<120000;
    // 換日重新整理後，週表還是原本選的那位成員
    const re=()=>{try{sessionStorage.setItem('fw-wf',document.querySelector('#wtabs [aria-pressed=true]')?.dataset.k||'')}catch(e){}location.reload()};
    try{const k=sessionStorage.getItem('fw-wf');sessionStorage.removeItem('fw-wf');if(k)document.querySelector(`#wtabs [data-k="${CSS.escape(k)}"]`)?.click()}catch(e){}
    const chk=()=>{if(day()===D0||!navigator.onLine)return;
      if(q.has('obs')||!busy()){re();return}
      if(off===day()||document.getElementById('fw-day'))return;const b=document.createElement('div');b.id='fw-day';b.setAttribute('role','status');b.innerHTML='<span>已經換日了，週表和倒數還是昨天的。</span><button type="button" class="btn p" data-d="1">重新整理</button><button type="button" class="btn" data-d="0">先不要</button>';
      b.addEventListener('click',e=>{const k=e.target.dataset?.d;if(k==='1')re();if(k==='0'){off=day();b.remove()}});document.body.append(b)};
    setInterval(chk,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)chk()});window.__fwday=chk}
}
