// 伍輪直播小工具：Cloudflare Worker（直接貼到 Cloudflare 後台）
// 綁定：KV 命名空間，變數名稱 LIVE
// 秘密變數：ADMIN_TOKEN（管理員，全部都能改）、MOD_TOKEN（選填，Mod 只能按計數器和賓果）
// 公開讀：GET /api/live　　寫入：POST /api/live，標頭 Authorization: Bearer <密碼>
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

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (u.pathname !== '/api/live') return json({ error: 'not found' }, 404);

    if (req.method === 'GET') return json(await load(env), 200, { 'Cache-Control': 'max-age=5' });
    if (req.method !== 'POST') return json({ error: 'method' }, 405);

    const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    const role = env.ADMIN_TOKEN && tok === env.ADMIN_TOKEN ? 'admin' : env.MOD_TOKEN && tok === env.MOD_TOKEN ? 'mod' : '';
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
