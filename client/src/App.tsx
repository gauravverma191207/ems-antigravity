import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import { AttendanceProvider } from './contexts/AttendanceContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';
import { CallWindow } from './pages/CallWindow';
import { Login } from './pages/Login';
import { ForgotPassword } from './pages/ForgotPassword';
import { AdminPanel } from './pages/AdminPanel';
import { PERMISSIONS } from './lib/permissions';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#333',
            color: '#fff',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
      <Routes>
        {/* Standalone Call Window - Needs AuthProvider and SocketProvider for context */}
        <Route element={<AuthProvider><SocketProvider><Outlet /></SocketProvider></AuthProvider>}>
          <Route path="/call/:conversationId" element={<CallWindow />} />
        </Route>

        {/* Routes requiring AuthProvider and AppShell */}
        <Route element={<AuthProvider><Outlet /></AuthProvider>}>
          {/* Public Routes (but need AuthProvider for login/reset logic) */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Admin Route - Protected */}
          <Route path="/admin" element={
            <ProtectedRoute permission={PERMISSIONS.ADMIN_VIEW}>
              <AdminPanel />
            </ProtectedRoute>
          } />

          {/* Protected Routes */}
          <Route path="/*" element={
            <ProtectedRoute>
              <SocketProvider>
                <AttendanceProvider>
                  <AppShell />
                </AttendanceProvider>
              </SocketProvider>
            </ProtectedRoute>
          } />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
