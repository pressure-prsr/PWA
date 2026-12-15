# EduPath

Platform pendidikan digital multi-kategori berbasis Progressive Web Application (PWA).

## Status Implementasi
- **Fase 1 — Project Foundation:** React + Vite + TypeScript, Tailwind CSS design tokens, komponen UI reusable, layout responsif, dan routing dasar.
- **Fase 2 — Backend Foundation:** Skema migrasi PostgreSQL (`0001–0003`), RLS, trigger profil/role, `authService`, `profileService`, `AuthProvider`, `ProtectedRoute`, dan halaman autentikasi.
- **Fase 3 — Dynamic Learning Catalog:** `categoryService`, `courseService`, `ExplorePage`, `CourseDetailPage`, `CategoryManagerPage`, dan `CourseManagerPage`.
- **Fase 4 — Learning Engine:** Migrasi `0004_learning_progress.sql`, 16 tipe *Content Block*, `ContentBlockRenderer`, `lessonService`, `progressService`, `LessonPage`, dan editor kurikulum.
- **Fase 5 — Quiz Engine:** Migrasi `0005_quiz_engine.sql` (kunci jawaban terproteksi RLS & RPC penilaian backend), `quizService`, `QuestionRenderer`, `QuizPage`, `QuizResultPage`, dan `QuestionManagerPage`.
- **Fase 6 — User Experience:** Migrasi `0006_user_experience.sql`, `analyticsService`, `favoritesService`, `DashboardPage`, `MyLearningPage`, `FavoritesPage`, `StatisticsPage`, `ProfilePage`, dan `SettingsPage`.
- **Fase 7 — PWA:** `manifest.webmanifest`, ikon PWA, `public/sw.js`, `public/offline.html`, `OfflineBanner`, dan antrean progres offline IndexedDB.
- **Fase 8 — Monetization:** Migrasi `0007_monetization.sql` (`subscription_plans`, `subscriptions`, `payments`, `payment_webhook_events`, `has_active_premium` RLS pada `lessons`), Edge Function `supabase/functions/payment-webhook/index.ts`, `subscriptionService`, `paymentService`, `PricingPage`, dan `SubscriptionPage`.
- **Fase 9 — Admin Panel:** Migrasi `0008_admin_reviews.sql` (`content_reviews`, `content_reports`, `user_notes`, `admin_audit_logs`), `adminService`, `AdminDashboardPage`, `UserManagerPage`, `SubscriptionManagerPage`, `PaymentLogsPage`, `ContentReviewPage`, dan `AdminSettingsPage`.
- **Fase 10 — Gamification:** Migrasi `0009_gamification.sql` (`user_xp`, `xp_transactions`, `achievements`, `user_achievements`, `user_streaks`, RPC `award_user_xp` dengan anti-spoofing RLS), `gamificationService`, dan `AchievementsPage`.

## Konfigurasi Supabase
1. Salin `.env.example` menjadi `.env` dan isi `VITE_SUPABASE_URL` serta `VITE_SUPABASE_ANON_KEY`.
2. Jalankan migrasi SQL secara berurutan di Supabase SQL Editor atau Supabase CLI (`0001` hingga `0009`).
3. Deploy Edge Function `supabase/functions/payment-webhook` dengan secret `PAYMENT_WEBHOOK_SECRET`.

## Menjalankan Proyek

```bash
npm install
npm run dev
npm run build
npm run test
```
