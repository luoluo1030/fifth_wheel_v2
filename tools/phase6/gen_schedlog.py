#!/usr/bin/env python3
"""直播異動紀錄（2026-12-31，外部精修 R08-12）：比對週表和上一次的快照，產生 schedlog.json 給週表頁讀。gen_site.py 每次會呼叫。

schedlog.json：{"snap":{日期:{"at":第一次公開的時間,"L":[場次…]}}, "log":[{"at","d","who","k","a","b","g"}…]}（log 舊的在前）
k：time 改時間（a 原本、b 現在）｜cancel 停播｜back 恢復｜game 換遊戲（a→b）｜guest 新來賓（b）｜add 加開
- 第一次看到的日期只存快照，不算異動；第一次公開後 30 分鐘內的修改當作打錯字更正
- 一次有 3 天以上同時變動，是換上新的一週（舊週表先套到新日期），整批只更新快照
- 週表設成「還沒公布」「這週休假」時不比對；過去的日子不再記，異動留 14 天"""
import datetime as dt, json, os, re
from sitedata import ROOT, html, const
TZ = dt.timezone(dt.timedelta(hours=8)); GRACE = 30; MANY = 3; KEEP = 14
F = os.path.join(ROOT, 'schedlog.json')


def slot(r):
    return {'who': r['who'], 't': '' if r.get('st') == 'tbd' else str(r.get('t') or ''), 'g': str(r.get('g') or ''), 'p': [x for x in r.get('p') or [] if isinstance(x, str)],
            'st': r.get('st') if r.get('st') in ('cancel', 'tbd') else ''}


def rows(sch, sch30, st, now, slot=slot):
    """現在的週表攤成 {日期: [場次]}；只有今天以後、確定有公開的日子。"""
    today = now.date(); mon = today - dt.timedelta(days=now.weekday()); out = {}
    paused = st.get('st') in ('unpub', 'off') and not (st.get('until') and today.isoformat() > st['until'])
    plan = {}
    for r in sch30:
        if re.fullmatch(r'\d{4}-\d{2}-\d{2}', str(r.get('date') or '')): plan.setdefault(r['date'], []).append(r)
    for w in range(6):
        wk = [mon + dt.timedelta(days=7 * w + i) for i in range(7)]
        if w == 0 and paused or w and not any(d.isoformat() in plan for d in wk): continue
        for d in wk:
            k = d.isoformat()
            if d < today: continue
            L = plan.get(k) or [r for r in sch if (int(r.get('d', -1)) - 1) % 7 == d.weekday()]
            out[k] = [slot(r) for r in L if r.get('who')]
    return out


def diff(old, new, d, at, log):
    """同一天的場次配對：同一位主播裡，先配時間一樣的，再配遊戲一樣的，剩下的照順序。"""
    ev = []; add = lambda k, r, **x: ev.append({'at': at, 'd': d, 'who': r['who'], 'k': k, **x, 'g': r['g']})
    A, B = [dict(r) for r in old], [dict(r) for r in new]; pair = []
    for same in (lambda a, b: a['t'] == b['t'] and a['g'] == b['g'], lambda a, b: a['t'] == b['t'], lambda a, b: a['g'] == b['g'], lambda a, b: True):
        for a in A[:]:
            b = next((b for b in B if b['who'] == a['who'] and same(a, b)), None)
            if b: pair.append((a, b)); A.remove(a); B.remove(b)
    for a, b in pair:
        ca, cb = a['st'] == 'cancel', b['st'] == 'cancel'
        if cb:
            if not ca: add('cancel', b, a=a['t'])
            continue
        if ca: add('back', b, a=a['t'], b=b['t'])
        elif a['t'] != b['t']: add('time', b, a=a['t'], b=b['t'])
        if a['g'] != b['g']: add('game', b, a=a['g'], b=b['g'])
        for n in b['p']:
            if n not in a['p']: add('guest', b, b=n)
    for a in A:
        if a['st'] != 'cancel': add('cancel', a, a=a['t'])
    for b in B:
        if b['st'] == 'cancel': continue
        last = next((x for x in reversed(log) if x['d'] == d and x['who'] == b['who']), None)   # 整筆刪掉又放回來，算恢復
        add('back' if last and last['k'] == 'cancel' else 'add', b, b=b['t'])
    return ev


def update(state, cur, now):
    at = now.strftime('%Y-%m-%dT%H:%M'); today = now.date().isoformat(); snap = dict(state.get('snap') or {}); log = list(state.get('log') or [])
    evs = []; hit = set()
    for d, L in cur.items():
        o = snap.get(d)
        if o:
            e = diff(o['L'], L, d, at, log)
            if e: hit.add(d)
            if e and now.replace(tzinfo=None) - dt.datetime.fromisoformat(o['at']) >= dt.timedelta(minutes=GRACE): evs += e
        if L or o: snap[d] = {'at': o['at'] if o else at, 'L': L}
    if len(hit) >= MANY:
        evs = []
        for d in hit: snap[d]['at'] = at
    cut = (now.date() - dt.timedelta(days=KEEP)).isoformat()
    return {'snap': {d: snap[d] for d in sorted(snap) if d >= today}, 'log': [x for x in log + evs if x['d'] >= cut][-80:]}


def main():
    s = html(); L = lambda n: const(s, n) if isinstance(const(s, n), list) else []
    try: old = json.load(open(F, encoding='utf-8'))
    except (OSError, ValueError): old = {}
    now = dt.datetime.now(TZ); new = update(old, rows(L('SCH'), L('SCH30'), const(s, 'SCHST') or {}, now), now)
    if new != old: open(F, 'w', encoding='utf-8').write(json.dumps(new, ensure_ascii=False, indent=1) + '\n')
    print(f'schedlog.json：快照 {len(new["snap"])} 天，異動 {len(new["log"])} 筆')


if __name__ == '__main__': main()
