"""Phase 3 前台改動（原地修改，需先套用 Phase 0–2）。用法：python3 tools/phase3/build_index_p3.py index.html"""
import sys,os
p=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
s=open(p,encoding='utf-8').read()
assert 'id="fw-p2"' in s,'請先套用 Phase 2'
assert 'id="fw-p3"' not in s,'已經套用過 Phase 3'
live=open(os.path.join(here,'fw-live.js'),encoding='utf-8').read()

def rep(old,new,count=1):
    global s
    n=s.count(old);assert n==count,(n,old[:90]);s=s.replace(old,new)

# fw-live 接在 fw-front 後面
rep('</script>\n<script>\n{\nconst esc=','</script>\n<script id="fw-live">\n'+live+'</script>\n<script>\n{\nconst esc=')

# ---------- 樣式 ----------
rep('<style id="fw-p2">','''<style id="fw-p3">
/* 3.1 開台接管 */
#fwto{padding-top:18px;padding-bottom:18px}
#fwto[hidden],#fwrc[hidden],#fwrc2[hidden]{display:none!important}
.fw-toh{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:12px 16px;box-shadow:4px 4px 0 var(--line)}
.fw-toh b{font-size:18px}.fw-toh span{display:flex;gap:8px;flex-wrap:wrap}
#fwtoc iframe{width:100%;height:min(520px,70vh);border:2px solid var(--line);border-radius:16px;margin-top:12px;background:#18181b}
.fw-to-off .scene iframe,.fw-to-off .scene .lvb{display:none!important}
/* 3.1 休假明信片 */
.fw-rc-hide{display:none!important}
.fw-pc{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.2fr);background:#fffdf6;color:#2b2118;border:2px solid var(--line);border-radius:18px;box-shadow:6px 6px 0 var(--line);overflow:hidden;margin-bottom:18px}
.fw-pci{min-height:220px;background:linear-gradient(135deg,var(--accent-luoluo,#b7b8ff),var(--accent-noreen,#ffb0b0));background-size:cover;background-position:center;display:flex;align-items:flex-end;padding:14px}
.fw-pci span{font:900 14px "Noto Sans TC",sans-serif;letter-spacing:.15em;background:rgb(255 255 255/.8);padding:4px 10px;border-radius:99px}
.fw-pct{padding:22px 26px;border-left:2px dashed #c9b9a0;position:relative}
.fw-pct h2{margin:0 0 8px;font-size:clamp(22px,3vw,30px)}
.fw-stamp{position:absolute;top:14px;right:16px;margin:0;border:2px solid #c0392b;color:#c0392b;padding:2px 10px;border-radius:6px;font-weight:900;transform:rotate(8deg)}
.fw-cd{font-size:18px}.fw-cd b{font-size:32px;color:#c0392b}.fw-cd small{color:#7a6a58;margin-left:6px}
.fw-vod{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.fw-vod a{display:grid;gap:4px;padding:12px 14px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font-weight:700;text-decoration:none}
.fw-vod small{color:var(--soft);font-weight:400}
@media(max-width:640px){.fw-pc{grid-template-columns:1fr}.fw-pct{border-left:0;border-top:2px dashed #c9b9a0}}
/* 3.3 計數器與賓果（直播頁側邊、OBS、後台 HUD 共用） */
.fw-lvw{float:right;width:300px;margin:0 0 16px 20px;background:var(--card);border:2px solid var(--line);border-radius:16px;padding:14px;box-shadow:4px 4px 0 var(--line)}
.fw-lvw h3{margin:0 0 10px;font-size:18px}
@media(max-width:760px){.fw-lvw{float:none;width:auto;margin:0 0 16px}}
.fw-ctrs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}
.fw-ctr{flex:1 1 120px;display:grid;gap:2px;border:2px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--bg)}
.fw-ctr span{font-size:13px;font-weight:700}.fw-ctr b{font:900 30px Bungee,"Noto Sans TC",sans-serif;line-height:1.1}
.fw-ctrb{display:flex;gap:6px}.fw-ctrb button{flex:1;min-height:40px;font:900 20px sans-serif;border:2px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);cursor:pointer}
.fw-bgo p{display:flex;justify-content:space-between;gap:8px;margin:0 0 6px}.fw-bgok{font-weight:900;color:#c0392b}
.fw-bgg{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px}
.fw-bgg>*{aspect-ratio:1;display:flex;align-items:center;justify-content:center;text-align:center;font:700 12px/1.2 "Noto Sans TC",sans-serif;padding:3px;border:2px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);overflow:hidden}
.fw-bgg .on,.fw-bgg [aria-pressed=true]{background:#ffd54a;color:#1b1410;text-decoration:line-through 2px}
.fw-bgg button{cursor:pointer}
/* 3.2 多視角畫中畫 */
.tile.fw-pip{width:25%;justify-self:end;align-self:end;margin:0 12px 12px 0;z-index:2;position:relative;transform:translateY(calc(var(--k,0) * -105%));box-shadow:0 6px 18px rgb(0 0 0/.5)}
/* 3.3 OBS 透明頁 */
html.fw-obs,html.fw-obs body{background:transparent!important;min-height:0!important}
html.fw-obs body::before,html.fw-obs body::after{display:none!important}
html.fw-obs body>*:not(#fwobs){display:none!important}
/* 3.3 場控遙控頁（?ctl=1，給管理員和 Mod 開台時用手機或第二螢幕按） */
html.fw-ctl body>*:not(#fwctl):not(.fw-mock){display:none!important}
#fwctl{max-width:760px;margin:0 auto;padding:20px 16px 60px;font-family:"Noto Sans TC",sans-serif}
#fwctl h1{font-size:28px;margin:0 0 4px}#fwctl h2{font-size:19px;margin:22px 0 8px}
#fwctl form{display:grid;gap:8px;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:14px}
#fwctl label{display:grid;gap:4px;font-weight:700;font-size:14px}
#fwctl input,#fwctl textarea,#fwctl select{font:16px "Noto Sans TC",sans-serif;padding:8px 10px;border:2px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink)}
#fwctl .fw-ctlst{font-size:14px;color:var(--soft);margin:0}#fwctl .fw-ctlok{color:#1d7a3a}#fwctl .fw-ctlerr{color:#c0392b}
#fwctl .fw-ctrb button{min-height:52px}#fwctl .fw-bgg button{font-size:14px}
#fwctl details{margin-top:12px}#fwctl .fw-chk{display:flex;gap:8px;align-items:center}
#fwobs{font-family:"Noto Sans TC",sans-serif;color:#fff;padding:10px;text-shadow:0 2px 4px rgb(0 0 0/.8)}
#fwobs .fw-ctr{flex:0 0 auto;min-width:160px;background:rgb(0 0 0/.55);border:0;color:#fff}#fwobs .fw-ctr span{font-size:18px}#fwobs .fw-ctr b{font-size:52px}
#fwobs .fw-bgo{background:rgb(0 0 0/.5);padding:10px;border-radius:14px;width:360px}#fwobs .fw-bgg>*{background:rgb(255 255 255/.12);color:#fff;border-color:rgb(255 255 255/.5);font-size:14px}
#fwobs .fw-bgg .on{background:#ffd54a;color:#1b1410;text-shadow:none}
.fw-np{display:flex;gap:12px;align-items:center;background:rgb(0 0 0/.55);border-radius:14px;padding:10px 14px;margin-bottom:8px;max-width:520px}
.fw-np img{width:64px;height:64px;border-radius:8px}.fw-np span{display:grid}.fw-np b{font-size:22px}.fw-np i{font-style:normal;opacity:.85}
.fw-tk{display:flex;align-items:center;background:rgb(0 0 0/.6);border-radius:99px;overflow:hidden;font-size:22px;font-weight:700}
.fw-tk>span{flex:none;background:#ffd54a;color:#1b1410;padding:8px 16px;text-shadow:none}
.fw-tk>div{overflow:hidden;flex:1}.fw-tk p{margin:0;padding:8px 0;white-space:nowrap;display:inline-block;padding-left:100%;animation:fwtk var(--d,30s) linear infinite}
@keyframes fwtk{to{transform:translateX(-100%)}}
@media(prefers-reduced-motion:reduce){.fw-tk p{animation:none;padding-left:16px}}
</style>
<style id="fw-p2">''')

