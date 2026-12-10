// @ts-check
/*
 * Markdown 轉 HTML 時的加工（Astro 7 的 Sätteri 處理器 hast 外掛），在 astro.config.mjs 掛上。
 * - tableWrap：表格外包一層 div.table-wrap，窄螢幕時在容器內水平捲動
 * - callouts：把 > [!AI]、> [!NOTE]、> [!WARNING] 引用區塊轉成提示框
 */

/** 提示框種類：Markdown 標記 → CSS class 與標題 */
const CALLOUTS = {
	AI: { className: 'callout-ai', title: 'AI 在這裡' },
	NOTE: { className: 'callout-note', title: '補充' },
	WARNING: { className: 'callout-warning', title: '注意' },
};

const MARKER_RE = /^\s*\[!(AI|NOTE|WARNING)\][ \t]*(?:\r?\n)?/i;

/**
 * 產生 hast 元素節點
 * @author scott
 * @lastModified 2026-12-10 by scott
 * @param {string} tagName 標籤名稱
 * @param {string[]} className class 清單
 * @param {any[]} children 子節點
 * @returns {any} hast element
 */
function el(tagName, className, children = []) {
	return { type: 'element', tagName, properties: { className }, children };
}

/** 表格外包 div.table-wrap */
export const tableWrap = {
	name: 'table-wrap',
	element: {
		filter: ['table'],
		/**
		 * 把 <table> 包進 <div class="table-wrap">
		 * @author scott
		 * @lastModified 2026-12-10 by scott
		 * @param {any} node table 元素
		 * @param {import('satteri').HastVisitorContext} ctx 外掛操作介面
		 * @returns {void}
		 */
		visit(node, ctx) {
			ctx.wrapNode(node, el('div', ['table-wrap']));
		},
	},
};

/** GitHub 風格提示框：> [!AI] / > [!NOTE] / > [!WARNING] */
export const callouts = {
	name: 'callouts',
	element: {
		filter: ['blockquote'],
		/**
		 * 第一段開頭是 [!AI] 等標記的引用區塊，換成 div.callout，並移除標記文字；
		 * 沒有標記的一般引用不處理。
		 * @author scott
		 * @lastModified 2026-12-10 by scott
		 * @param {any} node blockquote 元素
		 * @param {import('satteri').HastVisitorContext} ctx 外掛操作介面
		 * @returns {void}
		 */
		visit(node, ctx) {
			const blocks = node.children.filter((c) => !(c.type === 'text' && !c.value.trim()));
			const first = blocks[0];
			if (first?.type !== 'element' || first.tagName !== 'p') return;

			// 標記可能被拆成多個相鄰的文字節點（例如 "[" "!AI" "]"），先把開頭的文字節點接起來判斷
			let leadCount = 0;
			let leadText = '';
			while (first.children[leadCount]?.type === 'text') {
				leadText += first.children[leadCount].value;
				leadCount++;
			}
			const match = leadText.match(MARKER_RE);
			if (!match) return;

			const kind = CALLOUTS[/** @type {keyof typeof CALLOUTS} */ (match[1].toUpperCase())];
			const rest = leadText.slice(match[0].length);
			let firstChildren = first.children.slice(leadCount);
			// 標記後面直接接 <br>（行尾兩個空白的硬換行）時一併移除
			if (!rest && firstChildren[0]?.type === 'element' && firstChildren[0].tagName === 'br') {
				firstChildren = firstChildren.slice(1);
			}
			if (rest) firstChildren = [{ type: 'text', value: rest }, ...firstChildren];

			const body = [
				...(firstChildren.length ? [{ ...first, children: firstChildren }] : []),
				...blocks.slice(1),
			];
			const title = el('p', ['callout-title'], [{ type: 'text', value: kind.title }]);
			ctx.replaceNode(node, el('div', ['callout', kind.className], [title, ...body]));
		},
	},
};
