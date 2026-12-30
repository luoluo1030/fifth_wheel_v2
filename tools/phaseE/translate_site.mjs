// 英文版翻譯快取：用無頭瀏覽器打開網站每一頁，收集畫面上所有中文字串，
// 沒翻過的送 DeepL（免費版），結果存在 i18n/en.json（中文 → 英文）。前台 fw-i18n.js 切到 EN 時查這份表。
// 用法：DEEPL_API_KEY=xxx:fx node tools/phaseE/translate_site.mjs
//   沒有金鑰時只統計要翻多少字、不呼叫 DeepL。MAX_CHARS 限制一次最多送幾個字（預設 150000，免費版一個月 50 萬）。
//   CHROME=瀏覽器路徑（GitHub Actions 用內建的 google-chrome）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'i18n/en.json');
// 人工校對過的翻譯（中文 → 英文，數字一樣寫成 #0、#1）：優先於 DeepL，也不會再送去翻。英文不順就改這份
const FIX = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/fix.json'), 'utf8'));
const KEY = process.env.DEEPL_API_KEY || '';
const MAX = parseInt(process.env.MAX_CHARS || '150000');
// 固定譯名：送 DeepL 前先換成不翻譯的標籤，名字才不會被亂翻
// 固定譯名，長的放前面（短的會吃掉長的）。改了譯名以後，舊翻譯裡沒用到新譯名的字串下次會自動重翻
const TERMS = [['諾琳．凱尼路普斯', 'Noreen Canilupus'], ['伍輪 Fifth Wheel', 'Fifth Wheel'], ['伍輪 FIFTH WHEEL', 'FIFTH WHEEL'], ['伍輪', 'Fifth Wheel'],
  ['珞主播', 'LuoLuo'], ['猩主播', 'Gorilla Streamer'], ['大狼主播', 'Big Wolf Streamer'], ['諾小姐', 'Miss Noreen'], ['珞珞', 'LuoLuo'], ['諾琳', 'Noreen'], ['阿猩', 'Gorilla'], ['大狼', 'Big Wolf'], ['大梅子', 'Big Plum'], ['大梅', 'Plum'], ['猩猩', 'gorilla'],
  ['糞作', 'kusoge'], ['模擬器', 'simulator'], ['歌回', 'karaoke stream']];

