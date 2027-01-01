// 伍輪直播小工具：Cloudflare Worker（直接貼到 Cloudflare 後台）
// 綁定：KV 命名空間，變數名稱 LIVE
// 秘密變數：ADMIN_TOKEN（管理員，全部都能改）、MOD_TOKEN（選填，Mod 只能按計數器和賓果）
// 後台用 GitHub 登入的人（對 DATA_REPO，預設 luoluo1030/fifth_wheel_data 有寫入權限）也算管理員，不用另外輸入密碼
// 公開讀：GET /api/live　　寫入：POST /api/live，標頭 Authorization: Bearer <密碼>
// Phase 6：GET /api/steam?id=<AppID 或商店網址>（公開，有快取）；GET /go/<代號>?s=<來源>（短網址）；GET/POST /api/go（管理員：短網址設定與統計）
// 後台「用 GitHub 登入」：GET /gh/cfg、GET /gh/cb（GitHub 登入後回來）、POST /gh/refresh（續期）
//   需要變數 GH_CLIENT_ID 和秘密 GH_CLIENT_SECRET（GitHub App 的 Client ID／Client secret）；沒設就不會出現登入按鈕
// 館長想入手投票：GET/POST /api/want（公開；計數放在 Guard）
// 直播抽選台：GET /api/stage（公開：直播畫面用）、POST /api/stage（要密碼：遙控；存在 Guard，不寫 KV）
// 每月投票：GET/POST /api/vote（公開：看目前的投票、投票／改票）、POST /api/vote/admin（管理員：設定、結算）
// 💝 特別感謝：GET /api/subs（公開訂閱者名單）、GET /tw/login?who=l|n（成員連結 Twitch）、POST /api/subs/admin（不公開名單、狀態）
//   需要秘密 TWITCH_CLIENT_ID、TWITCH_CLIENT_SECRET（deploy-workers Action 會從 GitHub secrets 自動同步）
// 匿名提問箱：GET/POST /api/ask（公開：看開放中的箱子、投稿）、GET /api/ask/air（OBS 用：目前上直播的那則）
//   POST /api/ask/admin（要密碼：收件匣、回覆、上直播、箱子設定；DeepL 翻譯也在這裡）
//   選填秘密 DEEPL_API_KEY（DeepL 免費版金鑰，結尾是 :fx）；沒設的話翻譯按鈕會說還沒設定
//   投稿不存 IP：只用雜湊後的值計數（10 分鐘 3 則，時間到自動消失）
// 🧮 計數器 Guard（Durable Object，綁定名稱 GUARD；deploy-workers Action 會自動建立）：防洗版計數和短網址點擊都記在這裡，
//   不佔用 KV 每天 1,000 次的免費寫入額度。沒綁定或暫時故障時，防洗版改用這台機器的記憶體計數、點擊改回寫 KV，功能不會停。
// 🎨 像素塗鴉板：GET/POST /api/doodle（公開：觀眾創作牆、投稿進待審）、POST /api/doodle/admin（管理員：list／ok／no／del）
// 🏛 博物館使用統計：POST /api/mu（公開：只收固定的事件名稱，沒有代號、不存 IP）、GET /api/mu（管理員：最近 90 天）
// 📮 投稿轉送：POST /api/form（公開：推薦糞作、糞作推坑、點歌）轉送到固定的兩份 Google 表單，回報「真的有沒有收到」。
//   只轉送，不存內容；表單網址和欄位寫死在 GFORM，不能拿來轉送到別的地方
// 這裡只放公開資訊（休假模式、計數器、賓果盤）；序號、報價、工商內容一律不要放進來

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
  'Content-Type': 'application/json; charset=utf-8',
};
const json = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { ...cors, ...h } });

const EMPTY = () => ({
  at: 0,
  recharge_mode: { active: false, title: '', message: '', return_date: null, postcard_image: null },
  counters: [
    { id: 'lost', label: '迷路次數', n: 0 },
    { id: 'tilt', label: '破防瞬間', n: 0 },
  ],
  bingo: { title: '', size: 3, cells: [] },
});

const str = (v, max) => String(v ?? '').slice(0, max);
const clean = s => {
  const e = EMPTY();
  const r = s?.recharge_mode || {};
  e.recharge_mode = {
    active: !!r.active,
    title: str(r.title, 60),
    message: str(r.message, 400),
    return_date: /^\d{4}-\d{2}-\d{2}/.test(r.return_date || '') ? String(r.return_date).slice(0, 25) : null,
    postcard_image: /^https:\/\//.test(r.postcard_image || '') ? str(r.postcard_image, 500) : null,
  };
  if (Array.isArray(s?.counters)) e.counters = s.counters.slice(0, 8).map((c, i) => ({ id: str(c?.id || 'c' + i, 20), label: str(c?.label, 20), n: Math.max(0, Math.min(99999, parseInt(c?.n) || 0)) }));
  const b = s?.bingo || {};
  const size = b.size === 5 ? 5 : 3;
  e.bingo = { title: str(b.title, 40), size, cells: (Array.isArray(b.cells) ? b.cells : []).slice(0, size * size).map(c => ({ t: str(c?.t, 30), on: !!c?.on })) };
  e.at = parseInt(s?.at) || 0;
  return e;
};

const MU_DAYS = 90; // 博物館統計留幾天
// ---------- 🧮 計數器 Guard（2026-12-22） ----------
// 免費額度：每天 10 萬次請求、10 萬列寫入（和 KV 分開算）。hit＝限流計數，click＝短網址點擊，stats＝讀點擊統計。
export class Guard {
  constructor(state, env) { this.s = state.storage; this.env = env; }
  async clicks(c) { // 第一次用到時，把以前記在 KV 的統計搬過來
    return (await this.s.get('go:' + c)) || (await this.env.LIVE.get('goc:' + c, 'json')) || { total: 0, src: {}, day: {} };
  }
  async fetch(req) {
    const b = await req.json();
    if (b.op === 'hit') {
      const k = 'rl:' + b.k, now = Date.now(), o = await this.s.get(k), n = o && o.exp > now ? o.n : 0;
      if (n >= b.max) return Response.json({ over: true });
      await this.s.put(k, { n: n + 1, exp: b.exp });
      if (!(await this.s.getAlarm())) await this.s.setAlarm(now + 3600e3);
      return Response.json({ over: false });
    }
    if (b.op === 'take') { // 一次性代號：用 hit（max 1）存，這裡拿走就失效
      const k = 'rl:' + b.k, o = await this.s.get(k); if (o) await this.s.delete(k);
      return Response.json({ ok: !!o && o.exp > Date.now() });
    }
    if (b.op === 'click') {
      // 第一次點擊要等 KV，排隊一個一個做，避免同時點擊互相蓋掉
      await this.line(async () => { await this.s.put('go:' + b.c, addClick(await this.clicks(b.c), b.src)); });
      return Response.json({ ok: true });
    }
    if (b.op === 'mu') { // 博物館統計：一天一筆 mu:<台北日期>
      await this.line(async () => {
        const k = 'mu:' + b.d, o = await this.s.get(k), n = o || {};
        for (const e of b.e) if (e in n || Object.keys(n).length < 60) n[e] = (n[e] || 0) + 1;
        if (b.m) n.min = (n.min || 0) + b.m;
        await this.s.put(k, n);
        if (!o) { const old = [...(await this.s.list({ prefix: 'mu:' })).keys()].sort().slice(0, -MU_DAYS); if (old.length) await this.s.delete(old.slice(0, 128)); }
      });
      return Response.json({ ok: true });
    }
    if (b.op === 'mustats') return Response.json(Object.fromEntries([...(await this.s.list({ prefix: 'mu:' }))].map(([k, v]) => [k.slice(3), v])));
    if (b.op === 'want') { // 館長想入手：一件一筆票數 w:<編號>，一台裝置一筆 wv:<編號>:<雜湊>（再投就改票）
      let n;
      await this.line(async () => {
        const k = 'w:' + b.id, vk = 'wv:' + b.id + ':' + b.v, old = await this.s.get(vk); n = (await this.s.get(k)) || {};
        if (old === b.k) return;
        if (old) n[old] = Math.max(0, (n[old] || 0) - 1);
        n[b.k] = (n[b.k] || 0) + 1; await this.s.put(vk, b.k); await this.s.put(k, n);
      });
      return Response.json({ n });
    }
    if (b.op === 'award') { // 年度大賞：一個獎一筆票數 a:<屆>:<獎>，一台裝置一筆 av:<屆>:<獎>:<雜湊>（再投就改票）
      let n;
      await this.line(async () => {
        const k = 'a:' + b.id + ':' + b.c, vk = 'av:' + b.id + ':' + b.c + ':' + b.v, old = await this.s.get(vk); n = (await this.s.get(k)) || {};
        if (old === b.k) return;
        if (old) n[old] = Math.max(0, (n[old] || 0) - 1);
        n[b.k] = (n[b.k] || 0) + 1; await this.s.put(vk, b.k); await this.s.put(k, n);
      });
      return Response.json({ n });
    }
    if (b.op === 'awards') { const p = 'a:' + b.id + ':'; return Response.json(Object.fromEntries([...(await this.s.list({ prefix: p }))].map(([k, v]) => [k.slice(p.length), v]))); }
    if (b.op === 'stage') { // 直播抽選台：一份目前的場次 {rev, s 公開畫面, p 遙控端才看得到}；版本對不上就不收，回目前的
      let out;
      await this.line(async () => {
        const o = (await this.s.get('stage')) || { rev: 0, s: null, p: null };
        if (!b.put) { out = o; return; }
        if (b.put.rev !== o.rev) { out = { ...o, conflict: true }; return; }
        out = { rev: o.rev + 1, s: b.put.s, p: b.put.p }; await this.s.put('stage', out);
      });
      return Response.json(out);
    }
    if (b.op === 'wants') return Response.json(Object.fromEntries([...(await this.s.list({ prefix: 'w:' }))].map(([k, v]) => [k.slice(2), v])));
    const out = {};
    for (const c of (b.cs || []).slice(0, 100)) out[c] = await this.clicks(c);
    return Response.json(out);
  }
  line(f) { return (this.q = (this.q || Promise.resolve()).catch(() => {}).then(f)); }
  async alarm() { // 每小時清掉過期的限流計數
    const now = Date.now(), all = await this.s.list({ prefix: 'rl:' }), old = [...all].filter(([, v]) => v.exp <= now).map(([k]) => k);
    for (let i = 0; i < old.length; i += 128) await this.s.delete(old.slice(i, i + 128));
    if (all.size > old.length) await this.s.setAlarm(now + 3600e3);
  }
}
async function guard(env, name, body) {
  if (!env.GUARD) return null;
  try { const r = await env.GUARD.get(env.GUARD.idFromName(name)).fetch('https://guard/', { method: 'POST', body: JSON.stringify(body) }); return r.ok ? await r.json() : null; }
  catch (e) { console.warn('GUARD 暫時不能用', String(e.message || e)); return null; }
}
// 雜湊用的鹽：一定要用秘密，不能退回寫在公開程式碼裡的字（真的一個秘密都沒設才會用 'fw'）
const salt = env => env.ADMIN_TOKEN || env.GH_CLIENT_SECRET || env.TWITCH_CLIENT_SECRET || 'fw';
const MEMRL = new Map(); // 備援：只算這台機器
async function overLimit(env, kind, who, max, sec) {
  const slot = Math.floor(Date.now() / (sec * 1e3)), exp = (slot + 1) * sec * 1e3;
  const k = kind + ':' + (await sha(who + '|' + slot + '|' + salt(env)));
  const g = await guard(env, 'rl', { op: 'hit', k, max, exp });
  if (g) return !!g.over;
  if (MEMRL.size > 5000) for (const [x, v] of MEMRL) if (v.exp <= Date.now()) MEMRL.delete(x);
  const n = MEMRL.get(k)?.n || 0;
  if (n >= max) return true;
  MEMRL.set(k, { n: n + 1, exp }); return false;
}
function addClick(st, src) {
  const d = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  st.total++; st.src[src] = (st.src[src] || 0) + 1; st.day[d] = (st.day[d] || 0) + 1;
  const days = Object.keys(st.day).sort(); while (days.length > 90) delete st.day[days.shift()];
  const srcs = Object.entries(st.src).sort((a, b) => b[1] - a[1]); if (srcs.length > 50) st.src = Object.fromEntries(srcs.slice(0, 50));
  return st;
}

