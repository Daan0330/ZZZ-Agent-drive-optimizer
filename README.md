# ZZZ Agent Drive Optimizer

手機優先的《絕區零》驅動盤管理與配裝最佳化工具。

## Prototype 0.1

目前已完成：
- 手機優先的庫存、角色配裝、最佳化三個頁面。
- 驅動盤新增、編輯、刪除。
- 六個位置主屬性選單與四個副屬性欄位。
- 副屬性強化次數總和 4–5 驗證。
- 主屬性與副屬性不可重複。
- 套裝名稱即時搜尋、使用狀態篩選。
- 挽晝與蕾米埃爾·丹的六格驅動盤指派。
- IndexedDB 本機資料儲存與基本 PWA 快取。

## 本機資料

資料目前存在使用者裝置的瀏覽器 IndexedDB，不會自動同步到其他裝置。清除網站資料或更換瀏覽器前，請先不要假設資料已有雲端備份。

## GitHub Pages

Repository 的 Settings → Pages → Build and deployment，將 Source 設為 Deploy from a branch，Branch 選 main，Folder 選 /(root)，儲存後即可由 GitHub Pages 發佈。

## 尚未完成

- 完整 32 套驅動盤資料與套裝圖片。
- 角色基礎面板、武器加成與角色公式。
- 硬性條件篩選、權重設定與 Global Top 10 搜尋。
- 歷史最佳化快照、批次管理與資料匯出／匯入。
- 完整的跨裝置備份與同步方案。

## 線上使用（GitHub Pages）

第一次發佈需要在 GitHub 網站手動開啟一次 Pages：
1. 開啟此 Repository 的 Settings → Pages。
2. 在 Build and deployment 的 Source 選擇 **GitHub Actions**。
3. 回到 Actions，確認 **Deploy to GitHub Pages** 工作流程成功完成。
4. 成功後網址為：https://daan0330.github.io/ZZZ-Agent-drive-optimizer/

之後推送到 main 分支會自動更新網站。此工具目前使用瀏覽器本機資料庫；不同瀏覽器或裝置不會自動同步，請定期匯出備份。

網站部署由 `.github/workflows/pages.yml` 自動執行；每次更新 `main` 分支後會重新部署。

