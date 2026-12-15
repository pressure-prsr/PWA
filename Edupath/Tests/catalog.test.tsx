import { render, screen, waitFor } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { AuthProvider } from '@/app/providers/AuthProvider';
import { ThemeProvider } from '@/app/providers/ThemeProvider';
import { routeConfig } from '@/app/router';
import { CategoryCard } from '@/features/categories/CategoryCard';
import { CourseCard } from '@/features/courses/CourseCard';
import { categorySchema, courseSchema, toSlug } from '@/lib/validation/catalog';
import { Category, Course } from '@/types/database';

function renderRoute(path: string) {
  const memoryRouter = createMemoryRouter(routeConfig, {
    initialEntries: [path],
  });
  return render(
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider router={memoryRouter} />
      </AuthProvider>
    </ThemeProvider>,
  );
}

describe('EduPath Fase 3 — Dynamic Learning Catalog', () => {
  it('memvalidasi slug helper dan skema kategori & kursus dengan Zod', () => {
    expect(toSlug('Bahasa Inggris Dasar!')).toBe('bahasa-inggris-dasar');

    expect(
      categorySchema.safeParse({
        name: 'Bahasa Inggris',
        slug: 'bahasa-inggris',
        description: 'Belajar bahasa Inggris dari dasar',
      }).success,
    ).toBe(true);

    expect(
      categorySchema.safeParse({
        name: 'A',
        slug: 'INVALID SLUG',
      }).success,
    ).toBe(false);

    expect(
      courseSchema.safeParse({
        category_id: '550e8400-e29b-41d4-a716-446655440000',
        title: 'English Fundamentals',
        slug: 'english-fundamentals',
        difficulty: 'beginner',
        access_tier: 'free',
        status: 'published',
      }).success,
    ).toBe(true);
  });

  it('merender CategoryCard dan CourseCard dengan tautan dinamis', () => {
    const sampleCategory: Category = {
      id: '1',
      parent_id: null,
      name: 'Matematika',
      slug: 'matematika',
      description: 'Konsep berhitung dan logika',
      icon: 'book-open',
      cover_image: null,
      sort_order: 1,
      is_featured: true,
      is_active: true,
      archived_at: null,
      created_at: '',
      updated_at: '',
    };

    const sampleCourse: Course = {
      id: '2',
      category_id: '1',
      title: 'Matematika Dasar',
      slug: 'matematika-dasar',
      description: 'Operasi hitung dan pecahan',
      thumbnail_url: null,
      difficulty: 'beginner',
      language: 'id',
      target_audience: 'Umum',
      access_tier: 'free',
      estimated_minutes: 45,
      status: 'published',
      is_featured: false,
      created_by: null,
      created_at: '',
      updated_at: '',
    };

    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <div>
              <CategoryCard category={sampleCategory} />
              <CourseCard course={sampleCourse} categoryName="Matematika" />
            </div>
          ),
        },
      ],
      { initialEntries: ['/'] },
    );

    render(<RouterProvider router={router} />);
    expect(screen.getAllByText('Matematika')).toHaveLength(2);
    expect(screen.getByText('Unggulan')).toBeInTheDocument();
    expect(screen.getByText('Matematika Dasar')).toBeInTheDocument();
    expect(screen.getByText('45 menit')).toBeInTheDocument();
  });

  it('merender halaman Explore dengan kontrol pencarian, filter, dan empty state dinamis', async () => {
    renderRoute('/explore');
    expect(screen.getByText('Jelajahi Katalog')).toBeInTheDocument();
    expect(screen.getByLabelText('Cari kursus')).toBeInTheDocument();
    expect(screen.getByLabelText('Filter tingkat kesulitan')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Belum Ada Kursus Tersedia')).toBeInTheDocument();
    });
  });

  it('merender empty state ketika detail kursus tidak ditemukan', async () => {
    renderRoute('/courses/kursus-tidak-ada');
    await waitFor(() => {
      expect(screen.getByText('Kursus Tidak Ditemukan')).toBeInTheDocument();
    });
  });
});
