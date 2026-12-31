"""Phase 2 前台改動（原地修改，需先套用 Phase 0、1）。用法：python3 tools/phase2/build_index_p2.py index.html"""
import sys,os
p=sys.argv[1];here=os.path.dirname(os.path.abspath(__file__))
s=open(p,encoding='utf-8').read()
assert 'id="fw-p1"' in s,'請先套用 Phase 1'
assert 'id="fw-p2"' not in s,'已經套用過 Phase 2'
front=open(os.path.join(here,'fw-front.js'),encoding='utf-8').read()

def rep(old,new,count=1):
    global s
    n=s.count(old);assert n==count,(n,old[:90]);s=s.replace(old,new)

# fw-front 接在 fw-core 後面
rep('<script>\n{\nconst esc=','<script id="fw-front">\n'+front+'</script>\n<script>\n{\nconst esc=')

# ---------- 樣式 ----------
rep('<header class="nav">','''<style id="fw-p2">
/* 2.1 雙人對比評分 */
.fw-vs{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:6px;margin:6px 0;font:800 14px "Noto Sans TC",sans-serif}
.fw-vs span{padding:4px 8px;border:2px solid var(--line);border-radius:10px;color:#1b1410;text-align:center}
.fw-vs .l{background:var(--accent-luoluo)}.fw-vs .n{background:var(--accent-noreen)}
.fw-vs i{font-style:normal;font-size:12px;color:var(--soft);white-space:nowrap}.fw-vs i.hot{color:var(--ink)}
.fw-rel{margin-top:18px}.fw-rel h4{margin:0 0 8px}
.fw-relg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.fw-relg a{display:grid;gap:4px;padding:8px;border:2px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);text-decoration:none;font-weight:700;font-size:14px}
.fw-relg img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:8px;background:var(--ban)}
.fw-relg img.wide{aspect-ratio:300/140}.fw-relg img.poster{aspect-ratio:2/3}
/* 2.2 彩膠：疊在唱片紋路上，避開中間標籤 */
.disc .fw-ds{position:absolute;inset:0;border-radius:50%;pointer-events:none;-webkit-mask:radial-gradient(circle,transparent 0 33%,#000 34%);mask:radial-gradient(circle,transparent 0 33%,#000 34%)}
.ds-blue_translucent .fw-ds{background:radial-gradient(circle,rgb(70 150 255 / .55),rgb(30 90 220 / .45));mix-blend-mode:screen}
.ds-emerald_cobalt .fw-ds{background:linear-gradient(90deg,rgb(0 170 110 / .6) 0 50%,rgb(40 80 230 / .6) 50%);mix-blend-mode:screen}
.ds-clear .fw-ds{background:radial-gradient(circle,rgb(255 255 255 / .35),rgb(255 255 255 / .12) 70%,rgb(255 255 255 / .4));mix-blend-mode:screen}
.ds-splatter .fw-ds{background:radial-gradient(circle at 30% 40%,var(--accent-noreen) 0 3%,transparent 4%),radial-gradient(circle at 70% 30%,var(--accent-luoluo) 0 2.5%,transparent 3.5%),radial-gradient(circle at 62% 72%,var(--ban) 0 3%,transparent 4%),radial-gradient(circle at 22% 70%,var(--accent-duo) 0 2%,transparent 3%),radial-gradient(circle at 82% 56%,#fff 0 1.5%,transparent 2.5%)}
.ds-custom_gradient .fw-ds{background:conic-gradient(from 0deg,transparent,rgb(255 255 255 / .18),transparent 40%,rgb(255 255 255 / .12),transparent);mix-blend-mode:screen}
/* 2.3 點歌清單、動物夥伴、浮水印、BGM */
.fw-pick{position:absolute;top:10px;right:10px;min-height:32px;padding:2px 10px;border:2px solid var(--line);border-radius:99px;background:var(--card);color:var(--ink);font:700 13px "Noto Sans TC",sans-serif;cursor:pointer}
.fw-pick[aria-pressed=true]{background:var(--accent-noreen);color:#1b1410}
.fw-pick[aria-pressed=true]::before{content:'✓ '}
.fw-picks{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:70;width:min(720px,calc(100vw - 20px));display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:10px 12px;background:var(--card);color:var(--ink);border:2px solid var(--line);border-radius:14px;box-shadow:4px 4px 0 var(--line)}
.fw-picks .fw-pl{flex:1 1 200px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--soft)}
@media(max-width:767px){.fw-picks{bottom:calc(72px + env(safe-area-inset-bottom))}}
.ptph{position:relative}
.ptph::after{content:'FIFTH WHEEL';position:absolute;right:8px;bottom:6px;z-index:2;font:400 11px Bungee,"Noto Sans TC",sans-serif;letter-spacing:.08em;color:rgb(255 255 255 / .72);text-shadow:0 1px 2px rgb(0 0 0 / .55);pointer-events:none}
.ptph img{-webkit-user-drag:none;user-select:none}
.fw-pet{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:14px 0;padding:12px 14px;border:2px dashed var(--line);border-radius:14px;background:var(--card)}
.fw-pet div{display:grid;gap:2px}
.fw-pet .btn{display:grid;justify-items:center;gap:0}.fw-pet small{font-weight:400}
.fw-pet .btn.pop{animation:fwpop .35s ease-out}
@keyframes fwpop{50%{transform:scale(1.12) rotate(-3deg)}}
.fw-spx{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 14px}
.fw-bgm{position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:65;width:min(340px,calc(100vw - 20px));background:var(--card);border:2px solid var(--line);border-radius:14px;box-shadow:4px 4px 0 var(--line);overflow:hidden}
.fw-bgm header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;font-weight:800}
.fw-bgm iframe{display:block;width:100%;height:152px;border:0}
.fw-bgm.min iframe{display:none}
@media(max-width:767px){.fw-bgm{bottom:calc(72px + env(safe-area-inset-bottom))}}
.fw-rec{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.fw-snd{min-width:40px;min-height:40px;border:2px solid var(--banI);border-radius:10px;background:transparent;color:var(--banI);font-size:18px;cursor:pointer;margin-left:6px}
.fw-crk[aria-pressed=true]{background:var(--ink);color:var(--bg)}
@media(prefers-reduced-motion:reduce){.fw-pet .btn.pop{animation:none}}
</style>
<header class="nav">''')

