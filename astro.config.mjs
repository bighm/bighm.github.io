// @ts-check

import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';
import { callouts, tableWrap } from './src/markdown/hast-plugins.mjs';
import warmTheme from './src/markdown/shiki-warm-theme.mjs';

/** 不顯示語言名稱的語言（未指定語言的程式碼區塊會是 plaintext） */
const PLAIN_LANGS = new Set(['plaintext', 'plain', 'text', 'txt']);

/** 程式碼區塊 meta 裡的檔名：```js title="order.service.js" */
const TITLE_RE = /\btitle=(?:"([^"]*)"|'([^']*)'|(\S+))/;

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
 * Shiki 轉換器：把程式碼區塊包進 div.code-block，上方加標題列
 * （左邊是檔名，沒有檔名就顯示語言名稱；右邊是複製按鈕）。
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
		const meta = /** @type {{ __raw?: string } | undefined} */ (this.options.meta)?.__raw ?? '';
		const titleMatch = meta.match(TITLE_RE);
		const fileName = titleMatch ? (titleMatch[1] ?? titleMatch[2] ?? titleMatch[3]) : '';
		const lang = this.options.lang;
		const label = fileName || (lang && !PLAIN_LANGS.has(lang) ? lang : '');

		const header = el('div', { className: ['code-header'] }, [
			el(
				'span',
				{ className: [fileName ? 'code-title' : 'code-lang'] },
				label ? [{ type: 'text', value: label }] : [],
			),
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
		processor: satteri({ hastPlugins: [callouts, tableWrap] }),
		shikiConfig: {
			theme: warmTheme,
			wrap: false,
			transformers: [codeBlockFrame],
		},
	},
});
