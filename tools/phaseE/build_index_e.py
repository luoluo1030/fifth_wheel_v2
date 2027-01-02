#!/usr/bin/env python3
"""2026-12-16 前台改動（build_all.sh 在 phaseD 之後執行）
- 移除主題切換按鈕（🎡）；程式與配色已從 Phase 4 原始檔拿掉
- 導覽列「🔒 後台」改指向 GitHub 版後台 admin/
- 新增 #ask 匿名提問箱頁（fw-ask.js，資料在 fw-live Worker）
- 首頁合作區的四個工具收成可展開的標題（fw-fold.js）
- 黑膠：Spotify 播放時自動配底噪，開關移到 Spotify 下方（fw-vcrk.js）
用法：python3 tools/phaseE/build_index_e.py index.html"""
import json, os, sys
p = sys.argv[1]; here = os.path.dirname(os.path.abspath(__file__))
s = open(p, encoding='utf-8').read()
assert 'id="ask"' not in s, '已經套用過'
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)
# 主題切換按鈕（桌面版、手機選單）
rep('\n  <button class="fw-snd" type="button" data-fwtheme title="切換主題" aria-label="切換主題">🎡</button>', '')
rep('<button class="fw-snd" type="button" data-fwtheme>🎡</button>', '')
rep('header.nav>.wrap>button[data-fwtheme],', '')
assert 'data-fwtheme' not in s.replace("'button[data-fwtheme]'", '')
# 後台連結
rep('<a class="adm" href="https://claude.ai/artifact/XvnhVxWpsKq2MRPkmqbsoB" target="_blank" rel="noopener" title="伍輪成員專用，需要登入 Claude 並經過開通">',
    '<a class="adm" href="admin/" target="_blank" rel="noopener" title="伍輪成員專用，需要 GitHub 登入">')
# 入口：導覽列、粉絲專區
# 導覽列「粉絲互動」改成下拉選單，提問箱收在裡面（2026-12-16）
rep('<a href="#fans">粉絲互動</a>', '<div class="dd"><a href="#fans">粉絲互動</a><button type="button" aria-expanded="false" aria-controls="ddm5" aria-label="粉絲互動子選單">▾</button><div class="sub" id="ddm5"><a href="#fans">🎟 粉絲專區</a><a href="#ask">💌 匿名提問箱</a><a href="#wishform">🎮 推薦糞作</a><a href="#songform">🎤 我想聽這首</a><a href="#wrapped">🎞 年度回顧</a></div></div>')
rep('<p class="fw-act"><a class="btn p" href="#wrapped">🎞 看伍輪年度回顧</a></p>',
    '<p class="fw-act"><a class="btn p" href="#wrapped">🎞 看伍輪年度回顧</a><a class="btn" href="#ask">💌 匿名提問箱</a></p>')
# 頁面
rep('<section class="band page" id="schedule">', '''<section class="band page f5" id="ask"><div class="f5w"><div class="f5s">
  <p class="fbk"><a href="#fans">← 回粉絲專區</a></p>
  <div class="at f5sign" style="--x:512;--y:92;--w:512;--h:58"><h2>匿名提問箱</h2></div>
  <div class="at f5o f5bd" style="--x:1132;--y:203;--w:356;--h:153"><div class="f5bdi"><b id="askh">今天收哪一種信</b><div class="fw-askt" id="askt" role="tablist" aria-label="提問箱"></div><p id="askd"></p></div></div>
  <div class="at f5p" style="--x:468;--y:228;--w:602;--h:366" id="askb"></div>
  <div class="at f5o f5cab" style="--x:57;--y:215;--w:348;--h:373"><div class="f5hs" id="asks"></div><p class="f5tag" id="askl"></p></div>
  <div class="at f5o f5post" style="--x:1192;--y:400;--w:178;--h:492" aria-hidden="true"><b id="askp">收件中</b><p class="f5tag">寄出的信會投進這裡</p></div>
</div></div></section>
<section class="band page" id="schedule">''')
rep('<style id="fw-p4">', '''<style id="fw-ask">
.fwfolds{grid-column:1/-1;display:grid;gap:10px}
.fwfold{border:2px solid var(--line);border-radius:16px;background:var(--card);box-shadow:4px 4px 0 var(--line)}
.fwfold>summary{cursor:pointer;list-style:none;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;padding:14px 18px}
.fwfold>summary::-webkit-details-marker{display:none}
.fwfold>summary::after{content:'＋';margin-left:auto;font-weight:800}.fwfold[open]>summary::after{content:'－'}
.fwfold>summary b{font-size:18px}.fwfold>summary span{font-size:14px;opacity:.75}
.fwfold>:not(summary){margin:0 14px 14px!important;border:0!important;box-shadow:none!important}
</style>
<style id="fw-p4">''')

# 導覽列單行版（2026-12-16，照使用者參考圖）：Logo 左、分頁中、🔍 🔊 EN▾ 後台 右；1180px 以下收成「☰ 選單」
TOOLS_OLD = """  <button class="fw-snd" type="button" data-fwk title="全站搜尋（Ctrl+K）" aria-label="全站搜尋">🔍</button>
  <button class="fw-snd fw-lang" type="button" data-fwlang title="Switch to English" aria-label="Switch to English">EN</button>
  <button class="fw-snd" type="button" data-sfx aria-pressed="false" title="開啟介面音效">🔇</button>
  <button class="navt" type="button" id="navt" aria-expanded="false" aria-controls="mainnav">☰ 選單</button>
"""
rep(TOOLS_OLD, '')
rep('<div class="fw-mtools"><button class="fw-snd fw-lang" type="button" data-fwlang>EN</button></div>', '<div class="fw-mtools"><div class="dd fw-langdd" data-noi18n><button type="button" class="fw-snd" aria-expanded="false" aria-controls="ddml2" aria-label="切換語言 Language">EN ▾</button><div class="sub" id="ddml2"><button type="button" data-setlang="zh">中文</button><button type="button" data-setlang="en">English</button></div></div></div>')
rep('<a class="adm" href="admin/" target="_blank" rel="noopener" title="伍輪成員專用，需要 GitHub 登入">🔒 後台</a></nav>\n',
    '<a class="adm" href="admin/" target="_blank" rel="noopener" title="伍輪成員專用，需要 GitHub 登入">🔒 後台</a></nav>\n'
    '  <div class="fw-tools"><button class="fw-snd" type="button" data-fwk title="全站搜尋（Ctrl+K）" aria-label="全站搜尋">🔍</button>'
    '<button class="fw-snd" type="button" data-sfx aria-pressed="false" title="開啟介面音效">🔇</button>'
    '<div class="dd fw-langdd" data-noi18n><button type="button" class="fw-snd" aria-expanded="false" aria-controls="ddml" aria-label="切換語言 Language">EN ▾</button>'
    '<div class="sub" id="ddml"><button type="button" data-setlang="zh">中文</button><button type="button" data-setlang="en">English</button></div></div>'
    '<a class="adm2" href="admin/" target="_blank" rel="noopener" title="伍輪成員專用，需要 GitHub 登入">🔒 後台</a></div>\n'
    '  <button class="navt" type="button" id="navt" aria-expanded="false" aria-controls="mainnav">☰ 選單</button>\n')
rep('<style id="fw-p4">', """<style id="fw-nav1">
.fw-tools{display:flex;align-items:center;gap:8px}.fw-tools .fw-snd{margin:0}
.nav .fw-langdd>button.fw-snd{font-size:15px;font-weight:900;padding:0 10px;margin:0;min-height:40px;border:2px solid var(--banI);border-radius:10px;background:transparent}
.nav .fw-langdd>button.fw-snd[aria-expanded=true]{background:color-mix(in srgb,var(--banI) 12%,transparent)}
.fw-langdd .sub{left:auto;right:0;min-width:120px}
.fw-langdd .sub button{font:inherit;font-weight:700;text-align:left;padding:10px 12px;border:0;border-radius:8px;background:transparent;color:var(--ink);cursor:pointer}
.fw-langdd .sub button[aria-current=true],.fw-langdd .sub button[aria-current=true]:hover{background:var(--ban);color:var(--banI)}
.fw-langdd .sub button:hover{background:color-mix(in srgb,var(--ban) 40%,transparent)}
.nav .adm2{display:inline-flex;align-items:center;gap:4px;padding:8px 16px;border:2px solid var(--banI);border-radius:999px;font-weight:800;font-size:15px;text-decoration:none;color:var(--banI);box-shadow:0 3px 0 var(--banI);white-space:nowrap}
.nav .adm2:hover{background:color-mix(in srgb,var(--banI) 10%,transparent)}
@media (min-width:761px){.nav nav a.adm{display:none}}
@media (min-width:1181px){
  .nav nav .dd>.sub{min-width:max-content}.nav nav .dd>.sub a{white-space:nowrap}
  .nav>.wrap{max-width:none;flex-wrap:nowrap;padding:12px 32px;gap:20px}
  .nav nav{flex:1;justify-content:center;flex-wrap:nowrap;width:auto;margin:0;gap:6px}
  .nav nav>a,.nav nav .dd{border-radius:10px}
  .nav nav>a{padding:8px 12px;font-size:15px}
  .nav nav .dd>a{padding:8px 0 8px 12px;font-size:15px;border-radius:10px 0 0 10px}
  .nav nav .dd>a:hover{background:transparent}
  .nav nav .dd>#navlive{padding-right:0}
  .nav nav .dd>button{min-width:26px;padding:0 10px 0 4px;margin:0;font-size:12px;border-radius:0 10px 10px 0}
  .nav nav .dd:hover{background:color-mix(in srgb,var(--banI) 12%,transparent)}
  .nav nav .dd>button:hover,.nav nav .dd>button[aria-expanded=true]{background:transparent}
  .nav nav .dd:has(>a[aria-current]){background:var(--banI);box-shadow:0 3px 0 color-mix(in srgb,var(--banI) 40%,transparent)}
  .nav nav .dd:has(>a[aria-current])>a,.nav nav .dd:has(>a[aria-current])>button{background:transparent;color:var(--ban)}
  .nav nav>a[aria-current=page]{box-shadow:0 3px 0 color-mix(in srgb,var(--banI) 40%,transparent)}
  .nav .navt{display:none}
}
@media (min-width:761px) and (max-width:1180px){
  .nav>.wrap{flex-wrap:wrap}
  .fw-tools{margin-left:auto}
  .nav .navt{display:inline-flex;align-items:center;margin-left:0;min-height:44px;padding:0 14px;border-radius:10px;border:2px solid var(--banI);background:transparent;color:var(--banI);font:inherit;font-weight:800;cursor:pointer}
  .nav nav{display:none;order:9;width:100%;margin:0;flex-wrap:wrap}
  .nav.open nav{display:flex}
}
@media (max-width:760px){
  .fw-tools{margin-left:auto}.fw-tools [data-fwk],.fw-tools .fw-langdd,.fw-tools .adm2{display:none}
  .nav .navt{margin-left:0}
  .nav nav{order:9}
}
@media (max-width:1180px){
  .nav.open{max-height:100dvh;overflow-y:auto;overscroll-behavior:contain}
  .nav.open nav{display:grid;grid-template-columns:1fr auto;gap:0;padding:4px 0 14px;border-top:2px solid color-mix(in srgb,var(--banI) 15%,transparent)}
  .nav nav>a:not(.adm),.nav nav>.dd{grid-column:1/-1;border-bottom:2px solid color-mix(in srgb,var(--banI) 15%,transparent);border-radius:0;margin:0}
  .nav nav>a:not(.adm){padding:16px 12px;font-size:17px}
  .nav nav>.dd{display:flex;flex-wrap:wrap;align-items:center}
  .nav nav>.dd>a{padding:16px 2px 16px 12px;font-size:17px;border-radius:0}
  .nav nav>.dd>#navlive{padding-right:2px}
  .nav nav>.dd>button{min-height:44px;margin:0;font-size:13px}
  .nav nav>.dd>button:hover,.nav nav>.dd>button[aria-expanded=true]{background:transparent}
  .nav nav>.dd>.sub{position:static;flex-basis:100%;min-width:0;border:0;box-shadow:none;background:transparent;padding:0 0 10px 22px}
  .nav nav>.dd>.sub a{color:var(--banI);padding:10px 12px;font-size:15px}
  .nav nav>a[aria-current=page],.nav nav>.dd:has(>a[aria-current]){background:var(--banI);border-radius:14px;border-bottom-color:transparent;margin:6px 0}
  .nav nav>.dd:has(>a[aria-current])>a,.nav nav>.dd:has(>a[aria-current])>button,.nav nav>.dd:has(>a[aria-current])>.sub a{background:transparent;color:var(--ban)}
  .nav nav>.dd:has(>a[aria-current])>.sub a[aria-current]{background:var(--ban);color:var(--banI)}
}
@media (max-width:760px){
  .nav.open{max-height:calc(100dvh - 64px - env(safe-area-inset-bottom))}
  .nav nav .fw-mtools{order:99;grid-column:1;display:flex;align-items:center;padding:14px 0 0;gap:8px}
  .nav nav .fw-mtools .fw-langdd>button.fw-snd{min-height:44px;padding:0 14px}
  .nav nav .fw-mtools .fw-langdd .sub{left:0;right:auto;bottom:calc(100% + 6px);top:auto}
  .nav nav a.adm{order:100;grid-column:2;justify-self:end;align-self:end;display:inline-flex;align-items:center;gap:4px;margin:14px 0 0;padding:10px 18px;border:2px solid var(--banI);border-radius:999px;box-shadow:0 3px 0 var(--banI);font-size:16px}
}
</style>
<style id="fw-p4">""")
js = open(os.path.join(here, 'fw-ask.js'), encoding='utf-8').read()
i = s.index('<script id="fw-p5js">'); j = s.index('</script>', i) + 9
s = s[:j] + '\n<script id="fw-askjs">\n' + js + '</script>' + s[j:]
# 黑膠底噪：拿掉翻面按鈕旁的舊開關，改由 fw-vcrk.js 放在 Spotify 下方
rep("      // 黑膠底噪開關放在翻面按鈕旁\n      const tab=det.querySelector('.vdtab');if(tab&&!tab.querySelector('.fw-crk'))tab.insertAdjacentHTML('beforeend',`<button class=\"btn fw-crk\" type=\"button\" aria-pressed=\"${FW.crackle.on()}\">🎧 黑膠底噪</button>`);\n", '')
rep('<style id="fw-p4">', '<style id="fw-vcrk">.fw-crkrow{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:10px 0 0}.fw-crka[aria-pressed=true]{background:var(--ban);color:var(--banI)}</style>\n<style id="fw-p4">')
# 博物館改名（雙人圖鑑庫 → 博物館，大廳排第一）
rep('<a href="#museum">雙人圖鑑庫</a><button type="button" aria-expanded="false" aria-controls="ddm3" aria-label="雙人圖鑑庫子選單">',
    '<a href="#museum">博物館</a><button type="button" aria-expanded="false" aria-controls="ddm3" aria-label="博物館子選單">')
rep('<div class="sub" id="ddm3"><a href="#games">🎮 遊戲圖鑑（含糞作）</a><a href="#songs">🎤 歌回圖鑑</a><a href="#vinyl">💿 黑膠收藏室</a><a href="#pets">🐾 動物夥伴圖鑑</a><a href="#museum">🏛 像素博物館</a></div>',
    '<div class="sub" id="ddm3"><a href="#museum">🏛 博物館大廳</a><a href="#games">🎮 遊戲收藏館</a><a href="#songs">🎤 歌回典藏廳</a><a href="#vinyl">💿 黑膠收藏間</a><a href="#pets">🐾 小夥伴之家</a></div>')
rep('<nav class="ptabs" aria-label="圖鑑庫分頁"><a href="#games">🎮 遊戲</a><a href="#songs">🎤 歌回</a><a href="#vinyl">💿 黑膠</a><a href="#pets">🐾 動物夥伴</a><a href="#museum">🏛 像素博物館</a></nav>',
    '<nav class="ptabs" aria-label="博物館分頁"><a href="#museum">🏛 博物館大廳</a><a href="#games">🎮 遊戲收藏館</a><a href="#songs">🎤 歌回典藏廳</a><a href="#vinyl">💿 黑膠收藏間</a><a href="#pets">🐾 小夥伴之家</a></nav>')
for a,b in [('margin:8px 0 10px">遊戲圖鑑</h3>','margin:8px 0 10px">遊戲收藏館</h3>'),('margin:8px 0 6px">歌回圖鑑</h3>','margin:8px 0 6px">歌回典藏廳</h3>'),('margin:8px 0 6px">黑膠收藏室</h3>','margin:8px 0 6px">黑膠收藏間</h3>'),('margin:8px 0 6px">動物夥伴圖鑑</h3>','margin:8px 0 6px">小夥伴之家</h3>')]:
    rep(a,b)
