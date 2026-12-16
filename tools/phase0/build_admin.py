"""把 Phase 0 區塊嵌進後台 admin.html。用法：python3 tools/phase0/build_admin.py 原始admin.html 輸出.html"""
import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read()
core=open(os.path.join(here,'fw-core.js'),encoding='utf-8').read()
adm=open(os.path.join(here,'fw-admin.js'),encoding='utf-8').read()
assert 'id="fw-core"' not in s,'已經套用過 Phase 0'
n=s.count('claude.use(');assert n==6,n
s=s.replace('claude.use(','FW.use(')
old="RAW=db;db=lgWrap(RAW);"
assert s.count(old)==1
s=s.replace(old,"RAW=FW.lockWrap(db,()=>myId);db=lgWrap(RAW); /* Phase 0：存檔前比對 at（樂觀鎖） */")
old="--ok:light-dark(#1f7a3a,#7fd69a);--warn:light-dark(#b3261e,#ff9b8f)}"
assert s.count(old)==1
css=""";--accent-luoluo:#b7b8ff;--accent-noreen:#ffb0b0;--accent-duo:#9fe3b0}
.fw-mock{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:99;max-width:calc(100vw - 20px);padding:6px 12px;border:2px solid var(--line);border-radius:10px;background:var(--accent-duo);color:#1b1410;font:700 13px "Noto Sans TC",sans-serif;pointer-events:none}
.fw-draft{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(52px + env(safe-area-inset-bottom));z-index:98;width:min(640px,calc(100vw - 20px));display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:14px;box-shadow:4px 4px 0 var(--line)}
.fw-draft span{flex:1 1 220px;font-size:14px}
.fw-ask{max-width:min(440px,calc(100vw - 24px));background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:14px;padding:16px}
.fw-ask::backdrop{background:rgb(0 0 0 / .4)}
.fw-ask div{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}"""
s=s.replace(old,old[:-1]+css)
old="const toast=t=>{const e=$('toast');"
assert s.count(old)==1
s=s.replace(old,"const toast=t=>{t=FW.toastText?.(t)??t;const e=$('toast');")
anchor='<script>\n/* tw3.js（內嵌） */'
assert s.count(anchor)==1
s=s.replace(anchor,'<script id="fw-core">\n'+core+adm+'</script>\n'+anchor)
open(dst,'w',encoding='utf-8').write(s)
print('ok',dst)
