#!/usr/bin/env python3
"""從 index.html 的週表資料（const SCH / const MEMS）產生 schedule.ics，讓觀眾訂閱。

用法：在 repo 根目錄執行 `python3 tools/make_ics.py`。
- 週表代表「台北時間的這一週」（週一到週日）；SCH30（未來週表，每列有日期）這週有預排的日子就用預排，之後 5 週的預排也會放進來。
- 這週以前的舊行程會從原本的 schedule.ics 保留下來（最多 8 週），
  所以訂閱的人回頭看還找得到。
- 內容沒變時輸出也完全相同，不會產生多餘的 commit。
"""
import json, re, sys, datetime as dt
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HTML = ROOT / 'index.html'
OUT = ROOT / 'schedule.ics'
TZ = dt.timezone(dt.timedelta(hours=8))
SITE = 'https://luoluo1030.github.io/fifth_wheel_v2/'
TWITCH = {'l': 'luoluo1030', 'n': 'noreen_cani'}  # 伍輪全員（w）或其他主台：不猜頻道，寫「待確認」
KEEP_WEEKS = 8


def grab(name, s):
    m = re.search(r'const ' + name + r'=(\[.*?\]);\s*\n', s, re.S)
    if not m:
        sys.exit(f'找不到 const {name}')
    return json.loads(m.group(1))


def esc(t):
    return str(t).replace('\\', '\\\\').replace(';', '\\;').replace(',', '\\,').replace('\r', '').replace('\n', '\\n')


def fold(line):
    out, cur = [], ''
    for ch in line:
        if len((cur + ch).encode('utf-8')) > 73:
            out.append(cur)
            cur = ' ' + ch
        else:
            cur += ch
    out.append(cur)
    return '\r\n'.join(out)


# 分類訂閱：每一種各自一個檔。作客（參與欄有名字）也算在那個人的行事曆裡
def cats(r, short, shows):
    who, p, t = r.get('who') or '', r.get('p') or [], f"{r.get('g') or ''} {r.get('s') or ''}"
    out = []
    for k, n in (('l', 'luoluo'), ('n', 'noreen')):
        if who in (k, 'w') or short.get(k) in p:
            out.append(n)
    if who == 'w' or [n for n in p if n != short.get(who)] or re.search(r'\bft\.|聯動|連動', t, re.I):
        out.append('collab')
    if re.search(r'歌回|唱歌', t):
        out.append('songs')
    if any(n and n in t for n in shows):
        out.append('shows')
    return out


KINDS = {'luoluo': '珞珞開台週表', 'noreen': '諾琳開台週表', 'collab': '多人聯動', 'songs': '歌回', 'shows': '固定節目'}


