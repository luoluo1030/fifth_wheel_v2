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
.fw-dlg.fwk{--ink:#3a221d;--soft:#6b4634;color-scheme:light;width:min(660px,94vw);max-width:none;max-height:min(600px,82vh);padding:20px;flex-direction:column;border:8px solid #5d331d;border-radius:0;outline:3px solid #d6a447;box-shadow:0 18px 40px #0009;background:#fff3dc;color:var(--ink)}.fwk[open]{display:flex}.fw-dlg.fwk::backdrop{background:rgb(30 14 10/.7)}
.fwk #fwkq{box-sizing:border-box;width:100%;min-height:52px;border:3px solid #7a4425;border-radius:0;padding:8px 14px;font:700 18px "Noto Sans TC",sans-serif;background:#fffaf0;color:var(--ink);box-shadow:inset 0 3px 5px rgb(74 43 38/.25)}
.fwk #fwkq:focus-visible{outline:3px solid #d6a447;outline-offset:0}
.fwk #fwkq::placeholder{color:#7d5f50;opacity:1}
.fwk ul{list-style:none;margin:14px 0 0;padding:0;overflow:auto;scrollbar-color:#b8924a #0000}
.fwk li{display:grid;grid-template-columns:auto 1fr;column-gap:12px;align-items:center;min-height:50px;box-sizing:border-box;padding:6px 10px;border-bottom:1px solid #dcc194;cursor:pointer}
.fwk .fwkt{grid-row:span 2;align-self:center;min-width:56px;box-sizing:border-box;padding:2px 8px;border:1px solid #7b5520;background:linear-gradient(#ecd08c,#cda250);color:#3a221d;font-size:13px;font-weight:700;text-align:center}
.fwk li b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fwk li small{grid-column:2;color:var(--soft);font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fwk li b:last-child{grid-row:span 2}
.fwk li[aria-selected=true],.fwk li:hover{background:#5d331d;color:#fff3dc}.fwk li:is([aria-selected=true],:hover) small{color:inherit}
.fwk .fwk0{display:block;padding:14px 10px;color:var(--soft);cursor:default}.fwk .fwk0:hover{background:none;color:var(--soft)}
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
