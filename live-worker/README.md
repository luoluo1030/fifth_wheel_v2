# 伍輪直播小工具 Worker（fw-live）

給前台的休假明信片、直播頁計數器／賓果、OBS 透明頁，和後台「🎛 場控 HUD」共用。
只存公開資訊；序號、報價、工商必念內容都留在後台，不會進這支 Worker。

## 部署（約 5 分鐘）

1. Cloudflare 後台 → Workers & Pages → **KV** → 建立命名空間，名稱例如 `fw-live`。
2. Workers & Pages → 建立 Worker，名稱 `fw-live`，把 `worker.js` 整份貼上 → 部署。
3. Worker → 設定 → **綁定** → 新增 KV 命名空間：變數名稱填 `LIVE`，選第 1 步建立的命名空間。
4. Worker → 設定 → **變數和秘密**，新增兩個「秘密」：
   - `ADMIN_TOKEN`：管理員密碼（全部都能改，包含休假模式）
   - `MOD_TOKEN`（選填）：給 Mod 用，只能按計數器和賓果
5. 打開 `https://fw-live.<你的帳號>.workers.dev/api/live`，看到 JSON 就成功了。
6. 把這個網址填進 `tools/phase3/fw-live.js` 的 `URL0`，重新跑 `sh tools/build_all.sh`（已填好）。
7. 開台時打開網站的 `/obs/control/`（場控遙控器），第一次輸入密碼（只存在那台裝置）。Claude 後台頁面不能連外部網址，所以計數器、賓果和休假切換都在遙控器上按。

## OBS 瀏覽器來源

背景是透明的，直接加「瀏覽器」來源即可：

| 用途 | 網址 |
|---|---|
| 計數器 | `https://<網站>/obs/counter/` |
| 賓果盤 | `https://<網站>/obs/bingo/` |
| 正在聽的歌 | `https://<網站>/obs/now-playing/`（只顯示一人：加 `?who=luo` 或 `?who=nor`） |
| 週表跑馬燈 | `https://<網站>/obs/schedule-ticker/` |

## 免費額度

前台只在「直播頁」每 10 秒、首頁每 2 分鐘讀一次；OBS 計數器每 3 秒讀一次。
Cloudflare 免費方案每天 10 萬次請求、KV 每天 1000 次寫入（每按一次計數器算一次寫入），一般直播用量足夠。
