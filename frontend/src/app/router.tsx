import { lazy, Suspense, type ComponentType } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { PageLoader } from '@/components/ui/states'
import { GuestOnly, RequireAuth, RequireRole } from '@/features/auth/guards'
import { LandingPage } from '@/features/public/LandingPage'
import { RouteError } from '@/features/RouteError'
import { homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'

function lazyPage<T extends Record<string, unknown>, K extends keyof T>(
  loader: () => Promise<T>,
  exportName: K,
) {
  const Comp = lazy(async () => {
    try {
      const mod = await loader()
      return { default: mod[exportName] as ComponentType }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      const isChunkError =
        msg.includes('Failed to fetch dynamically imported module') ||
        msg.includes('Importing a module script failed') ||
        msg.includes('Loading chunk') ||
        msg.includes('error loading dynamically imported module')
      if (isChunkError && typeof window !== 'undefined') {
        const guardKey = `chunk_reload_${window.location.pathname}`
        const lastReload = Number(sessionStorage.getItem(guardKey) || '0')
        if (Date.now() - lastReload > 15_000) {
          sessionStorage.setItem(guardKey, String(Date.now()))
          window.location.reload()
          return new Promise<never>(() => {})
        }
      }
      throw err
    }
  })
  return function LazyRouteWrapper() {
    return (
      <Suspense fallback={<PageLoader />}>
        <Comp />
      </Suspense>
    )
  }
}

// Layouts (lazy-loaded only after login)
const AppLayout = lazyPage(() => import('@/layouts/AppLayout'), 'AppLayout')
const CourseLayout = lazyPage(() => import('@/layouts/CourseLayout'), 'CourseLayout')
const TeacherLayout = lazyPage(() => import('@/layouts/RoleShellLayout'), 'TeacherLayout')
const AdminLayout = lazyPage(() => import('@/layouts/RoleShellLayout'), 'AdminLayout')

// Public & Auth routes
const LoginPage = lazyPage(() => import('@/features/auth/LoginPage'), 'LoginPage')
const RegisterPage = lazyPage(() => import('@/features/auth/RegisterPage'), 'RegisterPage')
const ForgotPasswordPage = lazyPage(() => import('@/features/auth/ForgotPasswordPage'), 'ForgotPasswordPage')
const OAuthCallbackPage = lazyPage(() => import('@/features/auth/OAuthCallbackPage'), 'OAuthCallbackPage')
const PrivacyPolicyPage = lazyPage(() => import('@/features/public/LegalAndVerifyPages'), 'PrivacyPolicyPage')
const TermsPage = lazyPage(() => import('@/features/public/LegalAndVerifyPages'), 'TermsPage')
const CertificateVerifyPage = lazyPage(() => import('@/features/public/LegalAndVerifyPages'), 'CertificateVerifyPage')
const NotFoundPage = lazyPage(() => import('@/features/NotFoundPage'), 'NotFoundPage')

// Student routes
const HomePage = lazyPage(() => import('@/features/home/HomePage'), 'HomePage')
const CourseListPage = lazyPage(() => import('@/features/courses/CourseListPage'), 'CourseListPage')
const CourseDetailPage = lazyPage(() => import('@/features/courses/CourseDetailPage'), 'CourseDetailPage')
const PricingPage = lazyPage(() => import('@/features/commerce/PricingAndCheckoutPage'), 'PricingPage')
const CheckoutPage = lazyPage(() => import('@/features/commerce/PricingAndCheckoutPage'), 'CheckoutPage')
const OrdersHistoryPage = lazyPage(() => import('@/features/commerce/PricingAndCheckoutPage'), 'OrdersHistoryPage')
const CertificatesPage = lazyPage(() => import('@/features/certificates/CertificatesPage'), 'CertificatesPage')
const PlacementTestPage = lazyPage(() => import('@/features/placement/PlacementTestPage'), 'PlacementTestPage')
const PracticeLabPage = lazyPage(() => import('@/features/practice/PracticeLabPage'), 'PracticeLabPage')
const AiTelemetryLabPage = lazyPage(() => import('@/features/ai-lab/AiTelemetryLabPage'), 'AiTelemetryLabPage')
const FlashcardHubPage = lazyPage(() => import('@/features/flashcards/FlashcardHubPage'), 'FlashcardHubPage')
const FlashcardStudyPage = lazyPage(() => import('@/features/flashcards/FlashcardStudyPage'), 'FlashcardStudyPage')
const FlashcardQuizPage = lazyPage(() => import('@/features/flashcards/FlashcardQuizPage'), 'FlashcardQuizPage')
const CourseFlashcardsPage = lazyPage(() => import('@/features/flashcards/CourseFlashcardsPage'), 'CourseFlashcardsPage')
const HistoryPage = lazyPage(() => import('@/features/submissions/HistoryPage'), 'HistoryPage')
const ProfilePage = lazyPage(() => import('@/features/profile/ProfilePage'), 'ProfilePage')
const ResultPage = lazyPage(() => import('@/features/submissions/ResultPage'), 'ResultPage')
const ReviewPage = lazyPage(() => import('@/features/submissions/ReviewPage'), 'ReviewPage')
const OverviewPage = lazyPage(() => import('@/features/learning/OverviewPage'), 'OverviewPage')
const SyllabusPage = lazyPage(() => import('@/features/learning/SyllabusPage'), 'SyllabusPage')
const ExercisesPage = lazyPage(() => import('@/features/learning/ExercisesPage'), 'ExercisesPage')
const FinalTestPage = lazyPage(() => import('@/features/learning/FinalTestPage'), 'FinalTestPage')
const CourseInfoPage = lazyPage(() => import('@/features/learning/CourseInfoPage'), 'CourseInfoPage')
const LessonPage = lazyPage(() => import('@/features/learning/LessonPage'), 'LessonPage')
const RunnerPage = lazyPage(() => import('@/features/runner/RunnerPage'), 'RunnerPage')

// Teacher & Admin routes (never downloaded by students or visitors)
const TeacherDashboardPage = lazyPage(() => import('@/features/teacher/TeacherDashboardPage'), 'TeacherDashboardPage')
const TeacherAnalyticsPage = lazyPage(() => import('@/features/teacher/TeacherAnalyticsPage'), 'TeacherAnalyticsPage')
const TeacherCoursesPage = lazyPage(() => import('@/features/teacher/TeacherCoursesPage'), 'TeacherCoursesPage')
const TeacherCourseDetailPage = lazyPage(() => import('@/features/teacher/TeacherCourseDetailPage'), 'TeacherCourseDetailPage')
const TeacherExerciseEditorPage = lazyPage(() => import('@/features/teacher/TeacherExerciseEditorPage'), 'TeacherExerciseEditorPage')
const ManageFlashcardsPage = lazyPage(() => import('@/features/flashcards/ManageFlashcardsPage'), 'ManageFlashcardsPage')
const ManageFlashcardDeckDetailPage = lazyPage(() => import('@/features/flashcards/ManageFlashcardDeckDetailPage'), 'ManageFlashcardDeckDetailPage')
const AdminDashboardPage = lazyPage(() => import('@/features/admin/AdminDashboardPage'), 'AdminDashboardPage')
const AdminRevenuePage = lazyPage(() => import('@/features/admin/AdminRevenuePage'), 'AdminRevenuePage')
const AdminCoursesPage = lazyPage(() => import('@/features/admin/AdminCoursesPage'), 'AdminCoursesPage')
const AdminUsersPage = lazyPage(() => import('@/features/admin/AdminUsersPage'), 'AdminUsersPage')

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
      { path: '/verify-certificate', element: <Navigate to="/verify" replace /> },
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
