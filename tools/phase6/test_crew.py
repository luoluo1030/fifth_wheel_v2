"""館員工作證的自動數字（不連網）。用法：python3 tools/phase6/test_crew.py"""
import json
from gen_crew import build,recent
J=lambda **k:'\n'.join(f'const {n}={json.dumps(v,ensure_ascii=False)};' for n,v in k.items())
G=[{'n':'甲','h':60*250,'t':['恐怖'],'last':'2026-12-01'},{'n':'乙','h':60*50,'t':['合作'],'last':'2026-12-09'},{'n':'機密遊戲','h':0,'w':999,'t':['色情內容'],'last':'2026-12-20'}]
s=J(CR=[{'k':'l','n':'珞珞','intro':'很長的自介','hpv':80},{'k':'n','n':'諾琳','now':'手寫的沉迷'},{'k':'x','n':'不認得'}],G=G,G2=[],VN=[{'t':'a'}],SG=[{'t':'b'}])
L=build(s,[],[{'n':'卡'}]*3)
assert [x['k'] for x in L]==['l','n'];l,n=L
assert l['lv']==3 and l['bars'][0][0]=='恐怖' and 'intro' not in l,l
assert l['cnt']==[['遊玩時數',300,'小時'],['遊戲',3,'款'],['卡牌',3,'種'],['黑膠',1,'張']],l['cnt']
assert l['now']=='乙','沒有直播紀錄時用最後玩過的，成人遊戲跳過'
assert n['now']=='手寫的沉迷' and n['lv']==0 and n['cnt']==[['歌回曲目',1,'首']],'0 的不列'
S=[{'c':'luoluo1030','start':'2026-12-01','game':'甲'},{'c':'luoluo1030','start':'2026-12-22','game':'Just Chatting'},{'c':'luoluo1030','start':'2026-12-23','game':'機密遊戲'},{'c':'noreen_cani','start':'2026-12-24','game':'丙'}]
assert recent(G,S,'luoluo1030')=='甲','聊天分類和成人遊戲不算'
assert build(J(CR=[]))==[]
print('館員工作證測試通過')
