"""重要頁面的真網址：about/、schedule/、games/、kuso/、vinyl/、cards/、songs/、mediakit/ 各一份 index.html。
由 gen_site.py 呼叫（每次資料更新後在 CI 自動重產），不要手改產出的檔案。
- 每頁都有自己的標題、說明、分享圖和真的內容，搜尋引擎不跑程式也讀得到；完整互動版仍在首頁的 #頁面。
- 只從 index.html 的公開資料和 cards/cd.json 挑「列在這裡的欄位」，不要整筆輸出。
- 不放「產生時間」這類每天都會變的字，內容沒變檔案就不變。
- 要多一頁：在 pages() 加一筆，並把資料夾加進 .github/workflows/site-ci.yml 的 git add、build_index_e.py 的頁尾連結。"""
import json,os,re,html as H
from collections import Counter
from sitedata import ROOT,const
E=lambda x:H.escape(str(x if x is not None else ''))
arr=lambda x:[i for i in x if isinstance(i,dict)] if isinstance(x,list) else []
https=lambda u:bool(re.match(r'https://\S+$',str(u or '')))
HIDE={'色情內容','裸露'}   # 首頁也不顯示這兩個標籤；這裡連遊戲都不列
DIRS=['about','schedule','games','kuso','vinyl','cards','songs','mediakit']
WHO={'l':'珞珞','n':'諾琳','w':'伍輪全員'}
CSS=''':root{color-scheme:light dark;--bg:light-dark(#fffaf0,#15110c);--ink:light-dark(#1b1410,#f6eedd);--soft:light-dark(#5e5246,#bfb29d);--card:light-dark(#fff,#211a12);--line:light-dark(#1b1410,#f6eedd)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.75 "Noto Sans TC",system-ui,sans-serif;overflow-wrap:anywhere}
a{color:inherit}a:focus-visible,summary:focus-visible{outline:3px solid #9146ff;outline-offset:3px}img{max-width:100%}
.w{max-width:1040px;margin:0 auto;padding:0 20px}
header{background:#3b2112;color:#f8dc93;border-bottom:5px solid #d6a447}header .w{display:flex;flex-wrap:wrap;align-items:center;gap:0 18px;min-height:58px}
header a{padding:10px 0;font-weight:700;text-decoration:none}header a:hover{text-decoration:underline}header .lg{font-weight:900;margin-right:auto}header [aria-current]{text-decoration:underline;text-decoration-thickness:3px;text-underline-offset:5px}
h1{font-size:clamp(30px,6vw,48px);line-height:1.25;margin:36px 0 10px}h2{font-size:26px;line-height:1.35;margin:44px 0 12px}h3{font-size:19px;line-height:1.4;margin:0}
.lead{font-size:18px;max-width:42em;margin:0 0 20px}.s{color:var(--soft);font-size:15px;margin:0}
.go{display:inline-block;margin:0 6px 8px 0;background:#1b1410;color:#fff;border:2px solid var(--line);border-radius:99px;padding:10px 22px;font-weight:800;text-decoration:none}.go:hover{background:#6d28d9}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:16px;padding:0;margin:0;list-style:none}.g.sm{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.c{background:var(--card);border:2px solid var(--line);border-radius:16px;padding:16px;display:grid;gap:8px;align-content:start}.c img{width:100%;height:auto;border-radius:8px;display:block}.sm .c{padding:10px;font-size:15px}.sm .c h3{font-size:16px}
.c p{margin:0}.pre{white-space:pre-line}.c .av{width:88px;height:88px;border-radius:50%}
.k{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0;list-style:none}.k li{border:2px solid var(--line);border-radius:99px;padding:2px 12px;font-size:15px}
.n{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:12px;margin:0 0 8px}.n div{border:2px solid var(--line);border-radius:14px;padding:12px;background:var(--card)}.n dt{font-size:15px;color:var(--soft)}.n dd{margin:0;font-size:26px;font-weight:900;line-height:1.3}
.l{padding-left:1.3em;margin:0}.l li{margin:6px 0}details{border-top:2px solid var(--line);padding:10px 0}summary{font-weight:700;cursor:pointer}details ul{columns:3 220px;padding-left:1.2em;font-size:15px}
footer{border-top:3px solid var(--line);margin-top:56px;padding:28px 0 40px;color:var(--soft);font-size:15px}footer p{margin:0 0 6px}'''

