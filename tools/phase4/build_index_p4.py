"""Phase 4 前台改動（原地修改，需先套用 Phase 0–3）。用法：python3 tools/phase4/build_index_p4.py index.html"""
import sys,os
p=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
s=open(p,encoding='utf-8').read()
assert 'id="fw-p3"' in s,'請先套用 Phase 3'
assert 'id="fw-p4"' not in s,'已經套用過 Phase 4'
rd=lambda n:open(os.path.join(here,n),encoding='utf-8').read()

def rep(old,new,count=1):
    global s
    n=s.count(old);assert n==count,(n,old[:90]);s=s.replace(old,new)

# 共用元件：接在 fw-live 後面
rep('</script>\n<script>\n{\nconst esc=','</script>\n<script id="fw-p4js">\n'+rd('fw-crypt.js')+rd('fw-fun.js')+'</script>\n<script>\n{\nconst esc=')

# ---------- 樣式 ----------
rep('<style id="fw-p3">','''<style id="fw-p4">
.fw-ptc{position:fixed;inset:0;pointer-events:none;z-index:-1;overflow:hidden}
.fw-ptc i{position:absolute;left:var(--x);bottom:-20px;width:var(--s);height:var(--s);border-radius:50%;background:#ffd23f;opacity:.45;animation:fwup var(--d) linear var(--o) infinite}
@keyframes fwup{to{transform:translate(30px,-110vh)}}
@media(prefers-reduced-motion:reduce){.fw-ptc{display:none}}
.fw-cft{position:fixed;inset:0;pointer-events:none;z-index:200}
.fw-dlg{max-width:min(520px,92vw);border:2px solid var(--line);border-radius:18px;background:var(--card);color:var(--ink);box-shadow:6px 6px 0 var(--line);padding:22px}
.fw-dlg::backdrop{background:rgb(0 0 0/.55)}
/* 4.2 測驗、護照、九宮格、登機證 */
.fw4{margin-top:20px}
.fw-act{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0}
.fw-qn{font-weight:700;color:var(--soft);margin:0 0 6px}.fw-qq{font-size:20px;font-weight:900;margin:0 0 12px}
.fw-qo{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}.fw-qo .btn{justify-content:flex-start;text-align:left;white-space:normal;min-height:48px}
.fw-qr{min-height:1px}.fw-qr p{margin:12px 0 10px;font-weight:700}.fw-qr .btn{min-height:44px}.fw-qa{display:flex;gap:8px;align-items:center;margin-top:12px;min-height:44px;font-size:15px}.fw-qa input{width:20px;height:20px}
.fw-qh{margin:20px 0 8px;font-size:18px}.fw-ql{margin:0;padding:0;list-style:none;display:grid;gap:10px}.fw-ql li{display:grid;gap:4px;justify-items:start;padding:12px;border:2px solid var(--line);text-align:left}.fw-ql .btn{min-height:44px}.fw-qhis{margin-top:18px;text-align:left}.fw-qhis summary{min-height:44px;font-weight:800;cursor:pointer;display:list-item;line-height:44px}.fw-qhis ol{list-style:none;margin:0 0 10px;padding:0}.fw-qhis li{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;min-height:48px;border-top:1px dashed var(--line)}.fw-qhis li b{flex:1}.fw-qhis .btn{min-height:44px}#fw-qret{position:fixed;z-index:62;right:16px;bottom:calc(84px + env(safe-area-inset-bottom));min-height:48px}
.fw-qo .fw-ok{background:#9fe3b0;color:#1b1410}.fw-qo .fw-ng{background:#ffb0b0;color:#1b1410}
.fw-qs{text-align:center;margin:0}.fw-qs b{font-size:72px;line-height:1}
.fw-pp{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-bottom:12px}
.fw-pp div{border:2px solid var(--line);border-radius:12px;padding:8px 10px;background:var(--bg)}.fw-pp small{display:block;color:var(--soft);font-weight:700}.fw-pp b{font-size:18px;overflow-wrap:anywhere}
.fw-bdg{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}
.fw-bdg span{border:2px dashed var(--line);border-radius:12px;padding:8px;text-align:center;font-weight:700;opacity:.55}.fw-bdg span.on{border-style:solid;opacity:1;background:var(--ban);color:var(--banI)}
.fw-bdg i{display:block;font-style:normal;font-size:26px}.fw-bdg small{display:block;font-weight:400;font-size:12px}
.fw-gl{display:flex;flex-wrap:wrap;gap:6px}.fw-gl span{display:inline-flex;align-items:center;gap:6px;border:2px solid var(--line);border-radius:99px;padding:3px 4px 3px 12px;font-weight:700;background:var(--bg)}
.fw-gl button{min-width:32px;min-height:32px;border:0;border-radius:99px;background:transparent;color:var(--ink);cursor:pointer}
.fw-gpb{min-width:36px;min-height:36px;border:2px solid var(--line);border-radius:8px;background:var(--card);color:var(--ink);cursor:pointer;font-size:15px;vertical-align:middle}
.fw-gpb span{margin-left:6px;font-size:14px;font-weight:700}.fw-gpb .b,.fw-gpb[aria-pressed=true] .a{display:none}.fw-gpb[aria-pressed=true] .b{display:inline}
.fw-gpb[aria-pressed=true]{background:var(--ban);box-shadow:inset 0 0 0 2px var(--banI)}
.fw-gpv{display:flex;align-items:center;gap:8px;font-weight:700;margin:0 0 8px}
.fw-gpt{position:fixed;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:66;border:2px solid var(--line);border-radius:99px;background:var(--ban);color:var(--banI);font-weight:900;padding:8px 14px;text-decoration:none;box-shadow:3px 3px 0 var(--line)}
body:has(.fw-bgm) .fw-gpt{bottom:calc(90px + env(safe-area-inset-bottom))}
@media(max-width:767px){.fw-gpt{bottom:calc(76px + env(safe-area-inset-bottom))}body:has(.fw-bgm) .fw-gpt{bottom:calc(150px + env(safe-area-inset-bottom))}}
.fw-tkf{display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end}.fw-tkf label{flex:1 1 180px;font-weight:700}.fw-tkf input,.fw-lt input{display:block;width:100%;margin-top:4px;min-height:44px;border:2px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--bg);color:var(--ink);font:inherit}.fw-lt input{display:inline-block;margin:0}
/* 4.3 二創藝廊、周邊、許願篩選、梗出處 */
.fw-mas{columns:3 200px;column-gap:12px}
.fw-mas figure{break-inside:avoid;margin:0 0 12px;border:2px solid var(--line);border-radius:12px;overflow:hidden;background:var(--bg)}
.fw-mas img{display:block;width:100%;height:auto}.fw-mas figcaption{display:flex;flex-direction:column;gap:4px;padding:8px 10px}.fw-mas .chip{align-self:flex-start}
.fw-lt{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border:2px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px}
.fw-lt>b{flex:1 1 160px}.fw-lt>span{flex:1 1 100%;color:var(--soft);order:3}.fw-lt form{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.fw-lt input{min-height:40px;max-width:200px}
.fw-wf{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.fw-mc{display:inline-block;margin-top:4px;font-size:13px;font-weight:700}
.fw-kf{margin-top:24px}
.wi>div{min-width:0}.wi>div span{overflow-wrap:anywhere}
</style>
<style id="fw-p3">''')

