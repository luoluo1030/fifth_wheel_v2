"""數據觀測站（2026-12-24）：產生 museum-board.json，給博物館 2F 實驗室的「數據看板」讀。由 gen_site.py 呼叫。
只算數字，標題和吐槽寫在博物館的 board.js。只用網站已經公開的資料：index.html 的 G／G2／PETS 和 cards/cd.json。
時間都是分鐘。算不出來的項目不寫（或是空的），博物館就跳過那一張。
和 gen_pages 一樣，HIDE 標籤的遊戲照樣算進總數，但不列出名稱。"""
import json,os,re
from sitedata import ROOT,const
from gen_pages import HIDE
arr=lambda x:[i for i in x if isinstance(i,dict)] if isinstance(x,list) else []
NAME={1329410:'雀魂',578080:'PUBG',814380:'隻狼'}   # 看板上用的短名稱
PARA=(1172470,578080)                               # 要跳傘的：Apex Legends、PUBG
MAHJONG=1329410
POKE=[('皮卡丘',r'皮卡丘|pikachu'),('伊布家族',r'伊布|eevee'),('拉普拉斯',r'拉普拉斯|lapras'),('卡比獸',r'卡比獸|snorlax'),('噴火龍',r'噴火龍|charizard')]
CAT={'小野獸':'p_beast','小橘':'p_orange','豆包':'p_tofu'}  # 博物館裡的寵物圖
def build(G,G2,cards,pets):
    G,G2=([{**g,'h':g.get('h') or 0} for g in arr(L) if g.get('id') is not None and g.get('n')] for L in (G,G2))
    nm=lambda g:NAME.get(g['id'],g['n'])
    hid=lambda g:bool(HIDE&set(g.get('t') or []))
    top=lambda L:[[nm(g),g['h']] for g in sorted(L,key=lambda g:(-g['h'],g['n'])) if g['h'] and not hid(g)]
    tag=lambda L,t:[g for g in L if t in (g.get('t') or [])]
    tot=lambda L:sum(g['h'] for g in L);zero=lambda L:sum(not g['h'] for g in L)
    D={'l':{'m':tot(G),'c':len(G),'z':zero(G)},'n':{'m':tot(G2),'c':len(G2),'z':zero(G2)}}
    sim=tag(G,'模擬');D['sim']=[len(sim),zero(sim)]
    para=[g for g in G if g['id'] in PARA and g['h']]
    if para:D['para']={'m':tot(para),'g':[nm(g) for g in sorted(para,key=lambda g:-g['h'])],'top':top(G)[:5]}
    mj=next((g for g in G2 if g['id']==MAHJONG and g['h']),None)
    if mj:
        other=tot(g for g in tag(G2,'麻將') if g is not mj)
        D['mj']={'m':mj['h'],'o':other,'top':top([g for g in G2 if g is not mj and '麻將' not in (g.get('t') or [])])[:3]}
    own={g['id']:g for g in G2};both=[g for g in G if g['id'] in own]
    D['both']=[len(both),sum(not g['h'] and not own[g['id']]['h'] for g in both)]
    one=[g for g in G if g['h']==1];D['one']={'c':len(one),'g':[g['n'] for g in one if not hid(g)][:4]}
    ok=lambda a:isinstance(a,list) and len(a)>1 and all(isinstance(x,(int,float)) for x in a[:2]) and a[0]>=a[1]>0
    perf=[g for g in G if ok(g.get('a')) and g['h']];P=top(perf)
    D['perf']={'c':len(perf),'g':P if len(P)<=5 else P[:3]+P[-2:]}   # 太多就留最久三款和最短兩款
    C=[str(c.get('n') or '') for c in arr(cards)]
    D['card']={'c':len(C),'p':[[n,sum(bool(re.search(r,c,re.I)) for c in C)] for n,r in POKE]}
    kg=lambda p:(lambda m:float(m[1]) if m else 0)(re.match(r'\s*(\d+(?:\.\d+)?)\s*(?:kg|公斤)',str(p.get('wt') or ''),re.I))
    D['pet']=[[p['name'],CAT.get(p['name'],''),kg(p)] for p in arr(pets) if p.get('name') and kg(p)]
    return D
def load(s):
    p=os.path.join(ROOT,'cards','cd.json')
    return build(const(s,'G'),const(s,'G2'),json.load(open(p,encoding='utf-8')) if os.path.exists(p) else [],const(s,'PETS'))
def write(s):
    D=load(s)
    open(os.path.join(ROOT,'museum-board.json'),'w',encoding='utf-8').write(json.dumps(D,ensure_ascii=False,separators=(',',':'))+'\n')
    return D
if __name__=='__main__':
    from sitedata import html
    print(json.dumps(write(html()),ensure_ascii=False,indent=1))
