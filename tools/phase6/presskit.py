#!/usr/bin/env python3
"""媒體素材包（2026-12-31，外部精修 R10-32）：來源是 presskit/ 資料夾，每個檔案都能單獨下載，也打包成 presskit.zip。
presskit/list.json 記每個檔案的用途、尺寸、大小和更新日期；檔案內容有變才會換日期。主視覺和網站圖示一律跟著 og.png、icon-512.png。
用法：python3 tools/phase6/presskit.py          重新整理清單、說明檔和 zip（build_all.sh 會跑）
      python3 tools/phase6/presskit.py --check  只檢查，不一樣就失敗（CI 用）
要換圖：蓋掉 presskit/ 裡的檔案再重建；加新檔案：在 FILES 加一行。介紹 PDF：node tools/phase6/presskit-pdf.js"""
import datetime, hashlib, io, json, os, sys, zipfile
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
D = os.path.join(ROOT, 'presskit'); Z = os.path.join(ROOT, 'presskit.zip'); L = os.path.join(D, 'list.json')
# 檔名、名稱、用途、分組
FILES = [
    ('intro.pdf', '伍輪介紹', '一頁 A4，轉寄給同事看', '介紹'),
    ('key-visual-1200x630.png', '品牌主視覺', '新聞稿、社群貼文、連結預覽', '圖片'),
    ('art-luoluo.png', '珞珞插圖', '網站首頁的完整插圖，去背圓角', '圖片'),
    ('art-noreen.png', '諾琳插圖', '網站首頁的完整插圖，去背圓角', '圖片'),
    ('avatar-luoluo.png', '珞珞頭像', '聯動名單、小尺寸露出', '圖片'),
    ('avatar-noreen.png', '諾琳頭像', '聯動名單、小尺寸露出', '圖片'),
    ('logo-wordmark-dark.png', '文字標誌，深色底', '放在深色背景', '標誌'),
    ('logo-wordmark-yellow.png', '文字標誌，黃底', '放在黃色背景', '標誌'),
    ('logo-wordmark-transparent.png', '文字標誌，透明底', '放在淺色背景', '標誌'),
    ('icon-512.png', '網站圖示', '方形圖示', '標誌'),
    ('brand-colors.txt', '品牌色和字體', '色碼、字體名稱', '標誌')]
SAME = {'key-visual-1200x630.png': 'og.png', 'icon-512.png': 'icon-512.png'}
rd = lambda p: open(p, 'rb').read()
def spec(n, b):
    if n.endswith('.png'): return f"{int.from_bytes(b[16:20], 'big')}×{int.from_bytes(b[20:24], 'big')} PNG"
    return n.rsplit('.', 1)[1].upper()
size = lambda n: f'{n / 1048576:.1f} MB' if n >= 1048576 else f'{max(1, round(n / 1024))} KB'
def readme(day, fs):
    return ('FIFTH WHEEL 伍輪 媒體素材包\n更新日期：' + day.replace('-', '/') + '\n\n可用於合作宣傳、聯動縮圖與報導。請勿變形、改色或加上其他品牌。\n'
        '頭像為目前的 Twitch 頭像。需要更高解析度的立繪、其他格式，或不確定能不能用時，請來信 cheryl.hsieh.1030@gmail.com。\n網站：https://luoluo1030.github.io/fifth_wheel_v2/\n'
        '最新版素材和單檔下載：https://luoluo1030.github.io/fifth_wheel_v2/#mediakit\n\n檔案\n' + ''.join(f"- {f['f']}：{f['n']}（{f['spec']}），{f['use']}\n" for f in fs))
def pack(day, fs, get):
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_STORED) as z:   # 圖片和 PDF 本來就壓過，用不壓縮的方式每次產生的檔案才會完全一樣
        for n, b in [('README.txt', readme(day, fs).encode())] + [(f['f'], get(f['f'])) for f in fs]:
            z.writestr(zipfile.ZipInfo('fifthwheel-presskit/' + n, tuple(map(int, day.split('-'))) + (0, 0, 0)), b)
    return buf.getvalue()
def main():
    old = json.load(open(L, encoding='utf-8')) if os.path.exists(L) else {'files': []}
    was = {f['f']: f for f in old['files']}; today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=8))).strftime('%Y-%m-%d')
    get = lambda n: rd(os.path.join(ROOT, SAME[n])) if n in SAME else rd(os.path.join(D, n))
    fs = []
    for n, name, use, g in FILES:
        b = get(n); h = hashlib.sha256(b).hexdigest()[:16]; o = was.get(n, {})
        fs.append({'f': n, 'n': name, 'use': use, 'g': g, 'spec': spec(n, b), 'size': size(len(b)), 'd': o['d'] if o.get('h') == h else today, 'h': h})
    day = max(f['d'] for f in fs); z = pack(day, fs, get)
    new = {'d': day, 'size': size(len(z)), 'files': fs}
    bad = [n for n, s in SAME.items() if not os.path.exists(os.path.join(D, n)) or rd(os.path.join(D, n)) != get(n)]
    if new != old: bad.append('list.json')
    if not os.path.exists(Z) or rd(Z) != z: bad.append('presskit.zip')
    extra = set(os.listdir(D)) - {n for n, *_ in FILES} - {'list.json'}
    if extra: sys.exit('presskit/ 有沒登記的檔案，請加進 FILES：' + '、'.join(sorted(extra)))
    if not bad: print('ok 素材包和單獨下載的檔案一致'); return
    if '--check' in sys.argv: sys.exit('素材包不是最新版：' + '、'.join(bad) + '；請跑 python3 tools/phase6/presskit.py')
    for n in SAME: open(os.path.join(D, n), 'wb').write(get(n))
    json.dump(new, open(L, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); open(Z, 'wb').write(z); print('已更新素材包：' + '、'.join(bad))
if __name__ == '__main__': main()
