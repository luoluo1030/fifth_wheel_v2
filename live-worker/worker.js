// 伍輪直播小工具：Cloudflare Worker（直接貼到 Cloudflare 後台）
// 綁定：KV 命名空間，變數名稱 LIVE
// 秘密變數：ADMIN_TOKEN（管理員，全部都能改）、MOD_TOKEN（選填，Mod 只能按計數器和賓果）
// 後台用 GitHub 登入的人（對 DATA_REPO，預設 luoluo1030/fifth_wheel_data 有寫入權限）也算管理員，不用另外輸入密碼
// 公開讀：GET /api/live　　寫入：POST /api/live，標頭 Authorization: Bearer <密碼>
// Phase 6：GET /api/steam?id=<AppID 或商店網址>（公開，有快取）；GET /go/<代號>?s=<來源>（短網址）；GET/POST /api/go（管理員：短網址設定與統計）
// 後台「用 GitHub 登入」：GET /gh/cfg、GET /gh/cb（GitHub 登入後回來）、POST /gh/refresh（續期）
//   需要變數 GH_CLIENT_ID 和秘密 GH_CLIENT_SECRET（GitHub App 的 Client ID／Client secret）；沒設就不會出現登入按鈕
// 每月投票：GET/POST /api/vote（公開：看目前的投票、投票／改票）、POST /api/vote/admin（管理員：設定、結算）
// 匿名提問箱：GET/POST /api/ask（公開：看開放中的箱子、投稿）、GET /api/ask/air（OBS 用：目前上直播的那則）
//   POST /api/ask/admin（要密碼：收件匣、回覆、上直播、箱子設定；DeepL 翻譯也在這裡）
//   選填秘密 DEEPL_API_KEY（DeepL 免費版金鑰，結尾是 :fx）；沒設的話翻譯按鈕會說還沒設定
//   投稿不存 IP：只用雜湊後的值在 Cloudflare 快取裡計數（10 分鐘 3 則），沒有寫進 KV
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
    const k = 'goc:' + c;
    const st = (await env.LIVE.get(k, 'json')) || { total: 0, src: {}, day: {} };
    const day = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
    st.total++; st.src[src] = (st.src[src] || 0) + 1; st.day[day] = (st.day[day] || 0) + 1;
    const days = Object.keys(st.day).sort(); while (days.length > 90) delete st.day[days.shift()];
    const srcs = Object.entries(st.src).sort((a, b) => b[1] - a[1]); if (srcs.length > 50) st.src = Object.fromEntries(srcs.slice(0, 50));
    await env.LIVE.put(k, JSON.stringify(st));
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
// 限流：用 Cloudflare 快取計數（不佔 KV 寫入額度，也不存 IP）
async function limited(req, env, kind = 'askrl', max = 3) {
  const ip = req.headers.get('CF-Connecting-IP') || req.headers.get('X-Forwarded-For') || 'x';
  const slot = Math.floor(Date.now() / 600e3);
  const key = new Request('https://fw-cache.internal/' + kind + '/' + (await sha(ip + '|' + slot + '|' + (env.ADMIN_TOKEN || 'fw'))));
  const cache = caches.default;
  const hit = await cache.match(key);
  const n = hit ? parseInt(await hit.text()) || 0 : 0;
  if (n >= max) return true;
  await cache.put(key, new Response(String(n + 1), { headers: { 'Cache-Control': 'max-age=600' } }));
  return false;
}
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
   每個 IP 每 10 分鐘最多 10 筆（用快取計數）、每天最多寫 300 次 KV；GET /api/err 管理員看最近 7 天 */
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
  const ip = req.headers.get('CF-Connecting-IP') || 'x', slot = Math.floor(Date.now() / 600e3);
  const rk = new Request('https://fw-cache.internal/errrl/' + (await sha(ip + '|' + slot)));
  const hit = await caches.default.match(rk); const n = hit ? parseInt(await hit.text()) || 0 : 0;
  if (n >= 10) return json({ ok: false }, 429);
  await caches.default.put(rk, new Response(String(n + 1), { headers: { 'Cache-Control': 'max-age=600' } }));
  let b; try { b = JSON.parse(await req.text()); } catch (e) { return json({ error: 'bad json' }, 400); }
  const m = str(b.m, 160).replace(/https?:\/\/\S+/g, '<url>'), sf = str(b.s, 60).replace(/[^\w.\-\/]/g, ''), l = Math.max(0, parseInt(b.l) || 0);
  if (!m) return json({ ok: false }, 400);
  const k = 'err:' + TPE();
  const doc = (await env.LIVE.get(k, 'json')) || { total: 0, top: {} };
  if (doc.total >= 300) return json({ ok: true, capped: true });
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
    const key = 'vt:' + P.id + ':' + (await sha(vid + '|' + P.id + '|' + (env.ADMIN_TOKEN || 'fw')));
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

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.pathname.startsWith('/gh/')) { const r = await ghAuth(req, env, u); if (r) return r; }
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (u.pathname.startsWith('/go/') && req.method === 'GET') return go(req, env, ctx, slug(u.pathname.slice(4).replace(/\/$/, '').toLowerCase()));
    if (u.pathname === '/api/steam' && req.method === 'GET') {
      const m = String(u.searchParams.get('id') || '').match(/(?:app\/)?(\d{1,10})/);
      if (!m) return json({ error: '請給 Steam 網址或 AppID' }, 400);
      try { return json(await steam(m[1], ctx), 200, { 'Cache-Control': 'max-age=3600' }); }
      catch (e) { return json({ error: 'Steam 暫時連不上，請稍後再試' }, 502); }
    }
    if (u.pathname.startsWith('/api/ask')) return ask(req, env, u);
    if (u.pathname.startsWith('/api/vote')) return vote(req, env, u);
    if (u.pathname === '/api/err') return errs(req, env);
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
      const out = {};
      for (const c of Object.keys(links)) out[c] = { ...links[c], stats: (await env.LIVE.get('goc:' + c, 'json')) || { total: 0, src: {}, day: {} } };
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
