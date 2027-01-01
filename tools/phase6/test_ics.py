#!/usr/bin/env python3
"""行事曆檔的規則測試：主台不是珞珞、諾琳時不能連到珞珞台。python3 tools/phase6/test_ics.py"""
import json, pathlib, re, sys, tempfile
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))
import make_ics as M
d = pathlib.Path(tempfile.mkdtemp())
sch = [{'d': i, 'who': w, 't': '20:00', 'g': '測試' + w} for i, w in enumerate('lnwcp', 1)]
(d / 'index.html').write_text('const SCH=' + json.dumps(sch, ensure_ascii=False) + ';\nconst MEMS=' + json.dumps([{'k': k, 'name': n} for k, n in zip('lncp', ('珞珞', '諾琳', 'CC', '大梅'))], ensure_ascii=False) + ';\n', encoding='utf-8')
M.HTML, M.ROOT, M.OUT = d / 'index.html', d, d / 'schedule.ics'
M.main()
t = M.OUT.read_text(encoding='utf-8').replace('\r\n ', '').replace('\n ', '')
ev = {re.search('測試(.)', b).group(1): b for b in t.split('BEGIN:VEVENT')[1:]}
assert set(ev) == set('lnwcp'), ev.keys()
for k, ch in (('l', 'luoluo1030'), ('n', 'noreen_cani')):
    assert f'URL:https://www.twitch.tv/{ch}' in ev[k] and f'LOCATION:Twitch @{ch}' in ev[k] and '待確認' not in ev[k], ev[k]
for k in 'wcp':
    assert 'URL:' + M.SITE + '#schedule' in ev[k] and 'LOCATION:直播頻道待確認' in ev[k], ev[k]
assert 'luoluo1030\\n' in ev['w'] and 'noreen_cani' in ev['w'], '伍輪全員兩台都要列出來'
assert all('twitch.tv' not in ev[k] for k in 'cp'), '其他主台不猜頻道'
print('ok 行事曆')
