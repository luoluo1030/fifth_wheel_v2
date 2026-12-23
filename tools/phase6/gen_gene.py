"""興趣基因圖譜（2026-12-24）：產生 museum-gene.json，給博物館 2F 實驗室的鍊金台讀。由 gen_site.py 呼叫。
只用網站已經公開的資料：index.html 的資料行、cards/cd.json，以及資料 repo 匯出的手寫彩蛋 gene/egg.json。
- el    元素（key 名稱 圖示 數量 單位 連到哪一頁）；數量 0 的在遊戲裡顯示「未解鎖」，補了資料就自動亮起
- pair  自動配對：兩邊有「說得出理由」的關聯才算（同名、同一個作品、同一種主題、顏色接近），找不到就不列
- egg   後台「🧪 基因彩蛋」手寫的組合
- gene  珞珞／諾琳的遊戲時數花在哪些類型（一款遊戲可以算進好幾類，所以加起來會超過 100）。
        比例算全部遊戲；和 gen_pages 一樣，HIDE 標籤的遊戲不列出名稱
要多一個元素：ELS 加一筆、items() 加一段，後台 fw-gene-admin.js 的 GNE 和資料 repo export_public.py 的 GENE_K 也要加。"""
import json,os,re
from itertools import combinations,zip_longest
from sitedata import ROOT,const
from gen_pages import HIDE
arr=lambda x:[i for i in x if isinstance(i,dict)] if isinstance(x,list) else []
ELS=[('game','遊戲','🎮','款','#games'),('card','卡牌','🃏','種','#cards'),('vinyl','黑膠','💿','張','#vinyl'),('gear','裝備','🎙','件','#gear'),
     ('wear','穿搭','👗','套','#closet'),('song','歌回','🎤','首','#songs'),('pet','小夥伴','🐾','隻','#pets'),('kuso','糞作','💩','份','#kuso'),
     ('toy','公仔','🧸','件','#toys'),('book','書','📚','本','#books'),('film','影視','🎬','部','#films')]
MAX=8            # 每種組合最多留幾個結果
# 同一個作品：兩邊的文字都出現才算
IPS=[('Minecraft',r'minecraft'),('伊布家族',r'伊布'),('寶可夢',r'寶可夢|pok[eé]mon'),('英雄聯盟',r'league of legends|英雄聯盟|arcane'),
     ('吉卜力',r'吉卜力|ghibli|魔女の宅急便|魔女宅急便|久石讓'),('芙莉蓮',r'frieren|芙莉蓮|葬送のフリーレン'),('紫羅蘭永恆花園',r'violet evergarden|紫羅蘭永恆花園'),
     ('烏龍派出所',r'葛飾ラプソディー|烏龍派出所|こち亀'),('哈利波特',r'hogwarts|harry potter|哈利波特|霍格華茲'),('艾爾登法環',r'elden ring|艾爾登法環')]
# 同一種主題：遊戲看標籤，其他看類別或名稱
THEMES=[('貓',{'game':r'貓|\bcats?\b','card':r'貓|喵','pet':r'米克斯|貓','book':r'貓','film':r'貓','toy':r'貓|喵','vinyl':r'貓|\bcats?\b'}),
        ('音樂',{'game':r'音樂|節奏|rhythm','vinyl':r'.','song':r'.','gear':r'麥克風|混音|耳機'}),
        ('卡牌',{'game':r'卡牌|牌組構建','card':r'.'}),
        ('動畫',{'vinyl':r'anime','book':r'漫畫','card':r'寶可夢','toy':r'寶可夢'})]
rgb=lambda h:tuple(int(h[i:i+2],16) for i in (1,3,5)) if isinstance(h,str) and re.fullmatch(r'#[0-9a-fA-F]{6}',h) else None
def near(a,b):
    """兩個顏色有多接近（redmean，0 是一樣）"""
    x,y=rgb(a),rgb(b)
    if not x or not y:return 1e9
    m=(x[0]+y[0])/2;r,g,b_=(x[i]-y[i] for i in range(3))
    return ((2+m/256)*r*r+4*g*g+(2+(255-m)/256)*b_*b_)**.5
