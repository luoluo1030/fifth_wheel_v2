/* fw-seen（2026-12-31，外部精修第七～十輪）：
   - 博物館大廳：上次逛到哪、最近看過的 10 件館藏（資料在 fw-fun.js 的 FW.seen，只存在這台裝置，可以清除或不要記錄）
   - 各館篩選不到東西時「清除篩選」「隨機逛逛」兩個按鈕（畫面是 fw-fun.js 的 FWnone）
   - 續逛：回站時可以回到上次的展館、篩選和位置（localStorage fw-last）
   - 換日：網頁開著過了台北時間 0 點，週表和倒數還是昨天的；沒人在用就自己重新整理，有人在用就出現提示條 */
{const FW=window.FW,E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches,wait=(ok,fn,n=40)=>{const v=ok();if(v)fn(v);else if(n)setTimeout(()=>wait(ok,fn,n-1),150)};
  const A=f=>{try{const v=f();return Array.isArray(v)?v:[]}catch(e){return[]}};
  // 館：[館名, 還在不在, 打開]
  let vc=0;const vinyl=id=>{const v=A(()=>VN).find(v=>(v.id||v.t)===id);if(v){vc=Date.now();window.FWvinylAt?.(v)}};
  const mod=(n,w)=>[n,id=>{const L=window[w]?.list?.();return !L||!L.length||L.some(x=>String(x.id)===id)},id=>wait(()=>window[w]?.list?.().length&&window[w],m=>m.open(id))];
  const H={cards:mod('卡牌收藏櫃','FWcards'),books:mod('萬象藏書閣','FWbooks'),films:mod('光影放映室','FWfilms'),gear:mod('實況裝備庫','FWgear'),toys:mod('微奢收藏櫃','FWtoys'),treasure:mod('私房藏寶庫','FWtreasure'),posters:mod('定格海報牆','FWposters'),store:mod('移動商店','FWstore'),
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

  /* ---- 續逛（R08-16）：記住最後逛的展館、關鍵字、篩選、排序和位置；下次回站由訪客決定要不要接著逛。從展品連結進來的不問 ---- */
  {const HN={games:'遊戲收藏館','games-tomb':'棄坑墓園',kuso:'糞作鑑定所',songs:'歌回典藏廳',vinyl:'黑膠收藏間',cards:'卡牌收藏櫃',closet:'穿搭大衣櫃',gear:'實況裝備庫',books:'萬象藏書閣',films:'光影放映室',fanart:'異想創意館',posters:'定格海報牆',timeline:'時光標本室',toys:'微奢收藏櫃',want:'館長想入手',pets:'小夥伴起居室',treasure:'私房藏寶庫',store:'移動商店'};
    const KEY='fw-last',OKB=['w','i','l','sec','cc','dk','gc','ft','ak','aw','pk','tc','tf','km','emc','tag'],skip='.ts-lab,.tl-lab,form,dialog,[hidden]',ls=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
    const F=s=>[...s.querySelectorAll('input[type=search],select')].filter(i=>!i.closest(skip)&&!Object.keys(i.dataset).some(k=>/^tl[a-z]/.test(k))),
      B=s=>[...s.querySelectorAll('button')].filter(b=>!b.closest(skip)&&Object.keys(b.dataset).some(k=>OKB.includes(k))),on=b=>(b.getAttribute('aria-pressed')??b.getAttribute('aria-selected'))==='true',sig=b=>JSON.stringify({...b.dataset}),
      // 欄位用名字記，不用順序：館裡的資料變多時會多出選單（例如跨年後衣櫃多了「月份」），照順序還原會填錯格
      FK=s=>{const n={};return F(s).map(i=>{const k=i.tagName[0]+(i.id||i.name||JSON.stringify({...i.dataset}));n[k]=(n[k]||0)+1;return[n[k]>1?k+n[k]:k,i]})};
    let y=0,h='';const here=()=>{let k=location.hash.slice(1);if(k.startsWith('pet/'))k='pets';return HN[k]?k:''};
    const snap=()=>{const o=FW.seen.get();if(o.off||!h)return;const s=document.getElementById(h);if(!s)return;const x=o.L[0];
      try{localStorage.setItem(KEY,JSON.stringify({h,y,at:Date.now(),f:FK(s).map(([k,i])=>[k,i.value]),b:B(s).filter(on).map(sig),q:F(s).find(i=>i.type==='search'&&i.value)?.value.slice(0,40)||'',it:x?.h===h?{id:x.id,n:x.n}:null}))}catch(e){}};
    const L=ls(KEY),q=new URLSearchParams(location.search);let fresh=true;try{fresh=!sessionStorage.getItem('fw-ses');sessionStorage.setItem('fw-ses','1')}catch(e){}
    let t,mute=0;const later=()=>{if(mute||!h||h!==here())return;clearTimeout(t);t=setTimeout(()=>{if(h===here()){y=Math.round(scrollY);snap()}},600)};
    const enter=()=>{const k=here();if(k!==h&&h)snap();if(k){h=k;y=0;later()}};
    for(const e of['scroll','click','input','change'])addEventListener(e,later,{passive:true,capture:true});
    addEventListener('hashchange',enter);addEventListener('pagehide',()=>{if(h&&h===here())snap()});enter();
    const say=m=>{const b=document.createElement('div');b.className='fw-404';b.setAttribute('role','status');b.textContent=m;document.body.append(b);setTimeout(()=>b.remove(),7000)};
    const back=x=>{mute=1;location.hash='#'+x.h;const s=document.getElementById(x.h);let n=0;const mk=JSON.stringify;
      const go=()=>{n++;let miss=0;
        // 舊紀錄只有值、沒有欄位名字：欄位數一樣才照順序放，不一樣就只放回搜尋的字
        const K=FK(s),f=typeof x.f?.[0]!=='string'?x.f||[]:x.f.length===K.length?K.map(([k],n)=>[k,x.f[n]]):K.filter(a=>x.q&&a[1].type==='search').slice(0,1).map(a=>[a[0],x.q]);
        // 按鈕按了整排會重畫，所以一次按一顆、每次重新找
        for(const g of x.b||[]){const b=B(s).find(b=>sig(b)===g);if(!b)miss++;else if(!on(b))b.click()}
        for(const[k,v]of f){const i=FK(s).find(a=>a[0]===k)?.[1];if(!i){miss++;continue}if(i.value===v)continue;if(i.tagName==='SELECT'&&![...i.options].some(o=>o.value===v)){miss++;continue}i.value=v;for(const e of['input','change'])i.dispatchEvent(new Event(e,{bubbles:true}))}
        if(miss&&n<30){setTimeout(go,150);return}
        const it=x.it,H1=it&&H[x.h];let gone=H1&&!H1[1](it.id);if(H1&&!gone&&x.h==='vinyl')window.FWvinylAt?.(A(()=>VN).find(v=>(v.id||v.t)===it.id));
        let m=0;const sc=()=>{scrollTo({top:x.y||0,behavior:'instant'});if(++m<8&&Math.abs(scrollY-(x.y||0))>4)setTimeout(sc,200);else{mute=0;later()}};setTimeout(sc,250);
        if(gone)say(FW.i18n?.get()==='en'?'The item you viewed last time is no longer on display. Pick another one here.':`上次看的「${it.n}」已經撤下了，可以在這裡重新挑一件。`)};
      setTimeout(go,300)};
    window.__fwres={back,snap};
    if(L&&HN[L.h]&&document.getElementById(L.h)&&fresh&&!FW.seen.get().off&&/^(#(home|museum)?)?$/.test(location.hash)&&![...q.keys()].some(k=>!/^(lang|night|utm_\w+|fbclid)$/.test(k))&&Date.now()-L.at<90*864e5){
      const b=document.createElement('div');b.id='fw-res';b.setAttribute('role','region');b.setAttribute('aria-label','繼續上次的參觀');const at=[L.q&&`搜尋「${L.q}」`,L.it&&`看過「${L.it.n}」`].filter(Boolean).join('、');
      b.innerHTML=`<span>歡迎回來！上次你在${HN[L.h]}逛到一半，要繼續參觀嗎？${at?`<small>${E(at)}</small>`:''}</span><button type="button" class="btn p" data-r="1">繼續參觀</button><button type="button" class="btn" data-r="0">不用了</button>`;
      b.addEventListener('click',e=>{const r=e.target.dataset?.r;if(r==null)return;b.remove();if(r==='1')back(L)});document.body.append(b);
      addEventListener('hashchange',()=>{if(!/^(#(home|museum)?)?$/.test(location.hash))b.remove()})}
  }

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