# ---------- 4.1 主題切換按鈕 ----------
rep('<button class="fw-snd" type="button" data-sfx','<button class="fw-snd" type="button" data-fwtheme title="切換主題" aria-label="切換主題">🎡</button>\n  <button class="fw-snd" type="button" data-sfx')

# ---------- 粉絲專區新區塊 ----------
rep('<div class="fg" id="fg"></div>','''<div class="fg" id="fg"></div>
  <div class="fg fw4" id="fw4">
    <div class="fbox" id="fw4quiz"><h3>🧠 伍輪默契大考驗</h3><div id="fw4qz"></div></div>
    <div class="fbox" id="fw4pass"><h3>🎫 粉絲護照</h3><div id="fw4ps"></div></div>
    <div class="fbox" id="fw4grid"><h3>🧩 我的伍輪推坑九宮格</h3><div id="fw4gd"></div></div>
    <div class="fbox" id="fw4tk" hidden><h3>🎟 企劃登機證</h3><div id="fw4tkb"></div></div>
    <div class="fbox" id="fw4art" hidden><h3>🎨 二創藝廊</h3><div class="fw-mas" id="fw4artg"></div></div>
    <div class="fbox" id="fw4loot" hidden><h3>🎁 數位周邊領取站</h3><div id="fw4lootg"></div></div>
  </div>''')