async function load(env) {
  return clean(await env.LIVE.get('state', 'json'));
}

// ---------- Phase 6：Steam 資料代理（邊緣快取＋過期仍可用） ----------
const STEAM_TTL = 86400 * 1000;
async function steam(id, ctx) {
  const key = new Request('https://fw-cache.internal/steam/' + id);
  const cache = caches.default;
  const hit = await cache.match(key);
  const fresh = async () => {
    const r = await fetch(`https://store.steampowered.com/api/appdetails?appids=${id}&l=tchinese&cc=tw`, { cf: { cacheTtl: 3600 } });
    if (!r.ok) throw new Error('steam ' + r.status);
    const j = await r.json();
    const d = j?.[id]?.data;
    if (!j?.[id]?.success || !d) return { id: +id, ok: false };
    const out = {
      id: +id, ok: true, n: str(d.name, 120), desc: str(String(d.short_description || '').replace(/<[^>]+>/g, ''), 400),
      tags: [...(d.genres || []).map(g => g.description), ...(d.categories || []).map(c => c.description)].map(t => str(t, 20)).filter((t, i, a) => t && a.indexOf(t) === i).slice(0, 12),
      img: /^https:\/\//.test(d.header_image || '') ? str(d.header_image, 300) : '',
      date: str(d.release_date?.date, 30), dev: str((d.developers || []).join('、'), 80), at: Date.now(),
    };
    await cache.put(key, new Response(JSON.stringify(out), { headers: { 'Cache-Control': 'max-age=2592000' } }));
    return out;
  };
  if (hit) {
    const d = await hit.json();
    // 過期就背景更新；Steam 掛掉時繼續用舊資料
    if (Date.now() - (d.at || 0) > STEAM_TTL) ctx.waitUntil(fresh().catch(() => {}));
    return d;
  }
  return fresh();
}

