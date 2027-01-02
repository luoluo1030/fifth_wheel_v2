#!/usr/bin/env python3
"""把 build_all.sh 做好的後台（Claude 版）改成 GitHub 版，輸出到 admin/（2026-12-16 正式切換後，admin/ 就是後台；admin/gh/ 只轉址）。
用法：python3 tools/phaseD/build_admin_gh.py <Claude 版 admin.html> <輸出資料夾>
GitHub 版沒有內建資料庫，所有資料都在私人 repo，這個檔案本身不含任何資料。"""
import sys, os, shutil, re
here = os.path.dirname(os.path.abspath(__file__))
src, out = sys.argv[1], sys.argv[2]
s = open(src, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    c = s.count(a); assert c == n, (a[:60], c); s = s.replace(a, b)
js = open(os.path.join(here, 'fw-gh.js'), encoding='utf-8').read()
css = open(os.path.join(here, 'fw-gh.css'), encoding='utf-8').read()
# 1. 樣式：第一個 </head>（後面還有報表模板裡的 </head>，不能動）
i = s.index('</head>'); s = s[:i] + '<style id="fw-gh">\n' + css + '</style>\n' + s[i:]
# 2. 資料層：接在 fw-core 後面，主程式之前
i = s.index('<script id="fw-core">'); j = s.index('</script>', i) + 9
s = s[:j] + '\n<script id="fw-gh-js">\n' + js + '</script>' + s[j:]
# 3. 圖片網址改成相對路徑（交給 gh-sw.js）
rep("const blob=a=>a?'/_blob/'+encodeURIComponent(a):'';", "const blob=a=>a?(FW.blobBase||'/_blob/')+encodeURIComponent(a):'';")
# 4. AI：沒有內建 Claude 時改用「複製提示詞 → 貼回結果」
rep("else{T('這個畫面不能使用 AI，請在 Claude 裡打開後台');return}", "else if(FW.ghAi){r=await FW.ghAi(prompt);if(!r)return}else{T('這個畫面不能使用 AI，請在 Claude 裡打開後台');return}")
# 5. 文字
rep('<title>伍輪後台 2.0</title>', '<title>伍輪後台</title><meta name="robots" content="noindex"><meta name="theme-color" content="#1b1410"><meta name="apple-mobile-web-app-title" content="伍輪後台"><link rel="icon" type="image/png" href="icon-192.png"><link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png"><link rel="manifest" href="manifest.webmanifest">')
s = s.replace('請確認已登入 Claude，並且這個頁面已分享給你。', '請確認網路正常，再重新整理。')
# 6. 同步說明：GitHub 版存檔後由私人 repo 的 Action 自動匯出，不用等半夜、也不用按「立即更新」
# 黑膠照片：和其他分頁一樣用 FW.up，晚到的照片不會填進另一張
rep("$('vinMsg').textContent='上傳中…';try{", "const G=FW.up($('vinF'),k);$('vinMsg').textContent='上傳中…';try{")
rep("up=await A.upload(FW.fileOf(b,'vinyl'));", "up=await A.upload(FW.fileOf(b,'vinyl'));if(!G.ok())return;")
rep("catch(x){console.warn(x);$('vinMsg').textContent='上傳失敗：'+(x&&x.message||'')}});", "catch(x){console.warn(x);if(G.ok())$('vinMsg').textContent='上傳失敗：'+(x&&x.message||'')}finally{G.end()}});")
rep('無法辨識你的 Claude 身分，後台沒辦法開通。請改用自己的 Claude 帳號登入後再打開。', '無法辨識你的身分，後台沒辦法開通。請登出後，改用有後台權限的 GitHub 帳號重新登入。')
rep("const timer=setTimeout(()=>{if(!db)gate(", "const timer=setTimeout(()=>{if(!db&&!FW.gh?.waiting)gate(")
rep('（每天凌晨 00:00 自動同步）', '（存檔後約 3 分鐘自動更新）')
rep('公開網站還沒同步過，存檔後按「立即更新」或等每天凌晨 00:00 的自動同步。', '公開網站還沒同步過，存檔後約 3 分鐘會自動更新。')
s = s.replace('下次同步就會', '約 3 分鐘後就會')
# 2026-12-17：其餘舊架構文字（凌晨同步、Google Drive 備份）
rep('每天凌晨同步網站時，會把網站上 Media Kit 的最新追蹤數記一筆（追蹤數本身每週一更新）。', '每次存檔、網站自動更新時，會把網站上 Media Kit 的最新追蹤數記一筆（追蹤數本身每週一更新）。')
rep('還沒有資料。每天凌晨同步時，會把公開網站上最新的追蹤數記一筆。', '還沒有資料。網站自動更新時，會把公開網站上最新的追蹤數記一筆。')
rep('已核准。按上方「立即更新公開網站」或等每天凌晨同步，網站就會換成新排版', '已核准。約 3 分鐘後網站就會換成新排版')
rep('已留紙條給珞珞，他打開後台就會看到；沒處理的話每天凌晨也會自動同步', '存檔後約 3 分鐘網站就會自動更新，不用另外按')
rep('到 Google Drive「伍輪網頁備分」下載某一天的備份檔，在這裡打開，就能挑資料還原回去（例如不小心刪掉的歌或評論）。', '只用來還原 2026-12-16 以前的舊版 Google Drive 備份檔（「伍輪網頁備分」資料夾）：在這裡打開，就能挑資料還原回去。之後的版本請用上方的時光機，或私人資料庫 fifth_wheel_data 的 GitHub 歷史紀錄。')
# 10. 規格對齊（2026-12-16）：流量統計欄位、存檔後做圖卡、遊戲中控台（fw-extra.js）
rep('FW.gdb=()=>db;FW._A5=', 'FW._open={rv:openRv,gp:openGp,ED};FW.gdb=()=>db;FW._A5=')
rep('<div class="card lkst" id="lkSt"></div>', '''<div class="card lkst" id="lkSt"></div>
    <form class="card" id="fwCfa" style="margin-bottom:16px"><h3>📈 網站流量統計（Cloudflare Web Analytics）</h3>
      <p class="note">到 Cloudflare 後台 → Web Analytics → Add a site，網域填 luoluo1030.github.io，選「手動安裝 JS」，把它給的整段 &lt;script&gt; 或其中的 token 貼在下面。不用 cookie，也不會記錄個人資料；清空再存檔就關閉。</p>
      <p class="note" id="fwCfaSt"></p>
      <label>統計代碼<input name="t" autocomplete="off" spellcheck="false" placeholder="32 個英文數字，或整段 &lt;script …&gt;"></label>
      <button class="btn p">存檔</button></form>''')
rep('<button role="tab" aria-selected="false" data-p="gp">遊戲進度<small>誰在玩什麼、玩到哪</small></button>', '<button role="tab" aria-selected="false" data-p="game">遊戲中控台<small>一款遊戲的所有資料</small></button>\n      <button role="tab" aria-selected="false" data-p="gp">遊戲進度<small>誰在玩什麼、玩到哪</small></button>')
rep('<section class="panel" id="p-gp" role="tabpanel">', '''<section class="panel" id="p-game" role="tabpanel">
    <div class="bar"><h2>遊戲中控台</h2><span class="note" style="margin:0">選一款遊戲，進度、評論、信件、序號、許願、合作案都在這裡。</span></div>
    <div class="card"><label>找遊戲<input id="fwHubQ" list="fwHubL" placeholder="輸入遊戲名稱或 Steam 代碼，按 Enter" autocomplete="off"></label><datalist id="fwHubL"></datalist></div>
    <div id="fwHub"></div>
  </section>
  <section class="panel" id="p-gp" role="tabpanel">''')
# 11. 提問箱分頁（2026-12-16，tools/phaseE/ask-admin.js；資料在 fw-live Worker）
rep('<button role="tab" aria-selected="false" data-p="wish">', '<button role="tab" aria-selected="false" data-p="ask">提問箱<small>匿名投稿、回覆、上直播</small></button><button role="tab" aria-selected="false" data-p="wish">')
rep('<section class="panel" id="p-wish" role="tabpanel">', '''<section class="panel" id="p-ask" role="tabpanel">
    <div class="bar"><h2>提問箱</h2><span class="note" style="margin:0" id="askCnt"></span></div>
    <form class="card" id="askTok" hidden style="margin-bottom:12px"><label>GitHub 登入沒有權限時才需要：小工具密碼（和場控 HUD 同一組）<input name="t" type="password" autocomplete="off" required></label> <button class="btn p">存在這台裝置</button></form>
    <div class="card fwakb" style="margin-bottom:12px"><label>箱子<select id="askSel"></select></label><label>顯示<select id="askFl"></select></label>
      <button class="btn" type="button" id="askRe">↻ 重新整理</button><button class="btn p" type="button" id="askLive">📺 開直播視窗</button><button class="btn" type="button" id="askOff">撤下直播畫面</button><button class="btn" type="button" id="askObs">複製 OBS 網址</button></div>
    <div id="askList"></div>
    <details class="card" style="margin-top:16px"><summary><b>⚙️ 箱子設定（常態箱、活動箱）</b></summary><div id="askCfg"></div></details>
  </section>
  <section class="panel" id="p-wish" role="tabpanel">''')
ask = open(os.path.join(here, '..', 'phaseE', 'ask-admin.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-askadm">\n' + ask + '</script>\n' + s[i:]
extra = open(os.path.join(here, 'fw-extra.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-extra">\n' + extra + '</script>\n' + s[i:]
# 14. 歌回：保留演唱時間 tm（HUD 按「已唱」會記），加「🎬 待補 VOD」篩選
rep("sgPerf=(r.perf||[]).map(x=>({d:x.d||'',u:x.u||''}))", "sgPerf=(r.perf||[]).map(x=>({d:x.d||'',u:x.u||'',tm:x.tm||''}))")
rep("sgPerf[i]={d:r.querySelector('[data-f=d]').value,u:r.querySelector('[data-f=u]').value.trim()}", "sgPerf[i]={...sgPerf[i],d:r.querySelector('[data-f=d]').value,u:r.querySelector('[data-f=u]').value.trim()}")
rep(".map(x=>x.u?{d:x.d,u:x.u}:{d:x.d}).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,300);", ".map(x=>({d:x.d,...(x.u?{u:x.u}:{}),...(x.tm?{tm:x.tm}:{})})).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,300);")
rep('placeholder="直播或 VOD 連結（選填，https://）"', 'placeholder="${x.tm?esc(x.tm)+\' 唱・\':\'\'}直播或 VOD 連結（選填，https://）"')
rep("const list=sgFilter?all.filter(r=>(r.l||'其他')===sgFilter):all;const box=$('sgList');",
    "const vodCut=new Date(Date.now()-60*864e5).toISOString().slice(0,10),noVod=r=>(r.perf||[]).filter(x=>x&&!x.u&&(x.d||'')>=vodCut),nVod=all.filter(r=>noVod(r).length).length;\n"
    "  if(nVod||sgFilter==='__vod')$('sgf').insertAdjacentHTML('beforeend',`<button type=\"button\" data-f=\"__vod\" aria-pressed=\"${sgFilter==='__vod'}\">🎬 待補 VOD（${nVod}）</button>`);\n"
    "  const list=sgFilter==='__vod'?all.filter(r=>noVod(r).length):sgFilter?all.filter(r=>(r.l||'其他')===sgFilter):all;const box=$('sgList');")
rep("<span class=\"note\">唱過 ${(r.perf||[]).length} 次${sgLast(r)?'・最近 '+esc(sgLast(r)):''}",
    "${noVod(r).length?`<span class=\"note\" style=\"margin:0\">🎬 待補 VOD：${noVod(r).slice(0,4).map(x=>esc(x.d.slice(5).replace('-','/'))+(x.tm?' '+esc(x.tm):'')).join('、')}</span>`:''}<span class=\"note\">唱過 ${(r.perf||[]).length} 次${sgLast(r)?'・最近 '+esc(sgLast(r)):''}")
# 15. 週表：範本＋撞期提醒（fw-sch.js），主程式把 slotHTML／markDirty／成員名單交出來
rep("$('wk').addEventListener('input',e=>{const f=e.target.closest('form');if(f)markDirty(f)});",
    "FW.sch={slotHTML,markDirty,mem:()=>MEM};\n$('wk').addEventListener('input',e=>{const f=e.target.closest('form');if(f)markDirty(f)});")
# 12. 網站表單投稿（Apps Script 寫進資料 repo，src=網站表單、pub=false、私人欄位 fm）：許願池／點歌池加「🆕 網站投稿待審」篩選，卡片顯示投稿內容，編輯時保留 fm
rep("{k:'src',label:'來源',type:'select',opts:['觀眾推薦','Discord','表單','聯動提案','成員自己想玩']}", "{k:'src',label:'來源',type:'select',opts:['觀眾推薦','Discord','表單','網站表單','聯動提案','成員自己想玩']}")
rep("{k:'src',label:'來源',type:'select',opts:['觀眾點歌','Discord','表單','成員自己想唱']}", "{k:'src',label:'來源',type:'select',opts:['觀眾點歌','Discord','表單','網站表單','成員自己想唱']}")
# 完成的投稿選對應的鑑定或場次（fw-poolink.js，2026-12-31）
rep("{k:'note',label:'公開說明（選填，會顯示在網站）'", "{k:'lk',label:k==='wish'?'對應哪一份鑑定（觀眾查進度時可以直接點過去）':'對應哪一場歌回（觀眾查進度時可以直接點過去）',type:'select',opts:[''],full:1},{k:'note',label:'公開說明（選填，會顯示在網站）'")
rep("function renderPool(k){", open(os.path.join(here, 'fw-poolink.js'), encoding='utf-8').read() + "function renderPool(k){")
rep("mkEditor({coll:k,name:P.name,edit:k+'Edit',list:k+'List',", "mkEditor({coll:k,name:P.name,edit:k+'Edit',list:k+'List',keep:o=>(o&&o.fm?{fm:o.fm}:{}),")
rep("$(k+'F').innerHTML=`<button type=\"button\" data-wf=\"\" aria-pressed=\"${!F}\">全部（${L.length}）</button>`+",
    "const isNew=r=>r.src==='網站表單'&&r.pub===false&&r.st!=='不考慮',nNew=L.filter(isNew).length;\n  $(k+'F').innerHTML=`<button type=\"button\" data-wf=\"\" aria-pressed=\"${!F}\">全部（${L.length}）</button>`+(nNew||F==='__new'?`<button type=\"button\" data-wf=\"__new\" aria-pressed=\"${F==='__new'}\">🆕 網站投稿待審（${nNew}）</button>`:'')+")
rep("const l=L.filter(r=>!F||(r.st||P.st[0])===F)", "const l=L.filter(r=>!F||(F==='__new'?isNew(r):(r.st||P.st[0])===F))")
rep("${r.note?`<span class=\"note\">${esc(r.note)}</span>`:''}<div style=\"display:flex;gap:8px;flex-wrap:wrap\"><button class=\"btn\" type=\"button\" data-vote=",
    "${r.note?`<span class=\"note\">${esc(r.note)}</span>`:''}${r.fm?`<span class=\"note\" style=\"margin:0;display:block\">💌 ${r.fm.nick?esc(r.fm.nick)+'：':''}${esc(r.fm.why||'（沒有留言）')}${r.fm.u&&/^https?:\\/\\//.test(r.fm.u)?` ・<a href=\"${esc(r.fm.u)}\" target=\"_blank\" rel=\"noopener\">連結</a>`:''}</span>`:''}<div style=\"display:flex;gap:8px;flex-wrap:wrap\"><button class=\"btn\" type=\"button\" data-vote=")
rep('「伍輪 許願池與點歌紀錄」</a>。看到好的推薦再整理進上面的遊戲許願池或點歌池。', '「伍輪 許願池與點歌紀錄」</a>，也會在幾秒內自動加進上面的池子（不公開、標「網站表單」），按「🆕 網站投稿待審」就能一次看完，覺得可以再打開「公開到網站」。')
# 11. 手機版選單收進 ☰（跟前台一樣，fw-mnav.js）
mnav = open(os.path.join(here, 'fw-mnav.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-mnav">\n' + mnav + '</script>\n' + s[i:]
# 13. 存檔後顯示發布結果（fw-pub.js，讀匯出 Action 寫回的 cfg/ghlog）
pub = open(os.path.join(here, 'fw-pub.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-pub">\n' + pub + '</script>\n' + s[i:]
# 17. 追蹤數紀錄：剛好整千（≥1 萬）的數字多半是平台顯示的約數（例如 X 的「3.3萬」），標成「約」，不拿來算比上週
rep("const mkFmt=n=>typeof n==='number'?n.toLocaleString('zh-TW'):'—';",
    "const mkAp=v=>typeof v==='number'&&v>=10000&&v%1000===0;const mkFmt=n=>typeof n==='number'?(mkAp(n)?'約 ':'')+n.toLocaleString('zh-TW'):'—';")
rep("const dlt=prev===null?null:cur-prev;", "const apx=prev!==null&&(mkAp(cur)||mkAp(prev));const dlt=prev===null||apx?null:cur-prev;")
rep("const ch=dlt===null?'':", "const ch=apx?'<span class=\"mkd\" title=\"有一週是平台顯示的約數，相減不準\">約數，不計成長</span>':dlt===null?'':")
# 18. 第三份健檢（2026-12-17）
# 18a. 總覽「追蹤數合計」跳過約數（跟追蹤數頁一樣，整千的數字不拿來算成長）
rep("let up=0;MK_P.forEach(([m,k])=>{const x=(a[m]||{})[k],y=(b[m]||{})[k];if(typeof x==='number'&&typeof y==='number')up+=x-y});mk=`<li>📈 追蹤數合計 ${up>=0?'+':''}${mkFmt(up)}（${esc(b.date)} → ${esc(a.date)}）</li>`}",
    "let up=0,ap=0;MK_P.forEach(([m,k])=>{const x=(a[m]||{})[k],y=(b[m]||{})[k];if(typeof x==='number'&&typeof y==='number'){if(mkAp(x)||mkAp(y))ap++;else up+=x-y}});mk=`<li>📈 追蹤數合計 ${up>=0?'+':''}${up.toLocaleString('zh-TW')}（${esc(b.date)} → ${esc(a.date)}）${ap?`<small class=\"note\">（${ap} 個平台是約數，沒算進去）</small>`:''}</li>`}")
# 18b. Twitch 比去年：有未滿的本月時，▲▼ 只比完整月份（本月和去年同月都不算），數字本身照樣含本月
rep("function twSum(k,from,to){",
    "function twCmp(k,from,to){const cur=twSum(k,from,to);const pm=cur.ms.filter(m=>m.partial).map(m=>m.ym).sort()[0];const end=pm?twAddM(pm,-1):to;return{cp:pm?twSum(k,from,end):cur,pv:twSum(k,twAddM(from,-12),twAddM(end,-12)),cut:!!pm}}\nfunction twSum(k,from,to){")
i = s.index('function twVOv(){'); j = s.index('\nfunction', i + 10); f = s[i:j]
f2 = f.replace("pv:twSum(k,prev.from,prev.to)}));", "...twCmp(k,P.from,P.to)}));", 1)
f2 = f2.replace("twDelta(x.", "twDelta(x.cp.").replace("twDelta(x[f],x.pv[f])", "twDelta(x.cp[f],x.pv[f])")
f2 = f2.replace("'▲▼ 和去年同一段時間比較。'", "`▲▼ 和去年同一段時間比較${S.some(x=>x.cut)?'（只比完整月份，未滿的本月不算）':''}。`", 1)
assert f2.count('twDelta(x.cp.') == 5 and f2.count('twCmp') == 1 and '只比完整月份' in f2, f2[:300]
s = s[:i] + f2 + s[j:]
rep("const cur=twSum(k,`${ty}-01`,now),pv=twSum(k,`${ty-1}-01`,twAddM(now,-12));",
    "const{cp:cur,pv,cut}=twCmp(k,`${ty}-01`,now);")
rep("</b> 今年到目前 vs 去年同期：", "</b> 今年到目前${cut?'（只算完整月份）':''} vs 去年同期：")
# 18c. 週表「整週一次存檔」：主程式的單日存檔改成函式交給 fw-sch.js（quiet：不重畫、不問同時間）
rep("$('wk').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;const b=f.querySelector('[data-save]');",
    "async function schSave(f,q){const b=f.querySelector('[data-save]');")
rep("const dup=slots.find((x,i)=>i&&x.t===slots[i-1].t);if(dup&&!confirmDup(f)){return}",
    "const dup=slots.find((x,i)=>i&&x.t===slots[i-1].t);if(dup&&!q&&!confirmDup(f)){return false}")
rep("if(ok){dirty.delete(f.dataset.id);renderSch()}else b.disabled=false});",
    "if(ok){dirty.delete(f.dataset.id);if(!q)renderSch()}else b.disabled=false;return ok}\n$('wk').addEventListener('submit',e=>{e.preventDefault();schSave(e.target)});")
rep("FW.sch={slotHTML,markDirty,mem:()=>MEM};", "FW.sch={slotHTML,markDirty,mem:()=>MEM,save:schSave,dirty:()=>dirty,render:()=>renderSch()};")
# 19. 單場狀態（照常／取消／時間未定，存在每個時段的 st；資料 repo 匯出到前台 SCH）
rep("<label>開台時間<input data-f=\"t\" type=\"time\" value=\"${esc(sl.t||'20:00')}\" required></label>",
    "<label>開台時間<input data-f=\"t\" type=\"time\" value=\"${esc(sl.t||'20:00')}\" required></label>\n    <label>狀態<select data-f=\"st\"><option value=\"\">照常</option><option value=\"cancel\"${sl.st==='cancel'?' selected':''}>取消</option><option value=\"tbd\"${sl.st==='tbd'?' selected':''}>時間未定</option></select></label>\n    <label title=\"加到日曆時用來算下播時間，不確定就不用選\">預計時長<select data-f=\"dur\"><option value=\"\">不確定</option>${[60,90,120,150,180,240,300,360,480].map(m=>`<option value=\"${m}\"${+sl.dur===m?' selected':''}>${m/60} 小時</option>`).join('')}</select></label>")
rep("  return `<div class=\"slot\">", "  return `<div class=\"slot${sl.st==='cancel'?' cx':''}\">")
rep("guests:r.querySelector('[data-f=guests]').value.trim()})).sort((a,b)=>tm(a.t)-tm(b.t));\n  const dup",
    "guests:r.querySelector('[data-f=guests]').value.trim(),st:r.querySelector('[data-f=st]')?.value||'',dur:+r.querySelector('[data-f=dur]')?.value||0})).sort((a,b)=>tm(a.t)-tm(b.t));\n  const dup")
# 20. 每月投票分頁（2026-12-17，tools/phaseE/vote-admin.js；資料在 fw-live Worker，權限和提問箱共用）
rep('<button role="tab" aria-selected="false" data-p="wish">', '<button role="tab" aria-selected="false" data-p="vote">每月投票<small>從許願池挑遊戲讓觀眾投</small></button><button role="tab" aria-selected="false" data-p="wish">')
rep('<section class="panel" id="p-wish" role="tabpanel">', '''<section class="panel" id="p-vote" role="tabpanel">
    <div class="bar"><h2>每月投票</h2><span class="note" style="margin:0">觀眾在網站「粉絲互動 → 每月投票」投票，一人一票、可以改票。</span></div>
    <div id="voteBox"></div>
  </section>
  <section class="panel" id="p-wish" role="tabpanel">''')
vt = open(os.path.join(here, '..', 'phaseE', 'vote-admin.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-voteadm">\n' + vt + '</script>\n' + s[i:]
# 21. 📅 未來 30 天週表（2026-12-17，fw-sch30a.js）：週表可以切「本週／下週／第 3～5 週」，之後的週存 schd/<日期>
#     本週有預排的日子以預排為準（overlay），本週存檔時預排一起更新（mirror）；做圖選「下週」時也用預排
rep("db.collection('sched').onSnapshot(s=>{SCH={};s.docs.forEach(d=>SCH[d.id]=d.data());renderSch();",
    "db.collection('sched').onSnapshot(s=>{SCH={};s.docs.forEach(d=>SCH[d.id]=d.data());FW.schw?.overlay(SCH);renderSch();")
rep("async function renderSch(){\n  const box=$('wk');\n  const ps=await names(Object.values(SCH).map(s=>s.by));\n  patch(box,ORDER.map(d=>{const id='d'+d;const s=SCH[id]||{};",
    "async function renderSch(){\n  const box=$('wk');const WK=FW.schw?.wk()||null;\n  const ps=await names([...Object.values(SCH),...(WK||[]).map(x=>x.doc||{})].map(s=>s.by));\n  patch(box,ORDER.map((d,i)=>{const id=WK?WK[i].date:'d'+d;const s=(WK?WK[i].doc:SCH[id])||{};")
rep('return `<form class="card day${slots.length?\'\':\' rest\'}" data-id="${id}" data-d="${d}">\n      <div class="dayhead"><div class="dn">週${DN[d]}<small>',
    'return `<form class="card day${slots.length?\'\':\' rest\'}" data-id="${id}" data-d="${d}"${WK?` data-date="${id}"`:\'\'}>\n      <div class="dayhead"><div class="dn">週${DN[d]}${WK?`<span class="fw-wkd"> ${esc(WK[i].md)}</span>`:\'\'}<small>')
rep("const ok=await save(db.doc('sched/'+f.dataset.id),{d:+f.dataset.d,slots,rest:f.querySelector('[data-f=rest]').value.trim()},`週${DN[f.dataset.d]} 已存檔`);",
    "const dt=f.dataset.date,data={d:+f.dataset.d,slots,rest:f.querySelector('[data-f=rest]').value.trim()};\n  const ok=await save(db.doc(dt?'schd/'+dt:'sched/'+f.dataset.id),dt?{date:dt,...data}:data,dt?`${+dt.slice(5,7)}/${+dt.slice(8)}（週${DN[f.dataset.d]}）預排已存檔`:`週${DN[f.dataset.d]} 已存檔`);\n  if(ok&&!dt)await FW.schw?.mirror(+f.dataset.d,data);")
rep("FW.sch={slotHTML,markDirty,mem:()=>MEM,save:schSave,dirty:()=>dirty,render:()=>renderSch()};",
    "FW.sch={slotHTML,markDirty,mem:()=>MEM,save:schSave,dirty:()=>dirty,render:()=>renderSch(),sch:()=>SCH};")
rep("const days=ORDER.map((d,i)=>{const s=SCH['d'+d]||{};const sl=toSlots(s);",
    "const days=ORDER.map((d,i)=>{const s=(scWk&&FW.schw?.at(1,i))||SCH['d'+d]||{};const sl=toSlots(s);")
s30 = open(os.path.join(here, 'fw-sch30a.js'), encoding='utf-8').read()
# 22. ✉️ 信件提醒＋🎁 序號到期／重複＋📊 CSV 重複匯入提示（2026-12-17，fw-mailkey.js 提供 FW.mk2）
rep("async function renderMail(){\n", "async function renderMail(){FW.mk2?.index(MAILS);\n")
rep("const link=/^https:\\/\\//.test(it.link||'')?`<a href=\"${esc(it.link)}\" target=\"_blank\" rel=\"noopener\">在信箱打開</a>`:'';",
    "const link=FW.mk2?FW.mk2.link(it):/^https:\\/\\//.test(it.link||'')?`<a href=\"${esc(it.link)}\" target=\"_blank\" rel=\"noopener\">在信箱打開</a>`:'';")
rep("return `<article class=\"card mi${st.status==='已完成'||st.status==='略過'?' done':''}\" data-k=\"${esc(k)}\">\n      <div><div>${it.urgent?'<span class=\"tag u\">急</span>':''}",
    "return `<article class=\"card mi${st.status==='已完成'||st.status==='略過'?' done':''}${FW.mk2?.cls(m,it,st)||''}\" data-k=\"${esc(k)}\">\n      <div><div>${it.urgent?'<span class=\"tag u\">急</span>':''}${FW.mk2?.tags(m,it,st)||''}")
rep("<label>備註<input data-f=\"note\" value=\"${esc(st.note)}\" maxlength=\"120\" placeholder=\"按 Enter 存檔\"></label>",
    "<label>備註<input data-f=\"note\" value=\"${esc(st.note)}\" maxlength=\"120\" placeholder=\"按 Enter 存檔\"></label>\n        <label>NDA 解禁日<input data-f=\"nda\" type=\"date\" value=\"${esc(st.nda)}\"></label>")
rep("const v={status:cur.status||'待處理',owner:cur.owner||'',note:cur.note||''};", "const v={status:cur.status||'待處理',owner:cur.owner||'',note:cur.note||'',nda:cur.nda||''};")
rep("check:v=>!v.game?'請填遊戲':!okHttps(v.link)?'連結要是 https:// 開頭':''});\nconst DST=",
    "check:v=>!v.game?'請填遊戲':!okHttps(v.link)?'連結要是 https:// 開頭':(FW.mk2?.dupKey(v,keysEd.cur)||'')});\nconst DST=")
rep("$('keyf').innerHTML=`<button type=\"button\" data-kf=\"\" aria-pressed=\"${!keyFilter}\">全部（${L.length}）</button>`+",
    "$('keyf').innerHTML=`<button type=\"button\" data-kf=\"\" aria-pressed=\"${!keyFilter}\">全部（${L.length}）</button>`+(FW.mk2&&L.some(FW.mk2.soon)?`<button type=\"button\" data-kf=\"__soon\" aria-pressed=\"${keyFilter==='__soon'}\">⏳ 快到期／過期（${L.filter(FW.mk2.soon).length}）</button>`:'')+")
rep("const l=L.filter(r=>!keyFilter||(r.st||'已取得')===keyFilter)", "const l=L.filter(r=>!keyFilter||(keyFilter==='__soon'?FW.mk2?.soon(r):(r.st||'已取得')===keyFilter))")
rep("return `<div class=\"card\"><div class=\"rvh\"><b>${esc(r.game)}</b><span class=\"badge\">${esc(r.st||'已取得')}</span></div>\n        <span>${esc(r.plat||'')}",
    "return `<div class=\"card${FW.mk2?.kcls(r,L)||''}\"><div class=\"rvh\"><b>${esc(r.game)}</b><span>${FW.mk2?.kbadge(r,L)||''}<span class=\"badge\">${esc(r.st||'已取得')}</span></span></div>\n        <span>${esc(r.plat||'')}")
rep("${over?` <span class=\"note\" style=\"margin:0\">— ${over} 天匯入過，會用新檔覆蓋</span>`:''}</li>`}).join('')}\n",
    "${over?` <span class=\"note\" style=\"margin:0\">— ${over} 天匯入過</span>`:''}</li>`}).join('');FW.mk2?.twPrev(by,TW.csv[who]||{})}\n")
rep("await ref.set({days:{...old,...dd},src:'csv'", "await ref.set({days:$('twSkip')?.checked?{...dd,...old}:{...old,...dd},src:'csv'", 2)
rep("${over?` <span class=\"note\" style=\"margin:0\">— 有 ${over} 天已經匯入過，會用新檔案覆蓋</span>`:''}</li>`}).join('')}\n",
    "${over?` <span class=\"note\" style=\"margin:0\">— 有 ${over} 天已經匯入過</span>`:''}</li>`}).join('');FW.mk2?.twPrev(by,TW.csv[who]||{})}\n")
mk2 = open(os.path.join(here, 'fw-mailkey.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-mailkey">\n' + mk2 + '</script>\n' + s[i:]
# 23. 🔍 全域搜尋（Ctrl+K）＋ 📱 前台排版手機預覽（2026-12-17，fw-search.js）：主程式交出 openSg 和排版預覽網址
rep("FW._open={rv:openRv,gp:openGp,ED};", "FW._open={rv:openRv,gp:openGp,ED,sg:openSg};FW.lkUrl=()=>LK?'https://luoluo1030.github.io/fifth_wheel_v2/?tp='+lkB64(lkMin(LK)):'';")
fs = open(os.path.join(here, 'fw-search.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-search">\n' + fs + '</script>\n' + s[i:]
# 38. 下播小幫手的直接新增連結 admin/?new=hl|song|rv（2026-12-23，fw-new.js；連結由 tools/phase6/stream_end.py 產生）
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-newjs">\n' + open(os.path.join(here, 'fw-new.js'), encoding='utf-8').read() + '</script>\n' + s[i:]
# 16. 總覽最上面的「🩺 前台錯誤（最近 7 天）」（fw-errpanel.js，讀 fw-live Worker /api/err）
ep = open(os.path.join(here, 'fw-errpanel.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-errpanel">\n' + ep + '</script>\n' + s[i:]
sch = open(os.path.join(here, 'fw-sch.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-sch">\n' + sch + '</script>\n' + s[i:]
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-sch30a">\n' + s30 + '</script>\n' + s[i:]
# 8. 場控 HUD 改成獨立頁 admin/hud/（PRD 3.3）：後台分頁只留一個「打開」按鈕
i = s.index('<section class="panel fw-hud" id="p-hud" role="tabpanel">'); j = s.index('</section>', i) + len('</section>')
s = s[:i] + '''<section class="panel" id="p-hud" role="tabpanel">
    <div class="bar"><h2>場控 HUD</h2></div>
    <div class="card"><p>開台時把場控 HUD 開在手機或第二螢幕：工商必念、抽獎序號池、點歌排隊、休假模式都在同一頁，深色大按鈕，單手就能按。</p>
      <p>登入和後台共用；序號和工商內容只在登入後從私人 repo 讀取，不會同步到網站或 OBS。</p>
      <p style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn p" href="./hud/" target="_blank" rel="noopener">🎛 打開場控 HUD</a><a class="btn" href="https://luoluo1030.github.io/fifth_wheel/obs/control/" target="_blank" rel="noopener">網站上的場控遙控器</a></p></div>
  </section>''' + s[j:]
# 22. 卡牌收藏（2026-12-19，fw-cards-admin.js；cards 集合 → 網站 #cards）
rep('<button role="tab" aria-selected="false" data-p="vin">黑膠收藏<small>博物館的黑膠收藏室</small></button>',
    '<button role="tab" aria-selected="false" data-p="vin">黑膠收藏<small>博物館的黑膠收藏室</small></button><button role="tab" aria-selected="false" data-p="card">卡牌收藏<small>博物館的卡牌收藏櫃</small></button>')
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-card" role="tabpanel">
    <div class="bar"><h2>卡牌收藏</h2><span class="note" style="margin:0">網站「博物館 → 卡牌收藏櫃」。存檔後約 3 分鐘自動更新網站；🔒 價格、店家不會上網站。</span></div>
    <div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn p" type="button" id="cdNew">＋ 新增卡牌</button><button class="btn" type="button" data-cdtool="imp">⬆ 批量匯入</button><button class="btn" type="button" data-cdtool="exp">⬇ 匯出</button><button class="btn" type="button" data-cdtool="img">🖼 批量上傳照片</button><button class="btn" type="button" data-cdtool="dup">🔍 檢查重複</button><button class="btn" type="button" data-cdtool="mgr" data-cdowner hidden>🔐 卡牌管理權限</button><button class="btn" type="button" data-cbw aria-pressed="false">📒 卡冊整理</button></div>
    <div id="cbBox"></div><div id="cdTool"></div><div id="cdEdit"></div>
    <div class="cdfind"><input type="search" id="cdQ" placeholder="搜尋卡名、卡號、系列、稀有度…" aria-label="搜尋卡牌" autocomplete="off"><select id="cdKd" aria-label="類型"><option value="">全部類型</option><option value="raw">一般</option><option value="slab">鑑定卡</option><option value="promo">特典卡</option><option value="pack">未開封卡包</option><option value="frame">卡框展示組</option></select><select id="cdMs" aria-label="狀態"><option value="">全部狀態</option><option value="f">沒有正面照</option><option value="b">沒有背面照</option><option value="info">沒寫卡片資訊</option><option value="off">不公開</option></select><span class="note" id="cdCnt" role="status" style="margin:0"></span></div>
    <div class="pphg" id="cdList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-cards-admin.js'), encoding='utf-8').read() + open(os.path.join(here, 'fw-cards-bulk.js'), encoding='utf-8').read() + open(os.path.join(here, 'fw-binders-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startPets();startVinyl();', 'startPets();startVinyl();startCards();startBinders();')
# 23. 穿搭大衣櫃（2026-12-19，fw-closet-admin.js；outfits 集合 → 網站 #closet）
rep('<button role="tab" aria-selected="false" data-p="card">卡牌收藏<small>博物館的卡牌收藏櫃</small></button>',
    '<button role="tab" aria-selected="false" data-p="card">卡牌收藏<small>博物館的卡牌收藏櫃</small></button><button role="tab" aria-selected="false" data-p="outfit">穿搭大衣櫃<small>ChatGPT 每日穿搭</small></button>')
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-outfit" role="tabpanel">
    <div class="bar"><h2>穿搭大衣櫃</h2><span class="note" style="margin:0">網站「博物館 → 穿搭大衣櫃」。一天一套，存檔後約 3 分鐘自動更新網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="ofNew">＋ 新增今天的穿搭</button></div>
    <div id="ofEdit"></div><div class="pphg" id="ofList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-ofpdf.js'), encoding='utf-8').read() + '\n' + open(os.path.join(here, 'fw-closet-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startCards();', 'startCards();startOutfits();')
# 24. 實況裝備庫（2026-12-19，fw-gear-admin.js；gear 集合 → 網站 #gear）
rep('<button role="tab" aria-selected="false" data-p="outfit">穿搭大衣櫃<small>ChatGPT 每日穿搭</small></button>',
    '<button role="tab" aria-selected="false" data-p="outfit">穿搭大衣櫃<small>ChatGPT 每日穿搭</small></button><button role="tab" aria-selected="false" data-p="gear">實況裝備<small>器材與電腦配備</small></button>')
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-gear" role="tabpanel">
    <div class="bar"><h2>實況裝備庫</h2><span class="note" style="margin:0">網站「博物館 → 實況裝備庫」。存檔後約 3 分鐘自動更新網站；🔒 價格、店家不會上網站。</span></div>
    <div style="margin-bottom:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn p" type="button" id="grNew">＋ 新增裝備</button><button class="btn" type="button" id="grNewPc">＋ 新增主機</button></div>
    <div id="grEdit"></div><div id="grList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-gear-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startOutfits();', 'startOutfits();startGear();')
# 25. 萬象藏書閣（2026-12-19，fw-books-admin.js；books 集合 → 網站 #books、博物館遊戲藏書閣）
rep('<button role="tab" aria-selected="false" data-p="gear">實況裝備<small>器材與電腦配備</small></button>',
    '<button role="tab" aria-selected="false" data-p="gear">實況裝備<small>器材與電腦配備</small></button><button role="tab" aria-selected="false" data-p="book">藏書閣<small>近期閱讀的書</small></button>')
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-book" role="tabpanel">
    <div class="bar"><h2>萬象藏書閣</h2><span class="note" style="margin:0">網站「博物館 → 萬象藏書閣」和博物館遊戲 2F 藏書閣。存檔後約 3 分鐘自動更新網站；🔒 私人筆記不會上網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="bkNew">＋ 新增書</button></div>
    <div id="bkEdit"></div><div id="bkList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-books-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startGear();', 'startGear();startBooks();')
# 25. 光影放映室（2026-12-19，fw-films-admin.js；films 集合 → 網站 #films、博物館遊戲 1F 影音館）
GEARBTN = '<button role="tab" aria-selected="false" data-p="gear">實況裝備<small>器材與電腦配備</small></button>'
rep(GEARBTN, GEARBTN + '<button role="tab" aria-selected="false" data-p="film">光影放映室<small>動畫、電影、影集、綜藝</small></button>')
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-film" role="tabpanel">
    <div class="bar"><h2>光影放映室</h2><span class="note" style="margin:0">網站「博物館 → 光影放映室」，博物館遊戲 1F 影音館的電視也會播最近看的片。存檔後約 3 分鐘自動更新網站；🔒 私人筆記不會上網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="fmNew">＋ 新增影片</button></div>
    <div id="fmEdit"></div><div id="fmList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-films-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startGear();', 'startGear();startFilms();')
# 26. 異想創意館（2026-12-19，fw-fanart-admin.js；fanart 集合 → 網站 #fanart）。上傳時縮圖＋燒進浮水印
BKBTN = '<button role="tab" aria-selected="false" data-p="book">藏書閣<small>近期閱讀的書</small></button>'
rep(BKBTN, BKBTN + '<button role="tab" aria-selected="false" data-p="art">創意館<small>二創、委託、贈圖</small></button>')
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-art" role="tabpanel">
    <div class="bar"><h2>異想創意館</h2><span class="note" style="margin:0">網站「博物館 → 異想創意館」。上傳時圖會縮小並燒進淺浮水印；要勾「已取得作者同意展出」才會上網站。存檔後約 3 分鐘自動更新；🔒 私人筆記不會上網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="faNew">＋ 新增作品</button></div>
    <div id="faEdit"></div><div id="faList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-fanart-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startBooks();', 'startBooks();startFanart();')
# 27. 伍輪編年表（2026-12-19，fw-timeline-admin.js；timeline 集合 → 網站 #timeline 年表）
ARTBTN = '<button role="tab" aria-selected="false" data-p="art">創意館<small>二創、委託、贈圖</small></button>'
rep(ARTBTN, ARTBTN + '<button role="tab" aria-selected="false" data-p="tl">伍輪編年表<small>網站與頻道年表</small></button>')
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-tl" role="tabpanel">
    <div class="bar"><h2>伍輪編年表</h2><span class="note" style="margin:0">網站「博物館 → 伍輪編年表」的年表。每個里程碑是一個標本瓶，依年份埋進地層。存檔後約 3 分鐘自動更新網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="tlNew">＋ 新增里程碑</button></div>
    <div id="tlEdit"></div><div id="tlList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-timeline-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startFanart();', 'startFanart();startTimeline();')
# 28. 特別感謝（2026-12-19，fw-thanks-admin.js；thanks 集合 → 網站 #thanks 片尾名單；Twitch 訂閱者狀態與不公開名單在 fw-live Worker）
TLBTN = '<button role="tab" aria-selected="false" data-p="tl">伍輪編年表<small>網站與頻道年表</small></button>'
rep(TLBTN, TLBTN + '<button role="tab" aria-selected="false" data-p="ty">特別感謝<small>片尾名單與訂閱者</small></button>')
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-ty" role="tabpanel">
    <div class="bar"><h2>特別感謝</h2><span class="note" style="margin:0">網站「粉絲互動 → 特別感謝」的片尾名單：上面是 Twitch 訂閱者（自動更新），下面是手動新增的感謝名單。</span></div>
    <h3 style="margin:6px 0 8px">📺 Twitch 訂閱者</h3><div id="tySub" style="margin-bottom:18px"><p class="note">讀取中…</p></div>
    <h3 style="margin:6px 0 8px">✍️ 手動感謝名單</h3>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="tyNew">＋ 新增感謝</button></div>
    <div id="tyEdit"></div><div id="tyList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-thanks-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startTimeline();', 'startTimeline();startThanks();')
# 2026-12-19：歌回每場加精華連結＋Twitch 自動帶入的剪輯候選（fw_sglink_admin.py）
sys.path.insert(0, here); from fw_sglink_admin import ADMIN as _SGL
for a, b in _SGL: rep(a, b)
# 29. 塗鴉審核（2026-12-19，tools/phaseE/doodle-admin.js；博物館遊戲 2F 像素塗鴉板的投稿，資料在 fw-live Worker，權限和提問箱共用）
VTBTN = '<button role="tab" aria-selected="false" data-p="vote">每月投票<small>從許願池挑遊戲讓觀眾投</small></button>'
rep(VTBTN, VTBTN + '<button role="tab" aria-selected="false" data-p="dd">塗鴉審核<small>博物館像素塗鴉板投稿</small></button>')
rep('<section class="panel" id="p-wish" role="tabpanel">', '''<section class="panel" id="p-dd" role="tabpanel">
    <div class="bar"><h2>塗鴉審核</h2><span class="note" style="margin:0" id="ddCnt">觀眾在博物館遊戲 2F 創作工坊的畫架投稿，核准後才會掛上「觀眾創作牆」。</span></div>
    <div id="ddBox"></div>
  </section>
  <section class="panel" id="p-wish" role="tabpanel">''')
dd = open(os.path.join(here, '..', 'phaseE', 'doodle-admin.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-ddadm">\n' + dd + '</script>\n' + s[i:]
# 30. 微奢收藏櫃（2026-12-19，fw-toys-admin.js；toys 集合 → 網站 #toys 精品櫥窗＋展示台；3D 模型 .glb 上傳上限在 fw-gh.js）
TYBTN = '<button role="tab" aria-selected="false" data-p="ty">特別感謝<small>片尾名單與訂閱者</small></button>'
rep(TYBTN, '<button role="tab" aria-selected="false" data-p="ts">微奢收藏櫃<small>盒玩、模型、扭蛋</small></button>' + TYBTN)
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-ts" role="tabpanel">
    <div class="bar"><h2>微奢收藏櫃</h2><span class="note" style="margin:0">網站「博物館 → 微奢收藏櫃」。同系列的展品會放在同一層櫃子；可以加多角度照片（正面、右側、背面、左側）或 3D 模型，網站上就能轉著看。存檔後約 3 分鐘自動更新；🔒 價格、店家不會上網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="tsNew">＋ 新增展品</button></div>
    <div id="tsEdit"></div><div id="tsList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-toys-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startThanks();', 'startThanks();startToys();')
# 40. 館長想入手（2026-12-23，fw-want-admin.js；want 集合 → 網站 #want 和博物館珍品館的許願櫃）
rep(TYBTN, '<button role="tab" aria-selected="false" data-p="wt">館長想入手<small>博物館許願櫃的清單</small></button>' + TYBTN)
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-wt" role="tabpanel">
    <div class="bar"><h2>館長想入手</h2><span class="note" style="margin:0">博物館珍品館的「許願櫃」和網站「博物館 → 館長想入手」共用這份清單。存檔後約 3 分鐘自動更新；🔒 價格、店家不會上網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="wtNew">＋ 新增想入手的東西</button></div>
    <div id="wtEdit"></div><div id="wtList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-want-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startToys();', 'startToys();startWants();')

# 41. 基因彩蛋（2026-12-24，fw-gene-admin.js；gene 集合 → 博物館 2F 實驗室鍊金台的手寫組合）
rep(TYBTN, '<button role="tab" aria-selected="false" data-p="gn">基因彩蛋<small>博物館鍊金台的組合</small></button>' + TYBTN)
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-gn" role="tabpanel">
    <div class="bar"><h2>基因彩蛋</h2><span class="note" style="margin:0">博物館 2F 實驗室的「鍊金台」：訪客挑兩個元素合成時，會先看到你在這裡寫的彩蛋。同一種組合可以寫好幾則，存檔後約 3 分鐘更新。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="gnNew">＋ 新增彩蛋</button></div>
    <div id="gnEdit"></div><div id="gnGap"></div><div id="gnList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-gene-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startWants();', 'startWants();startGenes();')
# 43. 美食藏寶櫃（2026-12-19 寫好、2026-12-26 上線，fw-treasure-admin.js；eats 集合 → 網站 #treasure 甜點櫃）
rep(TYBTN, '<button role="tab" aria-selected="false" data-p="ea">美食藏寶櫃<small>飲料、美食、餐廳推薦</small></button>' + TYBTN)
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-ea" role="tabpanel">
    <div class="bar"><h2>美食藏寶櫃</h2><span class="note" style="margin:0">網站「博物館 → 美食藏寶櫃」的甜點櫃：飲料放上層、美食放下層、餐廳是櫃台下的菜單卡。只寫店家本身的所在地，不寫住家附近。存檔後約 3 分鐘自動更新網站；🔒 私人筆記不會上網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="eaNew">＋ 新增推薦</button></div>
    <div id="eaEdit"></div><div id="eaList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-treasure-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startGenes();', 'startGenes();startTreasure();')
# 44. 定格海報牆（2027-01-01，fw-posters-admin.js；posters 集合 → 網站 #posters）
rep(TYBTN, '<button role="tab" aria-selected="false" data-p="po">定格海報牆<small>海報收藏，可放正反面</small></button>' + TYBTN)
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-po" role="tabpanel">
    <div class="bar"><h2>定格海報牆</h2><span class="note" style="margin:0">網站「博物館 → 定格海報牆」。有上傳背面的海報，網站上會出現翻面按鈕。存檔後約 3 分鐘自動更新網站；🔒 價格、店家不會上網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="poNew">＋ 新增海報</button></div>
    <div id="poEdit"></div><div id="poList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-posters-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startTreasure();', 'startTreasure();startPosters();')
# 47. 伍輪館刊＋遊戲四象限分界（2027-01-02，fw-gazette-admin.js；gazette 集合 → 網站 #gazette，cfg/quad → THEME.quad）
rep(TYBTN, '<button role="tab" aria-selected="false" data-p="gz">伍輪館刊<small>每個月一期的博物館小報</small></button>' + TYBTN)
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-gz" role="tabpanel">
    <style>.gzs{border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:14px 0 0;min-width:0}.gzs legend{font-weight:700;padding:0 6px}.gzr{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px}.gzr>label{flex:1 1 180px;min-width:0;margin:0}.gzr>label.ck{flex:0 0 auto;display:flex;gap:6px;align-items:center}.gzr input[type=checkbox]{width:22px;height:22px;margin:0}</style>
    <div class="bar"><h2>伍輪館刊</h2><span class="note" style="margin:0">網站「博物館 → 看館刊」。勾「公開」的才會刊出，以前的期數都還看得到；沒填的欄目會整塊省略。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="gzNew">＋ 新增一期</button></div>
    <div id="gzEdit"></div><div class="pphg" id="gzList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-gazette-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startTreasure();startPosters();', 'startTreasure();startGazette();startPosters();')
# 48. 語錄辭典、年度大賞（2027-01-02，fw-lexi-admin.js、fw-awards-admin.js；lexi、awards 集合 → 網站 #lexicon、#awards）；評論表單加成員短評和受害者名單
rep(TYBTN, '<button role="tab" aria-selected="false" data-p="lx">語錄辭典<small>口頭禪、暗號、團內梗</small></button><button role="tab" aria-selected="false" data-p="aw">年度大賞<small>人氣大賞和金馬桶獎</small></button>' + TYBTN)
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-lx" role="tabpanel">
    <div class="bar"><h2>語錄辭典</h2><span class="note" style="margin:0">網站「語錄辭典」，從紀念品店的台內梗詞典或全站搜尋進去。「粉絲專區」原本填的台內梗也會一起列，這裡填了同一個詞就以這裡為準。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="lxNew">＋ 新增一條</button></div>
    <div id="lxEdit"></div><div class="pphg" id="lxList"></div>
  </section>
  <section class="panel" id="p-aw" role="tabpanel">
    <div class="bar"><h2>年度大賞</h2><span class="note" style="margin:0">網站「歷屆大賞展牆」。入圍名單填好、狀態改成「開放投票」才會出現在網站；截止隔天按「結算」，結果就永久留在展牆上。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" data-awnew="pop">＋ 新增人氣大賞</button> <button class="btn p" type="button" data-awnew="gold">＋ 新增金馬桶獎</button></div>
    <div id="awEdit"></div><div class="pphg" id="awList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-lexi-admin.js'), encoding='utf-8').read() + open(os.path.join(here, 'fw-awards-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startTreasure();startGazette();', 'startTreasure();startGazette();startLexi();startAwards();')
rep('placeholder="想說什麼都寫，換行會保留">${esc(r.t)}</textarea></label>', 'placeholder="想說什麼都寫，換行會保留">${esc(r.t)}</textarea></label>\n      ${moHtml(\'quip\',r)}${moHtml(\'vic\',r)}')
rep("await save(db.doc('reviews/'+rvCur),{id:+rvGame,", "await save(db.doc('reviews/'+rvCur),{...moClean(moRead(f)),id:+rvGame,")
# 42. 館員證（2026-12-25，fw-crew-admin.js；crew 集合 → 「關於伍輪」介紹卡、成員頁和博物館的工作證）
rep(TYBTN, '<button role="tab" aria-selected="false" data-p="cw">館員證<small>成員介紹與工作證</small></button>' + TYBTN)
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-cw" role="tabpanel">
    <div class="bar"><h2>館員證</h2><span class="note" style="margin:0">「關於伍輪」介紹卡、成員頁和博物館的工作證共用這一份，填的內容都會公開。等級、常玩類型和收藏數會自動算。存檔後約 3 分鐘更新。</span></div>
    <div id="cwEdit"></div><div id="cwList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-crew-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startGenes();', 'startGenes();startCrews();')
# 31. 博物館編輯器（2026-12-22，tools/phaseE/museum-admin.js；嵌入 fifth_wheel_museum 的 /editor/，存檔直接寫進博物館 repo）
DDBTN = '<button role="tab" aria-selected="false" data-p="dd">塗鴉審核<small>博物館像素塗鴉板投稿</small></button>'
rep(DDBTN, DDBTN + '<button role="tab" aria-selected="false" data-p="mus">博物館編輯器<small>房間、人物、音樂、文字</small></button>')
rep('<section class="panel" id="p-wish" role="tabpanel">', '''<section class="panel" id="p-mus" role="tabpanel">
    <div class="bar"><h2>博物館編輯器</h2><span class="note" style="margin:0">改完按右上角「💾 存到網站」就會直接更新博物館，大約 2～3 分鐘後生效。草稿會自動存在這台瀏覽器。</span><a class="btn" style="margin-left:auto" href="https://luoluo1030.github.io/fifth_wheel_museum/editor/" target="_blank" rel="noopener">在新分頁開啟</a></div>
    <details id="muSt" class="card" style="margin-bottom:12px"><summary><b>📊 使用統計</b> <span class="note" style="margin:0">最近 90 天，匿名加總，分不出是誰</span></summary><div id="muStB"><p class="note">載入中…</p></div></details>
    <div id="musBox"><p class="note">載入中…</p></div>
  </section>
  <section class="panel" id="p-wish" role="tabpanel">''')
rep('.panel{display:none}.panel.on{display:block}', '.panel{display:none}.panel.on{display:block}\n#p-mus .bar{flex-wrap:wrap;gap:8px}.mus-frame{display:block;width:100%;height:calc(100vh - 150px);min-height:640px;border:1px solid #ddd;border-radius:12px;background:#1d201d}')
mu = open(os.path.join(here, '..', 'phaseE', 'museum-admin.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-musadm">\n' + mu + '</script>\n' + s[i:]
# 32. 總覽：待審塗鴉、未讀提問的數量（2026-12-22，fw-pend.js；讀 fw-live Worker 的 count）
pe = open(os.path.join(here, 'fw-pend.js'), encoding='utf-8').read()
i = s.rindex('</body>'); s = s[:i] + '<script id="fw-pend">\n' + pe + '</script>\n' + s[i:]
# 33. 停用成員（2026-12-22）：以前能登入的人都算管理員，停用檢查永遠不會執行。真正的擋法在 fw-gh.js（blocked），這裡把畫面邏輯也改對
rep("const ok=ADMIN||(p&&p.active!==false);", "const off=!OWNER&&p&&p.active===false;const ok=!off&&(ADMIN||!!p);")
ACC = 'https://github.com/luoluo1030/fifth_wheel_data/settings/access'
rep('''<h3 style="font-size:16px">已開通的成員</h3>${rowsOn''', '''<h3 style="font-size:16px">已開通的成員</h3><p class="note" style="margin:0 0 8px">按「停用」後，他下次打開後台就會被擋下，並清掉那台裝置記住的登入。要完全收回權限，還要到 <a href="''' + ACC + '''" target="_blank" rel="noopener">GitHub 協作者設定 ↗</a> 把他移除。只按「移除」不會收回權限，他再登入就會重新加入名單。</p>${rowsOn''')
rep("await save(ref,{...PEOPLE[id],active:false},'已停用')", "await save(ref,{...PEOPLE[id],active:false},'已停用。要完全收回權限，請再到 GitHub 移除協作者')")
rep("toast('已移除，記得也到 Claude 分享裡移除他')", "toast('已從名單移除。要收回權限，請到 GitHub 移除協作者')")
# 35. 第四批（2026-12-22）：卡牌搜尋列、博物館統計的樣式；前台排版的區塊跟著新首頁（fanblk 來伍輪玩、biz 改成合作入口）；名稱統一
rep('.panel{display:none}.panel.on{display:block}\n', """.panel{display:none}.panel.on{display:block}
.cdfind{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}.cdfind input{flex:1 1 260px;min-width:0}.cdfind select{width:auto}
#muSt summary{cursor:pointer}.muk{display:flex;flex-wrap:wrap;gap:10px 28px;margin:12px 0}.muk b{display:block;font-size:24px;line-height:1.2}
.mub{display:grid;grid-template-columns:7em minmax(0,1fr) 3.5em;gap:6px 10px;align-items:center;max-width:640px;font-size:14px}.mub i{display:block;height:10px;border-radius:5px;background:#9146ff}
""")
rep("o:['annsec','home','intro','wkblk','biz','links'],hide:[]}", "o:['annsec','home','wkblk','fanblk','intro','links','biz'],hide:[]}")
rep("wkblk:'這週什麼時候開台',biz:'合作與委託',", "wkblk:'這週什麼時候開台',fanblk:'來伍輪玩（粉絲入口）',biz:'合作入口',")
rep("""    biz:`<div class="pb"><div class="pw"><div class="pt">合作與委託</div><p>業配、聯動、Media Kit</p><span class="pbtn">寄信洽談</span></div></div>`,""",
    """    fanblk:`<div class="pb"><div class="pw"><div class="pt">來伍輪玩</div><div class="pcards"><i></i><i></i><i></i></div></div></div>`,
    biz:`<div class="pb"><div class="pw"><div class="pt">想找伍輪合作？</div><span class="pbtn">看合作方式</span></div></div>`,""")
rep('首頁 · 直播中心 · 博物館', '首頁 · 實況中心 · 博物館')
# 36. 說明文字跟上現在的登入方式（2026-12-23）：後台早就改用 GitHub 登入，不再靠 Claude 分享
i = s.index('<li><b>第一道：Claude 帳號登入。</b>'); j = s.index('</ol>', i)
s = s[:i] + f'''<li><b>第一道：GitHub 登入。</b>網址誰都打得開，但登入前這一頁沒有任何資料。要用被加進私人資料庫 fifth_wheel_data 的 GitHub 帳號登入，才讀得到、改得了內容。</li>
        <li><b>第二道：伍輪身分。</b>登入後，GitHub 帳號會對應到珞珞或諾琳。還沒對應的人會出現在「等待開通」清單，選好成員並按「開通」就完成。</li>
        <li><b>停用或移除。</b>在這裡停用，對方下次打開後台就會被擋下。要完全收回權限，請同時到 <a href="{ACC}" target="_blank" rel="noopener">GitHub 的協作者設定</a>把他移除。</li>
      ''' + s[j:]
s = s.replace('保留 90 天', '保留 90 天，最多 500 筆')
# 37. 週表分頁重排（2026-12-23）：休假的日子縮成一行；時段六欄排成一行；長說明在手機上會自己換行，不再把頁面撐寬
i = s.index('</head>'); s = s[:i] + '''<style id="fw-sch37">
.fw-rcd{margin-top:16px}.fw-rcd summary{cursor:pointer;min-height:36px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.fw-rcd summary .note{margin:0}.fw-rcd summary::before{content:"▸"}.fw-rcd[open] summary::before{content:"▾"}
.fw-rcf .fw-rcon{display:flex;align-items:center;gap:8px;min-height:44px}.fw-rcf .fw-rcon input{width:22px;height:22px;flex:none;margin:0}
.fw-rctop{margin:0 0 12px;padding:8px 12px;border-radius:10px;background:#fff3c4;color:#1b1410;display:flex;gap:8px 12px;align-items:center;flex-wrap:wrap}.fw-rctop[hidden]{display:none}
#p-sch .fw-schtb>*{max-width:100%}#p-sch .fw-schtb>span.note{flex:0 1 auto}
@media(min-width:1000px){#wk .slot{grid-template-columns:130px 120px 110px 1fr 1fr auto}}
@media(min-width:821px){#wk .day.rest{grid-template-columns:auto minmax(0,1fr);align-items:center;gap:6px 14px}#wk .day.rest .slots{display:none}
#wk .day.rest .dayhead{display:contents}#wk .day.rest .dn{grid-column:1;margin:0;min-width:120px}#wk .day.rest .restl{grid-column:2;grid-row:1;display:flex;align-items:center;gap:10px;margin:0;white-space:nowrap}
#wk .day.rest .restl input{min-width:0;flex:1}#wk .day.rest .meta{grid-column:1/-1}
#wk .day.rest{grid-template-columns:auto minmax(0,1fr) auto auto}#wk .day.rest [data-add]{grid-column:3;grid-row:1}#wk .day.rest [data-save]{grid-column:4;grid-row:1}}
</style>
''' + s[i:]
rep('休假說明（這天沒有任何時段時，網站會顯示這句）<input data-f="rest"', '<span title="這天沒有任何時段時，網站會顯示這句">休假說明</span><input data-f="rest"')
rep('每一天各自存檔；選「休息」就是休假日。', '沒有時段的那天就是休假，可以寫一句說明給觀眾看。')
# 39. 系統設定「減少動態效果」的人，後台不放動畫（2026-12-23）
i = s.index('</head>')
s = s[:i] + '<style id="fw-rm">@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html{scroll-behavior:auto!important}}</style>\n' + s[i:]
# 40. 存檔可靠度（2026-12-25）：失敗時說真正的原因；整週週表和專案卡片是按鈕存檔，要告訴資料層是哪一張表單（比對「打開時的版本」用）
rep("async function save(ref,data,okMsg){try{await FW.tm?.snap(ref);await ref.set({...data,by:myId,at:Date.now()});", "async function save(ref,data,okMsg,opt){try{await FW.tm?.snap(ref);await ref.set({...data,by:myId,at:Date.now()},opt);")
rep("toast('存檔失敗：你可能沒有編輯權限');return false}}", "toast('存檔失敗：'+FW.gh.why(e)+'。你填的內容還在，可以再存一次');return false}}")
rep("const dt=f.dataset.date,data={", "FW.gh.editing(f);const dt=f.dataset.date,data={")
rep("  const ok=await save(db.doc('projects/'+f.dataset.id),{name:", "  FW.gh.editing(f);const ok=await save(db.doc('projects/'+f.dataset.id),{name:")
rep("唱片已存檔，今晚 00:30 會同步到網站", "唱片已存檔，約 3 分鐘後會更新到網站")
rep('<style id="fw-rm">', '<style id="fw-cdno">.petc .cdno{font-size:13px;font-weight:700;overflow-wrap:anywhere}</style>\n<style id="fw-rm">')
# 44. 遊戲進度與評論合成一頁（2026-12-27，fw-games-admin.js）：封面牆，點一款同時填進度和評論，一次存檔
rep('data-p="gp">遊戲進度<small>誰在玩什麼、玩到哪</small></button>', 'data-p="gp">遊戲進度與評論<small>點封面就能填，一次存檔</small></button>')
s, k = re.subn(r'\n\s*<button role="tab" aria-selected="false" data-p="rv">遊戲評論<small>[^<]*</small></button>', '', s); assert k == 1, k
i = s.index('<section class="panel" id="p-gp" role="tabpanel">'); j = s.index('<section class="panel" id="p-rv" role="tabpanel">'); j = s.index('</section>', j) + 10
s = s[:i] + '''<section class="panel" id="p-gp" role="tabpanel">
    <div id="gmWall">
      <div class="bar"><h2>遊戲進度與評論</h2><span class="note" style="margin:0">跟網站的遊戲收藏館一樣，一款遊戲一格。點封面就能一起填進度和評論，勾「公開」的才會出現在網站上。</span></div>
      <div class="days gmw" id="gmWho" role="group" aria-label="切換誰的遊戲庫"></div>
      <div class="cdfind"><input id="gmQ" type="search" placeholder="搜尋遊戲名稱或標籤" aria-label="搜尋遊戲" autocomplete="off" data-nodraft><select id="gmSo" aria-label="排序" data-nodraft><option value="last">最近遊玩</option><option value="h">遊玩時數</option><option value="at">最近填寫</option><option value="n">名稱</option></select><b id="gmN"></b></div>
      <div class="days" id="gmF" role="group" aria-label="篩選" style="margin-bottom:12px"></div>
      <div class="gmg" id="gmGrid"></div>
      <p style="text-align:center"><button class="btn" type="button" id="gmMore" hidden></button></p>
      <details class="card"><summary>四象限分界</summary><form id="gmQuad" style="display:flex;flex-wrap:wrap;gap:10px;align-items:end"><label><span>好玩幾分以上算高</span><select name="f" data-nodraft></select></label><label><span>節目效果幾分以上算高</span><select name="s" data-nodraft></select></label><button class="btn p" type="submit">存檔</button></form><p class="note" style="margin:8px 0 0">網站「糞作鑑定所」的四象限圖用這兩個數字分格，剛好等於分界的算高。</p></details>
      <details class="card"><summary>找不到遊戲？用 Steam 代碼新增</summary><label>貼上 Steam 代碼（到網站控制頁 /obs/control/ 抓）<input id="fw6St" placeholder="FWS1.…" autocomplete="off"><span class="note" id="fw6StI" style="margin:0"></span></label></details>
    </div>
    <div id="gmEd" hidden>
      <button class="btn" type="button" id="gmBack">← 回遊戲牆</button>
      <div class="card gmhd" id="gmHead"></div>
      <div class="gm2"><div id="gpEdit"></div><div id="rvEdit"></div></div>
      <div class="gmbar" id="gmBar"><button class="btn p" type="button" id="gmOk">存檔</button><button class="btn" type="button" id="gmNext">存檔，填下一款 →</button></div>
    </div>
  </section>''' + s[j:]
rep('<style id="fw-rm">', '''<style id="fw-games">
#gmEd,#rvEdit{scroll-margin-top:120px}
#gmWall[hidden],#gmEd[hidden],#p-gp label[hidden]{display:none}
.gmw{margin-bottom:12px}.gmw button{min-height:44px;padding:4px 18px;font-size:15px}
.gmg{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px}
.gmc{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:6px;align-content:start;padding:0 0 10px;overflow:hidden;text-align:left;font:inherit;color:var(--ink);background:var(--card);border:2px solid var(--line);border-radius:12px;cursor:pointer}
.gmc:hover{border-color:var(--pur)}
.gmc>b,.gmc>small{grid-column:1/-1;margin:0 10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gmc>b{font-size:14px}.gmc>small{color:var(--soft);font-size:12px;margin-top:-4px}
.gmcv{grid-column:1/-1;display:block;aspect-ratio:460/215;background:repeating-linear-gradient(135deg,#3a2a1c 0 10px,#46331f 10px 20px)}.gmcv img{display:block;width:100%;height:100%;object-fit:cover}
.gms{margin:0 0 0 10px;padding:3px 4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:1.5px dashed color-mix(in srgb,var(--line) 45%,transparent);border-radius:7px;font-size:12px;font-weight:700;color:var(--soft);text-align:center}.gms+.gms{margin:0 10px 0 0}
.gms.on{border:1.5px solid var(--line);color:var(--ink);background:var(--bg)}
.gmhd{display:grid;grid-template-columns:260px 1fr;gap:16px;align-items:center;margin:12px 0}.gmhd h3{font-size:22px}.gmhd .gmcv{grid-column:auto;border-radius:8px;overflow:hidden}
.gm2{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:14px;align-items:start}
.gmf .rvh h3{display:none}.gmh{font-size:18px}#gpForm .rvf{grid-template-columns:1fr 1fr}
.gmbar{position:sticky;bottom:0;z-index:5;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px;padding:12px;background:var(--bg);border-top:2px solid var(--line)}.gmbar .btn{min-height:46px;padding:6px 22px}
@media(max-width:999px){.gm2{grid-template-columns:minmax(0,1fr)}}
@media(max-width:700px){.gmg{grid-template-columns:1fr 1fr;gap:10px}.gmhd{grid-template-columns:1fr;gap:10px}#rvForm .rvf{grid-template-columns:1fr 1fr}.gmc{grid-template-columns:minmax(0,1fr)}.gms,.gms+.gms{margin:0 8px}.gmbar .btn{flex:1;padding:6px 10px;justify-content:center}}
</style>
<style id="fw-rm">''')
rep("$('rvgl').innerHTML=GL.map(([id,n])=>`<option value=\"${esc(n)}\"></option>`).join('');$('rvn').textContent=GL.length;", '')
for k in ('rv', 'gp'):
    s, c = re.subn(r"\$\('%sq'\)\.addEventListener\('change'.*\n" % k, '', s); assert c == 1, (k, c)
    rep("\n  $('%sEdit').scrollIntoView({behavior:'smooth',block:'start'});}" % k, '}')
    rep("toast('已刪除');$('%sEdit').innerHTML=''}" % k, "toast('已刪除');setTimeout(()=>gmAfterDel('%s'),0)}" % k)
    rep("if(e.target.closest('[data-cancel]')){$('%sEdit').innerHTML='';return}\n  " % k, '')
    a, b = {'rv': ("renderRv(){const box=$('rvList')", "$('rvList').addEventListener("), 'gp': ("renderGp(){const all=", "$('gpf').addEventListener(")}[k]
    i = s.index('async function ' + a); j = s.index(b, i); s = s[:i] + s[j:]
    s, c = re.subn(r"\$\('(%s)'\)\.addEventListener\('click'.*\n" % ('rvList' if k == 'rv' else 'gpf|gpList'), '', s); assert c == (1 if k == 'rv' else 2), (k, c)
rep("$('rvEdit').addEventListener('submit',async e=>{e.preventDefault();const f=e.target;const v=", "$('rvEdit').addEventListener('submit',e=>{e.preventDefault();gmSave()});\nasync function rvSave(f){const v=")
rep("  if(ok)$('rvEdit').innerHTML=''});", "  return ok}")
rep("$('gpEdit').addEventListener('submit',async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));", "$('gpEdit').addEventListener('submit',e=>{e.preventDefault();gmSave()});\nasync function gpSave(f){const v=Object.fromEntries(new FormData(f));")
# 2026-12-31：🪦 棄坑墓園。狀態選「棄坑」才出現墓誌欄位；從棄坑改成別的狀態就是復活，原本的墓誌留著、自動填復活日
rep("      <label class=\"full\">備註（只在後台看得到）<textarea name=\"note\" maxlength=\"600\" placeholder=\"例如：下次要先存檔", "      <fieldset class=\"full\" data-tomb style=\"display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));margin:0;padding:12px;border:2px dashed var(--line);border-radius:10px\"${r.st==='棄坑'||r.tomb||r.rvd?'':' hidden'}><legend>🪦 墓誌（網站的棄坑墓園）</legend><label>死因<input name=\"tomb\" maxlength=\"80\" value=\"${esc(r.tomb||'')}\" placeholder=\"例如：連教學都還沒看完就想睡了\"></label><label>復活機率<input name=\"rev\" maxlength=\"40\" value=\"${esc(r.rev||'')}\" placeholder=\"例如：除非聊天室強烈要求\"></label><label>棄坑日（可空）<input name=\"td\" type=\"date\" value=\"${esc(r.td||'')}\"></label><label>復活日（重新開玩時自動填）<input name=\"rvd\" type=\"date\" value=\"${esc(r.rvd||'')}\"></label></fieldset>\n      <label class=\"full\">備註（只在後台看得到）<textarea name=\"note\" maxlength=\"600\" placeholder=\"例如：下次要先存檔")
rep("$('gpEdit').addEventListener('change',e=>{if(e.target.name==='st'){", "$('gpEdit').addEventListener('change',e=>{if(e.target.name==='st'){const f=e.target.form,o=GPS[gpCur]||{},dead=e.target.value==='棄坑';f.querySelector('[data-tomb]').hidden=!(dead||o.st==='棄坑'||o.tomb||o.rvd);f.elements.rvd.value=dead?'':o.st==='棄坑'&&!f.elements.rvd.value?tpeDay():f.elements.rvd.value;")
rep("where:v.at2.trim(),note:v.note.trim(),pub:!!v.pub}", "where:v.at2.trim(),tomb:v.tomb.trim(),rev:v.rev.trim(),td:v.td,rvd:v.rvd,note:v.note.trim(),pub:!!v.pub}")
rep("  if(ok)$('gpEdit').innerHTML=''});", "  return ok}")
rep("FW._open={rv:openRv,gp:openGp,", "FW._open={rv:(id,w)=>gmOpen(id,w,'rv'),gp:(id,w)=>gmOpen(id,w),game:gmFind,")
# 2026-12-31：重新鑑定。同一款遊戲改版後再評一次，舊的那份收進 vs（最多 8 份），網站可以切換看；ver 版本、vd 鑑定日期
rep("      <label class=\"full\">VOD 或精華連結（選填）", "      <label>鑑定的版本<select name=\"ver\"><option value=\"\">（不註明）</option>${RVV.map(v=>`<option${v===r.ver?' selected':''}>${v}</option>`).join('')}</select></label>\n      <label>鑑定日期（可空）<input name=\"vd\" type=\"date\" value=\"${esc(r.vd||'')}\"></label>\n      <div class=\"full\" data-rvvs><input type=\"hidden\" name=\"vs\"><div data-rvl></div></div>\n      <label class=\"full\">VOD 或精華連結（選填）")
rep("  $('rvEdit').querySelector('h3').textContent=GN[rvGame]", "  $('rvForm').elements.vs.value=JSON.stringify(Array.isArray(r.vs)?r.vs:[]);rvVs();\n  $('rvEdit').querySelector('h3').textContent=GN[rvGame]")
rep("function openRv(id,w){", """const RVV=['搶先體驗','正式上市','重大更新'],rvDay=at=>at?new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date(at)):'';
function rvVs(){const f=$('rvForm'),L=JSON.parse(f.elements.vs.value||'[]'),r=RVS[rvCur];
  f.querySelector('[data-rvl]').innerHTML=(L.length?`<p class="note" style="margin:0 0 6px">以前的鑑定（網站上可以切換看，榜單只算最新的）</p><ul style="margin:0 0 8px;padding-left:20px">${L.map((o,i)=>`<li>${esc(o.ver||'沒註明版本')}・${esc((o.d||'').replace(/-/g,'/'))}${o.sc?.kuso!=null?'・糞作指數 '+(+o.sc.kuso):''}${o.s?`「${esc(o.s)}」`:''} <button class="btn d" type="button" data-rvx="${i}">刪掉這份</button></li>`).join('')}</ul>`:'')
    +(r&&!f.dataset.re?`<button class="btn" type="button" data-rvre${L.length>7?' disabled':''}>重新鑑定（保留現在這份）</button><span class="note"> 遊戲改版後想再評一次時用。${L.length>7?'最多保留 8 份，請先刪掉一份。':''}</span>`:f.dataset.re?'<p class="note" style="margin:0">上一份已經收進「以前的鑑定」。改好新的分數和評語再按存檔；不存就不會變。</p>':'')}
$('rvEdit').addEventListener('click',e=>{const b=e.target.closest('[data-rvre],[data-rvx]');if(!b)return;const f=$('rvForm'),v=f.elements.vs,L=JSON.parse(v.value||'[]');
  if(b.dataset.rvx!=null){if(!twoStep(b,'再按一次確定刪掉'))return;L.splice(+b.dataset.rvx,1)}
  else{const r=RVS[rvCur];if(!r||L.length>7)return;L.unshift({ver:r.ver||'',d:r.vd||rvDay(r.at),r:r.r||0,f:r.f||0,s:r.s||'',t:r.t||'',...(r.sc?{sc:r.sc}:{}),...(r.v?{v:r.v}:{})});
    f.dataset.re=1;f.elements.vd.value=tpeDay();f.elements.ver.value='';f.elements.s.value=f.elements.t.value=f.elements.v.value=''}
  v.value=JSON.stringify(L);rvVs();if('rvre' in b.dataset)f.elements.ver.focus()});
function openRv(id,w){""")
rep("...(vu?{v:vu}:{}),", "...(vu?{v:vu}:{}),...(v.ver?{ver:v.ver}:{}),...(v.vd?{vd:v.vd}:{}),...(v.vs&&v.vs!=='[]'?{vs:JSON.parse(v.vs)}:{}),")
rep('wn:whoName,openRv};', "wn:whoName,openRv:id=>gmOpen(id,undefined,'rv')};")
rep('function startPets(){', open(os.path.join(here, 'fw-games-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startTreasure();', 'startTreasure();startGames();')
# 46. 🎧 聆聽設備（2027-01-01，fw-hifi-admin.js；hifi 集合 → 黑膠收藏間最下面的音響櫃，和 gear 分開）
rep('<div id="vinEdit"></div><div class="pphg" id="vinList"></div>', '''<div id="vinEdit"></div><div class="pphg" id="vinList"></div>
    <div class="bar" style="margin-top:28px"><h2>聆聽設備</h2><span class="note" style="margin:0">網站「黑膠收藏間」最下面的音響櫃，只放聽唱片用的器材；實況用的音響請放「實況裝備」。還沒買的可以選「存錢中」先占位子，買到再改成「使用中」。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="hfNew">＋ 新增聆聽設備</button></div>
    <div id="hfEdit"></div><div class="pphg" id="hfList"></div>''')
rep('function startPets(){', open(os.path.join(here, 'fw-hifi-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startTreasure();startGames();', 'startHifi();startTreasure();startGames();')
# 45. 補充內容（2026-12-31，fw-more-admin.js）：兩人心得、練歌筆記、情緒標籤、到訪紀錄、成長紀錄、黑膠推薦曲、合作規格
rep('function startPets(){', open(os.path.join(here, 'fw-more-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep("{k:'story',label:'收藏小故事',type:'textarea',full:1,max:800},{k:'col'", "{k:'story',label:'收藏小故事（網站會做成署名便條）',type:'textarea',full:1,max:800},{k:'tk',label:'私心推薦哪一首（要跟曲目裡的歌名一樣）',max:120},{k:'tm',label:'適合什麼時候聽',list:[['','不填'],['早上','早上'],['下午','下午'],['傍晚','傍晚'],['晚上','晚上'],['凌晨','凌晨'],['什麼時候都可以','什麼時候都可以']]},{k:'dk',label:'搭配的飲品或情境',max:60,ph:'例如：熱紅茶、下雨天'},{k:'first',label:'第一次聽的回憶',type:'textarea',full:1,max:400},{k:'col'")
rep("    if(await save(db.doc('vinyl/'+d.id),d,", "    if(d.tk&&d.tr.length){const z=t=>String(t).toLowerCase().replace(/^[a-f]\\d+[.、\\s]+/i,'').replace(/\\s/g,'');if(!d.tr.some(t=>z(t)===z(d.tk)||z(t).includes(z(d.tk)))){$('vinMsg').textContent='「私心推薦」的歌名在曲目裡找不到，請照曲目的寫法填';return}}\n    if(await save(db.doc('vinyl/'+d.id),d,")
rep("${C.fields.map(f=>field(f,f.type==='parts'?r:r[f.k])).join('')}", "${C.fields.map(f=>field(f,f.type==='parts'?r:r[f.k])).join('')}${moHtml(C.coll,r)}")
rep("{...(C.keep?C.keep(old):{}),...v,id}", "moClean({...(C.keep?C.keep(old):{}),...v,...moRead(e.target),id})")
rep('      <label class="full">備註（只在後台看得到）<textarea name="note" maxlength="600" style="min-height:70px" placeholder="例如：要降兩個 key">', '      ${moHtml(\'songs\',r)}${moHtml(\'songmood\',r)}\n      <label class="full">備註（只在後台看得到）<textarea name="note" maxlength="600" style="min-height:70px" placeholder="例如：要降兩個 key">')
rep("const ok=await save(db.doc('songs/'+id),{id,t,", "const{nt,jm}=moRead(e.target);const ok=await save(db.doc('songs/'+id),{...(nt?{nt}:{}),...(jm?{jm}:{}),id,t,")
rep("""  <div class="full" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn p">存檔</button><button class="btn" type="button" data-pclose>""", """  ${moHtml('pets',p)}<div class="full" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="btn p">存檔</button><button class="btn" type="button" data-pclose>""")
rep("save(db.doc('pets/'+id),{...old,...v,id},", "save(db.doc('pets/'+id),moClean({...old,...v,...moRead(f),id}),")
rep('data-set="hover">設為滑過照片</button>', 'data-set="hover">設為滑過照片</button><button class="btn" type="button" data-set="hph">${p.hph===x.id?\'✓ \':\'\'}第一次到家</button><button class="btn" type="button" data-set="bph">${p.bph===x.id?\'✓ \':\'\'}小時候</button>')
rep("k==='cover'?'已設為封面':'已設為滑過照片'", "k==='cover'?'已設為封面':k==='hph'?'已設為第一次到家的照片':k==='bph'?'已設為小時候的照片':'已設為滑過照片'")
SPEC = [('tw', 'Twitch 遊戲實況', '時長、參與人數、回放保留多久'), ('yt', 'YouTube 精華', '影片長度、上架頻道、修改次數'), ('sh', 'Shorts／Reels', '比例、秒數、發布平台'), ('so', '社群貼文', '圖片數量、文案形式、標註方式'), ('co', '多人聯動', '成員組合、主台、企劃內容'), ('li', '素材授權', '使用期間、平台與範圍'), ('ev', '實體活動', '出席形式、活動地區、交通安排')]
rep('''      <label class="full">設備與好物（誰｜名稱''', '''      <fieldset class="full" style="grid-column:1/-1;min-width:0;padding:12px;border:2px dashed var(--line);border-radius:10px;display:grid;gap:10px"><legend>合作規格表（有填的才會出現在網站；報價不要寫在這裡）</legend>''' + ''.join(f'<label>{n}<input name="sp_{k}" maxlength="200" data-nodraft value="${{esc((BIZ.spec||{{}}).{k}||\'\')}}" placeholder="例如：{h}"></label>' for k, n, h in SPEC) + '''</fieldset>
      <label class="full">設備與好物（誰｜名稱''')
rep("if(bad.length)return T(bad[0]);\n    try{await db().doc('cfg/biz').set({", "if(bad.length)return T(bad[0]);\n    const spec=Object.fromEntries(Object.keys(v).filter(k=>k.startsWith('sp_')&&v[k].trim()).map(k=>[k.slice(3),v[k].trim()]));\n    try{await db().doc('cfg/biz').set({...(Object.keys(spec).length?{spec}:{}),")
# 44. 移動商店（2026-12-31，fw-store-admin.js；store 集合 → 網站「粉絲互動 → 移動商店」#store）
BZBTN = '<button role="tab" aria-selected="false" data-p="biz">合作頁<small>公開的實績與受眾數據</small></button>'
rep(BZBTN, '<button role="tab" aria-selected="false" data-p="mt">移動商店<small>商品上架、標成已售出</small></button>' + BZBTN)
rep('<section class="panel" id="p-pet" role="tabpanel">', '''<section class="panel" id="p-mt" role="tabpanel">
    <div class="bar"><h2>移動商店</h2><span class="note" style="margin:0">網站「粉絲互動 → 移動商店」的三節車廂。先在外部賣場（例如 7-11 賣貨便）上架，再把商品連結貼到這裡；付款、寄送、個資都在賣場處理。網站看不到賣場庫存，賣掉了要自己按「標成已售出」。存檔後約 3 分鐘自動更新網站；🔒 私人筆記不會上網站。</span></div>
    <div style="margin-bottom:12px"><button class="btn p" type="button" id="mtNew">＋ 新增商品</button></div>
    <div id="mtEdit"></div><div id="mtList"></div>
  </section>
  <section class="panel" id="p-pet" role="tabpanel">''')
rep('function startPets(){', open(os.path.join(here, 'fw-store-admin.js'), encoding='utf-8').read() + 'function startPets(){')
rep('startTreasure();startGames();', 'startTreasure();startGames();startStore();')
# 分頁、按鈕、小標題都只放文字（2027-01-01，珞珞）：拿掉文字開頭的「emoji＋空格」，之後新增的也會自動處理
# 不動：單獨當圖示的（沒照片時的圖、✕）、評分的 ⭐💩★、⚠️ 警告、欄位和說明裡代表「不會上網站」的 🔒，還有會送出去給觀眾看的字
EMO = r'(?:[\U0001F000-\U0001FAFF\u231A-\u23FF\u2139\u21A9\u21AA\u2600-\u2604\u2607-\u2712\u2714\u2716-\u2725\u2727-\u27BF\u2B00-\u2BFF]\uFE0F?)'
KEEP = ("title:'🧳 伍輪充電旅行中'", "title:'🎂 新活動'", 'out.push(`📅 伍輪', "label:'🔒 ", '「💾 存到網站」')
for n, k in enumerate(KEEP):
    assert k in s, k; s = s.replace(k, f'\x00{n}\x00')
s = re.sub(r'(<h[1-6][^>]*>|h\(\'h3\',\')⚠️ ', r'\1', s)
s = re.sub(r'(?<=[>\'"`「}])(?!⚠)' + EMO + r'+ (?![\'"`])', '', s)
for a, b in (('🦍＋🐺 共同遊戲', '共同遊戲'), ('☆ 標星', '標星'), ('→ 🙈 隱藏', '→ 隱藏')): rep(a, b)
for n, k in enumerate(KEEP): s = s.replace(f'\x00{n}\x00', k)
bad = re.findall(EMO + r'[^<]*', s[s.index('<nav'):s.index('</nav>')]) + re.findall(r'<(?:button|summary|h[1-6])\b[^>]*>(?:<b>)?' + EMO + ' [^<]*', s)
assert not bad, ('後台的分頁、按鈕、小標題不放 emoji', bad)
# 34. 後台只能連到必要的服務（CSP，2026-12-22）：就算混進惡意內容，也不能把登入憑證送到別的網站
def csp(connect, script='', img='', frame=''):
    return ('<meta http-equiv="Content-Security-Policy" content="' + "; ".join([
        "default-src 'self'", "script-src 'self' 'unsafe-inline'" + script, "worker-src 'self' blob:",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' data: https://fonts.gstatic.com",
        "img-src 'self' data: blob:" + img, "media-src 'self' data: blob:", "connect-src 'self' data: blob: " + connect,
        "frame-src 'self' https://luoluo1030.github.io" + frame, "object-src 'none'", "base-uri 'none'", "form-action 'self'"]) + '">')
LIVE_W = 'https://fw-live.cheryl-hsieh-1030.workers.dev'
PDFJS = ' https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/'
AVA = ' https://github.com https://avatars.githubusercontent.com'
def put_csp(t, tag):
    m = re.search(r'<meta charset="?utf-8"?\s*/?>', t, re.I); assert m and m.start() < 1000
    return t[:m.end()] + '\n' + tag + t[m.end():]
s = put_csp(s, csp('https://api.github.com ' + LIVE_W + PDFJS, PDFJS + ' blob:', AVA))
os.makedirs(out, exist_ok=True)
# 前台連結、預覽與分享圖上的網址都指向新網站（舊的 /fifth_wheel/ 已不再更新）
s, k = re.subn(r'github\.io/fifth_wheel(?![\w])', 'github.io/fifth_wheel_v2', s)
assert k >= 5, k
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(s)
shutil.copy(os.path.join(here, 'gh-sw.js'), os.path.join(out, 'gh-sw.js'))
# 9. 場控 HUD 頁：模板 + fw-gh.js + fw-live.js + hud.js
h = open(os.path.join(here, 'hud.html'), encoding='utf-8').read()
live = open(os.path.join(here, '..', 'phase3', 'fw-live.js'), encoding='utf-8').read()
hj = open(os.path.join(here, 'hud.js'), encoding='utf-8').read()
for k, v in (('/*FWGH*/', js), ('/*FWLIVE*/', live), ('/*HUDJS*/', hj)):
    assert h.count(k) == 1, k; h = h.replace(k, v)
assert not re.findall(r'github_pat_[A-Za-z0-9_]{20,}|ghp_[A-Za-z0-9]{20,}|discord(app)?\.com/api/webhooks', h)
h = put_csp(h, csp('https://api.github.com ' + LIVE_W, '', AVA))
os.makedirs(os.path.join(out, 'hud'), exist_ok=True)
open(os.path.join(out, 'hud', 'index.html'), 'w', encoding='utf-8').write(h)
# 12. 提問箱直播視窗 admin/ask/、OBS 頁 obs/ask/（Worker 網址從 fw-live.js 讀）
W = re.search(r"const URL0='(https://[^']+)/api/live'", live).group(1)
for src, dst in (('ask-live.html', os.path.join(out, 'ask', 'index.html')), ('obs-ask.html', os.path.join(here, '..', '..', 'obs', 'ask', 'index.html')), ('obs-vote.html', os.path.join(here, '..', '..', 'obs', 'vote', 'index.html')), ('obs-doodle.html', os.path.join(here, '..', '..', 'obs', 'doodle', 'index.html'))):
    t = open(os.path.join(here, '..', 'phaseE', src), encoding='utf-8').read()
    assert t.count('/*WORKER*/') == 1; t = t.replace('/*WORKER*/', W)
    if src == 'ask-live.html': t = put_csp(t, csp(LIVE_W))
    os.makedirs(os.path.dirname(dst), exist_ok=True); open(dst, 'w', encoding='utf-8').write(t)
# 7. 保險：輸出檔不能有 token 或私人資料的樣子
bad = re.findall(r'github_pat_[A-Za-z0-9_]{20,}|ghp_[A-Za-z0-9]{20,}', s)
assert not bad, bad
print('ok', out)
