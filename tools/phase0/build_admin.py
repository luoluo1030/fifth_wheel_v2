"""把 Phase 0 區塊嵌進後台 admin.html。用法：python3 tools/phase0/build_admin.py 原始admin.html 輸出.html"""
import sys,os
src,dst=sys.argv[1],sys.argv[2]
here=os.path.dirname(os.path.abspath(__file__))
s=open(src,encoding='utf-8').read()
core=open(os.path.join(here,'fw-core.js'),encoding='utf-8').read()
adm=open(os.path.join(here,'fw-admin.js'),encoding='utf-8').read()
p3=os.path.join(os.path.dirname(here),'phase3')
live=open(os.path.join(p3,'fw-live.js'),encoding='utf-8').read()
hud=open(os.path.join(p3,'fw-hud.js'),encoding='utf-8').read()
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

# ===== Phase 1.3：側邊 21 模組 → 6 大工作區 =====
i=s.index('<nav role="tablist" aria-label="後台分頁">');j=s.index('</nav>',i)+len('</nav>')
def grp(g,name,items,cur=False):
    b=''.join(f'\n      <button role="tab" aria-selected="{"true" if p=="ov" else "false"}" data-p="{p}"{" data-adm hidden" if adm else ""}>{t}<small>{d}</small></button>' for p,t,d,adm in items)
    return f'\n    <div class="grp{" cur" if cur else ""}" data-g="{g}"><button type="button" class="gt" aria-expanded="false" aria-haspopup="true">{name} <i>▾</i></button><div class="menu" role="group" aria-label="{name}">{b}\n    </div></div>'
NAV='<nav role="tablist" aria-label="後台工作區">'+''.join([
  grp('dash','📊 儀表板與數據',[('ov','總覽','本週摘要與待辦',0),('tw','實況數據報告','Twitch 每場與每月數據（管理員）',1),('mk','追蹤數成長','各平台每週追蹤數趨勢',0)],True),
  grp('live','📅 直播與社群',[('sch','週表','每週直播時間',0),('hl','精華與公告','精華牆、首頁公告列',0),('days','生日與紀念日','當天首頁會出現橫幅',0)]),
  grp('game','🎮 遊戲中控台',[('gp','遊戲進度','誰在玩什麼、玩到哪',0),('rv','遊戲評論','推薦度、糞作鑑定分數',0),('mail','遊戲相關信件','每天早上自動整理',0),('key','序號','試玩序號管理（管理員）',1)]),
  grp('life','🎵 生活與收藏',[('song','歌回圖鑑','唱過的歌與演唱紀錄',0),('vin','黑膠收藏','博物館的黑膠收藏室',0),('pet','動物夥伴','圖鑑、相片牆、日記',0)]),
  grp('crm','🤝 粉絲與商務',[('fan','粉絲專區','公約、梗詞典、應援方式',0),('wish','許願池','遊戲許願與點歌',0),('biz','合作頁','公開的實績與受眾數據',0),('deal','合作案件','洽談中的案子（管理員）',1),('pj','專案','專案頁的項目',0)]),
  grp('sys','⚙️ 系統設定',[('look','前台排版','區塊順序、配色、字型、間距',0),('ppl','身分管理','成員與開通申請',0),('log','操作紀錄','誰在什麼時候改了什麼',0)]),
])+'\n  </nav>'
old_tabs=set(__import__('re').findall(r'data-p="(\w+)"',s[i:j]));new_tabs=set(__import__('re').findall(r'data-p="(\w+)"',NAV))
assert old_tabs==new_tabs,(old_tabs^new_tabs)
s=s[:i]+NAV+s[j:]
old="function showMe(){if(!ME)return;"
assert s.count(old)==1
s=s.replace(old,"function showMe(){if(!ME)return;try{FW.pins?.show(PEOPLE[myId]?.k)}catch(e){}")
old="async function shrink(file){"
assert s.count(old)==1
s=s.replace(old,"async function shrink(file,o){if(window.FW?.cropShrink)return FW.cropShrink(file,o);")
old="const b=await shrink(e.target.files[0]);const up=await A.upload(new File([b],'vinyl.jpg',{type:'image/jpeg'}));"
assert s.count(old)==1
s=s.replace(old,"const b=await shrink(e.target.files[0],{ratio:1,max:1200,title:'裁切黑膠圖片（1:1）'});const up=await A.upload(FW.fileOf(b,'vinyl'));")
old="const up=await A.upload(new File([b],'pet.jpg',{type:'image/jpeg'}));"
assert s.count(old)==1
s=s.replace(old,"const up=await A.upload(FW.fileOf(b,'pet'));")
old=".fw-ask div{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}"
s=s.replace(old,old+"""
.fw-pins{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}
.fw-pins[hidden]{display:none}
.fw-pins-t{font-weight:900;color:var(--soft)}
.fw-crop canvas{display:block;max-width:100%;height:auto;margin:0 auto 10px;border:2px solid var(--line);border-radius:8px;cursor:move}
.fw-crop label{margin-bottom:10px}""")