def main():
    s = HTML.read_text(encoding='utf-8')
    sch, mems = grab('SCH', s), grab('MEMS', s)
    # 後台把週表設成「還沒公布」或「這週休假」時，行事曆不放這週的時段
    # 這週休假／還沒公布（有結束日的話，過了就恢復）
    mst = re.search(r'^const SCHST=(\{.*?\});\s*$', s, re.M)
    st = json.loads(mst.group(1)) if mst else {}
    today = dt.datetime.now(TZ).date().isoformat()
    paused = st.get('st') in ('unpub', 'off') and not (st.get('until') and today > st['until'])
    if paused:
        sch = []
    short = {m['k']: (m.get('name') or '').split('・')[0] or m['k'] for m in mems}
    short['w'] = '伍輪全員'
    mpj = re.search(r'^const PJ=(\[.*?\]);\s*$', s, re.M)  # 固定節目＝「專案」裡的節目名稱
    shows = [str(x.get('name') or '').strip() for x in (json.loads(mpj.group(1)) if mpj else [])]
    now = dt.datetime.now(TZ)
    monday = (now - dt.timedelta(days=now.weekday())).date()
    events, seen = [], {}
    # 未來週表（const SCH30，每列有 date）：這週有預排的日子就用預排取代 SCH，之後 30 天的預排也放進日曆
    m30 = re.search(r'^const SCH30=(\[.*?\]);\s*$', s, re.M)
    sch30 = json.loads(m30.group(1)) if m30 else []
    sunday = monday + dt.timedelta(days=6)
    last = monday + dt.timedelta(days=35)
    wk30 = [r for r in sch30 if monday.isoformat() <= str(r.get('date')) <= sunday.isoformat()]
    planned = {str(r.get('date')) for r in wk30}  # 這週有預排的日子，逐天取代 SCH
    rows = []
    for r in sch:
        day = monday + dt.timedelta(days=(int(r['d']) - 1) % 7)
        if day.isoformat() not in planned:
            rows.append((day, r))
    for r in sch30:
        try:
            day = dt.date.fromisoformat(str(r.get('date')))
        except ValueError:
            continue
        if monday <= day <= last and (day > sunday or not paused):
            rows.append((day, r))
    # 之後有預排的週：沒預排的日子沿用每週固定的週表（跟前台「未來 30 天」一樣）
    dates30 = {str(r.get('date')) for r in sch30}
    base = grab('SCH', s)
    for w in range(1, 6):
        wmon = monday + dt.timedelta(days=7 * w)
        wdays = [wmon + dt.timedelta(days=i) for i in range(7)]
        if not any(x.isoformat() in dates30 for x in wdays):
            continue
        for r in base:
            day = wmon + dt.timedelta(days=(int(r['d']) - 1) % 7)
            if day <= last and day.isoformat() not in dates30:
                rows.append((day, r))
    rows.sort(key=lambda x: (x[0], x[1].get('t') or ''))
    for day, r in rows:
        who, t = r.get('who') or '', r.get('t') or ''
        if not who or not re.fullmatch(r'\d{1,2}:\d{2}', t):
            continue
        if r.get('st') == 'cancel':  # 後台標「取消」的場次不放進行事曆
            continue
        tbd = r.get('st') == 'tbd'  # 時間未定：放整天的行程，標題註明
        hh, mm = map(int, t.split(':'))
        start = dt.datetime(day.year, day.month, day.day, hh, mm, tzinfo=TZ).astimezone(dt.timezone.utc)
        key = day.isoformat()
        seen[key] = seen.get(key, 0) + 1
        name = short.get(who, '伍輪')
        title = r.get('g') or '開台'
        desc = []
        if r.get('s'):
            desc.append(r['s'])
        if r.get('p'):
            desc.append('參與：' + '、'.join(r['p']))
        dur = r.get('dur') if isinstance(r.get('dur'), int) and 0 < r['dur'] <= 720 else 0  # 後台填的預計時長（分鐘），沒填先算 3 小時
        if not dur and not tbd:
            desc.append('下播時間是預估的（以 3 小時計算）')
        ch = TWITCH.get(who)
        if ch:
            desc.append(f'https://www.twitch.tv/{ch}')
        else:
            desc.append('直播頻道待確認，以週表為準')
            if who == 'w':
                desc += [f'{n}：https://www.twitch.tv/{TWITCH[k]}' for k, n in (('l', '珞珞'), ('n', '諾琳'))]
        desc.append('週表：' + SITE + '#schedule')
        events.append({
            'date': key,
            'cats': cats(r, short, shows),
            'lines': [
                'BEGIN:VEVENT',
                f'UID:fw-{day:%Y%m%d}-{seen[key]}@luoluo1030.github.io',
                f'DTSTAMP:{day:%Y%m%d}T000000Z',
                *([f'DTSTART;VALUE=DATE:{day:%Y%m%d}'] if tbd else [f'DTSTART:{start:%Y%m%dT%H%M%SZ}', f'DURATION:PT{dur or 180}M']),
                'SUMMARY:' + esc(f'【{name}】{title}' + ('（時間未定）' if tbd else '')),
                'DESCRIPTION:' + esc('\n'.join(desc)),
                'URL:' + (f'https://www.twitch.tv/{ch}' if ch else SITE + '#schedule'),
                'LOCATION:' + esc(f'Twitch @{ch}' if ch else '直播頻道待確認'),
                'END:VEVENT',
            ],
        })
    write(OUT, '伍輪 FIFTH WHEEL 開台週表', events, monday)
    for k, n in KINDS.items():
        write(ROOT / f'schedule-{k}.ics', '伍輪 FIFTH WHEEL ' + n, [e for e in events if k in e['cats']], monday)


def write(path, name, new, monday):
    # 保留這週以前、8 週內的舊行程（從同一個檔案讀回來；同一場在每個檔的 UID 都一樣）
    events = list(new)
    oldest = monday - dt.timedelta(weeks=KEEP_WEEKS)
    if path.exists():
        old = path.read_text(encoding='utf-8').replace('\r\n ', '').replace('\r\n', '\n')
        for blk in re.findall(r'BEGIN:VEVENT\n.*?END:VEVENT', old, re.S):
            m = re.search(r'UID:fw-(\d{8})-', blk)
            if not m:
                continue
            d = dt.datetime.strptime(m.group(1), '%Y%m%d').date()
            if oldest <= d < monday:
                events.append({'date': d.isoformat(), 'lines': blk.split('\n')})
    events.sort(key=lambda e: (e['date'], e['lines'][1]))
    out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FIFTH WHEEL//schedule//ZH-TW', 'CALSCALE:GREGORIAN',
           'METHOD:PUBLISH', 'X-WR-CALNAME:' + esc(name), 'X-WR-TIMEZONE:Asia/Taipei',
           'X-WR-CALDESC:' + esc('珞珞與諾琳的 Twitch 開台時間，每天自動更新。'),
           'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H']
    for e in events:
        out += e['lines']
    out.append('END:VCALENDAR')
    path.write_text('\r\n'.join(fold(l) for l in out) + '\r\n', encoding='utf-8', newline='')
    print(f'{path.name}：本週起 {len(new)} 場，保留舊行程 {len(events) - len(new)} 場')


if __name__ == '__main__':
    main()