# ---------- HTML ----------
rep('<section class="band page-home" id="intro"',
    '<section class="band page-home" id="fwto" hidden aria-label="正在直播"><div class="wrap"><div id="fwtoi"></div><div id="fwtoc"></div></div></section>\n'
    '<section class="band page-home" id="fwrc" hidden aria-label="休台公告"><div class="wrap" id="fwrcb"></div></section>\n'
    '<section class="band page-home" id="intro"')
rep('<div class="wrap sched">','<div class="wrap" id="fwrc2" hidden></div><div class="wrap sched">')
rep('<p class="lvn" id="lvn" hidden></p>','<p class="lvn" id="lvn" hidden></p>\n  <aside class="fw-lvw" id="fwlw" hidden aria-label="實況互動"></aside>')

# ---------- 3.2 多視角：聲道快捷鍵與 75/25 畫中畫 ----------
rep('<div class="mvrow"><span>排版</span>',
    '<div class="mvrow"><span>聲音</span><div class="mvrow" id="fwmvaud"><button class="chip" type="button" data-aud="luoluo1030">🦍 只聽珞珞</button><button class="chip" type="button" data-aud="noreen_cani">🐺 只聽諾琳</button><button class="chip" type="button" data-aud="both">🎧 雙聲道</button></div></div>\n    <div class="mvrow"><span>排版</span>')
