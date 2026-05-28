import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/shared/ProtectedRoute';
import Layout from './components/shared/Layout';

// Public pages
import LoginPage    from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Shared / Developer pages
import DashboardPage        from './pages/DashboardPage';
import DeploymentListPage   from './pages/DeploymentListPage';
import DeploymentFormPage   from './pages/DeploymentFormPage';
import DeploymentDetailPage from './pages/DeploymentDetailPage';
import NotificationsPage    from './pages/NotificationsPage';

// Admin-only pages
import AdminApprovalPanel from './pages/AdminApprovalPanel';
import AuditLogsPage      from './pages/AuditLogsPage';

/**
 * App.jsx – Route configuration
 *
 * Route structure:
 *  /login                 → LoginPage (public)
 *  /register              → RegisterPage (public)
 *  / (protected)
 *    /dashboard           → DashboardPage
 *    /deployments         → DeploymentListPage
 *    /deployments/:id     → DeploymentDetailPage
 *    /deployments/:id/edit→ DeploymentFormPage (edit mode)
 *    /new-deployment      → DeploymentFormPage (create mode)
 *    /notifications       → NotificationsPage
 *    /admin/approvals     → AdminApprovalPanel (ADMIN only)
 *    /admin/audit         → AuditLogsPage (ADMIN only)
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes – require valid JWT */}
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              {/* Redirect root to dashboard */}
              <Route path="/"           element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard"  element={<DashboardPage />} />

              {/* Deployment routes */}
              <Route path="/deployments"          element={<DeploymentListPage />} />
              <Route path="/deployments/:id"      element={<DeploymentDetailPage />} />
              <Route path="/deployments/:id/edit" element={<DeploymentFormPage />} />
              <Route path="/new-deployment"       element={<DeploymentFormPage />} />

              {/* Notifications */}
              <Route path="/notifications" element={<NotificationsPage />} />

              {/* Admin-only routes */}
              <Route element={<ProtectedRoute requiredRole="ADMIN" />}>
                <Route path="/admin/approvals" element={<AdminApprovalPanel />} />
                <Route path="/admin/audit"     element={<AuditLogsPage />} />
              </Route>
            </Route>
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