# 介面音效開關（頁首）
rep('<button class="navt" type="button" id="navt"','<button class="fw-snd" type="button" data-sfx aria-pressed="false" title="開啟介面音效">🔇</button>\n  <button class="navt" type="button" id="navt"')

# 音樂動態頁標題與歌單切換
rep('''  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">伍輪正在聽什麼</h3>''','''  <h3 style="font-size:clamp(24px,3vw,32px);margin:8px 0 6px">伍輪正在聽什麼</h3>
  <div class="fw-spx" id="fwspx"></div>''')
i=s.index('<section class="band page" id="spotify"><div class="wrap">');j=s.index('<h2>雙人圖鑑庫</h2>',i)
assert j-i<80
s=s[:j]+'<h2>音樂動態</h2>'+s[j+len('<h2>雙人圖鑑庫</h2>'):]

# ---------- 2.1 遊戲卡片：雙人對比、最兩極排序 ----------
rep("const rvChip=g=>{const r=rvOf(g);return r?",
    "const rvChip=g=>{const vs=window.FW?.vsChip?.(FW.ratings(g,RVM[g.id]))??'';const r=rvOf(g);return vs+(r?")
# rvChip 結尾補括號：原本是 ...:'';}
rep("<i>看完整評論 →</i></button>`:''};","<i>看完整評論 →</i></button>`:'')};")
rep("['🏁 通關神作',","['🔥 雙人評價最兩極',g=>FW.diverge(FW.ratings(g,RVM[g.id]))!=null,(a,b)=>FW.diverge(FW.ratings(b,RVM[b.id]))-FW.diverge(FW.ratings(a,RVM[a.id]))],['🏁 通關神作',")
rep(".sort(so==='h'?(a,b)=>b.h-a.h:so==='a'?(a,b)=>pct(b)-pct(a)||b.h-a.h:(a,b)=>b.last.localeCompare(a.last)||b.h-a.h);document.getElementById('count')",
    ".sort(FL[fi][2]||(so==='h'?(a,b)=>b.h-a.h:so==='a'?(a,b)=>pct(b)-pct(a)||b.h-a.h:(a,b)=>b.last.localeCompare(a.last)||b.h-a.h));document.getElementById('count')")