rep("['rows','▤ 上下排列']]","['rows','▤ 上下排列'],['pip','◲ 75/25 畫中畫']]")
rep("if(['focus','top'].includes(L)||mob)","if(['focus','top','pip'].includes(L)||mob)")
rep("if(L==='grid'&&n===3&&i===2){e.gridColumn='1 / -1'}",
    "if(L==='grid'&&n===3&&i===2){e.gridColumn='1 / -1'}\n      t.el.classList.toggle('fw-pip',L==='pip'&&i>0);e.removeProperty('--k');if(L==='pip'){e.gridColumn='1';e.gridRow='1';if(i>0)e.setProperty('--k',i-1)}")
rep("const sync=()=>{save();drawPick();","const sync=()=>{save();drawPick();fwAudQ();")
rep("pick.addEventListener('click',",
    """function fwAudQ(){const two=['luoluo1030','noreen_cani'];const a=S.aud;document.querySelectorAll('#fwmvaud [data-aud]').forEach(b=>{const k=b.dataset.aud;
    b.setAttribute('aria-pressed',k==='both'?two.every(c=>a.includes(c)):a.length===1&&a[0]===k)})}
  document.getElementById('fwmvaud')?.addEventListener('click',e=>{const b=e.target.closest('[data-aud]');if(!b)return;const k=b.dataset.aud;const L=k==='both'?['luoluo1030','noreen_cani']:[k];
    L.forEach(c=>add(c));S.aud=L;sync()});
  pick.addEventListener('click',""")

