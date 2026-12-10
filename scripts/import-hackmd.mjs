#!/usr/bin/env node
/*
 * 從 HackMD 匯入一篇筆記到 src/content/blog/<slug>.md
 *
 * 用法：node scripts/import-hackmd.mjs <noteId> <slug>
 *
 * - 檔案已存在：只更新內文，保留原有的 frontmatter
 * - 檔案不存在：自動產生 frontmatter，draft 預設為 true
 * - API token 讀自 .env 的 HACKMD_TOKEN（.env 不可 commit）
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { API } from '@hackmd/api';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BLOG_DIR = path.join(ROOT, 'src', 'content', 'blog');

/** 開頭的 YAML frontmatter（--- ... ---） */
const FRONTMATTER_RE = /^﻿?---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/;

/**
 * 讀取 .env 到 process.env（用 Node 內建的 loadEnvFile，不需要 dotenv）
 * @author scott
 * @lastModified 2026-12-10 by scott
 * @returns {void}
 */
function loadEnv() {
	const envPath = path.join(ROOT, '.env');
	if (existsSync(envPath)) process.loadEnvFile(envPath);
}

/**
 * 整理 HackMD 的內文：去掉 HackMD 自己的 frontmatter、[TOC] 標記，
 * 以及和標題相同的第一個 H1（文章頁已經會顯示標題）
 * @author scott
 * @lastModified 2026-12-10 by scott
 * @param {string} content HackMD 筆記原文
 * @param {string} title 筆記標題
 * @returns {string} 整理後的 Markdown 內文
 */
function cleanContent(content, title) {
	let body = content.replace(/\r\n/g, '\n').replace(FRONTMATTER_RE, '');
	body = body.replace(/^\s*\[TOC\]\s*$/gim, '');
	body = body.replace(/^\s*#\s+(.+?)\s*#*\s*\n/, (line, h1) => (h1.trim() === title.trim() ? '' : line));
	return body.trim() + '\n';
}

/**
 * 取得今天的日期（本地時區），格式 YYYY-MM-DD
 * @author scott
 * @lastModified 2026-12-10 by scott
 * @returns {string} 日期字串
 */
function today() {
	const d = new Date();
	const pad = (n) => String(n).padStart(2, '0');
	return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/**
 * 產生新文章的 frontmatter。字串用 JSON.stringify 加引號，冒號、引號等字元不會弄壞 YAML。
 * @author scott
 * @lastModified 2026-12-10 by scott
 * @param {{ title: string, description?: string }} note HackMD 筆記
 * @returns {string} frontmatter 文字（含前後 ---）
 */
function buildFrontmatter(note) {
	const description = note.description?.trim() || '待補：一兩句摘要（列表頁、SEO、社群分享預覽用）';
	return [
		'---',
		`title: ${JSON.stringify(note.title)}`,
		`description: ${JSON.stringify(description)}`,
		`pubDate: ${today()}`,
		'# updatedDate: 2026-12-15',
		'tags: []   # 從這四個選：後端踩坑、容器與維運、資安合規實戰、雜談與思考',
		'draft: true',
		'pinned: false',
		'# cover: ./cover.png',
		'---',
		'',
	].join('\n');
}

/**
 * 主程式：讀取 HackMD 筆記並寫入 src/content/blog/<slug>.md
 * @author scott
 * @lastModified 2026-12-10 by scott
 * @returns {Promise<void>}
 */
async function main() {
	const [noteId, slug] = process.argv.slice(2);
	if (!noteId || !slug) {
		throw new Error('用法：node scripts/import-hackmd.mjs <noteId> <slug>');
	}
	// slug 會變成檔名和網址，只允許小寫英數與連字號，避免寫到 blog 資料夾以外
	if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
		throw new Error(`slug 只能用小寫英文、數字和連字號：${slug}`);
	}
	if (!/^[\w-]+$/.test(noteId)) {
		throw new Error(`noteId 格式不正確：${noteId}`);
	}

	loadEnv();
	const token = process.env.HACKMD_TOKEN;
	if (!token) {
		throw new Error('找不到 HACKMD_TOKEN：請複製 .env.example 為 .env 並填入 HackMD API token');
	}

	const client = new API(token);
	const note = await client.getNote(noteId);
	const body = cleanContent(note.content ?? '', note.title ?? '');

	const filePath = path.join(BLOG_DIR, `${slug}.md`);
	let frontmatter;
	let action;
	if (existsSync(filePath)) {
		const existing = await readFile(filePath, 'utf8');
		const match = existing.match(FRONTMATTER_RE);
		if (!match) throw new Error(`${filePath} 沒有 frontmatter，為避免覆蓋請先手動處理`);
		frontmatter = match[0].replace(/^﻿/, '').replace(/\r\n/g, '\n').trimEnd() + '\n';
		action = '已更新內文（保留原有 frontmatter）';
	} else {
		frontmatter = buildFrontmatter({ title: note.title ?? slug, description: note.description });
		action = '已建立新文章（draft: true）';
	}

	await mkdir(BLOG_DIR, { recursive: true });
	await writeFile(filePath, `${frontmatter}\n${body}`, 'utf8');
	console.log(`${action}：${path.relative(ROOT, filePath)}`);
	console.log(`標題：${note.title}`);
}

try {
	await main();
} catch (err) {
	const status = err.response?.status ?? err.code;
	console.error(`匯入失敗${status ? `（${status}）` : ''}：${err.message}`);
	process.exitCode = 1;
}