// ---------- Phase 6：/go/{活動} 短網址＋點擊來源統計 ----------
const slug = v => /^[a-z0-9][a-z0-9-]{0,39}$/.test(v || '') ? v : '';
async function go(req, env, ctx, c) {
  const links = (await env.LIVE.get('go', 'json')) || {};
  const L = links[c];
  if (!L || !/^https:\/\//.test(L.to || '')) return new Response('找不到這個短網址', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  const u = new URL(req.url);
  const ref = req.headers.get('Referer') || '';
  let src = slug((u.searchParams.get('s') || '').toLowerCase());
  if (!src) { try { src = slug(new URL(ref).hostname.replace(/^www\./, '').split('.')[0]) || 'direct'; } catch (e) { src = 'direct'; } }
  const to = new URL(L.to);
  if (!to.searchParams.has('utm_source')) to.searchParams.set('utm_source', src);
  if (!to.searchParams.has('utm_medium')) to.searchParams.set('utm_medium', 'shortlink');
  if (!to.searchParams.has('utm_campaign')) to.searchParams.set('utm_campaign', c);
  ctx.waitUntil((async () => {
    if (await guard(env, 'go', { op: 'click', c, src })) return;
    const k = 'goc:' + c;
    await env.LIVE.put(k, JSON.stringify(addClick((await env.LIVE.get(k, 'json')) || { total: 0, src: {}, day: {} }, src)));
  })());
  return Response.redirect(to.toString(), 302);
}

/* ---------- 後台「用 GitHub 登入」（GitHub App 的使用者登入） ----------
   Worker 只負責拿 Client secret 換登入憑證，自己不存任何憑證；憑證只交給後台頁面 */
const ADMIN_ORIGIN = 'https://luoluo1030.github.io';
const ADMIN_URL = ADMIN_ORIGIN + '/fifth_wheel_v2/admin/';
const b64url = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function ghToken(env, params) {
  const r = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'User-Agent': 'fw-live' },
    body: JSON.stringify({ client_id: env.GH_CLIENT_ID, client_secret: env.GH_CLIENT_SECRET, ...params }),
  });
  const d = await r.json().catch(() => ({}));
  if (!d.access_token) throw new Error(d.error_description || d.error || 'GitHub 沒有給登入憑證');
  const now = Date.now();
  return {
    t: d.access_token,
    exp: d.expires_in ? now + d.expires_in * 1000 : 0,
    r: d.refresh_token || '',
    rexp: d.refresh_token_expires_in ? now + d.refresh_token_expires_in * 1000 : 0,
  };
}
async function ghAuth(req, env, u) {
  const on = !!(env.GH_CLIENT_ID && env.GH_CLIENT_SECRET);
  if (u.pathname === '/gh/cfg') return json({ client_id: on ? env.GH_CLIENT_ID : '' }, 200, { 'Cache-Control': 'max-age=300' });
  if (u.pathname === '/gh/cb' && req.method === 'GET') {
    const back = h => new Response(null, { status: 302, headers: { Location: ADMIN_URL + '#' + h, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
    const state = str(u.searchParams.get('state'), 64);
    const code = u.searchParams.get('code');
    if (!on) return back('ghauth_err=' + encodeURIComponent('Worker 還沒設定 GitHub 登入'));
    if (!code) return back('ghauth_err=' + encodeURIComponent(u.searchParams.get('error_description') || '沒有完成 GitHub 登入'));
    try { return back('ghauth=' + b64url(JSON.stringify({ ...(await ghToken(env, { code: str(code, 100) })), s: state }))); }
    catch (e) { return back('ghauth_err=' + encodeURIComponent(e.message)); }
  }
  if (u.pathname === '/gh/refresh') {
    const h = { ...cors, 'Access-Control-Allow-Origin': ADMIN_ORIGIN, 'Cache-Control': 'no-store' };
    const out = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: h });
    if (req.method === 'OPTIONS') return new Response(null, { headers: h });
    if (req.method !== 'POST') return out({ error: 'POST only' }, 405);
    if (req.headers.get('Origin') !== ADMIN_ORIGIN) return out({ error: 'forbidden' }, 403);
    if (!on) return out({ error: 'Worker 還沒設定 GitHub 登入' }, 503);
    let b; try { b = await req.json(); } catch (e) { return out({ error: 'bad json' }, 400); }
    if (!/^ghr_\w{10,}$/.test(String(b.r || ''))) return out({ error: '續期憑證格式不對' }, 400);
    try { return out(await ghToken(env, { grant_type: 'refresh_token', refresh_token: b.r })); }
    catch (e) { return out({ error: e.message }, 401); }
  }
  return null;
}

// 身分：ADMIN_TOKEN／MOD_TOKEN，或後台的 GitHub 登入憑證（對資料 repo 有寫入權限 → 管理員；結果快取 10 分鐘）
const ghRole = async (tok, env) => {
  if (!/^(ghu_|github_pat_|ghp_|gho_)\w{10,}$/.test(tok)) return '';
  const repo = env.DATA_REPO || 'luoluo1030/fifth_wheel_data';
  const key = new Request('https://fw-cache.internal/ghrole/' + (await sha(tok + '|' + repo)));
  const c = caches.default; const hit = await c.match(key);
  if (hit) return await hit.text();
  let role = '';
  try {
    const r = await fetch('https://api.github.com/repos/' + repo, { headers: { Authorization: 'Bearer ' + tok, 'User-Agent': 'fw-live', Accept: 'application/vnd.github+json' } });
    if (r.ok) { const j = await r.json(); if (j.permissions && j.permissions.push) role = 'admin'; }
    else if (r.status >= 500) return '';
  } catch (e) { return ''; }
  await c.put(key, new Response(role, { headers: { 'Cache-Control': 'max-age=' + (role ? 600 : 60) } }));
  return role;
};
const roleOf = async (req, env) => {
  const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  if (!tok) return '';
  if (env.ADMIN_TOKEN && tok === env.ADMIN_TOKEN) return 'admin';
  if (env.MOD_TOKEN && tok === env.MOD_TOKEN) return 'mod';
  return ghRole(tok, env);
};

/* ---------- 匿名提問箱 ---------- */
const TPE = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const day = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : '';
const boxId = v => /^[a-z0-9][a-z0-9-]{0,29}$/.test(v || '') ? v : '';
const DEF_BOXES = () => [{ id: 'ask', title: '💌 匿名提問箱', desc: '想問伍輪什麼都可以，匿名送出，開台時可能會唸出來。', ph: '', open: true, show: true, wall: true, from: '', to: '' }];
const cleanBox = b => ({
  id: boxId(String(b?.id || '').toLowerCase()), title: str(b?.title, 40), desc: str(b?.desc, 400), ph: str(b?.ph, 80),
  open: !!b?.open, show: !!b?.show, wall: b?.wall !== false, from: day(b?.from), to: day(b?.to),
});
async function askCfg(env) {
  const c = await env.LIVE.get('askcfg', 'json');
  const l = Array.isArray(c?.boxes) ? c.boxes.map(cleanBox).filter(b => b.id && b.title) : DEF_BOXES();
  return l.slice(0, 20);
}
// 違禁詞（後台箱子設定可改）：一行一個，不分大小寫，也會比對去掉空白後的內容
async function askBlock(env) {
  const l = await env.LIVE.get('askblock', 'json');
  return Array.isArray(l) ? l.filter(x => typeof x === 'string' && x).slice(0, 300) : [];
}
const blockHit = (txt, l) => { const a = txt.toLowerCase(), b = a.replace(/\s+/g, ''); return l.some(w => a.includes(w) || b.includes(w.replace(/\s+/g, ''))); };
// 現在收不收稿：開關打開，而且在日期範圍內（台北時間）
const isOpen = b => { const t = TPE(); return b.open && (!b.from || t >= b.from) && (!b.to || t <= b.to); };
const msgKey = id => /^[a-z0-9][a-z0-9-]{0,29}:\d{13}[a-z0-9]{4}$/.test(id || '') ? 'askm:' + id : '';
const pubItem = m => ({ id: m.id, t: m.t, n: m.n, r: m.r, at: m.at, ra: m.ra || 0 });
async function wallSet(env, box, m, on) {
  const k = 'askpub:' + box;
  let l = (await env.LIVE.get(k, 'json')) || [];
  l = l.filter(x => x.id !== m.id);
  if (on) l.unshift(pubItem(m));
  l.sort((a, b) => (b.ra || b.at) - (a.ra || a.at));
  await env.LIVE.put(k, JSON.stringify(l.slice(0, 100)));
}
async function sha(s) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(d)].slice(0, 12).map(x => x.toString(16).padStart(2, '0')).join('');
}
// 限流：10 分鐘一格（key 是 IP 雜湊，不存 IP）。計數在 Guard，不寫 KV。
// 歷史：快取計數在 workers.dev 上不會存東西（等於沒擋）；2026-12-19 改 KV 但會佔寫入額度；2026-12-22 改 Guard。
const ipOf = req => req.headers.get('CF-Connecting-IP') || 'x';
const limited = (req, env, kind = 'askrl', max = 3) => overLimit(env, kind, ipOf(req), max, 600);
async function deepl(env, text, to) {
  if (!env.DEEPL_API_KEY) throw new Error('Worker 還沒設定 DEEPL_API_KEY');
  const host = /:fx$/.test(env.DEEPL_API_KEY) ? 'api-free.deepl.com' : 'api.deepl.com';
  const r = await fetch(`https://${host}/v2/translate`, {
    method: 'POST',
    headers: { Authorization: 'DeepL-Auth-Key ' + env.DEEPL_API_KEY, 'Content-Type': 'application/json', 'User-Agent': 'fw-live' },
    body: JSON.stringify({ text, target_lang: to }),
  });
  if (r.status === 456) throw new Error('DeepL 本月免費額度用完了');
  if (r.status === 403) throw new Error('DeepL 金鑰不對');
  if (!r.ok) throw new Error('DeepL 翻譯失敗（' + r.status + '）');
  const d = await r.json();
  return (d.translations || []).map(x => ({ t: String(x.text || ''), from: String(x.detected_source_language || '') }));
}
async function ask(req, env, u) {
  if (u.pathname === '/api/ask/air' && req.method === 'GET')
    return json((await env.LIVE.get('askair', 'json')) || { on: false }, 200, { 'Cache-Control': 'no-store' });
  if (u.pathname === '/api/ask' && req.method === 'GET') {
    const boxes = (await askCfg(env)).filter(b => b.show);
    const wall = {};
    for (const b of boxes) if (b.wall) wall[b.id] = ((await env.LIVE.get('askpub:' + b.id, 'json')) || []).slice(0, 60);
    return json({ boxes: boxes.map(b => ({ id: b.id, title: b.title, desc: b.desc, ph: b.ph, from: b.from, to: b.to, open: isOpen(b) })), wall }, 200, { 'Cache-Control': 'max-age=30' });
  }
  if (u.pathname === '/api/ask' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return json({ error: '格式不對' }, 400); }
    if (String(b.website || '').trim()) return json({ ok: true });  // 機器人填了隱藏欄位：假裝成功
    const box = (await askCfg(env)).find(x => x.id === b.box);
    if (!box || !isOpen(box)) return json({ error: '這個提問箱目前沒有開放' }, 403);
    const t = String(b.t || '').replace(/\r\n?/g, '\n').replace(/\n{4,}/g, '\n\n\n').trim();
    if (!t) return json({ error: '請寫點內容' }, 400);
    if ([...t].length > 500) return json({ error: '最多 500 字' }, 400);
    if (await limited(req, env)) return json({ error: '送太快了，10 分鐘後再試' }, 429);
    const at = Date.now();
    const id = box.id + ':' + String(9999999999999 - at).padStart(13, '0') + Math.random().toString(36).slice(2, 6).padEnd(4, '0');
    const n = str(String(b.n || '').trim(), 30);
    const hit = blockHit(t + '\n' + n, await askBlock(env));  // 命中違禁詞：直接隱藏、標已讀，不會出現在未讀
    const m = { id, box: box.id, t, n, at, flag: hit ? 'block' : /https?:\/\/|www\./i.test(t) ? 'url' : '', read: hit, star: false, hide: hit, r: '', pub: false, ra: 0 };
    await env.LIVE.put('askm:' + id, JSON.stringify(m));
    return json({ ok: true });
  }
  if (u.pathname !== '/api/ask/admin' || req.method !== 'POST') return json({ error: 'not found' }, 404);
  const role = await roleOf(req, env);
  if (!role) return json({ error: 'unauthorized' }, 401);
  let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
  const adminOnly = () => role === 'admin' ? null : json({ error: 'Mod 密碼只能看收件匣和上直播' }, 403);
  if (b.op === 'cfg') {
    if (Array.isArray(b.boxes)) {
      const f = adminOnly(); if (f) return f;
      const l = b.boxes.map(cleanBox).filter(x => x.id && x.title);
      if (new Set(l.map(x => x.id)).size !== l.length) return json({ error: '箱子代號不能重複' }, 400);
      if (l.length > 20) return json({ error: '最多 20 個箱子' }, 400);
      await env.LIVE.put('askcfg', JSON.stringify({ boxes: l }));
    }
    if (Array.isArray(b.block)) {
      const f = adminOnly(); if (f) return f;
      const l = [...new Set(b.block.map(x => str(String(x || '').trim().toLowerCase(), 40)).filter(Boolean))].slice(0, 300);
      await env.LIVE.put('askblock', JSON.stringify(l));
    }
    return json({ boxes: await askCfg(env), role, block: role === 'admin' ? await askBlock(env) : [] });
  }
  if (b.op === 'count') {  // 後台總覽用：每個箱子最新 100 則裡還沒讀的數量（不回傳內容）
    const boxes = await askCfg(env); let unread = 0, more = false;
    for (const x of boxes.slice(0, 8)) {
      const l = await env.LIVE.list({ prefix: 'askm:' + x.id + ':', limit: 100 });
      if (!l.list_complete) more = true;
      unread += (await Promise.all(l.keys.map(k => env.LIVE.get(k.name, 'json')))).filter(m => m && !m.read && !m.hide).length;
    }
    return json({ unread, more });
  }
  if (b.op === 'list') {
    const bx = boxId(b.box); if (!bx) return json({ error: '沒有這個箱子' }, 400);
    const l = await env.LIVE.list({ prefix: 'askm:' + bx + ':', limit: 200, cursor: b.cursor || undefined });
    const items = (await Promise.all(l.keys.map(k => env.LIVE.get(k.name, 'json')))).filter(Boolean);
    return json({ items, cursor: l.list_complete ? '' : l.cursor });
  }
  if (b.op === 'upd' || b.op === 'del') {
    const k = msgKey(b.id); if (!k) return json({ error: '找不到這則' }, 400);
    const m = await env.LIVE.get(k, 'json'); if (!m) return json({ error: '找不到這則（可能已刪除）' }, 404);
    if (b.op === 'del') {
      const f = adminOnly(); if (f) return f;
      await env.LIVE.delete(k); if (m.pub) await wallSet(env, m.box, m, false);
      return json({ ok: true });
    }
    const p = b.patch || {};
    const wasPub = m.pub, oldR = m.r;
    for (const x of ['read', 'star', 'hide']) if (x in p) m[x] = !!p[x];
    if (('r' in p || 'pub' in p) && role !== 'admin') return json({ error: 'Mod 密碼不能回覆或公開' }, 403);
    if ('r' in p) m.r = str(String(p.r || '').trim(), 1000);
    if ('pub' in p) m.pub = !!p.pub && !!m.r;
    if (m.r !== oldR && m.r) m.ra = Date.now();
    if (m.hide) m.pub = false;
    await env.LIVE.put(k, JSON.stringify(m));
    if (wasPub !== m.pub || (m.pub && m.r !== oldR)) await wallSet(env, m.box, m, m.pub);
    return json(m);
  }
  if (b.op === 'air') {
    if (!b.id) { await env.LIVE.put('askair', JSON.stringify({ on: false, at: Date.now() })); return json({ on: false }); }
    const k = msgKey(b.id); const m = k && await env.LIVE.get(k, 'json');
    if (!m) return json({ error: '找不到這則' }, 404);
    const box = (await askCfg(env)).find(x => x.id === m.box);
    const air = { on: true, id: m.id, t: m.t, n: m.n, r: b.withReply ? m.r : '', box: box?.title || '', at: Date.now() };
    await env.LIVE.put('askair', JSON.stringify(air));
    if (!m.read) { m.read = true; await env.LIVE.put(k, JSON.stringify(m)); }
    return json(air);
  }
  if (b.op === 'tr') {
    const text = (Array.isArray(b.text) ? b.text : [b.text]).map(x => str(x, 2000)).filter(Boolean).slice(0, 20);
    if (!text.length) return json({ error: '沒有要翻譯的字' }, 400);
    const to = ['ZH-HANT', 'EN-US', 'JA', 'KO'].includes(b.to) ? b.to : 'ZH-HANT';
    try { return json({ out: await deepl(env, text, to) }); }
    catch (e) { return json({ error: e.message }, 502); }
  }
  return json({ error: 'unknown op' }, 400);
}

