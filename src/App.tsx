import * as React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import { Toaster } from './components/ui/sonner';
import { Loader2 } from 'lucide-react';

const LoadingScreen = () => (
  <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-[9999]">
    <div className="relative">
      <div className="w-16 h-16 rounded-full border-t-2 border-primary animate-spin" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="w-8 h-8 rounded-full bg-primary/20" />
      </div>
    </div>
    <span className="mt-6 text-[10px] font-black uppercase tracking-[0.5em] text-white/40">Studio Synchronization...</span>
  </div>
);

const MainSiteRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  // Strictly Admins out to their dashboard
  if (user && isAdmin) return <Navigate to="/henleo-admin-portal-secure-9921" />;
  return <>{children}</>;
};

const ClientOnlyRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  // Admins out
  if (user && isAdmin) return <Navigate to="/henleo-admin-portal-secure-9921" />;
  // Unauthenticated out
  return user ? <>{children}</> : <Navigate to="/login" />;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user || !isAdmin) return <Navigate to="/admin" replace />;
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (user) {
    if (isAdmin) return <Navigate to="/henleo-admin-portal-secure-9921" replace />;
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

function AppRoutes() {
  const location = useLocation();
  const isAdminPortal = location.pathname.includes('admin-portal-secure');
  
  return (
    <div className="flex flex-col min-h-screen bg-black text-white font-sans selection:bg-primary/30">
      {/* Show Navbar on all pages except the actual admin console */}
      {!isAdminPortal && <Navbar />}
      
      <main className="flex-grow flex flex-col">
        <Routes>
          <Route path="/" element={<MainSiteRoute><Home /></MainSiteRoute>} />
          <Route path="/about" element={<MainSiteRoute><About /></MainSiteRoute>} />
          
          {/* Guest Only Routes */}
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/admin" element={<PublicRoute><AdminLogin /></PublicRoute>} />
          
          {/* Client Only Routes */}
          <Route path="/profile" element={<ClientOnlyRoute><Profile /></ClientOnlyRoute>} />
          
          {/* Admin Managed Routes */}
          <Route 
            path="/henleo-admin-portal-secure-9921" 
            element={<AdminRoute><AdminDashboard /></AdminRoute>} 
          />
          
          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Toaster position="top-right" theme="dark" closeButton />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}
