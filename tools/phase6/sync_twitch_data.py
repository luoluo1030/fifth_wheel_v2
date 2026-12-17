"""每 30 分鐘：用 Twitch Helix API 更新 live_status.json、clips.json（近 7 日熱門精華，標記適合轉 Shorts 的），
下播後產生脫敏戰報 stream_summary.json（給晨報系統與 ai-workflow 讀），並把這場加進 streams.json（前台「📼 過去直播」）。
需要 GitHub Secrets：TWITCH_CLIENT_ID、TWITCH_CLIENT_SECRET；沒設定就什麼都不做。
只在內容有變時寫檔（觀看人數這種一直變的數字不寫，避免每 30 分鐘都 commit）"""
import json,os,sys,datetime,urllib.request,urllib.parse
from sitedata import ROOT
CID,SEC=os.environ.get('TWITCH_CLIENT_ID'),os.environ.get('TWITCH_CLIENT_SECRET')
if not CID or not SEC:print('沒有設定 TWITCH_CLIENT_ID／TWITCH_CLIENT_SECRET，略過');sys.exit(0)
CH=['luoluo1030','noreen_cani']
def req(u,data=None,h=None):
    r=urllib.request.Request(u,data=data,headers=h or {});return json.load(urllib.request.urlopen(r,timeout=20))
tok=req('https://id.twitch.tv/oauth2/token',urllib.parse.urlencode({'client_id':CID,'client_secret':SEC,'grant_type':'client_credentials'}).encode())['access_token']
H={'Client-Id':CID,'Authorization':'Bearer '+tok}
api=lambda p,q:req('https://api.twitch.tv/helix/'+p+'?'+urllib.parse.urlencode(q,doseq=True),h=H)['data']
users={u['login']:u for u in api('users',{'login':CH})}
streams={s['user_login']:s for s in api('streams',{'user_login':CH})}
P=lambda f:os.path.join(ROOT,f)
old=json.load(open(P('live_status.json'),encoding='utf-8')) if os.path.exists(P('live_status.json')) else {}
now=datetime.datetime.now(datetime.timezone.utc)
live={c:({'live':True,'title':s['title'][:140],'game':s.get('game_name',''),'started_at':s['started_at']} if (s:=streams.get(c)) else {'live':False}) for c in CH}
def write(f,d):
    t=json.dumps(d,ensure_ascii=False,indent=1)+'\n'
    if not os.path.exists(P(f)) or open(P(f),encoding='utf-8').read()!=t:open(P(f),'w',encoding='utf-8').write(t);print('更新',f)
write('live_status.json',{'channels':live})
# 下播：上次在直播、這次沒有 → 產生戰報摘要（只有公開資訊）
for c in CH:
    was=(old.get('channels') or {}).get(c,{})
    if was.get('live') and not live[c]['live']:
        st=datetime.datetime.fromisoformat(was['started_at'].replace('Z','+00:00'))
        vids=api('videos',{'user_id':users[c]['id'],'type':'archive','first':1}) if c in users else []
        write('stream_summary.json',{'channel':c,'title':was.get('title'),'game':was.get('game'),'started_at':was['started_at'],'ended_by':now.isoformat(timespec='minutes'),
          'minutes':int((now-st).total_seconds()//60),'vod':vids[0]['url'] if vids else None})
        # 前台「📼 過去直播」：每場下播記一筆（只有 Twitch 上公開的資訊），新的在前，最多 60 場
        hist=json.load(open(P('streams.json'),encoding='utf-8')).get('list',[]) if os.path.exists(P('streams.json')) else []
        row={'c':c,'title':was.get('title') or '','game':was.get('game') or '','start':was['started_at'],
             'min':int((now-st).total_seconds()//60),'vod':vids[0]['url'] if vids else None}
        hist=[row]+[h for h in hist if not (h.get('c')==c and h.get('start')==row['start'])]
        write('streams.json',{'list':hist[:60]})
# 近 7 日熱門精華（前 20%，標記建議轉 Shorts）
since=(now-datetime.timedelta(days=7)).isoformat(timespec='seconds').replace('+00:00','Z')
clips=[]
for c in CH:
    if c not in users:continue
    for x in api('clips',{'broadcaster_id':users[c]['id'],'started_at':since,'first':20}):
        clips.append({'ch':c,'title':x['title'][:100],'url':x['url'],'views':x['view_count'],'at':x['created_at'],'sec':x.get('duration')})
clips.sort(key=lambda x:-x['views'])
cut=clips[max(0,len(clips)//5-1)]['views'] if clips else 0
for x in clips:x['shorts']=x['views']>=cut and x['views']>0
# 觀看次數會一直變，只在清單或建議有變時才寫檔
key=lambda L:[(x['url'],x['shorts']) for x in L]
prev=json.load(open(P('clips.json'),encoding='utf-8'))['clips'] if os.path.exists(P('clips.json')) else []
if key(prev)!=key(clips):write('clips.json',{'since':since,'clips':clips})
