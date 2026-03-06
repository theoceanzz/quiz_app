import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Loading from './components/Loading';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import QuizList from './pages/student/QuizList';
import TakeQuiz from './pages/student/TakeQuiz';
import QuizResult from './pages/student/QuizResult';
import History from './pages/student/History';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import CreateQuiz from './pages/admin/CreateQuiz';
import EditQuiz from './pages/admin/EditQuiz';
import ManageQuizzes from './pages/admin/ManageQuizzes';
import Leaderboard from './pages/admin/Leaderboard';

import './styles/index.css';

// Layout wrapper for authenticated pages
const AppLayout = ({ children }) => (
  <>
    <Navbar />
    {children}
  </>
);

// Root redirect — must be INSIDE AuthProvider so useAuth() works
const RootRedirect = () => {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
};

// All routes are defined here, inside AuthProvider context
const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<RootRedirect />} />

    {/* Public Routes */}
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />

    {/* Student Routes */}
    <Route path="/dashboard" element={
      <ProtectedRoute roles={['student']}>
        <AppLayout><StudentDashboard /></AppLayout>
      </ProtectedRoute>
    } />
    <Route path="/quizzes" element={
      <ProtectedRoute roles={['student']}>
        <AppLayout><QuizList /></AppLayout>
      </ProtectedRoute>
    } />
    <Route path="/quizzes/:id" element={
      <ProtectedRoute roles={['student']}>
        <AppLayout><TakeQuiz /></AppLayout>
      </ProtectedRoute>
    } />
    <Route path="/results/:id" element={
      <ProtectedRoute roles={['student']}>
        <AppLayout><QuizResult /></AppLayout>
      </ProtectedRoute>
    } />
    <Route path="/history" element={
      <ProtectedRoute roles={['student']}>
        <AppLayout><History /></AppLayout>
      </ProtectedRoute>
    } />

    {/* Admin Routes */}
    <Route path="/admin" element={
      <ProtectedRoute roles={['admin']}>
        <AppLayout><AdminDashboard /></AppLayout>
      </ProtectedRoute>
    } />
    <Route path="/admin/quizzes" element={
      <ProtectedRoute roles={['admin']}>
        <AppLayout><ManageQuizzes /></AppLayout>
      </ProtectedRoute>
    } />
    <Route path="/admin/create-quiz" element={
      <ProtectedRoute roles={['admin']}>
        <AppLayout><CreateQuiz /></AppLayout>
      </ProtectedRoute>
    } />
    <Route path="/admin/edit-quiz/:id" element={
      <ProtectedRoute roles={['admin']}>
        <AppLayout><EditQuiz /></AppLayout>
      </ProtectedRoute>
    } />

    {/* Shared Routes */}
    <Route path="/leaderboard" element={
      <ProtectedRoute roles={['admin', 'student']}>
        <AppLayout><Leaderboard /></AppLayout>
      </ProtectedRoute>
    } />

    {/* Catch-all */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Router>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: 'var(--card-bg)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
                borderRadius: '12px',
                fontSize: '0.9rem'
              }
            }}
          />
          <AppRoutes />
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
