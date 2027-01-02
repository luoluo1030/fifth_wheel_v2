/* fw-wishq：許願／點歌「查詢碼」與「🔎 我的投稿進度」
   - 送出推薦糞作、我想聽這首表單時，自動產生 6 碼查詢碼，加在留言欄最前面「〔查詢碼 XXXXXX〕」，跟著表單匯入進後台（私人欄位 fm）。
   - 資料 repo 的匯出只把「查詢碼的雜湊（SHA-256 前 12 碼）→ [種類, 狀態, 對應的內容]」寫進 WQ（第三格只有後台選了、而且已經公開才有：遊戲＝鑑定的 appid，歌＝[歌曲 id, 場次日期]），不公開留言、暱稱和還沒公開的投稿。
   - 這台裝置投過的稿（查詢碼、名稱、時間）存在 localStorage「fw-wq」；換裝置可以手動輸入查詢碼。 */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const Q=(typeof WQ==='object'&&WQ)?WQ:{};
  const LS='fw-wq',AB='23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const all=()=>{try{const a=JSON.parse(localStorage.getItem(LS)||'[]');return Array.isArray(a)?a.filter(x=>x&&/^[2-9A-Z]{6}$/.test(x.c)):[]}catch(e){return[]}};
  const save=a=>{try{localStorage.setItem(LS,JSON.stringify(a.slice(0,50)))}catch(e){}};
  const gen=()=>{const a=new Uint32Array(6);crypto.getRandomValues(a);return[...a].map(x=>AB[x%AB.length]).join('')};
  const norm=s=>String(s||'').toUpperCase().replace(/[^0-9A-Z]/g,'');
  const hash=async c=>{const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('fw|'+c));return[...new Uint8Array(d)].slice(0,6).map(x=>x.toString(16).padStart(2,'0')).join('')};
  // 狀態對照（後台許願池／點歌的 st）
  const ST={'考慮中':['📬','已收到','我們看到了，正在考慮中'],'收到了':['📬','已收到','大狼看到了，正在考慮中'],
    '排進週表':['📅','排上了','已經排進週表，留意開台時間！'],'練習中':['🎤','排上了','大狼練習中'],'下次歌回':['📅','排上了','下次歌回就唱！'],
    '已受苦':['✅','完成了','已經玩過了，去糞作鑑定所看看'],'已唱':['✅','完成了','已經唱過了，去歌回圖鑑找找'],'不考慮':['🙏','這次沒選上','謝謝推薦，這次先不排']};
  const KIND={w:'🎮 推薦糞作',s:'🎤 點歌'};
  /* ---- 還可以寫幾個字（2026-12-31）：後台只收 300 字，查詢碼標記佔 13 字，所以留言最多 280 字（糞作推坑還有坐牢時數，最多 260 字） ---- */
  document.querySelectorAll('form[data-form] textarea[maxlength]').forEach(t=>{if(!['why','why0'].includes(t.name))return;
    const s=document.createElement('span');s.className='wq-n';const o=t.closest('label').querySelector('span');if(o)o.append('・',s);else t.before(s);let cut=0;const up=e=>{if(e&&e.inputType!=='insertFromPaste')cut=0;s.textContent=cut>0?`貼上的內容太長，最後 ${cut} 字沒有放進來`:`還可以寫 ${Math.max(0,t.maxLength-t.value.length)} 字`};
    // 瀏覽器會把貼太長的字直接切掉、不出聲，所以先算好少了幾個字，寫在字數那一格
    t.addEventListener('paste',e=>{const n=(e.clipboardData?.getData('text/plain')||'').replace(/\r\n?/g,'\n').length-(t.maxLength-t.value.length+t.selectionEnd-t.selectionStart);cut=Math.max(0,n);if(cut)setTimeout(()=>up({inputType:'insertFromPaste'}))});
    t.addEventListener('input',up);t.form.addEventListener('reset',()=>setTimeout(()=>{cut=0;up()}));up()});
  /* ---- 送出表單時加上查詢碼 ---- */
  document.addEventListener('submit',e=>{const f=e.target;if(!f.matches?.('form[data-form]'))return;const k=f.dataset.form;if(!['wish','kuso','song'].includes(k))return;
    const w=f.elements.why;if(!w)return;const orig=w.value;const c=gen();
    const title=String((f.elements.n||f.elements.t||{}).value||'').trim().slice(0,80);
    w.value=('〔查詢碼 '+c+'〕'+(orig.trim()?' '+orig:'')).slice(0,500);
    setTimeout(()=>{const btn=f.querySelector('button[type=submit]');w.value=orig;
      if(btn&&btn.disabled){const a=all().filter(x=>x.c!==c);a.unshift({c,k:k==='song'?'s':'w',n:title,at:Date.now()});save(a);f.dataset.wq=c;draw()}},0)},true);
  // 確定沒送成功：把剛剛那組查詢碼拿掉，不然會一直顯示「還在路上」
  document.addEventListener('fw-sendfail',e=>{const f=e.target,c=f.dataset?.wq;if(!c)return;delete f.dataset.wq;save(all().filter(x=>x.c!==c));draw()});
  // 送出成功的訊息後面加上查詢碼
  document.querySelectorAll('form[data-form] .fmsg').forEach(m=>new MutationObserver(()=>{const f=m.closest('form');const c=f&&f.dataset.wq;
    if(!c||!/^(收到了|已經送出)/.test(m.textContent)||m.querySelector('.wq-c'))return;
    m.insertAdjacentHTML('beforeend',`<span class="wq-c"><br>🔎 查詢碼 <b>${c}</b>（這台裝置會記住，也可以到<a href="#fans">粉絲專區</a>查進度）</span>`)}).observe(m,{childList:true,characterData:true,subtree:true}));
  /* ---- 粉絲專區「🔎 我的投稿進度」 ---- */
  const fg=document.getElementById('fg');if(!fg)return;
  const box=document.createElement('div');box.className='fbox';box.id='wq';fg.after(box);
  const st=document.createElement('style');st.textContent=`#wq .wqi{display:grid;grid-template-columns:auto 1fr auto;gap:2px 12px;align-items:center;padding:10px 0;border-top:2px dashed var(--line,#e0d6c8)}
#wq .wqi:first-of-type{border-top:0}#wq .wqi .ic{font-size:1.6em;grid-row:span 2}#wq .wqi small{grid-column:2/4;color:var(--soft)}#wq .wqi code{font-weight:800;letter-spacing:.08em}
#wq form{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#wq input{flex:1;min-width:160px;text-transform:uppercase;letter-spacing:.1em}#wq .wqx{background:none;border:0;color:var(--soft);cursor:pointer;font:inherit;text-decoration:underline}#wq .wqgo{grid-column:2/4;justify-self:start;margin-top:6px}`;
  document.head.append(st);
  // 完成的投稿直接帶到結果：那一場有精華或 VOD 就開影片，沒有就打開那首歌的紀錄；鑑定跳到那一份
  const to=r=>{if(!r||!r[2])return '';if(r[0]==='w')return `<button class="btn p wqgo" type="button" data-k="${E(r[2])}">看這份鑑定</button>`;
    const [id,d]=r[2],g=SG.find(x=>x.id===id),p=g&&(g.p||[]).filter(x=>x.d===d),u=p&&(p.find(x=>x.c)?.c||p.find(x=>x.u)?.u);
    return !g?'':/^https:\/\//.test(u||'')?`<a class="btn p wqgo" href="${E(u)}" target="_blank" rel="noopener">▶ 看唱這首的影片</a>`:`<button class="btn p wqgo" type="button" data-s="${E(id)}" data-d="${E(d||'')}">看這首歌的紀錄</button>`};
  let msg='';
  async function draw(){
    const a=all();const rows=await Promise.all(a.map(async x=>({...x,r:Q[await hash(x.c)]})));
    box.innerHTML=`<h3>我的投稿進度</h3><p style="margin:0 0 8px;color:var(--soft)">推薦糞作、點歌送出後會拿到 6 碼查詢碼。表單匯入後台、網站更新要幾分鐘，狀態一有變化這裡就會跟著變。</p>
      ${rows.length?rows.map(x=>{const s=x.r&&ST[x.r[1]];const ic=s?s[0]:'⏳';const lb=s?s[1]:x.r?'已收到':'還在路上';const ds=s?s[2]:x.r?'我們看到了':'剛送出的稿要幾分鐘才會出現，晚點再來看';
        return `<div class="wqi"><span class="ic" aria-hidden="true">${ic}</span><b>${E(x.n||'我的投稿')}</b><span><b>${lb}</b></span>
          <small>${KIND[x.r?.[0]||x.k]||''}・查詢碼 <code>${x.c}</code>・${x.at?new Date(x.at).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei'}):'手動加入'}・${E(ds)}${s&&x.r[1]==='已受苦'&&!to(x.r)?'・<a href="#kuso">糞作鑑定所</a>':''}${s&&x.r[1]==='已唱'&&!to(x.r)?'・<a href="#songs">歌回圖鑑</a>':''} <button class="wqx" type="button" data-rm="${x.c}">移除</button></small>${(x.r?.[0]||x.k)==='w'&&x.r?window.FWlab?.bar({st:x.r[1],rv:x.r[1]==='已受苦'&&x.r[2]})||'':''}${s?to(x.r):''}</div>`}).join(''):'<p class="lvo">這台裝置還沒有投稿紀錄。</p>'}
      <form><input id="wqin" aria-label="查詢碼" maxlength="9" placeholder="輸入 6 碼查詢碼" autocomplete="off" spellcheck="false"><button class="btn" type="submit">查詢</button></form><p class="small" role="status" style="margin:6px 0 0">${E(msg)}</p>`}
  box.addEventListener('submit',async e=>{e.preventDefault();const c=norm(box.querySelector('#wqin').value);
    if(!/^[2-9A-Z]{6}$/.test(c)){msg='查詢碼是 6 個英文或數字';draw();return}
    const a=all();if(a.some(x=>x.c===c)){msg='已經在清單裡了';draw();return}
    a.unshift({c,k:'',n:'',at:0});save(a);msg=Q[await hash(c)]?'找到了！':'暫時查不到這組查詢碼：剛送出的稿要幾分鐘才會出現，或請確認有沒有打錯';draw()});
  box.addEventListener('click',e=>{const g=e.target.closest('button.wqgo');if(g){g.dataset.k?FWkuso.open(g.dataset.k):FWsongs.open(g.dataset.s,g.dataset.d);return}
    const b=e.target.closest('[data-rm]');if(!b)return;save(all().filter(x=>x.c!==b.dataset.rm));msg='';draw()});
  draw();document.addEventListener('fw-lab',draw);
})();