assert s.count('<h2>雙人圖鑑庫</h2>')>=1 and s.count('← 動物夥伴圖鑑</a>')==2
s=s.replace('<h2>雙人圖鑑庫</h2>','<h2>博物館</h2>').replace('← 動物夥伴圖鑑</a>','← 小夥伴之家</a>')
rep('</body>', '<script id="fw-foldjs">\n' + open(os.path.join(here, 'fw-fold.js'), encoding='utf-8').read() + '</script>\n<script id="fw-navjs">\n' + open(os.path.join(here, 'fw-nav.js'), encoding='utf-8').read() + '</script>\n<script id="fw-vcrkjs">\n' + open(os.path.join(here, 'fw-vcrk.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-17：舊架構的「每天自動同步」改成現在的存檔後自動更新
rep('週表由伍輪成員在後台維護，每天自動同步。', '週表由伍輪成員在後台維護，存檔後約 1～2 分鐘自動更新。', 2)
rep('歌單由伍輪成員在後台維護，每天自動同步。', '歌單由伍輪成員在後台維護，存檔後約 1～2 分鐘自動更新。')
# 2026-12-17：整張唱片實拍照的四周常有一圈黑底（照片沒裁到唱片邊緣），轉起來像黑邊；放大 6% 把黑底裁掉（中心不變）
rep('.disc .lbl.full .lbi{background-size:cover}', '.disc .lbl.full .lbi{background-size:106%}')
# 歌回卡片的 .disc 規則（border:2px）也套到黑膠展示台的唱片上，形成一圈深色外框；黑膠這邊拿掉
rep('.disc.out{animation:vout', '.vstage .disc{border:0}\n.disc.out{animation:vout')
# 2026-12-17：英文版 logo 只留 FIFTH WHEEL（「伍輪」原本會被翻成 Fifth Wheel，變成重複又太長）
rep('FIFTH WHEEL <span style="font-family:\'Noto Sans TC\',sans-serif;font-weight:900">伍輪</span>', 'FIFTH WHEEL <span class="fw-logozh" data-noi18n style="font-family:\'Noto Sans TC\',sans-serif;font-weight:900">伍輪</span>', s.count('FIFTH WHEEL <span style="font-family:\'Noto Sans TC\',sans-serif;font-weight:900">伍輪</span>'))
rep('<style id="fw-nav1">', '<style id="fw-nav1">\nhtml[lang=en] .fw-logozh{display:none}')
# 2026-12-17：手機載入加速
# 1) 首頁主視覺給 720w／1080w 版本（assets/home/*-720w.webp、*-1080w.webp），手機不用再下載 1322px 原圖
for n, extra, tail in (('luoluo', ' fetchpriority="high"', ' fetchpriority="high"'), ('noreen', '', ' decoding="async"')):
    rep(f'<img class="hero-art" src="assets/home/{n}-banner.webp?v=2" alt="" width="1322" height="1190"{extra}>',
        f'<img class="hero-art" src="assets/home/{n}-banner.webp?v=2" srcset="assets/home/{n}-banner-720w.webp?v=2 720w, assets/home/{n}-banner-1080w.webp?v=2 1080w, assets/home/{n}-banner.webp?v=2 1322w" sizes="(max-width:760px) 92vw, 606px" alt="" width="1322" height="1190"{tail}>')
# 2) Google 字型改成不擋畫面（display=swap 本來就會先用系統字，這裡讓第一個畫面不用等字型 CSS 下載）
F0 = 'https://fonts.googleapis.com/css2?family=Bungee&family=Noto+Sans+TC:wght@400;500;700;900&display=swap'
F = F0.replace('400;500;700;900', '400..900')   # 2026-12-30：粗細改寫成一個範圍，字型檔不變，樣式表少掉四分之三
rep(f'<link href="{F0}" rel="stylesheet">', f'<link rel="preload" as="style" href="{F}" onload="this.onload=null;this.rel=\'stylesheet\'"><noscript><link href="{F}" rel="stylesheet"></noscript>')
# 3) 前台錯誤回報（fw-err.js）放最前面，載入時的錯誤也抓得到
rep('</head>', '<script id="fw-errjs">\n' + open(os.path.join(here, 'fw-err.js'), encoding='utf-8').read() + '</script>\n</head>')
# 4) 無障礙：首頁輪播第二張的大標改 h2（一頁只留一個 h1）；對比不足的幾處字色
rep('<h1>大狼主播<br>今晚為你嚎一首</h1>', '<h2 class="hh1">大狼主播<br>今晚為你嚎一首</h2>')
rep('<style id="fw-nav1">', """<style id="fw-nav1">
.hero .hh1{font-size:clamp(40px,6vw,72px);color:var(--banI)}
.tot span{opacity:1!important}
.lpn{color:var(--bg)!important}
.ptb .ttl{background:color-mix(in srgb,var(--c,#ffd23f) 45%,#fff)!important}
.fw-bdg span:not(.on){opacity:1!important;color:var(--soft)}.fw-bdg span:not(.on) i{opacity:.5}""")
# 2026-12-17：穩定性修補
# 1) 直播偵測（decapi）第一次失敗也要每分鐘重試，不然網路一抖整頁就不會再更新開台狀態
rep("check().then(ok=>{if(ok)setInterval(()=>{if(!document.hidden)check()},60000)})", "check();setInterval(()=>{if(!document.hidden)check()},60000)")
# 2) 追蹤數合計不是不重複人數
rep("const [yy,mm,dd]=MK.date.split('-');document.getElementById('mkd').textContent=`數據截至 ${yy}/${+mm}/${+dd}，每週更新一次。珞珞的 X 依平台顯示為約略數字。`}", "document.getElementById('mkd').textContent=`資料期間 ${FWG.D.span(MK,MK2)}（各平台更新日不同），每週更新一次。珞珞的 X 依平台顯示為約略數字。合計是各平台追蹤數相加，未去除重複追蹤的人。`}")
# 3) 週表狀態：後台 cfg/schst → 資料匯出寫進 SCHST。還沒公布／這週休假時，每天改顯示對應文字，下次開台也不顯示舊時段
import re as _re
m = _re.search(r'^const SCH=.*$', s, _re.M); assert m
s = s[:m.end()] + '\nconst SCHST={"st":""};\n' + r"""if(['unpub','off'].includes(SCHST.st))SCH.splice(0,SCH.length,...[1,2,3,4,5,6,0].map(d=>({d,who:'',t:'',g:SCHST.st==='off'?'這週休假':'週表還沒公布'})));""" + s[m.end():]
rep("if(!n){A.textContent='這週還沒排開台';B.textContent='';return}", "if(!n){A.textContent=SCHST.st==='unpub'?'這週的週表還沒公布':SCHST.st==='off'?'這週休假中':'這週還沒排開台';B.textContent=SCHST.st==='unpub'?'排好會馬上更新，敬請期待！':'';return}")
rep("<div class=\"t lat\">${on?r.t:'休'}</div>", "<div class=\"t lat\">${on?r.t:SCHST.st==='unpub'?'未定':'休'}</div>")
rep("items.length?items:['這週還沒排開台，敬請期待！']", "items.length?items:[SCHST.st==='off'?'伍輪這週休假中':SCHST.st==='unpub'?'這週的週表還沒公布，敬請期待！':'這週還沒排開台，敬請期待！']")
# 4) 單場狀態（後台每個時段的「狀態」→ 資料匯出成 SCH 的 st）：cancel＝取消（劃掉、不算下一場、不進跑馬燈、不加日曆）；tbd＝時間未定
rep("const rowHTML=(r,same)=>{const x=dateOf(r.d);const on=!!r.who;",
    "const stT=r=>r.st==='tbd'?'未定':r.t;const stB=r=>r.st==='cancel'?'<span class=\"sst cx\">取消</span>':r.st==='tbd'?'<span class=\"sst\">時間未定</span>':'';\nconst rowHTML=(r,same)=>{const x=dateOf(r.d);const on=!!r.who;")
rep("return `<li class=\"${on?'':'off'} ${today?'today':''}${same?' cont':''}\">", "return `<li class=\"${on?'':'off'} ${today?'today':''}${same?' cont':''}${on&&r.st==='cancel'?' cxl':''}\">")
rep("<div class=\"t lat\">${on?r.t:SCHST.st==='unpub'?'未定':'休'}</div><div class=\"w\"><b>${on?`${whoTag(r.who)}`:''}${esc(r.g)}</b>",
    "<div class=\"t lat\">${on?stT(r):SCHST.st==='unpub'?'未定':'休'}</div><div class=\"w\"><b>${on?`${whoTag(r.who)}`:''}${on?stB(r):''}${esc(r.g)}</b>")
rep("${on?`<a class=\"cal\" href=\"${calUrl(r,x)}\">加到日曆</a>`:'<span></span>'}", "${on&&!r.st?`<a class=\"cal\" href=\"${calUrl(r,x)}\">加到日曆</a>`:'<span></span>'}")
rep("`<span class=\"sl\"><span class=\"t lat\">${r.who?r.t:'休'}</span><b>${r.who?whoTag(r.who):''}${esc(r.g)}</b></span>`",
    "`<span class=\"sl${r.who&&r.st==='cancel'?' cxl':''}\"><span class=\"t lat\">${r.who?stT(r):'休'}</span><b>${r.who?whoTag(r.who):''}${r.who?stB(r):''}${esc(r.g)}</b></span>`")
rep("const rs=SCH.filter(s=>s.d===d&&s.who).sort((a,b)=>tmin(a.t)-tmin(b.t));const r=k===0?rs.find(s=>mins<tmin(s.t)+180):rs[0];if(r)nx={r,k}}",
    "const rs=SCH.filter(s=>s.d===d&&s.who&&s.st!=='cancel').sort((a,b)=>tmin(a.t)-tmin(b.t));const r=k===0?rs.find(s=>mins<tmin(s.t)+(+s.dur||180)):rs[0];if(r)nx={r,k}}")
rep("const rs=SCH.filter(s=>s.d===d&&s.who&&f(s))", "const rs=SCH.filter(s=>s.d===d&&s.who&&s.st!=='cancel'&&f(s))")
rep("const r=k===0?rs.find(s=>mins<tmin(s.t)+180):rs[0];if(r)return {r,k}", "const r=k===0?rs.find(s=>mins<tmin(s.t)+(+s.dur||180)):rs[0];if(r)return {r,k}")
rep("const live=n.k===0&&mins>=tmin(n.r.t);A.textContent=live?'現在應該在開台':(n.k===0?'今晚 ':n.k===1?'明天 ':'週'+DN[n.r.d]+' ')+n.r.t+' 開台';",
    "const tb=n.r.st==='tbd';const live=!tb&&n.k===0&&mins>=tmin(n.r.t);A.textContent=live?'現在應該在開台':(n.k===0?(tb?'今天 ':'今晚 '):n.k===1?'明天 ':'週'+DN[n.r.d]+' ')+(tb?'開台（時間未定）':n.r.t+' 開台');")
rep("SCH.filter(r=>r.d===d&&r.who).sort((a,b)=>tmin(a.t)-tmin(b.t)).forEach(r=>items.push(`${i===0?'今天':i===1?'明天':'週'+DN[r.d]} ${r.t}・",
    "SCH.filter(r=>r.d===d&&r.who&&r.st!=='cancel').sort((a,b)=>tmin(a.t)-tmin(b.t)).forEach(r=>items.push(`${i===0?'今天':i===1?'明天':'週'+DN[r.d]} ${r.st==='tbd'?'時間未定':r.t}・")
rep('</head>', '<style id="fw-sst">.sst{display:inline-block;margin:0 6px 0 0;padding:1px 8px;border-radius:999px;background:#fff3c4;color:#6b4e00;font-size:.8em;font-weight:700;text-decoration:none;vertical-align:middle}.sst.cx{background:#ffd9d9;color:#8a1c1c}.cxl .t,.cxl b{text-decoration:line-through;text-decoration-thickness:2px;color:#9a8b7c}.cxl .sst{text-decoration:none}</style>\n</head>')
# 2026-12-17：黑膠、毛孩照片改用已經存在的 webp 版本（_thumb_400w／_full_1200w），不再載入原始 jpg（單張最大 1MB）
rep('</head>', '<script id="fw-imgjs">\n' + open(os.path.join(here, 'fw-img.js'), encoding='utf-8').read() + '</script>\n</head>')
# 黑膠：唱片櫃格子用 400w；展示台（大）的封套、背面、圓標用 1200w
rep("const back=v=>v.b?`<div class=\"fc bk\" style=\"background-image:url('${esc(v.b)}')\"></div>`",
    "const back=(v,z)=>v.b?`<div class=\"fc bk\" style=\"background-image:url('${esc(fwImg(v.b,z?'f':'t'))}')\"></div>`")
rep("const sleeve=v=>`<div class=\"slv\">${v.f?`<div class=\"fc\" style=\"background-image:url('${esc(v.f)}')\"",
    "const sleeve=(v,z)=>`<div class=\"slv\">${v.f?`<div class=\"fc\" style=\"background-image:url('${esc(fwImg(v.f,z?'f':'t'))}')\"")
rep("封面照片準備中</span></div></div>`}${back(v)}</div>`;", "封面照片準備中</span></div></div>`}${back(v,z)}</div>`;")
rep("${discHtml(v,0)}${sleeve(slvOf(v,0))}</div>", "${discHtml(v,0)}${sleeve(slvOf(v,0),1)}</div>")
rep(".outerHTML=sleeve(slvOf(v,n));", ".outerHTML=sleeve(slvOf(v,n),1);")
rep("background-image:url('${esc(im)}')`:`background-color:", "background-image:url('${esc(fwImg(im,'f'))}')`:`background-color:")
# 搜尋結果的黑膠小卡
rep('<a href="#vinyl" data-fwv="${i}"><img src="${esc(v.f||\'\')}" alt=""', '<a href="#vinyl" data-fwv="${i}"><img ${fwImgA(esc(v.f||\'\'),\'120px\')} alt=""')
# 毛孩：卡片照片、照片牆、日記照片用 srcset；放大檢視用 1200w（載不到退回原圖）
rep('${a?`<img src="${a}" alt="${esc(p.name)}的照片" loading="lazy">`', '${a?`<img ${fwImgA(a,\'(max-width:760px) 92vw, 480px\')} alt="${esc(p.name)}的照片" loading="lazy">`')
rep('${a&&b?`<img class="h2" src="${b}" alt="" loading="lazy">`', '${a&&b?`<img class="h2" ${fwImgA(b,\'(max-width:760px) 92vw, 480px\')} alt="" loading="lazy">`')
rep('<button type="button" data-pw="${j}"><img src="${x.src}"', '<button type="button" data-pw="${j}"><img ${fwImgA(x.src,\'(max-width:760px) 46vw, 260px\')}')
rep('<button type="button" data-dj="${j}" data-dk="${k}"><img src="${u}"', '<button type="button" data-dj="${j}" data-dk="${k}"><img ${fwImgA(u,\'160px\')}')
rep("const lbShow=()=>{const x=LB[LI];if(!x)return;$l('plbi').src=x.src;", "const lbShow=()=>{const x=LB[LI];if(!x)return;const im=$l('plbi');im.onerror=()=>{im.onerror=null;im.src=x.src};im.src=fwImg(x.src,'f');")
# 2026-12-17：🎲 糞作輪盤＋🕸 積灰遊戲榜（#games-roll，fw-roll.js 載入後建立頁面）與 OBS 輪盤（?obs=roll，/obs/roll/）
rep("const GCN={b:", "window.FWG={G,G2,GC,cover};const GCN={b:")
rep("const PG=[...document.querySelectorAll('.page')].map(x=>x.id);", "const PG=[...document.querySelectorAll('.page')].map(x=>x.id);FWG.PG=PG;")
rep('</body>', '<script id="fw-rolljs">\n' + open(os.path.join(here, 'fw-roll.js'), encoding='utf-8').read() + '</script>\n</body>')
rep("dex:['museum','games','games-done','kuso',", "dex:['museum','games','games-done','games-roll','games-tomb','kuso',")
# 2026-12-31：🪦 棄坑墓園（#games-tomb，fw-tomb.js；資料是進度 GP 裡標「棄坑」的，沒有就整頁不出現）
rep('</body>', '<script id="fw-tombjs">\n' + open(os.path.join(here, 'fw-tomb.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-17：首頁「下一場」卡片加開台倒數（每 30 秒更新；時間未定、已經在開台就不顯示）
rep("B.textContent=(whoName(n.r.who)+'：')+n.r.g+'（依週表推算）'};",
    "B.textContent=(whoName(n.r.who)+'：')+n.r.g+'（依週表推算）';"
    "let c=B.parentElement.querySelector('.nxcd');if(tb||live){c&&c.remove();return}"
    "if(!c){c=document.createElement('small');c.className='nxcd';B.after(c)}c.dataset.at=Date.now()+((n.k*1440+tmin(n.r.t))-mins)*60000;nxcd()};"
    "const nxcd=()=>document.querySelectorAll('.nxcd').forEach(c=>{const m=Math.ceil((+c.dataset.at-Date.now())/60000);"
    "c.textContent=(m<=0?'⏱ 開台時間到了！':'⏱ 還有 '+(m>=1440?Math.floor(m/1440)+' 天 ':'')+(m>=60?Math.floor(m%1440/60)+' 小時 ':'')+(m<1440?m%60+' 分':'')).trim()});setInterval(nxcd,30000);")
rep('</head>', '<style id="fw-nxcd">.nxcd{display:block;grid-column:2;margin-top:4px;font-weight:800;font-size:.9em;color:light-dark(#6d28d9,#b9a5ff)}</style>\n</head>')
# 2026-12-17：直播卡片「🎮 正在玩」（對到遊戲收藏館附時數、評論、Steam）＋「📼 過去直播」（streams.json）
rep("const RVM={};RV.forEach(", "window.FWR=RV;const RVM={};RV.forEach(")
rep('</body>', '<script id="fw-livexjs">\n' + open(os.path.join(here, 'fw-livex.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-17：🔎 許願／點歌查詢碼（fw-wishq.js；資料 repo 匯出 WQ：查詢碼雜湊 → [種類, 狀態]）＋🗳 每月投票（fw-vote.js，#vote；資料在 fw-live Worker）
rep('</body>', '<script id="fw-wqdata">\nconst WQ={};\n</script>\n<script id="fw-wishqjs">\n' + open(os.path.join(here, 'fw-wishq.js'), encoding='utf-8').read() + '</script>\n<script id="fw-votejs">\n' + open(os.path.join(here, 'fw-vote.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-17：👤 成員頁（#m/l、#m/n，fw-member.js）＋📄 Media Kit 獨立頁（#mediakit，fw-mkit.js）；交出路由別名 AL 和精華／歌回／追蹤數資料
rep("const AL={buddies:'crew',about:'crew',projects:'crew','games-done':'games',dex:'museum'};", "const AL={buddies:'crew',about:'crew',projects:'crew','games-done':'games',dex:'museum'};FWG.AL=AL;")
rep("{const n=v=>v.toLocaleString('en-US');const wan=", "FWG.D={HL,SG,MK,MK2,span:(...M)=>{const d=M.flatMap(m=>[m?.from,m?.date]).filter(Boolean).sort(),a=d[0],b=d[d.length-1],f=(x,y)=>(y?x.slice(0,4)+'/':'')+ +x.slice(5,7)+'/'+ +x.slice(8,10);return !a?'':a===b?f(a,1):f(a,1)+'–'+f(b,a.slice(0,4)!==b.slice(0,4))}};{const n=v=>v.toLocaleString('en-US');const wan=")
rep('</body>', '<script id="fw-memberjs">\n' + open(os.path.join(here, 'fw-member.js'), encoding='utf-8').read() + '</script>\n<script id="fw-mkitjs">\n' + open(os.path.join(here, 'fw-mkit.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-17：📅 未來 30 天週表。資料匯出 SCH30（後台下週～第 5 週，每列有 date）；這週有預排的日子就換成預排（逐天，不用等匯出，週一自動換）。
# 週表狀態 SCHST 可帶 until（休假／還沒公布的結束日），過了自動恢復成已公布。週表頁加「📅 未來 30 天」（fw-sch30.js）
rep("if(['unpub','off'].includes(SCHST.st))SCH.splice(0,SCH.length,", "\nconst SCH30=[];\n"
    "{const tp=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());const wd=x=>new Date(x+'T00:00:00Z').getUTCDay();"
    "const add=(x,n)=>{const d=new Date(x+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};const mon=add(tp,-((wd(tp)+6)%7)),sun=add(mon,6);"
    "if(SCHST.until&&tp>SCHST.until)SCHST.st='';"
    "const SCHB=SCH.slice();const W=(Array.isArray(SCH30)?SCH30:[]).filter(r=>r&&r.date>=mon&&r.date<=sun);"
    "if(W.length){const rows=[];[1,2,3,4,5,6,0].forEach(d=>{const L=W.filter(r=>wd(r.date)===d);if(L.length)L.forEach(r=>{const o={...r,d};delete o.date;rows.push(o)});else rows.push(...SCH.filter(r=>+r.d===d))});SCH.splice(0,SCH.length,...rows)}"
    "window.FWS=()=>({SCH,SCHB,SCH30,SCHST,MEMS,mon,tp})}\n"
    "if(['unpub','off'].includes(SCHST.st))SCH.splice(0,SCH.length,")
rep('</body>', '<script id="fw-sch30js">\n' + open(os.path.join(here, 'fw-sch30.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-19：🃏 卡牌收藏櫃（#cards，fw-cards.js／fw-cards.css）。資料 repo 匯出 CD（cards 集合），照片在 cards/<id>.jpg
rep('<section class="band page" id="spotify">', '''<section class="band page" id="cards"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">卡牌收藏櫃</h3>
  <p class="lede">伍輪收藏的集換式卡牌。點一張卡拿出來看：移動滑鼠、用手指拖曳或傾斜手機，閃卡會跟著反光；按「↻ 翻面」看背面。</p>
  <div id="cdroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#vinyl">💿 黑膠收藏間</a><a href="#pets">🐾 小夥伴之家</a></nav>', '<a href="#vinyl">💿 黑膠收藏間</a><a href="#cards">🃏 卡牌收藏櫃</a><a href="#pets">🐾 小夥伴之家</a></nav>')
rep('<a href="#vinyl">💿 黑膠收藏間</a><a href="#pets">🐾 小夥伴之家</a></div>', '<a href="#vinyl">💿 黑膠收藏間</a><a href="#cards">🃏 卡牌收藏櫃</a><a href="#pets">🐾 小夥伴之家</a></div>')
rep("'songs','vinyl','pets']};", "'songs','vinyl','cards','pets']};")
rep('</head>', '<style id="fw-cards">\n' + open(os.path.join(here, 'fw-cards.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-cddata">\nconst CD=[];\n</script>\n<script id="fw-cardsjs">\n' + open(os.path.join(here, 'fw-cards.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-19：👗 穿搭大衣櫃（#closet，fw-closet.js／fw-closet.css）。資料 repo 匯出 OF（outfits 集合），照片在 outfits/<id>.jpg
rep('<section class="band page" id="spotify">', '''<section class="band page" id="closet"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">穿搭大衣櫃</h3>
  <p class="lede">ChatGPT 每天幫珞珞搭一套衣服，都掛在這個衣櫃裡。點一套打開來看，每件單品都附上品名，有連結的可以直接去看。</p>
  <div id="ofroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#cards">🃏 卡牌收藏櫃</a><a href="#pets">🐾 小夥伴之家</a></nav>', '<a href="#cards">🃏 卡牌收藏櫃</a><a href="#closet">👗 穿搭大衣櫃</a><a href="#pets">🐾 小夥伴之家</a></nav>')
rep('<a href="#cards">🃏 卡牌收藏櫃</a><a href="#pets">🐾 小夥伴之家</a></div>', '<a href="#cards">🃏 卡牌收藏櫃</a><a href="#closet">👗 穿搭大衣櫃</a><a href="#pets">🐾 小夥伴之家</a></div>')
rep("'songs','vinyl','cards','pets']};", "'songs','vinyl','cards','closet','pets']};")
rep('</head>', '<style id="fw-closet">\n' + open(os.path.join(here, 'fw-closet.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-ofdata">\nconst OF=[];\n</script>\n<script id="fw-closetjs">\n' + open(os.path.join(here, 'fw-closet.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-19：🎙 實況裝備庫（#gear，fw-gear.js／fw-gear.css）。資料 repo 匯出 GR（gear 集合），照片在 gear/<id>.jpg
rep('<section class="band page" id="spotify">', '''<section class="band page" id="gear"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">實況裝備庫</h3>
  <p class="lede">伍輪開台、唱歌、聽黑膠用的器材，還有每台電腦的配備。可以只看珞珞、只看諾琳，或兩人擺在一起比較；點一件看大圖、入手年份和使用心得。</p>
  <div id="gearroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#closet">👗 穿搭大衣櫃</a><a href="#pets">🐾 小夥伴之家</a></nav>', '<a href="#closet">👗 穿搭大衣櫃</a><a href="#gear">🎙 實況裝備庫</a><a href="#pets">🐾 小夥伴之家</a></nav>')
rep('<a href="#closet">👗 穿搭大衣櫃</a><a href="#pets">🐾 小夥伴之家</a></div>', '<a href="#closet">👗 穿搭大衣櫃</a><a href="#gear">🎙 實況裝備庫</a><a href="#pets">🐾 小夥伴之家</a></div>')
rep("'songs','vinyl','cards','closet','pets']};", "'songs','vinyl','cards','closet','gear','pets']};")
rep('</head>', '<style id="fw-gear">\n' + open(os.path.join(here, 'fw-gear.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-grdata">\nconst GR=[];\n</script>\n<script id="fw-gearjs">\n' + open(os.path.join(here, 'fw-gear.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-19：📚 萬象藏書閣（#books，fw-books.js／fw-books.css）。資料 repo 匯出 BK（books 集合），封面在 books/<id>.jpg
rep('<section class="band page" id="spotify">', '''<section class="band page" id="books"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">萬象藏書閣</h3>
  <p class="lede">伍輪最近在讀、讀完和想讀的書。點一本看心得、評分和最喜歡的一句話。</p>
  <div id="bookroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#gear">🎙 實況裝備庫</a><a href="#pets">🐾 小夥伴之家</a></nav>', '<a href="#gear">🎙 實況裝備庫</a><a href="#books">📚 萬象藏書閣</a><a href="#pets">🐾 小夥伴之家</a></nav>')
rep('<a href="#gear">🎙 實況裝備庫</a><a href="#pets">🐾 小夥伴之家</a></div>', '<a href="#gear">🎙 實況裝備庫</a><a href="#books">📚 萬象藏書閣</a><a href="#pets">🐾 小夥伴之家</a></div>')
rep("'songs','vinyl','cards','closet','gear','pets']};", "'songs','vinyl','cards','closet','gear','books','pets']};")
rep('</head>', '<style id="fw-books">\n' + open(os.path.join(here, 'fw-books.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-bkdata">\nconst BK=[];\n</script>\n<script id="fw-booksjs">\n' + open(os.path.join(here, 'fw-books.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-19：🎬 光影放映室（#films，fw-films.js／fw-films.css）。資料 repo 匯出 FM（films 集合），海報在 films/<id>.jpg
rep('<section class="band page" id="spotify">', '''<section class="band page" id="films"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">光影放映室</h3>
  <p class="lede">伍輪看過的動畫、電影、影集和綜藝。片單捲成一捲膠卷，越往右越早看的；點海報看評分和心得，有雷的會先摺起來。</p>
  <div id="filmroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#pets">🐾 小夥伴之家</a></nav>', '<a href="#films">🎬 光影放映室</a><a href="#pets">🐾 小夥伴之家</a></nav>')
rep('<a href="#pets">🐾 小夥伴之家</a></div>', '<a href="#films">🎬 光影放映室</a><a href="#pets">🐾 小夥伴之家</a></div>')
rep("'pets']};", "'films','pets']};")
rep('</head>', '<style id="fw-films">\n' + open(os.path.join(here, 'fw-films.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-fmdata">\nconst FM=[];\n</script>\n<script id="fw-filmsjs">\n' + open(os.path.join(here, 'fw-films.js'), encoding='utf-8').read() + '</script>\n</body>')
# 博物館遊戲（內嵌時）點 1F 影音館的電視：postMessage 帶 film id，切到 #films 後直接打開那一部
rep("location.hash=d.hash;scrollTo({top:0})}", "location.hash=d.hash;scrollTo({top:0});if(d.hash==='#films'&&typeof d.film==='string'&&/^[\\w-]{1,40}$/.test(d.film))setTimeout(()=>window.FWfilms?.open(d.film),120)}")
# 2026-12-19：🎨 異想創意館（#fanart，fw-fanart.js／fw-fanart.css）。資料 repo 匯出 FA（fanart 集合），圖在 fanart/<id>.jpg（上傳時已燒進浮水印）
rep('<section class="band page" id="spotify">', '''<section class="band page" id="fanart"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">異想創意館</h3>
  <p class="lede">觀眾送給伍輪的二創和贈圖，還有委託繪師畫的作品，一幅一幅掛上牆。點畫框看作者的話；作品版權都屬於原作者。</p>
  <div id="artroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#films">🎬 光影放映室</a><a href="#pets">🐾 小夥伴之家</a></nav>', '<a href="#films">🎬 光影放映室</a><a href="#fanart">🎨 異想創意館</a><a href="#pets">🐾 小夥伴之家</a></nav>')
rep('<a href="#films">🎬 光影放映室</a><a href="#pets">🐾 小夥伴之家</a></div>', '<a href="#films">🎬 光影放映室</a><a href="#fanart">🎨 異想創意館</a><a href="#pets">🐾 小夥伴之家</a></div>')
rep("'films','pets']};", "'films','fanart','pets']};")
rep('</head>', '<style id="fw-fanart">\n' + open(os.path.join(here, 'fw-fanart.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-fadata">\nconst FA=[];\n</script>\n<script id="fw-fanartjs">\n' + open(os.path.join(here, 'fw-fanart.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-19：⏳ 伍輪編年表（#timeline，fw-timeline.js／fw-timeline.css）。資料 repo 匯出 TL（timeline 集合），照片在 timeline/<id>.jpg
rep('<section class="band page" id="spotify">', '''<section class="band page" id="timeline"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">伍輪編年表</h3>
  <p class="lede">伍輪的網站和頻道年表。每個里程碑都封進一個標本瓶，依年份埋在不同的地層裡；往下捲就是往過去挖，點瓶子看標本卡。</p>
  <div id="tlroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#fanart">🎨 異想創意館</a><a href="#pets">🐾 小夥伴之家</a></nav>', '<a href="#fanart">🎨 異想創意館</a><a href="#timeline">⏳ 伍輪編年表</a><a href="#pets">🐾 小夥伴之家</a></nav>')
rep('<a href="#fanart">🎨 異想創意館</a><a href="#pets">🐾 小夥伴之家</a></div>', '<a href="#fanart">🎨 異想創意館</a><a href="#timeline">⏳ 伍輪編年表</a><a href="#pets">🐾 小夥伴之家</a></div>')
rep("'fanart','pets']};", "'fanart','timeline','pets']};")
rep('</head>', '<style id="fw-timeline">\n' + open(os.path.join(here, 'fw-timeline.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-tldata">\nconst TL=[];\n</script>\n<script id="fw-timelinejs">\n' + open(os.path.join(here, 'fw-timeline.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-19：Spotify 正在聽更即時：在 #spotify 頁每 15 秒更新、不吃瀏覽器快取（後端另有 10 秒快取）
rep("window.__fwSp=fetch(SPW)", "window.__fwSp=fetch(SPW,{cache:'no-store'})")
rep("??await fetch(SPW);const d=await r.json();", "??await fetch(SPW,{cache:'no-store'});const d=await r.json();")
rep("setInterval(load,60000);load();", "setInterval(load,15000);load();")
# 2026-12-19：💝 特別感謝（#thanks，fw-thanks.js／fw-thanks.css）。資料 repo 匯出 TY（thanks 集合）；Twitch 訂閱者由 fw-live Worker /api/subs 即時提供
rep('<section class="band page" id="spotify">', '''<section class="band page f5" id="thanks"><div class="f5w"><div class="f5s" id="tyroom">
  <p class="fbk"><a href="#fans">← 回粉絲專區</a></p>
  <div class="at f5sign" style="--x:512;--y:92;--w:512;--h:58"><h2>特別感謝</h2></div>
</div></div></section>
<section class="band page" id="spotify">''')
rep('<a href="#wrapped">🎞 年度回顧</a></div></div>', '<a href="#wrapped">🎞 年度回顧</a><a href="#thanks">💝 特別感謝</a></div></div>')
rep('</head>', '<style id="fw-thanks">\n' + open(os.path.join(here, 'fw-thanks.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-tydata">\nconst TY=[];\n</script>\n<script id="fw-thanksjs">\n' + open(os.path.join(here, 'fw-thanks.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-19：🧸 微奢收藏櫃（#toys，fw-toys.js／fw-toys.css）。資料 repo 匯出 TS（toys 集合），照片 toys/<id>.jpg、3D 模型 toys/<id>.glb
rep('<section class="band page" id="spotify">', '''<section class="band page" id="toys"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">微奢收藏櫃</h3>
  <p class="lede">伍輪收藏的盒玩、模型和扭蛋，照系列分開擺。點一件放上玻璃罩展示台，按左右按鈕或拖著轉來看。</p>
  <div id="toyroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#timeline">⏳ 伍輪編年表</a><a href="#pets">🐾 小夥伴之家</a></nav>', '<a href="#timeline">⏳ 伍輪編年表</a><a href="#toys">🧸 微奢收藏櫃</a><a href="#pets">🐾 小夥伴之家</a></nav>')
rep('<a href="#timeline">⏳ 伍輪編年表</a><a href="#pets">🐾 小夥伴之家</a></div>', '<a href="#timeline">⏳ 伍輪編年表</a><a href="#toys">🧸 微奢收藏櫃</a><a href="#pets">🐾 小夥伴之家</a></div>')
rep("'timeline','pets']};", "'timeline','toys','pets']};")
rep('</head>', '<style id="fw-toys">\n' + open(os.path.join(here, 'fw-toys.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-tsdata">\nconst TS=[];\n</script>\n<script id="fw-toysjs">\n' + open(os.path.join(here, 'fw-toys.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-21：📒 卡冊（#cards 的卡冊分頁，fw-binders.js／fw-binders.css）。資料 repo 匯出 CB（binders 集合）；
# CB 要放在 CD 前面，fw-cards.js 跑的時候才知道要不要加卡冊分頁
rep('<script id="fw-cddata">', '<script id="fw-cbdata">\nconst CB=[];\n</script>\n<script id="fw-cddata">')
rep('</head>', '<style id="fw-binders">\n' + open(os.path.join(here, 'fw-binders.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-bindersjs">\n' + open(os.path.join(here, 'fw-binders.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-19：歌回每場加精華連結（fw_sglink.py）
sys.path.insert(0, here); from fw_sglink import FRONT as _SGL
for a, b in _SGL: rep(a, b)
# 2026-12-21：Gemini／ChatGPT 健檢修正
# 新版博物館嵌在 #museum，館內按鈕會要首頁跳到 #games-done、#games-roll 這類有連字號的頁
rep("d.fw==='museum-go'&&/^#[a-z]+$/.test(d.hash)", "d.fw==='museum-go'&&/^#[a-z][a-z0-9-]{0,30}$/.test(d.hash)")
# 這週整週都沒排、後台也沒設狀態 → 當成「週表還沒公布」，不要每天顯示「休」讓人以為整週休假
rep("if(['unpub','off'].includes(SCHST.st))SCH.splice(", "if(!SCHST.st&&!SCH.some(r=>r.who))SCHST.st='unpub';\nif(['unpub','off'].includes(SCHST.st))SCH.splice(")
rep("${r.who?stT(r):'休'}", "${r.who?stT(r):SCHST.st==='unpub'?'未定':'休'}")
# 全站搜尋加入收藏庫（fw-sx.js）：build() 最後跑 window.FWSX 裡的函式加條目；卡牌太多時由 FWSXpost 收成「看全部」
rep("    return L};\n  const IC={'頁面':'🧭',", "    (window.FWSX||[]).forEach(f=>{try{f(add)}catch(e){}});\n    return L};\n  const IC={'卡牌':'🃏','盒玩':'🧸','穿搭':'👗','藏書':'📚','放映室':'🎞','裝備':'🎙','二創':'🎨','年表':'⏳','頁面':'🧭',")
rep(".filter(r=>r.s>=0).sort((a,b)=>b.s-a.s).slice(0,30).map(r=>r.x):", ".filter(r=>r.s>=0).sort((a,b)=>b.s-a.s).map(r=>r.x):")
rep("IDX.filter(x=>x.k==='頁面').slice(0,12);sel=0;", "IDX.filter(x=>x.k==='頁面').slice(0,12);if(q)res=window.FWSXpost?window.FWSXpost(res,$('fwkq').value.trim()):res.slice(0,30);sel=0;")
rep('placeholder="搜尋遊戲、黑膠、歌、精華、動物、頁面…"', 'placeholder="搜尋遊戲、卡牌、收藏、黑膠、歌、精華、頁面…"')
rep('</body>', '<script id="fw-sxjs">\n' + open(os.path.join(here, 'fw-sx.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-22：四份健檢的第一批修正
# 1) 歌回小唱片和黑膠展示台都叫 .disc，樣式互相蓋掉，唱片變成 180px 遮住歌名 → 歌回改叫 .sgrec（不能叫 .sgd：詳情視窗 dialog 已經用了，會被縮成 64px 圓圈）
rep('.disc{grid-row:span 3;', '.sgrec{grid-row:span 3;')
rep('.sc:hover .disc{animation:spin', '.sc:hover .sgrec{animation:spin')
rep('.sc:hover .disc{animation:none}', '.sc:hover .sgrec{animation:none}')
rep('<div class="disc" aria-hidden="true"></div>', '<div class="sgrec" aria-hidden="true"></div>')
# 2) 成就進度條：底色和填色同色，看起來都是滿的
rep('.ach i{flex:1;height:8px;border-radius:99px;background:var(--line);', '.ach i{flex:1;height:8px;border-radius:99px;background:color-mix(in srgb,var(--ink) 20%,transparent);')
# 3) 遊戲標籤：Steam 的敏感標籤不放進前台篩選和卡片
rep("window.FWR=RV;", "[G,G2].forEach(a=>a.forEach(g=>{if(g&&Array.isArray(g.t))g.t=g.t.filter(t=>!['色情內容','裸露'].includes(t))}));window.FWR=RV;")
# 4) 週表整週沒公布／休假：不再列七天「未定」，收成一塊說明加追隨、行事曆按鈕
rep("const renderWeek=()=>{", """const WKX=['unpub','off'].includes(SCHST.st);
const wkNote=()=>`<b>${SCHST.st==='off'?'伍輪這週休假中':'這週的週表還沒公布'}</b><span>${SCHST.st==='off'?'休息一下，很快就回來。':'排好會馬上更新在這裡。先追隨 Twitch 或訂閱行事曆，開台就不會錯過。'}</span><span class="wkb"><a class="btn" href="https://www.twitch.tv/luoluo1030" target="_blank" rel="noopener">追隨珞珞</a><a class="btn" href="https://www.twitch.tv/noreen_cani" target="_blank" rel="noopener">追隨諾琳</a><a class="btn" href="https://calendar.google.com/calendar/r?cid=webcal://luoluo1030.github.io/fifth_wheel_v2/schedule.ics" target="_blank" rel="noopener">📅 訂閱行事曆</a></span>`;
const renderWeek=()=>{if(WKX){document.getElementById('wtabs').hidden=true;document.getElementById('week').innerHTML=`<li class="wkx">${wkNote()}</li>`;return}""")
rep("document.getElementById('mw').innerHTML=days.map(", "document.getElementById('mw').innerHTML=WKX?`<div class=\"wkx\">${wkNote()}</div>`:days.map(")
# 5) 博物館說明跟上新版遊戲（兩層樓、14 間、10 章開寶箱）
rep('走進大廳逛逛：跟館長珞珞、諾琳聊天，調查展品，摸摸小夥伴（豆包很難摸到）。走到門前就能進入四個展館，四館都逛過可以集滿參觀護照。',
    '走進大廳逛逛：兩層樓、14 間展間，跟館長珞珞、諾琳聊天，調查展品，摸摸小夥伴（豆包很難摸到）。每走進一間就蓋一個章，集滿 10 章可以打開大廳的寶箱。')
# 6) 後台入口從導覽列移到頁尾
rep('<a class="adm" href="admin/" target="_blank" rel="noopener" title="伍輪成員專用，需要 GitHub 登入">🔒 後台</a></nav>', '</nav>')
rep('<a class="adm2" href="admin/" target="_blank" rel="noopener" title="伍輪成員專用，需要 GitHub 登入">🔒 後台</a></div>', '</div>')
rep('<footer>© 珞珞・伍輪 Fifth Wheel　遊戲很爛不是我的錯</footer>', '<footer><span>© 珞珞・伍輪 Fifth Wheel　遊戲很爛不是我的錯</span> <a class="ftadm" href="admin/" target="_blank" rel="noopener" title="伍輪成員專用，需要 GitHub 登入">🔒 後台</a></footer>')
# 7) 深色模式的離線標籤、小手機導覽列一行、「今天」不斷行
rep('</head>', """<style id="fw-fix1222">
.lc:not(.on) .st{color:var(--ink)}
.ftadm{display:inline-block;margin-left:12px;padding:6px 10px;color:inherit;font-size:.9em}
.mw .wkx,.week .wkx{grid-column:1/-1;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:18px;text-align:left}
.mw .wkx b,.week .wkx b{font-size:18px}#wtabs[hidden]{display:none}.wkx span{font-size:15px;color:var(--soft)}.wkx .wkb{display:flex;flex-wrap:wrap;gap:8px;margin-top:4px}
.week .d small{white-space:nowrap}
@media(max-width:760px){.week li{grid-template-columns:4.9em 4.2em minmax(0,1fr)}}
@media(max-width:374px){.nav .wrap{gap:8px;padding-left:12px;padding-right:12px}.nav .logo{font-size:17px}.nav .navt{padding:0 10px}}
@media(max-width:339px){.nav .logo{font-size:15px}.nav .navt{font-size:14px}}
.sc .sgrec+*{padding-right:58px}
.ff legend em,.ff label em{color:light-dark(#b3261e,#ff9a90)!important}
.cdtab[aria-selected=true],.cdtab[aria-selected=true] small{color:light-dark(#f6eedd,#1b1410);opacity:1}
.kc:nth-child(-n+3) .rk,.mbp .mbk .tot{color:#1b1410}
.mussoon{margin:0 0 14px;font-size:14px;color:var(--soft)}.mussoon a{margin-left:10px;color:inherit}
.fw-404{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:60;max-width:92vw;padding:12px 18px;border-radius:12px;background:#1b1410;color:#fffaf0;font-weight:700;box-shadow:0 4px 18px #0006}
</style>
</head>""")
# 8) 空展廳收進「籌備中」、打錯網址時提示（fw-tidy.js）
rep('</body>', '<script id="fw-tidyjs">\n' + open(os.path.join(here, 'fw-tidy.js'), encoding='utf-8').read() + '</script>\n</body>')
# ===== 2026-12-22：第二批（外部程式固定版本） =====
# GoatCounter 改用固定版本＋檢查碼，內容被換掉瀏覽器就不執行（檢查碼：goatcounter.com/help/countjs-versions，並和 GitHub 原始檔算出來的一致）。
# Twitch、Spotify、Cloudflare 的程式官方只有「永遠最新版」的網址，沒辦法固定。
rep("s.src='https://gc.zgo.at/count.js';", "s.src='https://gc.zgo.at/count.v5.js';s.crossOrigin='anonymous';s.integrity='sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ';")
# ===== 2026-12-22：第三批（內容與信任） =====
# 1) 頁尾：隱私說明、素材聲明；表單旁邊也放連結（privacy/index.html 是手寫的靜態頁，中英文都在同一頁）
rep('遊戲很爛不是我的錯</span> <a class="ftadm"', '遊戲很爛不是我的錯</span> <a class="ftadm" href="privacy/">隱私說明</a><a class="ftadm" href="privacy/#credits">素材聲明與下架</a><a class="ftadm"')
PV = '<p class="small fwpv"><span>送出前可以看</span> <a href="privacy/">隱私說明</a></p>'
for n in ('wish', 'song'):
    i = s.index(f'<form class="fbox ff" data-form="{n}"'); j = s.index('</form>', i); s = s[:j] + PV + '\n  ' + s[j:]
rep('.sc .sgrec+*{padding-right:58px}', '.sc .sgrec+*{padding-right:58px}\n.fwpv{margin:10px 0 0}')
# 2) 卡牌收藏櫃：說明有些是參考圖
rep('按「↻ 翻面」看背面。</p>\n  <div id="cdroom">', '按「↻ 翻面」看背面。</p>\n  <p class="small">有些卡片用的是網路上的參考圖，不是我們那張卡的實拍。</p>\n  <div id="cdroom">')
# 3) 合作 FAQ 也要翻譯；存檔到上線的時間改成實際的約 3 分鐘
rep('<div id="fw5faq" data-noi18n>', '<div id="fw5faq">')
s = s.replace('存檔後約 1～2 分鐘自動更新', '存檔後約 3 分鐘自動更新')
# 4) Google Search Console 的擁有權驗證（拿掉的話 Google 會取消驗證，請留著）
rep('<title>FIFTH WHEEL 伍輪</title>', '<title>FIFTH WHEEL 伍輪</title>\n<meta name="google-site-verification" content="x2AUwu8Ue3c9V56Q00wptVfNNvtE0s_qiroFLtq5sWI">')
# ===== 2026-12-22：第四批 =====
# 1) 名稱統一：「實況中心」（不再叫直播中心、實況／週表）、「博物館」（不再叫圖鑑庫）
s = s.replace('aria-label="直播中心分頁"', 'aria-label="實況中心分頁"').replace('週表、直播中心與多視角', '週表、實況中心與多視角').replace("x:'遊戲圖鑑、直播中心、", "x:'遊戲圖鑑、實況中心、")
rep('</span>實況／週表<i', '</span>實況中心<i')
rep('</span>圖鑑庫</a>', '</span>博物館</a>')
# 2) 首頁粉絲優先：看板 → 週表 → 來伍輪玩 → 入坑必看 → 社群連結 → 一條合作入口。完整的合作內容搬到自己的頁（#biz，舊連結照常能開）
def cut(sid):
    global s
    i = s.index(f'<section class="band page-home" id="{sid}"'); j = s.index('</section>', i) + len('</section>')
    t = s[i:j]; s = s[:i] + s[j:]; return t
WK = cut('wkblk')
FANB = """<section class="band page-home" id="fanblk" aria-labelledby="fanbt"><div class="wrap">
  <h2 id="fanbt">來伍輪玩</h2>
  <div class="fbg">""" + ''.join(f'<a href="#{h}"><span aria-hidden="true">{e}</span><b>{t}</b><small>{x}</small></a>' for h, e, t, x in (
    ('museum', '🏛', '逛博物館', '兩層樓的像素小遊戲，蓋章開寶箱'), ('ask', '💌', '匿名提問箱', '想問什麼都可以，開台時回答'),
    ('wishform', '🎮', '推薦糞作', '越爛越好，我們開台玩給你看'), ('songform', '🎤', '我想聽這首', '點一首歌給歌回'),
    ('games-roll', '🎲', '糞作輪盤', '不知道玩什麼就轉一下'), ('fans', '🎟', '粉絲專區', '粉絲護照、隨機小問答和小遊戲'))) + """</div>
</div></section>"""
i = s.index('<section class="band page-home" id="intro"'); s = s[:i] + WK + '\n\n' + FANB + '\n\n' + s[i:]
rep('<section class="band page-home" id="biz">', '<section class="band page" id="biz">')
i = s.index('<section class="links band page-home" id="links">'); j = s.index('</section>', i) + len('</section>')
s = s[:j] + """

<section class="page-home bizgo" id="bizgo" aria-labelledby="bizgot"><div class="wrap">
  <div><h2 id="bizgot">想找伍輪合作？</h2><p>遊戲業配、產品業配、聯動都歡迎。</p></div>
  <p class="bga"><a class="btn p" href="#biz">看合作方式</a><a class="btn" href="#mediakit">📄 Media Kit</a></p>
</div></section>""" + s[j:]
# 後台「前台排版」的區塊順序：多了 fanblk；biz 現在指首頁那條合作入口（bizgo）
rep("const B=['annsec','home','intro','wkblk','biz','links'],hide=Array.isArray(T.hide)?T.hide.filter(x=>B.includes(x)):[];",
    "const B=['annsec','home','wkblk','fanblk','intro','links','bizgo'],BM=a=>a.map(x=>x==='biz'?'bizgo':x).filter(x=>B.includes(x)),hide=Array.isArray(T.hide)?BM(T.hide):[];")
rep("new Set(T.o.filter(x=>B.includes(x)))", "new Set(BM(T.o))")
rep('</head>', """<style id="fw-home4">
.fbg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:16px}
.fbg a{display:grid;grid-template-columns:auto minmax(0,1fr);column-gap:14px;align-items:center;padding:16px;border:2px solid var(--line);border-radius:16px;background:var(--card);color:var(--ink);text-decoration:none}
.fbg a:hover{box-shadow:4px 4px 0 var(--line)}.fbg span{grid-row:span 2;font-size:32px;line-height:1}.fbg b{font-size:18px;line-height:1.35}.fbg small{font-size:14px;line-height:1.45;color:var(--soft)}
.bizgo{padding-block:28px;padding-inline:max(5vw,16px)}.bizgo .wrap{align-items:center;justify-content:space-between;gap:14px 24px;flex-wrap:wrap}.bizgo.on .wrap{display:flex}
.bizgo h2{font-size:24px;margin:0}.bizgo p{margin:4px 0 0}.bizgo .bga{display:flex;gap:10px;flex-wrap:wrap;margin:0}
@media(max-width:900px){.fbg{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.fbg{gap:10px}.fbg a{grid-template-columns:minmax(0,1fr);row-gap:4px;padding:14px;align-content:start}.fbg span{grid-row:auto;font-size:28px}}
</style>
</head>""")
# ===== 2026-12-23：第二輪健檢 A 組 =====
# 1) 375～389px 的手機（iPhone SE、mini）載入網路字型後導覽列會折成兩行：縮小規則放寬到 389px
rep('@media(max-width:374px){.nav .wrap{gap:8px;', '@media(max-width:389px){.nav .wrap{gap:8px;')
# 2) 頁面大標題也叫「實況中心」
assert s.count('<h2>直播中心</h2>') == 4; s = s.replace('<h2>直播中心</h2>', '<h2>實況中心</h2>')
rep('伍輪官網的直播中心</a>', '伍輪官網的實況中心</a>')
# 3) Spotify 其實每 15 秒更新
rep('最近聽過的 10 首。每分鐘自動更新。', '最近聽過的 10 首。打開這頁時每 15 秒自動更新。')
# 4) 歌曲標籤：後台把好幾個 #標籤 貼在同一格時，拆成一個一個
rep("const L=Array.isArray(SG)?SG.filter(x=>x&&x.t):[];const LC=", "const L=Array.isArray(SG)?SG.filter(x=>x&&x.t).map(x=>({...x,g:(x.g||[]).flatMap(t=>String(t).split(/\\s+(?=[#＃])/)).map(t=>t.trim()).filter(Boolean)})):[];const LC=")
# 5) 音效按鈕只有圖示，朗讀時要有名字
s = s.replace('data-sfx aria-pressed="false" title="開啟介面音效"', 'data-sfx aria-pressed="false" aria-label="介面音效" title="開啟介面音效"')
# ===== 2026-12-23：第二輪健檢 C 組 =====
# 1) 推薦糞作、糞作推坑、點歌改由 fw-live Worker 代送，Google 真的收下才說「收到了」；Worker 連不上才用原本的隱藏 iframe，並說明無法確認
i = s.index("      const nm='fwif'+(++n);const ifr=document.createElement('iframe');"); j = s.index("      out.submit()})})}", i) + len("      out.submit()})})}")
assert s.count("const nm='fwif'+(++n);") == 1 and j - i < 2600, j - i
s = s[:i] + open(os.path.join(here, 'fw-send.js'), encoding='utf-8').read().rstrip('\n') + s[j:]
# 2) 鍵盤與朗讀：跳到主要內容、換頁後把焦點移到新頁面的大標、每頁一個第一層標題（fw-a11y.js）
rep('<body>\n', '<body>\n<a class="fwskip" href="#main">跳到主要內容</a>\n'); rep('<main>', '<main id="main" tabindex="-1">')
rep('</head>', '<style id="fw-a11ycss">.fwskip{position:fixed;left:12px;top:-80px;z-index:100;padding:12px 18px;border:2px solid #1b1410;border-radius:12px;background:#fff;color:#1b1410;font-weight:800;text-decoration:none}.fwskip:focus{top:10px;outline:3px solid #9146ff;outline-offset:2px}main:focus,[data-fwh]:focus{outline:none}</style>\n</head>')
rep('</body>', '<script id="fw-a11yjs">\n' + open(os.path.join(here, 'fw-a11y.js'), encoding='utf-8').read() + '</script>\n</body>')
# ===== 2026-12-23：複評快速補分 =====
# 1) 結構化資料（JSON-LD）：讓搜尋引擎知道伍輪是誰、兩位成員各是誰、官方帳號有哪些（只放網站上已經公開的內容）
def ld(site):
    import json
    same = {'luo': ['https://www.twitch.tv/luoluo1030', 'https://www.youtube.com/@luoluo1030', 'https://x.com/luoluo1030', 'https://www.instagram.com/168._.luo/', 'https://www.dcard.tw/@luoluo1030'],
            'nor': ['https://www.twitch.tv/noreen_cani', 'https://www.youtube.com/@NoreenCani', 'https://x.com/Noreen_Cani']}
    who = lambda k, n, alt, d: {'@type': 'Person', '@id': site + '#' + k, 'name': n, 'alternateName': alt, 'jobTitle': 'Twitch 實況主', 'description': d,
                                'memberOf': {'@id': site + '#org'}, 'url': same[k][0], 'sameAs': same[k]}
    g = [{'@type': 'Organization', '@id': site + '#org', 'name': 'FIFTH WHEEL 伍輪', 'alternateName': ['伍輪', 'Fifth Wheel'], 'url': site, 'logo': site + 'icon-512.png', 'image': site + 'og.png',
          'description': '珞珞（猩猩）和諾琳（大狼）的 Twitch 實況團體。', 'member': [{'@id': site + '#luo'}, {'@id': site + '#nor'}], 'sameAs': same['luo'][:1] + same['nor'][:1]},
         who('luo', '珞珞', ['Luoluo', 'luoluo1030'], '伍輪的猩猩，主要玩糞作和模擬遊戲。'),
         who('nor', '諾琳', ['Noreen', 'noreen_cani'], '伍輪的大狼，主要是歌回和雙人遊戲。'),
         {'@type': 'WebSite', '@id': site + '#website', 'url': site, 'name': 'FIFTH WHEEL 伍輪', 'inLanguage': ['zh-Hant', 'en'], 'publisher': {'@id': site + '#org'}}]
    return '<script type="application/ld+json" id="fw-ld">' + json.dumps({'@context': 'https://schema.org', '@graph': g}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + '</script>\n'
rep('</head>', ld('https://luoluo1030.github.io/fifth_wheel_v2/') + '</head>')
# 2) 實況中心的 Twitch 播放器、黑膠頁的 Spotify 播放器：點了才載入（沒點就不會連到 Twitch、Spotify）
rep("const chat={};let st={},ok=null;", "const chat={},play={};let st={},ok=null;")
rep("""<div class="lvp"><iframe src="https://player.twitch.tv/?channel=${c.c}&parent=${H}&muted=true&autoplay=true" allowfullscreen title="${esc(c.n)} 的 Twitch 直播"></iframe></div>""",
    """<div class="lvp">${play[c.c]?lvpf(c):`<button class="fwpl" type="button" data-lvplay="${c.c}">${src?`<img src="${src}" alt="">`:''}<span class="fwpb"><b>▶ 在這裡看直播</b><small>${esc(c.n)}・點了才會連到 Twitch</small></span></button>`}</div>""")
rep("  const card=c=>{const up=st[c.c];const live=!!up&&vis();", """  const lvpf=c=>`<iframe src="https://player.twitch.tv/?channel=${c.c}&parent=${H}&muted=true&autoplay=true" allow="autoplay; fullscreen" allowfullscreen title="${esc(c.n)} 的 Twitch 直播"></iframe>`;
  const card=c=>{const up=st[c.c];const live=!!up&&vis();""")
rep("  box.addEventListener('click',e=>{const b=e.target.closest('[data-chat]');if(!b)return;", """  box.addEventListener('click',e=>{const v=e.target.closest('[data-lvplay]');if(v){const c=CH.find(x=>x.c===v.dataset.lvplay),p=v.parentElement;play[c.c]=1;p.innerHTML=lvpf(c);const f=p.firstElementChild;f.tabIndex=0;f.focus();return}
    const b=e.target.closest('[data-chat]');if(!b)return;""")
rep("""`<iframe class="vsp" title="Spotify 試聽：${esc(v.t)}" src="https://open.spotify.com/embed/${id}?utm_source=generator" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`""",
    """`<button class="fwpl vsp" type="button" data-spplay="${esc(id)}" data-t="${esc(v.t)}"><span class="fwpb"><b>▶ 用 Spotify 試聽</b><small>點了才會連到 Spotify</small></span></button>`""")
rep('</body>', """<script id="fw-spplayjs">
/* 黑膠頁：點了才放進 Spotify 播放器（fw-vcrk.js 看到 iframe 會自動接上黑膠底噪） */
document.addEventListener('click',e=>{const b=e.target.closest('[data-spplay]');if(!b)return;const f=document.createElement('iframe');f.className='vsp';f.title='Spotify 試聽：'+b.dataset.t;
  f.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';f.src='https://open.spotify.com/embed/'+b.dataset.spplay+'?utm_source=generator';b.replaceWith(f);f.focus()});
</script>
</body>""")
rep('</head>', """<style id="fw-plcss">
.fwpl{display:grid;place-items:center;width:100%;padding:16px;border:0;background:#0e0e10;color:#fff;font:inherit;cursor:pointer;text-align:center}
.lvp .fwpl{position:absolute;inset:0;height:100%}.fwpl.vsp{height:152px;border:2px solid var(--line);background:#121212}
.fwpl img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.28}
.fwpb{position:relative;display:grid;gap:4px;padding:12px 22px;border-radius:14px;background:#6d28d9}.fwpb b{font-size:18px}.fwpb small{font-size:14px}
.fwpl:hover .fwpb{background:#5b21b6}.fwpl:focus-visible{outline:3px solid #9146ff;outline-offset:-5px}
</style>
</head>""")
# 3) 太小的字：9～11px 一律拉到 12px（font-size:9px 是圖片載不到時的替代文字，黑膠圓標跟著唱片縮放，都不動）
def small(m):
    c = m[0]
    c = _re.sub(r'font-size:1[01]px', 'font-size:12px', c)
    c = _re.sub(r'(font:\d+ )1[01]px', r'\g<1>12px', c)
    return _re.sub(r'font-size:clamp\(1[01]px,', 'font-size:clamp(12px,', c)
s = _re.sub(r'<style[^>]*>.*?</style>', small, s, flags=_re.S)
# ===== 2026-12-23：重要頁面有自己的網址（about/、schedule/…，由 tools/phase6/gen_pages.py 產生） =====
# 頁尾放直達連結；正在看的頁面有自己的網址時，多一顆「分享這一頁」（分享 #頁面 只會看到首頁的預覽，分享真網址才有那一頁的標題和圖）
REAL = [('about', '關於伍輪'), ('schedule', '開台週表'), ('games', '遊戲收藏'), ('kuso', '糞作鑑定'), ('vinyl', '黑膠收藏'), ('cards', '卡牌收藏'), ('songs', '歌回典藏'), ('mediakit', 'Media Kit')]
rep('<footer>', '<footer><nav class="ftnav" aria-label="各頁網址">' + ''.join(f'<a href="{d}/">{n}</a>' for d, n in REAL) + '<button type="button" id="ftshare" hidden>🔗 分享這一頁</button></nav>')
rep('</head>', '<style id="fw-ftcss">\n' + open(os.path.join(here, 'fw-footer.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', """<script id="fw-ftjs">
{const b=document.getElementById('ftshare'),R={crew:'about',schedule:'schedule',games:'games',kuso:'kuso',vinyl:'vinyl',cards:'cards',songs:'songs',mediakit:'mediakit'};
  const at=()=>{const h=location.hash.slice(1);return R[h]||R[FWG.AL[h]]||''};
  const show=()=>{b.hidden=!at();b.textContent='🔗 分享這一頁'};addEventListener('hashchange',show);show();
  b.addEventListener('click',async()=>{const url=new URL(at()+'/',document.baseURI.split(/[?#]/)[0]).href;
    if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({title:document.title,url})}catch(e){}return}
    try{await navigator.clipboard.writeText(url);b.textContent='✅ 網址已複製'}catch(e){prompt('這頁的網址',url)}})}
</script>
</body>""")
# ===== 2026-12-23：收尾 =====
# 展廳底部的「上一間／下一間」：順序跟著博物館選單（fw-tidy.js 拿掉的空展廳會自動跳過），頭尾接回大廳
rep('</body>', """<script id="fw-hallnav">
{const A=FWG.HALLS.filter(([h])=>h!=='museum'),open=h=>!!document.querySelector(`#ddm3 a[href="#${h}"]`),L=A.filter(([h])=>open(h));
  // 籌備中的展間不排進上一間／下一間，但自己的頁面也有導覽（接到前後最近的展間）；遊戲收藏館的兩個分頁，上一間是遊戲收藏館
  const put=(h,p,x)=>{const s=document.getElementById(h);if(!s||!s.classList.contains('page')||!p||!x)return;
    const n=document.createElement('nav');n.className='wrap hallnav';n.setAttribute('aria-label','展間導覽');
    n.innerHTML=[['上一間',p],['',['museum','🏛 回博物館大廳']],['下一間',x]].map(([t,x])=>`<a href="#${x[0]}"${t?'':' class="hall0"'}>${t?`<small>${t}</small>`:''}<b>${x[1]}</b></a>`).join('');s.append(n)};
  const near=(i,d)=>{for(let k=1;k<=A.length;k++){const x=A[(i+d*k+A.length*k)%A.length];if(open(x[0]))return x}};
  A.forEach(([h],i)=>put(h,near(i,-1),near(i,1)));
  const g=A.findIndex(([h])=>h==='games');['kuso','games-roll','games-tomb'].forEach(h=>put(h,A[g],near(g,1)))}
</script>
</body>""")
rep('</head>', '<style id="fw-endcss">.hallnav{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;margin-top:34px}.hallnav .hall0{align-content:center;text-align:center}@media (max-width:760px){.hallnav{grid-template-columns:1fr 1fr}.hallnav .hall0{grid-column:1/-1;order:3}}.hallnav a{display:grid;gap:2px;padding:12px 16px;border:2px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);text-decoration:none}.hallnav a:last-child{text-align:right}.hallnav a:hover{background:var(--ban);color:var(--banI)}.hallnav small{font-size:14px}.hallnav b{font-size:17px}.ts-no3d{display:block;font-size:14px;margin-top:6px}</style>\n</head>')
# ===== 2026-12-23：🛒 館長想入手（#want，fw-want.js／fw-wantroom.css）=====
# 資料 repo 匯出 WT（want 集合），照片 want/<id>.jpg；博物館珍品館的許願櫃讀同一份 want/wt.json
rep('<section class="band page" id="spotify">', '''<section class="band page" id="want"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">館長想入手</h3>
  <p class="lede">館長最近看上的東西，還沒收進博物館。入手之後會蓋上「已入手」。</p>
  <div id="wantroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#toys">🧸 微奢收藏櫃</a>', '<a href="#toys">🧸 微奢收藏櫃</a><a href="#want">🛒 館長想入手</a>', 2)
rep("'timeline','toys','pets']};", "'timeline','toys','want','pets']};")
# 要放在 fw-tidy.js 前面：空清單時它才知道要收進「籌備中」
rep('<script id="fw-tidyjs">', '<script id="fw-wtdata">\nconst WT=[];\n</script>\n<script id="fw-wantjs">\n' + open(os.path.join(here, 'fw-want.js'), encoding='utf-8').read() + '</script>\n<script id="fw-tidyjs">')
rep("const IC={'卡牌':'🃏',", "const IC={'想入手':'🛒','卡牌':'🃏',")
# ===== 2026-12-26：🧁 美食藏寶櫃（#treasure，fw-treasure.js／fw-treasureroom.css）=====
# 資料 repo 匯出 EA（eats 集合），照片 eats/<id>.jpg。造型是彎玻璃甜點櫃（珞珞給的參考圖）：上層飲料、下層美食、櫃台下開放架放餐廳菜單卡
rep('<section class="band page" id="spotify">', '''<section class="band page" id="treasure"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 class="rm-t">美食藏寶櫃</h3>
  <p class="lede">珞珞和諾琳私心推薦的飲料、甜點和餐廳，全部擺進這座甜點櫃。點一樣東西看店家收據卡：怎麼點、好吃在哪、店在哪一區。</p>
  <div id="trroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#want">🛒 館長想入手</a>', '<a href="#want">🛒 館長想入手</a><a href="#treasure">🧁 美食藏寶櫃</a>', 2)
rep("'timeline','toys','want','pets']};", "'timeline','toys','want','treasure','pets']};")
rep('<script id="fw-tidyjs">', '<script id="fw-eadata">\nconst EA=[];\n</script>\n<script id="fw-treasurejs">\n' + open(os.path.join(here, 'fw-treasure.js'), encoding='utf-8').read() + '</script>\n<script id="fw-tidyjs">')
# ===== 2027-01-01：📌 定格海報牆（#posters，fw-posters.js／fw-postersroom.css）=====
# 資料 repo 匯出 PO（posters 集合），照片 posters/<id>.jpg。造型是老街轉角的紅磚牆，海報用紙膠帶貼著；有背面照的可以翻面
rep('<section class="band page" id="spotify">', '''<section class="band page" id="posters"><div class="wrap">
  <h2>博物館</h2>
  <hr class="mdiv">
  <h3 class="rm-t">定格海報牆</h3>
  <p class="lede">老街轉角的磚牆，貼著珞珞和諾琳收藏的海報。點一張看大圖和入手故事。</p>
  <div id="poroom"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#fanart">🎨 異想創意館</a>', '<a href="#fanart">🎨 異想創意館</a><a href="#posters">📌 定格海報牆</a>', 2)
rep("'fanart','timeline',", "'fanart','posters','timeline',")
rep('<script id="fw-tidyjs">', '<script id="fw-podata">\nconst PO=[];\n</script>\n<script id="fw-paperenginejs">\n' + open(os.path.join(here, 'fw-paper-engine.js'), encoding='utf-8').read() + '</script>\n<script id="fw-postersjs">\n' + open(os.path.join(here, 'fw-posters.js'), encoding='utf-8').read() + '</script>\n<script id="fw-tidyjs">')
rep("const IC={'想入手':'🛒',", "const IC={'想入手':'🛒','海報':'📌',")
# ===== 2026-12-25：推出前健檢 =====
# Discord 邀請連結只寫在這裡，換連結改這一行就好（週表、社群連結、粉絲專區三處一起換）
DISCORD = 'https://discord.gg/QuZtyZVXHB'
rep('https://discord.gg/fifthwheel', DISCORD, 3)
# 「今年玩過」跟著台北時間的年份走（原本寫死 2026）
rep("g=>g.last>='2026-01-01'", "g=>g.last>=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric'}).format(new Date())")
# 手機上「珞珞／諾琳」這排按鈕放不下就換行，不要把字擠成直排；「我的投稿進度」和上面的卡片留間距、輸入框跟其他表單一樣
rep('</head>', '<style id="fw-fix1225">.gwho{flex-wrap:wrap}.gwho .chip{white-space:nowrap}/* 唱片轉動時四個角會超出手機螢幕，讓整頁能左右晃 */#vinyl{overflow-x:clip}#wq{margin-top:26px}#wq input{font:16px "Noto Sans TC",sans-serif;padding:10px 14px;border:2px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);box-sizing:border-box}</style>\n</head>')
# ===== 2026-12-25：🪪 館員工作證 =====
# 資料 repo 匯出 CR（crew 集合）；fw-crew.js 把「關於伍輪」兩張介紹卡換成後台的內容，要在 fw-member.js 前面。
# fw-badge.js 是工作證卡片（和博物館共用），成員頁打開時才讀 museum-crew.json
rep('<script id="fw-memberjs">', '<script id="fw-crdata">\nconst CR=[];\n</script>\n<script id="fw-crewjs">\n' + open(os.path.join(here, 'fw-crew.js'), encoding='utf-8').read() + '</script>\n<script id="fw-badgejs">\n' + open(os.path.join(here, 'fw-badge.js'), encoding='utf-8').read() + '</script>\n<script id="fw-memberjs">')
# ===== 2026-12-25：博物館 UI/UX 報告（19 項修正）=====
FLIP = '<svg class="fwfl" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>'
rep('data-v="flip">↻ 翻面</button>', 'data-v="flip">' + FLIP + '翻面</button>')
rep('data-side>↻ 翻到 B 面</button>', 'data-side>' + FLIP + '翻到 B 面</button>')
rep("sb.textContent='↻ 翻到 '+(side?s1:s2)+' 面'", "sb.innerHTML='" + FLIP + "翻到 '+(side?s1:s2)+' 面'")
rep('按「↻ 翻面」', '按「翻面」')
# 換頁：舊頁先淡出再換新頁；導覽列和手機底部選單不跟著閃
rep("window.addEventListener('hashchange',()=>FW.vt(go));", "window.addEventListener('hashchange',()=>FW.vt(go,1));")
# 糞作輪盤頁：上方「博物館」選單也要亮；通關神作：直接捲到篩選和清單
rep("id==='kuso'?'games':id)", "id==='kuso'||id==='games-roll'||id==='games-tomb'?'games':id)")
rep("scrollIntoView();else window.scrollTo(0,0)};", "scrollIntoView();else if(h==='games-done')document.getElementById('chips').scrollIntoView({behavior:'instant'});else window.scrollTo(0,0)};")
# 博物館大廳：遊戲框一有畫面就收掉「載入中」（原本要等所有圖片都下載完）
rep("if(d.fw==='museum-h'&&d.h>200)f.style.height=Math.ceil(d.h)+'px';", "if(d.fw==='museum-h'&&d.h>200){f.style.height=Math.ceil(d.h)+'px';document.getElementById('musw')?.remove()}")
# 黑膠輪播：頭尾相連（2027-01-02）。第一張（最新的）放中間；軌道很長，離中間最遠的封套會換到另一邊接上，往哪邊轉兩側都有唱片。
# 位置 p（可以有小數）＝第 p 格在正中間，捲動距離就是 p×step；ZERO 是中央那一圈的起點，停下來後偏太遠就移回中央（畫面不變）。
# 吸附點放在不會動的 .vtk 格子上；放在封套上的話，封套換邊時瀏覽器會跟著跳過去
rep("cards=[...sh.children];let cur=0,raf=0;", """cards=[...sh.children],N=L.length,ZERO=N*3,tk=sh.appendChild(document.createElement('div'));let cur=0,raf=0,step=0,cw=1,vw=0,touch=0;tk.className='vtk';tk.setAttribute('aria-hidden','true');tk.innerHTML='<i></i>'.repeat(ZERO*2+1);
  const meas=()=>{if(sh.clientWidth===vw)return;vw=sh.clientWidth;if(!vw){step=0;return}cw=parseFloat(getComputedStyle(cards[0]).width);step=cw+(parseFloat(getComputedStyle(sh).columnGap)||0);tk.style.cssText=`--cw:${cw}px;gap:${step-cw}px;padding:0 ${(vw-cw)/2}px`};
  for(const[t,v]of[['touchstart',1],['touchend',0],['touchcancel',0]])sh.addEventListener(t,()=>{touch=v},{passive:true});""")
rep("const tilt=()=>{raf=0;const c=sh.scrollLeft+sh.clientWidth/2;let best=0,bd=1e9;cards.forEach((el,i)=>{const m=el.offsetLeft+el.offsetWidth/2,d=(m-c)/el.offsetWidth;", "const tilt=()=>{raf=0;meas();if(!step)return;const p=sh.scrollLeft/step;let best=0,bd=1e9;cards.forEach((el,i)=>{const t=Math.round((p-i)/N)*N,d=(i+t-p)*step/cw;el.style.left=t*step+'px';")
rep("tilt.t=setTimeout(()=>{if(cur!==shown&&dx===null)open(cur)},260)", "tilt.t=setTimeout(()=>{if(dx!==null)return;if(!touch&&Math.abs(sh.scrollLeft/step-ZERO)>N)go(cur,1);if(cur!==shown)open(cur)},260)")
rep("const go=i=>{i=Math.max(0,Math.min(L.length-1,i));const el=cards[i];sh.scrollTo({left:el.offsetLeft+el.offsetWidth/2-sh.clientWidth/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};", "const go=(i,now)=>{meas();i=(i+N)%N;const p=now?ZERO+i:i+Math.round((sh.scrollLeft/step-i)/N)*N;sh.scrollTo({left:p*step,behavior:now||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})};")
# 從別的展館、搜尋、測驗打開指定唱片（2026-12-31）：以前是模擬點擊，唱片不在正中間時只會捲過去、開到別張
rep("const once=()=>{if(location.hash==='#vinyl'){setTimeout(()=>{tilt();go(0)},60)}}", "let want=-1;const show=()=>{const i=want;want=-1;if(i>=0)open(i);go(Math.max(0,i),1);if(i<0||sh.clientWidth)tilt()};\n  window.FWvinylAt=v=>{want=L.indexOf(v);if(want<0)return;if(location.hash==='#vinyl')show();else location.hash='#vinyl'};\n  const once=()=>{if(location.hash==='#vinyl'){setTimeout(show,60)}}")
# 黑膠的九宮格按鈕：整顆都能點
rep("${it.k==='g'?'<span class=\"a\">", "${it.k==='g'||it.k==='v'?'<span class=\"a\">")
rep("img:v.f||''})+' 收進我的九宮格';", "img:v.f||''});")
rep('</head>', '''<style id="fw-uiux">
.fwfl{width:1.05em;height:1.05em;margin-right:.35em;vertical-align:-.16em;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
html.fwpg::view-transition{background:var(--bg)}
html.fwpg::view-transition-old(root){animation:fwout .09s ease-in both;mix-blend-mode:normal}
html.fwpg::view-transition-new(root){animation:fwin .16s ease-out .09s both;mix-blend-mode:normal}
html.fwpg .nav{view-transition-name:fwnav}html.fwpg #fwtab{view-transition-name:fwtab}
@keyframes fwout{to{opacity:0}}@keyframes fwin{from{opacity:0}}
#chips{scroll-margin-top:84px}
#kusoform{max-width:680px}
#ptg{grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}
.fw-gpv .fw-gpb{padding:4px 14px 4px 10px;min-height:44px;box-shadow:3px 3px 0 var(--line)}
</style>
</head>''')
# ===== 2026-12-25：展間佈景（石牆、展示櫃、書架）：遊戲收藏館、黑膠收藏間 =====
# 架上只放封面和名牌，其他資料點開才看；搜尋、篩選、評論、九宮格都沿用原本的程式。圖在 assets/museum/
def room(h):   # 展間共用佈景：木樑、常春藤、頁尾圖示和地板（黑膠、遊戲……要套用的頁面都加進 ROOMS）
    global s
    a = f'<section class="band page" id="{h}"><div class="wrap">'; assert s.count(a) == 1, h
    i = s.index(a); j = s.index('</section>', i); assert s[j-6:j] == '</div>', h
    s = s[:i] + f'<section class="band page rm-room" id="{h}"><div class="rm-beam" aria-hidden="true"></div><div class="rm-ivy l" aria-hidden="true"></div><div class="rm-ivy r" aria-hidden="true"></div><div class="wrap">' + s[i+len(a):j] + '<div class="wrap rm-go"><h3 class="rm-s">去別間逛逛</h3><nav class="rm-halls" aria-label="所有展間"></nav></div><div class="rm-floor" aria-hidden="true"></div>' + s[j:]
ROOMS = ['games', 'vinyl', 'songs', 'cards', 'closet', 'gear', 'timeline', 'toys', 'want', 'treasure', 'films', 'books', 'fanart', 'posters', 'museum', 'kuso', 'pets', 'petp']
rep('<div class="wrap" id="ptd"></div></section>', '<div class="wrap"><div id="ptd"></div></div></section>')
for h in ROOMS: room(h)
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 10px">遊戲收藏館</h3>', '<h3 class="rm-t">遊戲收藏館</h3>')
rep('<h3 style="font-size:20px;margin-bottom:10px" id="grt">', '<h3 class="rm-s" id="grt">')
rep('  <div class="recent" id="recent"></div>\n', '  <div class="rm-cq"><div class="rm-lamps" aria-hidden="true"><i></i><i></i><i></i></div><div class="rm-cab"><div class="recent" id="recent"></div></div></div>\n  <h3 class="rm-s">整面遊戲架</h3>\n')
rep('  <div class="grid" id="grid"></div>\n', '  <div class="rm-cq rm-book"><div class="rm-cab"><div class="rm-sh"><div class="grid" id="grid"></div></div></div></div>\n')
rep("window.FWG={G,G2,GC,cover};", """window.FWG={G,G2,GC,cover};
// 架上的名牌和小標（共同遊戲庫兩個人的時數並排）
FWG.lab=g=>{const w=m=>m==null?'沒有':m?hr(m):'還沒玩';const f=(rvOf(g)?'<i>有評論</i>':'')+(g.a&&g.a[1]&&g.a[0]===g.a[1]?'<i class="a">全成就</i>':'');
  return `${f?`<span class="rm-fl">${f}</span>`:''}<button type="button" class="rm-lab" aria-haspopup="dialog"><b>${esc(g.n)}</b><small>${g.own?`<span>🦍 ${w(g.hl)}</span><span>🐺 ${w(g.hn)}</span>`:w(g.h)}</small></button>`};""")
rep(""".slice(0,3).map(g=>`<div class="rc">${cover(g)}<small>${g.w?'近兩週玩了 '+hr(g.w):'最近遊玩 '+fmt(g.last)}</small><b>${esc(g.n)}</b><span>總計 ${hr(g.h)}</span></div>`)""",
    """.slice(0,3).map(g=>`<div class="rc" data-id="${g.id}">${cover(g)}<button type="button" class="rm-lab" aria-haspopup="dialog"><b>${esc(g.n)}</b><small>${g.w?'近兩週玩了 '+hr(g.w):g.last?'最近遊玩 '+fmt(g.last):''}</small><small>總計 ${hr(g.h)}</small></button></div>`)""")
rep('list.slice(0,LIM).map(g=>`<article class="g">${cover(g)}<b>', 'list.slice(0,LIM).map(FWG.card=g=>`<article class="g" data-id="${g.id}">${cover(g)}${FWG.lab(g)}<b>')
# 黑膠收藏間：輪播、翻面、試聽都不變，封套改放進點唱機的玻璃窗，下面是長層板和說明紙
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">黑膠收藏間</h3>', '<h3 class="rm-t">黑膠收藏間</h3>')
rep('box.innerHTML=`<div class="vshelf" id="vsh">', 'box.innerHTML=`<div class="jk"><div class="rm-rack"><div class="vshelf" id="vsh">')
rep("""</div></button>`).join('')}</div>\n    <div class="vctl">""", """</div></button>`).join('')}</div></div>\n    <div class="vctl">""")
rep("""aria-label="下一張">›</button></div><div id="vdet"></div>`;""", """aria-label="下一張">›</button></div></div><div id="vdet"></div>`;""")
rep("""${sleeve(slvOf(v,0),1)}</div>\n""", """${sleeve(slvOf(v,0),1)}</div><div class="rm-ledge" aria-hidden="true"><i class="p1"></i><i class="p2"></i><i class="p3"></i><i class="p4"></i></div>\n""")
rep('<div class="vinfo"><div><h3 style="margin:0 0 4px;font-size:clamp(22px,3vw,30px)">', '<div class="rm-paper"><div class="vinfo"><div><h3 style="margin:0 0 4px;font-size:clamp(24px,3vw,32px)">')
rep("""<small>點了才會連到 Spotify</small></span></button>`:''}</div>`;""", """<small>點了才會連到 Spotify</small></span></button>`:''}</div></div>`;""")
# 視窗寬度變了，捲動位置會跑掉，把正在看的那張放回正中間
rep("sh.addEventListener('click',e=>{const c=e.target.closest('.vc');", "{let w=0;new ResizeObserver(()=>{const n=sh.clientWidth;if(n===w||!n)return;w=n;if(shown>=0){go(shown,1);tilt()}}).observe(sh)}\n  sh.addEventListener('click',e=>{const c=e.target.closest('.vc');")
# 站在頁尾地板上的擺設：卡牌的鑑卡桌等
for h, c, k, n in (('cards', 'rm-props', 'c', 5), ('closet', 'rm-props', 'w', 5), ('toys', 'rm-props', 't', 5), ('films', 'rm-props', 'f', 6), ('books', 'rm-props', 'b', 4), ('fanart', 'rm-props', 'a', 4), ('museum', 'rm-props', 'l', 6), ('kuso', 'rm-props', 'k', 5), ('treasure', 'rm-props', 'e', 5)):
    i = s.index(f'<section class="band page rm-room" id="{h}">'); a = '<div class="rm-floor" aria-hidden="true">'; j = s.index(a, i) + len(a); assert j < s.index('</section>', i)
    s = s[:j] + f'<div class="{c}">' + ''.join(f'<i class="{k}{x}"></i>' for x in range(1, n + 1)) + '</div>' + s[j:]
# 歌回典藏廳：搜尋、篩選、想聽、詳情視窗都不變，歌單放上小劇場的舞台
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">歌回典藏廳</h3>', '<h3 class="rm-t">歌回典藏廳</h3>')
rep('  <div class="sgg" id="sgg"></div>\n', '  <div class="rm-cq"><div class="thea"><div class="sgg" id="sgg"></div><div class="rm-stage" aria-hidden="true"><i class="s1"></i><i class="s2"></i><i class="s3"></i><i class="s4"></i></div></div></div>\n')
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">穿搭大衣櫃</h3>', '<h3 class="rm-t">穿搭大衣櫃</h3>')
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">實況裝備庫</h3>', '<h3 class="rm-t">實況裝備庫</h3>')
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">伍輪編年表</h3>', '<h3 class="rm-t">伍輪編年表</h3>')
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">微奢收藏櫃</h3>', '<h3 class="rm-t">微奢收藏櫃</h3>')
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">館長想入手</h3>', '<h3 class="rm-t">館長想入手</h3>')
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">光影放映室</h3>', '<h3 class="rm-t">光影放映室</h3>')
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">萬象藏書閣</h3>', '<h3 class="rm-t">萬象藏書閣</h3>')
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">異想創意館</h3>', '<h3 class="rm-t">異想創意館</h3>')
# 博物館大廳：像素遊戲裝進模型展示箱；上方那排分頁按鈕改成下面的兩層拱門走廊（fw-lobby.js）
i = s.index('<section class="band page rm-room" id="museum">'); j = s.index('</section>', i); L = s[i:j]
for a, b in ((L[L.index('  <nav class="ptabs"'):L.index('</nav>') + 7], ''), ('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">伍輪奇物博物館</h3>', '<h3 class="rm-t">伍輪奇物博物館</h3>'),
             ('<div class="wrap">\n', '<div class="wrap">\n  <div class="lb-chand" aria-hidden="true"></div>\n'), ('<div class="musf">', '<div class="lb-case"><i class="lb-band" aria-hidden="true"></i><div class="musf">'),
             ('博物館載入中……</p></div>', '博物館載入中……</p></div><i class="lb-crest" aria-hidden="true"></i><div class="lb-plinth" aria-hidden="true"></div></div>'),
             ('<div class="wrap rm-go"><h3 class="rm-s">去別間逛逛</h3>', '''<div class="wrap"><a class="lb-night" href="after-hours/"><img src="assets/museum/lb_night.webp" width="720" height="560" loading="lazy" alt="提著星星燈的女孩，站在夜晚亮著燈的博物館前"><span><small>番外遊戲・夜間五部曲</small><b>留給下一位</b><span>閉館之後的博物館還有五段故事，從《閉館之後》開始，一部一部走下去。</span><em>走進夜晚的博物館</em></span></a></div><div class="wrap rm-go lb-arc"><h3 class="rm-s">走進展間</h3>''')):
    assert L.count(a) == 1, a[:60]; L = L.replace(a, b)
s = s[:i] + L + s[j:]
# 糞作鑑定所：第一名上鑑定儀（封面在螢幕、五項分數是玻璃管），第二名以後是板夾報告，推坑表單是送驗單；排行和送出的程式不變
i = s.index('<section class="band page rm-room" id="kuso">'); j = s.index('</section>', i); L = s[i:j]
for a, b in (('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">糞作鑑定所</h3>', '<h3 class="rm-t">糞作鑑定所</h3>'),
             ('  <div class="ktabs" id="kt"></div>\n', ''), ('<div style="display:flex;gap:8px;align-items:center;margin-bottom:16px;flex-wrap:wrap">', '<div class="ks-tools">'),
             ('  <div class="kl" id="kl"></div>\n', '''  <div class="ks-m"><div class="ks-top" aria-hidden="true"><i class="ks-ga"></i><i class="ks-ga"></i><i class="ks-pi"></i><i class="ks-la"></i></div>
    <div class="ks-body"><div class="ks-scr" id="ksc" aria-live="polite"></div><div class="ks-panel"><div class="ktabs" id="kt" role="group" aria-label="排行榜"></div></div><div class="ks-slot" id="kst"></div></div>
    <div class="ks-feet" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
  <div id="ksr" hidden><h3 class="rm-s">鑑定報告</h3><p class="ks-lg"><span><i class="ks-sp"></i>糞作指數 6 分以上</span><span><i class="ks-ss"></i>推薦購買 8 分以上</span></p><div class="kl" id="kl"></div></div>
  <h3 class="rm-s">送驗櫃台</h3>
  <div class="ks-desk">'''),
             ('</form>\n', '</form><i class="ks-chest" aria-hidden="true"></i></div>\n')):
    assert L.count(a) == 1, a[:60]; L = L.replace(a, b)
s = s[:i] + L + s[j:]
rep('''`<button class="chip" type="button" data-km="${k}" aria-pressed="${k===km}">${t}</button>`''', '''`<button class="ks-b" type="button" data-km="${k}" aria-pressed="${k===km}"><i></i><span>${t}</span></button>`''')
rep("const RR=(Array.isArray(RV)?RV:[]).filter(r=>r&&r.id);", "const RR=[...(Array.isArray(RV)?RV:[]),...(window.FWkdemo||[])].filter(r=>r&&r.id);")   # FWkdemo 只有自動測試會塞
i = s.index("    document.getElementById('kl').innerHTML=l.length?l.map(({r},i)=>{const g=GM.get(r.id)"); j = s.index("就會出現在這裡。</p>'};", i) + len("就會出現在這裡。</p>'};")
s = s[:i] + r'''    const $=i=>document.getElementById(i),nm=r=>GM.get(r.id)?.n||r.n||'Steam '+r.id;
    const pic=r=>`<div class="cv">${CV.has(r.id)?`<img src="covers/${r.id}.jpg" alt="" loading="lazy">`:'<div class="noc"></div>'}</div>`;
    const txt=(r,i)=>`<small class="rk">第 ${i} 名</small><h3>${esc(nm(r))}</h3><span class="meta">${esc(r.who||'伍輪')}鑑定${r.d?'・'+esc(r.d.replace(/-/g,'/')):''}</span>`;
    const say=r=>`${r.s?`<q>${esc(r.s)}</q>`:''}${https(r.v)?`<a href="${esc(r.v)}">看這段 VOD →</a>`:''}`;
    const seal=r=>`<span class="ks-seals" aria-hidden="true">${val(r,'kuso')>=6?'<i class="ks-sp"></i>':''}${val(r,'buy')>=8?'<i class="ks-ss"></i>':''}</span>`;
    const top=l[0]?.r;$('ksc').innerHTML=top?`${pic(top)}<div class="ks-i">${txt(top,1)}${say(top)}</div>${seal(top)}`:'<p class="ks-none">等待送驗<small>還沒有鑑定紀錄。成員在後台寫評論時給五項分數，就會出現在這裡。</small></p>';
    if(!$('kst').children.length)$('kst').innerHTML=K5.map(([k,l])=>`<div class="ks-t ${k}" data-k="${k}"><b aria-hidden="true"><u></u></b><span>${l}</span><strong></strong></div>`).join('');
    for(const t of $('kst').children){const v=top?val(top,t.dataset.k):null;t.style.setProperty('--v',Math.max(0,Math.min(10,v||0)));t.classList.toggle('on',t.dataset.k===km);t.lastElementChild.textContent=v==null?'—':v}
    $('ksr').hidden=l.length<2;
    $('kl').innerHTML=l.slice(1).map(({r},i)=>`<article class="kc">${pic(r)}${txt(r,i+2)}<div class="kb5">${K5.map(([k,l])=>{const v=val(r,k);return `<div class="${k===km?'on':''}"><span>${l}</span><u><i style="width:${v==null?0:v*10}%"></i></u><b>${v==null?'—':v}</b></div>`}).join('')}</div>${say(r)}${seal(r)}</article>`).join('')};''' + s[j:]
# 小夥伴之家：左邊是會動的客廳（fw-petsroom.js），右邊是貓咪名冊；每隻貓自己的頁面（#petp）用同一套佈景，資料和相片牆的程式不變
rep('<h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">小夥伴之家</h3>', '<h3 class="rm-t">小夥伴之家</h3>')
rep('伍輪家裡真正的主子們。滑過卡片看看另一面，點進去有相片牆和日記。', '伍輪家裡真正的主子們，跟著台北時間換地方、做不同的事。點牠們或卡片，看相片牆和日記。')
rep('  <div class="ptg" id="ptg"></div>\n', '''  <h3 class="rm-s">溫暖貓房</h3>
  <div class="lr"><div class="lr-l"><div class="lr-fr"><div class="lr-rm" id="lrrm" role="group" aria-label="貓咪的客廳"><i class="lr-sky"></i><i class="lr-bg"></i><i class="lr-fire"></i><i class="lr-sofa"></i><i class="lr-pot"></i><i class="lr-bowl"></i><i class="lr-glow"></i></div></div></div>
  <div class="ptg" id="ptg"></div></div>
  <div id="rpsec" hidden><h3 class="rm-s">爬蟲層架</h3><div class="lr rp"><div class="ptg" id="ptg2"></div><div class="lr-l"><div class="rp-rm" id="rprm" role="group" aria-label="爬蟲們的家"><i class="rp-rack"></i></div></div></div></div>
  <div id="fssec" hidden><h3 class="rm-s">魚缸</h3><div class="lr fs"><div class="lr-l"><div class="fs-tk" id="fstk" role="group" aria-label="魚缸裡的魚"><i class="fs-bg"></i><i class="fs-bb" aria-hidden="true"></i></div><i class="fs-bd" aria-hidden="true"></i></div><div class="ptg" id="ptg3"></div></div></div>\n''')
rep('''${p.title?`<span class="ttl">${esc(p.title)}</span>`:''}<dl class="ptf">''', '''${p.title?`<span class="ttl">${esc(p.title)}</span>`:''}<p class="ptnow" data-pet="${esc(p.id)}" hidden></p><dl class="ptf">''')
rep('''<div class="pttags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}''', '''<div class="pttags">${p.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</div>`:''}<p class="ptnow" data-pet="${esc(p.id)}" hidden></p>''')
rep('<h3 style="font-size:26px;margin:40px 0 0">📷 相片牆 <small style="font-size:15px;color:var(--soft)">', '<h3 class="rm-s">相片牆 <small>')
rep('<h3 style="font-size:26px;margin:40px 0 0">📔 ${esc(p.name)}的日記</h3>', '<h3 class="rm-s">${esc(p.name)}的日記</h3>')
rep("window.__petShow=show;", "window.__petShow=id=>{show(id);window.FWpetnow?.()};")
ONROOM = ':is(' + ','.join('#' + h for h in ROOMS + ['games-roll', 'games-tomb', 'm-l', 'm-n', 'vote', 'obs-tools', 'myshow', 'keep', 'draw-live', 'lost', 'gazette', 'lexicon', 'awards', 'show']) + ')'   # 後四頁是 fw-roll.js、fw-member.js、fw-vote.js 做出來的，佈景寫在那三支裡
for f in ['fw-room', 'fw-vinylroom', 'fw-songsroom', 'fw-cardsroom', 'fw-closetroom', 'fw-gearroom', 'fw-timelineroom', 'fw-toysroom', 'fw-wantroom', 'fw-treasureroom', 'fw-filmsroom', 'fw-booksroom', 'fw-fanartroom', 'fw-postersroom', 'fw-lobby', 'fw-kusoroom', 'fw-petsroom', 'fw-rollroom', 'fw-tombroom', 'fw-memberroom', 'fw-voteroom']:
    rep('</head>', f'<style id="{f}">\n' + open(os.path.join(here, f + '.css'), encoding='utf-8').read().replace('@ROOM 由', 'ROOM 由').replace('@ROOM', ONROOM) + '</style>\n</head>')
rep('</body>', '<script id="fw-roomjs">\n' + open(os.path.join(here, 'fw-room.js'), encoding='utf-8').read() + '</script>\n</body>')
rep('</body>', '<script id="fw-petsroomjs">\n' + open(os.path.join(here, 'fw-petsroom.js'), encoding='utf-8').read() + '</script>\n</body>')
rep('</body>', '<script id="fw-lobbyjs">\n' + open(os.path.join(here, 'fw-lobby.js'), encoding='utf-8').read() + '</script>\n</body>')
rep('</head>', '<style id="fw-gamesroom">\n' + open(os.path.join(here, 'fw-gamesroom.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('const DONE=FL.length-1;', 'const DONE=FL.length-1;FWG.isDone=FL[DONE][1];')   # 分頁按鈕上的「通關神作」數量用
rep('</body>', '<script id="fw-gamesroomjs">\n' + open(os.path.join(here, 'fw-gamesroom.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-26：音樂動態（#spotify）改成傍晚的復古歐式電車：牆上兩面螢幕放兩人正在聽的歌，窗外風景會動（fw-music.js／.css）
i = s.index('<section class="band page" id="spotify">'); j = s.index('</section>', i)
s = s[:i] + '''<section class="band page" id="spotify"><div class="mu-top"><div class="wrap">
  <h2>音樂動態</h2>
  <p class="mu-lede">珞珞和諾琳的 Spotify 現在播什麼、最近聽了什麼。這頁開著時會自動更新。</p>
  <button class="mu-rail" type="button" data-rail aria-pressed="false"><i aria-hidden="true">🔇</i><span>打開車聲</span></button>
</div></div><div class="mu-stage"><div class="mu-duo" id="mudevs"></div><div class="mu-view"><div class="mu-scene"><div class="out"><i class="far"></i><i class="near"></i></div><img class="car" loading="lazy" src="assets/music/car.webp" alt="">''' + ''.join(f'<img class="mu-hg" loading="lazy" src="assets/music/strap.webp" alt="" style="--x:{x/15.36:.2f}%;--d:-{(k * 7 % 9) * .37:.2f}s">' for k, x in enumerate([119, 248, 377, 646, 773, 900, 1165, 1295, 1425])) + '''''' + ''.join(f'<img class="mu-it" loading="lazy" src="assets/music/{n}.webp" alt="" style="--x:{x}%;--iw:{w}%">' for n, x, w in [('bag', 7.6, 5), ('suitcase', 17.6, 8.6), ('records', 28, 6.6), ('player', 75.5, 8), ('headphones', 89, 6.4)]) + '''<button class="mu-ch luo" type="button" data-who="0" aria-controls="mutalk" aria-label="問珞珞最近在聽什麼"><i></i></button><button class="mu-ch nor" type="button" data-who="1" aria-controls="mutalk" aria-label="問諾琳最近在聽什麼"><i></i></button><div class="mu-bub" id="mubub" aria-live="polite"></div></div></div></div><div class="mu-talk"><div class="wrap" id="mutalk"></div></div><div class="wrap mu-low" id="mulow"><p>讀取中…</p></div>''' + s[j:]
i = s.index('/* Spotify 正在聽 */\n(()=>{'); j = s.index('\n})();', i) + 6; s = s[:i] + s[j:]
rep("const x=document.getElementById('fwspx');\n", "window.FWPL=Object.fromEntries(Object.entries(PL).map(([k,o])=>[k,{id:spid(o.url),name:o.name}]).filter(x=>x[1].id));\n")
i = s.index("  if(x)x.innerHTML=Object.values(PL)"); j = s.index("/* Phase 3.1", i)
s = s[:i] + "  window.FWspPicks=()=>picks().map(v=>({id:spid(v.sp),t:v.t,a:v.a||'',f:v.f||'',d:v.d?.[0]?.a||'',c:v.d?.[0]?.c||''}))}\n" + s[j:]
for f in ['fw-music']:
    rep('</head>', f'<style id="{f}">\n' + open(os.path.join(here, f + '.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-musicjs">\n' + open(os.path.join(here, 'fw-music.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-26：實況中心四個分頁（#schedule 週表、#live 直播卡片、#multi 多視角、#clips 精華）改成復古電車的月台（fw-station.js／.css）
ST_NAV = '<nav class="ptabs" aria-label="實況中心分頁"><a href="#schedule">週表</a><a href="#live">直播卡片</a><a href="#multi">多視角</a><a href="#clips">精華</a></nav>'
def station(id, body, after=''):
    global s
    i = s.index(f'<section class="band page" id="{id}">'); j = s.index('</section>', i)
    bg = ''.join(f'<i class="{c}"></i>' for c in ('sky', 'near', 'rail', 'plat', 'ceil', 'col l', 'col m', 'col r'))
    fg = '<i class="awn"></i><i class="dial"></i><i class="bag"></i><i class="duo"><i class="seat"></i><i class="who2"><i class="a"></i><i class="b"></i><i class="c"></i></i></i>'
    s = s[:i] + f'<section class="band page sta" id="{id}"><div class="sta-head"><h2>實況中心</h2>{ST_NAV}</div>\n  <div class="sta-hall"><div class="sta-bg" aria-hidden="true">{bg}</div><div class="sta-fg" aria-hidden="true">{fg}</div>\n  <div class="sta-in">{body}</div></div>{after}' + s[j:]
station('schedule', """
  <div class="sta-fr"><div id="fwrc2" hidden></div><div class="bh"><div><h3>本週實況週表</h3><p>平日晚上 8 點開台，休假日也有正當理由，請看清楚。</p></div>
    <div class="wtabs" id="wtabs" aria-label="選擇要看誰的週表"></div></div>
    <ul class="week" id="week"></ul>
    <div class="bf"><div id="legend"></div>
      <div class="sbs"><b>訂閱週表，開台時間會自己更新</b><a class="btn" href="https://calendar.google.com/calendar/r?cid=webcal://luoluo1030.github.io/fifth_wheel_v2/schedule.ics">Google 日曆</a><a class="btn" href="webcal://luoluo1030.github.io/fifth_wheel_v2/schedule.ics">iPhone／Mac／Outlook</a><button class="btn" type="button" id="icscp">複製訂閱網址</button><a class="btn" href="https://discord.gg/QuZtyZVXHB">加入 Discord</a></div>
      <p hidden>訂閱網址：<code id="icsu">https://luoluo1030.github.io/fifth_wheel_v2/schedule.ics</code></p></div>
  </div>""", '<div class="wrap s30" id="sch30"></div>')
station('live', """
  <div class="sta-fr"><div class="bh"><div><h3>現在誰在開台</h3><p>伍輪和實況夥伴的直播，點了才會開始播放。</p></div></div>
    <p id="lvn" hidden></p>
    <div class="lvg" id="lvg"></div></div>""", '<div class="wrap sta-low"><p class="small" id="lvt">每分鐘自動檢查一次開台狀態。</p></div>')
station('multi', """
  <p id="mvn" hidden></p>
  <div class="mvwrap" id="mvwrap"><div class="stage" id="stage"></div><div class="mvcbox" id="mvcbox" hidden></div></div>
  <div class="mvbar desk">
    <div class="pn"><h3>要看哪幾台</h3><div class="mvrow" id="mvpick"></div><form id="mvadd"><input id="mvin" placeholder="加其他 Twitch 帳號" aria-label="其他 Twitch 帳號" autocomplete="off" spellcheck="false"><button class="btn" type="submit">加入</button></form></div>
    <div class="pn"><h3>聲音和聊天室</h3><div class="mvrow" id="fwmvaud"><button class="chip" type="button" data-aud="luoluo1030">只聽珞珞</button><button class="chip" type="button" data-aud="noreen_cani">只聽諾琳</button><button class="chip" type="button" data-aud="both">雙聲道</button></div>
      <div class="mvrow"><label for="mvchat">聊天室</label><select id="mvchat" aria-label="顯示哪一台的聊天室"></select></div></div>
    <div class="pn wide2"><h3>排版</h3><div class="mvrow"><div class="mvrow" id="mvlay"></div><i class="sep"></i><button class="chip" type="button" id="mvfs">全螢幕</button><button class="chip" type="button" id="mvshare">複製這組視角的連結</button></div></div></div>""", """<div class="wrap sta-low sta-help"><div><h3>怎麼用</h3><p>拖曳標題列或用 ◀ ▶ 換位置，⭐ 設成主畫面，🔊 決定要聽哪幾台，可以同時開好幾台、各自調音量。你的設定會記在這台裝置上。</p></div>
  <div><h3>卡頓或沒聲音</h3><p>同時開越多台越吃網路和電腦效能，建議 4 台以內。按了 🔊 還是沒聲音，在那台畫面上點一下播放器的喇叭就好。</p></div></div>""")
station('clips', """
  <div class="chips" id="clf"></div>
  <div class="clg" id="clg"></div>""")
rep("on?stT(r):SCHST.st==='unpub'?'未定':'休'}", "on?stT(r):SCHST.st==='unpub'?'未定':'停駛'}")
rep("'目前沒有開台，下次見！'", "'還沒發車，下次見！'")
rep('content:"上面選幾台想看的頻道，就會出現在這裡。"', 'content:"在下面選幾台想看的頻道，就會出現在這裡。"')
rep('</head>', '<style id="fw-station">\n' + open(os.path.join(here, 'fw-station.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-stationjs">\n' + open(os.path.join(here, 'fw-station.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-26：合作與委託、社群連結、Media Kit 改成冒險公會（fw-guild.js／.css）
rep('</head>', '<style id="fw-guild">\n' + open(os.path.join(here, 'fw-guild.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-guildjs">\n' + open(os.path.join(here, 'fw-guild.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-26：關於與專案（#crew、#buddies、#projects）改成走進房間（fw-aboutroom.js／.css）。四張介紹卡原封不動，搬進右邊的紙卡；#projects 整區搬到大廳的布告板
rep('''<section class="band page crew" id="crew"><div class="wrap">
  <h2>關於伍輪</h2>
  <p class="lede">伍輪 Fifth Wheel 是一群想輕鬆玩遊戲的實況主。理念只有兩條：</p>
  <div class="vals"><span>🎮 好玩最重要</span><span>🙅 拒絕任何情緒勒索</span></div>
''', '''<section class="band page crew" id="crew"><div class="wrap">
  <div class="ab-sign"><h2>關於伍輪</h2><div class="vals"><span>好玩最重要</span><span>拒絕任何情緒勒索</span></div></div>
  <div class="ab-bells" id="abbells" role="group" aria-label="按鈴換房間"></div>
  <div class="ab-scene" id="abscene" tabindex="0"><div class="ab-in"></div></div>
  <!--ab-pj-->
  <div class="ab-book" id="abbook">
  <div class="ab-hallc"><h3>歡迎光臨</h3><p>伍輪 Fifth Wheel 是一群想輕鬆玩遊戲的實況主。按上面的鈴，去看看每個人的房間。</p><div id="abdir"></div></div>
''')
i = s.index('<section class="proj band page-crew" id="projects">'); j = s.index('</section>', i) + len('</section>')
pj = s[i:j]; s = s[:i] + s[j:]; rep('<!--ab-pj-->', pj)
i = s.index('</div></section>', s.index('data-ch="kitoseshiria"')); s = s[:i] + '</div><button class="ab-more" id="abmore" type="button" aria-expanded="true" aria-controls="abbook">看整間房</button>\n' + s[i:]
rep('</head>', '<style id="fw-aboutroom">\n' + open(os.path.join(here, 'fw-aboutroom.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-aboutroomjs">\n' + open(os.path.join(here, 'fw-aboutroom.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-26：粉絲專區（#fans）改成博物館紀念品店（fw-shop.js／.css）
rep('</head>', '<style id="fw-shop">\n' + open(os.path.join(here, 'fw-shop.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-shopjs">\n' + open(os.path.join(here, 'fw-shop.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-27：粉絲互動其他五頁（#ask、#wishform、#songform、#wrapped、#thanks）改成博物館的五個房間（fw-fans5.js／.css，圖在 assets/fans/）
rep('</head>', '<style id="fw-fans5">\n' + open(os.path.join(here, 'fw-fans5.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-fans5js">\n' + open(os.path.join(here, 'fw-fans5.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2026-12-31：粉絲互動「移動商店」#store（fw-store.js／.css）：三節商店車廂，只展示商品，結帳到外部賣場。資料 repo 匯出 MT（store 集合），照片 store/<id>.jpg
rep('<section class="band page" id="spotify">', '''<section class="band page store" id="store"><div class="mt-w">
  <div class="mt-sign"><h2>伍輪移動商店</h2><p>點車窗裡的商品，結帳會開新分頁到外部賣場</p></div>
  <div id="storebox"></div>
</div></section>
<section class="band page" id="spotify">''')
rep('<a href="#thanks">💝 特別感謝</a></div></div>', '<a href="#store">🚃 移動商店</a><a href="#thanks">💝 特別感謝</a></div></div>')
rep('<script id="fw-tidyjs">', '<script id="fw-mtdata">\nconst MT=[];\n</script>\n<script id="fw-storejs">\n' + open(os.path.join(here, 'fw-store.js'), encoding='utf-8').read() + '</script>\n<script id="fw-tidyjs">')
rep('</head>', '<style id="fw-store">\n' + open(os.path.join(here, 'fw-store.css'), encoding='utf-8').read() + '</style>\n</head>')
# 2026-12-26：首頁改成洋館門廳，只換樣式、不動架構（fw-home.css）
rep('</head>', '<style id="fw-home">\n' + open(os.path.join(here, 'fw-home.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('<meta name="theme-color" content="#ffd23f">', '<meta name="theme-color" content="#3b2112">')
# 2026-12-27：遊戲館的數量說清楚：Steam 帳號的總數（和統計日期）、這裡查得到幾款，是兩個數字
rep("的 Steam 遊戲庫共 ${DS.count} 款，累計遊玩約 ${DS.hrs.toLocaleString('en-US')} 小時（${fmt(DS.date)}）", "的 Steam 帳號共 ${DS.count} 款，累計遊玩約 ${DS.hrs.toLocaleString('en-US')} 小時（${fmt(DS.date)} 統計）${D.length<DS.count?`；這裡查得到其中 ${D.length} 款`:''}")
# 2026-12-30：返回鍵先關彈窗（fw-back.js）。放在最前面，網址直接打開彈窗的頁面也算得到
rep('<body>', '<body>\n<script id="fw-backjs">\n' + open(os.path.join(here, 'fw-back.js'), encoding='utf-8').read() + '</script>')
# 2026-12-30：內容還在畫的時候，地板、「去別間逛逛」和頁尾先不顯示，不會先出現再被推下去。程式都跑完（個人頁是資料畫好）就放出來，最多等 5 秒
# 標記叫 fw-boot，不能叫 fw-wait：那是卡牌載入動畫的樣式（fw-b11.css），整頁會被套上它的留白，慢的網路上會先內縮再彈回來
rep('</head>', '<style id="fw-boot">.fw-boot :is(.rm-floor,.rm-go,.mu-view,footer){visibility:hidden}</style>\n<script>{const c=document.documentElement.classList,x=()=>c.remove("fw-boot");c.add("fw-boot");document.addEventListener("DOMContentLoaded",()=>/^#m[-\\/][ln]$/.test(location.hash)||setTimeout(x));setTimeout(x,5000)}</script>\n</head>')
# 2026-12-30：彈窗右上角固定的 ✕（fw-back.js 放的）、手機先收起一部分的長清單（FWmore，在 fw-fold.js）、太小的按鈕放大
rep('</head>', '<style id="fw-touch">\n' + open(os.path.join(here, 'fw-touch.css'), encoding='utf-8').read() + '</style>\n</head>')
# 2026-12-30：首頁夜燈版（fw-homenight.css）。時段要在畫面出來之前就知道，所以把 fw-room.js 的 FWper() 那一行原封不動放進 <head>，分界還是只寫在一個地方
import re
per = [l for l in open(os.path.join(here, 'fw-room.js'), encoding='utf-8').read().split('\n') if l.startswith('window.FWper=')]; assert len(per) == 1
rep('</head>', '<style id="fw-homenight">\n' + open(os.path.join(here, 'fw-homenight.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('<title>', '<script id="fw-homenightjs">\n' + open(os.path.join(here, 'fw-prefs0.js'), encoding='utf-8').read() + per[0] + '\n' + open(os.path.join(here, 'fw-homenight.js'), encoding='utf-8').read() + '</script>\n<title>')
# 主視覺的圖由 fw-homenight.js 填（白天、晚上不同張），不寫 src 才不會兩張都下載；關掉 JavaScript 的人看原本那張
for n in ('luoluo', 'noreen'):
    i = s.index(f'<img class="hero-art" src="assets/home/{n}-banner.webp'); j = s.index('>', i) + 1; img = s[i:j]
    s = s[:i] + re.sub(r' src="[^"]*" srcset="[^"]*"', f' data-hero="{n}"', img) + '<script>FWhero()</script><noscript>' + img + '</noscript>' + s[j:]
rep('珞珞坐在夕陽照進來的遊戲室裡，握著手把玩遊戲', '珞珞坐在遊戲室裡，握著手把玩遊戲')
rep('諾琳在星空拱窗前的舞台上，對著復古麥克風唱歌', '諾琳在拱窗前的舞台上，對著復古麥克風唱歌')
# 2026-12-30：外部精修提案第一批（搜尋框、遊戲庫標題與成就、聯動場次、矮螢幕選單；卡牌搜尋在 fw-cards.js、藏寶櫃搜尋在 fw-sx.js）
# 搜尋框：關閉鈕放進自己的標題列，不再蓋住輸入的字（fw-back.js 不會再另外加一顆）
rep("""dlg.innerHTML='<input id="fwkq" type="search\"""", """dlg.innerHTML='<div class="fwk-h"><b>全站搜尋</b><button type="button" class="fw-dx" aria-label="關閉">✕</button></div><input id="fwkq" type="search\"""")
rep("  document.body.append(dlg);let res=[],sel=0;", "  document.body.append(dlg);dlg.querySelector('.fw-dx').addEventListener('click',()=>dlg.close());let res=[],sel=0;")
rep("const IC={'想入手':'🛒',", "const IC={'想入手':'🛒','藏寶櫃':'🧁','商品':'🚃',")
# 遊戲庫：標題跟著「兩人都有／只有珞珞有／只有諾琳有」換；共同遊戲庫帶入兩個人各自的成就，a＝完成度比較高的那位，全成就篩選和成就排序用它
rep("'兩個人最近都在玩']];", "'兩人都有的遊戲']];const CT={b:'兩人都有的遊戲',l:'珞珞獨有收藏',n:'諾琳獨有收藏'};")
rep("document.getElementById('grt').textContent=T[w][1];", "document.getElementById('grt').textContent=w===2?CT[CM]:T[w][1];")
rep("hl:a.h||0,hn:b?b.h||0:null,own:b?'b':'l'})});", "hl:a.h||0,hn:b?b.h||0:null,own:b?'b':'l',...AC(a.a,b&&b.a)})});")
rep("hl:null,hn:b.h||0,own:'n'})});return out})();", "hl:null,hn:b.h||0,own:'n',...AC(null,b.a)})});return out})();")
rep("const GC=(()=>{const m2=", "const AC=(l,n)=>{const v=x=>x&&x[1]?x[0]/x[1]:-1;return l||n?{a:v(n)>v(l)?n:l||n,al:l||null,an:n||null}:{}};\nconst GC=(()=>{const m2=")
rep("const ach=g=>g.a?`", "const ach=g=>g.al&&g.an?['al','an'].map(k=>ach({a:g[k]}).replace('title=\"成就','title=\"'+(k==='al'?'珞珞':'諾琳')+'的成就').replace(/(💯|🏆)/,(k==='al'?'🦍':'🐺')+' $1')).join(''):g.a?`")
# 聯動場次：作客的人，首頁寫清楚去誰的台，按鈕連到主台（自己臨時開台時換回自己的）；個人週表也標出來。副標已經寫了來賓就不再列一次
rep("showNext(nextFor(s=>inSlot(s,'l')),'nx','nxs');showNext(nextFor(s=>inSlot(s,'n')),'nx2','nxs2');", """{const TW={l:'luoluo1030',n:'noreen_cani'};for(const [k,a,b] of [['l','nx','nxs'],['n','nx2','nxs2']]){const n=nextFor(s=>inSlot(s,k));showNext(n,a,b);const h=n&&n.r.who;if(!h||h===k||!TW[h])continue;
  const B=document.getElementById(b),c=B.closest('.slide').querySelector('.ctas .btn.p'),own=[c.href,c.textContent];B.textContent=whoName(k)+'作客'+whoName(h)+'台：'+n.r.g+'（依週表推算）';
  const to=me=>{[c.href,c.textContent]=me?own:['https://www.twitch.tv/'+TW[h],'到'+whoName(h)+'台看直播']};to(0);document.addEventListener('twitch',e=>to(e.detail.st[TW[k]]))}}""")
rep("${on&&others(r).length?`<span class=\"pp\">👥", "${on&&wf&&r.who!==wf&&r.who!=='w'?`<span class=\"pp\">${esc(whoName(wf)+'作客'+whoName(r.who)+'台')}</span>`:''}${on&&others(r).some(n=>!String(r.s||'').includes(n))?`<span class=\"pp\">👥")
# 2026-12-30：外部精修提案第二批
# 博物館入口：遊戲上方兩個按鈕（fw-lobby.js）
rep('集滿 10 章可以打開大廳的寶箱。</p>\n', '集滿 10 章可以打開大廳的寶箱。</p>\n  <p class="lb-way"><button class="btn p" type="button" data-lb="tour">第一次來，跟我逛 5 站</button><button class="btn" type="button" data-lb="halls">直接挑展間</button></p>\n')
# 粉絲護照：還沒拿到的徽章寫還差多少，點了帶去能拿到的地方（彩蛋不說在哪）
rep("""bs.map(b=>`<span class="${b.on?'on':''}" title="${esc(b.d)}"><i>${b.on?b.i:'🔒'}</i>${esc(b.t)}<small>${esc(b.d)}</small></span>`)""",
    """bs.map(b=>{const g=b.on?null:GO(b.k,p,b),h=`<i${b.on?` class="${b.hid?'m4':b.lim?'m3':b.need?'m2':'m1'}" style="--m:${b.m}"`:''}>${b.on?b.i:'🔒'}</i>${b.hid&&!b.on?'還沒發現':esc(b.t)}<small>${esc(b.d)}</small>${g?`<small class="fw-bgn">${g[0]}</small>`:b.on?`<small class="fw-bgn">${b.at?b.at.replace(/-/g,'/')+' 拿到':'日期未記錄'}</small>`:''}`;
        return `<span class="${b.on?'on':''}" title="${esc(b.d)}">${g&&g[1]?g[1][0]==='#'?`<a class="fw-bgo" href="${g[1]}">${h}</a>`:`<button class="fw-bgo" type="button" data-pg="${g[1]}">${h}</button>`:b.on?`<button class="fw-bgo" type="button" data-bdk="${b.k}">${h}</button>`:h}</span>`})""")
rep("  const pass=()=>{const box=$('fw4ps');", """  const GO=(k,p,c)=>{if(c?.need){const a=c.need()-FW.pass.count(c.c,p);return [`還差 ${a} 件，去看看`,'#'+c.h]}const m=k.match(/^(day|vin|wish|quiz)(\\\\d+)$/);if(k==='grid')return ['去做九宮格','grid'];if(!m)return null;
    if(m[1]==='quiz')return [p.quiz?`最高 ${p.quiz} 分，再挑戰`:'去作答','quiz'];const a=m[2]-{day:p.days.length,vin:p.vinyl.length,wish:p.wish}[m[1]];
    return m[1]==='day'?[`還差 ${a} 天`]:m[1]==='vin'?[`還差 ${a} 張，去看唱片`,'#vinyl']:[`還差 ${a} 次，去許願`,'#wishform']};
  const pass=()=>{const box=$('fw4ps');""".replace('\\\\d','\\d'))
# 2026-12-31：外部精修報告第二輪。留言上限配合後台實際收的字數（剩餘字數在 fw-wishq.js）；卡牌頁尾的分享帶上現在的搜尋
rep('<textarea name="why" maxlength="500" rows="4" placeholder', '<textarea name="why" maxlength="280" rows="4" placeholder')
rep('<textarea name="why" maxlength="500" rows="4"></textarea>', '<textarea name="why" maxlength="280" rows="4"></textarea>')
rep('<textarea name="why0" maxlength="400"', '<textarea name="why0" maxlength="260"')
rep("const url=new URL(at()+'/',document.baseURI.split(/[?#]/)[0]).href;", "const url=location.hash==='#cards'&&window.FWcards?.share?.()||new URL(at()+'/',document.baseURI.split(/[?#]/)[0]).href;")
# 投稿完成後直達那一場歌回、那份鑑定（fw-wishq.js 用），公告欄也用同一個入口
rep("""`<article class="kc">${pic(r)}""", """`<article class="kc" data-rid="${esc(r.id)}">${pic(r)}""")
rep("$('ksr').hidden=l.length<2;", "$('ksc').dataset.rid=top?top.id:'';$('ksr').hidden=l.length<2;")
rep("ky.addEventListener('change',()=>{kyr=ky.value;drawK()});drawK();", """ky.addEventListener('change',()=>{kyr=ky.value;drawK()});drawK();
  window.FWkuso={open:id=>{const r=RR.find(r=>String(r.id)===String(id));if(!r)return;kyr=ky.value='';const at=()=>[...document.querySelectorAll('#ksc,#kl .kc')].find(e=>e.dataset.rid===String(id));
    for(const [k] of K5){if(val(r,k)==null)continue;km=k;drawK();if(at())break}const e=at();if(!e){km='kuso';drawK();window.FWG.find(r.id);location.hash='#games';return}
    if(location.hash!=='#kuso')location.hash='#kuso';setTimeout(()=>{e.scrollIntoView({block:'center',behavior:'instant'});e.classList.add('fw-hit');setTimeout(()=>e.classList.remove('fw-hit'),4000)},200)}};""")
rep("const b=e.target.closest('[data-sg]');if(!b)return;const r=L[+b.dataset.sg];if(!r)return;const ps=", "const b=e.target.closest('[data-sg]');if(b)show(L[+b.dataset.sg])});\n  const show=(r,day)=>{if(!r)return;const ps=")
rep("${ps.length?`<ul>${ps.map(x=>`<li><span>${fmt(x.d)}</span>", "${ps.length?`<ul>${ps.map(x=>`<li${x.d===day?' class=\"fw-hit\"':''}><span>${fmt(x.d)}</span>")
rep("    if(d.showModal)d.showModal();else d.setAttribute('open','')});\n  draw()}", "    if(d.showModal)d.showModal();else d.setAttribute('open','')};\n  window.FWsongs={open:(id,day)=>{if(location.hash!=='#songs')location.hash='#songs';setTimeout(()=>show(L.find(r=>r.id===id),day),200)}};\n  draw()}")
# 館長公告欄（fw-news.js；資料 NW 由資料 repo 匯出）
rep('</head>', '<style id="fw-news">\n' + open(os.path.join(here, 'fw-news.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('<section class="band page-home" id="fanblk"', '<section class="band page-home" id="nwblk" hidden aria-labelledby="nwt"><div class="wrap"><div class="nw-h"><h2 id="nwt">館長公告欄</h2><p>博物館最近的新東西</p></div><ul></ul></div></section>\n\n<section class="band page-home" id="fanblk"')
rep('<script id="fw-tidyjs">', '<script id="fw-nwdata">\nconst NW=[];\n</script>\n<script id="fw-newsjs">\n' + open(os.path.join(here, 'fw-news.js'), encoding='utf-8').read() + '</script>\n<script id="fw-tidyjs">')
# 2026-12-31：外部精修報告第五、六輪（遊戲收藏館、小夥伴）
# 時數：不滿 100 小時寫到分鐘，100 小時以上只寫小時，一律不進位，篩選門檻才會和畫面一致
rep("const hr=m=>m>=60?Math.round(m/60).toLocaleString('en-US')+' 小時':m>0?'不到 1 小時':'';", "const hr=m=>m>=6000?Math.floor(m/60).toLocaleString('en-US')+' 小時':m>=60?Math.floor(m/60)+' 小時'+(m%60?` ${m%60} 分`:''):m>0?'不到 1 小時':'';")
# 篩選：第四格 p＝只在個人遊戲庫出現、c＝只在共同遊戲庫出現（合計和個人分清楚）
rep("['100 小時以上',g=>g.h>=6000]", "['100 小時以上',g=>g.h>=6000,null,'p'],['兩人合計滿 100 小時',g=>g.h>=6000,null,'c'],['任一人滿 100 小時',g=>Math.max(g.hl||0,g.hn||0)>=6000,null,'c']")
rep("['10 小時以下',g=>g.h>0&&g.h<600]", "['10 小時以下',g=>g.h>0&&g.h<=600,null,'p'],['兩人合計 10 小時以下',g=>g.h>0&&g.h<=600,null,'c']")
rep("['全成就達成 💯',g=>g.a&&g.a[0]===g.a[1]]", "['全成就達成 💯',g=>full(g.a),null,'p'],['任一人全成就 💯',g=>full(g.al)||full(g.an),null,'c'],['兩人都全成就 💯',g=>full(g.al)&&full(g.an),null,'c']")
rep("const FL=[['全部',", "const full=a=>!!a&&a[1]>0&&a[0]===a[1];const FL=[['全部',")
rep('data-i="${i}" aria-pressed="${i===0}">${f[0]}', 'data-i="${i}" aria-pressed="${i===0}"${f[3]===\'c\'?\' hidden\':\'\'}>${f[0]}')
rep("chips.querySelectorAll('.chip').forEach(c=>{if(+c.dataset.i===2)c.hidden=!hasLast});if(fi===2&&!hasLast){", "const no=i=>i===2?!hasLast:FL[i][3]===(w===2?'p':'c');chips.querySelectorAll('.chip').forEach(c=>{c.hidden=no(+c.dataset.i)});if(no(fi)){")
# 全成就徽章：共同遊戲庫寫清楚是誰的；只有一人有成就紀錄時也標名字
rep("(g.a&&g.a[1]&&g.a[0]===g.a[1]?'<i class=\"a\">全成就</i>':'')", "(g.own?(full(g.al)?'<i class=\"a\">珞珞全成就</i>':'')+(full(g.an)?'<i class=\"a\">諾琳全成就</i>':''):full(g.a)?'<i class=\"a\">全成就</i>':'')")
rep("const ach=g=>g.al&&g.an?['al','an'].map(", "const ach=g=>g.own?['al','an'].filter(k=>g[k]&&g[k][1]).map(")
rep("'還沒玩'}</i></div>`;\n", "'還沒玩'}</i></div>${g.hl&&g.hn?`<span class=\"hrs\">兩人合計 ${hr(g.h)}（各玩各的也算）</span>`:''}`;\n")
# 共同遊戲庫的名牌要並排兩個人，只寫小時；分鐘在介紹卡裡
rep("FWG.lab=g=>{const w=m=>m==null?'沒有':m?hr(m):'還沒玩';", "FWG.lab=g=>{const w=m=>m==null?'沒有':m?(g.own?hr(m).replace(/ \\d+ 分$/,''):hr(m)):'還沒玩';")
# 想入手：唱片頁也能回看當初的申請單
rep("const fl=flms().filter(f=>same(f,v)).slice(0,4);\n", "const fl=flms().filter(f=>same(f,v)).slice(0,4);\n      {const a=window.FWask?.('vinyl',v.id);if(a)box.insertAdjacentHTML('beforeend',`<p>${a}</p>`)}\n")
# 近兩週：有幾款列幾款；一款都沒有才改列「累計玩最久」
rep("const head=()=>{document.getElementById('recent').innerHTML=[...D].sort((a,b)=>(b.w||0)-(a.w||0)||b.last.localeCompare(a.last)).slice(0,3).map(", "const head=()=>{const rw=D.filter(g=>g.w>0).sort((a,b)=>b.w-a.w),top=rw.length?rw:D.filter(g=>g.h>0).sort((a,b)=>b.h-a.h);document.getElementById('grt').textContent=(WHO===2?{b:'兩人都有的遊戲',l:'珞珞獨有收藏',n:'諾琳獨有收藏'}[CM]:WHO?'大狼最近在受苦':'猩猩最近在受苦')+(rw.length?'':'：累計玩最久');document.getElementById('recent').innerHTML=top.slice(0,3).map(")
rep("document.getElementById('grt').textContent=w===2?CT[CM]:T[w][1];", "")
rep("const CT={b:'兩人都有的遊戲',l:'珞珞獨有收藏',n:'諾琳獨有收藏'};", "")
# 小夥伴：沒量過的不顯示問號；家人寫清楚是一起養的（測驗也用同一句，見 fw4-glue.js）
rep("  const fld=(l,v,w)=>v?`", "  const fld=(l,v,w)=>(v=/^[?？\\s]+$/.test(v||'')?'尚未測量':v)?`")
rep("${fld('家人',p.owner)}", "${fld('家人',FWown(p.owner))}")
rep("{/* 動物夥伴圖鑑 */", "window.FWown=o=>{const m=/^(\\S+)\\s*[&＆、]\\s*(\\S+)$/.exec(o||'');return m?`${m[1]}與${m[2]}共同飼養`:o||''};\n{/* 動物夥伴圖鑑 */")
# 2026-12-31：外部精修報告第七～十輪
# ---- 週表（八輪 01–07）：單場加到日曆寫對主播和頻道、跨夜換日、可填預計時長（後台 dur，分鐘）
rep("const calUrl=(r,x)=>{const s=ymd(x)+'T'+r.t.replace(':','')+'00';const e=ymd(x)+'T'+String(+r.t.slice(0,2)+3).padStart(2,'0')+r.t.slice(3)+'00';return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('猩猩實況：'+r.g)+'&dates='+s+'/'+e+'&ctz='+TZ+'&details='+encodeURIComponent('https://www.twitch.tv/luoluo1030')};",
    """const CHN={l:'luoluo1030',n:'noreen_cani'};
const calUrl=(r,x)=>{const [h,mi]=r.t.split(':').map(Number),n=+r.dur||180,tv='https://www.twitch.tv/',W='https://luoluo1030.github.io/fifth_wheel_v2/#schedule',u=CHN[r.who]?tv+CHN[r.who]:'',f=m=>new Date(+x+m*6e4).toISOString().replace(/[-:]/g,'').slice(0,15),s=h*60+(mi||0);
  const d=[r.s,others(r).length?'參與：'+others(r).join('、'):'',r.dur?'':'下播時間是預估的（以 3 小時計算）',u?'看直播：'+u:'直播頻道待確認，以週表為準',r.who==='w'?'珞珞：'+tv+CHN.l+'\\n諾琳：'+tv+CHN.n:'','週表：'+W].filter(Boolean).join('\\n');
  return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent('【'+whoName(r.who)+'】'+(r.g||'開台'))+'&dates='+f(s)+'/'+f(s+n)+'&ctz='+TZ+'&details='+encodeURIComponent(d)+'&location='+encodeURIComponent(u||'直播頻道待確認')};""")
# 倒數到了：對照 Twitch 實際狀態，不再停在「開台時間到了」；提早開台就收起倒數
rep("const live=!tb&&n.k===0&&mins>=tmin(n.r.t);A.textContent=live?'現在應該在開台':(n.k===0?", "A.textContent=(n.k===0?")
rep("if(tb||live){c&&c.remove();return}", "if(tb){c&&c.remove();return}")
rep("c.dataset.at=Date.now()+((n.k*1440+tmin(n.r.t))-mins)*60000;nxcd()};", "c.dataset.at=Date.now()+((n.k*1440+tmin(n.r.t))-mins)*60000;c.dataset.ch=CHN[n.r.who]||'';c.dataset.dur=n.r.dur||'';nxcd()};")
rep("c.textContent=(m<=0?'⏱ 開台時間到了！':'⏱ 還有 '+", "const tw=window.__tw,st=tw&&tw.st||{},on=c.dataset.ch?st[c.dataset.ch]:st[CHN.l]||st[CHN.n];if(on){c.textContent='';return}c.textContent=(m<=-(+c.dataset.dur||180)?'⏱ 這場的時間已經過了，之後的開台請看週表':m<=0?(!tw?'⏱ 時間到了，正在確認有沒有開台':tw.ok&&!(tw.bad||[]).includes(c.dataset.ch||CHN.l)?'⏱ 時間到了，等待開台中':'⏱ 時間到了，暫時無法確認開台狀態'):'⏱ 還有 '+")
rep("setInterval(nxcd,30000);", "setInterval(nxcd,30000);document.addEventListener('twitch',nxcd);")
# 訂閱網址複製不了：把網址攤開、選好，手動也複製得到
rep("catch(e){b.textContent='請手動複製下面的網址'}", "catch(e){const c=document.getElementById('icsu'),p=c.closest('p');p.hidden=false;getSelection().selectAllChildren(c);b.textContent='請複製下面選好的網址';return}")
# 分享（八輪 08、09）：英文版連到英文畫面；系統分享失敗就改成複製，只有自己取消才安靜
rep("const url=location.hash==='#cards'&&window.FWcards?.share?.()||new URL(at()+'/',document.baseURI.split(/[?#]/)[0]).href;", "const base=document.baseURI.split(/[?#]/)[0],en=window.FW?.i18n?.get()==='en',cd=location.hash==='#cards'&&window.FWcards?.share?.();let url=cd||(en?base+'?lang=en'+location.hash:new URL(at()+'/',base).href);if(cd&&en){const u=new URL(cd);u.searchParams.set('lang','en');url=u.href}")
rep("try{await navigator.share({title:document.title,url})}catch(e){}return}\n    try{await navigator.clipboard.writeText(url);b.textContent='✅ 網址已複製'}", "try{await navigator.share({title:document.title,url});return}catch(e){if(e?.name==='AbortError')return}}\n    try{await navigator.clipboard.writeText(url);b.textContent='✅ 網址已複製'}")
rep("await navigator.share({title,url});return}\n    await navigator.clipboard", "try{await navigator.share({title,url});return}catch(e){if(e?.name==='AbortError')return}}\n    await navigator.clipboard")
rep("u.hash='cards';return u.href}", "if(window.FW?.i18n?.get()==='en')u.searchParams.set('lang','en');u.hash='cards';return u.href}")
# ---- 播放、搜尋、點歌（七輪 01–07）
rep("    fr.innerHTML=`<iframe src=\"${esc(emb(c.url))}\"", "    d.classList.toggle('v',/\\/shorts\\//.test(c.url));\n    fr.innerHTML=`<iframe src=\"${esc(emb(c.url))}\"")
rep('</head>', """<style id="fw-r7">
.cld:not(.v,.fw-sv) .fr{width:min(100%,calc((100dvh - 150px)*1.7778));margin:0 auto}#cldt{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}.cld.fw-sv{width:min(420px,94vw)}.fw-sv img{display:block;max-width:100%;max-height:calc(100dvh - 260px);margin:0 auto}.fw-sv p{margin:10px 0}.fw-sv .fw-act{margin:10px 0 0}
.cld.v{width:min(94vw,calc((100dvh - 150px)*.5625 + 28px));min-width:min(94vw,300px)}.cld.v .fr{aspect-ratio:9/16;max-height:calc(100dvh - 150px);margin:0 auto}
.fw-picks .fw-pl{white-space:normal;max-height:4.6em;overflow:auto}.fw-picks b small{font-weight:700;color:var(--soft)}
.fw-picks ul{flex:1 0 100%;order:9;list-style:none;margin:0;padding:0;max-height:min(46vh,340px);overflow:auto;display:grid;gap:4px}
.fw-picks li{display:flex;align-items:center;gap:8px;border-top:1px dashed var(--line);padding-top:4px}.fw-picks li span{flex:1;min-width:0;overflow-wrap:anywhere}.fw-picks li button{min-width:44px;min-height:44px;border:0;background:none;color:inherit;font-size:18px;cursor:pointer}
.fw-picks .fw-pm{flex:1 0 100%;margin:0;font-weight:700}
</style>
</head>""")
rep("add('精華',c.title,c.ch||c.who||'',", "add('精華',c.title,[...new Set([c.ch||c.who,...arr(c.p)].filter(x=>typeof x==='string'&&x))].join('・'),")
rep('data-pick="${esc(r.t)}" aria-pressed="${FW.picks.has(r.t)}"', 'data-pick="${esc(r.id)}" data-pt="${esc(r.t+(L.some(x=>x!==r&&x.t===r.t)&&r.a?`（${r.a}）`:\'\'))}" aria-pressed="${FW.picks.has(r.id)}"')
rep("FW.picks.bar();\n", "FW.picks.fix(typeof SG!=='undefined'&&Array.isArray(SG)?SG:[]);FW.picks.bar();\n")
rep('placeholder="搜尋歌名或原唱" aria-label="搜尋歌名或原唱"', 'placeholder="搜尋歌名、原唱或曲風" aria-label="搜尋歌名、原唱或曲風"')
# ---- 護照（九輪）：匯入前預覽的彈窗
rep('</head>', """<style id="fw-r9">
#fw-imp{width:min(560px,94vw)}#fw-imp textarea{width:100%;font:14px/1.5 ui-monospace,Menlo,Consolas,monospace}#fw-imp label{display:block;margin:0 0 10px;font-weight:700}#fw-imp table{width:100%;border-collapse:collapse;margin:6px 0 12px}
#fw-imp :is(th,td){padding:6px 8px;border-bottom:1px dashed var(--line);text-align:right}#fw-imp th:first-child{text-align:left}#fw-imp fieldset{border:2px solid var(--line);border-radius:10px;margin:0 0 12px}#fw-imp fieldset label{margin:6px 0;min-height:32px}
.fw-ipm,.fw-psm{font-weight:700;margin:6px 0 0}.fw-psm:empty,.fw-ipm:empty{display:none}.fw-tkf small{flex-basis:100%;color:var(--soft)}
</style>
</head>""")
# ---- 鑑定所（十輪 04～07、11～13）：全部鑑定、滿分標示、等級稱號、證書
rep("let km='kuso',kyr='';", "let km='kuso',kyr='';\n  const LV=[[10,'伍輪國家級指定糞作'],[8,'人類文明的考驗'],[6,'精神耐力測試'],[4,'開始不對勁'],[2,'略有異味'],[0,'意外地正常']],lvOf=v=>v==null?'':LV.find(([n])=>v>=n)?.[1]||'';\n  document.querySelector('#kuso .ks-tools').insertAdjacentHTML('afterbegin','<button class=\"chip\" type=\"button\" data-km=\"all\" aria-pressed=\"false\">全部鑑定（新到舊）</button>');")
rep(".map(r=>({r,v:val(r,km)}))/* 糞作榜只列有分數的 */.filter(x=>x.v!=null&&(km!=='kuso'||x.v>0)).sort((a,b)=>b.v-a.v||String(b.r.d).localeCompare(a.r.d)).slice(0,20);", ".map(r=>({r,v:val(r,km)}))/* 糞作榜只列有分數的；全部鑑定（all）每一份都列，依日期 */.filter(x=>km==='all'||x.v!=null&&(km!=='kuso'||x.v>0)).sort((a,b)=>km==='all'?String(b.r.d||'').localeCompare(a.r.d||''):b.v-a.v||String(b.r.d||'').localeCompare(a.r.d||''));const cnt=l.length,gn=new Set(l.map(x=>x.r.id)).size;if(km!=='all')l.length=Math.min(20,cnt);document.querySelector('#kuso .ks-tools [data-km]').setAttribute('aria-pressed',km==='all');")
rep("document.getElementById('kn').textContent=l.length?`共 ${l.length} 款`:'';", "document.getElementById('kn').textContent=cnt?`${gn} 款遊戲、${cnt} 份鑑定${cnt>l.length?`，列出前 ${l.length} 名`:''}。每項滿分 10 分`:'';")
rep("const txt=(r,i)=>`<small class=\"rk\">第 ${i} 名</small>", "const txt=(r,i)=>`<small class=\"rk\">${km==='all'?i===1?'最新鑑定':`第 ${i} 份`:`第 ${i} 名`}</small>")
rep("const say=r=>`${r.s?`<q>${esc(r.s)}</q>`:''}", "const say=r=>`${lvOf(val(r,'kuso'))?`<span class=\"ks-lv\">鑑定等級：${lvOf(val(r,'kuso'))}</span>`:''}${r.s?`<q>${esc(r.s)}</q>`:''}<button class=\"ks-ct\" type=\"button\" data-kcert=\"${RR.indexOf(r)}\">看鑑定證書</button>")
rep("if(b){km=b.dataset.km;drawK()}});ky.addEventListener", "if(b){km=b.dataset.km;drawK()}});document.querySelector('#kuso .ks-tools [data-km]').addEventListener('click',()=>{km=km==='all'?'kuso':'all';drawK()});ky.addEventListener")
rep("const e=at();if(!e){km='kuso';drawK();window.FWG.find(r.id);location.hash='#games';return}", "let e=at();if(!e){km='all';drawK();e=at()}if(!e)return;")
rep("window.FWkuso={open:", "window.FWkuso={rows:RR,D:K5,val,lv:lvOf,name:r=>GM.get(r.id)?.n||r.n||'Steam '+r.id,no:r=>{const b=o=>`FW-KS-${(o.d||'').replace(/-/g,'')||'0'}-${o.id}`,k=b(r),L=RR.flatMap(o=>[...vers(o)].reverse()).filter(o=>b(o)===k),i=L.findIndex(o=>o.who===r.who&&(o.ver||'')===(r.ver||''));return i>0?`${k}-${i+1}`:k},pic:r=>CV.has(r.id)?`covers/${r.id}.jpg`:'',open:")
# ---- 遊戲庫搜尋不到（七輪 22）
rep("`<p>找不到這款，可能${WHO?'大狼':'猩猩'}還沒被它折磨過。</p>`", "window.FWnone('games',q.value.trim()||tg)")
# ---- 新模組：最近看過＋換日、三分鐘路線、鑑定證書、OBS 總控台
rep('</head>', '<style id="fw-r710">\n' + open(os.path.join(here, 'fw-r710.css'), encoding='utf-8').read() + '</style>\n</head>')
for f in ['fw-seen', 'fw-walk', 'fw-cert', 'fw-obst']:
    rep('</body>', f'<script id="{f}js">\n' + open(os.path.join(here, f + '.js'), encoding='utf-8').read() + '</script>\n</body>')
# ---- 開台狀態查不到時不能一直掛著「正在直播」：連續 3 次（約 3 分鐘）沒有得到看得懂的回答，就先收起來
rep("if(!r.ok)continue;const t=(await r.text()).trim();ok=true;", "const t=r.ok?(await r.text()).trim():'',live=/^\\d+ (year|month|week|day|hour|minute|second)/i.test(t);if(!live&&!/offline/i.test(t))throw 0;ok=true;L.miss=0;")
rep("const up=!/offline|error|not found|invalid/i.test(t)&&/\\d/.test(t);", "const up=live;")
rep("if(up&&!was1&&hero.goTo)hero.goTo(L.s)}catch(e){}}", "if(up&&!was1&&hero.goTo)hero.goTo(L.s)}catch(e){L.miss=(L.miss||0)+1;if(L.miss>=3)set(L,'')}}")
rep("window.__tw={st:{...ST},ok};", "window.__tw={st:{...ST},ok,bad:LV.filter(L=>L.miss>=3).map(L=>L.c)};")
# ---- 2026-12-31 外部精修清單補做第一批：場次時間可以換時區、共用小工具和 11 個新模組（CSS 在 fw-b11.css）
rep("const stT=r=>r.st==='tbd'?'未定':r.t;", "const stT=r=>r.st==='tbd'?'未定':/^\\d{1,2}:\\d\\d$/.test(r.t||'')?`<time data-tz=\"${dateOf(r.d).toISOString().slice(0,10)}T${r.t.padStart(5,'0')}\">${r.t}</time>`:esc(r.t||'');")
rep('</head>', '<style id="fw-b11">\n' + open(os.path.join(here, 'fw-b11.css'), encoding='utf-8').read() + '</style>\n</head>')
for f in ['fw-kit', 'fw-tlday', 'fw-eatmap', 'fw-wantvote', 'fw-petmap', 'fw-duo', 'fw-toylab', 'fw-myshow', 'fw-tz', 'fw-imgst', 'fw-repair']:
    rep('</body>', f'<script id="{f}js">\n' + open(os.path.join(here, f + '.js'), encoding='utf-8').read() + '</script>\n</body>')
# ---- 2026-12-31 外部精修清單補做第二批：紀念品櫃 #keep（資料在 fw-fun.js 的 FW.pass.kp）
rep('</head>', '<style id="fw-keepcss">\n' + open(os.path.join(here, 'fw-keep.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-keepjs">\n' + open(os.path.join(here, 'fw-keep.js'), encoding='utf-8').read() + '</script>\n</body>')
# ---- 2026-12-31 外部精修清單補做第三批：直播抽選台 #draw-live 和直播畫面 ?obs=stage
rep('</head>', '<style id="fw-stagecss">\n' + open(os.path.join(here, 'fw-stage.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-stagejs">\n' + open(os.path.join(here, 'fw-stage.js'), encoding='utf-8').read() + '</script>\n</body>')
# ---- 2026-12-31 OBS 資訊卡 ?obs=card（要排在 fw-stage 後面，用它的主題外框）
rep('</head>', '<style id="fw-obscardcss">\n' + open(os.path.join(here, 'fw-obscard.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-obscardjs">\n' + open(os.path.join(here, 'fw-obscard.js'), encoding='utf-8').read() + '</script>\n</body>')
# ---- 2026-12-31 用 13 張素材做的：實況桌、主題游標、限定章、徽章展示框、包裝動畫、失物招領處
rep('</head>', '<style id="fw-propscss">\n' + open(os.path.join(here, 'fw-props.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-propsjs">\n' + open(os.path.join(here, 'fw-props.js'), encoding='utf-8').read() + '</script>\n</body>')
# 展品視窗、點歌清單的英文標籤
rep('</body>', '<script id="fw-endlgjs">\n' + open(os.path.join(here, 'fw-endlg.js'), encoding='utf-8').read() + '</script>\n</body>')
# ---- 2026-12-31 部分執行補完第一批：參觀設定（最早執行的部分 fw-prefs0.js 放在 <head>，跟夜燈版同一段）
rep('</head>', '<style id="fw-prefscss">\n' + open(os.path.join(here, 'fw-prefs.css'), encoding='utf-8').read() + '</style>\n<script>FWP.css()</script>\n</head>')
rep('</body>', '<script id="fw-prefsjs">\n' + open(os.path.join(here, 'fw-prefs.js'), encoding='utf-8').read() + '</script>\n</body>')
rep("""${same?' cont':''}${on&&r.st==='cancel'?' cxl':''}">""", """${same?' cont':''}${on&&r.st==='cancel'?' cxl':''}"${on?` data-sd="${x.toISOString().slice(0,10)}|${r.who}|${r.st==='tbd'?'':esc(r.t||'')}"`:''}>""")
rep('</body>', '<script id="fw-schedlogjs">\n' + open(os.path.join(here, 'fw-schedlog.js'), encoding='utf-8').read() + '</script>\n</body>')
rep('<div class="fw-mtools">', '<div class="fw-mtools"><button class="fw-snd" type="button" data-prefs>⚙ 參觀設定</button>')
rep('<div class="fw-tools">', '<div class="fw-tools"><button class="fw-snd" type="button" data-prefs title="參觀設定" aria-label="參觀設定">⚙</button>')
rep('<a class="ftadm" href="privacy/">', '<button type="button" class="ftadm" data-prefs>⚙ 參觀設定</button><a class="ftadm" href="privacy/">')
# ---- 2026-12-31 部分執行補完第二批：展品視窗的麵包屑、館藏編號、其他館的同作品
for f in ['fw-item', 'fw-book', 'fw-tour', 'fw-weather']:
    rep('</head>', f'<style id="{f}css">\n' + open(os.path.join(here, f + '.css'), encoding='utf-8').read() + '</style>\n</head>')
    rep('</body>', f'<script id="{f}js">\n' + open(os.path.join(here, f + '.js'), encoding='utf-8').read() + '</script>\n</body>')
# ---- 2026-12-31 未執行清單補做第一批：首頁先看 30 秒、單場節目頁 #show/<場次>
rep("const go=()=>{const h=location.hash.slice(1);const isPet=", "const go=()=>{const h=location.hash.slice(1).replace(/^show\\/.*/,'show');const isPet=")
rep("live:['schedule','live','multi','clips']", "live:['schedule','live','multi','clips','show']")
# 小夥伴生日、歌曲時間軸、重新鑑定的版本切換、送驗檔案
rep("let km='kuso',kyr='';", "let km='kuso',kyr='';\n  /* 重新鑑定（2026-12-31）：r 是最新的一份，舊的在 r.vs（新到舊）。榜單一律用最新版本；卡片可以切換看舊的 */\n  const VS=new Map(),VN_=new Map(),vers=r=>{if(!VS.has(r))VS.set(r,[r,...(Array.isArray(r.vs)?r.vs:[]).map(o=>({...o,id:r.id,n:r.n,who:r.who}))]);return VS.get(r)},cur=r=>vers(r)[VN_.get(r)||0]||r,vsel=r=>vers(r).length<2?'':`<span class=\"ks-vs\" role=\"group\" aria-label=\"鑑定版本\">${vers(r).map((o,i)=>`<button type=\"button\" data-kvs=\"${RR.indexOf(r)}|${i}\" aria-pressed=\"${i===(VN_.get(r)||0)}\">${esc(o.ver||(i?'舊版本':'最新版本'))}${o.d?` ${esc(o.d.slice(0,7).replace('-','/'))}`:''}</button>`).join('')}</span>`;")
rep("const txt=(r,i)=>`", "const txt=(R,i,r=cur(R))=>`")
rep("鑑定${r.d?'・'+esc(r.d.replace(/-/g,'/')):''}</span>`;", "鑑定${r.d?'・'+esc(r.d.replace(/-/g,'/')):''}</span>${vsel(R)}`;")
rep("const say=r=>`${lvOf(", "const say=(R,r=cur(R))=>`${lvOf(")
rep('data-kcert="${RR.indexOf(r)}"', 'data-kcert="${RR.indexOf(R)}" data-kcv="${VN_.get(R)||0}"')
rep("const seal=r=>`", "const seal=(R,r=cur(R))=>`")
rep("const v=top?val(top,t.dataset.k):null;", "const v=top?val(cur(top),t.dataset.k):null;")
rep("${K5.map(([k,l])=>{const v=val(r,k);return `<div class=\"${k===km?'on':''}\">", "${K5.map(([k,l])=>{const v=val(cur(r),k);return `<div class=\"${k===km?'on':''}\">")
rep("。每項滿分 10 分`:'';", "。每項滿分 10 分${l.some(x=>vers(x.r).length>1)?'，榜單用最新版本的分數':''}`:'';")
rep("window.FWkuso={rows:RR,", "document.getElementById('kuso').addEventListener('click',e=>{const b=e.target.closest('[data-kvs]');if(!b)return;const[i,n]=b.dataset.kvs.split('|').map(Number);VN_.set(RR[i],n);drawK();document.querySelector(`[data-kvs=\"${i}|${n}\"]`)?.focus({preventScroll:true})});window.FWkuso={rows:RR,vers,")
rep("""<p><b>🎤 總共唱過 ${ps.length} 次</b></p>${ps.length?`<ul>${ps.map(x=>`<li${x.d===day?' class="fw-hit"':''}><span>${fmt(x.d)}</span>""", """<p><b>${ps.length>1?`有紀錄的演唱 ${ps.length} 次`:ps.length?'目前有一次演唱紀錄':'還沒有演唱紀錄'}</b></p>${ps.length?`<ol class="sg-tl">${[...ps].reverse().map((x,i,L)=>`<li${x.d===day?' class="fw-hit"':''}><b>${fmt(x.d)}</b>${L.length>1&&i===0?'<em>有紀錄的第一次</em>':''}${L.length>1&&i===L.length-1?'<em>最近一次</em>':''}""")
rep(""":'<span style="color:var(--soft)">沒有存檔連結</span>'}</li>`).join('')}</ul>`:''}`;""", """:'<p style="color:var(--soft)">沒有公開回放，只留下日期</p>'}</li>`).join('')}</ol>`:''}`;""")
# 媒體素材包：清單、大小、更新日期都來自 presskit/list.json（presskit.py 產生）；單檔下載的清單打開時才讀（fw-lab.js）
PKL = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../presskit/list.json'), encoding='utf-8'))
rep('<a href="presskit.zip" download><b>⬇ 下載全部（ZIP）</b><span>Logo、圖示、頭像、色碼</span></a><a href="og.png" download><b>品牌主視覺</b><span>1200×630 PNG</span></a><a href="icon-512.png" download><b>網站圖示</b><span>512×512 PNG</span></a>',
    f'<a href="presskit.zip" download><b>下載全部（ZIP）</b><span>介紹 PDF、插圖、頭像、標誌、色碼</span><small data-noi18n>{PKL["size"]}，{PKL["d"].replace("-", "/")}</small></a><details class="pkl"><summary>單獨下載</summary><div aria-live="polite"></div></details><p class="small">可用於合作宣傳、聯動縮圖與報導，請勿變形、改色或加上其他品牌。</p>')
# 補充內容（fw-more.js）：黑膠帶路和便條、練歌筆記、成長手冊；排在主程式前面，第一次畫詳情時就用得到
rep("${v.story?`<p class=\"vstory\">${esc(v.story)}</p>`:''}</div>", "${window.FWmo.lp(v)}</div>")
rep("<ol>${v.tr.map(x=>`<li>${esc(x)}</li>`)", "<ol>${v.tr.map(x=>`<li${window.FWmo.isTk(v,x)?' class=\"mo-pick\"':''}>${esc(x)}${window.FWmo.isTk(v,x)?'<em>私心推薦</em>':''}</li>`)")
rep(""":'<p style="color:var(--soft)">沒有公開回放，只留下日期</p>'}</li>`).join('')}</ol>`:''}`;""", """:'<p style="color:var(--soft)">沒有公開回放，只留下日期</p>'}</li>`).join('')}</ol>`:''}${window.FWmo.song(r)}`;""")
rep("""      <h3 class="rm-s">相片牆 <small>""", """      ${window.FWmo.pet(p,ph,ds)}
      <h3 class="rm-s">相片牆 <small>""")
# 精華：成員和情緒兩排篩選可以交叉，各自清除；沒有任何標籤時只有成員那一排
rep("""<small class="clp">參與：${pps(c).map(esc).join('、')}</small>`:''}</div>""", """<small class="clp">參與：${pps(c).map(esc).join('、')}</small>`:''}${mds(c).length?`<p class="mo-md">${mds(c).map(m=>`<span>${esc(m)}</span>`).join('')}</p>`:''}</div>""")
rep("const card=(c,i)=>{const id=yt(c.url);", "const mds=c=>Array.isArray(c.md)?c.md.filter(x=>typeof x==='string'&&x):[];const card=(c,i)=>{const id=yt(c.url);")
rep("let cw='';const clf=document.getElementById('clf');", "let cw='',cm='';const clf=document.getElementById('clf'),clm=document.createElement('div'),cms=[...new Set(L.flatMap(mds))];clm.id='clm';clm.className=clf.className;clm.setAttribute('role','group');clm.setAttribute('aria-label','情緒');if(cms.length)clf.after(clm);clm.addEventListener('click',e=>{const b=e.target.closest('[data-cm]');if(b){cm=b.dataset.cm;drawC();clm.querySelector(`[data-cm=\"${cm}\"]`)?.focus()}});document.getElementById('clg').addEventListener('click',e=>{if(e.target.closest('[data-cx]')){cw=cm='';drawC()}});")
rep("const l=L.filter(c=>!cw||chn(c)===cw||pps(c).includes(cw));document.getElementById('clg').innerHTML=l.length?", "clm.innerHTML=['全部情緒',...cms].map((m,i)=>`<button class=\"chip\" type=\"button\" data-cm=\"${i?esc(m):''}\" aria-pressed=\"${(i?m:'')===cm}\">${esc(m)}</button>`).join('');const l=L.filter(c=>(!cw||chn(c)===cw||pps(c).includes(cw))&&(!cm||mds(c).includes(cm)));document.getElementById('clg').innerHTML=!l.length&&L.length?'<p class=\"lvo\">這個組合還沒有精華　<button type=\"button\" class=\"btn\" data-cx>清除條件</button></p>':l.length?")
css = open(os.path.join(here, 'fw-more.css'), encoding='utf-8').read()
rep('</head>', '<style id="fw-morecss">\n' + css + '</style>\n</head>')
rep('<script id="fw-askjs">', '<script id="fw-morejs">\n' + open(os.path.join(here, 'fw-more.js'), encoding='utf-8').read() + '</script>\n<script id="fw-askjs">')
for f in ['fw-first', 'fw-show', 'fw-bday', 'fw-lab', 'fw-quad', 'fw-toyset', 'fw-gazette', 'fw-juke', 'fw-lexicon', 'fw-awards']:
    rep('</head>', f'<style id="{f}css">\n' + open(os.path.join(here, f + '.css'), encoding='utf-8').read() + '</style>\n</head>')
    rep('</body>', f'<script id="{f}js">\n' + open(os.path.join(here, f + '.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2027-01-02：館刊 #gazette 的資料行（資料 repo 的 gazette 集合匯出）；鑑定短評後面簽上本人的簽名（fw-more.js 的 sign）
rep('<script id="fw-gazettejs">', '<script id="fw-gzdata">\nconst GZ=[];\nconst LX=[];\nconst AW=[];\n</script>\n<script id="fw-gazettejs">')
rep("${r.s?`<q>${esc(r.s)}</q>`:''}<button class=\"ks-ct\"", "${r.s?`<q>${esc(r.s)}</q>${window.FWmo?.sign(R.who,'ks-sg')||''}`:''}<button class=\"ks-ct\"")
# 2027-01-02：成員短評和受害者名單放在鑑定報告下面，精華卡片下面放前因後果（fw-more.js）
rep('${say(top)}</div>', "${say(top)}${window.FWmo?.rv(top)||''}</div>")
rep('${say(r)}${seal(r)}</article>', "${say(r)}${seal(r)}${window.FWmo?.rv(r)||''}</article>")
rep("${mds(c).length?`<p class=\"mo-md\">", "${window.FWmo?.clip(c)||''}${mds(c).length?`<p class=\"mo-md\">")
# 2027-01-01：黑膠收藏間的「我們的聆聽設備」（fw-hifi.js／.css，資料 HF）。和實況裝備庫（GR）分開，裝備庫的說明和分類不再提聽黑膠
rep('  <div id="vroom"></div>\n', '  <div id="vroom"></div>\n  <div id="hfroom"></div>\n')
rep('伍輪開台、唱歌、聽黑膠用的器材', '伍輪開台、唱歌用的器材')
rep('</head>', '<style id="fw-hificss">\n' + open(os.path.join(here, 'fw-hifi.css'), encoding='utf-8').read() + '</style>\n</head>')
rep('</body>', '<script id="fw-hfdata">\nconst HF=[];\n</script>\n<script id="fw-hifijs">\n' + open(os.path.join(here, 'fw-hifi.js'), encoding='utf-8').read() + '</script>\n</body>')
# 只有大梅或 CC 開台時，不切換首頁主視覺：主視覺只有珞珞、諾琳兩張，切到不存在的那張會整片空白（2027-01-01）
rep("if(up&&!was1&&hero.goTo)hero.goTo(L.s)", "if(up&&!was1&&L.s!=null&&hero.goTo)hero.goTo(L.s)")
# 2027-01-02：各館的大名牌按鈕和館名圖示（fw-plates.js／.css），要在每一館的按鈕都畫好之後
rep('</head>', '<style id="fw-platescss">\n' + open(os.path.join(here, 'fw-plates.css'), encoding='utf-8').read().replace('@ROOM 由', '＠ROOM 由').replace('@ROOM', ONROOM) + '</style>\n</head>')
rep('</body>', '<script id="fw-platesjs">\n' + open(os.path.join(here, 'fw-plates.js'), encoding='utf-8').read() + '</script>\n</body>')
# 2027-01-02：查不到開台狀態時的說明。原本是舊版網站留下的字，叫人去「伍輪官網」，但觀眾已經在官網上了
rep('這個網址看不到即時狀態，請到 Twitch 看看有沒有開台', '暫時查不到開台狀態，請到 Twitch 看看有沒有開台')
s, n = re.subn(r"note\.innerHTML='這個版本的網站不能(?:連到|播放) Twitch[^']*'", "note.textContent='暫時查不到開台狀態，請直接到 Twitch 看看。'", s); assert n == 2, n
# 2027-01-02：晚上展館頁是深色模式，淺色卡片裡沒勾的方框會變成實心深灰，看起來像已經勾了；勾選框一律用淺色的
rep('</head>', '<style id="fw-checkcss">input:is([type=checkbox],[type=radio]){color-scheme:light}</style>\n</head>')
# 2027-01-02：選單開著時點上方的大項（例如「粉絲互動」），換頁後選單也要收起來
rep("if(!e.target.closest('.dd'))dset(null,false)", "if(!e.target.closest('.dd')||e.target.closest('.nav .dd>a'))dset(null,false)")
open(p, 'w', encoding='utf-8').write(s); print('ok', p)
