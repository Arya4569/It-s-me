import React from 'react';
import { RefreshCw, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const UpdateBanner: React.FC = () => {
  const { ota, applyOtaUpdate, dismissOtaBanner } = useApp();

  if (!ota.updateAvailable || ota.bannerDismissed) return null;

  return (
    <div
      className="mb-5 surface-card px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-gentle"
      style={{
        backgroundColor: 'var(--bg-lavender-soft)',
        borderColor: 'var(--accent-lavender)',
      }}
    >
      <div className="min-w-0">
        <p className="text-sm font-medium">
          App update available{ota.remoteVersion ? ` (v${ota.remoteVersion})` : ''}
        </p>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          {ota.releaseNotes || 'Update now to get the latest improvements. Your diary data stays safe.'}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button type="button" onClick={applyOtaUpdate} className="btn-primary !py-1.5 !px-3 text-xs">
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Update Now</span>
        </button>
        <button
          type="button"
          onClick={dismissOtaBanner}
          className="p-1.5 rounded-lg cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Dismiss update notice"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
