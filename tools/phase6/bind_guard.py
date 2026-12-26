#!/usr/bin/env python3
"""把 Durable Object 綁到 Worker：fw-live 的 GUARD（Guard）、fw-spotify 的 HUB（Hub）。只在 deploy-workers Action 裡跑。
用法：bind_guard.py [fw-live|fw-spotify]，不寫就是 fw-live。
先讀目前的綁定：已經有就不動；沒有的話，原有綁定（KV、秘密、變數）全部用 inherit 保留，只多加這一個。
做完再讀一次，確認原有綁定一個都沒少。需要環境變數 CF_TOKEN、CF_ACCOUNT。"""
import json, os, sys, urllib.request, urllib.error, uuid
W = sys.argv[1] if len(sys.argv) > 1 else 'fw-live'
NAME, CLS = {'fw-live': ('GUARD', 'Guard'), 'fw-spotify': ('HUB', 'Hub')}[W]
URL = f"https://api.cloudflare.com/client/v4/accounts/{os.environ['CF_ACCOUNT']}/workers/scripts/{W}/settings"

def call(method='GET', settings=None):
    h = {'Authorization': 'Bearer ' + os.environ['CF_TOKEN'], 'User-Agent': 'fw-deploy'}; data = None
    if settings is not None:
        b = uuid.uuid4().hex; h['Content-Type'] = 'multipart/form-data; boundary=' + b
        data = (f'--{b}\r\nContent-Disposition: form-data; name="settings"; filename="settings.json"\r\nContent-Type: application/json\r\n\r\n'
                f'{json.dumps(settings)}\r\n--{b}--\r\n').encode()
    try:
        with urllib.request.urlopen(urllib.request.Request(URL, data=data, headers=h, method=method), timeout=60) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        return {'success': False, 'errors': e.read().decode('utf-8', 'replace')[:800]}

def plan(cur):
    """回傳要送出的設定；已經綁好就回傳 None。"""
    L = cur.get('bindings') or []
    if any(x['name'] == NAME for x in L):
        return None
    return {'bindings': [{'type': 'inherit', 'name': x['name']} for x in L] + [{'type': 'durable_object_namespace', 'name': NAME, 'class_name': CLS}],
            'migrations': {'new_tag': NAME.lower() + '-v1', 'new_sqlite_classes': [CLS]}}

def main():
    r = call()
    if not r.get('success') or not (r['result'].get('bindings')):
        print('::warning::讀不到', W, '目前的綁定，先不加', NAME, '（功能照常，用記憶體）', r.get('errors')); return
    before = {x['name'] for x in r['result']['bindings']}; p = plan(r['result'])
    if p is None:
        print('✅ ', NAME, '已經綁好了'); return
    r = call('PATCH', p)
    if not r.get('success'):
        print('::warning::', NAME, '綁定失敗（功能照常，用記憶體）：', r.get('errors')); return
    after = {x['name'] for x in (call().get('result') or {}).get('bindings') or []}
    if not before <= after or NAME not in after:
        print('::error::綁定數量不對，少了：', '、'.join(sorted((before | {NAME}) - after))); sys.exit(1)
    print('✅ 已加上', NAME, '，原有綁定都在：', '、'.join(sorted(after)))

if __name__ == '__main__':
    main()
