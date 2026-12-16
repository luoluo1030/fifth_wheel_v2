// 伍輪直播小工具：Cloudflare Worker（直接貼到 Cloudflare 後台）
// 綁定：KV 命名空間，變數名稱 LIVE
// 秘密變數：ADMIN_TOKEN（管理員，全部都能改）、MOD_TOKEN（選填，Mod 只能按計數器和賓果）
// 公開讀：GET /api/live　　寫入：POST /api/live，標頭 Authorization: Bearer <密碼>
// Phase 6：GET /api/steam?id=<AppID 或商店網址>（公開，有快取）；GET /go/<代號>?s=<來源>（短網址）；GET/POST /api/go（管理員：短網址設定與統計）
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

const roleOf = (req, env) => {
  const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  return env.ADMIN_TOKEN && tok === env.ADMIN_TOKEN ? 'admin' : env.MOD_TOKEN && tok === env.MOD_TOKEN ? 'mod' : '';
};

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (u.pathname.startsWith('/go/') && req.method === 'GET') return go(req, env, ctx, slug(u.pathname.slice(4).replace(/\/$/, '').toLowerCase()));
    if (u.pathname === '/api/steam' && req.method === 'GET') {
      const m = String(u.searchParams.get('id') || '').match(/(?:app\/)?(\d{1,10})/);
      if (!m) return json({ error: '請給 Steam 網址或 AppID' }, 400);
      try { return json(await steam(m[1], ctx), 200, { 'Cache-Control': 'max-age=3600' }); }
      catch (e) { return json({ error: 'Steam 暫時連不上，請稍後再試' }, 502); }
    }
    if (u.pathname === '/api/go') {
      if (roleOf(req, env) !== 'admin') return json({ error: 'unauthorized' }, 401);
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

    const role = roleOf(req, env);
    if (!role) return json({ error: 'unauthorized' }, 401);

    let b;
    try { b = await req.json(); } catch (e) { return json({ error: 'bad json' }, 400); }
    const s = await load(env);
    if (b.op === 'inc') {
      const c = s.counters.find(x => x.id === b.id);
      if (!c) return json({ error: 'no counter' }, 400);
      c.n = Math.max(0, c.n + (b.d === -1 ? -1 : 1));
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
