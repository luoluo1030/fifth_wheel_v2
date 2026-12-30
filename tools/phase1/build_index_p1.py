"""Phase 1 前台改動（原地修改，需先套用 Phase 0）。用法：python3 tools/phase1/build_index_p1.py index.html
1.1 七大導覽＋手機底部 4 格選單＋懸停 150ms 預載
1.2 games 頂部 Tab（全部／通關神作／糞作）、每批 24 筆載入更多、骨架屏、WebP 縮圖（找不到退回 jpg）
    #projects 併入 #crew 頁；#kuso 保留為糞作 Tab；#games-done 為通關神作 Tab"""
import sys
p=sys.argv[1]
s=open(p,encoding='utf-8').read()
assert 'id="fw-core"' in s,'請先套用 Phase 0'
assert 'id="fw-p1"' not in s,'已經套用過 Phase 1'

def rep(old,new,count=1):
    global s
    n=s.count(old)
    assert n==count,(n,old[:80])
    s=s.replace(old,new)

# ---------- 1.1 主導覽列：7 大類 ----------
i=s.index('<nav id="mainnav"');j=s.index('</nav>',i)+len('</nav>')
NAV=('<nav id="mainnav" aria-label="主選單">'
 '<a href="#home">首頁</a>'
 '<div class="dd"><a href="#schedule" id="navlive">實況中心</a><button type="button" aria-expanded="false" aria-controls="ddm2" aria-label="實況中心子選單">▾</button><div class="sub" id="ddm2"><a href="#schedule">📅 週表</a><a href="#live">📺 直播卡片</a><a href="#multi">🖥 多視角</a><a href="#clips">🎬 精華</a></div></div>'
 '<div class="dd"><a href="#museum">雙人圖鑑庫</a><button type="button" aria-expanded="false" aria-controls="ddm3" aria-label="雙人圖鑑庫子選單">▾</button><div class="sub" id="ddm3"><a href="#games">🎮 遊戲圖鑑（含糞作）</a><a href="#songs">🎤 歌回圖鑑</a><a href="#vinyl">💿 黑膠收藏室</a><a href="#pets">🐾 動物夥伴圖鑑</a><a href="#museum">🏛 像素博物館</a></div></div>'
 '<a href="#spotify">音樂動態</a>'
 '<a href="#fans">粉絲互動</a>'
 '<div class="dd"><a href="#crew">關於與專案</a><button type="button" aria-expanded="false" aria-controls="ddm4" aria-label="關於與專案子選單">▾</button><div class="sub" id="ddm4"><a href="#crew">🦍🐺 關於伍輪</a><a href="#projects">🛠 專案與伺服器</a></div></div>'
 '<div class="dd"><a href="#biz">商務與連結</a><button type="button" id="ddb" aria-expanded="false" aria-controls="ddm" aria-label="商務與連結子選單">▾</button><div class="sub" id="ddm"><a href="#biz">🤝 合作</a><a href="#links">🔗 連結</a></div></div>'
 '<a class="adm" href="https://claude.ai/artifact/XvnhVxWpsKq2MRPkmqbsoB" target="_blank" rel="noopener" title="伍輪成員專用，需要登入 Claude 並經過開通">🔒 後台</a></nav>')
s=s[:i]+NAV+s[j:]

# 手機底部 4 格選單（< 768px 才顯示）
rep('</div></header>\n','''</div></header>
<nav class="fw-tabbar" id="fwtab" aria-label="快速選單">
  <a href="#home" data-tab="home"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6"/></svg></span>首頁</a>
  <a href="#schedule" data-tab="live"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M4 7.5h16V19H4zM8.5 3.5l3.5 4 3.5-4"/></svg></span>實況／週表<i class="fw-dot" hidden></i></a>
  <a href="#museum" data-tab="dex"><span aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M3 9.5 12 4l9 5.5zM4 20h16M6.5 10v9M12 10v9M17.5 10v9"/></svg></span>圖鑑庫</a>
  <a href="#games" data-tab="search" data-search><span aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M16 10.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0zM14.8 14.8 20 20"/></svg></span>快速搜尋</a>
</nav>
''')

# ---------- 樣式（全部引用 CSS 變數） ----------
rep('<header class="nav">','''<style id="fw-p1">
/* Phase 1：手機底部選單 */
.fw-tabbar{display:none}
@media(max-width:767px){
  .fw-tabbar{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));position:fixed;left:0;right:0;bottom:0;z-index:60;background:var(--card);border-top:2px solid var(--line);padding:4px 4px calc(4px + env(safe-area-inset-bottom))}
  .fw-tabbar a{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:52px;border-radius:12px;color:var(--ink);text-decoration:none;font:700 12px "Noto Sans TC",sans-serif}
  .fw-tabbar a span{font-size:20px;line-height:1}.fw-tabbar svg{display:block}
  .fw-tabbar a[aria-current=page]{background:var(--ban);color:var(--banI)}
  .fw-tabbar .fw-dot{position:absolute;top:6px;right:calc(50% - 22px);width:10px;height:10px;border-radius:50%;background:var(--pur);border:2px solid var(--card)}
  body{padding-bottom:calc(64px + env(safe-area-inset-bottom))}
  .fw-mock{bottom:calc(72px + env(safe-area-inset-bottom))}
}
/* 遊戲封面骨架屏（雙人配色脈動）與載入更多 */
@keyframes fwpulse{0%,100%{background-position:0 0}50%{background-position:100% 0}}
img.cv:not(.ld){background:linear-gradient(90deg,var(--accent-luoluo),var(--accent-noreen),var(--accent-luoluo));background-size:200% 100%;animation:fwpulse 1.4s ease-in-out infinite}
@media(prefers-reduced-motion:reduce){img.cv:not(.ld){animation:none}}
.fw-more{display:flex;flex-direction:column;align-items:center;gap:6px;margin:16px 0}
.fw-more[hidden]{display:none}
.page-crew{display:none}.page-crew.on{display:block}
</style>
<header class="nav">''')

