"""興趣基因圖譜的配對規則（不連網）。用法：python3 tools/phase6/test_gene.py"""
import json,re
from gen_gene import match,genes,key,build,ELS,GENES
from sitedata import html
I=lambda n,txt='',col=():{'n':n,'sub':'','img':'','txt':f'{n} {txt}'.lower(),'col':list(col)}
# 書＋影視同名（書名號、全形括號裡的字不影響）
M=match('book',[I('葬送のフリーレン（1）'),I('別的書')],'film',[I('葬送のフリーレン')]);assert M[0][0]=='同名' and M[0][1]['n']=='葬送のフリーレン（1）',M
# 只有一邊提到的作品不算
assert not match('game',[I('Minecraft')],'wear',[I('花店門口的奶油黃')])
# 同一個作品
assert match('card',[I('Alex','Panini Minecraft')],'vinyl',[I('Minecraft - Volume Alpha')])[0][0]=='都和 Minecraft 有關'
# 顏色接近才算，差很多不算
near=lambda h:match('wear',[I('穿搭',col=[('奶油黃',h)])],'pet',[I('小橘',col=[('代表色','#fbd23c')])])
assert near('#f5d050') and not near('#101040')
# 同樣的理由不會佔滿，結果不重複、不超過 8 個
L=match('card',[I(f'皮卡丘{i}','寶可夢') for i in range(20)]+[I('Alex','minecraft')],'vinyl',[I('Minecraft'),I('寶可夢原聲帶')])
assert len(L)==8 and len({x[0] for x in L[:2]})==2 and len({(a['n'],b['n']) for _,a,b in L})==8,L
# 比例用時數算；成人標籤的遊戲算進比例但不列名稱
g=genes([{'n':'甲','t':['麻將','色情內容'],'h':60},{'n':'乙','t':['麻將'],'h':60},{'n':'丙','t':['恐怖'],'h':120}]);n=[x[0] for x in GENES].index('麻將桌遊')
assert g['h']==4 and g['g'][n]=={'p':50,'top':[['乙',1]]},g
# 真的資料：每個配對的兩個元素都有登記、都有數量
s=html();D=build(s,set());K={e['k']:e['c'] for e in D['el']}
assert set(K)=={e[0] for e in ELS} and D['pair'] and all(K[a] and K[b] for a,b in (k.split('+') for k in D['pair']))
assert not re.search(r'"(pr|shop|priv|memo)"',json.dumps(D))
print('興趣基因圖譜：全部通過')
