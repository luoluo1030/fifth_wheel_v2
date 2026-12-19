"""2026-12-19：後台歌回圖鑑每場演唱加「精華連結」（c），並顯示 Twitch 自動帶入的結果：
- 每場一行：日期｜VOD｜精華｜✕；自動帶入的標 🤖，Twitch 刪掉的 VOD（gone）提醒改補精華
- songclips/<日期>（資料 repo 的 song-vod.yml 每天抓）→ 展開「這天的 Twitch 剪輯」，時間吻合的排前面，按一下填進精華
- 一次貼上很多首：行尾可以貼精華網址
- 「待補 VOD」改成「待補連結」：近 60 天沒有精華、而且沒有可用 VOD 的
存檔會保留每場的其他欄位（tm、ua、ca…）。build_admin_gh.py 用。"""
ADMIN = [
    # 樣式
    ('.sgp{display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:8px;align-items:center}',
     '.sgp{display:grid;grid-template-columns:150px minmax(0,1fr) minmax(0,1fr) auto;gap:8px;align-items:center}\n'
     '.sgp .sgn{grid-column:1/-1;margin:-2px 0 0;font-size:13px}\n.sgp details{grid-column:1/-1;font-size:14px}\n'
     '.sgp details summary{cursor:pointer;color:var(--soft,#6b5d52)}\n.sgcl{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:6px}\n'
     '.sgcl li{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border:1.5px dashed currentColor;border-radius:10px;padding:6px 10px}\n'
     '.sgcl li b{flex:1 1 180px;font-weight:700}.sgcl .near{background:#b7f0c8;border-radius:99px;padding:1px 8px;font-size:12px;color:#1b1410}'),
    ('@media(max-width:700px){.sgp{grid-template-columns:1fr auto}.sgp input[type=url],.sgp input.u{grid-column:1/-1;grid-row:2}}',
     '@media(max-width:700px){.sgp{grid-template-columns:1fr auto}.sgp input[type=url],.sgp input.u{grid-column:1/-1;grid-row:2}.sgp input.c{grid-column:1/-1;grid-row:3}}'),
    # 讀剪輯候選
    ("db.collection('songs').onSnapshot(s=>{SGS={};s.docs.forEach(d=>SGS[d.id]=d.data());renderSg();queueAct()},err);",
     "db.collection('songs').onSnapshot(s=>{SGS={};s.docs.forEach(d=>SGS[d.id]=d.data());renderSg();queueAct()},err);\n"
     "  db.collection('songclips').onSnapshot(s=>{SGC={};s.docs.forEach(d=>SGC[d.id]=d.data());if($('sgPerf')){sgSync();$('sgPerf').innerHTML=sgPerfRows()}},()=>{});"),
    ("let SGS={},sgCur=null,sgFilter='',sgPerf=[];", "let SGS={},SGC={},sgCur=null,sgFilter='',sgPerf=[];"),
    # 每場一行
    ("function sgPerfRows(){return sgPerf.map((x,i)=>`<div class=\"sgp\" data-i=\"${i}\"><input type=\"date\" data-f=\"d\" value=\"${esc(x.d)}\" aria-label=\"演唱日期\"><input class=\"u\" data-f=\"u\" value=\"${esc(x.u)}\" placeholder=\"${x.tm?esc(x.tm)+' 唱・':''}直播或 VOD 連結（選填，https://）\" aria-label=\"連結\"><button class=\"btn x\" type=\"button\" data-rmp=\"${i}\" aria-label=\"刪除這次演唱\">✕</button></div>`).join('')",
     "const sgClips=x=>{const g=SGC[x.d];if(!g||!(g.clips||[]).length)return [];const vs={};(g.vods||[]).forEach(v=>vs[v.id]=Date.parse(v.start));"
     "const m=/^\\d{2}:\\d{2}$/.test(x.tm||'')?Date.parse(`${x.d}T${x.tm}:00+08:00`):NaN;"
     "return g.clips.map(c=>{const t=vs[c.vod]+(+c.off||0)*1000;return{...c,near:isFinite(m)&&isFinite(t)&&c.off!=null&&t>=m-9*6e4&&t<=m+2*6e4,hm:isFinite(t)?new Date(t).toLocaleTimeString('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit'}):''}}).sort((a,b)=>(b.near-a.near)||(b.views-a.views))};\n"
     "function sgPerfRows(){return sgPerf.map((x,i)=>{const cl=sgClips(x);const nt=[x.ua&&x.u?'🤖 VOD 是 Twitch 自動帶入的':'',x.ca&&x.c?'🤖 精華是自動配對的剪輯（標題有歌名）':'',x.gone?'⚠️ 這個 VOD 已經被 Twitch 刪掉，網站不會顯示，請補精華（剪輯或 YouTube）':''].filter(Boolean);"
     "return `<div class=\"sgp\" data-i=\"${i}\"><input type=\"date\" data-f=\"d\" value=\"${esc(x.d)}\" aria-label=\"演唱日期\"><input class=\"u\" data-f=\"u\" value=\"${esc(x.u)}\" placeholder=\"${x.tm?esc(x.tm)+' 唱・':''}VOD 連結（選填，https://）\" aria-label=\"VOD 連結\"><input class=\"c\" data-f=\"c\" value=\"${esc(x.c||'')}\" placeholder=\"🎬 精華連結（YouTube 或 Twitch 剪輯）\" aria-label=\"精華連結\"><button class=\"btn x\" type=\"button\" data-rmp=\"${i}\" aria-label=\"刪除這次演唱\">✕</button>"
     "${nt.length?`<p class=\"note sgn\">${nt.join('　')}</p>`:''}"
     "${cl.length?`<details${!x.c&&cl.some(c=>c.near)?' open':''}><summary>🎞 這天的 Twitch 剪輯（${cl.length}）${cl.some(c=>c.near)?'・有時間吻合的':''}</summary><ul class=\"sgcl\">${cl.slice(0,30).map(c=>`<li>${c.near?'<span class=\"near\">⏱ 時間吻合</span>':''}<b>${esc(c.title||'（沒有標題）')}</b><small>${c.hm?esc(c.hm)+'・':''}${+c.views||0} 次觀看・${+c.sec||0} 秒</small><a href=\"${esc(c.url)}\" target=\"_blank\" rel=\"noopener\">看</a><button class=\"btn\" type=\"button\" data-usec=\"${i}\" data-url=\"${esc(c.url)}\">用這支當精華</button></li>`).join('')}</ul></details>`:''}"
     "</div>`}).join('')"),
    ("sgPerf=(r.perf||[]).map(x=>({d:x.d||'',u:x.u||'',tm:x.tm||''})).sort((a,b)=>b.d.localeCompare(a.d));",
     "sgPerf=(r.perf||[]).map(x=>({...x,d:x.d||'',u:x.u||'',c:x.c||'',tm:x.tm||''})).sort((a,b)=>b.d.localeCompare(a.d));"),
    ('<b style="font-size:14px">演唱紀錄（${sgPerf.length} 次）</b>',
     '<b style="font-size:14px">演唱紀錄（${sgPerf.length} 次）</b><span class="note" style="margin:0 0 0 8px">VOD 和精華都選填，網站會優先放精華。Twitch VOD 會過期，想永久留的請補精華。每天早上 6 點會自動補 VOD、列出當天的 Twitch 剪輯。</span>'),
    # 同步輸入框：改過的連結拿掉「自動」「過期」標記
    ("const sgSync=()=>{$('sgEdit').querySelectorAll('.sgp').forEach(r=>{const i=+r.dataset.i;sgPerf[i]={...sgPerf[i],d:r.querySelector('[data-f=d]').value,u:r.querySelector('[data-f=u]').value.trim()}})};",
     "const sgSync=()=>{$('sgEdit').querySelectorAll('.sgp').forEach(r=>{const i=+r.dataset.i,o=sgPerf[i]||{},u=r.querySelector('[data-f=u]').value.trim(),c=r.querySelector('[data-f=c]').value.trim();const x={...o,d:r.querySelector('[data-f=d]').value,u,c};"
     "if(u!==(o.u||'')){delete x.ua;delete x.gone}if(c!==(o.c||''))delete x.ca;sgPerf[i]=x})};"),
    ("const ap=e.target.closest('[data-addp]');if(ap){sgSync();sgPerf.unshift({d:ap.dataset.addp==='today'?tpeDay():'',u:''});",
     "const uc=e.target.closest('[data-usec]');if(uc){const r=$('sgEdit').querySelector(`.sgp[data-i=\"${+uc.dataset.usec}\"] [data-f=c]`);if(r){r.value=uc.dataset.url;sgSync();toast('已填進精華，記得按存檔')}return}\n"
     "  const ap=e.target.closest('[data-addp]');if(ap){sgSync();sgPerf.unshift({d:ap.dataset.addp==='today'?tpeDay():'',u:'',c:''});"),
    ("const bad=sgPerf.find(x=>x.u&&!okUrl(x.u));", "const bad=sgPerf.find(x=>(x.u&&!okUrl(x.u))||(x.c&&!okUrl(x.c)));"),
    ("const perf=sgPerf.filter(x=>/^\\d{4}-\\d{2}-\\d{2}$/.test(x.d)).map(x=>({d:x.d,...(x.u?{u:x.u}:{}),...(x.tm?{tm:x.tm}:{})}))",
     "const perf=sgPerf.filter(x=>/^\\d{4}-\\d{2}-\\d{2}$/.test(x.d)).map(({u,c,tm,...o})=>({...o,...(u?{u}:{}),...(c?{c}:{}),...(tm?{tm}:{})}))"),
    # 一次貼上很多首：行尾的網址＝精華
    ('也可以直接貼 VOD 時間軸「01:12:30 歌名」，會自動產生跳到那一秒的連結',
     '也可以直接貼 VOD 時間軸「01:12:30 歌名」，會自動產生跳到那一秒的連結；行尾貼一個網址（例如「小幸運 - 田馥甄 https://youtu.be/…」）就當作那首的精華'),
    ("for(const ln0 of lines){const ts=FW.parseTs(ln0),",
     "for(const ln1 of lines){const cm=ln1.match(/\\s+(https:\\/\\/\\S+)\\s*$/),cu=cm?cm[1]:'',ln0=cm?ln1.slice(0,cm.index):ln1;const ts=FW.parseTs(ln0),"),
    ("const p=d?[{...(lu?{u:lu}:{}),d}]:[];", "const p=d?[{...(lu?{u:lu}:{}),...(cu?{c:cu}:{}),d}]:[];"),
    ("arr.findIndex(y=>y.d===x.d&&(y.u||'')===(x.u||''))===i)", "arr.findIndex(y=>y.d===x.d&&(y.u||'')===(x.u||'')&&(y.c||'')===(x.c||''))===i)"),
    # 待補連結
    ("noVod=r=>(r.perf||[]).filter(x=>x&&!x.u&&(x.d||'')>=vodCut)", "noVod=r=>(r.perf||[]).filter(x=>x&&!x.c&&(!x.u||x.gone)&&(x.d||'')>=vodCut)"),
    ("`<button type=\"button\" data-f=\"__vod\" aria-pressed=\"${sgFilter==='__vod'}\">🎬 待補 VOD（${nVod}）</button>`",
     "`<button type=\"button\" data-f=\"__vod\" aria-pressed=\"${sgFilter==='__vod'}\">🎬 待補連結（${nVod}）</button>`"),
    ("🎬 待補 VOD：${noVod(r)", "🎬 待補精華／VOD：${noVod(r)"),
]
