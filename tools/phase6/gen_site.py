"""每次資料更新後執行：產生 sitemap.xml、robots.txt、分享預覽頁（share/）、tags_master.json、public_stats.json、rq.json、museum-data.json、games-lib.json、museum-gene.json、museum-board.json、museum-crew.json、museum-bots.json，還有八個重要頁面（gen_pages.py）
用法：python3 tools/phase6/gen_site.py"""
import datetime,json,os,re,subprocess,html as H
from sitedata import ROOT,html,const,site
import gen_pages,gen_gene,gen_board,gen_crew,gen_schedlog,gen_shows,gen_catno
s=html();SITE=site(s);base=re.sub(r'^https?://[^/]+','',SITE)
arr=lambda x:x if isinstance(x,list) else []
G=arr(const(s,'G'))+arr(const(s,'G2'));VN=arr(const(s,'VN'));PETS=arr(const(s,'PETS'));RV=arr(const(s,'RV'));CS=arr(const(s,'CS'))
AU=const(s,'AU') or {};MK=const(s,'MK') or {};MK2=const(s,'MK2') or {}
W=lambda p,t:open(os.path.join(ROOT,p),'w',encoding='utf-8').write(t)

# 標籤庫：圖鑑裡出現過的遊戲標籤，依次數排序
cnt={}
for g in G:
    for t in arr(g.get('t')):
        if isinstance(t,str) and t.strip():cnt[t.strip()]=cnt.get(t.strip(),0)+1
W('tags_master.json',json.dumps({'tags':[{'t':t,'n':n} for t,n in sorted(cnt.items(),key=lambda x:(-x[1],x[0]))]},ensure_ascii=False,indent=1)+'\n')

# 點歌池前 5 名（給博物館遊戲 1F 音樂館的點唱機讀，2026-12-22）；RQ 匯出時已經照票數排好
RQ=arr(const(s,'RQ'))
W('rq.json',json.dumps({'date':MK.get('date') or MK2.get('date'),'top':[{k:q.get(k) for k in ('t','a','v') if q.get(k) not in (None,'')} for q in RQ[:5] if isinstance(q,dict) and q.get('t')]},ensure_ascii=False,indent=1)+'\n')

# 年度之最（2026-12-27，給博物館的年度獎盃架）：和網站 #wrapped 年度回顧同一套算法，一年一筆，新的在前
def _yr():
    from collections import Counter
    SG=[x for x in arr(const(s,'SG')) if isinstance(x,dict)];GN={g.get('id'):g.get('n') for g in G if isinstance(g,dict)}
    rvs=[r for r in RV if isinstance(r,dict)];vns=[v for v in VN if isinstance(v,dict)]
    def kv(r):
        sc=r.get('sc')
        if isinstance(sc,dict) and sc.get('kuso') is not None:
            try:return float(sc['kuso'])
            except (TypeError,ValueError):return None
        return r['f']*2 if isinstance(r.get('f'),(int,float)) else None
    yrs=sorted({y for y in [str(r.get('d') or '')[:4] for r in rvs]+[str(v.get('got') or '')[:4] for v in vns]+[str(p.get('d') or '')[:4] for x in SG for p in arr(x.get('p')) if isinstance(p,dict)] if re.fullmatch(r'\d{4}',y)},reverse=True)
    out=[]
    for y in yrs:
        ks=sorted([r for r in rvs if str(r.get('d') or '').startswith(y) and (kv(r) or 0)>0],key=lambda r:-kv(r))
        pf=[x for x in SG for p in arr(x.get('p')) if isinstance(p,dict) and str(p.get('d') or '').startswith(y)]
        art=Counter(x.get('a') for x in pf if x.get('a')).most_common(1)
        w=ks[0] if ks else None;wv=kv(w) if w else 0
        o={'y':y,'kuso':len(ks),'worst':(GN.get(w.get('id')) or w.get('n') or '') if w else '','worstV':int(wv) if wv==int(wv) else round(wv,1),
           'vn':sum(1 for v in vns if str(v.get('got') or '').startswith(y)),'sing':len(pf),'songs':len({id(x) for x in pf}),'art':art[0][0] if art else ''}
        out.append({k:v for k,v in o.items() if v not in ('',0) or k=='y'})
    return out

# 遊戲收藏、時數、糞作評論、動物夥伴、頻道里程碑、年度之最（給博物館遊戲讀，2026-12-23）；只放遊戲裡會用到的欄位，全都已經公開在首頁
pick=lambda x,ks:{k:x[k] for k in ks if x.get(k) not in (None,'')}
W('museum-data.json',json.dumps({'games':[pick(g,('n','id','h')) for g in G if isinstance(g,dict) and g.get('n') and g.get('id') is not None],
  'reviews':[pick(r,('id','f','s','who')) for r in RV if isinstance(r,dict) and r.get('id') is not None and isinstance(r.get('f'),(int,float)) and r.get('s') and r.get('who')],
  # 動物夥伴（2026-12-27）：博物館的造景箱、魚缸用名字和物種算「今日狀態」，和網站 FW.petToday 同一套
  'pets':[pick(p,('id','name','kd')) for p in PETS if isinstance(p,dict) and p.get('id') and p.get('name')],
  # 頻道里程碑（2026-12-27）：伍輪編年表年表裡「頻道」和「聯動活動」的條目，給遊戲館的實況成就牆，新的在前
  'ms':sorted([pick(t,('id','d','t','e','who','star')) for t in arr(const(s,'TL')) if isinstance(t,dict) and t.get('k') in ('channel','event') and t.get('t') and t.get('d')],key=lambda t:str(t['d']),reverse=True),
  # 年度之最（2026-12-27）：給博物館的年度獎盃架
  'yr':_yr()},ensure_ascii=False,separators=(',',':'))+'\n')

