import { z } from 'zod';

export const createPostSchema = z.object({
  title: z
    .string({ required_error: 'Title is required' })
    .trim()
    .min(3, 'Title must be at least 3 characters')
    .max(180, 'Title must be at most 180 characters'),
  subtitle: z.string().trim().max(260, 'Subtitle must be at most 260 characters').optional().nullable(),
  excerpt: z.string().trim().max(400).optional().nullable(),
  content: z
    .string({ required_error: 'Article content is required' })
    .min(10, 'Content must be at least 10 characters'),
  coverImage: z.string().trim().max(500).optional().nullable(),
  categoryId: z.string({ required_error: 'Category is required' }).min(1, 'Category is required'),
  tags: z.array(z.string().trim().min(1).max(40)).max(10).optional().default([]),
  status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional().default('DRAFT'),
});

export const updatePostSchema = createPostSchema.partial().extend({
  isFeatured: z.boolean().optional(),
});