# ---------- 1.2 圖鑑庫分頁 ----------
rep('<h2>博物館</h2>','<h2>雙人圖鑑庫</h2>',7)
DEX='<nav class="ptabs" aria-label="圖鑑庫分頁"><a href="#games">🎮 遊戲</a><a href="#songs">🎤 歌回</a><a href="#vinyl">💿 黑膠</a><a href="#pets">🐾 動物夥伴</a><a href="#museum">🏛 像素博物館</a></nav>'
GT='<nav class="ptabs" aria-label="遊戲圖鑑分頁"><a href="#games">🎮 全部遊戲</a><a href="#games-done">🏁 通關神作</a><a href="#kuso">💩 糞作鑑定所</a></nav>'
rep('<section class="band page" id="museum"><div class="wrap">\n  <h2>雙人圖鑑庫</h2>\n  <hr class="mdiv">\n',
    '<section class="band page" id="museum"><div class="wrap">\n  <h2>雙人圖鑑庫</h2>\n  <hr class="mdiv">\n  '+DEX+'\n')
rep('<section class="band page" id="games"><div class="wrap">\n  <h2>雙人圖鑑庫</h2>\n  <hr class="mdiv">\n',
    '<section class="band page" id="games"><div class="wrap">\n  <h2>雙人圖鑑庫</h2>\n  <hr class="mdiv">\n  '+GT+'\n')
rep('<section class="band page" id="kuso"><div class="wrap">\n  <h2>雙人圖鑑庫</h2>\n  <hr class="mdiv">\n',
    '<section class="band page" id="kuso"><div class="wrap">\n  <h2>雙人圖鑑庫</h2>\n  <hr class="mdiv">\n  '+GT+'\n')

# #projects 併入 #crew 頁（不再是獨立頁面，跟著 crew 一起顯示）
rep('<section class="proj band page" id="projects">','<section class="proj band page-crew" id="projects">')

# ---------- 遊戲列表：通關神作篩選、每批 24 筆、WebP 縮圖 ----------
rep("['已破關 🏁',g=>{const r=gpOf(g);return !!r&&(r.st==='已破關'||r.st==='全成就')}]];",
    "['已破關 🏁',g=>{const r=gpOf(g);return !!r&&(r.st==='已破關'||r.st==='全成就')}],['🏁 通關神作',g=>{const r=gpOf(g);return (!!g.a&&g.a[1]>0&&g.a[0]===g.a[1])||(!!r&&(r.st==='已破關'||r.st==='全成就'))}]];")
rep('''const cover=g=>CV.has(g.id)?`<img class="cv" src="covers/${g.id}.jpg" alt="" loading="lazy" width="300" height="140">`''',
    '''const cover=g=>CV.has(g.id)?`<img class="cv" src="covers/${g.id}_thumb_400w.webp" alt="" loading="lazy" decoding="async" width="300" height="140" onload="this.classList.add('ld')" onerror="this.onerror=null;this.src='covers/${g.id}.jpg'">`''')
rep("const render=()=>{const s=q.value.trim().toLowerCase();",
    "let LIM=24;const render=more=>{if(more!==true)LIM=24;const s=q.value.trim().toLowerCase();")
rep("document.getElementById('grid').innerHTML=list.length?list.map(g=>",
    "document.getElementById('grid').innerHTML=list.length?list.slice(0,LIM).map(g=>")
rep("還沒被它折磨過。</p>`};",
    "還沒被它折磨過。</p>`;const mb=document.getElementById('gmore');if(mb){const left=list.length-Math.min(LIM,list.length);mb.hidden=left<=0;mb.querySelector('small').textContent=`已顯示 ${Math.min(LIM,list.length)} / ${list.length} 款`}};")
rep('  <div class="grid" id="grid"></div>\n',
    '  <div class="grid" id="grid"></div>\n  <div class="fw-more" id="gmore" hidden><button class="btn" type="button">載入更多（每次 24 款）</button><small></small></div>\n')

