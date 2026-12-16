#!/usr/bin/env python3
"""搬家後的前台小改動（build_all.sh 在 Phase 6 之後執行）。
- Cloudflare Web Analytics：後台「前台排版」填的代碼由資料 repo 匯出成 THEME.cfa（32 位十六進位），有填才載入統計；mock 模式不載入。
  THEME 是主程式區塊裡的 const，所以載入程式放在 THEME 那一行的下一行（資料行本身不動，匯出時照樣整行替換）。
用法：python3 tools/phaseD/build_index_d.py index.html"""
import re, sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
CF = ("/* Cloudflare Web Analytics（不用 cookie）：THEME.cfa 有填才載入 */"
      "{const t=(THEME&&THEME.cfa)||'';if(/^[0-9a-f]{32}$/.test(t)&&!(window.FW&&FW.mock)){const s=document.createElement('script');s.defer=true;"
      "s.src='https://static.cloudflareinsights.com/beacon.min.js';s.setAttribute('data-cf-beacon',JSON.stringify({token:t}));document.head.append(s)}}")
assert 'cloudflareinsights' not in s
m = re.search(r'^const THEME=.*$', s, re.M); assert m
s = s[:m.end()] + '\n' + CF + s[m.end():]
open(p, 'w', encoding='utf-8').write(s); print('ok', p)
