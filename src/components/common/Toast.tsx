import React from 'react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Toast: React.FC = () => {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;

  const Icon =
    toast.tone === 'error' ? AlertCircle : toast.tone === 'info' ? Info : CheckCircle2;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-gentle">
      <div
        className="surface-card px-4 py-3 flex items-center gap-3"
        style={{
          borderColor:
            toast.tone === 'error'
              ? 'var(--accent-pink-strong)'
              : 'var(--accent-lavender)',
        }}
      >
        <Icon
          className="w-5 h-5 shrink-0"
          style={{
            color:
              toast.tone === 'error'
                ? 'var(--accent-pink-strong)'
                : 'var(--accent-lavender-strong)',
          }}
        />
        <p className="text-sm font-medium">{toast.message}</p>
        <button
          type="button"
          onClick={dismissToast}
          className="p-1 rounded-md cursor-pointer ml-1"
          style={{ color: 'var(--text-muted)' }}
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
