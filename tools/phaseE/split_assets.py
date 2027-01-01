#!/usr/bin/env python3
"""首頁瘦身（2026-12-23）：建置的最後一步，把 index.html 裡的樣式和程式搬到 app/，首頁只留內容和資料。
- 所有 <style> 依原本順序合成 app/site.css，放在第一個 <style> 的位置（先後順序不變，樣式結果就不變）。
- <body> 結尾的程式縮小後合成幾支 app/<名稱>.js（2027-01-01，原本 78 支），依原本的順序執行（不加 defer，順序才不會變）。
  分成幾支而不是一支：改了一個地方，回訪的人只要重抓那一支。分界寫在 PACK。
- 樣式會拿掉註解和多餘的空白。
- 資料行（const SCH=、const VN= 等）留在 index.html：後台匯出、翻譯、檢查都是讀寫這裡。
- 檔名固定、網址加上內容雜湊 ?v=：程式沒改就一直用快取，改了才重新下載。舊的首頁快取也不會連到不存在的檔案。
用法：python3 tools/phaseE/split_assets.py index.html（app/ 是產生出來的，不要直接改）"""
import hashlib, json, os, re, subprocess, sys
p = sys.argv[1]; root = os.path.dirname(os.path.abspath(p)); out = os.path.join(root, 'app')
s = open(p, encoding='utf-8').read()
assert 'src="app/' not in s, '已經拆過了'
LIMIT = 130_000    # 首頁扣掉資料行後的上限（位元組）：超過代表又有程式或樣式被塞回首頁
MIN = 1500         # 比這小的程式留在頁面裡，不值得多一次連線
os.makedirs(out, exist_ok=True)
for f in os.listdir(out): os.remove(os.path.join(out, f))
def put(name, text):
    open(os.path.join(out, name), 'w', encoding='utf-8').write(text)
    return f'app/{name}?v={hashlib.sha256(text.encode()).hexdigest()[:10]}'

# 1) 主程式裡的資料行搬到前面獨立的一段（同一頁的程式共用最外層的 const）
DATA = re.compile(r'^const (?:SCH|SCHST|SCH30|MEMS|PJ|RV|GP|SG|HL|AN|CS|WL|RQ|VN|PETS|PPH|PDI|AU|FAN|WC|DAYS|THEME|BIZ|MK|MK2|G|GS|G2|GS2|CV|FORMS|SPW)=.*\n', re.M)
SCRIPT = re.compile(r'<script([^>]*)>(.*?)</script>', re.S)
main = [m for m in SCRIPT.finditer(s) if len(DATA.findall(m[2])) > 10]
assert len(main) == 1, len(main); main = main[0]
rows = DATA.findall(main[2]); assert len(rows) == 32, len(rows)
assert all(r.rstrip().endswith(';') for r in rows), [r[:20] for r in rows if not r.rstrip().endswith(';')]
s = s[:main.start()] + '<script id="fw-data">\n' + ''.join(rows) + '</script>\n<script id="fw-main">' + DATA.sub('', main[2]) + '</script>' + s[main.end():]

# 2) 樣式。<script> 裡提到的 <style> 是字串，不能動，所以先跳過 script
TOK = re.compile(r'<script[^>]*>.*?</script>|<style([^>]*)>(.*?)</style>\n?', re.S)
css = []
def style(m):
    if m[2] is None: return m[0]
    a = m[1].strip(); assert not a or re.fullmatch(r'id="[\w-]+"', a), a     # 有 media 之類的屬性就不能直接合併
    # 樣式會搬到 app/，所以相對路徑只能寫成 ../assets/…，而且檔案要真的存在
    assert '@import' not in m[2] and 'url(' not in re.sub(r'url\(["\']?(?:data:|https:|#|\.\./assets/)', '', m[2]), a
    for u in re.findall(r'url\(["\']?\.\./(assets/[^"\')?#]+)', m[2]): assert os.path.exists(os.path.join(root, u)), u
    css.append((f'/* {a[4:-1]} */\n' if a else '') + m[2].strip('\n') + '\n'); return '\0' if len(css) == 1 else ''
