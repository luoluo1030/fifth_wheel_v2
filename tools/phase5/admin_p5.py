# Phase 5 後台改動：由 tools/phase0/build_admin.py 以 exec 載入（共用 s 與 rep）
# 讓 Phase 5 元件讀得到主程式的評論、黑膠與圖卡工具
rep("/* ===== 追蹤數：手動補登 ===== */","FW.gdb=()=>db;FW._A5={get RVS(){return RVS},get VIN(){return VIN},GN,get fmt(){return SC_FMT[scFmt]},base:scCanvasBase,foot:scFooter,fit:scFit,rr:scRR,wrap:scWrap,blob,wn:whoName};\n/* ===== 追蹤數：手動補登 ===== */")
# 社群圖卡：多「遊戲評論」「黑膠」兩種
rep('data-kind="song" aria-pressed="false">歌回歌單</button>','data-kind="song" aria-pressed="false">歌回歌單</button><button type="button" class="btn" data-kind="rv" aria-pressed="false">遊戲評論</button><button type="button" class="btn" data-kind="vin" aria-pressed="false">黑膠</button>')
rep("function scRedraw(){scRenderCtl();","function scRedraw(){if(FW.sc5?.own(scKind)){FW.sc5.redraw(scKind);return}scRenderCtl();")
rep("const nm=scKind==='week'?","const nm=FW.sc5?.own(scKind)?FW.sc5.name():scKind==='week'?")
# 合作案件分頁：商務頁設定、結案戰報
rep('<div id="dealEdit"></div><div class="kb" id="dealList"></div>','''<div id="dealEdit"></div><div class="kb" id="dealList"></div>
    <details class="card" style="margin-top:18px"><summary style="font-weight:800;cursor:pointer">🌐 網站商務頁設定（檔期燈號、FAQ、設備）</summary><form class="rvf" id="fw5Biz" style="margin-top:10px"></form></details>
    <details class="card" style="margin-top:12px"><summary style="font-weight:800;cursor:pointer">📄 結案戰報產生器</summary><form class="rvf" id="fw5Rep" style="margin-top:10px"></form></details>
    <dialog class="pvd" id="fw5RepDlg" aria-label="結案戰報預覽" style="width:min(900px,96vw)"><div class="pvh"><b>結案戰報預覽</b><span><button class="btn p" type="button" id="fw5RepDl">⬇ 下載 HTML</button> <button class="btn" type="button" id="fw5RepPr">🖨 列印／存 PDF</button> <button class="btn" type="button" id="fw5RepX">關閉</button></span></div><iframe id="fw5RepF" title="戰報預覽" style="width:100%;height:70vh;border:2px solid var(--line);border-radius:12px;background:#fff"></iframe></dialog>''')
rep("setTimeout(()=>FW.hud?.start(),0);","setTimeout(()=>FW.hud?.start(),0);setTimeout(()=>{if(ADMIN)FW.biz5?.start()},0);")
rep("function renderList(coll){","function renderList(coll){if(coll==='deals'||coll==='hl')setTimeout(()=>FW.biz5?.refresh(),0);")
s=s.replace(".fw-crop label{margin-bottom:10px}",".fw-crop label{margin-bottom:10px}\n.fw5cg{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;grid-column:1/-1}.fw5cg span{border:2px solid var(--line);border-radius:10px;padding:6px 10px;font-size:13px}.fw5cg b{display:block}")
