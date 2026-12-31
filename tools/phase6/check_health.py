"""每日健康檢查：圖片 404、缺欄位、YouTube／Twitch 連結失效、生日紀念日倒數、追蹤數里程碑、Spotify 授權
結果寫到 health.json（公開，只有連結狀態與日期，不含私人資料）；網站會把失效的精華標成「待補檔」
有問題時 exit code 仍是 0，由 GitHub Actions 依 health.json 開 Issue 提醒（取代 Discord Webhook）
用法：python3 tools/phase6/check_health.py [--offline]"""
import json,os,re,sys,time,datetime,urllib.request,urllib.parse
from sitedata import ROOT,html,const
OFF='--offline' in sys.argv
S=html();arr=lambda x:x if isinstance(x,list) else []
TPE=datetime.timezone(datetime.timedelta(hours=8));today=datetime.datetime.now(TPE).date()
out={'at':datetime.datetime.now(TPE).isoformat(timespec='minutes'),'images':[],'fields':[],'dead':[],'days':[],'milestones':[],'spotify':[],'spotify_wait':''}
# 1. 本機圖片
for name,keys in (('VN',('f','b')),('PETS',('cover',))):
    for x in arr(const(S,name)):
        for k in keys:
            v=x.get(k) if isinstance(x,dict) else None
            if isinstance(v,str) and v and not v.startswith('http') and not os.path.exists(os.path.join(ROOT,v)):out['images'].append({'where':f"{name}:{x.get('t') or x.get('name')}",'path':v})
m=re.search(r'^const CV=new Set\(\[(.*?)\]\)',S,re.M)
for i in (re.findall(r'\d+',m.group(1)) if m else []):
    if not os.path.exists(os.path.join(ROOT,'covers',i+'.jpg')):out['images'].append({'where':'covers','path':f'covers/{i}.jpg'})
# 1b. 收藏館的圖片與 3D 模型（2026-12-22）：網站只放 WebP 的（卡牌、書籍…），有縮圖＋大圖就算在
REF=re.compile(r'^(?:cards|toys|want|crew|outfits|gear|books|films|fanart|timeline|pets|store|posters)/[^?#]+\.(?:jpe?g|png|webp|gif|glb|mp4)$',re.I)
def refs(v):
    if isinstance(v,str):
        if REF.match(v):yield v
    elif isinstance(v,dict):
        for x in v.values():yield from refs(x)
    elif isinstance(v,list):
        for x in v:yield from refs(x)
def there(v):
    if os.path.exists(os.path.join(ROOT,v)):return True
    b=os.path.join(ROOT,os.path.splitext(v)[0]);return all(os.path.exists(b+x) for x in ('_thumb_400w.webp','_full_1200w.webp'))
def load(p):
    try:return json.load(open(os.path.join(ROOT,p),encoding='utf-8'))
    except FileNotFoundError:return []
seen=set()
for name,data in [('卡牌',load('cards/cd.json')),('穿搭',load('outfits/of.json')),('藏書',load('books/bk.json')),('放映室',load('films/fm.json'))]+[(l,const(S,k)) for l,k in (('卡冊','CB'),('盒玩','TS'),('想入手','WT'),('裝備','GR'),('二創','FA'),('年表','TL'),('海報','PO'),('商品','MT'),('寵物照片','PPH'))]:
    for x in arr(data):
        for v in refs(x):
            if v in seen or there(v):continue
            seen.add(v);out['images'].append({'where':f"{name}：{x.get('n') or x.get('t') or x.get('d') or x.get('id')}",'path':v})
# 2. 缺欄位（不擋上線，只提醒）
for x in arr(const(S,'VN')):
    miss=[k for k in ('a','f','y') if not x.get(k)]
    if miss:out['fields'].append({'where':'黑膠：'+str(x.get('t')),'miss':miss})
for x in arr(const(S,'HL')):
    if not x.get('title'):out['fields'].append({'where':'精華：'+str(x.get('url')),'miss':['title']})
