# 伍輪 Fifth Wheel 官網

伍輪（珞珞、諾琳）的正式官網：https://luoluo1030.github.io/fifth_wheel_v2/
2026-12-15 從 luoluo1030/fifth_wheel 複製出來改版，現在是正式運作的版本；舊的 fifth_wheel 網站已不再更新。

- 後台：https://luoluo1030.github.io/fifth_wheel_v2/admin/（用 GitHub 登入，停手約 1 分半後一起更新網站）
- AI 小編：https://claude.ai/artifact/Er8vmnKYUEDUCvK4ZqU4wK（原始檔 tools/phaseD/ai-page.html）
- 博物館小遊戲：https://luoluo1030.github.io/fifth_wheel_v2/museum/（原始碼在 luoluo1030/fifth_wheel_museum，舊版在 museum/classic/）
- 舊的 Claude 版後台（伍輪後台、伍輪後台 2.0）已停用

## 三個 repo 與資料流向

```
後台 admin/ ──存檔──▶ fifth_wheel_data（私人：全部資料與原始照片）
                          │ export Action：只匯出公開欄位、檢查有沒有外洩
                          ▼
                     fifth_wheel_v2（這個 repo：網站、公開資料、壓縮後的圖片）
                          ▲            │ 博物館讀 outfits/、books/、films/ 的公開 JSON
fifth_wheel_museum ──────┘ sync-museum Action 複製到 museum/（編輯器存檔後自動跑，另外每 6 小時一次）
（博物館遊戲原始碼）

Cloudflare Workers（live-worker/、spotify-worker/）：開台狀態、提問箱、投票、塗鴉、Spotify 正在聽；
  worker 程式有改時由 deploy-workers Action 自動部署。
```

- 網站資料（index.html 裡的 `const` 資料行、*.json）只能從後台 → 資料 repo 匯出更新；PR 改到資料行會被 CI 擋下。
- 首頁只放內容和資料，程式和樣式在 `app/`，網址帶內容雜湊 `?v=`：程式沒改，回訪的人就不用重新下載。首頁扣掉資料後的大小有上限，超過時建置會失敗（`tools/phaseE/split_assets.py`）。
- 重建首頁和後台：`sh tools/build_all.sh tools/base/admin.base.html /tmp/admin.html`（基底是 tools/base/index.base.html，依序套用 phase0 → phaseE 的修改，最後放回現有資料）。
- 網址類設定（canonical、og、黑膠圖片、日曆訂閱）都指向 /fifth_wheel_v2/，重建時由 `tools/phaseD/site_url.py` 自動處理。
- 改程式前先看 AGENTS.md（哪些檔案不能直接改、怎麼測試）。

## 出問題時怎麼退回上一版

1. 到 Pull requests → Closed，打開最後合併的那個 PR，按 **Revert**，會產生一個還原用的 PR，檢查綠燈後合併。約 2 分鐘後網站就回到前一版。
2. 如果期間後台有存過資料，或還原 PR 顯示衝突、「網站資料」檢查失敗，就不要硬合併：先在程式的 `tools/` 還原，再照 AGENTS.md 重新建置。資料行一律保留最新的。
3. Worker 出問題：還原 PR 合併後會自動重新部署；等不及時，可以在 Cloudflare 的 Workers → Deployments 直接選上一版。
4. 資料改錯：資料都在 fifth_wheel_data，那邊的 git 紀錄可以找回舊版，存回去後會重新匯出。
5. 觀眾看到舊畫面：Service Worker 對首頁是先抓網路，重新整理一次就會更新。

更新紀錄在 CHANGELOG.md；給評分者（人或 AI）的說明在 REVIEW_NOTES.md。
