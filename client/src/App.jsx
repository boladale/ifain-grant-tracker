import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Login      from './pages/Login';
import Dashboard  from './pages/Dashboard';
import Grants     from './pages/Grants';
import GrantDetail from './pages/GrantDetail';
import Reports    from './pages/Reports';
import Users      from './pages/Users';

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AppShell({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">{children}</main>
    </div>
  );
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<Protected><AppShell><Dashboard /></AppShell></Protected>} />
      <Route path="/grants" element={<Protected><AppShell><Grants /></AppShell></Protected>} />
      <Route path="/grants/:id" element={<Protected><AppShell><GrantDetail /></AppShell></Protected>} />
      <Route path="/reports" element={<Protected><AppShell><Reports /></AppShell></Protected>} />
      <Route path="/users" element={<Protected><AppShell><Users /></AppShell></Protected>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
