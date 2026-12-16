"""從 index.html 讀出公開資料陣列（const G=[...] 這種單行 JSON）。Phase 6 腳本共用。"""
import json,re,os
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def html(path=None):
    return open(path or os.path.join(ROOT,'index.html'),encoding='utf-8').read()
def const(s,name):
    m=re.search(r'^const %s=(.*?);\s*$'%re.escape(name),s,re.M)
    if not m:return None
    raw=m.group(1)
    try:return json.loads(raw)
    except Exception:
        # 少數是 JS 物件寫法，例如 {date:'2026-12-14',x:33937}
        try:return json.loads(re.sub(r"([{,])\s*([A-Za-z_]\w*)\s*:",r'\1"\2":',raw).replace("'",'"'))
        except Exception:return None
def site(s):
    """網站正式網址：跟 index.html 的 canonical 一致（改 repo 名稱時只要改 canonical）"""
    env=os.environ.get('SITE')
    if env:return env.rstrip('/')+'/'
    m=re.search(r'<link rel="canonical" href="([^"]+)"',s)
    return (m.group(1) if m else 'https://luoluo1030.github.io/fifth_wheel_v2/').rstrip('/')+'/'