let pw;
try { pw = await import('playwright-core'); } catch (e) { const { createRequire } = await import('node:module'); pw = createRequire(import.meta.url)('playwright'); }
const chromium = pw.chromium || pw.default.chromium;

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${srv.address().port}/`;

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
// 只看自己的檔案：外部資料（Twitch、Worker）和圖片都擋掉，結果才穩定
await page.route('**/*', r => { const u = r.request().url(); const t = r.request().resourceType(); return u.startsWith(BASE) && !['image', 'media', 'font'].includes(t) ? r.continue() : r.abort(); });
await page.addInitScript(() => { try { localStorage.setItem('fw-lang-v1', 'zh'); } catch (e) {} });
await page.goto(BASE + 'index.html', { waitUntil: 'load' });
await page.waitForTimeout(1500);
const collect = () => page.evaluate(() => {
  const CJK = /[㐀-鿿]/, KANA = /[ぁ-ゟ゠-ヿ]/, out = new Set();
  const D = (window.FW && FW.i18n && FW.i18n.dict) || {};
  const add = v => { const k = String(v || '').trim(); if (k && CJK.test(k) && !KANA.test(k) && k.length <= 1500 && !D[k]) out.add(k); };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement?.closest('script,style,textarea,[data-noi18n],#fw-mock') ? 2 : 1 });
  let n; while ((n = w.nextNode())) add(n.nodeValue);
  document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(el => { if (!el.closest('[data-noi18n]')) ['placeholder', 'aria-label', 'title'].forEach(a => add(el.getAttribute(a))); });
  return [...out];
});
// 數字換成 #0、#1…：「已玩 25 小時」和「已玩 3 小時」共用一筆翻譯（前台 fw-i18n.js 用同一套規則）
const NUM = /\d+(?:[.,:\/]\d+)*/g;
const tpl = s => { let i = 0; return s.replace(/#/g, '＃').replace(NUM, () => '#' + i++); };
const raw = new Set(await collect());
const ids = await page.evaluate(() => [...document.querySelectorAll('section.page[id]')].map(s => s.id));
for (const id of ids) {
  await page.evaluate(h => { location.hash = h; }, id);
  await page.waitForTimeout(400);
  (await collect()).forEach(s => raw.add(s));
}
const seen = new Set([...raw].map(tpl));
await browser.close(); srv.close();

if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, [...seen].sort().join('\n'));
const old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const all = [...seen].sort();
const stale = s => { let t = s; return TERMS.some(([zh, en]) => { if (!t.includes(zh)) return false; t = t.split(zh).join(''); return !old[s].toLowerCase().includes(en.toLowerCase()); }); };
const todo = all.filter(s => typeof FIX[s] !== 'string' && (typeof old[s] !== 'string' || stale(s)));
const chars = todo.reduce((a, s) => a + s.length, 0);
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP + '.todo', todo.join('\n'));
console.log(`畫面上的中文字串 ${all.length} 個；已有翻譯 ${all.length - todo.length} 個；要翻 ${todo.length} 個，共 ${chars} 字`);

const xesc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const xun = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const protect = s => { let t = xesc(s).replace(/#(\d+)/g, '<v i="$1"/>'); for (const [zh, en] of TERMS) t = t.split(zh).join(`<k>${en}</k>`); return t; };
const unprotect = s => xun(s.replace(/<\/?k>/g, '').replace(/<v i="(\d+)"\s*\/>/g, '#$1'));
async function deepl(texts) {
  const host = /:fx$/.test(KEY) ? 'api-free.deepl.com' : 'api.deepl.com';
  for (let i = 0; i < 4; i++) {
    const r = await fetch(`https://${host}/v2/translate`, {
      method: 'POST', headers: { Authorization: 'DeepL-Auth-Key ' + KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: texts.map(protect), source_lang: 'ZH', target_lang: 'EN-US', tag_handling: 'xml', ignore_tags: ['k', 'v'], context: 'Website of a Taiwanese Twitch streaming duo (game and karaoke streams).' }),
    });
    if (r.status === 429 || r.status >= 500) { await new Promise(ok => setTimeout(ok, 2000 * (i + 1))); continue; }
    if (r.status === 456) throw new Error('DeepL 本月免費額度用完了');
    if (!r.ok) throw new Error('DeepL ' + r.status + ' ' + (await r.text()).slice(0, 200));
    return (await r.json()).translations.map(x => unprotect(String(x.text || '')));
  }
  throw new Error('DeepL 一直忙線');
}
const next = {};
for (const s of all) if (typeof old[s] === 'string') next[s] = old[s];
let used = 0, done = 0;
if (KEY && todo.length) {
  let batch = [], size = 0;
  const flush = async () => { if (!batch.length) return; const tr = await deepl(batch); batch.forEach((s, i) => { if (tr[i]) { next[s] = tr[i]; done++; } }); batch = []; size = 0; };
  try {
    for (const s of todo) {
      if (used + s.length > MAX) break;
      batch.push(s); size += s.length; used += s.length;
      if (batch.length >= 50 || size > 20000) await flush();
    }
    await flush();
  } catch (e) { console.log('⚠️ ' + e.message + '：已翻好的先存起來，下次再繼續'); process.exitCode = 0; }
  console.log(`這次翻了 ${done} 個，送出 ${used} 字${done < todo.length ? `；還剩 ${todo.length - done} 個下次再翻` : ''}`);
} else if (!KEY) console.log('沒有 DEEPL_API_KEY：只統計，不翻譯');
Object.assign(next, FIX);
// 彎引號在網站字型裡是全形，會變成「I’ ve」，存直的；句首的固定譯名補大寫
for (const k in next) next[k] = next[k].replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/^([^A-Za-z]*)(kusoge|gorilla|simulator|karaoke stream)\b/, (m, a, b) => a + b[0].toUpperCase() + b.slice(1));
const sorted = Object.fromEntries(Object.keys(next).sort().map(k => [k, next[k]]));
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(sorted, null, 0).replace(/","/g, '",\n"') + '\n');
