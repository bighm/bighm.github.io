import { type CollectionEntry, getCollection } from 'astro:content';

/**
 * 取得要顯示的文章，依發布日期新到舊排序。
 * `astro dev` 時包含草稿，正式建置（build）時排除 draft: true 的文章。
 * 所有列表、文章頁、標籤頁、RSS 都經過這裡，草稿才不會漏出去。
 * @author scott
 * @lastModified 2026-12-10 by scott
 * @returns {Promise<CollectionEntry<'blog'>[]>} 文章清單
 */
export async function getPosts(): Promise<CollectionEntry<'blog'>[]> {
	const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
