# Phase 3 後台改動：由 tools/phase0/build_admin.py 以 exec 載入（共用 s 與 rep）
# 3.3 場控 HUD：導覽按鈕、分頁
rep('<button role="tab" aria-selected="false" data-p="sch">週表<small>每週直播時間</small></button>','<button role="tab" aria-selected="false" data-p="sch">週表<small>每週直播時間</small></button>\n      <button role="tab" aria-selected="false" data-p="hud">🎛 場控 HUD<small>開台時放第二螢幕</small></button>')
rep('<section class="panel" id="p-deal" role="tabpanel">','''<section class="panel fw-hud" id="p-hud" role="tabpanel">
    <div class="bar"><h2>🎛 場控 HUD</h2><span class="note" style="margin:0">開台時放在第二螢幕。序號和工商內容只在這裡顯示，不會同步到網站或 OBS。</span><span class="fw-hclk" id="fwHudClock"></span><button class="btn" type="button" id="fwHudFs">⛶ 全螢幕</button></div>
    <form id="fwHudTok" class="card" hidden><label>直播小工具密碼（Worker 的 ADMIN_TOKEN 或 MOD_TOKEN，只存在這台裝置）<input name="tok" type="password" autocomplete="off" required></label><button class="btn p">存在這台裝置</button></form>
    <div class="fw-hg">
      <div class="card"><h3>📣 本場工商必念</h3><div id="fwHudDeal"></div></div>
      <div class="card"><h3>🎯 計數器與賓果</h3><div id="fwHudLive"></div>
        <details><summary>編輯計數器與賓果盤</summary><form id="fwHudCfg">
          <label>計數器（一行一個，最多 8 個）<textarea name="ctr" rows="3" data-nodraft></textarea></label>
          <label>賓果標題<input name="bt" maxlength="40" data-nodraft></label>
          <label>賓果大小<select name="bs" data-nodraft><option value="3">3 x 3</option><option value="5">5 x 5</option></select></label>
          <label>賓果格子（一行一格，3x3 填 9 行、5x5 填 25 行）<textarea name="bc" rows="6" data-nodraft></textarea></label>
          <button class="btn p">更新到前台與 OBS</button></form></details></div>
      <div class="card"><h3>🎁 抽獎序號池</h3><div id="fwHudKey"></div></div>
      <div class="card"><h3>🎤 點歌排隊</h3><div id="fwHudReq"></div></div>
    </div>
  </section>
  <section class="panel" id="p-deal" role="tabpanel">''')
# 主程式的 DATA 在區塊內，掛出來給 HUD 讀
rep('const DATA={};const ED={};','const DATA={};const ED={};FW._DATA=DATA;')
# 合作案件：開台必念重點
rep("{k:'deliver',label:'交付物',type:'textarea',full:1,max:400,ph:'例如：直播 1 場＋短影音 1 支'},","{k:'deliver',label:'交付物',type:'textarea',full:1,max:400,ph:'例如：直播 1 場＋短影音 1 支'},{k:'hud',label:'開台必念重點（一行一項，場控 HUD 會顯示成勾選清單）',type:'textarea',full:1,max:600,ph:'例如：提及 Steam 冬季特賣 8 折'},")
# 3.1 週表：休假／旅行模式
# 每週都在用的是下面 7 天，休假模式偶爾才開，所以放在週表後面、平常收起來（2026-12-23）；開啟時最上面會提醒
rep('<div class="wk" id="wk"></div>','''<p class="fw-rctop" id="fwRcTop" hidden><span></span> <button class="btn" type="button" onclick="const d=document.getElementById('fwRcD');d.open=true;d.scrollIntoView({block:'center'});d.querySelector('[name=on]').focus()">去設定</button></p>
    <div class="wk" id="wk"></div>
    <details class="card fw-rcd" id="fwRcD"><summary><b>🧳 休假／旅行模式</b> <span class="note" id="fwRcTag"></span></summary>
    <form class="fw-rcf" id="fwRc"><p class="note" id="fwRcSt" style="margin:2px 0 8px"></p>
      <label class="fw-rcon"><input type="checkbox" name="on" data-nodraft> 開啟休假模式（前台首頁與週表換成旅行明信片）</label>
      <label>標題<input name="title" maxlength="60" placeholder="例如：伍輪充電旅行中" data-nodraft></label>
      <label>給觀眾的話<textarea name="msg" maxlength="400" rows="2" data-nodraft></textarea></label>
      <label>預計回歸日期<input name="ret" type="date" data-nodraft></label>
      <label>明信片圖片網址（選填，https://）<input name="img" type="url" placeholder="沒填會用預設插畫底" data-nodraft></label>
      <button class="btn p">存檔並切換</button></form></details>''')