# 評論詳情：雙人對比＋關聯黑膠；以 View Transition 開啟
rep("<p class=\"by\">— ${esc(r.who||'伍輪')}${r.d?`・${esc(r.d)}`:''}</p>`;\n    if(d.showModal)d.showModal();else d.setAttribute('open','')})}",
    "<p class=\"by\">— ${esc(r.who||'伍輪')}${r.d?`・${esc(r.d)}`:''}</p>${window.FW?.vsChip?.(FW.ratings(g,RVM[g.id]))??''}${window.FWrel?.forGame(g)??''}`;\n    FW.vt(()=>{if(d.showModal)d.showModal();else d.setAttribute('open','')})})}")

# ---------- 2.2 黑膠：彩膠、關聯遊戲、底噪；購入店家與價格不再公開 ----------
rep('''<div class="disc" style="--vc:${hex(d.c)||'#141414'}"><div class="grv"></div>''',
    '''<div class="disc ds-${FW.discStyle(v,d)}" style="--vc:${hex(d.c)||'#141414'}"><div class="grv"></div><i class="fw-ds" aria-hidden="true"></i>''')
rep(",['購入店家',v.shop],['入手價',v.prpub===false?'':v.pr]]",']')
rep("    const stage=det.querySelector('.vstage'),sb=det.querySelector('[data-side]');",
    "    window.FWrel?.afterVinyl(v,det);FW.sfx('slide');\n    const stage=det.querySelector('.vstage'),sb=det.querySelector('[data-side]');")

# ---------- 2.3 歌回：羅馬拼音搜尋、想聽按鈕 ----------
rep("(r.a||'').toLowerCase().includes(s)||(r.g||[]).some(x=>x.toLowerCase().includes(s)))",
    "(r.a||'').toLowerCase().includes(s)||FW.romajiKey(r).includes(s.replace(/[\\s'’\\-]/g,''))||(r.g||[]).some(x=>x.toLowerCase().includes(s)))")
rep("box.innerHTML=list.length?list.map(r=>{const u=lastU(r),i=L.indexOf(r);return `<article class=\"sc\" style=\"--dc:${LC[r.l]||LC['其他']}\">",
    "box.innerHTML=list.length?list.map(r=>{const u=lastU(r),i=L.indexOf(r);return `<article class=\"sc\" style=\"--dc:${LC[r.l]||LC['其他']}\"><button type=\"button\" class=\"fw-pick\" data-pick=\"${esc(r.t)}\" aria-pressed=\"${FW.picks.has(r.t)}\">想聽</button>")
rep('placeholder="搜尋遊戲名稱或標籤"','placeholder="搜尋遊戲名稱或標籤"')  # 確認遊戲搜尋框仍在

# ---------- 2.4 頁面切換 View Transition ----------
rep("addEventListener('hashchange',go)","addEventListener('hashchange',()=>FW.vt(go))")

