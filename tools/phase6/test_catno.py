#!/usr/bin/env python3
"""館藏編號的測試：不換號、不重複、不回收；PR 也不能改掉 main 上已經發出去的號碼。"""
import json, os, subprocess
from gen_catno import grow, F, ROOT, current
a = grow({}, {'VN': ['a', 'b', 'c']}); assert a['VN'] == ['a', 'b', 'c']
b = grow(a, {'VN': ['z', 'c', 'a']}); assert b['VN'] == ['a', 'b', 'c', 'z'], '撤展、換順序、補登之後號碼變了'
assert grow(b, {'VN': ['b']})['VN'] == b['VN'], '重新上架換了號碼'
with open(F, encoding='utf-8') as f: now = json.load(f)
for k, L in now.items(): assert len(L) == len(set(L)), k + ' 有重複'
for k, L in current().items(): assert set(L) <= set(now[k]), k + ' 有展品沒有編號，跑一次 gen_catno.py'
r = subprocess.run(['git', 'show', 'origin/main:catno.json'], cwd=ROOT, capture_output=True, text=True)
if r.returncode == 0:
    for k, L in json.loads(r.stdout).items(): assert now.get(k, [])[:len(L)] == L, k + ' 改掉了已經發出去的號碼'
print('館藏編號測試通過')
