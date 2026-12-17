/* 後台「💌 提問箱」分頁（GitHub 版後台）
   資料在 fw-live Worker（不是私人 repo）：箱子設定、收件匣、回覆、上直播、DeepL 翻譯。
   權限：用 GitHub 登入後台就自動有權限；備用的小工具密碼和場控 HUD、網站場控遙控器共用 localStorage「fw-live-token」。
   管理員密碼：全部都能做；Mod 密碼：看收件匣、標星號／已讀、上直播。 */
(()=>{
  const FW=window.FW;if(!FW||!document.getElementById('p-ask'))return;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const T=m=>(window.toast||alert)(m);
  const TK='fw-live-token';const own=()=>{try{return localStorage.getItem(TK)||''}catch(e){return''}};
  // 沒輸入小工具密碼時，改用後台的 GitHub 登入（Worker 會向 GitHub 確認對資料 repo 有寫入權限）
  let ghBad=false;const ghT=()=>{if(ghBad)return'';try{const a=JSON.parse(localStorage.getItem('fw-gh-auth')||'null');if(a&&a.t)return!a.exp||a.exp>Date.now()+60e3?a.t:'';return localStorage.getItem('fw-gh-token')||''}catch(e){return''}};
  const tok=()=>own()||ghT();
  async function atok(){if(own())return own();if(ghBad)return'';try{const G=(window.FW&&FW.gh&&FW.gh.token)?FW.gh:(window.opener&&opener.FW&&opener.FW.gh&&opener.FW.gh.token)?opener.FW.gh:null;if(G){const t=await G.token();if(t)return t}}catch(e){}return ghT()}
  const bad401=()=>{if(own()){try{localStorage.removeItem(TK)}catch(e){}return'小工具密碼不對'}ghBad=true;return'GitHub 登入沒有提問箱權限（或 Worker 還沒更新），請先輸入小工具密碼'};
  const base=()=>{const u=FW.live?.url?.()||'';return u&&u!=='mock'?u.replace(/\/api\/live$/,''):''};
  const SITE='https://luoluo1030.github.io/fifth_wheel_v2/';
  async function call(body){
    if(!base())throw new Error('還沒設定直播小工具 Worker');
    const tk=await atok();if(!tk){draw();throw new Error('請先用 GitHub 登入，或輸入小工具密碼')}
    const r=await fetch(base()+'/api/ask/admin',{method:'POST',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify(body)});
    const d=await r.json().catch(()=>({}));
    if(r.status===401){const m=bad401();draw();throw new Error(m)}
    if(r.status===404&&!d.error)throw new Error('Worker 還沒更新成有提問箱的版本');
    if(!r.ok)throw new Error(d.error||('失敗（'+r.status+'）'));return d}
  FW.askAdm={call,base,tok,atok,bad401};
  let BLK=null,CFG=null,role='',cur='',items=[],flt='new',trs={},busy=false;
  const dt=t=>new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false});
  const st=b=>{const t=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());return!b.open?'⏸ 關閉':b.from&&t<b.from?'⏳ 還沒開始':b.to&&t>b.to?'⌛ 已過期':'🟢 收件中'};
  const FL={new:'未讀',star:'⭐ 星號',all:'全部（不含隱藏）',ans:'已回覆',hide:'🙈 隱藏'};
  const pass=m=>flt==='hide'?m.hide:!m.hide&&(flt==='all'||(flt==='new'&&!m.read)||(flt==='star'&&m.star)||(flt==='ans'&&m.r));
  function draw(){
    $('askTok').hidden=!!tok();
    const sel=$('askSel');const L=CFG||[];
    sel.innerHTML=L.map(b=>`<option value="${esc(b.id)}"${b.id===cur?' selected':''}>${esc(b.title)}（${st(b)}）</option>`).join('');
    $('askFl').innerHTML=Object.entries(FL).map(([k,v])=>`<option value="${k}"${k===flt?' selected':''}>${v}</option>`).join('');
    const box=$('askList');
    if(!tok()){box.innerHTML='<p class="note">用 GitHub 登入後台就能看收件匣；不行的話再輸入小工具密碼。</p>';return}
    if(!CFG){box.innerHTML='<p class="note">載入中…</p>';return}
    const l=items.filter(pass);const unread=items.filter(m=>!m.read&&!m.hide).length;
    $('askCnt').textContent=`共 ${items.length} 則，未讀 ${unread} 則`;
    box.innerHTML=l.length?l.map(m=>{const tr=trs[m.id];return`<article class="card fwak${m.read?'':' new'}" data-id="${esc(m.id)}">
      <div class="fwakh"><b>${esc(m.n||'匿名')}</b><span class="note">${dt(m.at)}${m.flag==='url'?'・<b style="color:#ff8a8a">🔗 含網址，先確認</b>':''}${m.flag==='block'?'・<b style="color:#ff8a8a">🚫 命中違禁詞，已自動隱藏</b>':''}${m.pub?'・🌐 已公開':''}</span></div>
      <p class="fwakt">${esc(m.t)}</p>${tr?`<p class="fwaktr">🌐 ${esc(tr)}</p>`:''}
      <div class="fwakb">
        <button class="btn" data-a="star" type="button" aria-pressed="${m.star}">${m.star?'⭐ 已標星':'☆ 標星'}</button>
        <button class="btn" data-a="read" type="button">${m.read?'標成未讀':'✓ 已讀'}</button>
        <button class="btn" data-a="air" type="button">📺 上直播</button>
        <button class="btn" data-a="tr" type="button">🌐 翻成中文</button>
        <button class="btn" data-a="hide" type="button">${m.hide?'取消隱藏':'🙈 隱藏'}</button>
        ${role==='admin'?'<button class="btn" data-a="del" type="button">🗑 刪除</button>':''}</div>
      ${role==='admin'?`<details class="fwakr"${m.r?' open':''}><summary>💬 回覆${m.r?'（已寫）':''}</summary>
        <textarea rows="3" maxlength="1000" placeholder="寫給這位觀眾的回覆">${esc(m.r)}</textarea>
        <div class="fwakb"><label><input type="checkbox" data-pub${m.pub?' checked':''}> 公開到網站的回覆牆</label>
        <button class="btn" data-a="en" type="button">🌐 回覆翻成英文</button><button class="btn p" data-a="save" type="button">存回覆</button></div></details>`:''}
    </article>`}).join(''):`<p class="note">這裡沒有${FL[flt]}的訊息。</p>`;
    drawCfg()}
  function drawCfg(force){const w=$('askCfg');if(!w||(!force&&w.contains(document.activeElement)))return;
    if(role!=='admin'){w.innerHTML='<p class="note">要用管理員密碼才能改箱子設定。</p>';return}
    w.innerHTML=(CFG||[]).map((b,i)=>`<fieldset class="card fwakc" data-i="${i}"><legend>${esc(b.title)}</legend>
      <label>標題<input name="title" maxlength="40" value="${esc(b.title)}" required></label>
      <label>代號（網址用，小寫英數和 -）<input name="id" maxlength="30" value="${esc(b.id)}" pattern="[a-z0-9][a-z0-9\\-]*" required></label>
      <label>說明<textarea name="desc" maxlength="400" rows="2">${esc(b.desc)}</textarea></label>
      <label>輸入框提示<input name="ph" maxlength="80" value="${esc(b.ph)}"></label>
      <div class="fwakb"><label>開始<input type="date" name="from" value="${esc(b.from)}"></label><label>結束<input type="date" name="to" value="${esc(b.to)}"></label></div>
      <div class="fwakb"><label><input type="checkbox" name="open"${b.open?' checked':''}> 收件中</label><label><input type="checkbox" name="show"${b.show?' checked':''}> 顯示在網站</label><label><input type="checkbox" name="wall"${b.wall?' checked':''}> 顯示回覆牆</label></div>
      <p class="note">直接連到這個箱子：<code>${esc(SITE)}?ask=${esc(b.id)}#ask</code> <button class="btn" type="button" data-cp="${esc(SITE)}?ask=${esc(b.id)}#ask">複製</button> <button class="btn" type="button" data-rm="${i}">移除這個箱子</button></p>
    </fieldset>`).join('')+`<p class="fwakb"><button class="btn" type="button" id="askAdd">＋ 新增活動箱（例如生日祝福）</button><button class="btn p" type="button" id="askCfgSave">儲存箱子設定</button></p>
    <p class="note">日期留空＝常態開放。移除箱子不會刪掉裡面的訊息，加回同一個代號就會再出現。</p>
    <fieldset class="card fwakc"><legend>🚫 違禁詞</legend>${BLK?`
      <label>一行一個詞，不分大小寫。投稿（含暱稱）命中就自動隱藏、標成已讀，不會出現在未讀，也不會不小心上直播；到「顯示 → 🙈 隱藏」可以看到。<textarea id="askBlk" rows="5" maxlength="12000" placeholder="例如：廣告詞、罵人的話">${esc(BLK.join('\n'))}</textarea></label>
      <p class="fwakb"><button class="btn p" type="button" id="askBlkSave">儲存違禁詞</button><span class="note">只對之後的新投稿有效，目前 ${BLK.length} 個。</span></p>`
      :'<p class="note">fw-live Worker 更新成新版後才能設定違禁詞。</p>'}</fieldset>`}
  const readCfg=()=>[...$('askCfg').querySelectorAll('.fwakc')].map(f=>{const v=n=>f.querySelector(`[name="${n}"]`);return{id:v('id').value.trim().toLowerCase(),title:v('title').value.trim(),desc:v('desc').value.trim(),ph:v('ph').value.trim(),from:v('from').value,to:v('to').value,open:v('open').checked,show:v('show').checked,wall:v('wall').checked}});
  async function load(){if(!tok()){draw();return}
    try{const c=await call({op:'cfg'});CFG=c.boxes;role=c.role;BLK=Array.isArray(c.block)?c.block:null;if(!CFG.some(b=>b.id===cur))cur=CFG[0]?.id||'';
      items=cur?(await call({op:'list',box:cur})).items:[]}
    catch(e){T(e.message)}draw()}
  const find=id=>items.find(m=>m.id===id);
  async function upd(m,patch){const n=await call({op:'upd',id:m.id,patch});Object.assign(m,n);draw();return n}
  $('p-ask').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||busy)return;
    if(b.dataset.cp){navigator.clipboard?.writeText(b.dataset.cp).then(()=>T('已複製'),()=>prompt('請手動複製',b.dataset.cp));return}
    if(b.id==='askAdd'){const l=readCfg();const y=new Date().getFullYear();l.push({id:'event-'+y+'-'+(l.length+1),title:'🎂 新活動',desc:'',ph:'',from:'',to:'',open:true,show:false,wall:false});CFG=l;drawCfg(true);return}
    if(b.dataset.rm!=null){const l=readCfg();if(!confirm(`移除「${l[+b.dataset.rm].title}」？訊息會保留。`))return;l.splice(+b.dataset.rm,1);CFG=l;drawCfg(true);return}
    busy=true;
    try{
      if(b.id==='askCfgSave'){const c=await call({op:'cfg',boxes:readCfg()});CFG=c.boxes;T('箱子設定已儲存，網站約 30 秒內更新');draw();drawCfg(true);return}
      if(b.id==='askBlkSave'){const c=await call({op:'cfg',block:$('askBlk').value.split('\n')});BLK=Array.isArray(c.block)?c.block:null;drawCfg(true);T(BLK?`違禁詞已儲存（${BLK.length} 個）`:'Worker 還沒更新，違禁詞沒有存到');return}
      if(b.id==='askRe'){await load();T('已更新');return}
      if(b.id==='askLive'){window.open('./ask/?box='+encodeURIComponent(cur),'fwasklive','popup=yes,width=1280,height=760');return}
      if(b.id==='askObs'){const u=SITE+'obs/ask/';navigator.clipboard?.writeText(u).then(()=>T('已複製 OBS 網址：'+u),()=>prompt('OBS 瀏覽器來源網址',u));return}
      if(b.id==='askOff'){await call({op:'air'});T('已從直播畫面撤下');return}
      const art=b.closest('[data-id]');const m=art&&find(art.dataset.id);if(!m)return;const a=b.dataset.a;
      if(a==='star')await upd(m,{star:!m.star});
      else if(a==='read')await upd(m,{read:!m.read});
      else if(a==='hide')await upd(m,{hide:!m.hide});
      else if(a==='air'){await call({op:'air',id:m.id,withReply:!!m.pub});m.read=true;draw();T('已上直播（OBS 畫面幾秒內出現）')}
      else if(a==='del'){if(!confirm('刪除這則訊息？刪了就找不回來。'))return;await call({op:'del',id:m.id});items=items.filter(x=>x!==m);draw();T('已刪除')}
      else if(a==='tr'){const r=await call({op:'tr',text:[m.t],to:'ZH-HANT'});trs[m.id]=r.out[0]?.t||'';draw()}
      else if(a==='en'){const ta=art.querySelector('textarea');if(!ta.value.trim())return T('先寫中文回覆');const r=await call({op:'tr',text:[ta.value],to:'EN-US'});ta.value=ta.value.trim()+'\n\n'+(r.out[0]?.t||'')}
      else if(a==='save'){const r=art.querySelector('textarea').value;const pub=art.querySelector('[data-pub]').checked;if(pub&&!r.trim())return T('要先寫回覆才能公開');await upd(m,{r,pub,read:true});T(pub?'已存檔並公開到網站回覆牆':'回覆已存檔（沒有公開）')}
    }catch(x){T(x.message||'失敗')}finally{busy=false}});
  $('askSel').addEventListener('change',e=>{cur=e.target.value;items=[];draw();load()});
  $('askFl').addEventListener('change',e=>{flt=e.target.value;draw()});
  $('askTok').addEventListener('submit',e=>{e.preventDefault();try{localStorage.setItem(TK,e.target.t.value.trim())}catch(x){}e.target.t.value='';ghBad=false;load()});
  // 打開分頁時才載入；之後每 60 秒看有沒有新訊息
  const vis=()=>!$('p-ask').hidden&&getComputedStyle($('p-ask')).display!=='none';
  document.addEventListener('click',e=>{if(e.target.closest('[data-p="ask"]'))setTimeout(load,50)});
  setInterval(()=>{if(vis()&&!document.hidden&&!$('p-ask').contains(document.activeElement))load()},60000);
  draw();
})();
