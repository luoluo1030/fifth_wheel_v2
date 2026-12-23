#!/usr/bin/env python3
"""下播小幫手的測試（不連網）。用法：python3 tools/phase6/test_stream_end.py"""
import datetime, re, urllib.parse
import stream_end as E
now = datetime.datetime(2026, 12, 23, 16, 0, tzinfo=datetime.timezone.utc); bad = 0


def ok(c, n):
    global bad
    print(('✅ ' if c else '❌ ') + n); bad += not c


row = {'c': 'luoluo1030', 'title': '糞作 *開箱*', 'game': 'PowerWash Simulator', 'start': '2026-12-23T12:00:00Z', 'min': 192, 'vod': 'https://www.twitch.tv/videos/1'}
clip = lambda at, ch='luoluo1030', t='洗到崩潰': {'ch': ch, 'title': t, 'url': 'https://clips.twitch.tv/Abc', 'at': at}
t = E.message(row, [clip('2026-12-23T13:00:00Z'), clip('2026-12-22T13:00:00Z', t='昨天的'), clip('2026-12-23T13:00:00Z', 'noreen_cani', '別台的')], 'https://x.test/')
Q = [dict(urllib.parse.parse_qsl(urllib.parse.urlparse(u).query)) for u in re.findall(r'<(https://x\.test/admin/[^>]+)>', t)]
ok('珞珞' in t and '3 小時 12 分' in t and r'\*開箱\*' in t, '標題、長度，特殊符號不會變成 Discord 語法')
ok(Q == [{'new': 'hl', 'url': 'https://clips.twitch.tv/Abc', 'title': '洗到崩潰', 'who': 'l'}, {'new': 'song', 'd': '2026-12-23', 'who': 'l'}, {'new': 'rv', 'g': 'PowerWash Simulator'}], '三個連結都帶好資料，只列這場這台的剪輯')
t = E.message({**row, 'c': 'noreen_cani', 'game': 'Music', 'start': '2026-12-23T17:30:00Z', 'min': 60, 'vod': None}, [], 'https://x.test/')
ok('諾琳' in t and '記下今天唱的歌' in t and 'new=rv' not in t and 'd=2026-12-24' in t and 'VOD' not in t and '1 小時・' not in t, '歌回不問遊戲評論，日期用台北時間')
ok(len(E.message({**row, 'title': '長' * 140}, [clip('2026-12-23T13:00:00Z', t='剪' * 100)] * 5, 'https://luoluo1030.github.io/fifth_wheel_v2/')) < 1900, '最長的訊息也不會被 Discord 截斷')
v = lambda s, d='1h2m3s': {'created_at': s, 'duration': d, 'title': 'V', 'url': 'https://www.twitch.tv/videos/2'}
got = E.catch_up([row], 'luoluo1030', [v('2026-12-23T12:00:20Z'), v('2026-12-22T12:00:00Z'), v('2026-12-10T12:00:00Z')], now)
ok([(x['start'], x['min']) for x in got] == [('2026-12-22T12:00:00Z', 62)], '漏掉的短直播會補，已經有的和太舊的不補')
ok([x['start'][:10] for x in E.merge([row], got)] == ['2026-12-23', '2026-12-22'] and len(E.merge([row], [dict(row)])) == 1, '新的在前，不會重複')
ok(E.should_remind(row, now) and not E.should_remind({**row, 'min': 5}, now) and not E.should_remind(got[0], now), '測試用的短直播、昨天的直播不提醒')
print('全部通過' if not bad else f'{bad} 項沒過'); raise SystemExit(bool(bad))
