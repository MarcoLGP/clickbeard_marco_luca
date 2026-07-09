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
import BarberDashboard from './pages/BarberDashboard';
import UserSettings from './pages/UserSettings';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import './styles/variables.css';
import './styles/reset.css';
function PrivateRoute({ children, adminOnly, barberOnly }: { children: React.ReactNode; adminOnly?: boolean; barberOnly?: boolean }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'ADMIN') {
    return <Navigate to="/dashboard" replace />;
  }

  if (barberOnly && user.role !== 'BARBER') {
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
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route path="/dashboard" element={<ClientDashboard />} />
        <Route path="/book" element={<ClientBook />} />
        <Route path="/appointments" element={<ClientAppointments />} />

        <Route path="/barber" element={<PrivateRoute barberOnly><BarberDashboard /></PrivateRoute>} />

        <Route path="/admin" element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
        <Route path="/admin/appointments" element={<PrivateRoute adminOnly><AdminAppointments /></PrivateRoute>} />
        <Route path="/admin/barbers" element={<PrivateRoute adminOnly><AdminBarbers /></PrivateRoute>} />
        <Route path="/admin/specialties" element={<PrivateRoute adminOnly><AdminSpecialties /></PrivateRoute>} />

        <Route path="/settings" element={<UserSettings />} />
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
