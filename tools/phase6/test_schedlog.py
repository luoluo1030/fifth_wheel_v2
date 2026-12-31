#!/usr/bin/env python3
"""直播異動紀錄的規則測試：python3 tools/phase6/test_schedlog.py"""
import datetime as dt
import gen_schedlog as G
T = lambda d, h, m=0: dt.datetime(2027, 1, d, h, m, tzinfo=G.TZ)          # 2027-01-04 是週一
R = lambda d, t='20:00', g='A', who='l', **x: {'d': d, 't': t, 'g': g, 'who': who, **x}
def run(steps):
    st = {}
    for now, sch, *o in steps: st = G.update(st, G.rows(sch, o[0] if o else [], o[1] if len(o) > 1 else {}, now), now)
    return [(x['d'][8:], x['k'], x.get('a'), x.get('b')) for x in st['log']], st
b = [R(2), R(4, g='B', who='n'), R(0)]
def eq(n, a, w): assert a == w, f'{n}\n  得到 {a}\n  應該 {w}'; print('ok', n)
eq('第一次只存快照', run([(T(4, 9), b)])[0], [])
eq('同場延後→取消→恢復，順序正確', run([(T(4, 9), b), (T(4, 12), [R(2, '21:30'), *b[1:]]), (T(5, 9), [R(2, '21:30', st='cancel'), *b[1:]]), (T(5, 12), [R(2, '22:00'), *b[1:]])])[0],
   [('05', 'time', '20:00', '21:30'), ('05', 'cancel', '21:30', None), ('05', 'back', '21:30', '22:00')])
eq('換遊戲、新來賓、加開', run([(T(4, 9), b), (T(4, 12), [R(2, g='C', p=['CC']), *b[1:], R(4, '15:00', 'D')])])[0],
   [('05', 'game', 'A', 'C'), ('05', 'guest', None, 'CC'), ('07', 'add', None, '15:00')])
eq('整筆刪掉算停播，放回來算恢復', run([(T(4, 9), b), (T(4, 12), b[1:]), (T(4, 15), b)])[0], [('05', 'cancel', '20:00', None), ('05', 'back', None, '20:00')])
eq('公開 30 分鐘內是更正', run([(T(4, 9), b), (T(4, 9, 20), [R(2, '21:00'), *b[1:]])])[0], [])
eq('換上新的一週不算異動', run([(T(4, 9), b), (T(4, 12), [R(1, '21:00'), R(2, '19:00'), R(4, g='Z', who='n'), R(0, '18:00')])])[0], [])
eq('過去的日子不記', run([(T(6, 9), b), (T(6, 12), [R(2, '23:00'), *b[1:]])])[0], [])
eq('休假時不比對', run([(T(4, 9), b), (T(4, 12), b, [], {'st': 'off'}), (T(4, 15), b)])[0], [])
eq('時間從未定到確定', run([(T(4, 9), [R(2, st='tbd')]), (T(4, 12), [R(2, '21:00')])])[0], [('05', 'time', '', '21:00')])
l, st = run([(T(4, 9), b), (T(4, 12), [R(2, '21:30'), *b[1:]]), (T(20, 9), b)]); eq('14 天後清掉', l, [])
print('全部通過')
