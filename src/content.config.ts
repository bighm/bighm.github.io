import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { TAGS } from './consts';

const blog = defineCollection({
	// src/content/blog/ 底下的 Markdown 檔，檔名（不含 .md）就是網址的 slug
	loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
	schema: ({ image }) =>
		z.object({
			title: z.string(),
			description: z.string(),
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			tags: z.array(z.enum(TAGS)).default([]),
			draft: z.boolean().default(false),
			pinned: z.boolean().default(false),
			cover: image().optional(),
		}),
});

export const collections = { blog };
