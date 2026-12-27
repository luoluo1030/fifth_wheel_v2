# 留給下一位（夜間五部曲，番外遊戲）

站長提供的 `FW-Night-Series-v1.0.zip`，純前端、不用建置。2026-12-27 換掉原本單獨的「閉館之後」（現在是第 0 部，內容沒變）。

- 入口：`#museum` 大廳的海報（`tools/phaseE/fw-lobby.css`），以及博物館遊戲大門 19:00–03:00 的選項（fifth_wheel_museum）。
- `index.html`、`game.js` 是選單，第 2～4 部是 `ep2`～`ep4`；`zero/`、`one/` 是第 0、1 部，由選單用 iframe 開。
- 存檔只在玩家的瀏覽器，換版時鍵名不要改，不然進度會不見：`fifth-wheel.after-hours.episode01.v1*`（第 0 部）、`fifthwheel.platform-zero.v1*`（第 1 部）、`fw.leaveaseat.v1`（第 2～4 部）。
- 字型只收錄用到的字，授權在各資料夾的 `OFL.txt`；新增台詞若有沒收錄的字，會用系統字型顯示。
- 完整解法含劇透，不放進這個公開 repo。

## 和原檔不同的地方（拿到新版時要再套一次）

- `zero/`、`one/` 和 `art/` 重複的圖和音效只留 `art/` 一份，程式裡的路徑改成 `../art/`（36 MB 變 16 MB）。
- `game.js`：「原站進度」改成「單獨開啟」；第一次來從第 0 部開始；選單加「回伍輪網站」（樣式在 `site.css`）。
- `index.html`：分享資訊（`og.jpg`）。
- `ep3.css`：剪輯台的便箋把鏡頭格擠成一條、點不到，過不了關。
- `ep4.js`：「書櫃」按鈕的 `data-act` 和手帳撞名，按了會同時打開手帳。
