#!/usr/bin/env python3
"""把網址裡的舊網站 luoluo1030.github.io/fifth_wheel/ 換成新網站 /fifth_wheel_v2/。
舊網站已不再更新：canonical、分享預覽、黑膠圖片來源、日曆訂閱和「到線上版」的連結都要指向新網站。
只改這個 repo 裡的檔案，不會動到舊的 fifth_wheel repo。
用法：python3 tools/phaseD/site_url.py <檔案> [<檔案> …]"""
import re, sys
OLD = re.compile(r'github\.io/fifth_wheel(?![\w])')
for p in sys.argv[1:]:
    s = open(p, encoding='utf-8').read()
    s2, n = OLD.subn('github.io/fifth_wheel_v2', s)
    if n:
        open(p, 'w', encoding='utf-8').write(s2)
    print(p, n)
