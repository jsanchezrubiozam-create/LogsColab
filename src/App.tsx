import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { ClienteDashboard } from './pages/ClienteDashboard';
import { ViajeroDashboard } from './pages/ViajeroDashboard';
import { MapView } from './pages/MapView';
import { ReactNode } from 'react';

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();
  
  if (isLoading) return <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm font-medium">Iniciando...</div>;
  if (!user) return <Navigate to="/login" replace />;
  
  return <>{children}</>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Navigate to="/solicitudes" replace />} />
            <Route path="/solicitudes" element={<ProtectedRoute><ClienteDashboard /></ProtectedRoute>} />
            <Route path="/viajes" element={<ProtectedRoute><ViajeroDashboard /></ProtectedRoute>} />
            <Route path="/map" element={<ProtectedRoute><MapView /></ProtectedRoute>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
