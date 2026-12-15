import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { ContentBlockRenderer } from '@/features/lessons/ContentBlockRenderer';
import { validateContentBlocks } from '@/lib/validation/contentBlocks';
import { ContentBlock } from '@/types/contentBlocks';

describe('EduPath Fase 4 — Learning Engine & Content Block System', () => {
  it('memvalidasi blok konten yang valid dan menolak blok tidak valid', () => {
    const validBlocks: ContentBlock[] = [
      { id: '1', type: 'heading', level: 2, text: 'Persamaan Linear' },
      { id: '2', type: 'paragraph', text: 'Bentuk umum persamaan linear satu variabel.' },
      { id: '3', type: 'formula', expression: 'ax + b = 0', caption: 'Rumus dasar' },
      { id: '4', type: 'code', language: 'python', code: 'print(2 + 3)' },
      { id: '5', type: 'divider' },
    ];

    expect(validateContentBlocks(validBlocks).valid).toBe(true);
    expect(validateContentBlocks([{ id: '1', type: 'heading', level: 2, text: '' }]).valid).toBe(
      false,
    );
  });

  it('merender berbagai jenis ContentBlock secara universal', () => {
    const blocks: ContentBlock[] = [
      { id: 'b1', type: 'heading', level: 1, text: 'Dasar Pecahan' },
      { id: 'b2', type: 'paragraph', text: 'Pecahan menyatakan bagian dari keseluruhan.' },
      { id: 'b3', type: 'formula', expression: '1/2 + 1/4 = 3/4' },
      { id: 'b4', type: 'code', language: 'ts', code: 'const half = 0.5;' },
      { id: 'b5', type: 'example', title: 'Contoh Kue', body: 'Setengah loyang kue.' },
      { id: 'b6', type: 'note', body: 'Penyebut tidak boleh nol.' },
      { id: 'b7', type: 'warning', body: 'Perhatikan tanda negatif.' },
      { id: 'b8', type: 'quote', text: 'Matematika adalah bahasa alam.', author: 'Galileo' },
      { id: 'b9', type: 'list', ordered: true, items: ['Pembilang', 'Penyebut'] },
      { id: 'b10', type: 'table', headers: ['Simbol', 'Nilai'], rows: [['1/2', '0.5']] },
      { id: 'b11', type: 'exercise', prompt: 'Hitung 1/3 + 1/3', hint: 'Penyebut sama' },
      { id: 'b12', type: 'summary', points: ['Pecahan memiliki pembilang dan penyebut.'] },
      { id: 'b13', type: 'divider' },
    ];

    render(<ContentBlockRenderer blocks={blocks} />);

    expect(screen.getByText('Dasar Pecahan')).toBeInTheDocument();
    expect(screen.getByText('1/2 + 1/4 = 3/4')).toBeInTheDocument();
    expect(screen.getByText('const half = 0.5;')).toBeInTheDocument();
    expect(screen.getByText('Contoh Kue')).toBeInTheDocument();
    expect(screen.getByText('Penyebut tidak boleh nol.')).toBeInTheDocument();
    expect(screen.getByText('Perhatikan tanda negatif.')).toBeInTheDocument();
    expect(screen.getByText('Pembilang')).toBeInTheDocument();
    expect(screen.getByText('Hitung 1/3 + 1/3')).toBeInTheDocument();
    expect(screen.getByText('Pecahan memiliki pembilang dan penyebut.')).toBeInTheDocument();
  });

  it('menampilkan pesan kosong jika tidak ada blok konten', () => {
    render(<ContentBlockRenderer blocks={[]} />);
    expect(screen.getByText('Materi belum memiliki blok konten.')).toBeInTheDocument();
  });
});