def items(s,covers):
    I={k:[] for k,*_ in ELS}
    def add(k,n,sub='',img='',txt='',col=()):
        if n:I[k].append({'n':str(n)[:60],'sub':str(sub or '')[:60],'img':img or '','txt':f'{n} {txt}'.lower(),'col':[c for c in col if rgb(c[1])]})
    seen={}
    for w,L in (('l',const(s,'G')),('n',const(s,'G2'))):
        for g in arr(L):
            if g.get('id') is None or not g.get('n') or HIDE&set(g.get('t') or []):continue
            x=seen.setdefault(g['id'],{'n':g['n'],'t':' '.join(g.get('t') or []),'h':0});x['h']+=(g.get('h') or 0)/60
    for i,g in sorted(seen.items(),key=lambda x:(-x[1]['h'],x[1]['n'])):
        add('game',g['n'],f"玩了 {round(g['h']):,} 小時" if g['h']>=1 else '還沒什麼時間玩',f'covers/{i}.jpg' if i in covers else '',g['t'])
    p=os.path.join(ROOT,'cards','cd.json')
    for c in arr(json.load(open(p,encoding='utf-8')) if os.path.exists(p) else []):
        add('card',c.get('n'),c.get('set'),c.get('f'),c.get('set'))
    for v in arr(const(s,'VN')):add('vinyl',v.get('t'),v.get('a'),v.get('f'),f"{v.get('a','')} {v.get('gn','')}")
    for g in arr(const(s,'GR')):add('gear',g.get('n'),g.get('mdl'),g.get('img'))
    for o in arr(const(s,'OF')):add('wear',o.get('t'),o.get('sub'),o.get('img'),col=[(c.get('n',''),c.get('h')) for c in arr(o.get('colors'))])
    for g in arr(const(s,'SG')):add('song',g.get('t'),g.get('a'),'',g.get('a'))
    for a in arr(const(s,'PETS')):add('pet',a.get('name'),a.get('title'),a.get('cover'),a.get('sp'),[('代表色',a.get('color'))])
    nm={i:g['n'] for i,g in seen.items()}
    for r in arr(const(s,'RV')):
        if isinstance(r.get('f'),(int,float)):add('kuso',nm.get(r.get('id')) or r.get('n'),f"{r.get('who','')}給糞作指數 {round(r['f']*2)}/10",f"covers/{r.get('id')}.jpg" if r.get('id') in covers else '')
    for t in arr(const(s,'TS')):add('toy',t.get('n'),t.get('ser'),t.get('img'),t.get('ser'))
    # 藏書、影視另外存成檔案（首頁的資料行是空的）
    for k,path in (('book','books/bk.json'),('film','films/fm.json')):
        p=os.path.join(ROOT,path)
        for b in arr(json.load(open(p,encoding='utf-8')) if os.path.exists(p) else []):
            add(k,b.get('t') or b.get('n'),b.get('a') or b.get('y'),b.get('img') or b.get('c') or b.get('f'),f"{b.get('ot','')} {b.get('a','')}")
    return I
key=lambda t:re.sub(r'[\W_]+','',re.sub(r'[（(].*?[)）]','',t)).lower()
def match(ka,A,kb,B):
    """回傳 [(理由, a, b)]，同一件東西盡量不要一直出現"""
    G={};hit=set()
    uniq=lambda L:list({x['n']:x for x in reversed(L)}.values())[::-1]
    def put(why,La,Lb):
        La,Lb=uniq(La),uniq(Lb)
        for i in range(min(max(len(La),len(Lb)),MAX)):
            a,b=La[i%len(La)],Lb[i%len(Lb)]
            if (a['n'],b['n']) not in hit:hit.add((a['n'],b['n']));G.setdefault(why,[]).append((why,a,b))
    for a in A:
        k=key(a['n'])
        same=[b for b in B if k and key(b['n'])==k and (len(k)>=3 or re.search(r'[\u4e00-\u9fff]{2}',k))]
        if same:put('同名' if {ka,kb}!={'game','kuso'} else '已經送過鑑定',[a],same[:1])
    for name,r in IPS:
        La,Lb=[a for a in A if re.search(r,a['txt'])],[b for b in B if re.search(r,b['txt'])]
        if La and Lb:put(f'都和{name if re.match(r"[^A-Za-z]",name) else " "+name+" "}有關',La,Lb)
    for name,R in THEMES:
        if ka in R and kb in R:
            La,Lb=[a for a in A if re.search(R[ka],a['txt'])],[b for b in B if re.search(R[kb],b['txt'])]
            if La and Lb:put(f'都和{name}有關',La,Lb)
    C=sorted((near(ca[1],cb[1]),i,j,ca[0],cb[0]) for i,a in enumerate(A) for j,b in enumerate(B) for ca in a['col'] for cb in b['col'])
    for d,i,j,na,nb in C[:3]:
        if d<140 and (A[i]['n'],B[j]['n']) not in hit:
            hit.add((A[i]['n'],B[j]['n']));c=next((x for x in (na,nb) if x!='代表色'),na);G.setdefault('色',[]).append((f'顏色最接近：{c}',A[i],B[j]))
    # 不同理由輪流排，才不會整排都是同一個作品
    return [x for row in zip_longest(*G.values()) for x in row if x][:MAX]
