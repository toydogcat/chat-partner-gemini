# LinguaFlow - GitHub Pages 版

這是一個基於 Google Gemini API 的英文聊天輔助應用，專為 GitHub Pages 靜態託管優化。

[Demo](https://toydogcat.github.io/chat-partner-gemini/)

## 特色

- **完全靜態**：無須後端伺服器，可直接部署在 GitHub Pages。
- **客戶端 API 調用**：直接在瀏覽器中使用您的 Gemini API Key。
- **隱私安全**：您的 API Key 僅儲存在您的瀏覽器本地 (LocalStorage)，不會上傳至任何伺服器。
- **功能完整**：保留了對話修正、學習評估、專題練習、以及 Google 搜尋增強功能。

## 如何使用

1. **取得 Gemini API Key**：前往 [Google AI Studio](https://aistudio.google.com/) 申請免費或付費的 API Key。
2. **開啟應用**：部署完成後開啟網頁。
3. **設定 API Key**：在左側側邊欄的「API 設定」中貼上您的金鑰並儲存。
4. **開始練習**：點擊麥克風即可開始與 AI 語伴對話。

## 本地開發

1. 安裝依賴：
   ```bash
   npm install
   ```
2. 啟動開發伺服器：
   ```bash
   npm run dev
   ```

## 部署至 GitHub Pages

1. 在 `vite.config.ts` 中確認 `base` 設定（若非自定義域名，通常為 `./` 或 `/<repo-name>/`）。
2. 執行建置：
   ```bash
   npm run build
   ```
3. 將 `dist` 資料夾的內容上傳至 GitHub 倉庫的 `gh-pages` 分支。

---

*本專案由原版 LinguaFlow 遷移而來，適配靜態部署環境。*
