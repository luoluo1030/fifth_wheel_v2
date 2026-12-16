"""Phase 6 前台改動（原地修改，需先套用 Phase 0–5）。用法：python3 tools/phase6/build_index_p6.py index.html
   另外會把 tools/phase6/sw.js 複製到網站根目錄"""
import sys,os,shutil
p=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
s=open(p,encoding='utf-8').read()
assert 'id="fw-p5"' in s,'請先套用 Phase 5'
assert 'id="fw-p6"' not in s,'已經套用過 Phase 6'
rd=lambda n:open(os.path.join(here,n),encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old);assert n==count,(n,old[:90]);s=s.replace(old,new)

rep('<style id="fw-p5">','''<style id="fw-p6">
/* 6.1 全站搜尋 */
.fwk{width:min(640px,94vw);max-height:min(560px,80vh);padding:14px;display:none;flex-direction:column}.fwk[open]{display:flex}
.fwk #fwkq{width:100%;min-height:48px;border:2px solid var(--line);border-radius:12px;padding:8px 14px;font:700 18px "Noto Sans TC",sans-serif;background:var(--bg);color:var(--ink)}
.fwk ul{list-style:none;margin:10px 0 0;padding:0;overflow:auto}
.fwk li{display:grid;grid-template-columns:28px 1fr;column-gap:8px;align-items:center;padding:8px 10px;border-radius:10px;cursor:pointer}
.fwk li b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fwk li small{grid-column:2;color:var(--soft);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fwk li[aria-selected=true],.fwk li:hover{background:var(--ban);color:var(--banI)}.fwk li[aria-selected=true] small{color:inherit}
.fwk .fwk0{display:block;color:var(--soft);cursor:default}
.fw-mtools{display:none}
@media(max-width:767px){header.nav>.wrap>button[data-fwk],header.nav>.wrap>button[data-fwtheme],header.nav>.wrap>button[data-fwlang]{display:none}.fw-mtools{display:flex;gap:8px;flex-wrap:wrap;padding:10px 0 4px}.fw-mtools .fw-snd{margin:0;min-width:auto;padding:0 12px;font-size:15px;font-weight:900}}
#fwctl .fw6gi{display:grid;gap:2px;border-top:1px dashed var(--line);padding:8px 0;font-size:14px;overflow-wrap:anywhere}
.fw6dead{position:absolute;z-index:2;margin:8px;background:#ffb0b0;color:#1b1410;border:2px solid #1b1410;border-radius:99px;padding:0 10px;font-weight:900;font-size:13px}
.fw-off{position:fixed;top:0;left:0;right:0;z-index:300;background:#1b1410;color:#ffd23f;text-align:center;font-weight:900;padding:6px}
</style>
<style id="fw-p5">''')
rep('<button class="fw-snd fw-lang" type="button" data-fwlang','<button class="fw-snd" type="button" data-fwk title="全站搜尋（Ctrl+K）" aria-label="全站搜尋">🔍</button>\n  <button class="fw-snd fw-lang" type="button" data-fwlang')
rep('<nav id="mainnav" aria-label="主選單">','<nav id="mainnav" aria-label="主選單"><div class="fw-mtools"><button class="fw-snd" type="button" data-fwtheme>🎡</button><button class="fw-snd fw-lang" type="button" data-fwlang>EN</button></div>')
# 資安紅線：黑膠私人購入價格（pr）與購買通路（shop）不能出現在公開頁面，建置時直接拿掉
import re as _re,json as _json
_m=_re.search(r'^const VN=(.*?);\s*$',s,_re.M)
if _m:
    _vn=_json.loads(_m.group(1))
    for _v in _vn:
        if isinstance(_v,dict):
            for _k in ('pr','shop'):_v.pop(_k,None)
    s=s[:_m.start(1)]+_json.dumps(_vn,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')+s[_m.end(1):]
rep("/* Spotify 正在聽 */",rd('fw6-glue.js')+"\n/* Spotify 正在聽 */")
open(p,'w',encoding='utf-8').write(s)
shutil.copyfile(os.path.join(here,'sw.js'),os.path.join(os.path.dirname(os.path.abspath(p)),'sw.js'))
print('ok',p)