# 自動化小幫手清單（2026-12-27，給博物館 2F 實驗室的自動化控制室）：只有名稱、排程、做什麼、流程，和看得到的「上次時間」
# h＝多久該跑一次（小時），超過兩倍沒動靜，博物館就亮黃燈；last 沒有＝這台的紀錄在私人 repo，網站看不到，只顯示排程
def _bots():
  tw=datetime.timezone(datetime.timedelta(hours=8));now=datetime.datetime.now(tw).strftime('%Y-%m-%dT%H:%M+08:00')
  def jf(path,f):
    try:return f(json.load(open(os.path.join(ROOT,path),encoding='utf-8')))
    except Exception:return None
  hz=jf('health.json',lambda d:d.get('at'))
  of=jf('outfits/of.json',lambda d:max((o.get('d') for o in d if isinstance(o,dict) and o.get('d')),default=None))
  B=[('export','📦','資料匯出','後台存檔後','把後台存的資料整理成網站要用的公開版本，順便擋掉不該公開的欄位',['後台存檔','檢查與篩選','網站資料'],24*7,now),
     ('outfit','👗','每日穿搭匯入','每天 08:00','讀雲端硬碟裡當天的穿搭 PDF，拆成單品放進穿搭大衣櫃',['穿搭 PDF','拆單品','穿搭大衣櫃'],24,of),
     ('twitch','📡','Twitch 同步','每 30 分鐘','看兩個頻道有沒有開台，下播後記下這場直播、補上 VOD 和剪輯',['Twitch','整理直播紀錄','過去直播'],0.5,None),
     ('endbot','🔔','下播小幫手','每次下播後','在 Discord 提醒補精華、歌單和評論',['下播','列出缺什麼','Discord 提醒'],None,None),
     ('notify','📬','每日通知','每天 09:00、週一摘要','把待回的信、待審的投稿、快到期的東西整理成一則通知',['後台資料','找出待辦','Discord＋Issue'],24,None),
     ('health','🩺','健康檢查','每天 09:00','檢查網站圖片、必填欄位、壞掉的連結',['整個網站','逐項檢查','健康報告'],24,hz),
     ('steam','🎮','Steam 圖鑑更新','每週','更新遊戲的時數、評價和商店資訊',['Steam','比對遊戲收藏','遊戲收藏館'],24*7,None),
     ('spotify','🎧','Spotify 正在聽','隨時','珞珞和諾琳正在聽的歌，每 15 秒更新一次',['Spotify','整理成卡片','黑膠收藏間'],None,None),
     ('backup','💾','每週備份','週一','把全部資料和原圖備份到雲端硬碟',['全部資料','打包','雲端硬碟'],None,None),
     ('token','🔑','憑證到期檢查','週一','檢查各種登入憑證快不快到期，快到期就提醒',['憑證清單','算到期日','提醒'],None,None),
     ('museum','🏛','博物館重建','編輯器存檔後','把編輯器存的場景重新組成博物館，再同步到網站',['場景編輯器','重建房間','博物館'],None,None)]
  return {'at':now,'bots':[dict({k:v for k,v in zip(('id','e','n','when','x','flow','h','last'),b) if v is not None}) for b in B]}
W('museum-bots.json',json.dumps(_bots(),ensure_ascii=False,separators=(',',':'))+'\n')

# 兩人各自的遊戲庫（給後台「遊戲進度與評論」的封面牆讀，2026-12-27）；標籤跟首頁一樣拿掉不顯示的
W('games-lib.json',json.dumps({k:[{**pick(g,('id','n','h','w','last')),'t':[t for t in arr(g.get('t')) if t not in gen_pages.HIDE]} for g in arr(const(s,c)) if isinstance(g,dict) and g.get('n') and g.get('id') is not None] for k,c in (('l','G'),('n','G2'))},ensure_ascii=False,separators=(',',':'))+'\n')

# 公開統計（脫敏：只有公開追蹤數、平均觀看、已公開的合作案例標題）
num=lambda d:sum(v for k,v in d.items() if isinstance(v,(int,float)) and k!='date')
W('public_stats.json',json.dumps({'date':MK.get('date') or MK2.get('date'),'followers':{'luoluo':num(MK),'noreen':num(MK2),'total':num(MK)+num(MK2)},
  'ccv':AU.get('ccv'),'peak':AU.get('peak'),'cases':[{k:c.get(k) for k in ('title','brand','type','date') if c.get(k)} for c in CS if isinstance(c,dict) and c.get('title')]},ensure_ascii=False,indent=1)+'\n')

