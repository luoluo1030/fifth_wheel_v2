"""把 Phase 0 區塊嵌進前台 index.html（原地修改）。用法：python3 tools/phase0/build_index.py index.html"""
import sys,os
p=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
s=open(p,encoding='utf-8').read()
core=open(os.path.join(here,'fw-core.js'),encoding='utf-8').read()
assert 'id="fw-core"' not in s,'已經套用過 Phase 0'
old="--pur:#9146ff;--purI:light-dark(#6a1fe0,#c4a3ff)}"
assert s.count(old)==1
s=s.replace(old,old[:-1]+""";--accent-luoluo:#b7b8ff;--accent-noreen:#ffb0b0;--accent-duo:#9fe3b0}
.fw-mock{position:fixed;left:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:99;max-width:calc(100vw - 20px);padding:6px 12px;border:2px solid var(--line);border-radius:10px;background:var(--accent-duo);color:#1b1410;font:700 13px "Noto Sans TC",sans-serif;box-shadow:3px 3px 0 var(--line);pointer-events:none}""")
shim=r'''
/* 前台 mock：攔截外部 API（Twitch 開台偵測、Spotify），改回傳假資料，不連外 */
if(FW.mock){const real=window.fetch.bind(window);const SPW_RE=/fw-spotify\.[^/]+\/api/;
  window.fetch=async(u,o)=>{const url=String(u?.url??u);
    const m=/decapi\.me\/twitch\/uptime\/(\w+)/.exec(url);
    if(m)return new Response(FW.MOCK.live.channels.luoluo.twitch_login===m[1]?'1 hour, 23 minutes':'offline',{status:200});
    if(SPW_RE.test(url))return new Response(JSON.stringify(FW.MOCK.spotify),{status:200,headers:{'content-type':'application/json'}});
    return real(u,o)};
  FW.badge('🧪 Mock 模式：目前是假資料（模擬開台中）')}
'''
anchor='<script>\n{\nconst esc='
assert s.count(anchor)==1
s=s.replace(anchor,'<script id="fw-core">\n'+core+shim+'</script>\n'+anchor)
old='const THEME={};\n'
assert s.count(old)==1
s=s.replace(old,old+'''/* Phase 0：?mock=true 時注入假資料；FW.data 提供套用 Fallback 後的新結構（SCHEMA_REFERENCE），舊畫面照舊讀原陣列 */
if(window.FW){if(FW.injectMock({RV,GP,SG,VN,WL,RQ})){for(const k in RVM)delete RVM[k];RV.forEach(r=>{if(r&&r.id)(RVM[r.id]=RVM[r.id]||[]).push(r)})}
  let fwData=null;Object.defineProperty(FW,'data',{configurable:true,get:()=>fwData??=FW.from({G,G2,RV,GP,SG,VN,WL,RQ,hasCover:id=>CV.has(id)})})}
''')
open(p,'w',encoding='utf-8').write(s);print('ok',p)
