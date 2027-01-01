#!/usr/bin/env python3
"""重建 index.html（tools/build_all.sh）時保留後台匯出的資料行，以及 Steam 排程更新的遊戲圖鑑（G、G2）。
build_all.sh 會從最早的版本重新套用各個 Phase，資料行會回到舊內容；
這支程式在重建前把目前的資料行存起來，重建後放回去。
用法：python3 tools/phaseD/keep_data.py save <暫存檔>；python3 tools/phaseD/keep_data.py restore <暫存檔>"""
import json, re, sys
NAMES = ['SCH', 'SCHST', 'MEMS', 'PJ', 'RV', 'GP', 'SG', 'HL', 'AN', 'CS', 'WL', 'RQ', 'VN', 'PETS', 'PPH', 'PDI', 'AU', 'FAN', 'WC', 'DAYS', 'THEME', 'BIZ', 'MK', 'MK2', 'G', 'GS', 'G2', 'GS2', 'WQ', 'SCH30', 'CD', 'OF', 'GR', 'BK', 'FM', 'FA', 'TL', 'TY', 'TS', 'CB', 'WT', 'CR', 'EA', 'MT', 'NW', 'HF', 'GZ', 'LX', 'AW', 'PO']
mode, tmp = sys.argv[1], sys.argv[2]
s = open('index.html', encoding='utf-8').read()
if mode == 'save':
    out = {}
    for n in NAMES:
        m = re.search(r'^const ' + n + r'=.*$', s, re.M)
        if m: out[n] = m.group(0)
    json.dump(out, open(tmp, 'w', encoding='utf-8'), ensure_ascii=False)
else:
    keep = json.load(open(tmp, encoding='utf-8')); n_ok = 0
    for n, line in keep.items():
        m = re.search(r'^const ' + n + r'=.*$', s, re.M)
        if m and m.group(0) != line:
            s = s[:m.start()] + line + s[m.end():]; n_ok += 1
    open('index.html', 'w', encoding='utf-8').write(s)
    print(f'保留了 {n_ok} 個後台資料行')
