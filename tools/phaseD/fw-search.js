/* fw-search：後台 🔍 全域搜尋（Ctrl+K／⌘K，或右上角 🔍）＋ 前台排版 📱 手機預覽
   - 搜遊戲進度、遊戲評論、歌回、序號（只搜遊戲名，不搜序號本身）、合作案、許願、點歌、精華、合作實績、黑膠、遊戲相關信件
   - ↑↓ 選、Enter 打開：跳到那個分頁並打開那一筆（編輯畫面或卡片）
   - 📱 手機預覽：在「前台排版」把目前的排版放進手機尺寸的框裡看（iPhone／Android／平板） */
(()=>{
  const FW=window.FW;if(!FW)return;
  /* 中文、日文輸入法選字時按的 Enter 和方向鍵是給輸入法用的，不要當成搜尋的「前往」或換選項（Safari 選完字那一下只認得出 keyCode 229） */
  addEventListener('keydown',e=>{if((e.isComposing||e.keyCode===229)&&['Enter','ArrowUp','ArrowDown'].includes(e.key))e.stopImmediatePropagation()},true);
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const T=m=>(window.toast||alert)(m);
  const db=()=>FW.gh?.db||FW.gdb?.();
  const go=p=>{const b=document.querySelector(`nav [data-p="${p}"]`);if(b){b.hidden=false;b.click()}};
  const O=()=>FW._open||{};
  const norm=s=>String(s||'').toLowerCase().normalize('NFKC').replace(/[\s\-_:：・·、，,.。!！?？'"「」《》【】()（）]/g,'');
  const flash=el=>{if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.add('fw-flash');setTimeout(()=>el.classList.remove('fw-flash'),2200)};
  const later=(f,n=0)=>setTimeout(()=>{if(!f()&&n<15)later(f,n+1)},120);
  document.head.append(Object.assign(document.createElement('style'),{textContent:`
.fw-sd{width:min(680px,94vw);max-height:80vh;padding:0;border:3px solid #1b1410;border-radius:18px;box-shadow:8px 8px 0 #1b1410}.fw-sd::backdrop{background:rgba(27,20,16,.45)}
.fw-sd .fw-sq{display:flex;gap:8px;align-items:center;padding:12px 14px;border-bottom:2px solid #1b1410;background:#ffd23f}
.fw-sd input{flex:1;font-size:18px;padding:10px 12px;border:2px solid #1b1410;border-radius:10px}
.fw-sd ul{list-style:none;margin:0;padding:6px;max-height:60vh;overflow:auto}.fw-sd li{display:flex;gap:10px;align-items:baseline;padding:8px 10px;border-radius:10px;cursor:pointer}
.fw-sd li[aria-selected="true"],.fw-sd li:hover{background:#fff3c4}.fw-sd li .k{flex:0 0 auto;font-size:12px;font-weight:800;border:2px solid #1b1410;border-radius:99px;padding:0 8px;background:#fff}
.fw-sd li .t{font-weight:700}.fw-sd li .s{color:#5e5246;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}
.fw-sd .fw-sh{padding:10px 16px;color:#5e5246;font-size:13px}.fw-flash{outline:4px solid #7a5cff!important;outline-offset:2px;transition:outline-color .4s}
.fw-sbtn{min-height:36px}
.fw-mpd{padding:0;border:3px solid #1b1410;border-radius:18px;max-width:96vw;max-height:96vh;background:#2b2320}.fw-mpd::backdrop{background:rgba(0,0,0,.55)}
.fw-mpd .bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px;background:#ffd23f;border-bottom:2px solid #1b1410}
.fw-mpd .stage{padding:16px;display:flex;justify-content:center;overflow:auto;max-height:calc(96vh - 70px)}
.fw-mpd iframe{border:10px solid #111;border-radius:34px;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.4)}`}));
  /* ---------- 搜尋 ---------- */
  const d=document.createElement('dialog');d.className='fw-sd';d.setAttribute('aria-label','全域搜尋');
  d.innerHTML=`<div class="fw-sq"><span aria-hidden="true">🔍</span><input type="search" placeholder="搜尋遊戲、信件、序號、許願、歌、合作案…" aria-label="搜尋" autocomplete="off"><button type="button" class="btn" data-x>Esc</button></div><ul role="listbox"></ul><p class="fw-sh">↑↓ 選擇・Enter 打開・Ctrl＋K 隨時叫出來</p>`;
  document.body.append(d);
  const q=d.querySelector('input'),ul=d.querySelector('ul'),hint=d.querySelector('.fw-sh');
  let IDX=[],at=0,sel=0,hits=[];
  const ADM=()=>!document.querySelector('nav [data-p="key"]')?.hidden||!!FW.mock;
  async function build(){if(Date.now()-at<30000&&IDX.length)return;const D=db();if(!D)return;
    const get=async c=>{try{const s=await D.collection(c).get();return s.docs.map(x=>[x.id,x.data()||{}])}catch(e){return[]}};
    const cols=['progress','reviews','songs','wish','req','hl','cases','vinyl','mail',...(ADM()?['keys','deals']:[])];
    const R=Object.fromEntries(await Promise.all(cols.map(async c=>[c,await get(c)])));
    const L=[];const add=(k,t,s,act,extra)=>{if(t)L.push({k,t:String(t),s:String(s||''),act,n:norm(t+' '+(extra||'')+' '+(s||''))})};
    const WHO={l:'珞珞',n:'諾琳',w:'伍輪全員'};
    const GN=FW._A5?.GN||{},gn=(r,id)=>{const g=String(r.id||id).split('_')[0];return r.n||GN[g]||('Steam '+g)};
    R.progress.forEach(([id,r])=>add('🎮 進度',gn(r,id),[r.st,WHO[r.who]||r.who,r.at2].filter(Boolean).join('・'),()=>{go('gp');later(()=>{if(!O().gp)return false;O().gp(String(r.id||id).split('_')[0],r.who);return true})}));
    R.reviews.forEach(([id,r])=>add('✍️ 評論',gn(r,id),[WHO[r.who]||'',r.s].filter(Boolean).join('・'),()=>{go('gp');later(()=>{if(!O().rv)return false;O().rv(String(r.id||id).split('_')[0],r.who);return true})}));
    R.songs.forEach(([id,r])=>add('🎤 歌',r.t,r.a,()=>{go('song');later(()=>{if(O().sg){O().sg(id);return true}return false})},r.a));
    R.wish.forEach(([id,r])=>add('🙏 許願',r.n,[r.st,r.to,r.v?r.v+' 票':''].filter(Boolean).join('・'),()=>{go('wish');later(()=>{const b=document.querySelector(`#wishList [data-open="${CSS.escape(id)}"]`);if(!b)return false;flash(b.closest('.card,article,div'));b.click();return true})}));
    R.req.forEach(([id,r])=>add('🎵 點歌',r.t,[r.a,r.st].filter(Boolean).join('・'),()=>{go('wish');later(()=>{const b=document.querySelector(`#reqList [data-open="${CSS.escape(id)}"]`);if(!b)return false;flash(b.closest('.card,article,div'));b.click();return true})},r.a));
    const ed=(c,p)=>(id)=>()=>{go(p);later(()=>{const E=O().ED?.[c];if(!E)return false;E.open(id);return true})};
    R.hl.forEach(([id,r])=>add('🎬 精華',r.title,r.quip,ed('hl','hl')(id)));
    R.cases.forEach(([id,r])=>add('🏆 合作實績',r.title,[r.brand,r.date].filter(Boolean).join('・'),ed('cases','biz')(id)));
    R.vinyl.forEach(([id,r])=>add('💿 黑膠',r.t||r.title||r.n,r.a||r.artist,()=>{go('vin');later(()=>{const b=document.querySelector(`#p-vin [data-open="${CSS.escape(id)}"],#p-vin [data-id="${CSS.escape(id)}"]`);if(!b)return false;flash(b.closest('.card,li,div')||b);return true})},r.a||r.artist));
    (R.keys||[]).forEach(([id,r])=>add('🎁 序號',r.game,[r.plat,r.st,r.exp?'期限 '+r.exp:''].filter(Boolean).join('・'),ed('keys','key')(id),r.src));
    (R.deals||[]).forEach(([id,r])=>add('🤝 合作案',r.title,[r.brand,r.st,r.due].filter(Boolean).join('・'),ed('deals','deal')(id),r.brand));
    R.mail.forEach(([day,m])=>(m.items||[]).forEach(it=>add('✉️ 信件',it.subject,`${day.slice(5).replace('-','/')}・${it.from||''}`,()=>{go('mail');later(()=>{const s=$('days');if(s&&s.value){s.value='';s.dispatchEvent(new Event('change'))}const a=document.querySelector(`#mailBox [data-k="${CSS.escape(day+'_'+it.id)}"]`);if(!a)return false;flash(a);return true})},it.gist)));
    IDX=L;at=Date.now()}
  function draw(){const n=norm(q.value);
    if(!n){hits=[];ul.innerHTML='';hint.textContent=IDX.length?`可以搜 ${IDX.length} 筆資料。↑↓ 選擇・Enter 打開・Ctrl＋K 隨時叫出來`:'讀取中…';return}
    const sc=x=>{const t=norm(x.t);return t===n?0:t.startsWith(n)?1:t.includes(n)?2:3};
    hits=IDX.filter(x=>x.n.includes(n)).sort((a,b)=>sc(a)-sc(b)).slice(0,40);sel=0;
    ul.innerHTML=hits.map((x,i)=>`<li role="option" data-i="${i}" aria-selected="${i===sel}"><span class="k">${esc(x.k)}</span><span class="t">${esc(x.t)}</span><span class="s">${esc(x.s)}</span></li>`).join('');
    hint.textContent=hits.length?`${hits.length} 筆${hits.length===40?'（只列前 40 筆，打多一點字）':''}`:'找不到，換個關鍵字試試'}
  const mark=()=>ul.querySelectorAll('li').forEach((li,i)=>{li.setAttribute('aria-selected',i===sel);if(i===sel)li.scrollIntoView({block:'nearest'})});
  const pick=i=>{const x=hits[i];if(!x)return;d.close();try{x.act()}catch(e){console.warn(e);T('打不開這一筆')}};
  async function open(){if(!d.open)d.showModal?.();q.select();hint.textContent='讀取中…';await build();draw()}
  q.addEventListener('input',draw);
  q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,hits.length-1);mark()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(sel-1,0);mark()}else if(e.key==='Enter'){e.preventDefault();pick(sel)}});
  ul.addEventListener('click',e=>{const li=e.target.closest('li[data-i]');if(li)pick(+li.dataset.i)});
  d.querySelector('[data-x]').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});
  document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')){e.preventDefault();open()}});
  const sb=Object.assign(document.createElement('button'),{type:'button',className:'btn fw-sbtn',textContent:'🔍 搜尋',title:'全域搜尋（Ctrl＋K）'});sb.onclick=open;
  const place=()=>{const me=$('me');if(me&&!sb.isConnected){me.after(sb)}};place();setTimeout(place,1500);
  FW.search={open,refresh:()=>{at=0}};
  /* ---------- 📱 手機預覽（前台排版） ---------- */
  const SZ=[['iPhone',390,844],['Android',412,915],['小手機',360,740],['平板',768,1024]];
  const md=document.createElement('dialog');md.className='fw-mpd';md.setAttribute('aria-label','手機預覽');
  md.innerHTML=`<div class="bar"><b>📱 手機預覽</b>${SZ.map(([n,w,h],i)=>`<button type="button" class="btn" data-sz="${i}">${n} ${w}×${h}</button>`).join('')}<button type="button" class="btn" data-rl>🔄 重新整理</button><button type="button" class="btn" data-x style="margin-left:auto">關閉</button></div><div class="stage"><iframe title="手機預覽" loading="lazy"></iframe></div>`;
  document.body.append(md);
  const fr=md.querySelector('iframe');let url='';
  const size=i=>{const[,w,h]=SZ[i];fr.width=w;fr.height=Math.min(h,Math.round(innerHeight*.96-120));md.querySelectorAll('[data-sz]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.sz===i))};
  md.addEventListener('click',e=>{const b=e.target.closest('[data-sz]');if(b)size(+b.dataset.sz);if(e.target.closest('[data-rl]'))fr.src=url;if(e.target.closest('[data-x]')||e.target===md)md.close()});
  function mprev(){const p=$('lkPrev');let u='';
    try{u=(FW.lkUrl&&FW.lkUrl())||''}catch(e){}
    url=new URL(u?u.replace(/^https:\/\/luoluo1030\.github\.io\/fifth_wheel_v2\//,'../'):'../',location.href).href;
    size(0);fr.src=url;md.showModal?.()}
  const addM=()=>{const p=$('lkPrev');if(!p||$('lkMob'))return;const b=Object.assign(document.createElement('button'),{type:'button',className:'btn',id:'lkMob',textContent:'📱 手機預覽'});b.onclick=mprev;p.after(b)};
  addM();setTimeout(addM,1500);
})();
