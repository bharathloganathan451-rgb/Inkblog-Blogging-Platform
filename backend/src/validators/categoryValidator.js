import { z } from 'zod';

export const createCategorySchema = z.object({
  name: z
    .string({ required_error: 'Category name is required' })
    .trim()
    .min(2, 'Category name must be at least 2 characters')
    .max(60, 'Category name must be at most 60 characters'),
  description: z.string().trim().max(300).optional().nullable(),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createTagSchema = z.object({
  name: z
    .string({ required_error: 'Tag name is required' })
    .trim()
    .min(2, 'Tag name must be at least 2 characters')
    .max(40, 'Tag name must be at most 40 characters'),
});
