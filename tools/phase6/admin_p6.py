# Phase 6 後台改動：由 tools/phase0/build_admin.py 以 exec 載入（共用 s 與 rep）
import re as _re
# 時光機：存檔、刪除前先留舊版本
rep("async function save(ref,data,okMsg){try{await ref.set(","async function save(ref,data,okMsg){try{await FW.tm?.snap(ref);await ref.set(")
_n=0
def _del(m):
    global _n
    if "'join/'" in m.group(1):return m.group(0)
    _n+=1;return "await (async r=>{await FW.tm?.snap(r,'刪除');return r.delete()})(db.doc(%s))"%m.group(1)
s=_re.sub(r"await db\.doc\(([^()]*(?:\([^()]*\))?[^()]*)\)\.delete\(\)",_del,s)
assert _n>=6,_n
rep("wn:whoName};","wn:whoName,openRv};")
# Steam 代碼
rep('<label>找一款遊戲來寫評論（輸入名稱，從清單選）<input id="rvq" list="rvgl" placeholder="例如：Garry\'s Mod" autocomplete="off"></label>',
    '<label>找一款遊戲來寫評論（輸入名稱，從清單選）<input id="rvq" list="rvgl" placeholder="例如：Garry\'s Mod" autocomplete="off"></label>\n      <label>清單裡沒有？貼上 Steam 代碼（到網站控制頁 /obs/control/ 抓）<input id="fw6St" placeholder="FWS1.…" autocomplete="off"><span class="note" id="fw6StI" style="margin:0"></span></label>')
# AI 潤飾
rep('<label class="full">完整評論（點卡片後跳出來看）<textarea name="t" maxlength="1500" placeholder="想說什麼都寫，換行會保留">${esc(r.t)}</textarea></label>',
    '<label class="full">完整評論（點卡片後跳出來看）<textarea name="t" maxlength="1500" placeholder="想說什麼都寫，換行會保留">${esc(r.t)}</textarea></label>\n      <div class="full" style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="btn" type="button" data-ai>✨ AI 潤飾＋標籤建議</button><span class="note" style="margin:0">先寫草稿，AI 只給建議，按「套用」才會改。${(r.tg||[]).length?\'目前標籤：\'+esc(r.tg.join(\'、\')):\'\'}</span></div>')
rep("...(vu?{v:vu}:{})},v.pub?","...(vu?{v:vu}:{}),...(f.dataset.tg?{tg:JSON.parse(f.dataset.tg)}:(RVS[rvCur]?.tg?{tg:RVS[rvCur].tg}:{}))},v.pub?")
# 時光機面板
rep('<ul class="lgl card" id="logL"><li class="note">讀取中…</li></ul>','''<ul class="lgl card" id="logL"><li class="note">讀取中…</li></ul>
    <div class="card" style="margin-top:16px"><div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap"><h3 style="font-size:16px;margin:0">🕰 時光機：最近 10 次資料變更</h3><button class="btn" type="button" id="fw6TmR">重新整理</button></div>
      <p class="note" style="margin:4px 0 8px">每次存檔或刪除前，舊內容會自動留一份。每筆資料保留最近 10 個版本，按「還原」就回到那一版（目前的內容也會先留一份，可以再還原回來）。只有管理員看得到。</p><div id="fw6Tm"><p class="note">打開這頁時會讀取。</p></div></div>''')
rep("setTimeout(()=>{if(ADMIN)FW.biz5?.start()},0);","setTimeout(()=>{if(ADMIN)FW.biz5?.start()},0);setTimeout(()=>FW.adm6?.start(),0);")
s=s.replace(".fw-crop label{margin-bottom:10px}",""".fw-crop label{margin-bottom:10px}
.fw6tm{list-style:none;margin:0;padding:0}.fw6tm>li{border-top:1px solid var(--line);padding:8px 0}.fw6tm>li>div{display:flex;flex-direction:column}
.fw6tv{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:6px 0;border-top:1px dashed var(--line);font-size:14px}
.fw6ai{border:2px dashed var(--line);border-radius:12px;padding:10px 12px;background:var(--bg)}.fw6tag{display:inline-block;border:2px solid var(--line);border-radius:99px;padding:0 8px;font-size:13px;font-weight:700}""")
rep("urgent.forEach(it=>due.push({d:0,txt:`急件：${it.subject}`}));","urgent.forEach(it=>due.push({d:0,txt:`急件：${it.subject}`}));try{FW.adm6?.ovExtra(due,typeof DAYS!=='undefined'?DAYS:[],typeof MKH!=='undefined'?MKH:[])}catch(e){}")
