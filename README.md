# bighm 的技術筆記

個人技術部落格，用 [Astro](https://astro.build/)（官方 blog 範本改寫）建置，部署在 GitHub Pages：<https://bighm.github.io/>

## 本機啟動

需要 Node.js 22.23.4 以上（目前開發用 Node 24）。

```bash
npm install        # 第一次或套件有變動時
npm run dev        # 開發模式 http://localhost:4321/ ，看得到草稿
npm run build      # 正式建置到 dist/，不含草稿
npm run preview    # 預覽 dist/ 的建置結果
```

## 新增一篇文章

1. **在 HackMD 撰寫**。
2. **匯入**（第一次使用前，先把 `.env.example` 複製成 `.env`，填入 HackMD API token）：

   ```bash
   node scripts/import-hackmd.mjs <noteId> <slug>
   # 例：node scripts/import-hackmd.mjs 05zfa6lvQeWqVAY8KysOqA software-skill-tree
   ```

   - `noteId`：HackMD 筆記網址 `https://hackmd.io/<noteId>` 的那一段
   - `slug`：文章網址，只能用小寫英文、數字、連字號，會變成 `https://bighm.github.io/blog/<slug>/`
   - 檔案不存在時會自動產生 frontmatter（`draft: true`）；已存在時**只更新內文**，保留你設定好的 frontmatter，所以在 HackMD 改完可以重複匯入
   - 筆記開頭的「【草稿說明，發布前刪除】」引用區塊不會自動移除，請自己刪
3. **調整 frontmatter**：打開 `src/content/blog/<slug>.md`，補 `description`、選 `tags`。
4. **預覽**：`npm run dev`，草稿在開發模式看得到（標題旁有「草稿」標記）。
5. **發布**：把 `draft` 改成 `false`。
6. **commit、push 到 `main`**，GitHub Actions 會自動建置並發布，約 1–2 分鐘後上線。

> HackMD API token：HackMD 右上角頭像 → Settings → API → Create API token。
> `.env` 已列在 `.gitignore`，**絕對不要 commit**。

## frontmatter 欄位

```yaml
---
title: 文章標題
description: 一兩句摘要（給列表頁、SEO、社群分享預覽用）
pubDate: 2026-12-10
updatedDate: 2026-12-15   # 選填，有大幅修改時填
tags: [後端踩坑]          # 只能從下面四個分類選，可以多選
draft: true               # true 的文章不會出現在正式網站（npm run dev 看得到）
pinned: false             # true 的文章固定顯示在首頁最上方
cover: ./cover.png        # 選填，圖片放在和 .md 同一個資料夾，會當成社群分享預覽圖
---
```

| 欄位 | 必填 | 說明 |
|---|---|---|
| `title` | ✓ | 文章標題 |
| `description` | ✓ | 摘要 |
| `pubDate` | ✓ | 發布日期 `YYYY-MM-DD` |
| `updatedDate` | | 更新日期 |
| `tags` | | 預設 `[]` |
| `draft` | | 預設 `false` |
| `pinned` | | 預設 `false` |
| `cover` | | 相對於 .md 檔的圖片路徑 |

### 四個標籤

| 標籤 | 內容 |
|---|---|
| `後端踩坑` | 後端開發遇到的問題與解法 |
| `容器與維運` | Docker、部署、主機維運 |
| `資安合規實戰` | 資安檢測、合規要求的實際處理 |
| `雜談與思考` | 職涯、技能、工作方法 |

標籤定義在 `src/consts.ts` 的 `TAGS`，schema 用 enum 限制，**打錯字 `npm run build` 會直接報錯**。要新增標籤就改這裡。

## 專案結構

```
src/
  consts.ts              網站名稱、副標題、標籤
  content.config.ts      文章 frontmatter 的 schema
  content/blog/          文章（*.md）
  pages/
    index.astro          首頁（置頂 + 最新文章）
    blog/[...slug].astro 文章頁
    tags/                標籤總覽與各標籤頁
    about.md             關於我（直接編輯這個 Markdown）
    rss.xml.js           RSS
  layouts/               Page（全站外框）、BlogPost（文章頁、目錄、複製按鈕）
  components/            頁首、頁尾、文章列表、標籤
  utils/posts.ts         取文章清單（正式建置排除草稿）
  styles/global.css      全站樣式（只有這一個 CSS 檔）
scripts/import-hackmd.mjs  HackMD 匯入腳本
astro.config.mjs         網址、sitemap、程式碼高亮（Shiki）設定
```

## 部署

推送到 `main` 時，`.github/workflows/deploy.yml` 會用 Astro 官方的 `withastro/action` 建置，再用 `actions/deploy-pages` 發布。

### 第一次設定 GitHub Pages

1. 到 GitHub repo `bighm/bighm.github.io` → **Settings** → 左側 **Pages**
2. **Build and deployment** → **Source** 選 **GitHub Actions**（不是 Deploy from a branch）
3. 推送到 `main`，或到 **Actions** 分頁手動執行「Deploy to GitHub Pages」
4. 完成後網站在 <https://bighm.github.io/>

部署失敗時，到 repo 的 **Actions** 分頁看錯誤訊息；最常見的是 frontmatter 格式錯誤或標籤打錯字，本機先跑 `npm run build` 就能抓到。
