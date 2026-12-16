#!/usr/bin/env python3
"""Discord Webhook 通知（Webhook 網址只從環境變數讀，不會印出來、不會寫進任何檔案）。
用法：
  python3 tools/discord.py wish <舊 wish.json> <新 wish.json>   # 公開許願「改成排進週表」→ DISCORD_WEBHOOK_WISH
  python3 tools/discord.py text <訊息>                          # 一段文字 → DISCORD_WEBHOOK_TEAM
沒設定 Webhook 就略過；Discord 掛掉只印警告，不會讓流程失敗。"""
import json, os, re, sys, urllib.request

OK = re.compile(r'^https://(?:canary\.|ptb\.)?discord(?:app)?\.com/api/webhooks/\d+/[\w-]+$')
SCHED = '排進週表'


def send(env, content, embeds=None):
    url = (os.environ.get(env) or '').strip()
    if not url:
        print(f'沒有設定 {env}，略過通知'); return False
    if not OK.match(url):
        print(f'{env} 不是 Discord Webhook 網址，略過'); return False
    body = {'content': content[:1900], 'allowed_mentions': {'parse': []}, 'username': '伍輪小幫手'}
    if embeds: body['embeds'] = embeds[:10]
    req = urllib.request.Request(url, data=json.dumps(body).encode(), method='POST', headers={
        'Content-Type': 'application/json', 'User-Agent': 'FifthWheelBot (https://github.com/luoluo1030/fifth_wheel_v2, 1.0)'})
    try:
        urllib.request.urlopen(req, timeout=15).read(); print('已通知 Discord'); return True
    except Exception as e:
        print('Discord 通知失敗（不影響其他步驟）：', getattr(e, 'code', '') or type(e).__name__); return False


def load(p):
    try:
        return json.load(open(p, encoding='utf-8'))
    except Exception:
        return {}


def md(s):  # 觀眾填的文字不要被當成 Discord 語法
    return re.sub(r'([\\*_`~|>#\[\]()])', r'\\\1', str(s or '').strip())[:100]


def newly_scheduled(old, new):
    out = []
    for k, x in sorted(new.items(), key=lambda kv: kv[1].get('at') or 0):
        if not isinstance(x, dict) or x.get('st') != SCHED or x.get('pub') is False or not str(x.get('n') or '').strip():
            continue
        if (old.get(k) or {}).get('st') == SCHED:
            continue
        out.append(x)
    return out


def wish(old_p, new_p):
    L = newly_scheduled(load(old_p), load(new_p))
    if not L:
        print('沒有新排進週表的許願'); return
    lines = []
    for x in L[:10]:
        s = f'🎮《{md(x["n"])}》'
        if x.get('to') in ('珞珞', '諾琳', '伍輪全員'): s += f'（{x["to"]}）'
        if isinstance(x.get('appid'), int) and x['appid'] > 0: s += f'\n<https://store.steampowered.com/app/{x["appid"]}/>'
        lines.append(s)
    head = '📅 許願池有新遊戲排進週表了！' if len(L) == 1 else f'📅 許願池有 {len(L)} 款遊戲排進週表了！'
    send('DISCORD_WEBHOOK_WISH', head + '\n\n' + '\n\n'.join(lines) + '\n\n開台時間看這裡 👉 <https://luoluo1030.github.io/fifth_wheel_v2/#schedule>')


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == 'wish':
        wish(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 3 and sys.argv[1] == 'text':
        send('DISCORD_WEBHOOK_TEAM', sys.argv[2])
    else:
        print(__doc__); sys.exit(2)
