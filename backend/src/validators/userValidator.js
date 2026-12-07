import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80).optional(),
  bio: z.string().trim().max(600, 'Bio must be at most 600 characters').optional().nullable(),
  avatar: z.string().trim().max(500).optional().nullable(),
  website: z
    .string()
    .trim()
    .max(200)
    .refine(
      (val) => !val || val.startsWith('http://') || val.startsWith('https://'),
      'Website URL must start with http:// or https://'
    )
    .optional()
    .nullable(),
  location: z.string().trim().max(100).optional().nullable(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(100, 'New password must be at most 100 characters'),
});

export const adminUpdateUserSchema = z.object({
  role: z.enum(['USER', 'ADMIN']).optional(),
  isActive: z.boolean().optional(),
});
