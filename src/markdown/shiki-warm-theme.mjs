// @ts-check
/*
 * 程式碼高亮的自訂淺色主題（配合暖色版面）。
 * 色票：一般文字、關鍵字、函式、常數、字串、註解 六種顏色，
 * 對 --code-bg (#f3f0e8) 的對比都在 WCAG AA 4.5:1 以上。
 * 規則越具體（scope 越長）優先權越高，例如 keyword.operator 會蓋過 keyword。
 */

const TEXT = '#1c1b19';
const KEYWORD = '#a3360a';
const FUNCTION = '#5b4bb0';
const CONSTANT = '#1f5f8b';
const STRING = '#2f6b3a';
const COMMENT = '#6f695b'; // 原設計 #7a7466 對比只有 4.08，調深到 4.79

/** @type {import('shiki').ThemeRegistration} */
export default {
	name: 'bighm-warm',
	type: 'light',
	colors: {
		'editor.background': '#f3f0e8',
		'editor.foreground': TEXT,
	},
	tokenColors: [
		{ settings: { foreground: TEXT } },
		{
			scope: ['comment', 'punctuation.definition.comment', 'string.comment'],
			settings: { foreground: COMMENT, fontStyle: 'italic' },
		},
		{
			// const、await、if、return、import、class、SELECT、FROM、Dockerfile 指令、HTML/XML 標籤名
			scope: [
				'keyword',
				'storage',
				'storage.type',
				'storage.modifier',
				'variable.language.this',
				'variable.language.super',
				'entity.name.tag',
				'punctuation.definition.template-expression',
			],
			settings: { foreground: KEYWORD },
		},
		{
			// 運算子（= + => && 等）維持一般文字色，只有文字型運算子（new、typeof、instanceof…）算關鍵字
			scope: ['keyword.operator', 'storage.type.function.arrow', 'punctuation'],
			settings: { foreground: TEXT },
		},
		{
			scope: [
				'keyword.operator.new',
				'keyword.operator.expression',
				'keyword.operator.logical.sql',
				'keyword.operator.word',
			],
			settings: { foreground: KEYWORD },
		},
		{
			// 函式、方法、類別與型別名稱、HTML 屬性名
			scope: [
				'entity.name.function',
				'support.function',
				'meta.function-call.generic',
				'entity.name.method',
				'entity.name.type',
				'entity.name.class',
				'support.class',
				'support.type',
				'entity.other.inherited-class',
				'entity.other.attribute-name',
			],
			settings: { foreground: FUNCTION },
		},
		{
			// 數字、true／false／null／undefined、常數、JSON／YAML／CSS 的屬性名稱
			scope: [
				'constant',
				'constant.numeric',
				'constant.language',
				'constant.character',
				'constant.other',
				'support.constant',
				'variable.other.constant',
				'variable.other.enummember',
				'support.type.property-name',
				'entity.name.tag.yaml',
				'meta.object-literal.key',
				'variable.other.env',
			],
			settings: { foreground: CONSTANT },
		},
		{
			scope: [
				'string',
				'string.quoted',
				'string.template',
				'string.unquoted.plain.out.yaml',
				'punctuation.definition.string',
				'markup.inline.raw',
			],
			settings: { foreground: STRING },
		},
		{
			// 字串內嵌的 ${...} 內容恢復一般文字色
			scope: ['meta.template.expression'],
			settings: { foreground: TEXT },
		},
		{ scope: ['markup.bold'], settings: { fontStyle: 'bold' } },
		{ scope: ['markup.italic'], settings: { fontStyle: 'italic' } },
		{ scope: ['markup.heading'], settings: { foreground: KEYWORD, fontStyle: 'bold' } },
		{ scope: ['markup.inserted'], settings: { foreground: STRING } },
		{ scope: ['markup.deleted'], settings: { foreground: KEYWORD } },
	],
};
