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
rep("const timer=setTimeout(()=>{if(!db)gate(", "const timer=setTimeout(()=>{if(!db&&!FW.gh?.waiting)gate(")
rep('（每天凌晨 00:00 自動同步）', '（存檔後約 1～2 分鐘自動更新）')
rep('公開網站還沒同步過，存檔後按「立即更新」或等每天凌晨 00:00 的自動同步。', '公開網站還沒同步過，存檔後約 1～2 分鐘會自動更新。')
s = s.replace('下次同步就會', '約 1～2 分鐘後就會')
os.makedirs(out, exist_ok=True)
# 前台連結、預覽與分享圖上的網址都指向新網站（舊的 /fifth_wheel/ 已不再更新）
s, k = re.subn(r'github\.io/fifth_wheel(?![\w])', 'github.io/fifth_wheel_v2', s)
assert k >= 5, k
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(s)
shutil.copy(os.path.join(here, 'gh-sw.js'), os.path.join(out, 'gh-sw.js'))
# 7. 保險：輸出檔不能有 token 或私人資料的樣子
bad = re.findall(r'github_pat_[A-Za-z0-9_]{20,}|ghp_[A-Za-z0-9]{20,}', s)
assert not bad, bad
print('ok', out)