# ---------- 4.3 糞作推坑表單（借用許願表單的 Google 表單） ----------
rep('<div class="kl" id="kl"></div>','''<div class="kl" id="kl"></div>
  <form class="fbox ff fw-kf" data-form="kuso" id="kusoform" novalidate>
    <h3 style="margin:0">💩 推坑一款糞作給我們鑑定</h3>
    <label>遊戲名稱 <em>必填</em><input name="n" maxlength="80" required autocomplete="off" placeholder="例如：某某洗衣店模擬器"></label>
    <label>Steam 或商店連結 <span>選填</span><input name="u" type="url" maxlength="300" autocomplete="off" placeholder="https://store.steampowered.com/app/…"></label>
    <label>預計坐牢時數 <span>選填</span><select name="hrs"><option value="">不確定</option><option>1 小時內</option><option>1–3 小時</option><option>3–10 小時</option><option>10 小時以上</option><option>一輩子出不來</option></select></label>
    <label>糞在哪裡 <em>必填</em><textarea name="why0" maxlength="400" rows="3" required placeholder="例如：存檔會隨機消失，主角走路會卡進牆裡"></textarea></label>
    <label>你的暱稱 <span>選填，鑑定時可能會唸出來</span><input name="nick" maxlength="40" autocomplete="nickname"></label>
    <input type="hidden" name="to" value="伍輪全員"><input type="hidden" name="why">
    <label class="hpot" aria-hidden="true">網站<input name="website" tabindex="-1" autocomplete="off"></label>
    <div class="fact"><button class="btn p" type="submit">送出推坑</button><span class="fmsg" role="status"></span></div>
  </form>''')

# 表單：糞作推坑共用許願表單；送出前把時數和理由組進 why；成功後護照記一次推坑
rep('{/* 推薦／點歌表單','''if(FORMS&&typeof FORMS==='object'&&FORMS.wish&&!FORMS.kuso)FORMS.kuso=FORMS.wish;
document.addEventListener('submit',e=>{const f=e.target;if(!f.matches?.('form[data-form=kuso]'))return;const h=f.elements.hrs.value,w=f.elements.why0.value.trim();f.elements.why.value=('💩糞作推坑｜預計坐牢 '+(h||'不確定')+'｜'+w).slice(0,500)},true);
'''+rd('fw4-mock.js')+'''{/* 推薦／點歌表單''')
rep("msg.textContent=k==='wish'?","msg.textContent=k==='kuso'?'收到了！糞作鑑定所會認真受苦的 💩':k==='wish'?")
rep("f.reset();btn.disabled=false;","f.reset();btn.disabled=false;if(k!=='song')window.FW?.pass?.wish();")

# 梗詞典：附出處精華連結
rep("<h3>台內梗詞典</h3><div class=\"mg\">${memes.map(x=>`<div><b>${esc(x.w)}</b>${x.d?`<span>${esc(x.d)}</span>`:''}</div>`).join('')}",
    "<h3>台內梗詞典</h3><div class=\"mg\">${memes.map(x=>`<div><b>${esc(x.w)}</b>${x.d?`<span>${esc(x.d)}</span>`:''}${https(x.c)?`<a class=\"fw-mc\" href=\"${esc(x.c)}\" target=\"_blank\" rel=\"noopener\">▶ 看梗的出處</a>`:''}</div>`).join('')}")

# 遊戲卡、黑膠頁：🧩 加入九宮格
rep('const rvChip=g=>{','const rvChip=g=>(window.FW?.gpick?.btn({k:\'g\',id:g.id,n:g.n,img:CV.has(g.id)?\'covers/\'+g.id+\'.jpg\':\'\'})??\'\')+rvChip0(g);const rvChip0=g=>{')
rep('window.FWrel?.afterVinyl(v,det);','window.FWrel?.afterVinyl(v,det);window.FW4?.vinyl(v,det);')

# 接線
rep("/* Spotify 正在聽 */",rd('fw4-glue.js')+"\n/* Spotify 正在聽 */")

open(p,'w',encoding='utf-8').write(s);print('ok',p)
