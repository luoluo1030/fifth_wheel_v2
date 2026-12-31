#!/usr/bin/env python3
"""場次紀錄的規則測試：python3 tools/phase6/test_shows.py"""
import datetime as dt
import gen_shows as G
T = lambda s: dt.datetime.fromisoformat(s).replace(tzinfo=G.TZ); r = lambda **k: {'who': 'l', 't': '20:00', 'g': '甲', **k}
by = lambda L: {x['id']: x for x in L}
a = G.update([], {'2027-01-03': [r()], '2027-01-05': [r(), r(t='23:00', g='乙')]}, T('2027-01-01T10:00'))
assert list(by(a)) == ['2027-01-03-l', '2027-01-05-l', '2027-01-05-l-2'], a
b = by(G.update(a, {'2027-01-03': [r(t='21:00', g='丙')], '2027-01-05': [r(st='cancel')]}, T('2027-01-01T18:00')))
assert b['2027-01-03-l']['t'] == '21:00' and b['2027-01-03-l']['at'] == '2027-01-01T10:00', '改時間還是同一場'
assert b['2027-01-05-l']['st'] == 'cancel' and b['2027-01-05-l-2']['gone'] == 1, b
assert '2027-01-05-l-2' not in by(G.update(a, {'2027-01-03': [r()], '2027-01-05': [r()]}, T('2027-01-01T10:20'))), '30 分鐘內拿掉當成打錯字'
c = by(G.update(list(b.values()), {'2027-01-10': [r(g='新的一週')]}, T('2027-01-08T10:00')))
assert c['2027-01-03-l']['g'] == '丙' and 'gone' not in c['2027-01-03-l'] and '2027-01-10-l' in c, '過去的場次不會被新的一週改掉'
print('ok 場次紀錄')