def mincss(t):
    # 字串和 url() 裡面不動；其他地方刪註解、把連續空白縮成一格，再拿掉 { } ; , 旁邊的空白
    keep = []
    def k(m):
        if m[0].startswith('/*'): return ' '
        keep.append(m[0]); return f'\1{len(keep) - 1}\1'
    t = re.sub(r'/\*.*?\*/|"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'|url\([^"\')]*\)', k, t, flags=re.S)
    t = re.sub(r'\s*([{};,])\s*', r'\1', re.sub(r'\s+', ' ', t)).replace(';}', '}').replace('}', '}\n')
    return re.sub(r'\x01(\d+)\x01', lambda m: keep[int(m[1])], t)
s = TOK.sub(style, s); href = put('site.css', mincss(''.join(css)))
s = s.replace('\0', f'<link rel="stylesheet" href="{href}">\n', 1); assert '\0' not in s

# 3) <body> 裡的程式
b = s.index('<body>'); n = [0]
def script(m):
    a = m[1].strip(); t = m[2]
    if a and not re.fullmatch(r'id="[\w-]+"', a) or len(t.encode()) < MIN or re.search(r'^const [A-Z0-9]+=[\[{].*;$', t.strip('\n').split('\n')[0]): return m[0]
    k = a[4:-1]; assert k, '這段程式沒有 id，沒辦法取檔名：' + t[:80]
    n[0] += 1; name = re.sub(r'^fw-|js$', '', k) + '.js'; assert not os.path.exists(os.path.join(out, name)), name
    return f'<script id="{k}" src="{put(name, t.strip(chr(10)) + chr(10))}"></script>'
# 結尾那一整段程式：資料行（const XX=…）留在頁面裡、排到主程式前面，其他的合併
PACK = {'fw-core': 'base', 'fw-main': 'main', 'fw-foldjs': 'halls', 'fw-gearjs': 'halls2', 'fw-storejs': 'rooms', 'fw-walkjs': 'extra', 'fw-keepjs': 'extra2'}   # 從哪一支開始換下一包
e = s.index('<script id="fw-core"'); z = s.rindex('</body>'); tail = s[e:z]
assert not SCRIPT.sub('', tail).strip(), '結尾的程式之間夾了別的內容：' + SCRIPT.sub('', tail).strip()[:80]
packs = []; data = []; at = None
for m in SCRIPT.finditer(tail):
    a = m[1].strip(); assert not a or re.fullmatch(r'id="[\w-]+"', a), a
    k = a[4:-1]; t = m[2].strip('\n')
    if k.endswith('data'): data.append(m[0]); at = len(packs) if at is None else at; continue
    if k in PACK: packs.append((PACK[k] + '.js', []))
    packs[-1][1].append([re.sub(r'^fw-|js$', '', k) or 'inline', t])
assert [p[0][:-3] for p in packs] == list(PACK.values()), [p[0] for p in packs]; assert at == 1, at
r = subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bundle.js')], input=json.dumps(packs), capture_output=True, encoding='utf-8')
assert r.returncode == 0, r.stderr
js = json.loads(r.stdout); tags = [f'<script id="fw-app-{f[:-3]}" src="{put(f, js[f])}"></script>' for f, _ in packs]
s = s[:b] + SCRIPT.sub(script, s[b:e]) + '\n'.join(tags[:1] + data + tags[1:]) + '\n' + s[z:]
n[0] += len(tags)
rest = len(re.sub(r'^const [A-Z0-9]+=.*$', '', s, flags=re.M).encode())
print(f'首頁 {len(s.encode()):,}（扣掉資料 {rest:,}），app/ 有 {n[0]} 支程式和 1 份樣式')
assert rest <= LIMIT, f'首頁扣掉資料後有 {rest:,}，超過上限 {LIMIT:,}'
open(p, 'w', encoding='utf-8').write(s)
