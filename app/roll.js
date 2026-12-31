/* fw-roll：遊戲收藏館「🎲 抽一款」（糞作輪盤＋積灰遊戲榜；頁面的樣式在 fw-rollroom.css）與 OBS 輪盤（?obs=roll，/obs/roll/）
   - 資料直接用前台的 G（珞珞）、G2（諾琳）、GC（合併）；h 是分鐘。主程式包在 {} 裡，所以由 build_index_e.py 交出 window.FWG
   - 範圍：還沒玩（0 分鐘）／玩過但不到 1 小時／兩種都算／全部／候選清單（積灰榜按「丟進輪盤」加入，最多 100 款，存在這台裝置）
   - 跳過：cd=1 跳過 30 天內抽過的（抽選紀錄存在這台裝置，OBS 有自己的一份）、np=1 跳過近兩週玩過的。網站和 OBS 用同一支 pool() 篩，候選清單也一樣套標籤
   - 誰的遊戲庫：珞珞／諾琳／兩人都有／全部
   - OBS：/obs/roll/?who=l&pool=dust&tag=模擬，載入就抽一次；點畫面或按空白鍵再抽（OBS 來源按右鍵「互動」，或重新整理來源） */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const SRC=window.FWG;if(!SRC||!SRC.G)return;
  const HR=m=>m>=6000?Math.floor(m/60).toLocaleString('en-US')+' 小時':m>=60?Math.floor(m/60)+' 小時'+(m%60?` ${m%60} 分`:''):m>0?'不到 1 小時':'還沒玩';
  const COV=g=>{try{return SRC.cover(g)}catch(e){return '<div class="cv no" aria-hidden="true">STEAM</div>'}};
  const STEAM=g=>'https://store.steampowered.com/app/'+g.id+'/';
  const LS='fw-roll-pick';
  const pick=()=>{try{return JSON.parse(localStorage.getItem(LS)||'[]').filter(Number.isFinite)}catch(e){return[]}};
  const MAX=100,setPick=a=>{try{localStorage.setItem(LS,JSON.stringify([...new Set(a)].slice(0,MAX)))}catch(e){}};
  // 抽選紀錄：最近 50 次 {id,n,at,k 範圍}
  const HS='fw-roll-hist',hist=()=>{try{const a=JSON.parse(localStorage.getItem(HS)||'[]');return Array.isArray(a)?a.filter(x=>x&&x.id&&x.at):[]}catch(e){return[]}};
  const setHist=a=>{try{localStorage.setItem(HS,JSON.stringify(a.slice(0,50)))}catch(e){}};
  const log=(g,k)=>g&&setHist([{id:g.id,n:g.n,at:Date.now(),k},...hist()]);
  // 遊戲清單（統一成 {n,id,t,h,hl,hn}；hl/hn = 珞珞／諾琳的分鐘，沒有這款就是 null）
  const list=who=>who==='l'?SRC.G.map(g=>({n:g.n,id:g.id,t:g.t||[],w:g.w||0,h:g.h||0,hl:g.h||0,hn:null}))
    :who==='n'?SRC.G2.map(g=>({n:g.n,id:g.id,t:g.t||[],w:g.w||0,h:g.h||0,hl:null,hn:g.h||0}))
    :SRC.GC.filter(g=>who==='b'?g.own==='b':true).map(g=>({n:g.n,id:g.id,t:g.t||[],w:g.w||0,h:g.h||0,hl:g.hl,hn:g.hn}));
  const POOLS={dust:['🕸 積灰（還沒玩）',g=>!g.h],lt1:['⏳ 玩過但不到 1 小時',g=>g.h>0&&g.h<60],low:['⏳ 還沒玩＋不到 1 小時',g=>g.h<60],all:['🎮 全部遊戲',()=>true],pick:['⭐ 候選清單',g=>pick().includes(g.id)]};
  const WHO={l:'🦍 珞珞',n:'🐺 諾琳',b:'🦍＋🐺 兩人都有',a:'全部'};
  const pool=(who,p,tag,ids)=>{const f=p==='pick'&&ids?g=>ids.includes(g.id):(POOLS[p]||POOLS.dust)[1];return list(who).filter(g=>f(g)&&(!tag||g.t.includes(tag)))};
  // 跳過的規則：回傳 [留下的, 因為抽過跳過幾款, 因為玩過跳過幾款]
  // x＝網址帶來的抽過紀錄（id.抽中的日子,…）：OBS 讀不到瀏覽器裡的紀錄，複製網址時一起帶過去
  const day=t=>Math.floor(t/864e5);
  const skip=(L,cd,np,x=[])=>{const old=new Set(cd?[...hist().filter(x=>Date.now()-x.at<30*864e5).map(x=>x.id),...x]:[]);let a=0,b=0;const R=L.filter(g=>old.has(g.id)?(a++,false):np&&g.w>0?(b++,false):true);return [R,a,b]};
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
    const base=pool(who,p,tag,ids.length?ids:null),xs=(q.get('x')||'').split(',').map(v=>v.split('.').map(Number)).filter(([i,d])=>i&&day(Date.now())-d<30).map(([i])=>i),arr=()=>skip(base,q.get('cd')==='1',q.get('np')==='1',xs)[0];
    const st=document.createElement('style');st.textContent=`#fwobs.fw-obs-roll{display:flex;justify-content:center;padding:16px;cursor:pointer}
.fw-obs-roll .rl-o{width:min(92vw,620px);background:rgb(20 14 10/.82);border:3px solid #ffd54a;border-radius:22px;padding:18px 22px;text-align:center;color:#fff}
.fw-obs-roll .rl-h{font-size:22px;font-weight:900;color:#ffd54a;margin:0 0 10px}.fw-obs-roll .rl-reel b,.fw-obs-roll .rl-w b{display:block;font-size:40px;line-height:1.25;font-weight:900}
.fw-obs-roll .rl-w img,.fw-obs-roll .rl-w .cv{width:100%;max-width:460px;aspect-ratio:460/215;object-fit:cover;border-radius:12px;margin:0 auto 10px;display:block}
.fw-obs-roll .rl-w small{display:block;font-size:20px;opacity:.9;margin-top:6px}.fw-obs-roll .rl-s{min-height:120px;display:flex;align-items:center;justify-content:center}`;document.head.append(st);
    o.innerHTML=`<div class="rl-o"><p class="rl-h">🎲 伍輪糞作輪盤・${E(POOLS[p][0].replace(/^\S+ /,''))}${tag?'・'+E(tag):''}</p><div class="rl-s"></div></div>`;
    const s=o.querySelector('.rl-s');
    const go=()=>spin(s,arr(),g=>{log(g,p);s.innerHTML=g?`<div class="rl-w">${COV(g)}<b>${E(g.n)}</b><small>${E(hrs(g))}</small></div>`:`<div class="rl-w"><b>${base.length?'這個範圍都抽過或玩過了':'這個範圍沒有遊戲'}</b></div>`;if(g)window.FW?.confetti?.(1500)},q.get('snd')==='1');
    o.addEventListener('click',go);addEventListener('keydown',e=>{if(e.code==='Space'||e.key==='Enter'){e.preventDefault();go()}});
    setTimeout(go,400);return}

  /* ---------- 網站頁面 #games-roll ---------- */
  const at=document.getElementById('games');if(!at)return;
  const sec=document.createElement('section');sec.className='band page rm-room';sec.id='games-roll';
  const tabs=at.querySelector('.ptabs')?.outerHTML||'';
  const bare=t=>t.replace(/^\S+ /,'');   // 頁面上不放表情符號，OBS 輪盤照舊
  sec.innerHTML=`<div class="rm-beam" aria-hidden="true"></div><div class="rm-ivy l" aria-hidden="true"></div><div class="rm-ivy r" aria-hidden="true"></div><div class="wrap"><h2>博物館</h2><hr class="mdiv">${tabs}
  <h3 class="rm-t">糞作輪盤</h3>
  <p class="lede">不知道今天玩什麼？從遊戲庫抽一款。預設只抽「買了還沒玩」的積灰遊戲，抽到就是命運。</p>
  <div class="gwho" role="group" aria-label="誰的遊戲庫" data-rwho>${Object.entries(WHO).map(([k,v])=>`<button class="chip" type="button" data-k="${k}" aria-pressed="${k==='a'}">${v}</button>`).join('')}</div>
  <div class="rl-ctl"><select class="chip" data-rpool aria-label="抽的範圍">${Object.entries(POOLS).map(([k,v])=>`<option value="${k}">${bare(v[0])}</option>`).join('')}</select>
    <select class="chip" data-rtag aria-label="標籤"><option value="">所有標籤</option></select><input class="chip" type="search" data-rtq placeholder="找標籤" aria-label="找標籤"><span class="count" data-rn role="status"></span></div>
  <div class="rl-ctl rl-sk"><label><input type="checkbox" data-rcd> 跳過 30 天內抽過的</label><label><input type="checkbox" data-rnp> 跳過近兩週玩過的</label></div>
  <div class="rl-m"><button class="rl-gacha" type="button" data-rgo tabindex="-1" aria-hidden="true"><i></i></button>
    <div class="rl-box"><div class="rl-stage" aria-live="polite"><div class="rl-idle"><i aria-hidden="true"></i><p>轉一下扭蛋機，看今天是哪一款</p></div></div>
      <div class="rl-act"><button class="btn rl-go" type="button" data-rgo>抽一款！</button><button class="btn" type="button" data-robs>複製 OBS 輪盤網址</button><button class="btn" type="button" data-sfx></button></div>
      <p class="small rl-tip">打開音效再複製，OBS 裡的輪盤也會有聲音。其他直播小工具在 <a href="#obs-tools">OBS 工具總控台</a>。</p></div></div>
  <details class="rl-his" hidden><summary>抽選紀錄</summary><ol></ol><p><button class="btn" type="button" data-hclr>清空紀錄</button></p></details>
  <h3 class="rm-s">積灰遊戲榜</h3>
  <p class="lede">買了還沒玩、或玩過但不到 1 小時的遊戲。按星星丟進輪盤的候選清單，再把上面的範圍換成「候選清單」來抽。<b data-pn role="status"></b></p>
  <div class="rl-dust">${['l','n'].map(k=>`<div class="rl-pp" data-dust="${k}"></div>`).join('')}</div>
  </div><div class="wrap rm-go"><h3 class="rm-s">去別間逛逛</h3><nav class="rm-halls" aria-label="所有展間"></nav></div><div class="rm-floor" aria-hidden="true"><div class="rm-props"><i class="r1"></i><i class="r2"></i><i class="r3"></i><i class="r4"></i></div></div>`;
  at.after(sec);
  // 分頁列：遊戲收藏館自己的分頁列（有「通關神作」的那排）才加上「🎲 抽一款」，博物館大廳那排不加
  document.querySelectorAll('nav.ptabs').forEach(n=>{if(n.querySelector('a[href="#games-done"]')&&!n.querySelector('a[href="#games-roll"]'))n.insertAdjacentHTML('beforeend','<a href="#games-roll">🎲 抽一款</a>')});
  SRC.PG?.push('games-roll');
  let who='a';const $=s=>sec.querySelector(s);
  const cur=()=>skip(pool(who,$('[data-rpool]').value,$('[data-rtag]').value),$('[data-rcd]').checked,$('[data-rnp]').checked);
  const tags=()=>{const sel=$('[data-rtag]'),v=sel.value;const c={};pool(who,$('[data-rpool]').value,'').forEach(g=>g.t.forEach(t=>c[t]=(c[t]||0)+1));
    // 選好的標籤在這個範圍變成 0 款也留著，不會自己跳回「所有標籤」
    if(v&&!c[v])c[v]=0;const s=$('[data-rtq]').value.trim().toLowerCase(),op=L=>L.map(([t,n])=>`<option value="${E(t)}">${E(t)}（${n}）</option>`).join('');
    const A=Object.entries(c).filter(([t])=>!s||t===v||t.toLowerCase().includes(s)).sort((a,b)=>b[1]-a[1]);
    sel.innerHTML=`<option value="">${s?`找到 ${A.filter(([t])=>t.toLowerCase().includes(s)).length} 個標籤`:'所有標籤'}</option>`+(s?op(A):`<optgroup label="常見">${op(A.slice(0,40))}</optgroup>${A.length>40?`<optgroup label="其他">${op(A.slice(40).sort((a,b)=>a[0].localeCompare(b[0],'zh-Hant')))}</optgroup>`:''}`);sel.value=v};
  const count=()=>{const [L,a,b]=cur();$('[data-rn]').textContent=`這個範圍有 ${L.length} 款`+(a?`，跳過抽過的 ${a} 款`:'')+(b?`，跳過玩過的 ${b} 款`:'')+(!L.length&&(a||b)?'。都被跳過了，取消勾選就能抽':'');sec.querySelectorAll('[data-rgo]').forEach(b=>b.disabled=!L.length);
    const n=pick().length;$('[data-pn]').textContent=n?` 候選 ${n}／${MAX} 款${n>=MAX?'，已經滿了，先拿掉一款才能再加':''}`:'';
    const H=hist();$('.rl-his').hidden=!H.length;$('.rl-his ol').innerHTML=H.slice(0,20).map(x=>`<li><time>${new Date(x.at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}</time><b>${E(x.n)}</b><small>${E(bare((POOLS[x.k]||POOLS.all)[0]))}</small><button type="button" data-hrm="${x.at}" aria-label="刪掉這筆：${E(x.n)}">✕</button></li>`).join('')};
  const win=g=>{$('.rl-stage').innerHTML=g?`<div class="rl-w">${COV(g)}<b>${E(g.n)}</b><small>${E(hrs(g))}</small><div class="tg">${g.t.slice(0,6).map(t=>`<span>${E(t)}</span>`).join('')}</div><a class="btn" href="${STEAM(g)}" target="_blank" rel="noopener">Steam 頁面</a></div>`:'<p class="note">這個範圍沒有遊戲，換個範圍試試</p>';if(g){log(g,$('[data-rpool]').value);count();window.FW?.confetti?.(1200)}};
  sec.addEventListener('click',e=>{const w=e.target.closest('[data-rwho] [data-k]');if(w){who=w.dataset.k;sec.querySelectorAll('[data-rwho] [data-k]').forEach(b=>b.setAttribute('aria-pressed',b===w));tags();count();return}
    if(e.target.closest('[data-rgo]')){const m=$('.rl-m');m.classList.add('go');spin($('.rl-stage'),cur()[0],g=>{m.classList.remove('go');win(g)});return}
    if(e.target.closest('[data-robs]')){const u=new URL('obs/roll/',location.href.split('#')[0].replace(/[^/]*$/,''));u.searchParams.set('who',who);u.searchParams.set('pool',$('[data-rpool]').value);
      if($('[data-rtag]').value)u.searchParams.set('tag',$('[data-rtag]').value);if($('[data-rpool]').value==='pick')u.searchParams.set('ids',pick().join(','));
      if($('[data-rcd]').checked){u.searchParams.set('cd','1');const x=hist().filter(x=>Date.now()-x.at<30*864e5).map(x=>x.id+'.'+day(x.at));if(x.length)u.searchParams.set('x',x.join(','))}if($('[data-rnp]').checked)u.searchParams.set('np','1');
      if(window.FW?.sfxOn?.())u.searchParams.set('snd','1');
      navigator.clipboard?.writeText(u.href).then(()=>alertish(`已複製 OBS 網址（${cur()[0].length} 款），貼到 OBS「瀏覽器來源」`)).catch(()=>prompt('複製這個網址到 OBS「瀏覽器來源」',u.href));return}
    const s=e.target.closest('[data-star]');if(s){const id=+s.dataset.star,p=pick();if(!p.includes(id)&&p.length>=MAX){count();$('[data-pn]').animate?.([{opacity:.2},{opacity:1}],400);return}
      setPick(p.includes(id)?p.filter(x=>x!==id):[...p,id]);dust();tags();count();return}
    const h=e.target.closest('[data-hrm]');if(h){setHist(hist().filter(x=>x.at!==+h.dataset.hrm));count();return}
    if(e.target.closest('[data-hclr]')){setHist([]);count();return}
    const m=e.target.closest('[data-more]');if(m){m.closest('[data-dust]').dataset.all='1';dust()}});
  const alertish=m=>{const t=document.createElement('p');t.className='note';t.textContent=m;$('.rl-act').after(t);setTimeout(()=>t.remove(),4000)};
  sec.addEventListener('change',e=>{if(e.target.matches('[data-rpool]'))tags();count()});
  $('[data-rtq]').addEventListener('input',tags);
  function dust(){const P=pick();sec.querySelectorAll('[data-dust]').forEach(box=>{const k=box.dataset.dust;const L=list(k).filter(g=>g.h<60).sort((a,b)=>a.h-b.h||a.n.localeCompare(b.n,'zh-Hant'));
    const z=L.filter(g=>!g.h).length;const all=box.dataset.all==='1';const show=all?L:L.slice(0,15);
    box.innerHTML=`<h4>${WHO[k]}：還沒玩 ${z} 款、玩過但不到 1 小時 ${L.length-z} 款</h4><ol>${show.map(g=>`<li><a href="${STEAM(g)}" target="_blank" rel="noopener">${E(g.n)}</a><small>${g.h?'不到 1 小時':'還沒玩'}</small><button type="button" data-star="${g.id}" aria-pressed="${P.includes(g.id)}" aria-label="${P.includes(g.id)?'從候選清單移除':'丟進輪盤候選清單'}：${E(g.n)}">★</button></li>`).join('')}</ol>${!all&&L.length>15?`<p style="margin:10px 0 0"><button class="btn" type="button" data-more>顯示全部 ${L.length} 款</button></p>`:''}`})}
  tags();count();dust();window.FW?.sfxSync?.();
  // 網址是 #games-roll 時重新觸發一次換頁（這一頁是載入後才加上的）
  if(location.hash==='#games-roll')dispatchEvent(new HashChangeEvent('hashchange'));
})();
