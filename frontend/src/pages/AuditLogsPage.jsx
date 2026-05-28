import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../services/api';

export default function AuditLogsPage() {
  const [logs, setLogs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [search, setSearch]   = useState('');

  useEffect(() => {
    adminAPI.getAllAuditLogs()
      .then(res => setLogs(res.data))
      .catch(() => setError('Failed to load audit logs.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = logs.filter(l =>
    l.projectName?.toLowerCase().includes(search.toLowerCase()) ||
    l.performedByUsername?.toLowerCase().includes(search.toLowerCase()) ||
    l.action?.toLowerCase().includes(search.toLowerCase())
  );

  const statusColor = {
    PENDING:  'text-yellow-600', APPROVED: 'text-blue-600',
    REJECTED: 'text-red-600',   DEPLOYED: 'text-green-600', FAILED: 'text-gray-500'
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">📋 Audit Logs</h1>
        <p className="text-slate-500 text-sm mt-1">Immutable history of all deployment actions.</p>
      </div>

      {/* Search */}
      <div className="mb-5">
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by project, user, or action…"
          className="w-full max-w-md px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {error && <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {loading ? (
        <div className="space-y-2">{[...Array(6)].map((_, i) => <div key={i} className="h-12 bg-white rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl">
          <p className="text-slate-500">No audit logs found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-4 py-2 bg-slate-50 border-b text-xs text-slate-500 font-medium">
            {filtered.length} entries
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Timestamp</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">User</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Action</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Project</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Status Change</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(log => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-700">
                    @{log.performedByUsername}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Link to={`/deployments/${log.deploymentRequestId}`}
                      className="text-blue-600 hover:underline text-xs font-medium">
                      {log.projectName} #{log.deploymentRequestId}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {log.previousStatus ? (
                      <span>
                        <span className={statusColor[log.previousStatus]}>{log.previousStatus}</span>
                        {' → '}
                        <span className={`font-semibold ${statusColor[log.newStatus]}`}>{log.newStatus}</span>
                      </span>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500 max-w-xs truncate">{log.details}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
