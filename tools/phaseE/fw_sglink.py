"""2026-12-19：歌回典藏廳每場演唱加「精華」連結（c）。前台卡片優先放精華，詳情每場列出 🎬 精華／📺 VOD。
資料 repo 匯出 SG.p[] = {d, u?, c?}；Twitch VOD 過期的（gone）不會匯出 u。build_index_e.py 用。"""
FRONT = [
    ('.sgd li{display:flex', '.sgd .sgln{display:flex;gap:14px;flex-wrap:wrap}\n.sgd li{display:flex'),
    ("const lastU=r=>{const x=[...(r.p||[])].filter(x=>x.u&&/^https:\\/\\//.test(x.u)).sort((a,b)=>(b.d||'').localeCompare(a.d||''))[0];return x?x.u:''};",
     "const hs=u=>/^https:\\/\\//.test(u||'');const lastL=(r,k)=>{const x=[...(r.p||[])].filter(x=>hs(x[k])).sort((a,b)=>(b.d||'').localeCompare(a.d||''))[0];return x?x[k]:''};const lastU=r=>lastL(r,'u');"),
    ('const u=lastU(r),i=L.indexOf(r)', "const u=lastU(r),c=lastL(r,'c'),i=L.indexOf(r)"),
    ('${u?`<a href="${esc(u)}">▶ 回去聽</a>`:\'\'}',
     '${c?`<a href="${esc(c)}" target="_blank" rel="noopener">🎬 看精華</a>`:u?`<a href="${esc(u)}" target="_blank" rel="noopener">▶ 回去聽</a>`:\'\'}'),
    ('${x.u&&/^https:\\/\\//.test(x.u)?`<a href="${esc(x.u)}">▶ 回去聽這場</a>`:\'<span style="color:var(--soft)">沒有存檔連結</span>\'}',
     '${hs(x.c)||hs(x.u)?`<span class="sgln">${hs(x.c)?`<a href="${esc(x.c)}" target="_blank" rel="noopener">🎬 精華</a>`:\'\'}${hs(x.u)?`<a href="${esc(x.u)}" target="_blank" rel="noopener">📺 VOD</a>`:\'\'}</span>`:\'<span style="color:var(--soft)">沒有存檔連結</span>\'}'),
]
