import { Routes, Route, Navigate } from 'react-router-dom';
import { PageTransitionProvider } from '@/components/transitions/PageTransition';
import Login from '@/pages/Login/Login';
import Dashboard from '@/pages/Dashboard/Dashboard';
import Rack from '@/pages/Rack/Rack';
import { useStore } from '@/store/useStore';
import type { ReactElement } from 'react';

function RequireAuth({ children }: { children: ReactElement }) {
  const user = useStore((s) => s.user);
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <PageTransitionProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <RequireAuth>
              <Dashboard />
            </RequireAuth>
          }
        />
        <Route
          path="/rack/:id"
          element={
            <RequireAuth>
              <Rack />
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </PageTransitionProvider>
  );
}
