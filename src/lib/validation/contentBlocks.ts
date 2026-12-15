import { z } from 'zod';
import { ContentBlock } from '@/types/contentBlocks';

export const contentBlockSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string().min(1),
    type: z.literal('heading'),
    level: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    text: z.string().trim().min(1, 'Teks heading tidak boleh kosong.'),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('paragraph'),
    text: z.string().trim().min(1, 'Teks paragraf tidak boleh kosong.'),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('image'),
    url: z.string().url('URL gambar tidak valid.'),
    alt: z.string().trim().min(1, 'Alt text gambar wajib diisi.'),
    caption: z.string().optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('video'),
    url: z.string().url('URL video tidak valid.'),
    title: z.string().optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('audio'),
    url: z.string().url('URL audio tidak valid.'),
    title: z.string().optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('table'),
    headers: z.array(z.string()).min(1, 'Tabel harus memiliki minimal 1 kolom.'),
    rows: z.array(z.array(z.string())),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('formula'),
    expression: z.string().trim().min(1, 'Rumus tidak boleh kosong.'),
    caption: z.string().optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('code'),
    language: z.string().trim().min(1),
    code: z.string().min(1, 'Kode tidak boleh kosong.'),
    filename: z.string().optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('example'),
    title: z.string().optional(),
    body: z.string().trim().min(1, 'Isi contoh tidak boleh kosong.'),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('note'),
    title: z.string().optional(),
    body: z.string().trim().min(1, 'Isi catatan tidak boleh kosong.'),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('warning'),
    title: z.string().optional(),
    body: z.string().trim().min(1, 'Isi peringatan tidak boleh kosong.'),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('quote'),
    text: z.string().trim().min(1, 'Teks kutipan tidak boleh kosong.'),
    author: z.string().optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('list'),
    ordered: z.boolean(),
    items: z.array(z.string().min(1)).min(1, 'Daftar minimal memiliki 1 item.'),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('exercise'),
    prompt: z.string().trim().min(1, 'Instruksi latihan tidak boleh kosong.'),
    hint: z.string().optional(),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('summary'),
    title: z.string().optional(),
    points: z.array(z.string().min(1)).min(1, 'Ringkasan minimal memiliki 1 poin.'),
  }),
  z.object({
    id: z.string().min(1),
    type: z.literal('divider'),
  }),
]);

export const contentBlocksArraySchema = z.array(contentBlockSchema);

export function validateContentBlocks(blocks: unknown): {
  valid: boolean;
  data: ContentBlock[];
  error: string | null;
} {
  const parsed = contentBlocksArraySchema.safeParse(blocks);
  if (!parsed.success) {
    return {
      valid: false,
      data: [],
      error: parsed.error.issues[0]?.message ?? 'Format blok konten tidak valid.',
    };
  }
  return {
    valid: true,
    data: parsed.data as ContentBlock[],
    error: null,
  };
}
