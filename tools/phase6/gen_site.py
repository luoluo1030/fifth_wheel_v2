"""每次資料更新後執行：產生 sitemap.xml、robots.txt、分享預覽頁（share/）、tags_master.json、public_stats.json、rq.json、museum-data.json、games-lib.json、museum-gene.json、museum-board.json、museum-crew.json，還有八個重要頁面（gen_pages.py）
用法：python3 tools/phase6/gen_site.py"""
import datetime,json,os,re,subprocess,html as H
from sitedata import ROOT,html,const,site
import gen_pages,gen_gene,gen_board,gen_crew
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

# 遊戲收藏、時數、糞作評論（給博物館遊戲讀，2026-12-23）；只放遊戲裡會用到的欄位，全都已經公開在首頁
pick=lambda x,ks:{k:x[k] for k in ks if x.get(k) not in (None,'')}
W('museum-data.json',json.dumps({'games':[pick(g,('n','id','h')) for g in G if isinstance(g,dict) and g.get('n') and g.get('id') is not None],
  'reviews':[pick(r,('id','f','s','who')) for r in RV if isinstance(r,dict) and r.get('id') is not None and isinstance(r.get('f'),(int,float)) and r.get('s') and r.get('who')]},ensure_ascii=False,separators=(',',':'))+'\n')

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
pages=['']+gen_pages.build(s,SITE)+['en/', 'museum/', 'privacy/']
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
