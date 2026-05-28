import React from 'react';

/**
 * StatusBadge – displays a deployment status with a color-coded badge.
 * Uses CSS classes defined in index.css.
 */
const statusConfig = {
  PENDING:  { label: 'Pending',  emoji: '⏳', classes: 'bg-yellow-100 text-yellow-800 border border-yellow-300' },
  APPROVED: { label: 'Approved', emoji: '✅', classes: 'bg-blue-100 text-blue-800 border border-blue-300'       },
  REJECTED: { label: 'Rejected', emoji: '❌', classes: 'bg-red-100 text-red-800 border border-red-300'           },
  DEPLOYED: { label: 'Deployed', emoji: '🚀', classes: 'bg-green-100 text-green-800 border border-green-300'     },
  FAILED:   { label: 'Failed',   emoji: '⚠️', classes: 'bg-gray-100 text-gray-700 border border-gray-300'       },
};

export default function StatusBadge({ status }) {
  const cfg = statusConfig[status] || { label: status, emoji: '?', classes: 'bg-slate-100 text-slate-600' };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.classes}`}>
      <span>{cfg.emoji}</span>
      {cfg.label}
    </span>
  );
}