# 遊戲 Tab 與 #games-done 同步、載入更多按鈕
rep("render();\nconst PG=[",
'''render();
document.querySelector('#gmore button').addEventListener('click',()=>{LIM+=24;render(true)});
{/* Phase 1：#games-done＝通關神作 Tab；從神作回到 #games 時恢復全部 */
  const DONE=FL.length-1;let wasDone=false;
  const syncTab=()=>{const on=location.hash==='#games-done';if(on===wasDone&&!on)return;
    if(on||wasDone){fi=on?DONE:0;chips.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.i===fi));render()}wasDone=on};
  addEventListener('hashchange',syncTab);syncTab()}
const PG=[''')

# ---------- 路由：舊網址相容 ----------
rep("const AL={buddies:'crew',about:'crew'};",
    "const AL={buddies:'crew',about:'crew',projects:'crew','games-done':'games',dex:'museum'};")
rep("document.querySelectorAll('.page-home').forEach(x=>x.classList.toggle('on',id==='home'));",
    "document.querySelectorAll('.page-home').forEach(x=>x.classList.toggle('on',id==='home'));document.querySelectorAll('.page-crew').forEach(x=>x.classList.toggle('on',id==='crew'));")
rep("document.querySelectorAll('.ptabs a').forEach(a=>a.getAttribute('href')==='#'+id?",
    "document.querySelectorAll('.ptabs a').forEach(a=>a.getAttribute('href')==='#'+(h==='games-done'?h:id)?")
# 導覽列 aria-current：#games-done、#projects 要亮對應的項目
rep("document.querySelectorAll('.nav nav a').forEach(a=>a.getAttribute('href')==='#'+(sub||(id==='petp'?'pets':id))?",
    "document.querySelectorAll('.nav nav a').forEach(a=>a.getAttribute('href')==='#'+(sub||(id==='petp'?'pets':h==='projects'?'projects':id==='kuso'?'games':id))?")

# ---------- 底部選單狀態、搜尋、預載（放在主程式結尾，才拿得到資料） ----------
rep("/* Spotify 正在聽 */",'''/* Phase 1：手機底部選單（目前位置、開台紅點、快速搜尋） */
(()=>{const bar=document.getElementById('fwtab');if(!bar)return;
  const GRP={home:['home','','annsec','intro','wkblk'],live:['schedule','live','multi','clips'],dex:['museum','games','games-done','kuso','songs','vinyl','pets']};
  const cur=()=>{const h=location.hash.slice(1);const k=h.startsWith('pet/')?'dex':Object.keys(GRP).find(k=>GRP[k].includes(h))??'';
    bar.querySelectorAll('a').forEach(a=>a.dataset.tab===k?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))};
  addEventListener('hashchange',cur);cur();
  bar.querySelector('[data-search]').addEventListener('click',()=>setTimeout(()=>{const q=document.getElementById('q');q?.focus();q?.scrollIntoView({block:'center'})},60));
  document.addEventListener('twitch',e=>{const st=e.detail?.st??{};bar.querySelector('.fw-dot').hidden=!Object.values(st).some(Boolean)});
})();
/* Phase 1：預測性預載：游標停在導覽項目 150ms 以上，背景先載入該頁會用到的資料 */
(()=>{const done=new Set();const pf=href=>{const l=document.createElement('link');l.rel='prefetch';l.href=href;document.head.append(l)};
  const img=srcs=>srcs.filter(Boolean).slice(0,12).forEach(u=>{const i=new Image();i.decoding='async';i.src=u});
  const recent=()=>[...G].sort((a,b)=>(b.w||0)-(a.w||0)||String(b.last).localeCompare(String(a.last))).filter(g=>CV.has(g.id)).slice(0,12).map(g=>`covers/${g.id}_thumb_400w.webp`);
  const JOB={
    games:()=>img(recent()),kuso:()=>img(recent()),'games-done':()=>img(recent()),
    vinyl:()=>img(VN.map(v=>v?.f)),
    pets:()=>img(PETS.map(p=>p?.cover).filter(u=>/^pets\\//.test(u||''))),
    museum:()=>pf('museum/index.html?embed=1'),   // 要和頁面裡 iframe 的網址一樣，不然會下載兩次
    spotify:()=>{if(!window.__fwSp)window.__fwSp=fetch(SPW).catch(()=>null)}};
  let t=null;
  const arm=e=>{const a=e.target.closest?.('a[href^="#"]');if(!a)return;const k=a.getAttribute('href').slice(1);if(!JOB[k]||done.has(k))return;
    clearTimeout(t);t=setTimeout(()=>{done.add(k);try{JOB[k]()}catch(x){}},150)};
  const disarm=()=>clearTimeout(t);
  for(const el of [document.getElementById('mainnav'),document.getElementById('fwtab')]){el?.addEventListener('pointerover',arm);el?.addEventListener('pointerout',disarm);el?.addEventListener('focusin',arm)}
})();
/* Spotify 正在聽 */''')

# Spotify 頁：若已預載就直接用預載結果
rep("const r=await fetch(SPW);","const r=(window.__fwSp?await window.__fwSp.finally(()=>{window.__fwSp=null}):null)??await fetch(SPW);")
open(p,'w',encoding='utf-8').write(s);print('ok',p)