# ---------- 主程式內的接線（拿得到 SCH、HL、SPW、wd 等） ----------
GLUE=r'''/* Phase 3.1：開台接管首頁（聊天室折疊面板＋收合直播，收合狀態記在 sessionStorage） */
{const hero=document.getElementById('home'),box=document.getElementById('fwto'),inf=document.getElementById('fwtoi'),cb=document.getElementById('fwtoc');
  const CHS=[['luoluo1030','🦍 珞珞'],['noreen_cani','🐺 諾琳']],K='fw-takeover-off',H=location.hostname,CAN=!/claude/i.test(H);
  let st={},chat='';
  const off=()=>{try{return sessionStorage.getItem(K)==='1'}catch(e){return false}};
  const setOff=v=>{try{v?sessionStorage.setItem(K,'1'):sessionStorage.removeItem(K)}catch(e){}};
  const draw=()=>{const L=CHS.filter(c=>st[c[0]]),o=off()&&L.length>0;box.hidden=!L.length;hero.classList.toggle('fw-to-off',o);
    hero.querySelectorAll('.scene iframe').forEach(f=>{if(o){if(!f.dataset.src){f.dataset.src=f.src;f.src='about:blank'}}else if(f.dataset.src){f.src=f.dataset.src;delete f.dataset.src}});
    if(chat&&(!st[chat]||o))chat='';
    if(!L.length){inf.innerHTML='';cb.innerHTML='';return}
    inf.innerHTML=`<div class="fw-toh"><b>🔴 ${L.map(c=>c[1]).join('、')} 正在直播</b><span>${o
      ?'<button class="btn p" type="button" data-to="on">▶ 展開直播</button>'
      :L.map(c=>`<button class="btn" type="button" data-to="chat" data-c="${c[0]}" aria-expanded="${chat===c[0]}">💬 ${chat===c[0]?'收起':'打開'}${L.length>1?c[1].slice(2)+'的':''}聊天室</button>`).join('')+'<button class="btn" type="button" data-to="off">收合直播，回到一般首頁</button>'}</span></div>`;
    const u=chat&&CAN?`https://www.twitch.tv/embed/${chat}/chat?parent=${H}${matchMedia('(prefers-color-scheme: dark)').matches?'&darkpopout':''}`:'';
    if(cb.dataset.u!==u){cb.dataset.u=u;cb.innerHTML=u?`<iframe src="${u}" title="Twitch 聊天室"></iframe>`:''}};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-to]');if(!b)return;const a=b.dataset.to;
    if(a==='off')setOff(true);else if(a==='on')setOff(false);else chat=chat===b.dataset.c?'':b.dataset.c;draw()});
  document.addEventListener('twitch',e=>{st=e.detail?.st||{};draw()});if(window.__tw){st=window.__tw.st||{};draw()}}
/* Phase 3.1：休假充電模式（首頁、週表換成旅行明信片＋回歸倒數，推薦區換成補檔片單） */
{const rc=document.getElementById('fwrc'),rcb=document.getElementById('fwrcb'),rc2=document.getElementById('fwrc2');
  const card=m=>{const n=FW.live.daysLeft(m.return_date);
    return `<div class="fw-pc"><div class="fw-pci"${m.postcard_image?` style="background-image:url('${esc(m.postcard_image)}')"`:''}><span>✈ FIFTH WHEEL</span></div><div class="fw-pct"><p class="fw-stamp">休台中</p><h2>${esc(m.title||'伍輪休假充電中')}</h2>${m.message?`<p>${esc(m.message)}</p>`:''}${n==null?'':`<p class="fw-cd">${n===0?'<b>今天</b>回來開台！':`預計 <b>${n}</b> 天後回來`}<small>${esc(m.return_date.slice(0,10))}</small></p>`}</div></div>`};
  const vods=()=>{const L=HL.filter(c=>/^https?:\/\//.test(c?.url||'')).slice(0,6);
    return L.length?`<h3>📼 休台精選補檔片單</h3><div class="fw-vod">${L.map(c=>`<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)}<small>${esc(c.quip||'')}</small></a>`).join('')}</div>`
      :'<p><a class="btn p" href="#clips">去看精華片段 🎬</a></p>'};
  const set=d=>{const m=d?.recharge_mode,on=!!m?.active;rc.hidden=!on;rc2.hidden=!on;
    ['intro','wkblk'].forEach(id=>document.getElementById(id)?.classList.toggle('fw-rc-hide',on));
    if(on){rcb.innerHTML=card(m)+vods();rc2.innerHTML=card(m)}else{rcb.innerHTML='';rc2.innerHTML=''}};
  if(FW.live.on())FW.live.subscribe(set,120000,()=>document.getElementById('home')?.classList.contains('on')||location.hash==='#schedule')}
/* Phase 3.3：直播頁側邊的計數器與賓果（只在直播頁時更新） */
{const w=document.getElementById('fwlw');
  if(w&&FW.live.on())FW.live.subscribe(d=>{const has=!!d&&(d.counters.length>0||d.bingo.cells.length>0);w.hidden=!has;
    w.innerHTML=has?`<h3>🎯 實況互動</h3>${d.counters.length?`<div class="fw-ctrs">${FW.live.counterHTML(d)}</div>`:''}${FW.live.bingoHTML(d)}`:''},10000,()=>location.hash==='#live')}
/* Phase 3.3：場控遙控頁（?ctl=1 或 /obs/control/）。後台是 Claude 頁面，不能直接連 Worker，所以按鈕放在網站上；密碼只存在這台裝置 */
{const q=new URLSearchParams(location.search);if(q.get('ctl')==='1'){
  document.documentElement.classList.add('fw-ctl');const o=document.createElement('main');o.id='fwctl';document.body.append(o);
  const TK='fw-live-token';const tok=()=>{try{return localStorage.getItem(TK)||''}catch(e){return''}};let D=null,busy=false;
  o.innerHTML=`<h1>🎛 伍輪場控遙控器</h1><p class="fw-ctlst">計數器、賓果、休假模式都在這裡按，前台和 OBS 幾秒內會跟著變。</p>
  <form id="fwctok"><label>小工具密碼（Worker 的 ADMIN_TOKEN 或 MOD_TOKEN，只存在這台裝置）<input name="t" type="password" autocomplete="off"></label><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn p">存在這台裝置</button><button class="btn" type="button" data-ctlout>登出這台裝置</button></div><p class="fw-ctlst" id="fwctst"></p></form>
  <h2>🎯 計數器與賓果</h2><div id="fwctlv"><p class="fw-ctlst">讀取中…</p></div>
  <details><summary>編輯計數器與賓果盤（需要管理員密碼）</summary><form id="fwccfg">
    <label>計數器（一行一個，最多 8 個）<textarea name="ctr" rows="3"></textarea></label>
    <label>賓果標題<input name="bt" maxlength="40"></label>
    <label>賓果大小<select name="bs"><option value="3">3 x 3</option><option value="5">5 x 5</option></select></label>
    <label>賓果格子（一行一格）<textarea name="bc" rows="6"></textarea></label>
    <button class="btn p">更新</button><button class="btn" type="button" data-ctlclear>賓果全部取消劃記</button></form></details>
  <h2>🧳 休假／旅行模式（需要管理員密碼）</h2><form id="fwcrc">
    <label class="fw-chk"><input type="checkbox" name="on" style="width:22px;height:22px"> 開啟休假模式（首頁與週表換成旅行明信片）</label>
    <label>標題<input name="title" maxlength="60" placeholder="例如：伍輪充電旅行中"></label>
    <label>給觀眾的話<textarea name="msg" maxlength="400" rows="2"></textarea></label>
    <label>預計回歸日期<input name="ret" type="date"></label>
    <label>明信片圖片網址（選填，https://）<input name="img" type="url"></label>
    <button class="btn p">存檔並切換</button></form>`;
  const st=(t,ok)=>{const e=document.getElementById('fwctst');e.textContent=t;e.className='fw-ctlst '+(ok?'fw-ctlok':'fw-ctlerr')};
  const fill=()=>{const v=document.getElementById('fwctlv');if(!D){v.innerHTML=`<p class="fw-ctlst fw-ctlerr">${FW.live.on()?'連不到直播小工具 Worker，稍後再試。':'還沒設定 Worker 網址。'}</p>`;return}
    v.innerHTML=`<div class="fw-ctrs">${FW.live.counterHTML(D,true)}</div>${FW.live.bingoHTML(D,true)||'<p class="fw-ctlst">還沒設定賓果盤。</p>'}`;
    const c=document.getElementById('fwccfg');if(!c.contains(document.activeElement)){c.ctr.value=D.counters.map(x=>x.label).join('\n');c.bt.value=D.bingo.title;c.bs.value=String(D.bingo.size);c.bc.value=D.bingo.cells.map(x=>x.t).join('\n')}
    const r=document.getElementById('fwcrc'),m=D.recharge_mode;if(!r.contains(document.activeElement)){r.on.checked=m.active;r.elements.title.value=m.title;r.msg.value=m.message;r.ret.value=(m.return_date||'').slice(0,10);r.img.value=m.postcard_image||''}};
  const post=async b=>{if(busy)return null;if(!tok()&&!FW.mock){st('請先輸入密碼',false);return null}busy=true;
    try{D=await FW.live.post(b,tok());fill();st('已更新 ✓',true);return D}catch(e){st(e.message||'更新失敗',false);return null}finally{busy=false}};
  const bump=FW.live.bump(()=>D,fill,post);
  o.addEventListener('click',e=>{const c=e.target.closest('[data-ctr]');if(c){bump(c.dataset.ctr,+c.dataset.d);return}
    const g=e.target.closest('[data-cell]');if(g){post({op:'cell',i:+g.dataset.cell});return}
    if(e.target.closest('[data-ctlout]')){try{localStorage.removeItem(TK)}catch(x){}st('已登出這台裝置',true);return}
    if(e.target.closest('[data-ctlclear]')&&D)post({op:'set',patch:{bingo:{...D.bingo,cells:D.bingo.cells.map(x=>({...x,on:false}))}}})});
  o.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
    if(f.id==='fwctok'){try{localStorage.setItem(TK,f.t.value.trim())}catch(x){}f.t.value='';st(tok()?'密碼已存在這台裝置':'沒有存到密碼（瀏覽器可能封鎖了儲存）',!!tok());return}
    if(f.id==='fwccfg'){const labels=f.ctr.value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,8);const size=f.bs.value==='5'?5:3;const old=D||FW.live.norm({});
      const counters=labels.map((l,i)=>{const x=old.counters.find(c=>c.label===l);return{id:x?.id||'c'+i+Date.now().toString(36).slice(-3),label:l,n:x?.n||0}});
      const cells=f.bc.value.split('\n').map(x=>x.trim()).filter(Boolean).slice(0,size*size).map(t=>({t,on:!!old.bingo.cells.find(c=>c.t===t)?.on}));
      post({op:'set',patch:{counters,bingo:{title:f.bt.value.trim(),size,cells}}});return}
    if(f.id==='fwcrc'){const img=f.img.value.trim();if(img&&!/^https:\/\//.test(img)){st('明信片圖片要是 https:// 開頭',false);return}
      post({op:'set',patch:{recharge_mode:{active:f.on.checked,title:f.elements.title.value.trim(),message:f.msg.value.trim(),return_date:f.ret.value||null,postcard_image:img||null}}})}});
  if(!tok()&&!FW.mock)st('第一次使用請先輸入密碼',false);
  FW.live.subscribe(d=>{if(!busy){D=d;fill()}},4000)}}
/* Phase 3.3：OBS 透明頁（?obs=counter｜bingo｜now-playing｜schedule-ticker，也可以用 /obs/xxx/ 路徑） */
{const q=new URLSearchParams(location.search),k=q.get('obs');
  if(['counter','bingo','now-playing','schedule-ticker'].includes(k)){
    document.documentElement.classList.add('fw-obs');const o=document.createElement('div');o.id='fwobs';o.className='fw-obs-'+k;document.body.append(o);
    if(k==='counter'||k==='bingo')FW.live.subscribe(d=>{o.innerHTML=!d?'':k==='counter'?`<div class="fw-ctrs">${FW.live.counterHTML(d)}</div>`:FW.live.bingoHTML(d)},3000);
    if(k==='now-playing'){const who=q.get('who');const nm=who==='nor'?'諾琳':who==='luo'?'珞珞':'';
      const t=async()=>{try{const d=await(await fetch(SPW,{cache:'no-store'})).json();
        o.innerHTML=(d.people||[]).filter(p=>p?.ok&&p.now&&(!nm||p.who===nm)).map(p=>`<div class="fw-np">${p.now.img?`<img src="${esc(p.now.img)}" alt="">`:''}<span><small>🎧 ${esc(p.who)} 正在聽</small><b>${esc(p.now.name)}</b><i>${esc(p.now.artist||'')}</i></span></div>`).join('')}catch(e){o.innerHTML=''}};
      t();setInterval(t,20000)}
    if(k==='schedule-ticker'){const items=[];
      for(let i=0;i<7;i++){const d=(wd+i)%7;SCH.filter(r=>r.d===d&&r.who).sort((a,b)=>tmin(a.t)-tmin(b.t)).forEach(r=>items.push(`${i===0?'今天':i===1?'明天':'週'+DN[r.d]} ${r.t}・${whoName(r.who)}：${r.g}`))}
      const draw=d=>{const m=d?.recharge_mode;const L=m?.active?[`${m.title||'伍輪休假充電中'}${m.return_date?`・${m.return_date.slice(0,10)} 回來`:''}`]:items.length?items:['這週還沒排開台，敬請期待！'];
        const txt=L.join('　✦　');o.innerHTML=`<div class="fw-tk"><span>📅 伍輪週表</span><div><p style="--d:${Math.max(15,txt.length*0.35)}s">${esc(txt)}</p></div></div>`};
      draw(null);if(FW.live.on())FW.live.subscribe(draw,60000)}}}
'''
rep("/* Spotify 正在聽 */",GLUE+"/* Spotify 正在聽 */")

open(p,'w',encoding='utf-8').write(s);print('ok',p)