# 3. 連結是否失效（YouTube oEmbed；Twitch 剪輯／VOD 有設定金鑰才檢查）
def yt_ok(u):
    try:urllib.request.urlopen('https://www.youtube.com/oembed?format=json&url='+urllib.parse.quote(u,safe=''),timeout=15);return True
    except urllib.error.HTTPError as e:return e.code not in (400,401,403,404)
    except Exception:return True  # 網路問題不算失效
links=[(x.get('title'),x.get('url')) for x in arr(const(S,'HL'))]+[(s.get('t'),p.get('u')) for s in arr(const(S,'SG')) for p in arr(s.get('p')) if isinstance(p,dict)]
if not OFF:
    for t,u in links:
        if isinstance(u,str) and re.search(r'youtu\.?be',u) and not yt_ok(u):out['dead'].append({'t':t,'url':u})
# 4. 生日／紀念日倒數（剩 7 天或 1 天）
def left(md):
    try:
        d=datetime.date(today.year,int(md[:2]),int(md[3:5]))
        if d<today:d=datetime.date(today.year+1,d.month,d.day)
        return (d-today).days
    except Exception:return None
for x in arr(const(S,'DAYS')):
    n=left(str(x.get('md','')))
    if n in (0,1,7):out['days'].append({'t':x.get('t'),'in':n})
for p in arr(const(S,'PETS')):
    n=left(str(p.get('bday',''))[5:]) if p.get('bday') else None
    if n in (0,1,7):out['days'].append({'t':str(p.get('name'))+' 生日','in':n})
# 5. 追蹤數里程碑（差距 < 2%）
def mile(v):
    for step in (100,500,1000,5000,10000,50000,100000):
        if v<step*10:t=((v//step)+1)*step;return t
    return ((v//100000)+1)*100000
for who,name in (('珞珞','MK'),('諾琳','MK2')):
    d=const(S,name) or {}
    for k,v in d.items():
        if isinstance(v,int) and v>0:
            t=mile(v)
            if (t-v)/t<0.02:out['milestones'].append({'who':who,'platform':k,'now':v,'goal':t})
# 6. Spotify「正在聽」授權（只看授權類錯誤；Spotify 暫時當機不算）；被 Spotify 限制次數（429）超過一小時也提醒，寫在 spotify_wait
SPW=re.search(r"^const SPW='([^']+)'",S,re.M)
def spotify():
    try:
        r=urllib.request.Request(SPW.group(1),headers={'User-Agent':'Mozilla/5.0 (site-health-check)'})
        j=json.load(urllib.request.urlopen(r,timeout=20));w=(j.get('retry') or 0)/1000
        out['spotify_wait']=datetime.datetime.fromtimestamp(w,TPE).strftime('%m/%d %H:%M') if w-time.time()>3600 else ''
        return [{'who':p.get('who'),'err':str(p.get('err') or '還沒授權')} for p in j.get('people',[])
                if p.get('ok') is False or re.match(r'token:invalid|spotify:40[13]',str(p.get('err') or ''))]
    except Exception as e:print('Spotify 小後端讀不到（不算警報）：',type(e).__name__);return []
if SPW and not OFF:
    out['spotify']=spotify()
    if out['spotify']:time.sleep(15);out['spotify']=spotify()  # 剛好換憑證時可能誤判，隔 15 秒再確認一次
json.dump(out,open(os.path.join(ROOT,'health.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
n=len(out['images'])+len(out['dead'])+len(out['spotify'])+bool(out['spotify_wait'])
print(f"圖片 404：{len(out['images'])}，連結失效：{len(out['dead'])}，缺欄位：{len(out['fields'])}，近期紀念日：{len(out['days'])}，里程碑：{len(out['milestones'])}，Spotify 授權失效：{len(out['spotify'])}，Spotify 限制到：{out['spotify_wait'] or '沒有'}")
open(os.environ.get('GITHUB_OUTPUT','/dev/null'),'a').write(f"problems={n}\nnotice={len(out['days'])+len(out['milestones'])}\n")
