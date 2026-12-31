import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
// One Markdown file per article. The file name is its address: src/content/news/x.md -> /news/x/
const article = z.object({
  title: z.string().max(60),
  description: z.string().max(155),
  date: z.string().regex(/^\d{4}-\d\d-\d\d$/),
  /** Fill in only when the text really changed after publishing. */
  updated: z.string().regex(/^\d{4}-\d\d-\d\d$/).optional(),
  /** Lower comes first among articles of the same day. */
  order: z.number().default(0),
  /** Foods the article is about. The first one gives the drawing. */
  foods: z.array(z.string()).min(1),
  caption: z.string().optional(),
  /** Type pages that link to it, such as /fruits/. */
  types: z.array(z.string()).default([]),
  short: z.array(z.string()).min(2).max(4),
  sources: z.array(z.object({ name: z.string(), url: z.url() })).min(1),
});
export const collections = {
  // The text of a food's own page. The file name is the id of the food.
  about: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/about' }), schema: z.object({ title: z.string().max(90), /** Numbers in the text that are not nutrients of a record, checked by hand. */ said: z.array(z.number()).optional() }) }),
  news: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/news' }), schema: article }),
  guides: defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/guides' }), schema: article }),
};
