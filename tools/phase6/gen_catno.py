#!/usr/bin/env python3
"""統一館藏編號（2026-12-31，外部精修 R06-19）：catno.json，gen_site.py 每次會呼叫。

{"VN":["展品 id",…], "CD":[…], …}：位置就是號碼，第 1 個是 FW-VN-0001。
- 只會往後加，不刪、不換位置：改名、調整順序、補登舊藏品都不會換號；撤展的 id 留在原位，號碼不會給別的展品，重新上架還是原本的號碼
- 時光標本沿用後台存好的 FW-年份-流水號，不另外編號
- 檔案讀不懂就停下來，不能重新編號"""
import json, os, re
from sitedata import ROOT, html, const
F = os.path.join(ROOT, 'catno.json')
SRC = {'VN': 'VN', 'TY': 'TS', 'GR': 'GR', 'BK': 'BK', 'FA': 'FA', 'PO': 'PO'}


def grow(old, now):
    """old：上次的編號表；now：{代號: [現在公開的 id]}。回傳新的編號表。"""
    out = {k: list(v) for k, v in old.items()}
    for k, ids in now.items():
        L = out.setdefault(k, []); have = set(L)
        for i in ids:
            if i and i not in have: L.append(i); have.add(i)
    return out


def current():
    s = html(); now = {}
    for k, n in SRC.items():
        L = const(s, n)
        now[k] = [str(x['id']) for x in L or [] if isinstance(x, dict) and x.get('id')]
    with open(os.path.join(ROOT, 'cards', 'cd.json'), encoding='utf-8') as f:
        now['CD'] = [str(c['id']) for c in json.load(f) if c.get('id')]
    return now


# 同一部作品的館藏互相連結（R04-12）：works.json。只列確認過的作品；代號 → [作品名, 搜尋用字, 規則]
WORKS = [['伊布', '伊布', r'伊布|eevee|イーブイ'], ['寶可夢', '寶可夢', r'pok[eé]mon|寶可夢|ポケモン'], ['葬送的芙莉蓮', '芙莉蓮', r'芙莉蓮|frieren|フリーレン'],
         ['Minecraft', 'Minecraft', r'minecraft'], ['英雄聯盟', 'League of Legends', r'league of legends|英雄聯盟|arcane']]
WF = os.path.join(ROOT, 'works.json')


def works():
    """每部作品在各館的展品（各館最多 3 件＋總數）；只有一件的作品不列。重新產生就好，不用保留舊的。"""
    s = html()
    with open(os.path.join(ROOT, 'cards', 'cd.json'), encoding='utf-8') as f: cd = json.load(f)
    H = {'vinyl': (const(s, 'VN') or [], 't', 'f'), 'films': (const(s, 'FM') or [], 'n', 'img'), 'books': (const(s, 'BK') or [], 'n', 'img'),
         'toys': (const(s, 'TS') or [], 'n', 'img'), 'fanart': (const(s, 'FA') or [], 'n', 'img'), 'cards': (cd, 'n', 'f')}
    out = []
    for n, q, rx in WORKS:
        r = re.compile(rx, re.I); o = {}
        for h, (L, t, img) in H.items():
            hit = [x for x in L if x.get('id') and r.search('\n'.join(str(x.get(k) or '') for k in (t, 'on', 'set', 'ser')))]
            if hit: o[h] = {'n': len(hit), 'L': [[str(x['id']), x[t], str(x.get(img) or '')] for x in hit[:3]]}
        if sum(v['n'] for v in o.values()) > 1: out.append({'t': n, 'q': q, 're': rx, 'h': o})
    return out


def main():
    old = {}
    if os.path.exists(F):
        with open(F, encoding='utf-8') as f: old = json.load(f)
        if not isinstance(old, dict) or not all(isinstance(v, list) for v in old.values()): raise SystemExit('catno.json 格式不對，先修好再跑（不能重新編號）')
    new = grow(old, current())
    if new != old:
        with open(F, 'w', encoding='utf-8') as f: f.write('{' + ',\n'.join(f'"{k}":' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in sorted(new.items())) + '}\n')
    with open(WF, 'w', encoding='utf-8') as f: json.dump(works(), f, ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__': main()
