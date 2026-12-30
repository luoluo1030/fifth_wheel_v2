# 給 AI 助手和協作者的說明（fifth_wheel_v2）

伍輪網站前台、後台介面、OBS 頁和兩支 Cloudflare Worker。**這個 repo 是公開的。** 對話、註解、commit 一律用繁體中文。

## 不能直接改的檔案（都是產生出來的）

| 檔案 | 要改哪裡 |
|---|---|
| `index.html` | `tools/phase0`～`phaseE`（新修正多半接在 `tools/phaseE/build_index_e.py` 最後），再重新建置 |
| `index.html` 裡的資料行（`const SCH=`、`const VN=` 等，清單在 `tools/phaseD/keep_data.py`） | 只能從後台存檔更新；PR 絕對不能動到 |
| `sw.js` | `tools/phase6/sw.js` |
| `app/`（首頁的程式和樣式，由建置最後一步 `tools/phaseE/split_assets.py` 拆出來） | 同 `index.html`；`app/` 裡的檔案每次建置都會重寫 |
| `admin/index.html`、`admin/hud/`、`admin/ask/`、`obs/ask/`、`obs/vote/`、`obs/doodle/` | `tools/phaseD`、`tools/phaseE`，再重新建置 |
| `cards/`、`vinyl/`、`outfits/` 等圖片與 `cards/cd.json`、`gene/egg.json`、`schedule.ics` | 由 fifth_wheel_data 匯出 |
| `museum/` | 由 fifth_wheel_museum 同步 |
| `after-hours/`（番外遊戲「留給下一位」夜間五部曲，第 0 部是「閉館之後」） | 可以直接改，說明在 `after-hours/README.md` |
| `about/`、`schedule/`、`games/`、`kuso/`、`songs/`、`mediakit/`、`vinyl/index.html`、`cards/index.html` | `tools/phase6/gen_pages.py`（`gen_site.py` 會呼叫；合併後 Actions 也會照最新資料重產）；樣式在 `assets/page.css`，`privacy/`、`en/`、`404.html` 也共用 |
| `i18n/en.json`、`share/`、`sitemap.xml`、`rq.json`、`museum-data.json`、`games-lib.json`、`museum-gene.json`、`museum-board.json`、`museum-crew.json`、`public_stats.json` | 由 GitHub Actions 產生 |

`tools/base/` 是建置的底稿，只有底稿本身要換時才改。

## 建置

```sh
git fetch origin && git merge origin/main     # 一定要先拿最新的 main，不然會把網站資料蓋回舊版
sh tools/build_all.sh tools/base/admin.base.html /tmp/admin.html
```

## 測試（PR 會自動跑一樣的）

```sh
python3 tools/phase6/validate_schemas.py                    # 資料格式、機密檢查
python3 tools/phase6/check_data_lines.py origin/main        # PR 沒有改到資料行（要先 commit）
node tools/phase6/test-workers.mjs                          # 兩支 Worker
node tools/phase6/test-admin-gh.js                          # 後台登入、存檔、停用（模擬 GitHub）
node tools/phase6/smoke.js [只跑名稱含這個字的項目]          # 每一頁打開不出錯（需要 playwright）
```

## 不能出現在這個 repo 的資料

- 任何 token、密碼、webhook 網址、試算表內容。
- 黑膠和卡牌的價格、店家（`pr`、`shop`），藏書、影視的私人筆記（`priv`），遊戲序號、信件、合作報價、觀眾私下留言（`fm`）。
- 後台（`admin/`）本身不含任何資料；登入後才從私人 repo 讀取。

## 其他規則

- 後台有 CSP（`tools/phaseD/build_admin_gh.py` 第 34 步）。要連新的網站，先確認有必要，再加進名單。
- Worker 合併進 main 就會自動部署到正式環境。KV 每天只有 1,000 次免費寫入，計數類的東西放計數器 Guard，不要寫 KV。
- 舊網站 repo（fifth_wheel）不要動。
- 合併 PR 要等站長同意。
