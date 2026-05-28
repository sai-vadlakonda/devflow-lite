import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deploymentAPI } from '../services/api';

function StatusBadge({ status }) {
  const cfg = {
    PENDING:  'bg-yellow-100 text-yellow-800',
    APPROVED: 'bg-blue-100 text-blue-800',
    REJECTED: 'bg-red-100 text-red-800',
    DEPLOYED: 'bg-green-100 text-green-800',
    FAILED:   'bg-gray-100 text-gray-700',
  }[status] || 'bg-slate-100 text-slate-600';
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cfg}`}>{status}</span>;
}

// Modal for reviewing a deployment
function ReviewModal({ deployment, onClose, onSuccess }) {
  const [status, setStatus]         = useState('');
  const [reviewNotes, setNotes]     = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  // Determine allowed next statuses based on current status
  const allowedStatuses = {
    PENDING:  ['APPROVED', 'REJECTED'],
    APPROVED: ['DEPLOYED', 'REJECTED'],
    DEPLOYED: ['FAILED'],
  }[deployment.status] || [];

  async function handleSubmit(e) {
    e.preventDefault();
    if (!status) { setError('Please select a status.'); return; }
    setLoading(true);
    try {
      await deploymentAPI.review(deployment.id, { status, reviewNotes });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Review failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Review Deployment</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">×</button>
        </div>

        <div className="px-6 py-4">
          <div className="mb-4 p-3 bg-slate-50 rounded-lg text-sm">
            <p className="font-semibold text-slate-700">{deployment.projectName} — {deployment.versionNumber}</p>
            <p className="text-slate-500 text-xs mt-0.5">
              Current: <StatusBadge status={deployment.status} /> | Env: {deployment.targetEnvironment}
            </p>
          </div>

          {error && <div className="mb-3 p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error}</div>}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">New Status</label>
              <div className="flex flex-wrap gap-2">
                {allowedStatuses.map(s => (
                  <button key={s} type="button" onClick={() => { setStatus(s); setError(''); }}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold border-2 transition-all
                      ${status === s
                        ? 'border-blue-500 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Review Notes (optional)</label>
              <textarea value={reviewNotes} onChange={e => setNotes(e.target.value)} rows={3}
                placeholder="Reason for decision, special instructions, etc."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            </div>

            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={loading || !status}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold rounded-lg text-sm transition-colors">
                {loading ? 'Submitting…' : 'Submit Review'}
              </button>
              <button type="button" onClick={onClose}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm">
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function AdminApprovalPanel() {
  const [deployments, setDeployments]   = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState('');
  const [selected, setSelected]         = useState(null);
  const [filterStatus, setFilterStatus] = useState('PENDING');

  function loadDeployments() {
    setLoading(true);
    deploymentAPI.getAll()
      .then(res => setDeployments(res.data))
      .catch(() => setError('Failed to load deployments.'))
      .finally(() => setLoading(false));
  }

  useEffect(() => { loadDeployments(); }, []);

  function handleReviewSuccess() {
    setSelected(null);
    loadDeployments();
  }

  const ACTION_STATUSES = ['PENDING', 'APPROVED', 'DEPLOYED', 'ALL'];
  const filtered = filterStatus === 'ALL'
    ? deployments
    : deployments.filter(d => d.status === filterStatus);

  const envColor = { DEV:'text-slate-600', QA:'text-cyan-600', UAT:'text-orange-600', PROD:'text-red-600' };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800">🔐 Admin Approval Panel</h1>
        <p className="text-slate-500 text-sm mt-1">Review and update deployment request statuses.</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {ACTION_STATUSES.map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors
              ${filterStatus === s ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}>
            {s} ({s === 'ALL' ? deployments.length : deployments.filter(d => d.status === s).length})
          </button>
        ))}
      </div>

      {error && <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">{error}</div>}

      {loading ? (
        <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-14 bg-white rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl">
          <div className="text-4xl mb-3">✅</div>
          <p className="text-slate-500">No deployments with status: {filterStatus}</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Project</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Version</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Env</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Developer</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Submitted</th>
                <th className="text-left px-4 py-3 font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(d => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-800">{d.projectName}</td>
                  <td className="px-4 py-3 font-mono text-slate-600 text-xs">{d.versionNumber}</td>
                  <td className="px-4 py-3 font-bold text-xs">
                    <span className={envColor[d.targetEnvironment]}>{d.targetEnvironment}</span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">@{d.createdByUsername}</td>
                  <td className="px-4 py-3"><StatusBadge status={d.status} /></td>
                  <td className="px-4 py-3 text-slate-500 text-xs">{new Date(d.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link to={`/deployments/${d.id}`}
                        className="text-blue-600 hover:underline text-xs font-medium">Details</Link>
                      {['PENDING','APPROVED','DEPLOYED'].includes(d.status) && (
                        <button onClick={() => setSelected(d)}
                          className="px-3 py-1 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded text-xs font-medium">
                          Review
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <ReviewModal
          deployment={selected}
          onClose={() => setSelected(null)}
          onSuccess={handleReviewSuccess}
        />
      )}
    </div>
  );
}
