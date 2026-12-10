/** 每分鐘閱讀字數（中文字與英文單字都算一個） */
const WORDS_PER_MINUTE = 400;

/**
 * 依文章 Markdown 原文估算閱讀時間（分鐘）。
 * 程式碼區塊不計；中文以字數計，英文、數字以單字計；最少 1 分鐘。
 * @author scott
 * @lastModified 2026-12-10 by scott
 * @param {string} body 文章 Markdown 原文（不含 frontmatter）
 * @returns {number} 閱讀分鐘數
 */
export function readingMinutes(body: string = ''): number {
	const text = body
		.replace(/^(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, '') // 程式碼區塊
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1') // 連結、圖片只留文字
		.replace(/<[^>]+>/g, ''); // HTML 標籤
	const cjk = text.match(/[㐀-䶿一-鿿豈-﫿]/g)?.length ?? 0;
	const words = text.match(/[A-Za-z0-9_]+/g)?.length ?? 0;
	return Math.max(1, Math.round((cjk + words) / WORDS_PER_MINUTE));
}