# ---------- 主程式內的接線（拿得到 G、VN、SG、PETS、SPW） ----------
GLUE=r'''/* Phase 2：跨模組關聯（遊戲 ↔ 黑膠） */
window.FWrel=(()=>{const ALL=[...G,...G2];const seen=new Set();const games=ALL.filter(g=>!seen.has(g.id)&&seen.add(g.id));
  const vText=v=>[v.t,v.sub,v.a,v.franchise].filter(Boolean);const gText=g=>[g.n,g.franchise].filter(Boolean);
  const top=(list,score,n=4)=>list.map(x=>[x,score(x)]).filter(x=>x[1]>=4).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
  const vCard=v=>{const i=VN.indexOf(v);return `<a href="#vinyl" data-fwv="${i}"><img src="${esc(v.f||'')}" alt="" loading="lazy" decoding="async">${esc(v.t)}<small>${esc(v.a||'')}</small></a>`};
  const gCard=g=>`<a href="#games" data-fwg="${esc(g.n)}">${CV.has(g.id)?`<img class="wide" src="covers/${g.id}_thumb_400w.webp" alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='covers/${g.id}.jpg'">`:''}${esc(g.n)}</a>`;
  document.addEventListener('click',e=>{const a=e.target.closest('[data-fwg]');if(a){const q=document.getElementById('q');q.value=a.dataset.fwg;q.dispatchEvent(new Event('input'));document.getElementById('rvd')?.close?.()}
    const b=e.target.closest('[data-fwv]');if(b){document.getElementById('rvd')?.close?.();window.FWvinylAt?.(VN[+b.dataset.fwv])}});
  // 動畫 ↔ 原聲帶：片名（中文或原文，4 個字以上）整段出現在唱片名或副標才算，不猜
  const nz=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'');const same=(f,v)=>{const t=nz([v.t,v.sub].join('|'));return [f.n,f.on].map(nz).some(n=>n.length>=4&&t.includes(n))};
  const flms=()=>typeof FM!=='undefined'&&Array.isArray(FM)?FM.filter(f=>f&&f.n):[];
  document.addEventListener('click',e=>{const b=e.target.closest('[data-fwf]');if(b){e.preventDefault();location.hash='#films';setTimeout(()=>window.FWfilms?.open(b.dataset.fwf),150)}});
  return{
    forFilm(f){const L=VN.filter(v=>v&&v.t&&same(f,v)).slice(0,4);return L.length?`<div class="fw-rel"><h4>💿 館裡的原聲帶</h4><div class="fw-relg">${L.map(vCard).join('')}</div></div>`:''},
    forGame(g){const L=top(VN,v=>FW.relScore(gText(g),vText(v)));return L.length?`<div class="fw-rel"><h4>💿 相關黑膠原聲帶</h4><div class="fw-relg">${L.map(vCard).join('')}</div></div>`:''},
    afterVinyl(v,det){const L=top(games,g=>FW.relScore(vText(v),gText(g)));const box=det.querySelector('.vdet');if(!box)return;const fl=flms().filter(f=>same(f,v)).slice(0,4);
      if(fl.length)box.insertAdjacentHTML('beforeend',`<div class="fw-rel"><h4>🎞 相關動畫與影集</h4><div class="fw-relg">${fl.map(f=>`<a href="#films" data-fwf="${esc(f.id)}">${f.img?`<img class="poster" ${fwImgA(esc(f.img),'120px')} alt="" loading="lazy" decoding="async">`:''}${esc(f.n)}<small>${esc(f.sea||'')}</small></a>`).join('')}</div></div>`);
      // 黑膠底噪開關放在翻面按鈕旁
      const tab=det.querySelector('.vdtab');if(tab&&!tab.querySelector('.fw-crk'))tab.insertAdjacentHTML('beforeend',`<button class="btn fw-crk" type="button" aria-pressed="${FW.crackle.on()}">🎧 黑膠底噪</button>`);
      if(L.length)box.insertAdjacentHTML('beforeend',`<div class="fw-rel"><h4>🎮 相關遊戲</h4><div class="fw-relg">${L.map(gCard).join('')}</div></div>`)}}})();
document.addEventListener('click',e=>{const b=e.target.closest('.fw-crk');if(!b)return;const on=FW.crackle.toggle();document.querySelectorAll('.fw-crk').forEach(x=>x.setAttribute('aria-pressed',on))});
/* Phase 2：介面音效開關、導覽點擊音效 */
document.addEventListener('click',e=>{if(e.target.closest('[data-sfx]')){FW.sfxToggle();return}if(e.target.closest('#mainnav a,#fwtab a,.ptabs a'))FW.sfx('tick')});FW.sfxSync();
/* Phase 2：點歌清單與動物夥伴小卡 */
FW.picks.bar();
{const pp=document.getElementById('petp');if(pp){const add=()=>{const h=location.hash;if(!h.startsWith('#pet/'))return;const id=decodeURIComponent(h.slice(5));const p=PETS.find(x=>x.id===id);const hero=pp.querySelector('.pthero');
  if(!p||!hero||pp.querySelector(`.fw-pet[data-pet="${CSS.escape(p.id)}"]`))return;pp.querySelectorAll('.fw-pet').forEach(x=>x.remove());hero.insertAdjacentHTML('afterend',FW.petCard(p))};
  new MutationObserver(add).observe(pp,{childList:true,subtree:true});addEventListener('hashchange',()=>setTimeout(add,0));add()}}
/* Phase 2：Spotify 雙人歌單（全站常駐播放）＋離線時降級為伍輪精選推薦 */
{const PL={luoluo:{name:'🦍 珞珞的深夜歌單',url:'https://open.spotify.com/playlist/7klLKCiKWiue9x5SHajepf'},noreen:{name:'🐺 諾琳的活力歌單',url:'https://open.spotify.com/playlist/270Tt0YzqKiBvDPmBASJgd'}}; // 歌單網址填在這裡（open.spotify.com/playlist/...）
  const spid=u=>{const m=/\/(album|playlist|track)\/([A-Za-z0-9]{22})/.exec(u||'');return m?m[1]+'/'+m[2]:''};
  const picks=()=>{const L=VN.filter(v=>spid(v.sp));for(let i=L.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L.slice(0,3)};
  const play=(id,title)=>{let b=document.getElementById('fw-bgm');if(!b){b=document.createElement('aside');b.id='fw-bgm';b.className='fw-bgm';b.setAttribute('aria-label','背景音樂');document.body.append(b)}
    b.classList.remove('min');b.innerHTML=`<header><span>🎧 ${esc(title)}</span><span><button class="btn" type="button" data-bgm="min">收合</button> <button class="btn" type="button" data-bgm="x" aria-label="關閉背景音樂">✕</button></span></header><iframe title="Spotify：${esc(title)}" src="https://open.spotify.com/embed/${id}?utm_source=generator" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>`;FW.sfx('tune')};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-bgm]');if(b){const box=document.getElementById('fw-bgm');if(b.dataset.bgm==='x')box?.remove();else{box.classList.toggle('min');b.textContent=box.classList.contains('min')?'展開':'收合'}return}
    const p=e.target.closest('[data-bgmplay]');if(p)play(p.dataset.bgmplay,p.dataset.title)});
  const x=document.getElementById('fwspx');
  if(x)x.innerHTML=Object.values(PL).map(o=>spid(o.url)?`<button class="btn p" type="button" data-bgmplay="${spid(o.url)}" data-title="${esc(o.name)}">▶ ${esc(o.name)}</button>`:`<button class="btn" type="button" disabled title="還沒設定歌單網址">${esc(o.name)}（準備中）</button>`).join('')+'<span class="small">播放器會固定在角落，換頁也不會中斷。</span>';
  // 兩人都沒在聽（或連不上）時，補上伍輪精選推薦
  window.FWspFallback=d=>{const ppl=d?.people??[];if(ppl.some(p=>p?.ok&&p?.now))return'';const L=picks();if(!L.length)return'';
    return `<div class="spc" style="grid-column:1/-1"><h4>🎲 伍輪精選隨機推薦</h4><p class="small">兩位現在都沒在聽歌，先聽聽黑膠收藏室裡的這幾張：</p><div class="fw-rec">${L.map(v=>`<button class="btn" type="button" data-bgmplay="${spid(v.sp)}" data-title="${esc(v.t)}">▶ ${esc(v.t)}<small>　${esc(v.a||'')}</small></button>`).join('')}</div></div>`}}
'''
rep("/* Spotify 正在聽 */",GLUE+"/* Spotify 正在聽 */")
rep("const d=await r.json();g.innerHTML=(d.people||[]).map(card).join('')}catch(e){g.innerHTML='<p class=\"small\">Spotify 連線準備中，晚點再來看看！</p>'}};",
    "const d=await r.json();g.innerHTML=(d.people||[]).map(card).join('')+(window.FWspFallback?.(d)??'')}catch(e){g.innerHTML='<p class=\"small\">Spotify 連線準備中，先聽聽伍輪精選：</p>'+(window.FWspFallback?.({})??'')}};")

open(p,'w',encoding='utf-8').write(s);print('ok',p)