def pages(s,cards):
    """回傳 [(資料夾, 選單名稱, 標題, 說明, 首頁的 #頁面, 分享圖, 內容 HTML, 結構化資料主體)]"""
    A=lambda n:arr(const(s,n))
    exists=lambda p:os.path.exists(os.path.join(ROOT,p))
    def pic(p,alt,w,h,eager=False):
        p=str(p or '')
        if not re.match(r'[\w/-]+\.\w+$',p):return ''
        t=re.sub(r'\.\w+$','_thumb_400w.webp',p);p=t if exists(t) else p
        return f'<img src="../{E(p)}" alt="{E(alt)}" width="{w}" height="{h}"{"" if eager else " loading=lazy"}>' if exists(p) else ''
    G=[g for g in A('G') if not HIDE&set(g.get('t') or [])];G2=[g for g in A('G2') if not HIDE&set(g.get('t') or [])]
    hr=lambda a:sum(g.get('h') or 0 for g in a)//60
    name={g.get('id'):g.get('n') for g in G2+G}
    out=[];num=lambda n:f'{n:,}'

    # 關於伍輪：成員卡片在首頁就是寫好的 HTML（後台改卡片，這裡跟著變）
    crew=s.partition('<section class="band page crew" id="crew">')[2]  # 裡面還包著專案區的 <section>，不能只取到第一個 </section>
    tx=lambda x:H.unescape(re.sub(r'<[^>]+>','',x or '')).strip()
    f=lambda r,b:(lambda m:m[1] if m else '')(re.search(r,b,re.S))
    P=[]
    for b in re.findall(r'<article class="pc.*?</article>',crew,re.S):
        links=[(u,tx(t)) for u,t in re.findall(r'<a class="s-\w+" href="(https://[^"]+)"[^>]*>(.*?)</a>',b,re.S)]
        P.append({'n':tx(f(r'<h3>(.*?)</h3>',b)),'en':tx(f(r'class="enm">(.*?)</span>',b)),'r':tx(f(r'class="pcr">(.*?)</span>',b)),'i':tx(f(r'<p class="intro">(.*?)</p>',b)),
                  'k':[tx(x) for x in re.findall(r'<span>(.*?)</span>',f(r'<dd class="names">(.*?)</dd>',b))],'a':f(r'<img class="pfp pcav" src="(data:image/[\w+;,/=]+)"',b),'l':links,'main':'pc sm' not in b[:40]})
    # 後台「🪪 館員證」有公開的，用那份的內容（和首頁 fw-crew.js 同一套規則）
    CR={d.get('k'):d for d in A('CR')};LK=[('tw','Twitch'),('yt','YouTube'),('x','X'),('ig','Instagram'),('dc','Dcard')]
    for p,k in zip([p for p in P if p['main']],('l','n')):
        d=CR.get(k)
        if not d:continue
        for a,b in (('n','n'),('en','en'),('r','r'),('i','intro'),('k','aka')):p[a]=d.get(b) or p[a]
        p['l']=[(d[x],t) for x,t in LK if d.get(x)] or p['l']
    def person(p):
        return f'''<li class="c">{f'<img class="av" src="{p["a"]}" alt="{E(p["n"])}的頭像" width="88" height="88">' if p['a'] else ''}<h3>{E(p['n'])}{f' <span class="s">{E(p["en"])}</span>' if p['en'] else ''}</h3><p class="s">{E(p['r'])}</p><p class="pre">{E(p['i'])}</p>{f'<p class="s">也可以叫：{E("、".join(p["k"]))}</p>' if p['k'] else ''}<p>{'　'.join(f'<a href="{E(u)}">{E(t)}</a>' for u,t in p['l'])}</p></li>'''
    if not P:print('::warning::首頁找不到成員卡片，about/ 這次沒有更新')
    lead=[p for p in P if p['main']];pal=[p for p in P if not p['main']]
    if lead:
        out.append(('about','關於','關於伍輪：珞珞與諾琳','伍輪 Fifth Wheel 是珞珞（猩猩）和諾琳（大狼）的 Twitch 實況團體。看看兩位主播的介紹、暱稱、頻道連結，還有常一起開台的實況夥伴。','crew','og.png',
            f'<p class="lead">伍輪 Fifth Wheel 是一群想輕鬆玩遊戲的實況主。理念只有兩條：好玩最重要，拒絕任何情緒勒索。</p>{{go}}<h2>主播</h2><ul class="g">{"".join(map(person,lead))}</ul>'+(f'<h2>實況夥伴</h2><p class="s" style="margin-bottom:12px">常一起開台、一起被遊戲折磨的好朋友。</p><ul class="g">{"".join(map(person,pal))}</ul>' if pal else ''),
            {'@type':'AboutPage','about':[{'@type':'Person','name':p['n'],'description':p['r'],'sameAs':[u for u,_ in p['l']]} for p in lead]}))

    # 週表：固定時段寫星期，已排定的寫日期（過去的日期由頁面上的小程式收起來，不會放到過期）
    DN='日一二三四五六'
    import datetime as D
    today=(D.datetime.now(D.timezone.utc)+D.timedelta(hours=8)).date().isoformat()
    ss=const(s,'SCHST') or {};st='' if ss.get('until') and today>str(ss['until']) else ss.get('st')
    slot=lambda r:f'{E("時間未定" if r.get("st")=="tbd" else r.get("t") or "")}　{E(WHO.get(r.get("who"),r.get("who")))}　{E(r.get("g") or "開台")}'+(f'（{E(r["s"])}）' if r.get('s') else '')+('　<b>取消</b>' if r.get('st')=='cancel' else '')
    fix=[r for r in A('SCH') if r.get('who') and r.get('d') in range(7)];fix.sort(key=lambda r:((r['d']+6)%7,str(r.get('t') or '')))
    up=sorted((r for r in A('SCH30') if r.get('who') and re.fullmatch(r'\d{4}-\d\d-\d\d',str(r.get('date'))) and r['date']>=today),key=lambda r:(r['date'],str(r.get('t') or '')))
    b='<p class="lead">珞珞和諾琳在 Twitch 開台的時間，全部是台北時間。臨時異動以互動版週表和 Discord 為準。</p>{go}'
    if st=='off':b+='<p>伍輪這週休假中，休息一下，很快就回來。</p>'
    if up:b+='<h2>已經排好的開台</h2><ul class="l" id="up">'+''.join(f'<li data-d="{r["date"]}"><time datetime="{r["date"]}">{int(r["date"][5:7])}/{int(r["date"][8:])}（{DN[(D.date.fromisoformat(r["date"]).weekday()+1)%7]}）</time>　{slot(r)}</li>' for r in up)+'</ul>'
    if fix and not st:b+='<h2>每週固定時段</h2><ul class="l">'+''.join(f'<li>週{DN[r["d"]]}　{slot(r)}</li>' for r in fix)+'</ul>'
    if not up and (st or not fix):b+='<h2>這週的時間</h2><p>週表還沒公布，排好就會出現在這裡。先追隨頻道，開台時 Twitch 會通知你。</p>'
    pj=[p for p in A('PJ') if p.get('name')]
    if pj:b+='<h2>固定企劃</h2><ul class="l">'+''.join(f'<li><b>{E(p["name"])}</b>　{E(p.get("role") or "")}'+(f'　{E("、".join(p["p"]))}' if isinstance(p.get('p'),list) and p['p'] else '')+'</li>' for p in pj)+'</ul>'
    b+='<h2>不錯過開台</h2><ul class="l"><li><a href="https://www.twitch.tv/luoluo1030">追隨珞珞的 Twitch</a></li><li><a href="https://www.twitch.tv/noreen_cani">追隨諾琳的 Twitch</a></li><li><a href="../schedule.ics">下載行事曆檔（ics）</a></li></ul>'
    b+="<script>{const t=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());document.querySelectorAll('#up li').forEach(l=>{if(l.dataset.d<t)l.remove()})}</script>"
    out.append(('schedule','週表','伍輪開台週表','珞珞和諾琳的 Twitch 開台時間（台北時間）：這週播什麼、每週固定企劃，以及行事曆訂閱。','schedule','og.png',b,{'@type':'WebPage'}))

    # 遊戲
    def top(a,who):
        L=sorted((g for g in a if (g.get('h') or 0)>=60),key=lambda g:-g['h'])[:30]
        return f'<h2>{who}玩最久的遊戲</h2><ul class="g sm">'+''.join(f'<li class="c">{pic("covers/%s.jpg"%g.get("id"),"",460,215)}<h3>{E(g["n"])}</h3><p class="s">{num(g["h"]//60)} 小時</p></li>' for g in L)+'</ul>' if L else ''
    tag=Counter(t for g in G+G2 for t in set(g.get('t') or [])).most_common(16)
    uniq=len({g.get('id') for g in G+G2})
    skip=len({g.get('id') for g in A('G')+A('G2')})-uniq   # 網站清單裡有、但這一頁不列的（HIDE 標籤）
    note=f'<p class="s">這一頁不列出 {num(skip)} 款有成人內容標籤的遊戲，所以比互動版少。數量是網站查得到的款數，不是 Steam 帳號的總數。</p>' if skip else ''
    out.append(('games','遊戲','伍輪遊戲收藏館',f'珞珞和諾琳的 Steam 遊戲收藏，共 {num(uniq)} 款。看看兩位主播各自玩最久的遊戲、遊玩時數和最常出現的類型。','games',next((f'covers/{g["id"]}.jpg' for g in sorted(G,key=lambda g:-(g.get('h') or 0)) if exists(f'covers/{g.get("id")}.jpg')),'og.png'),
        f'<p class="lead">兩位主播的 Steam 收藏加起來有 {num(uniq)} 款。互動版可以搜尋、依類型篩選，也能看兩個人的評論和通關紀錄。</p>{note}{{go}}<dl class="n" style="margin-top:24px"><div><dt>珞珞的收藏</dt><dd>{num(len(G))} 款</dd></div><div><dt>珞珞的遊玩時數</dt><dd>{num(hr(G))}</dd></div><div><dt>諾琳的收藏</dt><dd>{num(len(G2))} 款</dd></div><div><dt>諾琳的遊玩時數</dt><dd>{num(hr(G2))}</dd></div></dl><h2>最常出現的類型</h2><ul class="k">'+''.join(f'<li>{E(t)} {n}</li>' for t,n in tag)+'</ul>'+top(G,'珞珞')+top(G2,'諾琳'),{'@type':'CollectionPage'}))

    # 糞作鑑定所
    RV=[r for r in A('RV') if r.get('id') or r.get('n')]
    RV.sort(key=lambda r:str(r.get('d') or ''),reverse=True)
    gn=lambda r:name.get(r.get('id')) or r.get('n') or f"Steam {r.get('id')}"
    K=[('kuso','糞作指數'),('pol','精神污染'),('fun','趣味性'),('show','節目效果'),('buy','推薦購買')]
    def rv(r):
        sc=r.get('sc') if isinstance(r.get('sc'),dict) else {}
        if not sc:sc={k:r[o]*2 for k,o in (('kuso','f'),('buy','r')) if isinstance(r.get(o),(int,float))}   # 舊評論只有 0～5 分，跟首頁一樣換算成 0～10
        bits=[f'{l} {sc[k]}／10' for k,l in K if sc.get(k) is not None]
        return f'<li class="c">{pic("covers/%s.jpg"%r.get("id"),"",460,215)}<h3>{E(gn(r))}</h3><p class="s">{E(r.get("who") or "伍輪")}鑑定'+(f'・{E(str(r["d"]).replace("-","/"))}' if r.get('d') else '')+f'</p>'+(f'<p>{E(r["s"])}</p>' if r.get('s') else '')+(f'<p class="pre">{E(r["t"])}</p>' if r.get('t') else '')+f'<p class="s">{E("、".join(bits))}</p></li>'
    out.append(('kuso','糞作','糞作鑑定所','伍輪怎麼評一款糞作：糞作指數、精神污染、趣味性、節目效果、推薦購買，加上珞珞和諾琳實際玩過的評論。','kuso',next((f'covers/{r["id"]}.jpg' for r in RV if exists(f'covers/{r.get("id")}.jpg')),'og.png'),
        '<p class="lead">伍輪五項鑑定，每項 0 到 10 分。糞作指數和精神污染越高越「糞」，趣味性、節目效果、推薦購買越高越推。糞不代表不好玩，有些糞作就是最好笑的那種。</p>{go}'
        +(f'<h2>最近的評論</h2><ul class="g">{"".join(map(rv,RV[:60]))}</ul>' if RV else '<p>還沒有鑑定紀錄，第一款正在路上。</p>')
        +'<h2>推坑一款給我們</h2><p>玩過什麼糞到發光的遊戲？<a href="../#kuso">填表單推薦給伍輪鑑定</a>，開台時可能會唸出來。</p>',{'@type':'CollectionPage'}))

    # 黑膠
    V=[v for v in A('VN') if v.get('t')]
    vi=lambda v:f'<li class="c" id="{E(v.get("id"))}">{pic(v.get("f"),v["t"]+" 專輯封面",400,400)}<h3><a href="../?v={E(v.get("id"))}#vinyl">{E(v["t"])}</a></h3><p class="s">{E("・".join(str(v[k]) for k in ("a","y","lb") if v.get(k)))}</p>'+(f'<p class="s">{E(v["gn"])}</p>' if v.get('gn') else '')+(f'<p class="pre">{E(v["story"])}</p>' if v.get('story') else '')+(f'<p class="s">{E(v["intro"])}</p>' if v.get('intro') else '')+'</li>'
    if V:out.append(('vinyl','黑膠','伍輪黑膠收藏間',f'伍輪收藏的 {len(V)} 張黑膠唱片：專輯介紹、曲風、版本，還有每一張被帶回家的故事。','vinyl',next((v['f'] for v in V if v.get('f') and exists(v['f'])),'og.png'),
        f'<p class="lead">架上目前有 {len(V)} 張唱片。互動版可以翻唱片、看曲目和試聽。</p>{{go}}<h2>架上的唱片</h2><ul class="g">{"".join(map(vi,V))}</ul>',{'@type':'CollectionPage'}))

    # 卡牌：照系列收合，名字都在頁面裡
    C=[c for c in arr(cards) if c.get('n')];S={}
    for c in C:S.setdefault(str(c.get('set') or '其他'),[]).append(c)
    slab=[c for c in C if c.get('kind')=='slab' and c.get('f')][:12]
    ci=lambda c:f'<li class="c">{pic(c["f"],c["n"],300,420)}<h3><a href="../?card={E(c["id"])}#cards">{E(c["n"])}</a></h3><p class="s">{E(c.get("set"))}</p><p class="s">{E(" ".join(str(c[k]) for k in ("gco","gr") if c.get(k)))}</p></li>'
    if C:out.append(('cards','卡牌','伍輪卡牌收藏櫃',f'伍輪的卡牌收藏，共 {num(len(C))} 筆收藏、{num(len(S))} 個系列，以寶可夢卡為主，包含鑑定卡、特典卡和卡包。','cards','og.png',
        f'<p class="lead">收藏櫃裡有 {num(len(C))} 筆收藏、{num(len(S))} 個系列（卡片、鑑定卡、卡包和卡框展示組都算）。互動版可以搜尋卡名、翻面看背面，也能分享單張卡。</p>{{go}}'+(f'<h2>鑑定卡</h2><ul class="g sm">{"".join(map(ci,slab))}</ul>' if slab else '')
        +'<h2>全部系列</h2>'+''.join(f'<details><summary>{E(k)}（{len(L)}）</summary><ul>'+''.join(f'<li>{E(c["n"])}{" "+E(c["no"]) if c.get("no") else ""}</li>' for c in L)+'</ul></details>' for k,L in sorted(S.items(),key=lambda x:(-len(x[1]),x[0]))),{'@type':'CollectionPage'}))

    # 歌回
    SG=[x for x in A('SG') if x.get('t')]
    def sg(x):
        p=[q for q in arr(x.get('p')) if q.get('d')];last=max(p,key=lambda q:str(q['d']),default={});u=last.get('c') or last.get('v')
        return f'<li><b>{E(x["t"])}</b>　{E(x.get("a") or "")}'+(f'　{E(x["who"])}唱' if x.get('who') else '')+(f'　{E(str(last["d"]).replace("-","/"))}' if last else '')+(f'　<a href="{E(u)}">聽這一段</a>' if https(u) else '')+'</li>'
    out.append(('songs','歌回','伍輪歌回典藏廳','諾琳和珞珞在直播唱過的歌：歌名、原唱、演唱日期和精華連結，也可以點一首想聽的歌。','songs','og.png',
        '<p class="lead">歌回唱過的歌都收在這裡，有精華的可以直接點去聽。</p>{go}'+(f'<h2>唱過的歌</h2><ul class="l">{"".join(map(sg,SG))}</ul>' if SG else '')+'<h2>想聽哪一首</h2><p><a href="../#songform">到點歌單留下歌名</a>，下次歌回可能就會唱。</p>',{'@type':'CollectionPage'}))

    # Media Kit
    mk=const(s,'MK') or {};mk2=const(s,'MK2') or {};L=[('twitch','Twitch'),('yt','YouTube'),('x','X'),('ig','Instagram'),('dcard','Dcard')]
    val=lambda d,k:d.get(k) if isinstance(d.get(k),(int,float)) else 0
    tot=sum(val(d,k) for d in (mk,mk2) for k,_ in L);ds=sorted(str(d[k]) for d in (mk,mk2) for k in ('from','date') if d.get(k));date='–'.join(dict.fromkeys(x.replace('-','/') for x in (ds[:1]+ds[-1:])))
    tb=lambda t,d:f'<h2>{t}</h2><dl class="n">'+''.join(f'<div><dt>{l}</dt><dd>{num(val(d,k))}</dd></div>' for k,l in L if val(d,k))+'</dl>'
    mail=f(r'href="mailto:([\w.+-]+@[\w.-]+)"',f(r'(<section class="band page" id="biz">.*?</section>)',s))
    cs=[c for c in A('CS') if c.get('title')]
    out.append(('mediakit','合作','伍輪 Media Kit 與合作方式',f'伍輪兩位實況主的各平台追蹤數（合計 {num(tot)}）、可以合作的形式、合作流程和聯絡信箱。','mediakit','og.png',
        f'<p class="lead">遊戲業配、產品業配、聯動都歡迎。猩猩什麼都能玩，只要不是太正常的遊戲。</p>{{go}} <a class="go" href="../en/" hreflang="en" lang="en">English Media Kit</a>'
        +tb('珞珞的追蹤數',mk)+tb('諾琳的追蹤數',mk2)+f'<p class="s">各平台公開追蹤數，資料期間 {E(date)}（各平台更新日不同）。合計是各平台相加，未去除重複追蹤的人。</p>'
        +'<h2>合作形式</h2><ul class="l"><li><b>遊戲業配</b>　實況試玩、短影音</li><li><b>產品業配</b>　開箱、直播中露出</li><li><b>聯動</b>　多人合作、對戰</li></ul>'
        +(f'<h2>過往合作</h2><ul class="l">{"".join("<li>"+E("・".join(str(c[k]) for k in ("title","brand","type","date") if c.get(k)))+"</li>" for c in cs)}</ul>' if cs else '')
        +'<h2>合作流程</h2><ol class="l"><li>私訊或來信，說明品牌、遊戲、時程與預算範圍</li><li>三個工作天內回覆</li><li>確認開台日期、時長和露出方式</li><li>直播結束後提供觀看數據</li></ol>'
        +(f'<h2>聯絡信箱</h2><p><a href="mailto:{E(mail)}">{E(mail)}</a></p>' if mail else '')+'<p><a href="../presskit.zip">下載媒體素材包（Logo、頭像、色碼）</a></p>',{'@type':'WebPage'}))
    return out

