# 伍輪直播小工具 Worker（fw-live）

給前台的休假明信片、直播頁計數器／賓果、OBS 透明頁，和後台「🎛 場控 HUD」共用。
只存公開資訊；序號、報價、工商必念內容都留在後台，不會進這支 Worker。

## 部署

平常不用手動部署：`worker.js` 合併進 main，`deploy-workers` Action 就會自動上線。下面是第一次建立（或整個重建）時才要做的步驟。

1. Cloudflare 後台 → Workers & Pages → **KV** → 建立命名空間，名稱例如 `fw-live`。
2. Workers & Pages → 建立 Worker，名稱 `fw-live`，把 `worker.js` 整份貼上 → 部署。
3. Worker → 設定 → **綁定** → 新增 KV 命名空間：變數名稱填 `LIVE`，選第 1 步建立的命名空間。
4. Worker → 設定 → **變數和秘密**，新增兩個「秘密」：
   - `ADMIN_TOKEN`：管理員密碼（全部都能改，包含休假模式）
   - `MOD_TOKEN`（選填）：給 Mod 用，只能按計數器和賓果
   - 不用另外設：在後台用 GitHub 登入、而且對 `luoluo1030/fifth_wheel_data` 有寫入權限的人，Worker 會自動當成管理員（提問箱、場控 HUD 都不用輸入密碼）。想換資料 repo 可加變數 `DATA_REPO`。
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

## 計數器 Guard（2026-12-22）

防洗版計數（提問、投票、塗鴉、錯誤回報）和短網址點擊記在 Durable Object「Guard」，跟 KV 的每天 1,000 次寫入分開算
（免費方案每天 10 萬次請求、10 萬列寫入）。綁定名稱是 `GUARD`，由 deploy-workers Action 的 `tools/phase6/bind_guard.py` 建立一次，不用手動設定。
沒綁定或故障時會自動退回：限流改用單機記憶體計數，點擊改回寫 KV。測試：`node tools/phase6/test-workers.mjs`。

## 後台「用 GitHub 登入」（約 10 分鐘，只要做一次）

後台的「🐙 用 GitHub 登入」靠這支 Worker 換登入憑證。Worker 只拿 Client secret 跟 GitHub 換憑證，自己不存任何憑證。

1. 打開 https://github.com/settings/apps/new 建立 GitHub App：
   - **GitHub App name**：`伍輪後台登入`（名稱被用走了就加個字，例如 `伍輪後台登入-luoluo`）
   - **Homepage URL**：`https://luoluo1030.github.io/fifth_wheel_v2/admin/`
   - **Callback URL**：`https://fw-live.cheryl-hsieh-1030.workers.dev/gh/cb`
   - **Expire user authorization tokens**：保持勾選（登入 8 小時過期，後台會自動續期）
   - **Webhook**：把 Active 取消勾選
   - **Permissions → Repository permissions → Contents**：`Read and write`（其他都不用開）
   - **Where can this GitHub App be installed?**：`Only on this account`
   - 按 **Create GitHub App**
2. 建好後在 App 頁面：複製 **Client ID**；按 **Generate a new client secret**，複製那串 secret（只會顯示一次）。
3. 左邊選單 **Install App** → Install → 選 **Only select repositories** → 只勾 `fifth_wheel_data` → Install。
4. Cloudflare 後台 → Workers & Pages → `fw-live` → 設定 → **變數和秘密**，新增：
   - `GH_CLIENT_ID`（類型選「純文字」）：第 2 步的 Client ID
   - `GH_CLIENT_SECRET`（類型選「秘密」）：第 2 步的 client secret
5. 不用重新貼程式：改了 `worker.js` 合併進 main 就會自動部署。
6. 打開 `https://fw-live.cheryl-hsieh-1030.workers.dev/gh/cfg`，看到 `client_id` 有值就完成了。後台登入畫面會出現「🐙 用 GitHub 登入」。

其他成員要用：先把他加成 `fifth_wheel_data` 的協作者，他第一次按「用 GitHub 登入」時在 GitHub 按 Authorize 就好。
Worker 沒設定或連不上時，後台會自動改成「貼 token」登入，不會進不去。

## 匿名提問箱、DeepL 翻譯（2026-12-16）

Worker 多了 `/api/ask`（前台投稿、回覆牆）、`/api/ask/air`（OBS 頁讀目前上直播的那則）、`/api/ask/admin`（後台收件匣，要小工具密碼）。
資料都在同一個 KV（`askcfg` 箱子設定、`askm:<箱子>:<編號>` 每則訊息、`askpub:<箱子>` 回覆牆、`askair` 直播中那則），不用新增綁定。

1. Cloudflare 後台 → Workers & Pages → `fw-live` → 設定 → **變數和秘密** → 新增 `DEEPL_API_KEY`（類型選「秘密」），值是 DeepL 免費版金鑰（結尾 `:fx`）。不設也能用，只是翻譯按鈕會說還沒設定。
2. 不用重新貼程式：改了 `worker.js` 合併進 main 就會自動部署。
3. 打開 `https://fw-live.cheryl-hsieh-1030.workers.dev/api/ask`，看到 `{"boxes":[{"id":"ask",…` 就完成了。

- 投稿限流：同一個網路 10 分鐘 3 則（用計數器 Guard 記，不存 IP、不佔 KV 寫入額度，見下面「計數器」）。
- KV 免費額度一天 1000 次寫入：每則投稿 1 次，後台每個動作 1～2 次，正常用量夠用。
- Mod 密碼可以看收件匣、標星號／已讀、上直播；回覆、公開、刪除、箱子設定要管理員密碼。
- 網站英文版另外由 GitHub Action（`.github/workflows/translate.yml`）用 fifth_wheel_v2 的 Secret `DEEPL_API_KEY` 預先翻好，和 Worker 這把是同一把金鑰的兩個副本。

## 投稿轉送 `/api/form`

推薦糞作、糞作推坑、點歌由這支 Worker 代送到 Google 表單，Google 真的收下，網頁才會說「收到了」。Worker 不存投稿內容，每個 IP 10 分鐘最多 5 則。
表單網址和欄位寫死在 `worker.js` 的 `GFORM`，要和前台資料行 `FORMS` 一樣。後台換了表單卻沒更新這裡時，網頁會改回直接送到新表單，投稿不會不見，只是無法確認有沒有收到。`test-workers.mjs` 會提醒兩邊不一樣。
