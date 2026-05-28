import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { to: '/dashboard',     label: 'Dashboard',    icon: '📊', roles: ['ADMIN','DEVELOPER'] },
  { to: '/deployments',   label: 'Deployments',  icon: '📦', roles: ['ADMIN','DEVELOPER'] },
  { to: '/new-deployment',label: 'New Request',  icon: '➕', roles: ['DEVELOPER','ADMIN']  },
  { to: '/admin/approvals',label:'Approval Panel',icon:'🔐', roles: ['ADMIN']              },
  { to: '/admin/audit',   label: 'Audit Logs',   icon: '📋', roles: ['ADMIN']              },
  { to: '/notifications', label: 'Notifications', icon: '🔔', roles: ['ADMIN','DEVELOPER'] },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const visibleItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <aside className="w-64 min-h-screen bg-slate-900 text-white flex flex-col">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-700">
        <div className="flex items-center gap-2">
          <span className="text-2xl">⚡</span>
          <div>
            <div className="font-bold text-lg leading-tight">DevFlow Lite</div>
            <div className="text-xs text-slate-400">DevSecOps Platform</div>
          </div>
        </div>
      </div>

      {/* User Info */}
      <div className="px-6 py-4 border-b border-slate-700 bg-slate-800">
        <div className="text-sm font-semibold">{user?.fullName}</div>
        <div className="text-xs text-slate-400 mt-0.5">@{user?.username}</div>
        <span className={`mt-1 inline-block text-xs px-2 py-0.5 rounded-full font-medium
          ${user?.role === 'ADMIN' ? 'bg-purple-600 text-white' : 'bg-blue-600 text-white'}`}>
          {user?.role}
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {visibleItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
               ${isActive
                 ? 'bg-blue-600 text-white'
                 : 'text-slate-300 hover:bg-slate-700 hover:text-white'}`
            }
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Logout */}
      <div className="px-3 py-4 border-t border-slate-700">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-red-700 hover:text-white transition-colors"
        >
          <span>🚪</span>
          Logout
        </button>
      </div>
    </aside>
  );
}
