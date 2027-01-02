{/* Phase 6：Ctrl/Cmd+K 全站搜尋、彈窗鍵盤操作、離線快取 */
  const arr=a=>Array.isArray(a)?a:[];const $=id=>document.getElementById(id);
  const norm=s=>String(s||'').toLowerCase().normalize('NFKC').replace(/第\s*([一二三四五六七八九]|\d+)\s*(?=[季部期集])/g,(m,n)=>'第'+('一二三四五六七八九'.indexOf(n)+1||n));/* 「第 2 季」和「第二季」一樣 */
  /* 模糊比對：完整包含最高分，其次是字元依序出現 */
  const score=(q,t)=>{t=norm(t);if(!q||!t)return -1;const i=t.indexOf(q);if(i>=0)return 1000-i*2-t.length*.1;let j=0,gaps=0,prev=-1;for(let k=0;k<t.length&&j<q.length;k++){if(t[k]===q[j]){if(prev>=0)gaps+=k-prev-1;prev=k;j++}}return j===q.length?300-gaps-t.length*.1:-1};
  const setQ=(id,v)=>{const e=$(id);if(!e)return;e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))};
  const after=(h,fn)=>{if(location.hash!==h)location.hash=h;setTimeout(fn,120)};
  /* 中文、日文輸入法選字時按的 Enter 和方向鍵是給輸入法用的，不要當成搜尋的「前往」或換選項（Safari 選完字那一下只認得出 keyCode 229） */
  addEventListener('keydown',e=>{if((e.isComposing||e.keyCode===229)&&['Enter','ArrowUp','ArrowDown'].includes(e.key))e.stopImmediatePropagation()},true);
  let IDX=null;
  const build=()=>{const L=[];const add=(k,t,sub,go,ex)=>{if(t)L.push({k,t:String(t),sub:String(sub||''),go,ex})};/* ex＝另外能搜的字（黑膠曲目），對到才顯示 */
    document.querySelectorAll('header.nav nav a[href^="#"]').forEach(a=>{const h=a.getAttribute('href');if(h.length>1)add('頁面',a.textContent.trim(),h,()=>{location.hash=h})});
    [['#fans','粉絲專區・隨機小問答・粉絲護照'],['#wrapped','年度回顧 Wrapped'],['#kuso','糞作鑑定所・推坑糞作'],['#wishform','推薦一款糞作'],['#songform','我想聽這首（點歌）']].forEach(([h,t])=>add('頁面',t,h,()=>{location.hash=h}));
    const seen=new Set();[...arr(typeof G2!=='undefined'?G2:[]),...arr(G)].forEach(g=>{if(!g||!g.n||seen.has(g.id))return;seen.add(g.id);add('遊戲',g.n,arr(g.t).slice(0,3).join('・'),()=>after('#games',()=>window.FWG.find(g.id)))});
    arr(VN).forEach(v=>v&&add('黑膠',v.t,v.a,()=>window.FWvinylAt?.(v),arr(v.tr)));
    arr(SG).forEach(s=>s&&add('歌回',s.t,[s.a,...arr(s.g).map(g=>String(g).replace(/#/g,''))].filter(Boolean).join('・'),()=>after('#songs',()=>setQ('sgq2',s.t))));
    arr(HL).forEach(c=>c&&c.title&&add('精華',c.title,c.ch||c.who||'',()=>after('#clips',()=>{const b=[...document.querySelectorAll('[data-cl]')].find(x=>(x.getAttribute('aria-label')||'').includes(c.title));b?b.click():0})));
    arr(PETS).forEach(p=>p&&add('動物',p.name,[p.title,p.kd,p.sp].filter(Boolean).join('・'),()=>{location.hash='#pet/'+encodeURIComponent(p.id)}));
    const F=FAN&&typeof FAN==='object'?FAN:{};arr(F.memes).forEach(m=>m&&add('台內梗',m.w,m.d,()=>{location.hash='#fans'}));
    return L};
  const IC={'頁面':'🧭','遊戲':'🎮','黑膠':'💿','歌回':'🎤','精華':'🎬','動物':'🐾','台內梗':'💬'};
  const dlg=document.createElement('dialog');dlg.id='fwk';dlg.className='fw-dlg fwk';dlg.setAttribute('aria-label','全站搜尋');
  dlg.innerHTML='<input id="fwkq" type="search" placeholder="搜尋遊戲、黑膠、歌、精華、動物、頁面…" aria-label="全站搜尋" autocomplete="off" role="combobox" aria-controls="fwkl" aria-expanded="true"><ul id="fwkl" role="listbox"></ul><p class="small" style="margin:8px 0 0;color:var(--soft)">↑↓ 選擇・Enter 前往・Esc 關閉　｜　快捷鍵 Ctrl+K／⌘K</p>';
  document.body.append(dlg);let res=[],sel=0;
  const draw=()=>{const q=norm($('fwkq').value.trim());IDX=IDX||build();
    res=q?IDX.map(x=>{const m=x.ex&&q.length>1?x.ex.filter(t=>norm(t).includes(q)):[],s=Math.max(score(q,x.t),score(q,x.sub)-50);return m.length?{x:{...x,sub:`${x.sub}・♪ ${m.slice(0,3).join('、')}${m.length>3?` 等 ${m.length} 首`:''}`},s:Math.max(s,900)}:{x,s}}).filter(r=>r.s>=0).sort((a,b)=>b.s-a.s).slice(0,30).map(r=>r.x):IDX.filter(x=>x.k==='頁面').slice(0,12);sel=0;
    $('fwkl').innerHTML=res.length?res.map((r,i)=>`<li role="option" id="fwko${i}" aria-selected="${i===sel}" data-k="${i}"><span class="fwkt">${esc(r.k)}</span><b>${esc(r.t.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D＋]+\s*/u,''))}</b>${r.sub&&!r.sub.startsWith('#')?`<small>${esc(r.sub)}</small>`:''}</li>`).join(''):'<li class="fwk0">找不到，換個關鍵字試試</li>';
    $('fwkq').setAttribute('aria-activedescendant',res.length?'fwko0':'')};
  const mark=()=>{$('fwkl').querySelectorAll('[data-k]').forEach(li=>li.setAttribute('aria-selected',+li.dataset.k===sel));$('fwkq').setAttribute('aria-activedescendant','fwko'+sel);$('fwko'+sel)?.scrollIntoView({block:'nearest'})};
  const go=i=>{const r=res[i];if(!r)return;dlg.close();r.go()};
  const open=()=>{if(dlg.open)return;$('fwkq').value='';draw();dlg.showModal?.();$('fwkq').focus()};
  FW.palette={open,build:()=>(IDX=build())};
  $('fwkq').addEventListener('input',draw);
  $('fwkq').addEventListener('keydown',e=>{if(e.key==='ArrowDown'){sel=Math.min(res.length-1,sel+1);mark();e.preventDefault()}if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);mark();e.preventDefault()}if(e.key==='Enter'){go(sel);e.preventDefault()}});
  $('fwkl').addEventListener('click',e=>{const li=e.target.closest('[data-k]');if(li)go(+li.dataset.k)});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();dlg.open?dlg.close():open()}});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-search],button[data-fwk]');if(!b)return;e.preventDefault();e.stopPropagation();open()},true);

  /* ---------- 6.1 彈窗與詳情頁鍵盤操作：←/→ 上一筆下一筆、Space 播放暫停、Esc 關閉（原生） ---------- */
  let curV='';const fw4v=window.FW4?.vinyl;if(window.FW4)window.FW4.vinyl=(v,det)=>{curV=v?.t||'';fw4v?.(v,det)};
  addEventListener('keydown',e=>{if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
    const dl=[...document.querySelectorAll('dialog[open]')].filter(d=>d.id!=='fwk').pop();
    if(e.key===' '){const m=(dl||document).querySelector(dl?'audio,video':'.page.on audio, .page.on video');if(m){e.preventDefault();m.paused?m.play().catch(()=>{}):m.pause()}return}
    if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;const nx=e.key==='ArrowRight';
    if(dl){if(dl.id==='plb')return;/* 相片燈箱原本就支援 */const b=dl.querySelector(nx?'[aria-label^="下一"],[data-next]':'[aria-label^="上一"],[data-prev]');if(b){b.click();e.preventDefault()}return}
    if(location.hash==='#vinyl'&&curV&&$('vdet')?.innerHTML.trim()){const L=[...document.querySelectorAll('#vinyl [data-i][aria-label]')];const i=L.findIndex(x=>x.getAttribute('aria-label').includes(curV));const t=i<0?0:L[(i+(nx?1:-1)+L.length)%L.length];if(t){e.preventDefault();t.click()}}});

  /* 分享預覽頁導回來時直接打開那張黑膠／那款遊戲 */
  {const sp=new URLSearchParams(location.search);const v=sp.get('v'),g=sp.get('g');
    if(v){const x=arr(VN).find(o=>o&&String(o.id)===v);if(x)after('#vinyl',()=>{const b=[...document.querySelectorAll('#vinyl [data-i][aria-label]')].find(e=>e.getAttribute('aria-label').includes(x.t));b?.click()})}
    if(g){const x=[...arr(G),...arr(typeof G2!=='undefined'?G2:[])].find(o=>o&&String(o.id)===g);if(x)after('#games',()=>window.FWG.find(x.id))}}
  /* 黑膠頁：複製分享連結（社群會顯示這張唱片的封面） */
  {const fw4v2=window.FW4?.vinyl;if(window.FW4)window.FW4.vinyl=(v,det)=>{fw4v2?.(v,det);if(!v?.id||!det||det.querySelector('.fw6sh'))return;const p=det.querySelector('.fw-gpv');if(!p)return;
    const b=document.createElement('button');b.type='button';b.className='btn fw6sh';b.textContent='🔗 複製分享連結';b.onclick=async()=>{const u=new URL('share/v/'+encodeURIComponent(String(v.id).replace(/[^\w-]/g,''))+'.html',location.href.split('#')[0].split('?')[0]).href;try{await navigator.clipboard.writeText(u);b.textContent='✅ 已複製'}catch(e){prompt('請手動複製',u)}};p.append(b)}}
  /* 每日健康檢查標記失效的精華：顯示「待補檔」 */
  if(location.protocol.startsWith('http'))fetch('health.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(h=>{const D=arr(h?.dead);if(!D.length)return;
    document.querySelectorAll('[data-cl]').forEach(b=>{const t=(b.getAttribute('aria-label')||'').replace(/^播放：/,'');if(D.some(d=>d.t===t)&&!b.closest('article')?.querySelector('.fw6dead')){const s=document.createElement('span');s.className='fw6dead';s.textContent='待補檔';b.closest('article')?.prepend(s)}})}).catch(()=>{});
  /* ---------- 6.1 PWA：Service Worker 離線快取（只在正式網址註冊） ---------- */
  if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/i.test(location.hostname)&&!FW.mock&&!new URLSearchParams(location.search).has('obs'))
    addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  const off=()=>{let b=$('fwoff');if(navigator.onLine){b?.remove();return}if(!b){b=document.createElement('div');b.id='fwoff';b.className='fw-off';b.setAttribute('role','status');b.textContent='📴 目前離線，顯示的是上次看過的資料';document.body.append(b)}};
  addEventListener('online',off);addEventListener('offline',off);off();
  /* ---------- 6.2／6.3 網站控制頁（?ctl=1）：Steam 資料代碼、/go/ 短網址 ---------- */
  {const box=$('fwctl');if(box){const U=FW.live.url();const base=U&&U!=='mock'?new URL(U).origin:'';const tok=()=>{try{return localStorage.getItem('fw-live-token')||''}catch(e){return''}};
    const sec=document.createElement('section');sec.innerHTML=`<h2>🎮 Steam 資料（給後台用）</h2><form id="fw6st"><label>Steam 商店網址或 AppID<input name="id" required placeholder="https://store.steampowered.com/app/413150/" autocomplete="off"></label><button class="btn p">抓資料</button><p class="fw-ctlst" id="fw6sto">抓到後按「複製代碼」，到後台「遊戲評論」貼上就會自動帶入。</p></form>
      <h2>🔗 短網址與點擊來源</h2><form id="fw6go"><label>代號（小寫英數和 -）<input name="c" required maxlength="40" pattern="[a-z0-9][a-z0-9-]*" placeholder="wrapped2026"></label><label>目的地（https）<input name="to" type="url" required placeholder="https://luoluo1030.github.io/fifth_wheel_v2/#wrapped"></label><label>備註<input name="note" maxlength="60"></label><button class="btn p">新增或更新</button><div id="fw6gol"><p class="fw-ctlst">需要管理員密碼。</p></div></form>`;
    box.append(sec);const st=$('fw6sto'),gl=$('fw6gol');
    $('fw6st').addEventListener('submit',async e=>{e.preventDefault();if(!base){st.textContent='還沒設定 Worker 網址（或目前是 mock 模式）。';return}st.textContent='抓取中…';
      try{const r=await fetch(base+'/api/steam?id='+encodeURIComponent(e.target.id.value.trim()));const d=await r.json();if(!r.ok||!d.ok){st.textContent=d.error||'Steam 上找不到這款';return}
        const code='FWS1.'+btoa(unescape(encodeURIComponent(JSON.stringify({id:d.id,n:d.n,desc:d.desc,tags:d.tags,img:d.img}))));
        st.innerHTML=`<b>${esc(d.n)}</b>（AppID ${d.id}）<br>${esc(d.desc)}<br>${esc((d.tags||[]).join('、'))}<br><button class="btn p" type="button" id="fw6cp">複製代碼</button>`;
        $('fw6cp').onclick=async()=>{try{await navigator.clipboard.writeText(code);$('fw6cp').textContent='✅ 已複製，去後台貼上'}catch(x){prompt('請手動複製',code)}}}catch(x){st.textContent='連不到 Worker，稍後再試。'}});
    const drawGo=d=>{const L=Object.entries(d||{});gl.innerHTML=L.length?L.map(([c,x])=>{const s=x.stats||{};const top=Object.entries(s.src||{}).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>`${esc(k)} ${n}`).join('・');
      return `<div class="fw6gi"><b>${esc(base)}/go/${esc(c)}</b><span>${esc(x.note||'')} → ${esc(x.to)}</span><span>點擊 ${s.total||0} 次${top?'｜'+top:''}</span><span><button class="btn" type="button" data-gocp="${esc(c)}">複製</button> <button class="btn" type="button" data-godel="${esc(c)}">刪除</button></span></div>`}).join(''):'<p class="fw-ctlst">還沒有短網址。</p>'};
    const api=async(body)=>{if(!base){gl.innerHTML='<p class="fw-ctlst">還沒設定 Worker 網址（或目前是 mock 模式）。</p>';return}if(!tok()){gl.innerHTML='<p class="fw-ctlst fw-ctlerr">請先在上面存好管理員密碼。</p>';return}
      try{const r=await fetch(base+'/api/go',{method:body?'POST':'GET',headers:{Authorization:'Bearer '+tok(),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const d=await r.json();
        if(!r.ok){gl.innerHTML=`<p class="fw-ctlst fw-ctlerr">${esc(r.status===401?'密碼不對，短網址只有管理員密碼能管理':d.error||'失敗')}</p>`;return}drawGo(d)}catch(x){gl.innerHTML='<p class="fw-ctlst fw-ctlerr">連不到 Worker，稍後再試。</p>'}};
    $('fw6go').addEventListener('submit',e=>{e.preventDefault();const f=e.target;api({c:f.c.value.trim().toLowerCase(),to:f.to.value.trim(),note:f.note.value.trim()})});
    gl.addEventListener('click',async e=>{const c=e.target.closest('[data-gocp]');if(c){try{await navigator.clipboard.writeText(base+'/go/'+c.dataset.gocp);c.textContent='✅'}catch(x){}}const d=e.target.closest('[data-godel]');if(d&&confirm('刪除這個短網址？'))api({c:d.dataset.godel,del:true})});
    api(null)}}
}
