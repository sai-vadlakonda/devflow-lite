import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { notificationAPI } from '../services/api';

const typeIcon = {
  DEPLOYMENT_APPROVED: '✅',
  DEPLOYMENT_REJECTED: '❌',
  DEPLOYMENT_FAILED:   '⚠️',
  DEPLOYMENT_DEPLOYED: '🚀',
  GENERAL:             '📢',
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState('');

  useEffect(() => {
    notificationAPI.getAll()
      .then(res => setNotifications(res.data))
      .catch(() => setError('Failed to load notifications.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleMarkAllRead() {
    try {
      await notificationAPI.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch {
      alert('Failed to mark notifications as read.');
    }
  }

  async function handleMarkRead(id) {
    try {
      await notificationAPI.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch { /* silent */ }
  }

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">🔔 Notifications</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-slate-500 mt-0.5">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button onClick={handleMarkAllRead}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium">
            Mark all as read
          </button>
        )}
      </div>

      {error && <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-white rounded-xl animate-pulse" />
          ))}
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl">
          <div className="text-4xl mb-3">🔕</div>
          <p className="text-slate-500">No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {notifications.map(n => (
            <div key={n.id}
              className={`flex items-start gap-4 p-4 rounded-xl border transition-all
                ${n.read
                  ? 'bg-white border-slate-200 opacity-70'
                  : 'bg-blue-50 border-blue-200 shadow-sm'}`}>
              <span className="text-xl mt-0.5">{typeIcon[n.type] || '📢'}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${n.read ? 'text-slate-600' : 'text-slate-800 font-medium'}`}>
                  {n.message}
                </p>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-slate-400">
                    {new Date(n.createdAt).toLocaleString()}
                  </span>
                  {n.deploymentRequestId && (
                    <Link to={`/deployments/${n.deploymentRequestId}`}
                      className="text-xs text-blue-600 hover:underline">
                      View deployment →
                    </Link>
                  )}
                </div>
              </div>
              {!n.read && (
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full shrink-0" />
                  <button onClick={() => handleMarkRead(n.id)}
                    className="text-xs text-slate-400 hover:text-slate-600">
                    Dismiss
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
