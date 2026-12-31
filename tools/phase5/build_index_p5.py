"""Phase 5 前台改動（原地修改，需先套用 Phase 0–4）。用法：python3 tools/phase5/build_index_p5.py index.html"""
import sys,os
p=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
s=open(p,encoding='utf-8').read()
assert 'id="fw-p4"' in s,'請先套用 Phase 4'
assert 'id="fw-p5"' not in s,'已經套用過 Phase 5'
rd=lambda n:open(os.path.join(here,n),encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old);assert n==count,(n,old[:90]);s=s.replace(old,new)

# 雙語元件接在 Phase 4 元件後面
rep('</script>\n<script>\n{\nconst esc=','</script>\n<script id="fw-p5js">\n'+rd('fw-i18n.js')+'</script>\n<script>\n{\nconst esc=')

rep('<style id="fw-p4">','''<style id="fw-p5">
/* 5.1 商務頁 */
.fw5b{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:18px;margin-top:26px}
.fw5k{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;grid-column:1/-1}
.fw5k[hidden]{display:none}.fw5k div{border:2px solid var(--line);border-radius:14px;background:var(--ban);color:var(--banI);padding:12px 14px;box-shadow:3px 3px 0 var(--line)}
.fw5k b{display:block;font-size:28px;line-height:1.1}.fw5k span{font-weight:700;font-size:13px}
.fw5q label,.fw5q fieldset{display:block;font-weight:700;margin:0 0 10px}.fw5q fieldset{border:0;padding:0}
.fw5q input:not([type=checkbox]),.fw5q select,.fw5q textarea,#fw5indie input,#fw5indie textarea{display:block;width:100%;margin-top:4px;min-height:44px;border:2px solid var(--line);border-radius:10px;padding:6px 10px;background:var(--bg);color:var(--ink);font:inherit}
.fw5ty{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.fw5ty label{display:inline-flex;align-items:center;gap:6px;border:2px solid var(--line);border-radius:99px;padding:6px 12px;margin:0;font-weight:700;cursor:pointer;min-height:40px}
.fw5ty input{width:18px;height:18px;accent-color:#9146ff}.fw5ty label:has(input:checked){background:var(--ban);color:var(--banI)}
.fw5cap{display:inline-block;margin:-4px 0 10px;border:2px solid var(--line);border-radius:99px;padding:2px 12px;font-weight:900;color:#1b1410}
.fw5cap.ok{background:#b7f0c8}.fw5cap.busy{background:#fff3c4}.fw5cap.full{background:#ffb0b0}.fw5cap:not(.ok):not(.busy):not(.full){background:var(--card);color:var(--ink)}
#fw5out{min-height:220px;font-size:14px;line-height:1.6}
.fw5faq details{border:2px solid var(--line);border-radius:12px;margin:0 0 8px;background:var(--bg)}
.fw5faq summary{cursor:pointer;font-weight:900;padding:12px 14px;min-height:44px;list-style-position:inside}.fw5faq p{margin:0;padding:0 14px 12px}
.fw5gear{margin-top:34px}.fw5gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}
.fw5gg article{display:flex;flex-direction:column;gap:6px}.fw5gg img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;border:2px solid var(--line)}
.fw5gw{align-self:flex-start;font-size:12px;font-weight:900;border:2px solid var(--line);border-radius:99px;padding:1px 10px;background:var(--ban);color:var(--banI)}.fw5gg p{margin:0;color:var(--soft)}
.fw-lang{font-size:14px!important;font-weight:900}
</style>
<style id="fw-p4">''')

# 5.2 語言切換鈕
rep('<button class="fw-snd" type="button" data-fwtheme','<button class="fw-snd fw-lang" type="button" data-fwlang title="Switch to English" aria-label="Switch to English">EN</button>\n  <button class="fw-snd" type="button" data-fwtheme')

# 商務頁設定（同步自後台 cfg/biz；只含每月件數、FAQ、設備，不含金額與案件內容）
rep('const FORMS=','const BIZ={"cap":null,"faq":[],"gear":[]};\nconst FORMS=')

