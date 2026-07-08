import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { ConfirmProvider } from './contexts/ConfirmContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import ClientDashboard from './pages/ClientDashboard';
import ClientBook from './pages/ClientBook';
import ClientAppointments from './pages/ClientAppointments';
import AdminDashboard from './pages/AdminDashboard';
import AdminAppointments from './pages/AdminAppointments';
import AdminBarbers from './pages/AdminBarbers';
import AdminSpecialties from './pages/AdminSpecialties';
import './styles/variables.css';
import './styles/reset.css';
function PrivateRoute({ children, adminOnly }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route path="/dashboard" element={<ClientDashboard />} />
        <Route path="/book" element={<ClientBook />} />
        <Route path="/appointments" element={<ClientAppointments />} />

        <Route path="/admin" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
        <Route path="/admin/appointments" element={<PrivateRoute adminOnly><AdminAppointments /></PrivateRoute>} />
        <Route path="/admin/barbers" element={<PrivateRoute adminOnly><AdminBarbers /></PrivateRoute>} />
        <Route path="/admin/specialties" element={<PrivateRoute adminOnly><AdminSpecialties /></PrivateRoute>} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <ToastProvider>
          <ConfirmProvider>
            <AuthProvider>
              <AppRoutes />
            </AuthProvider>
          </ConfirmProvider>
        </ToastProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
