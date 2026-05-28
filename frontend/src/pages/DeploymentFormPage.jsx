import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { deploymentAPI } from '../services/api';

const ENVIRONMENTS = ['DEV', 'QA', 'UAT', 'PROD'];

const EMPTY_FORM = {
  projectName: '',
  versionNumber: '',
  deploymentNotes: '',
  targetEnvironment: 'DEV',
};

export default function DeploymentFormPage() {
  const { id }        = useParams();        // id present → edit mode
  const isEdit        = Boolean(id);
  const navigate      = useNavigate();
  const [form, setForm]       = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [error, setError]     = useState('');

  // Load existing data in edit mode
  useEffect(() => {
    if (!isEdit) return;
    deploymentAPI.getById(id)
      .then(res => {
        const d = res.data;
        setForm({
          projectName:       d.projectName,
          versionNumber:     d.versionNumber,
          deploymentNotes:   d.deploymentNotes || '',
          targetEnvironment: d.targetEnvironment,
        });
      })
      .catch(() => setError('Failed to load deployment.'))
      .finally(() => setFetching(false));
  }, [id, isEdit]);

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isEdit) {
        await deploymentAPI.update(id, form);
      } else {
        await deploymentAPI.create(form);
      }
      navigate('/deployments');
    } catch (err) {
      const data = err.response?.data;
      // Show field-level validation errors if present
      if (data?.fieldErrors) {
        setError(Object.entries(data.fieldErrors).map(([k,v]) => `${k}: ${v}`).join(' | '));
      } else {
        setError(data?.message || 'Failed to save deployment request.');
      }
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return (
      <div className="p-6 flex items-center gap-3 text-slate-500">
        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
        Loading…
      </div>
    );
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-6">
        <button onClick={() => navigate(-1)} className="text-slate-500 hover:text-slate-700 text-sm mb-3">
          ← Back
        </button>
        <h1 className="text-2xl font-bold text-slate-800">
          {isEdit ? '✏️ Edit Deployment Request' : '➕ New Deployment Request'}
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          {isEdit ? 'You can only edit PENDING requests.' : 'Submit a new deployment for admin approval.'}
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            ❌ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Project Name <span className="text-red-500">*</span>
              </label>
              <input name="projectName" value={form.projectName} onChange={handleChange} required
                placeholder="e.g. Payment Service"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Version Number <span className="text-red-500">*</span>
              </label>
              <input name="versionNumber" value={form.versionNumber} onChange={handleChange} required
                placeholder="e.g. v2.1.0"
                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Target Environment <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-3">
              {ENVIRONMENTS.map(env => (
                <label key={env}
                  className={`flex-1 cursor-pointer text-center py-2 rounded-lg border-2 text-sm font-semibold transition-all
                    ${form.targetEnvironment === env
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-500 hover:border-slate-300'}`}>
                  <input type="radio" name="targetEnvironment" value={env}
                    checked={form.targetEnvironment === env}
                    onChange={handleChange} className="hidden" />
                  {env}
                </label>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-1">Typical flow: DEV → QA → UAT → PROD</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Deployment Notes</label>
            <textarea name="deploymentNotes" value={form.deploymentNotes} onChange={handleChange}
              rows={4}
              placeholder="Describe what this deployment includes: features, bug fixes, migration steps, rollback plan…"
              className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
            <p className="text-xs text-slate-400 mt-1">{form.deploymentNotes.length}/1000</p>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold rounded-lg transition-colors text-sm">
              {loading ? 'Saving…' : isEdit ? 'Update Request' : 'Submit Request'}
            </button>
            <button type="button" onClick={() => navigate(-1)}
              className="px-6 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-lg text-sm transition-colors">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
