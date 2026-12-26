// 伍輪 Spotify 正在聽：Cloudflare Worker（直接貼到 Cloudflare 後台）
// 需要的秘密變數：CLIENT_ID、CLIENT_SECRET、RT_LUO、RT_NOR（後兩個授權後才有）
// 授權頁（/login、/callback）平常是關的（2026-12-22）。要重新授權時：
//   1. Cloudflare 後台 → fw-spotify → 設定 → 變數和秘密，新增純文字變數 SETUP，值填 1，按部署
//   2. 打開 /login?who=luo（諾琳用 ?who=nor），同意後按「複製」，貼到秘密變數 RT_LUO（或 RT_NOR）
//   3. 把 SETUP 刪掉再部署，授權頁就關起來了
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
const page = (body, status = 200) => new Response('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>伍輪 Spotify</title><body style="font:16px/1.7 system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 16px">' + body, {
  status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const trk = t => t && { name: t.name, artist: (t.artists || []).map(a => a.name).join('、'), album: t.album?.name, img: t.album?.images?.[1]?.url || t.album?.images?.[0]?.url, url: t.external_urls?.spotify };

// 2026-12-26：Spotify 有次數限制（429，整個 App 一起算）。以前每台 Cloudflare 機器各問各的，被擋後還每 10 秒繼續問，紀錄就整個不見。現在：
// - 全部交給同一個 Hub（Durable Object）問，不管多少人開網頁、分散在幾台機器，都只算一份；沒有綁定 HUB 時退回各台自己問
// - 每人分開計時：在聽歌時 30 秒問一次、沒在聽時 60 秒、出錯時 60 秒；最近聽過 5 分鐘問一次（換歌、停播時馬上問）
//   兩人整天有人看頁面時，每分鐘約 2.4 次（沒在聽）到 4.4 次（都在聽），原本固定 10 次（2026-12-27，避免再被擋）
// - 被擋（429）就照 Retry-After 等，等的時候完全不問；時間記在 Hub，重新部署也不會忘
// - 讀不到時給上一次成功的紀錄（stale），原因寫在 err；now 給 null，不把舊的歌說成正在聽
const TTL = 15000, PLAY = 28000, IDLE = 58000, REC = 300000; // PLAY、IDLE 比 30、60 秒少一點，剛好對上網頁每 15 秒讀一次
const fresh = () => ({ last: {}, recAt: {}, until: 0, miss: 0 }); // 要存起來的；memo、憑證只放記憶體

class Core {
  constructor(env, store) { this.env = env; this.store = store; this.at = {}; this.next = {}; this.memo = null; this.st = null; }
  async access(key) {
    const c = this.at[key];
    if (c && c.exp > Date.now()) return c.at;
    const j = await token(this.env, { grant_type: 'refresh_token', refresh_token: this.env['RT_' + key.toUpperCase()] });
    if (!j.access_token) throw new Error('token:' + (j.error || 'fail'));
    this.at[key] = { at: j.access_token, exp: Date.now() + ((j.expires_in || 3600) - 60) * 1000 };
    return j.access_token;
  }
  async api(key, path) {
    const r = await fetch('https://api.spotify.com/v1/me/player/' + path, { headers: { Authorization: 'Bearer ' + await this.access(key) } });
    if (r.status === 429) {
      // 沒寫要等多久就自己拉長：1、2、4……最多 60 分鐘
      const s = parseInt(r.headers.get('Retry-After')) || Math.min(3600, 60 * 2 ** this.st.miss);
      this.st.miss = Math.min(this.st.miss + 1, 6); this.st.until = Date.now() + (s + 1) * 1000;
    }
    if (r.status === 401) delete this.at[key];
    if (r.status !== 200 && r.status !== 204) throw new Error('spotify:' + r.status);
    return r.status === 200 ? r.json() : null;
  }
  async person(key) {
    if (!this.env['RT_' + key.toUpperCase()]) return { who: WHO[key], ok: false };
    const st = this.st, old = st.last[key], wait = err => ({ who: WHO[key], ok: true, now: null, recent: old?.recent || [], ...(old && { stale: true }), err });
    if (st.until > Date.now()) return wait('spotify:429');
    const nx = this.next[key]; // 還沒到下次該問的時間：給剛剛的結果
    if (nx && nx.t > Date.now()) return nx.err ? wait(nx.err) : old;
    try {
      const n = await this.api(key, 'currently-playing');
      const now = n && n.is_playing && n.currently_playing_type === 'track' && n.item ? trk(n.item) : null;
      let recent = old?.recent;
      if (!recent || Date.now() - (st.recAt[key] || 0) >= REC || (old.now?.url || '') !== (now?.url || '')) {
        const r = await this.api(key, 'recently-played?limit=10');
        recent = (r?.items || []).map(i => ({ ...trk(i.track), at: i.played_at })); st.recAt[key] = Date.now();
      }
      st.miss = 0; this.next[key] = { t: Date.now() + (now ? PLAY : IDLE) };
      return (st.last[key] = { who: WHO[key], ok: true, now, recent });
    } catch (e) {
      const err = String(e.message || e);
      // 被擋時由 until 決定等多久；其他錯誤（Spotify 當機、憑證失效）也不要一直重試
      if (err !== 'spotify:429') this.next[key] = { t: Date.now() + IDLE, err };
      return wait(err);
    }
  }
  async run() {
    this.st ??= { ...fresh(), ...(await this.store?.get('st')) };
    const saved = s => JSON.stringify([s.last, s.until]), before = saved(this.st), people = [];
    for (const k of Object.keys(WHO)) people.push(await this.person(k)); // 一個一個問：第一個就被擋時，後面不會再問
    if (this.store && saved(this.st) !== before) await this.store.put('st', this.st); // 內容有變才寫
    return (this.memo = { at: Date.now(), people, ...(this.st.until > Date.now() && { retry: this.st.until }) });
  }
  // 同時很多人來也只問一次
  data() {
    if (this.memo && Date.now() - this.memo.at < TTL) return this.memo;
    return (this.busy ??= this.run().finally(() => { this.busy = null; }));
  }
}
export class Hub {
  constructor(state, env) { this.core = new Core(env, state.storage); }
  async fetch() { return Response.json(await this.core.data()); }
}
let CORE = null, SEEN = null; // 沒有 Hub 時的備援；這台機器剛拿到的結果先用 5 秒，不必每次都叫 Hub
async function data(env) {
  if (env.HUB) {
    if (SEEN && Date.now() - SEEN.t < 5000) return SEEN.d;
    try {
      const r = await env.HUB.get(env.HUB.idFromName('hub')).fetch('https://hub/');
      if (r.ok) { SEEN = { t: Date.now(), d: await r.json() }; return SEEN.d; }
    } catch (e) { console.warn('Hub 暫時不能用', String(e.message || e)); }
  }
  return (CORE ??= new Core(env)).data();
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    const cb = u.origin + '/callback';
    if ((u.pathname === '/login' || u.pathname === '/callback') && String(env.SETUP || '') !== '1')
      return page('<h1>授權頁已關閉</h1><p>平常不需要打開。要重新連接 Spotify 時，請先在 Cloudflare 的 fw-spotify 新增變數 SETUP＝1，完成後記得刪掉。</p>', 403);
    if (u.pathname === '/login') {
      const q = new URLSearchParams({ client_id: env.CLIENT_ID, response_type: 'code', redirect_uri: cb, scope: SCOPE, state: u.searchParams.get('who') || 'luo' });
      return Response.redirect('https://accounts.spotify.com/authorize?' + q, 302);
    }
    if (u.pathname === '/callback') {
      const j = await token(env, { grant_type: 'authorization_code', code: u.searchParams.get('code') || '', redirect_uri: cb });
      const k = 'RT_' + (u.searchParams.get('state') === 'nor' ? 'NOR' : 'LUO');
      if (!j.refresh_token) return page('<h1>授權失敗</h1><p>' + esc(j.error_description || j.error || '請再試一次') + '</p>', 400);
      // 憑證不直接顯示在畫面上（避免直播或截圖外流），按按鈕才複製
      return page(`<h1>授權成功</h1><p>按「複製」，貼到 Cloudflare 的秘密變數 <b>${k}</b>。這串等於長期鑰匙，不要傳給別人，也不要在直播畫面打開。</p>
<p><button id="c" style="font:inherit;padding:8px 20px">複製</button> <span id="m" role="status"></span></p>
<p>貼好後把變數 SETUP 刪掉，授權頁就會關閉。</p>
<script>document.getElementById('c').onclick=async()=>{const m=document.getElementById('m');try{await navigator.clipboard.writeText(${JSON.stringify(j.refresh_token).replace(/</g, '\\u003c')});m.textContent='已複製'}catch(e){m.textContent='瀏覽器不讓複製，請換 Chrome 再試一次'}}</script>`);
    }
    if (u.pathname === '/api') {
      return new Response(JSON.stringify(await data(env)), { headers: { ...cors, 'Cache-Control': 'no-store' } });
    }
    return new Response('伍輪 Spotify 小後端運作中', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  },
};