/* ---------- 前台錯誤回報（fw-err.js 送來；只存錯誤摘要，不存 IP 或任何個人資料） ----------
   POST /api/err（text/plain JSON：m 訊息、s 檔名、l 行號、p 頁面 hash、d 裝置類型）→ KV err:<台北日期> 每天一份統計，最多 40 種錯誤
   每個 IP 每 10 分鐘最多 10 筆、每天最多寫 100 次 KV；GET /api/err 管理員看最近 7 天 */
async function errs(req, env) {
  if (req.method === 'GET') {
    if ((await roleOf(req, env)) !== 'admin') return json({ error: 'unauthorized' }, 401);
    const out = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(Date.now() + 8 * 3600e3 - i * 864e5).toISOString().slice(0, 10);
      out.push({ d, ...((await env.LIVE.get('err:' + d, 'json')) || { total: 0, top: {} }) });
    }
    return json(out);
  }
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  if (await limited(req, env, 'err', 10)) return json({ ok: false }, 429);
  let b; try { b = JSON.parse(await req.text()); } catch (e) { return json({ error: 'bad json' }, 400); }
  const m = str(b.m, 160).replace(/https?:\/\/\S+/g, '<url>'), sf = str(b.s, 60).replace(/[^\w.\-\/]/g, ''), l = Math.max(0, parseInt(b.l) || 0);
  if (!m) return json({ ok: false }, 400);
  const k = 'err:' + TPE();
  const doc = (await env.LIVE.get(k, 'json')) || { total: 0, top: {} };
  if (doc.total >= 100) return json({ ok: true, capped: true });
  const key = (await sha(m + '|' + sf + '|' + l)).slice(0, 12);
  const e = doc.top[key] || { n: 0, m, s: sf, l, p: {}, dev: {} };
  e.n++; e.last = Date.now();
  const pg = str(b.p, 20) || '/'; e.p[pg] = (e.p[pg] || 0) + 1;
  const dv = ['mobile', 'desktop', 'tablet'].includes(b.d) ? b.d : 'other'; e.dev[dv] = (e.dev[dv] || 0) + 1;
  if (Object.keys(e.p).length > 8) e.p = Object.fromEntries(Object.entries(e.p).sort((a, b) => b[1] - a[1]).slice(0, 8));
  doc.top[key] = e; doc.total++;
  const ks = Object.keys(doc.top);
  if (ks.length > 40) doc.top = Object.fromEntries(Object.entries(doc.top).sort((a, b) => b[1].n - a[1].n).slice(0, 40));
  await env.LIVE.put(k, JSON.stringify(doc), { expirationTtl: 60 * 864e2 });
  return json({ ok: true });
}

