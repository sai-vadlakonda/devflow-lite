import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { deploymentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function StatusBadge({ status }) {
  const cfg = {
    PENDING:  'bg-yellow-100 text-yellow-800 border-yellow-300',
    APPROVED: 'bg-blue-100 text-blue-800 border-blue-300',
    REJECTED: 'bg-red-100 text-red-800 border-red-300',
    DEPLOYED: 'bg-green-100 text-green-800 border-green-300',
    FAILED:   'bg-gray-100 text-gray-700 border-gray-300',
  }[status] || 'bg-slate-100 text-slate-600';
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold border ${cfg}`}>
      {status}
    </span>
  );
}

function InfoRow({ label, value }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-slate-100 last:border-0">
      <span className="text-sm font-medium text-slate-500 sm:w-48 shrink-0">{label}</span>
      <span className="text-sm text-slate-800">{value || <span className="text-slate-400 italic">—</span>}</span>
    </div>
  );
}

export default function DeploymentDetailPage() {
  const { id }      = useParams();
  const navigate    = useNavigate();
  const { isAdmin } = useAuth();
  const [deployment, setDeployment] = useState(null);
  const [auditLogs, setAuditLogs]   = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');

  useEffect(() => {
    Promise.all([
      deploymentAPI.getById(id),
      deploymentAPI.getAuditLogs(id),
    ])
      .then(([dRes, aRes]) => {
        setDeployment(dRes.data);
        setAuditLogs(aRes.data);
      })
      .catch(() => setError('Failed to load deployment details.'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="p-6 text-slate-500 animate-pulse">Loading…</div>;
  }
  if (error) {
    return <div className="p-6 text-red-600">{error}</div>;
  }
  if (!deployment) return null;

  const envColors = {
    DEV: 'bg-slate-100 text-slate-700', QA: 'bg-cyan-100 text-cyan-700',
    UAT: 'bg-orange-100 text-orange-700', PROD: 'bg-red-100 text-red-700'
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Back */}
      <button onClick={() => navigate(-1)} className="text-slate-500 hover:text-slate-700 text-sm mb-4">
        ← Back to Deployments
      </button>

      {/* Header Card */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-5">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{deployment.projectName}</h1>
            <p className="text-slate-500 font-mono text-sm mt-0.5">{deployment.versionNumber}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${envColors[deployment.targetEnvironment]}`}>
              {deployment.targetEnvironment}
            </span>
            <StatusBadge status={deployment.status} />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-5 pt-5 border-t border-slate-100">
          {deployment.status === 'PENDING' && !isAdmin && (
            <>
              <Link to={`/deployments/${id}/edit`}
                className="px-4 py-2 bg-amber-100 hover:bg-amber-200 text-amber-700 rounded-lg text-sm font-medium">
                ✏️ Edit
              </Link>
            </>
          )}
          {isAdmin && (deployment.status === 'PENDING' || deployment.status === 'APPROVED') && (
            <Link to={`/admin/approvals`}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium">
              🔐 Review in Admin Panel
            </Link>
          )}
        </div>
      </div>

      {/* Details */}
      <div className="bg-white rounded-xl shadow-sm p-6 mb-5">
        <h2 className="text-base font-semibold text-slate-700 mb-2">Deployment Details</h2>
        <InfoRow label="Deployment ID"    value={`#${deployment.id}`} />
        <InfoRow label="Submitted By"     value={`${deployment.createdByFullName} (@${deployment.createdByUsername})`} />
        <InfoRow label="Reviewed By"      value={deployment.reviewedByUsername ? `@${deployment.reviewedByUsername}` : null} />
        <InfoRow label="Review Notes"     value={deployment.reviewNotes} />
        <InfoRow label="Created"          value={new Date(deployment.createdAt).toLocaleString()} />
        <InfoRow label="Last Updated"     value={new Date(deployment.updatedAt).toLocaleString()} />
        <div className="py-3">
          <span className="text-sm font-medium text-slate-500 block mb-1">Deployment Notes</span>
          <p className="text-sm text-slate-800 bg-slate-50 rounded-lg p-3 whitespace-pre-wrap">
            {deployment.deploymentNotes || <span className="text-slate-400 italic">No notes provided.</span>}
          </p>
        </div>
      </div>

      {/* Audit Log Timeline */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-base font-semibold text-slate-700 mb-4">📋 Audit History</h2>
        {auditLogs.length === 0 ? (
          <p className="text-slate-400 text-sm">No audit entries yet.</p>
        ) : (
          <ol className="relative border-l-2 border-slate-200 ml-2 space-y-4">
            {auditLogs.map((log, i) => (
              <li key={log.id} className="ml-5">
                <span className="absolute -left-2 flex items-center justify-center w-4 h-4 bg-blue-100 border-2 border-blue-400 rounded-full" />
                <div className="bg-slate-50 rounded-lg p-3">
                  <p className="text-sm font-semibold text-slate-700">{log.action.replace(/_/g, ' ')}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{log.details}</p>
                  {log.previousStatus && (
                    <p className="text-xs text-slate-400 mt-1">
                      {log.previousStatus} → <span className="font-semibold text-blue-600">{log.newStatus}</span>
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">
                    by <span className="font-medium">@{log.performedByUsername}</span>
                    {' · '}{new Date(log.createdAt).toLocaleString()}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