# ===== Phase 2 =====
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]);s=s.replace(old,new)
# 2.1 評論：複製成 Steam 鑑賞家／巴哈 BBCode
rep('<button class="btn" type="button" data-pv="rv">👀 預覽前台</button>','<button class="btn" type="button" data-pv="rv">👀 預覽前台</button><button class="btn" type="button" data-fwfmt="steam">📋 Steam 鑑賞家</button><button class="btn" type="button" data-fwfmt="baha">📋 巴哈 BBCode</button>')
# 2.3 歌回：羅馬拼音欄位
rep('<label>原唱<input name="a" maxlength="80" value="${esc(r.a||\'\')}" placeholder="例如：YOASOBI"></label>','<label>原唱<input name="a" maxlength="80" value="${esc(r.a||\'\')}" placeholder="例如：YOASOBI"></label>\n      <label>羅馬拼音（搜尋用，選填）<input name="romaji" maxlength="120" value="${esc(r.romaji||\'\')}" placeholder="例如：Yuusha"></label>')
rep("perf,note:v.note.trim(),pub:!!v.pub}","perf,note:v.note.trim(),romaji:String(v.romaji||'').trim().slice(0,120),pub:!!v.pub}")
# 2.3 一次貼上很多首：支援 VOD 時間軸「01:12:30 歌名」，自動產生 ?t=秒數 連結
rep('一行一首，格式「歌名 - 原唱」（原唱可以不填）','一行一首，格式「歌名 - 原唱」（原唱可以不填）。也可以直接貼 VOD 時間軸「01:12:30 歌名」，會自動產生跳到那一秒的連結')
rep("for(const ln of lines){const m=ln.split(","for(const ln0 of lines){const ts=FW.parseTs(ln0),ln=ts.rest,lu=ts.sec!=null&&u?FW.vodAt(u,ts.sec):u;const m=ln.split(")
rep("const ex=sgFind(t);const p=d?[{...(u?{u}:{}),d}]:[];","const ex=sgFind(t);const p=d?[{...(lu?{u:lu}:{}),d}]:[];")
# 2.2 黑膠：私人帳本（只有管理員看得到）
rep('<div id="vinEdit"></div><div class="pphg" id="vinList"></div>','<div id="vinEdit"></div><div class="pphg" id="vinList"></div>\n    <details class="card" id="fwVp" hidden style="margin-top:18px"><summary><b>🔒 私人收藏帳本</b>（只有管理員看得到，不會同步到網站）</summary><div class="fw-vpb"><p class="note">讀取中…</p></div></details>')
rep("function renderVin(){","function renderVin(){FW._VIN=VIN;try{FW.vinPriv?.render()}catch(e){}")
rep("ADMIN=OWNER||(user?await user.canEdit():false);","ADMIN=OWNER||(user?await user.canEdit():false);setTimeout(()=>FW.vinPriv?.render(),0);")
s=s.replace(".fw-crop label{margin-bottom:10px}",""".fw-crop label{margin-bottom:10px}
.fw-vpt{width:100%;border-collapse:collapse;font-size:14px}.fw-vpt th,.fw-vpt td{padding:6px;border-bottom:1px solid var(--line);vertical-align:middle;text-align:left}
.fw-vpt th small{display:block;font-weight:400;color:var(--soft)}.fw-vpt input,.fw-vpt select{min-width:90px}""")
# ===== Phase 3 =====
exec(open(os.path.join(p3,'admin_p3.py'),encoding='utf-8').read())
# ===== Phase 4 =====
p4=os.path.join(os.path.dirname(here),'phase4')
fx=open(os.path.join(p4,'fw-crypt.js'),encoding='utf-8').read()+open(os.path.join(p4,'fw-fanx.js'),encoding='utf-8').read()
exec(open(os.path.join(p4,'admin_p4.py'),encoding='utf-8').read())
# ===== Phase 5 =====
p5=os.path.join(os.path.dirname(here),'phase5')
fx+=open(os.path.join(p5,'fw-biz-admin.js'),encoding='utf-8').read()
exec(open(os.path.join(p5,'admin_p5.py'),encoding='utf-8').read())
# ===== Phase 6 =====
p6=os.path.join(os.path.dirname(here),'phase6')
import json as _json
_tm=os.path.join(os.path.dirname(os.path.dirname(here)),'tags_master.json')
_tags=[t['t'] for t in _json.load(open(_tm,encoding='utf-8'))['tags']][:300] if os.path.exists(_tm) else []
fx+='FW._TAGS='+_json.dumps(_tags,ensure_ascii=False).replace('<','\\u003c')+';\n'+open(os.path.join(p6,'fw-admin6.js'),encoding='utf-8').read()
exec(open(os.path.join(p6,'admin_p6.py'),encoding='utf-8').read())
anchor='<script>\n/* tw3.js（內嵌） */'
assert s.count(anchor)==1
s=s.replace(anchor,'<script id="fw-core">\n'+core+adm+live+hud+fx+'</script>\n'+anchor)
open(dst,'w',encoding='utf-8').write(s)
print('ok',dst)