rep("setTimeout(()=>FW.vinPriv?.render(),0);","setTimeout(()=>FW.vinPriv?.render(),0);setTimeout(()=>FW.hud?.start(),0);")
rep("function renderList(coll){","function renderList(coll){setTimeout(()=>{try{FW.hud?.render()}catch(e){}},0);")
rep(".fw-crop label{margin-bottom:10px}",""".fw-crop label{margin-bottom:10px}
.fw-hud.on{background:#111317;color:#f3f3f3;border-radius:16px;padding:16px;--card:#1d2027;--ink:#f3f3f3;--soft:#b9bcc6;--line:#3a3f4b;--bg:#111317}
.fw-hud .card{background:#1d2027;color:#f3f3f3;border-color:#3a3f4b}.fw-hud h3{margin:0 0 8px;font-size:17px}
.fw-hg{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px;margin-top:12px}
.fw-hclk{font:900 28px ui-monospace,monospace;margin-left:auto}
.fw-hm{color:#b9bcc6;margin:6px 0}
.fw-hck{list-style:none;padding:0;margin:8px 0;display:grid;gap:6px}.fw-hck label{display:flex;gap:10px;align-items:flex-start;font-size:18px;font-weight:700}
.fw-hck input{width:24px;height:24px;flex:none}.fw-hck input:checked+span{text-decoration:line-through;opacity:.5}
.fw-hgs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}
.fw-hkeys{list-style:none;padding:0;margin:0;display:grid;gap:6px}
.fw-hkeys button{width:100%;display:grid;grid-template-columns:1fr auto;gap:2px 10px;text-align:left;padding:10px 12px;border-radius:10px;border:2px solid #3a3f4b;background:#262a33;color:#f3f3f3;font:inherit;cursor:pointer}
.fw-hkeys button span{font-family:ui-monospace,monospace}.fw-hkeys small{grid-column:1/-1;color:#b9bcc6}
.fw-hkeys .gone button{text-decoration:line-through;opacity:.45;cursor:default}
.fw-hreq{margin:0;padding-left:1.4em;display:grid;gap:10px}.fw-hreq li{font-size:17px}.fw-hreq li span{display:grid}
.fw-hreq small{color:#b9bcc6}.fw-hreq i{font-style:normal;font-size:13px;color:#ffd54a}.fw-hreq button{margin-top:4px}
.fw-hud .fw-ctrs{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.fw-hud .fw-ctr{flex:1 1 130px;display:grid;gap:4px;border:2px solid #3a3f4b;border-radius:12px;padding:8px 12px;background:#262a33}
.fw-hud .fw-ctr b{font:900 34px ui-monospace,monospace}.fw-ctrb{display:flex;gap:6px}.fw-ctrb button{flex:1;min-height:48px;font:900 24px sans-serif;border:2px solid #3a3f4b;border-radius:10px;background:#323744;color:#fff;cursor:pointer}
.fw-bgo p{display:flex;justify-content:space-between;margin:0 0 6px}.fw-bgok{font-weight:900;color:#ffd54a}
.fw-bgg{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:4px}
.fw-bgg>*{aspect-ratio:1;display:flex;align-items:center;justify-content:center;text-align:center;font:700 13px/1.2 sans-serif;padding:3px;border:2px solid #3a3f4b;border-radius:8px;background:#262a33;color:#f3f3f3;cursor:pointer}
.fw-bgg [aria-pressed=true]{background:#ffd54a;color:#1b1410;text-decoration:line-through 2px}
.fw-hud details{margin-top:10px}.fw-hud details label{display:block;margin:6px 0}
.fw-rcf label{display:block;margin:6px 0}.fw-rcon{font-weight:700}""")
