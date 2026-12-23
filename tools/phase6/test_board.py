"""數據觀測站的統計（不連網）。用法：python3 tools/phase6/test_board.py"""
import json
from gen_board import build,load
from sitedata import html
g=lambda i,n,h,t=(),a=None:{'id':i,'n':n,'h':h,'t':list(t),'a':a}
D=build([g(1172470,'Apex Legends',600,a=[12,12]),g(1,'甲',0,['模擬']),g(2,'乙',1,['模擬']),g(3,'密',1,['色情內容']),g(4,'丙',30,a=[3,3]),g(5,'丁',5,a=[0,0])],
        [g(1329410,'雀魂麻将(MahjongSoul)',300),g(6,'密二',100,['麻將','裸露']),g(1,'甲',0),g(2,'乙',60)],
        [{'n':'皮卡丘'},{'n':'Pikachu V'},{'n':'噴火龍ex'},{'n':None}],
        [{'name':'小橘','wt':'5.5kg'},{'name':'新貓','wt':'4 公斤'},{'name':'沒量','wt':'未知'}])
assert D['l']=={'m':637,'c':6,'z':1} and D['n']=={'m':460,'c':4,'z':1} and D['sim']==[2,1],D
assert D['para']['m']==600 and D['para']['g']==['Apex Legends']
# 成人標籤：算進數字，不列名稱
assert D['mj']=={'m':300,'o':100,'top':[['乙',60]]},D['mj']
assert D['one']=={'c':2,'g':['乙']} and '密' not in json.dumps(D,ensure_ascii=False)
# 沒有成就（0/0）不算全解
assert D['perf']=={'c':2,'g':[['Apex Legends',600],['丙',30]]},D['perf']
assert D['both']==[2,1]
assert D['card']['c']==4 and dict(D['card']['p'])['皮卡丘']==2 and dict(D['card']['p'])['噴火龍']==1
assert D['pet']==[['小橘','p_orange',5.5],['新貓','',4.0]]
# 沒有資料也不會壞
E=build(None,None,None,None);assert E['l']['c']==0 and 'mj' not in E and 'para' not in E and E['pet']==[]
# 真的資料
R=load(html());assert R['l']['c']>0 and R['l']['z']<=R['l']['c'] and R['card']['c']>0
print('數據觀測站：全部通過')
