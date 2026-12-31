#!/usr/bin/env python3
"""單場節目頁的場次紀錄（2026-12-31，外部精修 R08-10、R08-11）：把週表上出現過的場次存進 shows.json，週表換新的一週以後，之前分享的連結還是找得到那一場。gen_site.py 每次會呼叫。

shows.json：{"list":[{"id":"2027-01-03-l","d","who","t","g","s","dur","p","st","at"}…]}，舊的在前
- id＝日期-誰，同一天同一位的第二場加 -2；改時間、換節目都還是同一個 id
- 過去的場次不再改。還沒到的場次從週表消失：第一次看到不滿 30 分鐘就拿掉（打錯字），不然標 gone，連結打得開但不算進集數
- 這裡只記「排過」，有沒有真的開台要看 streams.json，網頁自己對"""
import datetime as dt, json, os
from sitedata import ROOT, html, const
from gen_schedlog import TZ, GRACE, rows
F = os.path.join(ROOT, 'shows.json'); CAP = 600


def slot(r):
    o = {'who': r['who'], 't': '' if r.get('st') == 'tbd' else str(r.get('t') or ''), 'g': str(r.get('g') or '')}
    if r.get('s'): o['s'] = str(r['s'])
    if isinstance(r.get('dur'), (int, float)): o['dur'] = int(r['dur'])
    p = [x for x in r.get('p') or [] if isinstance(x, str)]
    if p: o['p'] = p
    if r.get('st') in ('cancel', 'tbd'): o['st'] = r['st']
    return o


def ids(d, L):
    """同一天的場次照時間排，配上 id"""
    n = {}; out = {}
    for r in sorted(L, key=lambda r: (r['who'], (r['t'] or '99').zfill(5))):
        n[r['who']] = n.get(r['who'], 0) + 1
        out[f"{d}-{r['who']}" + (f"-{n[r['who']]}" if n[r['who']] > 1 else '')] = r
    return out


def update(old, cur, now):
    today = now.date().isoformat(); at = now.strftime('%Y-%m-%dT%H:%M'); S = {x['id']: x for x in old}
    new = {i: {'id': i, 'd': d, **r} for d, L in cur.items() if d >= today for i, r in ids(d, L).items()}
    for i, r in new.items(): S[i] = {**r, 'at': S[i]['at'] if i in S else at}
    for i in [i for i, x in S.items() if x['d'] >= today and i not in new]:
        if now.replace(tzinfo=None) - dt.datetime.fromisoformat(S[i]['at']) < dt.timedelta(minutes=GRACE): del S[i]
        else: S[i] = {**S[i], 'gone': 1}
    return sorted(S.values(), key=lambda x: (x['d'], x['t'], x['id']))[-CAP:]


def main():
    s = html(); L = lambda n: const(s, n) if isinstance(const(s, n), list) else []
    try: old = json.load(open(F, encoding='utf-8'))['list']
    except (OSError, ValueError, KeyError): old = []
    now = dt.datetime.now(TZ); st = const(s, 'SCHST') or {}
    # 週表設成「還沒公布」「這週休假」時這週沒有資料，不能當成整週都取消了
    paused = st.get('st') in ('unpub', 'off') and not (st.get('until') and now.date().isoformat() > st['until'])
    cur = rows(L('SCH'), L('SCH30'), st, now, slot); keep = []
    if paused:
        sun = (now.date() + dt.timedelta(days=6 - now.weekday())).isoformat(); keep = [x for x in old if now.date().isoformat() <= x['d'] <= sun]; old = [x for x in old if x not in keep]
    new = sorted(update(old, cur, now) + keep, key=lambda x: (x['d'], x['t'], x['id']))
    if new != sorted(old + keep, key=lambda x: (x['d'], x['t'], x['id'])) or not os.path.exists(F):
        open(F, 'w', encoding='utf-8').write(json.dumps({'list': new}, ensure_ascii=False, indent=1) + '\n')
    print(f'shows.json：{len(new)} 場')


if __name__ == '__main__': main()