def build(s,SITE):
    """寫出每一頁，回傳寫了哪些資料夾（給 sitemap 用）"""
    try:cards=json.load(open(os.path.join(ROOT,'cards','cd.json'),encoding='utf-8'))
    except FileNotFoundError:cards=[]
    L=pages(s,cards)
    for d,nav,title,desc,h,img,body,main in L:
        u=SITE+d+'/'
        ld={'@context':'https://schema.org','@graph':[{**main,'@id':u,'url':u,'name':title,'description':desc,'inLanguage':'zh-Hant','isPartOf':{'@id':SITE+'#website'},'publisher':{'@id':SITE+'#org'}},
            {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'FIFTH WHEEL 伍輪','item':SITE},{'@type':'ListItem','position':2,'name':title,'item':u}]}]}
        menu=''.join(f'<a href="../{x[0]}/"{" aria-current=page" if x[0]==d else ""}>{x[1]}</a>' for x in L)
        t=f'''<!DOCTYPE html>
<html lang="zh-Hant-TW">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}｜FIFTH WHEEL 伍輪</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{E(u)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="FIFTH WHEEL 伍輪">
<meta property="og:locale" content="zh_TW">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{E(u)}">
<meta property="og:image" content="{E(SITE+img)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#3b2112">
<link rel="icon" type="image/png" href="../icon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="../apple-touch-icon.png">
<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False,separators=(',',':')).replace('</','<'+chr(92)+'/')}</script>
<style>
{CSS}
</style>
</head>
<body>
<header><nav class="w" aria-label="伍輪各頁"><a class="lg" href="../">FIFTH WHEEL 伍輪</a>{menu}</nav></header>
<main class="w">
<h1>{E(title)}</h1>
{body.replace('{go}',f'<a class="go" href="../#{h}">打開互動版</a>')}
</main>
<footer><div class="w"><p>© 珞珞・伍輪 Fifth Wheel</p><p><a href="../">回首頁</a>　<a href="../museum/">博物館小遊戲</a>　<a href="../privacy/">隱私說明與素材聲明</a></p></div></footer>
</body>
</html>
'''
        os.makedirs(os.path.join(ROOT,d),exist_ok=True)
        with open(os.path.join(ROOT,d,'index.html'),'w',encoding='utf-8') as fp:fp.write(t)
    return [x[0]+'/' for x in L]
