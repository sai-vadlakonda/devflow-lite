import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { deploymentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/shared/StatusBadge';

// StatusBadge is in shared, adjust import path relative to pages
import StatusBadgeComp from '../components/shared/StatusBadge';

export default function DeploymentListPage() {
  const { isAdmin } = useAuth();
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [filter, setFilter]           = useState('ALL');
  const navigate                      = useNavigate();

  const STATUS_OPTIONS = ['ALL','PENDING','APPROVED','REJECTED','DEPLOYED','FAILED'];

  useEffect(() => {
    const fetch = isAdmin ? deploymentAPI.getAll() : deploymentAPI.getMy();
    fetch
      .then(res => setDeployments(res.data))
      .catch(() => setError('Failed to load deployments.'))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  async function handleDelete(id) {
    if (!window.confirm('Delete this deployment request?')) return;
    try {
      await deploymentAPI.delete(id);
      setDeployments(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete.');
    }
  }

  const filtered = filter === 'ALL'
    ? deployments
    : deployments.filter(d => d.status === filter);

  const envColors = { DEV:'bg-slate-100 text-slate-600', QA:'bg-cyan-100 text-cyan-700',
                      UAT:'bg-orange-100 text-orange-700', PROD:'bg-red-100 text-red-700' };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            {isAdmin ? 'All Deployments' : 'My Deployments'}
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">{filtered.length} requests</p>
        </div>
        <Link to="/new-deployment"
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors">
          ➕ New Request
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {STATUS_OPTIONS.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border
              ${filter === s
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}>
            {s}
            {s !== 'ALL' && (
              <span className="ml-1 text-slate-400">
                ({deployments.filter(d => d.status === s).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {error && <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {/* Table */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-14 bg-white rounded-xl animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl">
          <div className="text-4xl mb-3">📭</div>
          <p className="text-slate-500">No deployments found</p>
          <Link to="/new-deployment" className="mt-3 inline-block text-blue-600 hover:underline text-sm">
            Create your first deployment request →
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Project</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Version</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Env</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Status</th>
                {isAdmin && <th className="text-left px-4 py-3 font-semibold text-slate-600">Developer</th>}
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Created</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(d => (
                <tr key={d.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 font-medium text-slate-800">{d.projectName}</td>
                  <td className="px-4 py-3 font-mono text-slate-600">{d.versionNumber}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${envColors[d.targetEnvironment] || ''}`}>
                      {d.targetEnvironment}
                    </span>
                  </td>
                  <td className="px-4 py-3"><StatusBadgeComp status={d.status} /></td>
                  {isAdmin && <td className="px-4 py-3 text-slate-600">{d.createdByUsername}</td>}
                  <td className="px-4 py-3 text-slate-500">{new Date(d.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => navigate(`/deployments/${d.id}`)}
                        className="text-blue-600 hover:underline text-xs font-medium">View</button>
                      {d.status === 'PENDING' && !isAdmin && (
                        <>
                          <button onClick={() => navigate(`/deployments/${d.id}/edit`)}
                            className="text-amber-600 hover:underline text-xs font-medium">Edit</button>
                          <button onClick={() => handleDelete(d.id)}
                            className="text-red-500 hover:underline text-xs font-medium">Delete</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
