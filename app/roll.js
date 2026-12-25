/* fw-roll：遊戲收藏館「🎲 抽一款」（糞作輪盤＋積灰遊戲榜）與 OBS 輪盤（?obs=roll，/obs/roll/）
   - 資料直接用前台的 G（珞珞）、G2（諾琳）、GC（合併）；h 是分鐘。主程式包在 {} 裡，所以由 build_index_e.py 交出 window.FWG
   - 範圍：積灰（0 分鐘）／玩不到 1 小時／全部／候選清單（積灰榜按「丟進輪盤」加入，存在這台裝置）
   - 誰的遊戲庫：珞珞／諾琳／兩人都有／全部
   - OBS：/obs/roll/?who=l&pool=dust&tag=模擬，載入就抽一次；點畫面或按空白鍵再抽（OBS 來源按右鍵「互動」，或重新整理來源） */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SRC=window.FWG;if(!SRC||!SRC.G)return;
  const HR=m=>m>=60?Math.round(m/60).toLocaleString('en-US')+' 小時':m>0?'不到 1 小時':'還沒玩';
  const COV=g=>{try{return SRC.cover(g)}catch(e){return '<div class="cv no" aria-hidden="true">STEAM</div>'}};
  const STEAM=g=>'https://store.steampowered.com/app/'+g.id+'/';
  const LS='fw-roll-pick';
  const pick=()=>{try{return JSON.parse(localStorage.getItem(LS)||'[]').filter(Number.isFinite)}catch(e){return[]}};
  const setPick=a=>{try{localStorage.setItem(LS,JSON.stringify([...new Set(a)].slice(0,100)))}catch(e){}};
  // 遊戲清單（統一成 {n,id,t,h,hl,hn}；hl/hn = 珞珞／諾琳的分鐘，沒有這款就是 null）
  const list=who=>who==='l'?SRC.G.map(g=>({n:g.n,id:g.id,t:g.t||[],h:g.h||0,hl:g.h||0,hn:null}))
    :who==='n'?SRC.G2.map(g=>({n:g.n,id:g.id,t:g.t||[],h:g.h||0,hl:null,hn:g.h||0}))
    :SRC.GC.filter(g=>who==='b'?g.own==='b':true).map(g=>({n:g.n,id:g.id,t:g.t||[],h:g.h||0,hl:g.hl,hn:g.hn}));
  const POOLS={dust:['🕸 積灰（還沒玩）',g=>!g.h],lt1:['⏳ 玩不到 1 小時',g=>g.h<60],all:['🎮 全部遊戲',()=>true],pick:['⭐ 候選清單',g=>pick().includes(g.id)]};
  const WHO={l:'🦍 珞珞',n:'🐺 諾琳',b:'🦍＋🐺 兩人都有',a:'全部'};
  const pool=(who,p,tag)=>{const f=(POOLS[p]||POOLS.dust)[1];return list(who).filter(g=>f(g)&&(!tag||g.t.includes(tag)))};
  const hrs=g=>[g.hl!=null?`🦍 ${HR(g.hl)}`:'',g.hn!=null?`🐺 ${HR(g.hn)}`:''].filter(Boolean).join('　');
  const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
  // snd＝一定出聲（OBS 網址帶 snd=1）；沒帶就跟著網站的音效開關
  // 轉盤動畫：名字快速輪播、越轉越慢，最後停在抽中的那款
  function spin(box,arr,done,snd){if(box._spin)return;if(!arr.length){done(null);return}
    const win=arr[rnd(arr.length)];const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(reduce||arr.length===1){done(win);return}
    box._spin=1;let i=0,d=30;const steps=18+rnd(5);
    const tick=()=>{const g=i>=steps?win:arr[rnd(arr.length)];box.innerHTML=`<div class="rl-reel"><b>${E(g.n)}</b></div>`;window.FW?.sfx?.('tick',snd);
      if(i++>=steps){box._spin=0;done(win);window.FW?.sfx?.('win',snd);return}d=Math.min(220,d*1.22);setTimeout(tick,d)};tick()}

  /* ---------- OBS 輪盤 ---------- */
  const q=new URLSearchParams(location.search);
  if(q.get('obs')==='roll'){
    document.documentElement.classList.add('fw-obs');const o=document.createElement('div');o.id='fwobs';o.className='fw-obs-roll';document.body.append(o);
    const who=WHO[q.get('who')]?q.get('who'):'a',p=POOLS[q.get('pool')]?q.get('pool'):'dust',tag=q.get('tag')||'';
    const ids=(q.get('ids')||'').split(',').map(Number).filter(Number.isFinite).filter(Boolean);
    const arr=p==='pick'&&ids.length?list(who).filter(g=>ids.includes(g.id)):pool(who,p,tag);
    const st=document.createElement('style');st.textContent=`#fwobs.fw-obs-roll{display:flex;justify-content:center;padding:16px;cursor:pointer}
.fw-obs-roll .rl-o{width:min(92vw,620px);background:rgb(20 14 10/.82);border:3px solid #ffd54a;border-radius:22px;padding:18px 22px;text-align:center;color:#fff}
.fw-obs-roll .rl-h{font-size:22px;font-weight:900;color:#ffd54a;margin:0 0 10px}.fw-obs-roll .rl-reel b,.fw-obs-roll .rl-w b{display:block;font-size:40px;line-height:1.25;font-weight:900}
.fw-obs-roll .rl-w img,.fw-obs-roll .rl-w .cv{width:100%;max-width:460px;aspect-ratio:460/215;object-fit:cover;border-radius:12px;margin:0 auto 10px;display:block}
.fw-obs-roll .rl-w small{display:block;font-size:20px;opacity:.9;margin-top:6px}.fw-obs-roll .rl-s{min-height:120px;display:flex;align-items:center;justify-content:center}`;document.head.append(st);
    o.innerHTML=`<div class="rl-o"><p class="rl-h">🎲 伍輪糞作輪盤・${E(POOLS[p][0].replace(/^\S+ /,''))}${tag?'・'+E(tag):''}</p><div class="rl-s"></div></div>`;
    const s=o.querySelector('.rl-s');
    const go=()=>spin(s,arr,g=>{s.innerHTML=g?`<div class="rl-w">${COV(g)}<b>${E(g.n)}</b><small>${E(hrs(g))}</small></div>`:'<div class="rl-w"><b>這個範圍沒有遊戲</b></div>';if(g)window.FW?.confetti?.(1500)},q.get('snd')==='1');
    o.addEventListener('click',go);addEventListener('keydown',e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();go()}});
    setTimeout(go,400);return}

  /* ---------- 網站頁面 #games-roll ---------- */
  const at=document.getElementById('games');if(!at)return;
  const sec=document.createElement('section');sec.className='band page';sec.id='games-roll';
  const tabs=at.querySelector('.ptabs')?.outerHTML||'';
  sec.innerHTML=`<div class="wrap"><h2>博物館</h2><hr class="mdiv">${tabs}
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">🎲 糞作輪盤</h3>
  <p class="lede">不知道今天玩什麼？從遊戲庫抽一款。預設只抽「買了還沒玩」的積灰遊戲，抽到就是命運。</p>
  <div class="card rl-card">
    <div class="gwho" role="group" aria-label="誰的遊戲庫" data-rwho>${Object.entries(WHO).map(([k,v])=>`<button class="chip" type="button" data-k="${k}" aria-pressed="${k==='a'}">${v}</button>`).join('')}</div>
    <div class="rl-ctl"><select class="chip" data-rpool aria-label="抽的範圍">${Object.entries(POOLS).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join('')}</select>
      <select class="chip" data-rtag aria-label="標籤"><option value="">所有標籤</option></select><span class="count" data-rn></span></div>
    <div class="rl-stage" aria-live="polite"><p class="note">按下面的按鈕開始抽</p></div>
    <div class="rl-act"><button class="btn p rl-go" type="button" data-rgo>🎲 抽一款！</button><button class="btn" type="button" data-robs>📺 複製 OBS 輪盤網址</button><button class="btn" type="button" data-sfx></button></div>
    <p class="small">🔊 打開音效再複製，OBS 裡的輪盤也會有聲音。</p>
  </div>
  <h3 style="font-size:clamp(22px,2.6vw,28px);margin:28px 0 6px">🕸 積灰遊戲榜</h3>
  <p class="lede">買了還沒玩、或玩不到 1 小時的遊戲。按「⭐」丟進輪盤的候選清單，再用「⭐ 候選清單」來抽。</p>
  <div class="rl-dust">${['l','n'].map(k=>`<div class="card" data-dust="${k}"></div>`).join('')}</div>
  </div>`;
  at.after(sec);
  // 分頁列：遊戲收藏館自己的分頁列（有「通關神作」的那排）才加上「🎲 抽一款」，博物館大廳那排不加
  document.querySelectorAll('nav.ptabs').forEach(n=>{if(n.querySelector('a[href="#games-done"]')&&!n.querySelector('a[href="#games-roll"]'))n.insertAdjacentHTML('beforeend','<a href="#games-roll">🎲 抽一款</a>')});
  SRC.PG?.push('games-roll');
  const st=document.createElement('style');st.textContent=`#games-roll .rl-card{padding:18px;margin-bottom:8px}#games-roll .rl-ctl{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}
#games-roll .rl-stage{min-height:200px;display:flex;align-items:center;justify-content:center;text-align:center;border:3px dashed var(--line,#e0d6c8);border-radius:18px;padding:16px;margin:8px 0 12px}
#games-roll .rl-reel b{font-size:clamp(22px,4vw,34px);font-weight:900}#games-roll .rl-w{max-width:460px}#games-roll .rl-w .cv{width:100%;border-radius:12px;display:block;margin:0 auto 10px}
#games-roll .rl-w b{display:block;font-size:clamp(20px,3.4vw,28px);font-weight:900}#games-roll .rl-w small{display:block;margin:4px 0 8px}#games-roll .rl-w .tg{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;margin:6px 0 10px}
#games-roll .rl-w .tg span{font-size:12px;padding:2px 8px;border-radius:999px;background:var(--soft-bg,#f3ece2)}#games-roll .rl-act{display:flex;gap:8px;flex-wrap:wrap}#games-roll .rl-go{font-size:18px;padding:12px 22px}
#games-roll .rl-dust{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}#games-roll .rl-dust .card{padding:16px}
#games-roll .rl-dust ol{margin:8px 0 0;padding:0;list-style:none}#games-roll .rl-dust li{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--line,#eee)}
#games-roll .rl-dust li a{flex:1;min-width:0;color:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#games-roll .rl-dust li small{flex:0 0 auto;opacity:.75}
#games-roll .rl-dust [data-star]{flex:0 0 auto;filter:grayscale(1);opacity:.55;border:1px solid var(--line,#ddd);background:none;border-radius:999px;min-width:36px;min-height:32px;cursor:pointer}#games-roll .rl-dust [data-star][aria-pressed=true]{background:#ffd54a;filter:none;opacity:1}`;document.head.append(st);
  let who='a';const $=s=>sec.querySelector(s);
  const cur=()=>pool(who,$('[data-rpool]').value,$('[data-rtag]').value);
  const tags=()=>{const sel=$('[data-rtag]'),v=sel.value;const c={};pool(who,$('[data-rpool]').value,'').forEach(g=>g.t.forEach(t=>c[t]=(c[t]||0)+1));
    sel.innerHTML='<option value="">所有標籤</option>'+Object.entries(c).sort((a,b)=>b[1]-a[1]).slice(0,40).map(([t,n])=>`<option value="${E(t)}">${E(t)}（${n}）</option>`).join('');if(c[v])sel.value=v};
  const count=()=>{$('[data-rn]').textContent=`這個範圍有 ${cur().length} 款`;$('[data-rgo]').disabled=!cur().length};
  const win=g=>{$('.rl-stage').innerHTML=g?`<div class="rl-w">${COV(g)}<b>${E(g.n)}</b><small>${E(hrs(g))}</small><div class="tg">${g.t.slice(0,6).map(t=>`<span>${E(t)}</span>`).join('')}</div><a class="btn" href="${STEAM(g)}" target="_blank" rel="noopener">Steam 頁面</a></div>`:'<p class="note">這個範圍沒有遊戲，換個範圍試試</p>';if(g)window.FW?.confetti?.(1200)};
  sec.addEventListener('click',e=>{const w=e.target.closest('[data-rwho] [data-k]');if(w){who=w.dataset.k;sec.querySelectorAll('[data-rwho] [data-k]').forEach(b=>b.setAttribute('aria-pressed',b===w));tags();count();return}
    if(e.target.closest('[data-rgo]')){spin($('.rl-stage'),cur(),win);return}
    if(e.target.closest('[data-robs]')){const u=new URL('obs/roll/',location.href.split('#')[0].replace(/[^/]*$/,''));u.searchParams.set('who',who);u.searchParams.set('pool',$('[data-rpool]').value);
      if($('[data-rtag]').value)u.searchParams.set('tag',$('[data-rtag]').value);if($('[data-rpool]').value==='pick')u.searchParams.set('ids',pick().join(','));
      if(window.FW?.sfxOn?.())u.searchParams.set('snd','1');
      navigator.clipboard?.writeText(u.href).then(()=>alertish('已複製 OBS 網址，貼到 OBS「瀏覽器來源」')).catch(()=>prompt('複製這個網址到 OBS「瀏覽器來源」',u.href));return}
    const s=e.target.closest('[data-star]');if(s){const id=+s.dataset.star,p=pick();setPick(p.includes(id)?p.filter(x=>x!==id):[...p,id]);dust();count();return}
    const m=e.target.closest('[data-more]');if(m){m.closest('[data-dust]').dataset.all='1';dust()}});
  const alertish=m=>{const t=document.createElement('p');t.className='note';t.textContent='✅ '+m;$('.rl-act').after(t);setTimeout(()=>t.remove(),4000)};
  sec.addEventListener('change',e=>{if(e.target.matches('[data-rpool]'))tags();count()});
  function dust(){const P=pick();sec.querySelectorAll('[data-dust]').forEach(box=>{const k=box.dataset.dust;const L=list(k).filter(g=>g.h<60).sort((a,b)=>a.h-b.h||a.n.localeCompare(b.n,'zh-Hant'));
    const z=L.filter(g=>!g.h).length;const all=box.dataset.all==='1';const show=all?L:L.slice(0,15);
    box.innerHTML=`<h4 style="margin:0">${WHO[k]}：還沒玩 ${z} 款、玩不到 1 小時 ${L.length-z} 款</h4><ol>${show.map(g=>`<li><a href="${STEAM(g)}" target="_blank" rel="noopener">${E(g.n)}</a><small>${g.h?'不到 1 小時':'還沒玩'}</small><button type="button" data-star="${g.id}" aria-pressed="${P.includes(g.id)}" aria-label="${P.includes(g.id)?'從候選清單移除':'丟進輪盤候選清單'}：${E(g.n)}">⭐</button></li>`).join('')}</ol>${!all&&L.length>15?`<p style="margin:10px 0 0"><button class="btn" type="button" data-more>顯示全部 ${L.length} 款</button></p>`:''}`})}
  tags();count();dust();window.FW?.sfxSync?.();
  // 網址是 #games-roll 時重新觸發一次換頁（這一頁是載入後才加上的）
  if(location.hash==='#games-roll')dispatchEvent(new HashChangeEvent('hashchange'));
})();