# 5.1 商務頁新區塊
rep('<div class="wrap" style="margin-top:34px">\n  <div id="cases" hidden>','''<div class="wrap fw5b" id="fw5biz">
  <div class="fw5k" id="fw5k" aria-label="重點數字"></div>
  <form class="fbox fw5q" id="fw5q" novalidate>
    <h3>📨 合作詢問信產生器</h3><p class="small" style="margin:0 0 12px">勾選需求，自動幫你寫好一封詢問信。</p>
    <label>品牌／窗口<input name="brand" maxlength="60" autocomplete="organization"></label>
    <label>遊戲或產品名稱<input name="prod" maxlength="80"></label>
    <fieldset><legend>合作形式（可複選）</legend><div class="fw5ty"><label><input type="checkbox" name="ty" value="單人試玩">單人試玩</label><label><input type="checkbox" name="ty" value="雙人試玩">雙人試玩</label><label><input type="checkbox" name="ty" value="精華授權">精華授權</label><label><input type="checkbox" name="ty" value="社群開箱">社群開箱</label><label><input type="checkbox" name="ty" value="聯動企劃">聯動企劃</label></div></fieldset>
    <fieldset><legend>希望邀請誰（可複選）</legend><div class="fw5ty"><label><input type="checkbox" name="who" value="珞珞">珞珞</label><label><input type="checkbox" name="who" value="諾琳">諾琳</label><label><input type="checkbox" name="who" value="CC">CC</label><label><input type="checkbox" name="who" value="大梅">大梅</label></div><div class="fw5ty"><label><input type="checkbox" data-q5w="duo">雙人組合（珞珞＋諾琳）</label><label><input type="checkbox" data-q5w="all">伍輪全員</label></div><p class="small" style="margin:6px 0 0">這是邀請意向，實際誰能出席由成員確認。</p></fieldset>
    <label>預計月份<select name="mon"></select></label><span class="fw5cap" id="fw5cap" role="status" hidden></span>
    <label>預算範圍<select name="bud"><option>尚未決定</option><option>未滿 NT$10,000</option><option>NT$10,000–29,999</option><option>NT$30,000–59,999</option><option>NT$60,000 以上</option></select></label>
    <label>其他說明<textarea name="note" maxlength="500" rows="3"></textarea></label>
    <label>預覽<textarea id="fw5out" readonly data-noi18n></textarea></label>
    <p class="fw-act"><button class="btn p" type="button" data-q5="mail">用 Email 寄出</button><button class="btn" type="button" data-q5="copy">複製詢問信</button></p>
  </form>
  <div>
    <div class="fbox fw5faq"><h3>❓ 合作常見問題</h3><div id="fw5faq" data-noi18n></div></div>
    <form class="fbox" id="fw5indie" novalidate style="margin-top:18px">
      <h3>🎮 獨立遊戲開發者投遞</h3><p class="small" style="margin:0 0 10px">歡迎丟遊戲給我們！填完會寄到合作信箱，我們看過會回覆。</p>
      <label>遊戲名稱 <em>必填</em><input name="g" maxlength="80" required></label>
      <label>商店或試玩連結<input name="u" type="url" maxlength="300" placeholder="https://store.steampowered.com/app/…"></label>
      <fieldset class="in-f"><legend>平台（可以複選）</legend><div><label><input type="checkbox" name="pf" value="Windows"> Windows</label><label><input type="checkbox" name="pf" value="Mac"> Mac</label><label><input type="checkbox" name="pf" value="Linux／Steam Deck"> Linux／Steam Deck</label><label><input type="checkbox" name="pf" value="Switch"> Switch</label><label><input type="checkbox" name="pf" value="PlayStation"> PlayStation</label><label><input type="checkbox" name="pf" value="Xbox"> Xbox</label><label><input type="checkbox" name="pf" value="手機"> 手機</label><label><input type="checkbox" name="pf" value="網頁"> 網頁</label></div></fieldset>
      <div class="in-g"><label>支援語言<input name="lg" maxlength="80" placeholder="例如：繁中、英文"></label>
      <label>遊玩人數<select name="pp"><option value="">還沒決定</option><option>單人</option><option>雙人合作</option><option>多人合作</option><option>多人對戰</option><option>單人和多人都有</option></select></label>
      <label>發售日或預計時間<input name="rd" maxlength="40" placeholder="例如：2027 年春天"></label>
      <label>有試玩版嗎<select name="dm"><option value="">還沒決定</option><option>有，已經公開</option><option>有，要另外提供</option><option>沒有</option></select></label>
      <label>合作預算<select name="bg"><option value="">還沒決定</option><option>沒有預算，想讓你們知道這款遊戲</option><option>有預算，信裡再談</option></select></label>
      <label>公開時間限制<input name="em" maxlength="80" placeholder="例如：3/1 之前不能公開畫面"></label>
      <label>可以直播嗎<select name="ls"><option value="">還沒決定</option><option>可以</option><option>可以，但有些內容不能播</option><option>不可以</option></select></label>
      <label>可以剪成精華影片嗎<select name="ed"><option value="">還沒決定</option><option>可以</option><option>要先給我們看過</option><option>不可以</option></select></label></div>
      <label>你的聯絡方式 <em>必填</em><input name="c" maxlength="120" required placeholder="Email、X 或 Discord"></label>
      <label>想跟我們說的話<textarea name="m" maxlength="800" rows="3"></textarea></label>
      <p class="small" style="margin:0 0 10px">測試序號、下載密碼請不要填在這裡，我們回覆後再用私訊或信件給。</p>
      <label class="hpot" aria-hidden="true">網站<input name="website" tabindex="-1" autocomplete="off"></label>
      <div class="fact"><button class="btn p" type="submit">預覽內容</button><span class="fmsg" role="status"></span></div>
    </form>
  </div>
</div>
<div class="wrap" style="margin-top:34px">
  <div id="cases" hidden>''')

# 5.3 年度回顧頁
rep('<section class="band page" id="wishform">','''<section class="band page f5" id="wrapped"><div class="f5w"><div class="f5s">
  <p class="fbk"><a href="#fans">← 回粉絲專區</a></p>
  <div class="at f5sign" style="--x:512;--y:92;--w:512;--h:58"><h2><span id="fw5hy" data-noi18n></span> <span>年度特展</span></h2></div>
  <p class="at f5yl" style="--x:134;--y:100;--w:340;--h:60">這一年我們一起受了多少苦？每張海報都能下載成限動。</p>
  <label class="at f5yr" style="--x:1080;--y:92;--w:300;--h:60"><span>看哪一年</span> <select id="fw5wy"></select></label>
  <div class="fw5wr" id="fw5wr"></div>
</div></div></section>
<section class="band page" id="wishform">''')
rep('<div class="fg fw4" id="fw4">','<p class="fw-act"><a class="btn p" href="#wrapped">🎞 看伍輪年度回顧</a></p>\n  <div class="fg fw4" id="fw4">')

rep("/* Spotify 正在聽 */",rd('fw5-glue.js')+"\n/* Spotify 正在聽 */")
open(p,'w',encoding='utf-8').write(s);print('ok',p)
