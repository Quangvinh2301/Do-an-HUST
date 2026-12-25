import { createBrowserRouter, Navigate } from 'react-router-dom'
import { AdminCoursesPage } from '@/features/admin/AdminCoursesPage'
import { AdminDashboardPage } from '@/features/admin/AdminDashboardPage'
import { AdminRevenuePage } from '@/features/admin/AdminRevenuePage'
import { AdminUsersPage } from '@/features/admin/AdminUsersPage'
import { AiTelemetryLabPage } from '@/features/ai-lab/AiTelemetryLabPage'
import { ForgotPasswordPage } from '@/features/auth/ForgotPasswordPage'
import { GuestOnly, RequireAuth, RequireRole } from '@/features/auth/guards'
import { LoginPage } from '@/features/auth/LoginPage'
import { OAuthCallbackPage } from '@/features/auth/OAuthCallbackPage'
import { RegisterPage } from '@/features/auth/RegisterPage'
import { CertificatesPage } from '@/features/certificates/CertificatesPage'
import {
  CheckoutPage,
  OrdersHistoryPage,
  PricingPage,
} from '@/features/commerce/PricingAndCheckoutPage'
import { CourseDetailPage } from '@/features/courses/CourseDetailPage'
import { CourseListPage } from '@/features/courses/CourseListPage'
import { CourseFlashcardsPage } from '@/features/flashcards/CourseFlashcardsPage'
import { FlashcardHubPage } from '@/features/flashcards/FlashcardHubPage'
import { FlashcardQuizPage } from '@/features/flashcards/FlashcardQuizPage'
import { FlashcardStudyPage } from '@/features/flashcards/FlashcardStudyPage'
import { ManageFlashcardDeckDetailPage } from '@/features/flashcards/ManageFlashcardDeckDetailPage'
import { ManageFlashcardsPage } from '@/features/flashcards/ManageFlashcardsPage'
import { HomePage } from '@/features/home/HomePage'
import { CourseInfoPage } from '@/features/learning/CourseInfoPage'
import { ExercisesPage } from '@/features/learning/ExercisesPage'
import { FinalTestPage } from '@/features/learning/FinalTestPage'
import { LessonPage } from '@/features/learning/LessonPage'
import { OverviewPage } from '@/features/learning/OverviewPage'
import { SyllabusPage } from '@/features/learning/SyllabusPage'
import { NotFoundPage } from '@/features/NotFoundPage'
import { PlacementTestPage } from '@/features/placement/PlacementTestPage'
import { PracticeLabPage } from '@/features/practice/PracticeLabPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { LandingPage } from '@/features/public/LandingPage'
import {
  CertificateVerifyPage,
  PrivacyPolicyPage,
  TermsPage,
} from '@/features/public/LegalAndVerifyPages'
import { RouteError } from '@/features/RouteError'
import { RunnerPage } from '@/features/runner/RunnerPage'
import { HistoryPage } from '@/features/submissions/HistoryPage'
import { ResultPage } from '@/features/submissions/ResultPage'
import { ReviewPage } from '@/features/submissions/ReviewPage'
import { TeacherAnalyticsPage } from '@/features/teacher/TeacherAnalyticsPage'
import { TeacherCourseDetailPage } from '@/features/teacher/TeacherCourseDetailPage'
import { TeacherCoursesPage } from '@/features/teacher/TeacherCoursesPage'
import { TeacherDashboardPage } from '@/features/teacher/TeacherDashboardPage'
import { TeacherExerciseEditorPage } from '@/features/teacher/TeacherExerciseEditorPage'
import { AppLayout } from '@/layouts/AppLayout'
import { CourseLayout } from '@/layouts/CourseLayout'
import { AdminLayout, TeacherLayout } from '@/layouts/RoleShellLayout'
import { homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

function RootEntry() {
  const user = useAuthStore((s) => s.user)
  if (user) {
    return <Navigate to={homePathForRole(user.role)} replace />
  }
  return <LandingPage />
}

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <RootEntry /> },
      { path: '/landing', element: <LandingPage /> },
      { path: '/privacy', element: <PrivacyPolicyPage /> },
      { path: '/terms', element: <TermsPage /> },
      { path: '/verify', element: <CertificateVerifyPage /> },
      { path: '/verify/:code', element: <CertificateVerifyPage /> },
      { path: '/oauth/callback', element: <OAuthCallbackPage /> },
      {
        element: <GuestOnly />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
          { path: '/forgot-password', element: <ForgotPasswordPage /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <RequireRole allow={['STUDENT']} />,
            children: [
              {
                element: <AppLayout />,
                children: [
                  { path: '/dashboard', element: <HomePage /> },
                  { path: '/courses', element: <CourseListPage /> },
                  { path: '/courses/:courseId', element: <CourseDetailPage /> },
                  { path: '/pricing', element: <PricingPage /> },
                  { path: '/checkout', element: <CheckoutPage /> },
                  { path: '/orders', element: <OrdersHistoryPage /> },
                  { path: '/certificates', element: <CertificatesPage /> },
                  { path: '/placement-test', element: <PlacementTestPage /> },
                  { path: '/practice-lab', element: <PracticeLabPage /> },
                  { path: '/ai-lab', element: <AiTelemetryLabPage /> },
                  { path: '/flashcards', element: <FlashcardHubPage /> },
                  { path: '/flashcards/:deckId', element: <FlashcardStudyPage /> },
                  { path: '/history', element: <HistoryPage /> },
                  { path: '/profile', element: <ProfilePage /> },
                  { path: '/submissions/:submissionId', element: <ResultPage /> },
                ],
              },
              {
                path: '/learn/:courseId/:sectionId',
                element: <CourseLayout />,
                children: [
                  { index: true, element: <Navigate to="overview" replace /> },
                  { path: 'overview', element: <OverviewPage /> },
                  { path: 'syllabus', element: <SyllabusPage /> },
                  { path: 'flashcards', element: <CourseFlashcardsPage /> },
                  { path: 'exercises', element: <ExercisesPage /> },
                  { path: 'final-test', element: <FinalTestPage /> },
                  { path: 'info', element: <CourseInfoPage /> },
                ],
              },
              {
                path: '/flashcards/:deckId/quiz',
                element: <FlashcardQuizPage />,
              },
              {
                path: '/learn/:courseId/:sectionId/lessons/:lessonId',
                element: <LessonPage />,
              },
              { path: '/run/:exerciseId', element: <RunnerPage /> },
              { path: '/submissions/:submissionId/review', element: <ReviewPage /> },
            ],
          },
          {
            path: '/teacher',
            element: <RequireRole allow={['TEACHER']} />,
            children: [
              {
                element: <TeacherLayout />,
                children: [
                  { index: true, element: <TeacherDashboardPage /> },
                  { path: 'analytics', element: <TeacherAnalyticsPage /> },
                  { path: 'ai-lab', element: <AiTelemetryLabPage /> },
                  { path: 'courses', element: <TeacherCoursesPage /> },
                  { path: 'courses/:courseId', element: <TeacherCourseDetailPage /> },
                  { path: 'flashcards', element: <ManageFlashcardsPage /> },
                  { path: 'flashcards/:deckId', element: <ManageFlashcardDeckDetailPage /> },
                  { path: 'exercises/new', element: <TeacherExerciseEditorPage /> },
                  { path: 'exercises/:exerciseId', element: <TeacherExerciseEditorPage /> },
                ],
              },
            ],
          },
          {
            path: '/admin',
            element: <RequireRole allow={['ADMIN']} />,
            children: [
              {
                element: <AdminLayout />,
                children: [
                  { index: true, element: <AdminDashboardPage /> },
                  { path: 'revenue', element: <AdminRevenuePage /> },
                  { path: 'analytics', element: <TeacherAnalyticsPage /> },
                  { path: 'ai-lab', element: <AiTelemetryLabPage /> },
                  { path: 'courses', element: <AdminCoursesPage /> },
                  { path: 'flashcards', element: <ManageFlashcardsPage /> },
                  { path: 'flashcards/:deckId', element: <ManageFlashcardDeckDetailPage /> },
                  { path: 'users', element: <AdminUsersPage /> },
                ],
              },
            ],
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