// ---------- 2026-12-17 每月投票：GET/POST /api/vote（公開）、POST /api/vote/admin（管理員） ----------
// 設定存在 KV「vote」，每票是一個 key「vt:<投票代號>:<雜湊>」（metadata 記選項）；同一台裝置（瀏覽器的隨機代號）再投會改票，不會多一票。
// 票數快取在 KV「vc:<代號>」，每次投票順手更新；每 10 分鐘用 list 重新數一次，修正同時投票造成的誤差。不存 IP。
const voteId = s => /^[a-z0-9-]{1,30}$/.test(s || '') ? s : '';
const cleanPoll = p => {
  const opts = (Array.isArray(p?.opts) ? p.opts : []).map((o, i) => ({ k: voteId(o?.k) || 'o' + i, n: str(String(o?.n || '').trim(), 60), ...(parseInt(o?.id) > 0 ? { id: parseInt(o.id) } : {}) })).filter(o => o.n).slice(0, 8);
  const d = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : '';
  return { id: voteId(p?.id), title: str(String(p?.title || '').trim(), 60), desc: str(String(p?.desc || '').trim(), 300), opts, from: d(p?.from), to: d(p?.to), open: !!p?.open };
};
const voteOpen = p => { const t = TPE(); return !!(p && p.id && p.open && p.opts.length >= 2 && (!p.from || t >= p.from) && (!p.to || t <= p.to)); };
async function voteCount(env, id, force) {
  const c = await env.LIVE.get('vc:' + id, 'json');
  if (c && !force && Date.now() - (c.at || 0) < 600e3) return c.n || {};
  const n = {}; let cursor;
  for (let i = 0; i < 20; i++) {
    const l = await env.LIVE.list({ prefix: 'vt:' + id + ':', cursor });
    for (const k of l.keys) { const o = k.metadata?.k; if (o) n[o] = (n[o] || 0) + 1; }
    if (l.list_complete) break; cursor = l.cursor;
  }
  await env.LIVE.put('vc:' + id, JSON.stringify({ at: Date.now(), n }));
  return n;
}
const pubPoll = (p, n) => ({ id: p.id, title: p.title, desc: p.desc, from: p.from, to: p.to, open: voteOpen(p), opts: p.opts.map(o => ({ ...o, v: n[o.k] || 0 })) });
// ---------- 2026-12-31 館長想入手投票：GET /api/want 看票數、POST {id,k,v} 投票 ----------
// 只有網站上還在「想要／存錢中」的可以投；入手或拿掉之後就關閉，票數留著。票數在 Guard（不寫 KV），不會改到入手狀態。
const WANTK = ['buy', 'wait', 'calm'];
let WANTS = { at: 0, l: null };
async function wantList() {
  if (WANTS.l && Date.now() - WANTS.at < 300e3) return WANTS.l;
  const r = await fetch('https://luoluo1030.github.io/fifth_wheel_v2/want/wt.json', { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('wt.json ' + r.status);
  const l = await r.json(); if (!Array.isArray(l)) throw new Error('wt.json 格式不對');
  WANTS = { at: Date.now(), l }; return l;
}
async function want(req, env) {
  if (req.method === 'GET') { const n = await guard(env, 'want', { op: 'wants' }); return n ? json({ n }, 200, { 'Cache-Control': 'max-age=10' }) : json({ error: '投票暫時不能用' }, 503); }
  if (req.method !== 'POST') return json({ error: 'not found' }, 404);
  let b; try { b = await req.json(); } catch (e) { return json({ error: '格式不對' }, 400); }
  if (!/^[\w-]{1,40}$/.test(b?.id || '') || !WANTK.includes(b.k) || !/^[a-z0-9]{16,40}$/.test(b.v || '')) return json({ error: '格式不對' }, 400);
  if (await limited(req, env, 'want', 10)) return json({ error: '投太快了，10 分鐘後再試' }, 429);
  let l; try { l = await wantList(); } catch (e) { return json({ error: '投票暫時不能用，等一下再試' }, 503); }
  if (!l.some(x => x && x.id === b.id && ['want', 'save'].includes(x.st))) return json({ error: '這件已經有結果，投票結束了' }, 403);
  const r = await guard(env, 'want', { op: 'want', id: b.id, k: b.k, v: await sha(b.v + '|' + b.id + '|' + salt(env)) });
  return r ? json({ ok: true, k: b.k, n: r.n }) : json({ error: '投票暫時不能用，等一下再試' }, 503);
}
// ---------- 2027-01-02 年度大賞和金馬桶獎：GET /api/award?id=2026-pop 看票數、POST {id,c 獎項,k 選項,v} 投票 ----------
// 選項和投票日期看網站的 awards/aw.json（只列開放投票的屆別），截止日過了（台北時間）就不收。票數在 Guard（不寫 KV），結算由後台寫回資料。
let AWARDS = { at: 0, l: null };
async function awardList() {
  if (AWARDS.l && Date.now() - AWARDS.at < 300e3) return AWARDS.l;
  const r = await fetch('https://luoluo1030.github.io/fifth_wheel_v2/awards/aw.json', { signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error('aw.json ' + r.status);
  const l = await r.json(); if (!Array.isArray(l)) throw new Error('aw.json 格式不對');
  AWARDS = { at: Date.now(), l }; return l;
}
const AWID = /^20\d\d-(pop|gold)$/;
async function award(req, env, u) {
  if (req.method === 'GET') {
    const id = u.searchParams.get('id') || ''; if (!AWID.test(id)) return json({ error: '格式不對' }, 400);
    const n = await guard(env, 'award', { op: 'awards', id }); return n ? json({ n }, 200, { 'Cache-Control': 'max-age=10' }) : json({ error: '投票暫時不能用' }, 503);
  }
  if (req.method !== 'POST') return json({ error: 'not found' }, 404);
  let b; try { b = await req.json(); } catch (e) { return json({ error: '格式不對' }, 400); }
  if (!AWID.test(b?.id || '') || !/^[a-z]{1,12}$/.test(b.c || '') || !/^[a-z0-9]{1,24}$/.test(b.k || '') || !/^[a-z0-9]{16,40}$/.test(b.v || '')) return json({ error: '格式不對' }, 400);
  if (await limited(req, env, 'award', 30)) return json({ error: '投太快了，10 分鐘後再試' }, 429); // 一屆最多 8 個獎，留改票的空間
  let l; try { l = await awardList(); } catch (e) { return json({ error: '投票暫時不能用，等一下再試' }, 503); }
  const a = l.find(x => x && x.id === b.id), d = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  if (!a || (a.from && d < a.from) || !a.to || d > a.to) return json({ error: '現在不在投票期間' }, 403);
  if (!Object.hasOwn(a.c || {}, b.c) || !a.c[b.c].includes(b.k)) return json({ error: '沒有這個選項，重新整理再試' }, 400);
  const r = await guard(env, 'award', { op: 'award', id: b.id, c: b.c, k: b.k, v: await sha(b.v + '|' + b.id + '|' + b.c + '|' + salt(env)) });
  return r ? json({ ok: true, k: b.k, n: r.n }) : json({ error: '投票暫時不能用，等一下再試' }, 503);
}
// ---------- 2026-12-31 直播抽選台：遙控端寫、直播畫面讀 ----------
// 公開只給 s（盲抽還沒揭曉時，網頁不會把答案放進 s）；p 是遙控端接手用的完整場次，要有密碼才拿得到。
async function stage(req, env) {
  if (req.method === 'GET') { const o = await guard(env, 'stage', { op: 'stage' }); return o ? json({ rev: o.rev, s: o.s }, 200, { 'Cache-Control': 'no-store' }) : json({ error: '暫時不能用' }, 503); }
  if (req.method !== 'POST') return json({ error: 'not found' }, 404);
  if (!(await roleOf(req, env))) return json({ error: 'unauthorized' }, 401);
  const t = await req.text(); if (t.length > 90000) return json({ error: '內容太大' }, 413);
  let b; try { b = JSON.parse(t); } catch (e) { return json({ error: 'bad json' }, 400); }
  const obj = v => v === null || (typeof v === 'object' && !Array.isArray(v));
  if (b?.op === 'put' && !(Number.isInteger(b.rev) && obj(b.s) && obj(b.p))) return json({ error: '格式不對' }, 400);
  if (b?.op !== 'put' && b?.op !== 'get') return json({ error: '格式不對' }, 400);
  const o = await guard(env, 'stage', b.op === 'put' ? { op: 'stage', put: { rev: b.rev, s: b.s, p: b.p } } : { op: 'stage' });
  if (!o) return json({ error: '暫時不能用' }, 503);
  const { conflict, ...x } = o; return json(x, conflict ? 409 : 200, { 'Cache-Control': 'no-store' });
}
async function vote(req, env, u) {
  const P = cleanPoll(await env.LIVE.get('vote', 'json'));
  const hist = (await env.LIVE.get('votehist', 'json')) || [];
  if (u.pathname === '/api/vote' && req.method === 'GET') {
    if (!P.id) return json({ poll: null, hist: hist.slice(0, 6) }, 200, { 'Cache-Control': 'max-age=10' });
    return json({ poll: pubPoll(P, await voteCount(env, P.id)), hist: hist.slice(0, 6) }, 200, { 'Cache-Control': 'max-age=10' });
  }
  if (u.pathname === '/api/vote' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return json({ error: '格式不對' }, 400); }
    if (String(b.website || '').trim()) return json({ ok: true });
    if (!voteOpen(P) || b.id !== P.id) return json({ error: '這個投票目前沒有開放' }, 403);
    const o = P.opts.find(x => x.k === b.k); if (!o) return json({ error: '沒有這個選項' }, 400);
    if (await limited(req, env, 'vote', 10)) return json({ error: '投太快了，10 分鐘後再試' }, 429);
    // 一台裝置一票：用瀏覽器自己產生的隨機代號（不是 IP，避免同一個網路的人互相蓋掉）；灌票靠上面的 IP 限流擋
    const vid = /^[a-z0-9]{16,40}$/.test(b.v || '') ? b.v : 'ip:' + (req.headers.get('CF-Connecting-IP') || 'x');
    const key = 'vt:' + P.id + ':' + (await sha(vid + '|' + P.id + '|' + salt(env)));
    const old = (await env.LIVE.getWithMetadata(key)).metadata?.k || '';
    const n = await voteCount(env, P.id);
    if (old !== o.k) {
      await env.LIVE.put(key, '1', { metadata: { k: o.k }, expirationTtl: 86400 * 400 });
      if (old && n[old]) n[old]--;
      n[o.k] = (n[o.k] || 0) + 1;
      const c = (await env.LIVE.get('vc:' + P.id, 'json')) || {};
      await env.LIVE.put('vc:' + P.id, JSON.stringify({ at: c.at || Date.now(), n }));
    }
    return json({ ok: true, k: o.k, changed: !!old && old !== o.k, poll: pubPoll(P, n) });
  }
  if (u.pathname !== '/api/vote/admin' || req.method !== 'POST') return json({ error: 'not found' }, 404);
  if ((await roleOf(req, env)) !== 'admin') return json({ error: 'unauthorized' }, 401);
  let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
  if (b.op === 'set') {
    const p = cleanPoll(b.poll);
    if (!p.id) return json({ error: '投票代號只能用小寫英數和 -' }, 400);
    if (!p.title) return json({ error: '請寫投票標題' }, 400);
    if (p.opts.length < 2) return json({ error: '至少要 2 個選項' }, 400);
    if (new Set(p.opts.map(o => o.k)).size !== p.opts.length) return json({ error: '選項代號重複' }, 400);
    if (P.id && P.id !== p.id && !b.force) return json({ error: '還有一個投票沒結算，請先按「結算並封存」' }, 409);
    if (P.id !== p.id && hist.some(h => h.id === p.id)) return json({ error: '這個代號以前用過了，請換一個（例如 ' + p.id + '-2）' }, 409);
    await env.LIVE.put('vote', JSON.stringify(p));
    return json({ poll: pubPoll(p, await voteCount(env, p.id)), hist });
  }
  if (b.op === 'close') {
    if (!P.id) return json({ error: '目前沒有投票' }, 400);
    const n = await voteCount(env, P.id, true);
    const done = { ...pubPoll(P, n), open: false, end: TPE() };
    const h = [done, ...hist.filter(x => x.id !== P.id)].slice(0, 24);
    await env.LIVE.put('votehist', JSON.stringify(h));
    await env.LIVE.delete('vote');
    return json({ poll: null, hist: h });
  }
  if (b.op === 'get' || b.op === 'recount') return json({ poll: P.id ? { ...pubPoll(P, await voteCount(env, P.id, b.op === 'recount')), open0: P.open } : null, hist });
  return json({ error: 'unknown op' }, 400);
}

// ---------- 2026-12-19 🎨 像素塗鴉板（博物館遊戲 2F 創作工坊）：GET/POST /api/doodle（公開）、POST /api/doodle/admin（管理員審核） ----------
// 投稿先存成「待審」ddp:<id>（不公開，60 天沒審自動消失），管理員核准後才搬進觀眾創作牆「ddwall」（最多 60 張，新的在前）。
// 圖只存色票編號：16×16 或 32×32 格，每格一個 0～f 的字元，對應 DD_PAL；不存 IP。
// 防洗版（Guard 計數）：同一台裝置（瀏覽器隨機代號）10 分鐘 1 張、同一 IP 10 分鐘 3 張、每天 10 張；待審滿 200 張就先暫停收件。
const DD_PAL = ['#f4f4f4', '#1a1c2c', '#5d275d', '#b13e53', '#ef7d57', '#ffcd75', '#a7f070', '#38b764',
  '#257179', '#29366f', '#3b5dc9', '#41a6f6', '#73eff7', '#94b0c2', '#566c86', '#333c57'];
const DD_MAX_WALL = 60, DD_MAX_PEND = 200;
const ddId = v => /^[a-z0-9]{6,20}$/.test(v || '') ? v : '';
const ddTxt = (v, n) => str(String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim(), n);
const ddLimit = overLimit;
async function ddPending(env) {
  const out = []; let cursor;
  for (let i = 0; i < 5; i++) {
    const l = await env.LIVE.list({ prefix: 'ddp:', cursor });
    for (const k of l.keys) { const v = await env.LIVE.get(k.name, 'json'); if (v) out.push(v); }
    if (l.list_complete) break; cursor = l.cursor;
  }
  return out.sort((a, b) => b.at - a.at);
}
async function doodle(req, env, u) {
  const wall = (await env.LIVE.get('ddwall', 'json')) || [];
  if (u.pathname === '/api/doodle' && req.method === 'GET')
    return json({ pal: DD_PAL, wall }, 200, { 'Cache-Control': 'max-age=30' });
  if (u.pathname === '/api/doodle' && req.method === 'POST') {
    let b; try { b = await req.json(); } catch (e) { return json({ error: '格式不對' }, 400); }
    if (String(b.website || '').trim()) return json({ ok: true });
    const w = b.w === 32 ? 32 : b.w === 16 ? 16 : 0;
    const px = String(b.px || '');
    if (!w || !new RegExp('^[0-9a-f]{' + (w * w) + '}$').test(px)) return json({ error: '畫布格式不對' }, 400);
    if (px.replace(/0/g, '').length < 6) return json({ error: '再多畫幾筆吧！' }, 400);
    const ip = req.headers.get('CF-Connecting-IP') || 'x';
    const dev = /^[a-z0-9]{16,40}$/.test(b.v || '') ? b.v : 'ip:' + ip;
    if (await ddLimit(env, 'dddev', dev, 1, 600)) return json({ error: '每 10 分鐘可以投一張，休息一下再來' }, 429);
    if (await ddLimit(env, 'ddip', ip, 3, 600)) return json({ error: '投稿太快了，10 分鐘後再試' }, 429);
    if (await ddLimit(env, 'ddday', ip, 10, 86400)) return json({ error: '今天已經投了很多張，明天再來' }, 429);
    const l = await env.LIVE.list({ prefix: 'ddp:', limit: DD_MAX_PEND });
    if (l.keys.length >= DD_MAX_PEND) return json({ error: '待審的作品太多了，館員審完再開放投稿' }, 503);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const it = { id, w, px, nick: ddTxt(b.nick, 12) || '匿名訪客', t: ddTxt(b.t, 20), at: Date.now() };
    await env.LIVE.put('ddp:' + id, JSON.stringify(it), { expirationTtl: 86400 * 60 });
    return json({ ok: true, id });
  }
  if (u.pathname !== '/api/doodle/admin' || req.method !== 'POST') return json({ error: 'not found' }, 404);
  if ((await roleOf(req, env)) !== 'admin') return json({ error: 'unauthorized' }, 401);
  let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
  if (b.op === 'count')  // 後台總覽用：只數待審幾張，不讀內容
    return json({ pend: (await env.LIVE.list({ prefix: 'ddp:', limit: DD_MAX_PEND + 50 })).keys.length });
  const id = ddId(b.id);
  if (b.op === 'ok' || b.op === 'no') {
    const k = 'ddp:' + id, it = id && await env.LIVE.get(k, 'json');
    if (!it) return json({ error: '找不到這張（可能已經審過了）' }, 404);
    if (b.op === 'ok') {
      const nw = [{ ...it, nick: ddTxt(b.nick ?? it.nick, 12) || '匿名訪客', t: ddTxt(b.t ?? it.t, 20), ok: Date.now() }, ...wall.filter(x => x.id !== id)].slice(0, DD_MAX_WALL);
      await env.LIVE.put('ddwall', JSON.stringify(nw));
    }
    await env.LIVE.delete(k);
  } else if (b.op === 'del') {
    if (!wall.some(x => x.id === id)) return json({ error: '牆上沒有這張' }, 404);
    await env.LIVE.put('ddwall', JSON.stringify(wall.filter(x => x.id !== id)));
  } else if (b.op !== 'list') return json({ error: 'unknown op' }, 400);
  return json({ pal: DD_PAL, pend: await ddPending(env), wall: (await env.LIVE.get('ddwall', 'json')) || [] });
}

/* ---------- 💝 特別感謝：Twitch 訂閱者名單 ----------
   需要秘密 TWITCH_CLIENT_ID、TWITCH_CLIENT_SECRET（Twitch 開發者應用程式；OAuth 重新導向網址要加 <這支 Worker>/tw/cb）。
   兩位成員各自打開 /tw/login?who=l（珞珞）或 ?who=n（諾琳）登入一次，授權「channel:read:subscriptions」，
   Worker 把續期憑證存在 KV「subtok:<l|n>」（不用再貼到 Cloudflare）。
   公開：GET /api/subs（訂閱者顯示名稱、Tier、贈訂者；每 5 分鐘最多向 Twitch 抓一次，名單有變才寫 KV「subs」）
   管理：POST /api/subs/admin（GitHub 登入或 ADMIN_TOKEN）op=status｜hide（不公開名單）｜refresh
   不公開名單（KV「subhide」）：觀眾說不想上榜，就把他的 Twitch 帳號（login）或顯示名稱加進去，前台和 OBS 都不會出現。 */
const TW_CH = { l: 'luoluo1030', n: 'noreen_cani' };
const TW_WHO = w => ({ luo: 'l', nor: 'n', l: 'l', n: 'n' })[String(w || '').toLowerCase()] || '';
const SUB_TTL = 300e3;
const twMem = { tok: {}, subs: null, at: 0, p: null };
const html = (t, b, s = 200) => new Response(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><body style="font:18px/1.7 system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 18px"><h1 style="font-size:24px">${t}</h1>${b}</body>`, { status: s, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
const hEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
async function twToken(env, params) {
  const r = await fetch('https://id.twitch.tv/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: env.TWITCH_CLIENT_ID, client_secret: env.TWITCH_CLIENT_SECRET, ...params }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(j.message || ('Twitch 換憑證失敗（' + r.status + '）'));
  return j;
}
const helix = async (path, tok, env) => {
  const r = await fetch('https://api.twitch.tv/helix/' + path, { headers: { Authorization: 'Bearer ' + tok, 'Client-Id': env.TWITCH_CLIENT_ID } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.message || ('Twitch API ' + r.status)); e.status = r.status; throw e; }
  return j;
};
// 拿某一位的 access token：記憶體有就用，沒有就用 KV 的續期憑證換新的（續期憑證有變才寫回 KV）
async function twAccess(env, w, force) {
  const m = twMem.tok[w];
  if (!force && m && m.exp > Date.now() + 60e3) return m;
  const s = await env.LIVE.get('subtok:' + w, 'json');
  if (!s || !s.r) throw new Error('還沒連結 Twitch');
  let j;
  try { j = await twToken(env, { grant_type: 'refresh_token', refresh_token: s.r }); }
  catch (e) { throw new Error('Twitch 授權失效，請重新連結（' + e.message + '）'); }
  if (j.refresh_token && j.refresh_token !== s.r) await env.LIVE.put('subtok:' + w, JSON.stringify({ ...s, r: j.refresh_token }));
  return (twMem.tok[w] = { a: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: s.uid, login: s.login });
}
async function twSubs(env, w) {
  let t = await twAccess(env, w);
  const all = []; let after = '';
  for (let i = 0; i < 30; i++) {
    let j;
    try { j = await helix('subscriptions?first=100&broadcaster_id=' + t.uid + (after ? '&after=' + encodeURIComponent(after) : ''), t.a, env); }
    catch (e) { if (e.status === 401 && i === 0) { t = await twAccess(env, w, true); i--; continue; } throw e; }
    all.push(...(j.data || []));
    after = j.pagination?.cursor || '';
    if (!after || !(j.data || []).length) break;
  }
  return { t, all };
}
async function subHide(env) {
  const l = await env.LIVE.get('subhide', 'json');
  return Array.isArray(l) ? l.filter(x => typeof x === 'string' && x).slice(0, 500) : [];
}
// 整理名單存進 KV（等級和份數只留在這裡，對外由 pubSubs 拿掉）；排除頻道主自己和不公開名單
function subPack(all, t, hide) {
  const H = new Set(hide.map(x => x.toLowerCase().replace(/^@/, '')));
  const hid = x => H.has(String(x.user_login || '').toLowerCase()) || H.has(String(x.user_name || '').toLowerCase());
  const T = { 3: [], 2: [], 1: [] }, G = {}; let anon = 0;
  for (const x of all) {
    if (x.user_id === t.uid) continue;
    if (!hid(x)) T[({ '3000': 3, '2000': 2 })[x.tier] || 1].push(str(x.user_name || x.user_login, 40));
    if (x.is_gift && x.gifter_id && x.gifter_id !== t.uid) {
      const gl = String(x.gifter_login || '').toLowerCase();
      if (gl === 'ananonymousgifter') anon++;
      else if (!H.has(gl) && !H.has(String(x.gifter_name || '').toLowerCase())) { const k = str(x.gifter_name || x.gifter_login, 40); G[k] = (G[k] || 0) + 1; }
    }
  }
  const cmp = (a, b) => a.localeCompare(b, 'zh-Hant', { sensitivity: 'base' });
  for (const k in T) T[k].sort(cmp);
  return { ok: true, n: T[3].length + T[2].length + T[1].length, t: T, g: Object.entries(G).map(([n, c]) => ({ n, c })).sort((a, b) => b.c - a.c || cmp(a.n, b.n)), anon };
}
async function subsFresh(env) {
  const hide = await subHide(env);
  const old = (await env.LIVE.get('subs', 'json')) || { ch: {} };
  const out = { at: Date.now(), ch: {} };
  for (const w of Object.keys(TW_CH)) {
    try { const { t, all } = await twSubs(env, w); out.ch[w] = subPack(all, t, hide); }
    catch (e) {
      // 抓不到就沿用上次成功的名單，另外標記錯誤（後台看得到）
      out.ch[w] = old.ch?.[w]?.ok ? { ...old.ch[w], stale: true } : { ok: false, n: 0, t: { 3: [], 2: [], 1: [] }, g: [], anon: 0 };
      out.ch[w].err = str(e.message, 200);
    }
  }
  const sig = JSON.stringify(out.ch);
  if (sig !== JSON.stringify(old.ch) || Date.now() - (old.at || 0) > 6 * 3600e3) await env.LIVE.put('subs', JSON.stringify(out));
  else out.at = Date.now();
  return out;
}
async function subsGet(env, force) {
  if (!env.TWITCH_CLIENT_ID || !env.TWITCH_CLIENT_SECRET) return { at: 0, off: true, ch: {} };
  if (!force && twMem.subs && Date.now() - twMem.at < SUB_TTL) return twMem.subs;
  if (!twMem.p) twMem.p = subsFresh(env).then(r => { twMem.subs = r; twMem.at = Date.now(); return r; }).finally(() => { twMem.p = null; });
  try { return await twMem.p; }
  catch (e) { return (await env.LIVE.get('subs', 'json')) || { at: 0, ch: {} }; }
}
// 對外只給名字（2026-12-22）：訂閱等級、贈訂份數不公開；重新排成一份照筆畫的名單，看順序也猜不出等級
const byName = (a, b) => a.localeCompare(b, 'zh-Hant', { sensitivity: 'base' });
const pubSubs = s => ({ at: s.at || 0, off: !!s.off, ch: Object.fromEntries(Object.entries(s.ch || {}).map(([w, c]) => [w, { ok: !!c.ok, n: c.n || 0, l: Object.values(c.t || {}).flat().sort(byName), g: (c.g || []).map(x => x.n).sort(byName), anon: !!c.anon }])) });
async function subs(req, env, u) {
  const base = u.origin, cb = base + '/tw/cb';
  if (u.pathname === '/tw/login') {
    const w = TW_WHO(u.searchParams.get('who'));
    if (!env.TWITCH_CLIENT_ID || !env.TWITCH_CLIENT_SECRET) return html('還沒設定 Twitch', '<p>Worker 還沒有 TWITCH_CLIENT_ID／TWITCH_CLIENT_SECRET。</p>', 500);
    if (!w) return html('要連結誰的頻道？', `<p><a href="?who=l">珞珞（${TW_CH.l}）</a>　｜　<a href="?who=n">諾琳（${TW_CH.n}）</a></p>`);
    if (await limited(req, env, 'tw', 10)) return html('開太多次了', '<p>請等 10 分鐘再打開一次連結。</p>', 429);
    const st = w + '.' + crypto.randomUUID().replace(/-/g, '');
    // 記在 Guard，不寫 KV（這個網址誰都能開，KV 一天只有 1,000 次寫入）；Guard 不能用時才退回 KV
    if (!(await guard(env, 'tw', { op: 'hit', k: 'twst:' + st, max: 1, exp: Date.now() + 600e3 }))) await env.LIVE.put('twst:' + st, '1', { expirationTtl: 600 });
    const q = new URLSearchParams({ response_type: 'code', client_id: env.TWITCH_CLIENT_ID, redirect_uri: cb, scope: 'channel:read:subscriptions', state: st, force_verify: 'true' });
    return Response.redirect('https://id.twitch.tv/oauth2/authorize?' + q, 302);
  }
  if (u.pathname === '/tw/cb') {
    const st = u.searchParams.get('state') || '', code = u.searchParams.get('code') || '';
    const w = TW_WHO(st.split('.')[0]);
    if (u.searchParams.get('error')) return html('沒有完成授權', '<p>你在 Twitch 按了取消，名單不會更新。需要的話再打開一次連結就好。</p>', 400);
    let good = false;
    if (w && code && /^[ln]\.[0-9a-f]{32}$/.test(st)) {
      good = !!(await guard(env, 'tw', { op: 'take', k: 'twst:' + st }))?.ok;
      if (!good && (await env.LIVE.get('twst:' + st))) { good = true; await env.LIVE.delete('twst:' + st); } // 備援時存的
    }
    if (!good) return html('連結過期了', '<p>請重新打開連結網址再試一次。</p>', 400);
    try {
      const j = await twToken(env, { grant_type: 'authorization_code', code, redirect_uri: cb });
      const me = (await helix('users', j.access_token, env)).data?.[0] || {};
      if (String(me.login || '').toLowerCase() !== TW_CH[w])
        return html('登入的帳號不對', `<p>你現在登入的是 <b>${hEsc(me.login)}</b>，這個連結要用 <b>${TW_CH[w]}</b> 登入。</p><p>請先到 twitch.tv 登出，或換一個瀏覽器，再打開一次連結。</p>`, 400);
      await env.LIVE.put('subtok:' + w, JSON.stringify({ r: j.refresh_token, uid: me.id, login: me.login, at: Date.now() }));
      twMem.tok[w] = { a: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: me.id, login: me.login };
      twMem.at = 0;
      return html('✅ 已連結 ' + hEsc(me.display_name || me.login), '<p>網站「💝 特別感謝」的訂閱名單會在幾分鐘內出現，之後每 5 分鐘自動更新。這個分頁可以關掉了。</p>');
    } catch (e) { return html('連結失敗', '<p>' + hEsc(e.message) + '</p><p>請確認 Twitch 開發者後台的 OAuth 重新導向網址有加上：<br><code>' + hEsc(cb) + '</code></p>', 500); }
  }
  if (u.pathname === '/api/subs' && req.method === 'GET') return json(pubSubs(await subsGet(env)), 200, { 'Cache-Control': 'max-age=60' });
  if (u.pathname === '/api/subs/admin' && req.method === 'POST') {
    if ((await roleOf(req, env)) !== 'admin') return json({ error: 'unauthorized' }, 401);
    let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
    if (b.op === 'hide') {
      const l = [...new Set((Array.isArray(b.list) ? b.list : []).map(x => str(x, 40).trim().replace(/^@/, '')).filter(Boolean))].slice(0, 500);
      await env.LIVE.put('subhide', JSON.stringify(l));
    }
    const s = await subsGet(env, b.op === 'hide' || b.op === 'refresh');
    const st = {};
    for (const w of Object.keys(TW_CH)) {
      const k = await env.LIVE.get('subtok:' + w, 'json'); const c = s.ch?.[w] || {};
      st[w] = { ch: TW_CH[w], linked: !!k?.r, login: k?.login || '', since: k?.at || 0, n: c.n || 0, err: c.err || '', stale: !!c.stale, url: base + '/tw/login?who=' + w };
    }
    return json({ off: !!s.off, at: s.at || 0, cb, st, hide: await subHide(env) });
  }
  return json({ error: 'not found' }, 404);
}

/* ---------- 🏛 博物館匿名使用統計（2026-12-22） ----------
   遊戲離開或切到背景時送一次 {e:[事件], m:分鐘}（text/plain，不會多一次預檢請求）。只加總每天的次數，分不出是誰，也串不起同一個人的紀錄。
   open 打開、play 走到第二間、mob 用手機玩、room:<房間>、chest 開寶箱、ticket 下載門票、doodle 投稿塗鴉、min 遊玩分鐘。
   只存在 Guard；沒有 Guard 就不記，不寫 KV。 */
const MU_EV = /^(open|play|mob|chest|ticket|doodle|room:[a-z][a-z0-9]{0,19})$/;
async function museum(req, env) {
  if (req.method === 'GET') {
    if ((await roleOf(req, env)) !== 'admin') return json({ error: 'unauthorized' }, 401);
    const day = await guard(env, 'mu', { op: 'mustats' });
    return day ? json({ day }, 200, { 'Cache-Control': 'no-store' }) : json({ error: '計數器暫時讀不到' }, 503);
  }
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const t = await req.text(); if (t.length > 2000) return json({ error: 'too long' }, 413);
  let b; try { b = JSON.parse(t); } catch (e) { return json({ error: 'bad json' }, 400); }
  const e = [...new Set((Array.isArray(b?.e) ? b.e : []).filter(x => typeof x === 'string' && MU_EV.test(x)))].slice(0, 30);
  const m = Math.max(0, Math.min(120, parseInt(b?.m) || 0));
  if (!e.length && !m) return json({ error: 'empty' }, 400);
  if (await limited(req, env, 'mu', 30)) return json({ ok: false }, 429);
  await guard(env, 'mu', { op: 'mu', d: TPE(), e, m });
  return json({ ok: true });
}

// ---- 投稿轉送 ----
// 網頁直接送 Google 表單時看不到結果（失敗也會顯示收到），所以由這裡代送，再把結果告訴網頁。
// 要和前台資料行 const FORMS= 一樣；後台改了表單而這裡還沒跟上時，回 fallback，網頁會改用原本的直接送出
const GFORM = {
  wish: { id: '1FAIpQLSfIQRW7N15DR9feF2yYvRF_KjAXLJMHnPuU08tb1877pwlgNg', need: ['n', 'to'],
    f: { n: ['entry.37841017', 80], to: ['entry.396864526', 10], u: ['entry.884677392', 300], why: ['entry.733117326', 500], nick: ['entry.1358191768', 40] } },
  song: { id: '1FAIpQLSesvfJm7nAGITA9P9nb7tYiS-gS4V_grXixQEUHvDm9aEtybQ', need: ['t', 'a'],
    f: { t: ['entry.52225399', 80], a: ['entry.369955110', 80], why: ['entry.881849212', 500], nick: ['entry.2074841981', 40] } },
};
async function form(req, env) {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  const raw = await req.text(); if (raw.length > 8000) return json({ error: '內容太長了' }, 413);
  let b; try { b = JSON.parse(raw); } catch (e) { return json({ error: '格式不對' }, 400); }
  if (!b || typeof b !== 'object') return json({ error: '格式不對' }, 400);
  if (String(b.website || '').trim()) return json({ ok: true });  // 機器人填了隱藏欄位：假裝成功
  const G = b.k === 'song' ? GFORM.song : b.k === 'wish' || b.k === 'kuso' ? GFORM.wish : null;
  if (!G) return json({ error: '沒有這個表單' }, 400);
  const c = b.c && typeof b.c === 'object' ? b.c : {}, cf = c.f && typeof c.f === 'object' ? c.f : {};
  if (c.a !== `https://docs.google.com/forms/d/e/${G.id}/formResponse` || Object.keys(cf).length !== Object.keys(G.f).length || Object.keys(G.f).some(x => cf[x] !== G.f[x][0]))
    return json({ fallback: true, error: '表單換過了' }, 409);
  const v = b.v && typeof b.v === 'object' ? b.v : {}, body = new URLSearchParams();
  for (const [x, [entry, max]] of Object.entries(G.f)) {
    const t = typeof v[x] === 'string' ? v[x].replace(/\r\n?/g, '\n').trim() : '';
    if (!t && G.need.includes(x)) return json({ error: '請填寫必填欄位' }, 400);
    if (t.length > max) return json({ error: '內容太長了' }, 400);
    if (x === 'u' && t && !/^https?:\/\/\S+$/.test(t)) return json({ error: '連結要是 http:// 或 https:// 開頭' }, 400);
    if (x === 'to' && !['珞珞', '諾琳', '伍輪全員'].includes(t)) return json({ error: '請選擇推薦給誰' }, 400);
    if (t) body.set(entry, t);
  }
  if (await limited(req, env, 'form', 5)) return json({ error: '送太快了，10 分鐘後再試' }, 429);
  try {
    const r = await fetch(c.a, { method: 'POST', body, signal: AbortSignal.timeout(10000) });
    const t = await r.text();
    if (/\/closedform/.test(r.url)) return json({ error: '表單目前沒有開放' }, 403);
    // 沒收到時 Google 會回 400，或再給一次同一張表單
    if (r.status === 400 || (r.ok && /<form[^>]+action="[^"]*\/formResponse/i.test(t))) return json({ error: 'Google 表單沒有收下，請檢查內容再送一次' }, 422);
    if (r.ok && (!r.url || new URL(r.url).hostname === 'docs.google.com')) return json({ ok: true });
    console.warn('Google 表單回應', r.status);
  } catch (e) { console.warn('Google 表單連不上', String(e.message || e)); }
  return json({ fallback: true, error: 'Google 表單暫時連不上' }, 502);
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.pathname.startsWith('/gh/')) { const r = await ghAuth(req, env, u); if (r) return r; }
    if (u.pathname.startsWith('/tw/') && req.method === 'GET') return subs(req, env, u);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (u.pathname.startsWith('/go/') && req.method === 'GET') return go(req, env, ctx, slug(u.pathname.slice(4).replace(/\/$/, '').toLowerCase()));
    if (u.pathname === '/api/steam' && req.method === 'GET') {
      const m = String(u.searchParams.get('id') || '').match(/(?:app\/)?(\d{1,10})/);
      if (!m) return json({ error: '請給 Steam 網址或 AppID' }, 400);
      try { return json(await steam(m[1], ctx), 200, { 'Cache-Control': 'max-age=3600' }); }
      catch (e) { return json({ error: 'Steam 暫時連不上，請稍後再試' }, 502); }
    }
    if (u.pathname.startsWith('/api/ask')) return ask(req, env, u);
    if (u.pathname === '/api/want') return want(req, env);
    if (u.pathname === '/api/award') return award(req, env, u);
    if (u.pathname === '/api/stage') return stage(req, env);
    if (u.pathname.startsWith('/api/vote')) return vote(req, env, u);
    if (u.pathname.startsWith('/api/doodle')) return doodle(req, env, u);
    if (u.pathname.startsWith('/api/subs')) return subs(req, env, u);
    if (u.pathname === '/api/err') return errs(req, env);
    if (u.pathname === '/api/mu') return museum(req, env);
    if (u.pathname === '/api/form') return form(req, env);
    if (u.pathname === '/api/go') {
      if ((await roleOf(req, env)) !== 'admin') return json({ error: 'unauthorized' }, 401);
      const links = (await env.LIVE.get('go', 'json')) || {};
      if (req.method === 'POST') {
        let b; try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
        const c = slug(String(b.c || '').toLowerCase());
        if (!c) return json({ error: '短網址代號只能用小寫英數和 -' }, 400);
        if (b.del) delete links[c];
        else if (/^https:\/\/\S+$/.test(b.to || '')) links[c] = { to: str(b.to, 500), note: str(b.note, 60) };
        else return json({ error: '目的地要是 https 網址' }, 400);
        if (Object.keys(links).length > 100) return json({ error: '最多 100 個短網址' }, 400);
        await env.LIVE.put('go', JSON.stringify(links));
      }
      const out = {}, cs = Object.keys(links), g = await guard(env, 'go', { op: 'stats', cs });
      for (const c of cs) out[c] = { ...links[c], stats: g?.[c] || (await env.LIVE.get('goc:' + c, 'json')) || { total: 0, src: {}, day: {} } };
      return json(out);
    }
    if (u.pathname !== '/api/live') return json({ error: 'not found' }, 404);

    if (req.method === 'GET') return json(await load(env), 200, { 'Cache-Control': 'max-age=5' });
    if (req.method !== 'POST') return json({ error: 'method' }, 405);

    const role = await roleOf(req, env);
    if (!role) return json({ error: 'unauthorized' }, 401);

    let b;
    try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
    const s = await load(env);
    if (b.op === 'inc') {
      const c = s.counters.find(x => x.id === b.id);
      if (!c) return json({ error: 'no counter' }, 400);
      c.n = Math.max(0, c.n + (b.d === -1 ? -1 : 1));
    } else if (b.op === 'add') {  // 計數器連按合併後一次送來的累計值
      const c = s.counters.find(x => x.id === b.id);
      if (!c) return json({ error: 'no counter' }, 400);
      c.n = Math.max(0, c.n + Math.max(-100, Math.min(100, parseInt(b.n) || 0)));
    } else if (b.op === 'cell') {
      const c = s.bingo.cells[parseInt(b.i)];
      if (!c) return json({ error: 'no cell' }, 400);
      c.on = !c.on;
    } else if (b.op === 'set' && role === 'admin') {
      for (const k of ['recharge_mode', 'counters', 'bingo']) if (b.patch && k in b.patch) s[k] = b.patch[k];
    } else {
      return json({ error: 'forbidden' }, 403);
    }
    s.at = Date.now();
    const out = clean(s);
    await env.LIVE.put('state', JSON.stringify(out));
    return json(out);
  },
};
