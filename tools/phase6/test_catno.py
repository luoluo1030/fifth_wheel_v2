#!/usr/bin/env python3
"""館藏編號的測試：不換號、不重複、不回收；PR 也不能改掉 main 上已經發出去的號碼。"""
import json, os, subprocess
from gen_catno import grow, F, ROOT, current
a = grow({}, {'VN': ['a', 'b', 'c']}); assert a['VN'] == ['a', 'b', 'c']
b = grow(a, {'VN': ['z', 'c', 'a']}); assert b['VN'] == ['a', 'b', 'c', 'z'], '撤展、換順序、補登之後號碼變了'
assert grow(b, {'VN': ['b']})['VN'] == b['VN'], '重新上架換了號碼'
with open(F, encoding='utf-8') as f: now = json.load(f)
for k, L in now.items(): assert len(L) == len(set(L)), k + ' 有重複'
# 後台剛上架的展品，要等這個檢查過了，gen_site.py 才會編號；所以這裡不能要求「已經有號碼」，不然檢查和編號會互相卡住（2027-01-01）
g = grow(now, current())
for k, L in now.items(): assert g[k][:len(L)] == L, k + ' 補編新展品時改到舊號碼'
for k, L in current().items(): assert set(L) <= set(g[k]), k + ' 有展品編不到號碼'
wait = sum(len(L) - len(now.get(k, [])) for k, L in g.items())
if wait: print(f'{wait} 件新展品等 gen_site.py 編號')
r = subprocess.run(['git', 'show', 'origin/main:catno.json'], cwd=ROOT, capture_output=True, text=True)
if r.returncode == 0:
    for k, L in json.loads(r.stdout).items(): assert now.get(k, [])[:len(L)] == L, k + ' 改掉了已經發出去的號碼'
print('館藏編號測試通過')
