#!/usr/bin/env python3
"""PR 防呆：網站 PR 不可以改到 index.html 的資料行（週表、黑膠、毛孩等，清單同 tools/phaseD/keep_data.py）。
資料只能從後台存檔 → 資料 repo 匯出更新。PR 如果帶著舊資料合併，會把網站資料蓋回舊版本（2026-12-17 發生過一次）。
用法：python3 tools/phase6/check_data_lines.py <比較的基準 commit>
比較「這個 PR 跟 main 分岔的地方」和 PR 最新版本的資料行，有不同就失敗。"""
import re, subprocess, sys, pathlib
here = pathlib.Path(__file__).resolve().parent
NAMES = re.search(r"NAMES = (\[.*?\])", (here.parent / 'phaseD' / 'keep_data.py').read_text(encoding='utf-8')).group(1)
NAMES = eval(NAMES)
base = subprocess.check_output(['git', 'merge-base', sys.argv[1], 'HEAD'], text=True).strip()
old = subprocess.check_output(['git', 'show', f'{base}:index.html'], text=True)
new = open('index.html', encoding='utf-8').read()
def line(s, n):
    m = re.search(r'^const ' + n + r'=.*$', s, re.M); return m.group(0) if m else None
bad = [n for n in NAMES if line(old, n) is not None and line(old, n) != line(new, n)]
if bad:
    print(f'::error::這個 PR 改到了網站資料行：{"、".join(bad)}。資料只能從後台更新；'
          '請用最新的 main 重新建置（sh tools/build_all.sh），讓資料行跟 main 一致。')
    sys.exit(1)
print(f'資料行沒有被改動（比對 {base[:7]}，共檢查 {len(NAMES)} 行）')
