// 網站共用設定。改部落格名稱、副標題、標籤都在這裡。

export const SITE_TITLE = 'bighm 的技術筆記';
export const SITE_DESCRIPTION = '實戰型工程師的踩坑與判斷紀錄';
export const SITE_KEYWORDS = '公部門與企業內部系統 · Node.js · Docker · 資安合規';
export const AUTHOR = 'bighm';

/** 文章分類標籤。frontmatter 的 tags 只能用這幾個，打錯字建置時會報錯。 */
export const TAGS = ['後端踩坑', '容器與維運', '資安合規實戰', '雜談與思考'] as const;

export type Tag = (typeof TAGS)[number];
