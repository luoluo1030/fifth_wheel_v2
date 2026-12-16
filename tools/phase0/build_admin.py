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
anchor='<script>\n/* tw3.js（內嵌） */'
assert s.count(anchor)==1
s=s.replace(anchor,'<script id="fw-core">\n'+core+adm+'</script>\n'+anchor)
open(dst,'w',encoding='utf-8').write(s)
print('ok',dst)
