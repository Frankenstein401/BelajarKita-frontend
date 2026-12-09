import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/AuthContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { UiProvider } from '@/contexts/UiContext';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { ChatDrawer } from '@/components/ChatDrawer';
import { CreateDiscussionModal } from '@/components/CreateDiscussionModal';
import { LandingPage } from '@/pages/LandingPage';
import { ExplorerPage } from '@/pages/ExplorerPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';

const LearnHubPage = lazy(() =>
  import('@/pages/LearnHubPage').then((m) => ({ default: m.LearnHubPage })),
);
const CourseDetailPage = lazy(() =>
  import('@/pages/CourseDetailPage').then((m) => ({
    default: m.CourseDetailPage,
  })),
);
const LessonPlayerPage = lazy(() =>
  import('@/pages/LessonPlayerPage').then((m) => ({
    default: m.LessonPlayerPage,
  })),
);
const TryoutDetailPage = lazy(() =>
  import('@/pages/TryoutDetailPage').then((m) => ({
    default: m.TryoutDetailPage,
  })),
);
const ExamRunnerPage = lazy(() =>
  import('@/pages/ExamRunnerPage').then((m) => ({ default: m.ExamRunnerPage })),
);
const AttemptReviewPage = lazy(() =>
  import('@/pages/AttemptReviewPage').then((m) => ({
    default: m.AttemptReviewPage,
  })),
);
const WalletPage = lazy(() =>
  import('@/pages/WalletPage').then((m) => ({ default: m.WalletPage })),
);
const CommunityPage = lazy(() =>
  import('@/pages/CommunityPage').then((m) => ({ default: m.CommunityPage })),
);
const DiscussionDetailPage = lazy(() =>
  import('@/pages/DiscussionDetailPage').then((m) => ({
    default: m.DiscussionDetailPage,
  })),
);
const NotificationsPage = lazy(() =>
  import('@/pages/NotificationsPage').then((m) => ({
    default: m.NotificationsPage,
  })),
);
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const PublicProfilePage = lazy(() =>
  import('@/pages/PublicProfilePage').then((m) => ({
    default: m.PublicProfilePage,
  })),
);
const AdminDashboardPage = lazy(() =>
  import('@/pages/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  })),
);

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] items-center justify-center bg-background"
    >
      <div className="flex items-center gap-2.5 text-[13px] text-muted-foreground">
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"
        />
        <span>Memuat halaman…</span>
      </div>
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <UiProvider>
              <TooltipProvider>
                <BrowserRouter>
                  <Suspense fallback={<PageLoader />}>
                    <Routes>
                      {/* Public Landing & Auth Routes */}
                      <Route path="/" element={<LandingPage />} />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />

                      {/* Protected Personal Student Home (/dashboard) */}
                      <Route
                        path="/dashboard"
                        element={
                          <ProtectedRoute>
                            <ExplorerPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route path="/learn" element={<LearnHubPage />} />
                      <Route
                        path="/courses/:slug"
                        element={<CourseDetailPage />}
                      />
                      <Route
                        path="/courses/:courseSlug/lessons/:lessonId"
                        element={<LessonPlayerPage />}
                      />
                      <Route
                        path="/tryouts/:id"
                        element={<TryoutDetailPage />}
                      />
                      <Route path="/community" element={<CommunityPage />} />
                      <Route
                        path="/discussions/:id"
                        element={<DiscussionDetailPage />}
                      />
                      <Route path="/u/:uuid" element={<PublicProfilePage />} />

                      {/* Authenticated Student Routes */}
                      <Route
                        path="/attempts/:id/exam"
                        element={
                          <ProtectedRoute>
                            <ExamRunnerPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/attempts/:id/review"
                        element={
                          <ProtectedRoute>
                            <AttemptReviewPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/wallet"
                        element={
                          <ProtectedRoute>
                            <WalletPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/notifications"
                        element={
                          <ProtectedRoute>
                            <NotificationsPage />
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/profile"
                        element={
                          <ProtectedRoute>
                            <ProfilePage />
                          </ProtectedRoute>
                        }
                      />

                      {/* Admin Studio */}
                      <Route
                        path="/admin"
                        element={
                          <ProtectedRoute requireAdmin>
                            <AdminDashboardPage />
                          </ProtectedRoute>
                        }
                      />

                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Suspense>

                  <ChatDrawer />
                  <CreateDiscussionModal />
                </BrowserRouter>
              </TooltipProvider>
            </UiProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
