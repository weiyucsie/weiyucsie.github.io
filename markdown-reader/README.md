# Markdown Reader

免建置的本機 Markdown 閱讀器。部署到 GitHub Pages 後，開啟網站的 `/markdown-reader/`。開發時在儲存庫根目錄執行 `python3 -m http.server 8000`，再前往 http://localhost:8000/markdown-reader/ 。Service Worker 需要 HTTPS 或 localhost。

## 使用

1. 按「選擇 Markdown 檔案」或把 UTF-8 的 .md、.markdown、.mdown 拖入頁面。同時開啟多個檔案時只讀第一個。
2. 右上角可切換跟隨系統（預設）、淺色或深色。只有主題偏好寫入 localStorage。
3. 等頁尾顯示「已可離線閱讀」後，可斷網重開相同網址。文件只留在記憶體，重新整理後請重新選檔。清除網站資料或瀏覽器回收快取後，需連線重新快取。
4. 在支援安裝的瀏覽器選擇安裝應用程式。若瀏覽器與作業系統支援 File Handling API，可從檔案管理員選「開啟方式」並授權。其他環境可直接使用選檔或拖曳。

## 架構及隱私

- index.html、reader.css 與 reader.js 負責介面、File API、拖放和 launchQueue，沒有後端、分析服務或 CDN。
- vendor/ 隨附 Marked 18.4.2（marked.umd.js）與 DOMPurify 3.5.1（purify.min.js）和授權文件，取自同版本 npm 套件。Marked 開啟 GFM，支援表格、任務清單、刪除線、自動連結與圍欄程式碼。
- 原始 HTML 顯示為文字，圖片只顯示替代文字，避免自動向外部傳送請求。DOMPurify 依允許清單產生 DOM 片段，頁面另設 CSP。僅 HTTP(S) 連結可點擊，會另開分頁。相對路徑和頁內錨點不啟用。文件和檔名都不會上傳。
- manifest.webmanifest 宣告圖示、啟動路徑和檔案關聯。sw.js 只在本目錄註冊，只快取列出的應用程式資源。更新資源時同步修改清單並遞增 version，關閉舊分頁後再開啟以套用更新。啟用時只刪除本工具前綴的舊快取。

## 驗收

使用含表格、已勾選任務、刪除線、外部圖片與 script 標籤的文件，確認格式正確、腳本不執行且開檔時 Network 沒有新增請求。切換主題，等快取完成後切至離線，重新載入並拖入第二份文件。確認主題保留、文件可讀，且網站根目錄不受此 Service Worker 控制。
