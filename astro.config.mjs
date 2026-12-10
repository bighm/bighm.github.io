// @ts-check

import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

/** 不顯示語言標籤的語言（未指定語言的程式碼區塊會是 plaintext） */
const PLAIN_LANGS = new Set(['plaintext', 'plain', 'text', 'txt']);

/**
 * 產生一個 hast 元素節點
 * @author scott
 * @lastModified 2026-12-10 by scott
 * @param {string} tagName 標籤名稱
 * @param {Record<string, unknown>} properties 屬性
 * @param {any[]} children 子節點
 * @returns {any} hast element
 */
function el(tagName, properties, children = []) {
	return { type: 'element', tagName, properties, children };
}

/**
 * Shiki 轉換器：把程式碼區塊包進 div.code-block，上方加上語言名稱與複製按鈕。
 * 複製按鈕的動作寫在 src/layouts/BlogPost.astro 的 <script>。
 * @type {import('shiki').ShikiTransformer}
 */
const codeBlockFrame = {
	name: 'code-block-frame',
	/**
	 * 包住整個 <pre>
	 * @author scott
	 * @lastModified 2026-12-10 by scott
	 * @param {any} root Shiki 產生的 hast root
	 * @returns {any} 新的 hast root
	 */
	root(root) {
		const lang = this.options.lang;
		const label = lang && !PLAIN_LANGS.has(lang) ? lang : '';
		const header = el('div', { className: ['code-header'] }, [
			el('span', { className: ['code-lang'] }, label ? [{ type: 'text', value: label }] : []),
			el('button', { type: 'button', className: ['code-copy'], ariaLabel: '複製程式碼' }, [
				{ type: 'text', value: '複製' },
			]),
		]);
		return { type: 'root', children: [el('div', { className: ['code-block'] }, [header, ...root.children])] };
	},
};

// https://astro.build/config
export default defineConfig({
	site: 'https://bighm.github.io',
	integrations: [sitemap()],
	markdown: {
		shikiConfig: {
			// 淺色、深色各一，跟著系統設定切換（切換用的 CSS 在 src/styles/global.css）
			themes: { light: 'github-light', dark: 'github-dark' },
			wrap: false,
			transformers: [codeBlockFrame],
		},
	},
});
