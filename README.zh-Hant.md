# PassForAI 通行護照（PassForAI Passport）

[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18473/badge)](https://www.bestpractices.dev/projects/18473)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25443281.svg)](https://doi.org/10.5281/zenodo.25443281)

**從公開案例練 AI 查核。**

[PassForAI 通行護照](https://passforai.org/passport/zh/) 是由 **PassForAI 基金會（PassForAI Foundation，美國懷俄明州公共利益非營利法人）** 發布的免費、開源、英繁雙語公共 AI 查證練習與開放教材計畫。

教材改編自 60 件公開事故、監管公告與同儕審查研究，整理成六個練習單元、四種互動題型與可列印查核清單，並同步釋出單檔離線 HTML、教學與工作坊套件及雙語開放資料集。

- **線上互動版**：[passforai.org/passport/zh/](https://passforai.org/passport/zh/)（繁體中文）· [passforai.org/passport/](https://passforai.org/passport/)（English）
- **雙語開放資料集**：[huggingface.co/datasets/PassForAI/passport](https://huggingface.co/datasets/PassForAI/passport)
- **學術永久封存（CERN Zenodo）**：[doi.org/10.5281/zenodo.25443281](https://doi.org/10.5281/zenodo.25443281) · [zenodo.org/communities/passforai](https://zenodo.org/communities/passforai)
- **English README**: [README.md](./README.md)

---

## 六個練習單元（共 60 道案例題）

| 編號 | 單元名稱 | 印章 | 題型 | 題數 |
|---|---|---|---|---|
| 01 | **幻覺與假引用** | `PFA-M01` 引用查證 | 標記錯誤、情境判斷 | 10 |
| 02 | **誘導提問與迎合偏誤** | `PFA-M02` 偏誤檢核 | 提問對照、情境判斷 | 10 |
| 03 | **隱私遮蔽與資料最小化** | `PFA-M03` 資料最小化 | 隱私遮蔽、情境判斷 | 10 |
| 04 | **換臉、假音檔與假單據** | `PFA-M04` 來源查證 | 標記錯誤、情境判斷 | 10 |
| 05 | **AI 助理與權限控管** | `PFA-M05` 權限控管 | 標記錯誤、情境判斷 | 10 |
| 06 | **署名、揭露與不能外包的判斷** | `PFA-M06` 責任與揭露 | 提問對照、情境判斷 | 10 |

每道題都附有對應的公開事件出處（`grounded_in`）、查證步驟與官方參考連結。

---

## 四項開放交付物

1. **靜態互動網頁版（`web/`）**：以 Astro 5 建置。免登入、無第三方字型或外部腳本、本站不讀寫 Cookie，作答紀錄與印章全留在本機瀏覽器，支援 JSON 匯出還原與列印。
2. **單檔離線互動 HTML（`dist/passforai-passport-offline.html`）**：把六個單元、60 道雙語練習、本機印章紀錄與查核清單全包進一個 HTML 檔，存進 USB 在無網路教室點兩下就能直接開啟。
3. **教學與工作坊套件（`dist/passforai-passport-educator-kit-v1.0.0.zip`）**：含英繁雙語學員講義（Markdown）、講師解答與案例出處，以及標準 EPUB 3 電子書。
4. **英繁雙語開放資料集（`datasets/`）**：120 筆平行紀錄（英文 60 筆＋繁體中文 60 筆），提供 JSONL 與 Parquet 雙格式，標註 UNESCO 2024 AI 素養架構與 SDG 4 對應。

---

## 本機驗證與建置指令

系統需求：Node.js 20+ 與 Python 3.10+（匯出 Parquet 需 `pyarrow` 與 `pandas`）。

```bash
# 1. 安裝根目錄驗證相依套件
npm install

# 2. 執行 Schema、雙語對齊、心理測量與編審規則檢查
npm run validate

# 3. 連同所有外部參考網址檢查 HTTP 連線狀態
npm run validate:urls

# 4. 匯出雙語 JSONL／Parquet 資料集與資料卡
npm run export:datasets

# 5. 打包教學與工作坊套件（Markdown + EPUB 3 + ZIP）
npm run build:educator-kit

# 6. 建置單檔離線互動 HTML 並同步下載檔至網站目錄
npm run build:offline

# 7. 安裝前端相依並建置靜態網頁
npm --prefix web install
npm run build:web
```

---

## 標準對齊、隱私與治理文件

- **聯合國數位公共財（UN DPG）九項指標對照**：[docs/DPG-ALIGNMENT.md](./docs/DPG-ALIGNMENT.md)
- **UNESCO 2019 OER 與 2024 AI 素養框架對應**：[docs/UNESCO-MAPPING.md](./docs/UNESCO-MAPPING.md)
- **案例查核方法說明**：[docs/QUALITY-METHODOLOGY.md](./docs/QUALITY-METHODOLOGY.md)
- **無障礙符合聲明（WCAG 2.2 AA）**：[docs/ACCESSIBILITY.md](./docs/ACCESSIBILITY.md)
- **隱私與資料架構**：[PRIVACY.md](./PRIVACY.md)
- **治理與編審政策**：[GOVERNANCE.md](./GOVERNANCE.md)
- **參與貢獻與翻譯指引（含 DCO）**：[CONTRIBUTING.md](./CONTRIBUTING.md)
- **資安回報政策**：[SECURITY.md](./SECURITY.md)
- **社群行為準則**：[CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)

---

## 開放授權

- **程式碼與建置工具**：[MIT License](./LICENSE)
- **六個單元教材、查核清單、工作坊講義與雙語資料集**：[CC BY 4.0 國際授權條款](./LICENSE-CONTENT)
- **自託管字型授權**：SIL Open Font License 1.1（見 [web/public/fonts/FONTS-LICENSE.md](./web/public/fonts/FONTS-LICENSE.md)）

Copyright (c) 2026 PassForAI Foundation. 聯絡信箱：`hello@passforai.org`。
