import { z } from 'zod';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Nama kategori minimal 2 karakter.').max(80),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug minimal 2 karakter.')
    .regex(slugRegex, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung (-).'),
  description: z.string().trim().max(500).default(''),
  parent_id: z.string().uuid().nullable().optional(),
  icon: z.string().trim().min(1).default('book-open'),
  sort_order: z.coerce.number().int().min(0).default(0),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
});

export const courseSchema = z.object({
  category_id: z.string().uuid('Pilih kategori yang valid.'),
  title: z.string().trim().min(3, 'Judul kursus minimal 3 karakter.').max(120),
  slug: z
    .string()
    .trim()
    .min(3, 'Slug minimal 3 karakter.')
    .regex(slugRegex, 'Slug hanya boleh huruf kecil, angka, dan tanda hubung (-).'),
  description: z.string().trim().max(1000).default(''),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  language: z.string().trim().min(2).default('id'),
  target_audience: z.string().trim().min(2).default('Umum'),
  access_tier: z.enum(['free', 'premium']).default('free'),
  estimated_minutes: z.coerce.number().int().min(0).default(0),
  status: z
    .enum(['draft', 'pending_review', 'approved', 'published', 'archived'])
    .default('draft'),
  is_featured: z.boolean().default(false),
});

export type CategoryInput = z.infer<typeof categorySchema>;
export type CourseInput = z.infer<typeof courseSchema>;

export function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