# 基因＝遊戲標籤分組
GENES=[('射擊','🎯',{'第一人稱射擊','射擊','大逃殺'}),('麻將桌遊','🀄',{'麻將','桌上遊戲','卡牌遊戲'}),('生存建造','⛏',{'生存','開放世界生存工藝','建造'}),('合作','🤝',{'合作','線上合作','單機合作'}),
       ('模擬經營','🚜',{'模擬','管理','生活模擬'}),('恐怖','👻',{'恐怖','心理恐怖','生存恐怖'}),('可愛放鬆','🌷',{'可愛','放鬆','休閒'}),('解謎劇情','🧩',{'解謎','劇情豐富'})]
def genes(L):
    L=[g for g in arr(L) if g.get('n')];T=sum(g.get('h') or 0 for g in L)
    if not T:return None
    out=[]
    for n,_,tags in GENES:
        M=sorted((g for g in L if tags&set(g.get('t') or []) and (g.get('h') or 0)>0),key=lambda g:(-g['h'],g['n']))
        out.append({'p':round(100*sum(g['h'] for g in M)/T),'top':[[g['n'],round(g['h']/60)] for g in [g for g in M if not HIDE&set(g.get('t') or [])][:3]]})
    return {'h':round(T/60),'c':len(L),'g':out}
def build(s,covers):
    I=items(s,covers);K=[e[0] for e in ELS]
    def out(x):return {k:x[k] for k in ('n','sub','img') if x[k]}
    pair={}
    for a,b in combinations(K,2):
        M=match(a,I[a],b,I[b])
        if M:pair[f'{a}+{b}']=[{'w':w,'a':out(x),'b':out(y)} for w,x,y in M]
    p=os.path.join(ROOT,'gene','egg.json');eggs=[]
    for e in arr(json.load(open(p,encoding='utf-8')) if os.path.exists(p) else []):
        if e.get('a') in K and e.get('b') in K and e['a']!=e['b'] and e.get('t') and e.get('x'):
            a,b=sorted((e['a'],e['b']),key=K.index);eggs.append({'k':f'{a}+{b}','t':e['t'],'x':e['x'],**({'who':e['who']} if e.get('who') else {})})
    D={'el':[{'k':k,'n':n,'e':e,'c':len(I[k]),'u':u,'r':r} for k,n,e,u,r in ELS],'pair':pair,'egg':eggs,
       'gene':{'names':[[n,e] for n,e,_ in GENES],'l':genes(const(s,'G')),'n':genes(const(s,'G2'))}}
    return D
def write(s,covers):
    D=build(s,covers)
    open(os.path.join(ROOT,'museum-gene.json'),'w',encoding='utf-8').write(json.dumps(D,ensure_ascii=False,separators=(',',':'))+'\n')
    return D
if __name__=='__main__':
    from sitedata import html
    s=html();m=re.search(r'^const CV=new Set\(\[(.*?)\]\)',s,re.M)
    D=write(s,{int(x) for x in re.findall(r'\d+',m.group(1))} if m else set())
    print({e['n']:e['c'] for e in D['el']},len(D['egg']),'彩蛋')
    for k,L in D['pair'].items():print(k,len(L),[(x['w'],x['a']['n'],x['b']['n']) for x in L[:4]])
    print([(n[0],a['p'],b['p']) for n,a,b in zip(D['gene']['names'],D['gene']['l']['g'],D['gene']['n']['g'])])
