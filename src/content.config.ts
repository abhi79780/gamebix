import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const editorial = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/editorial' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.enum(['guide', 'review', 'tips']),
    publishedAt: z.string(),
    relatedCategory: z.string().optional(),
  }),
});

export const collections = { editorial };
