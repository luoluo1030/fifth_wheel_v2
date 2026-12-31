"""下播小幫手（2026-12-23）：sync_twitch_data.py 用的純函式，不連網。
catch_up：排程實際上約每小時才跑一次，兩次之間開完又關的短直播會漏掉，所以再用 Twitch 的直播存檔補。
message：下播後發到 Discord 內部頻道的提醒，每一行都是打開後台就直接新增的連結。"""
import datetime, re, urllib.parse
WHO = {'luoluo1030': ('珞珞', 'l'), 'noreen_cani': ('諾琳', 'n')}
TPE = datetime.timezone(datetime.timedelta(hours=8))
MIN = 15          # 太短的多半是測試，不提醒
FRESH = 12 * 60   # 結束超過 12 小時就不提醒（只補紀錄）
NOGAME = {'', 'just chatting', 'music', 'special events', 'irl', 'art', 'talk shows & podcasts', 'asmr', 'watch parties', 'games + demos', 'retro', 'always on'}


def iso(s):
    return datetime.datetime.fromisoformat(s.replace('Z', '+00:00'))


def minutes(s):  # Twitch 的長度寫法：3h12m5s
    m = re.fullmatch(r'(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?', s or '')
    return int(m[1] or 0) * 60 + int(m[2] or 0) if m else 0


def known(hist, c, start, gap=15):
    return any(h.get('c') == c and abs((iso(h['start']) - iso(start)).total_seconds()) < gap * 60 for h in hist)


def catch_up(hist, c, vids, now, days=3):
    """最近 days 天的存檔裡，紀錄還沒有的那幾場"""
    out = []
    for v in vids:
        if (now - iso(v['created_at'])).days >= days or known(hist + out, c, v['created_at']):
            continue
        out.append({'c': c, 'title': (v.get('title') or '')[:140], 'game': '', 'start': v['created_at'], 'min': minutes(v.get('duration')), 'vod': v['url']})
    return out


def merge(hist, rows, cap=500):
    keys = {(r['c'], r['start']) for r in rows}
    return sorted(rows + [h for h in hist if (h.get('c'), h.get('start')) not in keys], key=lambda h: iso(h['start']), reverse=True)[:cap]


def should_remind(row, now):
    end = iso(row['start']) + datetime.timedelta(minutes=row['min'])
    return row['min'] >= MIN and (now - end).total_seconds() < FRESH * 60


def md(s):
    return re.sub(r'([\\*_`~|>#\[\]()])', r'\\\1', re.sub(r'\s+', ' ', str(s or '')).strip())


def message(row, clips, site):
    """中文放進網址會變長 9 倍，超過 Discord 上限就少列幾支剪輯"""
    for n in (3, 2, 1, 0):
        t = _message(row, clips, site, n)
        if len(t) < 1850: break
    return t


def _message(row, clips, site, n):
    name, k = WHO.get(row['c'], (row['c'], ''))
    st = iso(row['start']); end = st + datetime.timedelta(minutes=row['min'], hours=1)
    day = st.astimezone(TPE).strftime('%Y-%m-%d'); game = row.get('game') or ''
    h, m = divmod(row['min'], 60); long = (f'{h} 小時' if h else '') + (f' {m} 分' if h and m else f'{m} 分' if m else '')
    link = lambda text, what, **q: f'[{text}](<' + site + 'admin/?' + urllib.parse.urlencode({'new': what, **{a: b for a, b in q.items() if b}}) + '>)'
    L = [f'🎬 **{name}下播了，辛苦了！**', f'{md((row.get("title") or "")[:120])}' + (f'・{md(game[:60])}' if game else '') + f'・{long}', '', '趁還記得，補一下這場的紀錄（點藍字會直接打開新增畫面）：']
    mine = [x for x in clips if x.get('ch') == row['c'] and st <= iso(x['at']) <= end][:n]
    for x in mine:
        L.append('✂️ 觀眾剪了 ' + link(f'「{md(x["title"][:50])}」，放進精華牆', 'hl', url=x['url'], title=x['title'][:40], who=k))
    if not mine:
        L.append('✂️ ' + link('加一支精華', 'hl', who=k))
    music = game.lower() == 'music' or re.search(r'歌回|唱歌|karaoke|歌枠|點歌', (row.get('title') or '') + game, re.I)
    L.append('🎤 ' + link('記下今天唱的歌' if music else '有唱歌的話，記一首', 'song', d=day, who=k))
    if game.lower() not in NOGAME:
        L.append('📝 ' + link(f'給《{md(game[:60])}》一句評論', 'rv', g=game))
    elif not game:
        L.append('📝 ' + link('給這場的遊戲一句評論', 'rv'))
    if row.get('vod'):
        L += ['', f'📼 [看這場的 VOD](<{row["vod"]}>)']
    return '\n'.join(L)
