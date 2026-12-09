import React from 'react';

interface EmptyStateProps {
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="surface-card p-8 text-center">
      <div
        className="mx-auto mb-3 w-12 h-12 rounded-2xl flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-lavender-soft)' }}
      >
        <Icon className="w-6 h-6" style={{ color: 'var(--accent-lavender-strong)' }} />
      </div>
      <h3 className="text-base font-semibold mb-1">{title}</h3>
      <p className="text-sm max-w-md mx-auto mb-4" style={{ color: 'var(--text-secondary)' }}>
        {description}
      </p>
      {action}
    </div>
  );
};
