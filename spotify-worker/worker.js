// 伍輪 Spotify 正在聽：Cloudflare Worker（直接貼到 Cloudflare 後台）
// 需要的秘密變數：CLIENT_ID、CLIENT_SECRET、RT_LUO、RT_NOR（後兩個授權後才有）
// shortcut: refresh token 放在 Worker 秘密變數，不用 KV；Spotify 換發新 token 時要手動重貼一次
// 每位成員都要加進 Spotify Developer App 的 User Management，不然讀不到播放資料（會在 err 顯示 spotify:403）
const WHO = { luo: '珞珞', nor: '諾琳' };
const SCOPE = 'user-read-currently-playing user-read-recently-played';
const cors = { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json; charset=utf-8' };

async function token(env, body) {
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + btoa(env.CLIENT_ID + ':' + env.CLIENT_SECRET), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body),
  });
  return r.json();
}
const trk = t => t && { name: t.name, artist: (t.artists || []).map(a => a.name).join('、'), album: t.album?.name, img: t.album?.images?.[1]?.url || t.album?.images?.[0]?.url, url: t.external_urls?.spotify };

// 2026-12-19：workers.dev 上 Cache API 沒作用，改用記憶體快取（同一台 Cloudflare 機器內共用）
// - 登入憑證（access token）記到過期前 1 分鐘，不再每次都換
// - 整包結果記 10 秒；Spotify 暫時出錯時沿用上一次成功的資料，並在 err 寫原因
const AT = {}, LAST = {};
let MEMO = null;
const TTL = 10000;

async function access(env, key) {
  const c = AT[key];
  if (c && c.exp > Date.now()) return c.at;
  const j = await token(env, { grant_type: 'refresh_token', refresh_token: env['RT_' + key.toUpperCase()] });
  if (!j.access_token) throw new Error('token:' + (j.error || 'fail'));
  AT[key] = { at: j.access_token, exp: Date.now() + ((j.expires_in || 3600) - 60) * 1000 };
  return j.access_token;
}

async function person(env, key) {
  if (!env['RT_' + key.toUpperCase()]) return { who: WHO[key], ok: false };
  try {
    const h = { Authorization: 'Bearer ' + await access(env, key) };
    const [now, rec] = await Promise.all([
      fetch('https://api.spotify.com/v1/me/player/currently-playing', { headers: h }),
      fetch('https://api.spotify.com/v1/me/player/recently-played?limit=10', { headers: h }),
    ]);
    if (now.status === 401 || rec.status === 401) delete AT[key];
    const bad = [now, rec].find(r => r.status !== 200 && r.status !== 204);
    if (bad) throw new Error('spotify:' + bad.status);
    const n = now.status === 200 ? await now.json() : null;
    const r = await rec.json();
    const out = {
      who: WHO[key], ok: true,
      now: n && n.is_playing && n.currently_playing_type === 'track' && n.item ? trk(n.item) : null,
      recent: (r.items || []).map(i => ({ ...trk(i.track), at: i.played_at })),
    };
    LAST[key] = out;
    return out;
  } catch (e) {
    const err = String(e.message || e);
    return LAST[key] ? { ...LAST[key], stale: true, err } : { who: WHO[key], ok: true, now: null, recent: [], err };
  }
}

async function data(env) {
  if (MEMO && Date.now() - MEMO.at < TTL) return MEMO;
  const people = await Promise.all(Object.keys(WHO).map(k => person(env, k)));
  return (MEMO = { at: Date.now(), people });
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    const cb = u.origin + '/callback';
    if (u.pathname === '/login') {
      const q = new URLSearchParams({ client_id: env.CLIENT_ID, response_type: 'code', redirect_uri: cb, scope: SCOPE, state: u.searchParams.get('who') || 'luo' });
      return Response.redirect('https://accounts.spotify.com/authorize?' + q, 302);
    }
    if (u.pathname === '/callback') {
      const j = await token(env, { grant_type: 'authorization_code', code: u.searchParams.get('code') || '', redirect_uri: cb });
      const k = 'RT_' + (u.searchParams.get('state') === 'nor' ? 'NOR' : 'LUO');
      const msg = j.refresh_token
        ? `授權成功！請把下面這串複製到 Cloudflare 的秘密變數 ${k}：\n\n${j.refresh_token}\n\n貼好之後這個頁面就可以關掉了。`
        : '授權失敗：' + JSON.stringify(j);
      return new Response(msg, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    if (u.pathname === '/api') {
      return new Response(JSON.stringify(await data(env)), { headers: { ...cors, 'Cache-Control': 'no-store' } });
    }
    return new Response('伍輪 Spotify 小後端運作中', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  },
};