# 分享預覽頁：社群爬蟲看得到各自的標題和封面，真人會被導回網站
def page(path,title,desc,img,to):
    img=img if str(img).startswith('http') else SITE+str(img).lstrip('/')
    e=H.escape
    W(path,f'''<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>{e(title)}｜FIFTH WHEEL 伍輪</title>
<meta name="description" content="{e(desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="FIFTH WHEEL 伍輪">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:image" content="{e(img)}"><meta property="og:url" content="{e(SITE+path)}">
<meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="{e(SITE+to)}"><meta http-equiv="refresh" content="0;url=../../{e(to)}">
</head><body><p><a href="../../{e(to)}">前往 {e(title)}</a></p><script>location.replace('../../{e(to)}')</script></body></html>
''')
os.makedirs(os.path.join(ROOT,'share','v'),exist_ok=True);os.makedirs(os.path.join(ROOT,'share','g'),exist_ok=True);os.makedirs(os.path.join(ROOT,'share','p'),exist_ok=True)
for d in ('v','g','p'):
    for f in os.listdir(os.path.join(ROOT,'share',d)):os.remove(os.path.join(ROOT,'share',d,f))
urls=[]
safe=lambda x:re.sub(r'[^\w-]','',str(x))[:60]
for v in VN:
    if not isinstance(v,dict) or not v.get('t') or not safe(v.get('id')):continue
    p=f"share/v/{safe(v['id'])}.html";page(p,f"{v['t']} — {v.get('a','')}",(v.get('story') or v.get('intro') or '伍輪黑膠收藏室')[:150],v.get('f') or 'og.png',f"index.html?v={safe(v['id'])}#vinyl");urls.append(p)
CV=set()
m=re.search(r'^const CV=new Set\(\[(.*?)\]\)',s,re.M)
if m:CV={int(x) for x in re.findall(r'\d+',m.group(1))}
gen_gene.write(s,CV)  # 興趣基因圖譜（博物館 2F 鍊金台讀）
gen_board.write(s)  # 數據觀測站（博物館 2F 數據看板讀）
gen_crew.write(s)  # 館員工作證（成員頁和博物館讀）
gm={g.get('id'):g for g in G if isinstance(g,dict)}
for rid in sorted({r.get('id') for r in RV if isinstance(r,dict) and isinstance(r.get('id'),int)}):
    g=gm.get(rid,{});n=g.get('n') or next((r.get('n') for r in RV if r.get('id')==rid and r.get('n')),'') or f'Steam {rid}'
    q=next((r.get('s') for r in RV if r.get('id')==rid and r.get('s')),'')
    p=f'share/g/{rid}.html';page(p,f'{n}｜伍輪鑑定',(q or '伍輪糞作鑑定所')[:150],f'covers/{rid}.jpg' if rid in CV else 'og.png',f'index.html?g={rid}#games');urls.append(p)
for a in PETS:
    if not isinstance(a,dict) or not safe(a.get('id')):continue
    p=f"share/p/{safe(a['id'])}.html";page(p,f"{a.get('name','')}｜{a.get('title','動物夥伴')}",'伍輪動物夥伴圖鑑',a.get('cover') or 'og.png','index.html#pet/'+safe(a['id']));urls.append(p)

# sitemap、robots
pages=['']+gen_pages.build(s,SITE)+['en/', 'museum/', 'after-hours/', 'privacy/']
# lastmod 用那一頁最後一次 commit 的日期（要完整的 git 歷史；拿不到就不寫，不亂填）
def lastmod(p):
    try:
        # 剛重產、還沒 commit 的頁面算今天（CI 會在同一次一起 commit）
        if p and subprocess.run(['git','-C',ROOT,'status','--porcelain','--',p+'index.html'],capture_output=True,text=True).stdout.strip():return datetime.datetime.now(datetime.timezone.utc).date().isoformat()
        return subprocess.run(['git','-C',ROOT,'log','-1','--format=%cs','--',(p or './')+'index.html'],capture_output=True,text=True,check=True).stdout.strip()
    except Exception:return ''
lm=lambda p:(lambda d:f'<lastmod>{d}</lastmod>' if d else '')(lastmod(p))
W('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{H.escape(SITE+p)}</loc>{lm(p)}<changefreq>{"daily" if not p else "weekly"}</changefreq><priority>{"1.0" if not p else "0.7"}</priority></url>\n' for p in pages if os.path.exists(os.path.join(ROOT,p,'index.html')) or not p)+'</urlset>\n')
W('robots.txt',f'User-agent: *\nAllow: {base}\nDisallow: {base}admin/\nDisallow: {base}obs/\nSitemap: {SITE}sitemap.xml\n')
print('ok',SITE,'share pages',len(urls),'tags',len(cnt))
gen_schedlog.main()   # 週表異動紀錄（schedlog.json）
gen_shows.main()   # 場次紀錄（shows.json，單場節目頁用）
gen_catno.main()   # 館藏編號（catno.json，只加不改）
