"""館員工作證（2026-12-24）：產生 museum-crew.json，主網站成員頁和博物館遊戲共用。由 gen_site.py 呼叫。
- 文字來自後台「🪪 館員證」（首頁資料行 CR）；沒公開的人不會出現
- 自動算的：等級（遊玩時數每 100 小時 1 級）、最常玩的三種類型（同 gen_gene.py）、收藏數、近期沉迷（後台沒填時）
- 近期沉迷的順序：最近一場直播的遊戲 → 最近兩週玩最久的 → 最後玩過的；HIDE 標籤的遊戲不列"""
import json,os,re
from sitedata import ROOT,const
from gen_pages import HIDE
from gen_gene import genes,GENES,arr
CH={'l':'luoluo1030','n':'noreen_cani'}
SPR={'l':'museum/img/spr/c_luoluo_0.webp','n':'museum/img/spr/c_noreen_0.webp'}
NOT_GAME=re.compile(r'just chatting|^music$|^art$|special events|talk shows|software and game|i.?m only sleeping|asmr|純聊天|聊天',re.I)
def load(p):
    p=os.path.join(ROOT,p)
    return json.load(open(p,encoding='utf-8')) if os.path.exists(p) else []
def recent(G,streams,ch):
    ok=[g for g in arr(G) if g.get('n') and not HIDE&set(g.get('t') or [])]
    bad={str(g.get('n')).lower() for g in arr(G) if HIDE&set(g.get('t') or [])}
    S=[x for x in streams if x.get('c')==ch and x.get('game') and not NOT_GAME.search(x['game']) and x['game'].lower() not in bad]
    if S:return max(S,key=lambda x:str(x.get('start') or ''))['game']
    W=[g for g in ok if (g.get('w') or 0)>0]
    if W:return max(W,key=lambda g:g['w'])['n']
    L=[g for g in ok if g.get('last')]
    return max(L,key=lambda g:g['last'])['n'] if L else ''
def build(s,streams=None,cards=None):
    if streams is None:
        streams=load('streams.json');streams=arr(streams.get('list') if isinstance(streams,dict) else streams)
    if cards is None:cards=arr(load('cards/cd.json'))
    own=lambda L,k:sum(1 for x in arr(L) if x.get('who') in (None,'','b',k,{'l':'珞珞','n':'諾琳'}[k]))
    out=[]
    for d in arr(const(s,'CR')):
        k=d.get('k')
        if k not in CH:continue
        G=const(s,'G' if k=='l' else 'G2');g=genes(G) or {'h':0,'c':0,'g':[]}
        bars=sorted(([n,e,x['p']] for (n,e,_),x in zip(GENES,g['g']) if x['p']>0),key=lambda b:-b[2])[:3]
        cnt=[['遊玩時數',g['h'],'小時'],['遊戲',g['c'],'款']]
        cnt+=[['卡牌',own(cards,k),'種'],['黑膠',own(const(s,'VN'),k),'張']] if k=='l' else [['歌回曲目',own(const(s,'SG'),k),'首']]
        o={x:d[x] for x in d if x not in ('intro','aka')}
        out.append({**o,'spr':SPR[k],'now':d.get('now') or recent(G,streams,CH[k]),'lv':g['h']//100,'bars':bars,'cnt':[c for c in cnt if c[1]]})
    return out
def write(s):
    D=build(s)
    open(os.path.join(ROOT,'museum-crew.json'),'w',encoding='utf-8').write(json.dumps(D,ensure_ascii=False,separators=(',',':'))+'\n')
    return D
if __name__=='__main__':
    from sitedata import html
    print(json.dumps(write(html()),ensure_ascii=False,indent=1))
