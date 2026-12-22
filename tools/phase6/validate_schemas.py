"""CI 閘門：驗證所有 .json 能解析、index.html 的資料陣列格式與型別正確。有錯就 exit 1，阻擋合併。
用法：python3 tools/phase6/validate_schemas.py"""
import json,os,sys,re
from sitedata import ROOT,html,const
err=[]
def bad(where,msg):err.append(f'{where}：{msg}')
# 1. 所有 JSON 檔
for d,_,fs in os.walk(ROOT):
    if any(x in d for x in ('/.git','/node_modules')):continue
    for f in fs:
        if f.endswith('.json') or f.endswith('.webmanifest'):
            p=os.path.join(d,f)
            try:json.load(open(p,encoding='utf-8'))
            except Exception as e:bad(os.path.relpath(p,ROOT),f'不是合法 JSON（{e}）')
# 2. index.html 資料陣列：欄位型別
S=html()
def typ(v,t):return {'str':isinstance(v,str),'int':isinstance(v,int) and not isinstance(v,bool),'num':isinstance(v,(int,float)) and not isinstance(v,bool),'list':isinstance(v,list),'dict':isinstance(v,dict),'bool':isinstance(v,bool)}[t]
SCHEMA={
 'G':({'n':'str','id':'int'},{'t':'list','h':'num'}),
 'VN':({'id':'str','t':'str'},{'a':'str','f':'str','d':'list','tr':'list','got':'str'}),
 'SG':({'t':'str'},{'a':'str','l':'str','p':'list'}),
 'PETS':({'id':'str','name':'str'},{'tags':'list','bday':'str'}),
 'RV':({'id':'int'},{'sc':'dict','s':'str','t':'str','d':'str','tg':'list'}),
 'HL':({'title':'str','url':'str'},{'p':'list','home':'bool'}),
 'WL':({},{'n':'str','v':'num','st':'str'}),'RQ':({},{'t':'str','v':'num','st':'str'}),
 'DAYS':({'t':'str','md':'str'},{'k':'str'}),'CS':({},{'title':'str','stats':'list'}),
}
for name,(req,opt) in SCHEMA.items():
    a=const(S,name)
    if a is None:
        if re.search(r'^const %s='%name,S,re.M):bad('index.html',f'{name} 不是合法 JSON')
        continue
    if not isinstance(a,list):bad('index.html',f'{name} 應該是陣列');continue
    for i,x in enumerate(a):
        if not isinstance(x,dict):bad(f'{name}[{i}]','應該是物件');continue
        for k,t in req.items():
            if k not in x:bad(f'{name}[{i}]',f'缺少 {k}')
            elif not typ(x[k],t):bad(f'{name}[{i}]',f'{k} 應該是 {t}')
        for k,t in opt.items():
            if k in x and x[k] is not None and not typ(x[k],t):bad(f'{name}[{i}]',f'{k} 應該是 {t}')
    if name=='DAYS':
        for i,x in enumerate(a):
            if isinstance(x,dict) and not re.fullmatch(r'\d{2}-\d{2}',str(x.get('md',''))):bad(f'DAYS[{i}]','md 要是 MM-DD')
for name in ('FAN','BIZ','FORMS'):
    v=const(S,name)
    if v is not None and not isinstance(v,dict):bad('index.html',f'{name} 應該是物件')
# 3. 資安紅線：公開檔案不能出現的東西
PAT=[(r'discord(?:app)?\.com/api/webhooks/\d+/[\w-]+','Discord Webhook'),(r'(?i)(?:api[_-]?key|secret|token)\s*[:=]\s*["\'][A-Za-z0-9_\-]{20,}["\']','疑似 API 金鑰'),(r'\b[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}\b','疑似 Steam 序號')]
for f in ['index.html','public_stats.json','tags_master.json']+[os.path.join('share',d,x) for d in ('v','g','p') if os.path.isdir(os.path.join(ROOT,'share',d)) for x in os.listdir(os.path.join(ROOT,'share',d))]:
    p=os.path.join(ROOT,f)
    if not os.path.exists(p):continue
    t=open(p,encoding='utf-8').read()
    for r,l in PAT:
        if re.search(r,t):bad(f,f'出現{l}，公開檔案不能放')
for k in ('pr','shop','budget','contact','pay'):
    for name in ('VN','CS'):
        a=const(S,name) or []
        if any(isinstance(x,dict) and k in x for x in a):bad('index.html',f'{name} 不該有私人欄位 {k}')
# 黑膠購入價格、店家：連建置用的底稿（tools/base）和其他文字檔都不能有
for d,ds,fs in os.walk(ROOT):
    ds[:]=[x for x in ds if x not in ('.git','node_modules','site')]
    for f in fs:
        if not f.endswith(('.html','.js','.mjs','.json','.txt')):continue
        p=os.path.join(d,f)
        for m in re.finditer(r'^const VN=.*$',open(p,encoding='utf-8',errors='ignore').read(),re.M):
            if re.search(r'"(?:pr|shop)"\s*:',m.group(0)):bad(os.path.relpath(p,ROOT),'黑膠資料含購入價格或店家')
if err:
    print('❌ 驗證失敗（%d 項）：'%len(err));[print(' -',e) for e in err[:200]];sys.exit(1)
print('✅ 資料格式驗證通過')
