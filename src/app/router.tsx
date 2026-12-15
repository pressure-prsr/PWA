import { createBrowserRouter } from 'react-router-dom';
import { AdminLayout, AppLayout, PublicLayout } from '@/components/layout';
import { ProtectedRoute } from '@/components/navigation/ProtectedRoute';
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage';
import { AdminSettingsPage } from '@/features/admin/AdminSettingsPage';
import { CategoryManagerPage } from '@/features/admin/CategoryManagerPage';
import { ChapterManagerPage } from '@/features/admin/ChapterManagerPage';
import { ContentReviewPage } from '@/features/admin/ContentReviewPage';
import { CourseManagerPage } from '@/features/admin/CourseManagerPage';
import { LessonEditorPage } from '@/features/admin/LessonEditorPage';
import { LevelManagerPage } from '@/features/admin/LevelManagerPage';
import { PaymentLogsPage } from '@/features/admin/PaymentLogsPage';
import { QuestionManagerPage } from '@/features/admin/QuestionManagerPage';
import { SubscriptionManagerPage } from '@/features/admin/SubscriptionManagerPage';
import { UserManagerPage } from '@/features/admin/UserManagerPage';
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { ProfilePage } from '@/features/auth/ProfilePage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { SettingsPage } from '@/features/auth/SettingsPage';
import { CourseDetailPage } from '@/features/courses/CourseDetailPage';
import { ExplorePage } from '@/features/courses/ExplorePage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { AchievementsPage } from '@/features/gamification/AchievementsPage';
import { LessonPage } from '@/features/lessons/LessonPage';
import { FavoritesPage } from '@/features/progress/FavoritesPage';
import { MyLearningPage } from '@/features/progress/MyLearningPage';
import { LandingPage } from '@/features/public/LandingPage';
import { NotFoundPage } from '@/features/public/NotFoundPage';
import { PlaceholderPage } from '@/features/public/PlaceholderPage';
import { QuizPage } from '@/features/quizzes/QuizPage';
import { QuizResultPage } from '@/features/quizzes/QuizResultPage';
import { StatisticsPage } from '@/features/statistics/StatisticsPage';
import { PricingPage } from '@/features/subscriptions/PricingPage';
import { SubscriptionPage } from '@/features/subscriptions/SubscriptionPage';

export const routeConfig = [
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      {
        path: '/about',
        element: (
          <PlaceholderPage
            title="Tentang EduPath"
            description="EduPath adalah platform pendidikan digital multi-kategori berbasis Progressive Web Application."
            phase="Publik"
          />
        ),
      },
      { path: '/explore', element: <ExplorePage /> },
      { path: '/explore/:categorySlug', element: <ExplorePage /> },
      { path: '/courses/:courseSlug', element: <CourseDetailPage /> },
      { path: '/pricing', element: <PricingPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/forgot-password', element: <ForgotPasswordPage /> },
      {
        path: '/privacy',
        element: (
          <PlaceholderPage
            title="Kebijakan Privasi"
            description="Ketentuan pengelolaan data pengguna EduPath."
            phase="Publik"
          />
        ),
      },
      {
        path: '/terms',
        element: (
          <PlaceholderPage
            title="Syarat & Ketentuan"
            description="Ketentuan penggunaan layanan EduPath."
            phase="Publik"
          />
        ),
      },
    ],
  },
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'my-learning', element: <MyLearningPage /> },
      { path: 'favorites', element: <FavoritesPage /> },
      { path: 'lesson/:lessonId', element: <LessonPage /> },
      { path: 'quiz/:quizId', element: <QuizPage /> },
      { path: 'results/:attemptId', element: <QuizResultPage /> },
      { path: 'statistics', element: <StatisticsPage /> },
      { path: 'achievements', element: <AchievementsPage /> },
      { path: 'subscription', element: <SubscriptionPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute requireStaff>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: 'categories', element: <CategoryManagerPage /> },
      { path: 'courses', element: <CourseManagerPage /> },
      { path: 'levels', element: <LevelManagerPage /> },
      { path: 'chapters', element: <ChapterManagerPage /> },
      { path: 'lessons', element: <LessonEditorPage /> },
      { path: 'questions', element: <QuestionManagerPage /> },
      { path: 'users', element: <UserManagerPage /> },
      { path: 'subscriptions', element: <SubscriptionManagerPage /> },
      { path: 'payments', element: <PaymentLogsPage /> },
      { path: 'reviews', element: <ContentReviewPage /> },
      { path: 'settings', element: <AdminSettingsPage /> },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
];

export const router = createBrowserRouter(routeConfig);
