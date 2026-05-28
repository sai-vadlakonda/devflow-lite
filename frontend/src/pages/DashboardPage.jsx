import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function StatCard({ label, value, color, icon, to }) {
  const card = (
    <div className={`bg-white rounded-xl p-5 shadow-sm border-l-4 ${color} hover:shadow-md transition-shadow`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{value ?? '—'}</p>
        </div>
        <span className="text-3xl opacity-80">{icon}</span>
      </div>
    </div>
  );
  return to ? <Link to={to}>{card}</Link> : card;
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    dashboardAPI.get()
      .then(res => setStats(res.data))
      .catch(() => setError('Failed to load dashboard stats.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          Welcome back, {user?.fullName} 👋
        </h1>
        <p className="text-slate-500 mt-1">
          {isAdmin
            ? 'Platform-wide deployment overview'
            : 'Your deployment request summary'}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>
      )}

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl p-5 h-24 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          <StatCard label="Total Deployments"   value={stats.totalDeployments}    icon="📦" color="border-blue-500"   to="/deployments" />
          <StatCard label="Pending Approval"    value={stats.pendingDeployments}  icon="⏳" color="border-yellow-500" to="/deployments" />
          <StatCard label="Approved"            value={stats.approvedDeployments} icon="✅" color="border-blue-400"   />
          <StatCard label="Deployed"            value={stats.deployedDeployments} icon="🚀" color="border-green-500"  />
          <StatCard label="Rejected"            value={stats.rejectedDeployments} icon="❌" color="border-red-400"    />
          <StatCard label="Failed"              value={stats.failedDeployments}   icon="⚠️" color="border-gray-400"   />
        </div>
      ) : null}

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-700 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/new-deployment"
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
            ➕ New Deployment Request
          </Link>
          <Link to="/deployments"
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
            📋 View All Deployments
          </Link>
          <Link to="/notifications"
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors">
            🔔 Notifications
            {stats?.unreadNotifications > 0 && (
              <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 leading-none">
                {stats.unreadNotifications}
              </span>
            )}
          </Link>
          {isAdmin && (
            <Link to="/admin/approvals"
              className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors">
              🔐 Approval Panel
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
