import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const LockScreen: React.FC = () => {
  const { data, unlockWithPasscode } = useApp();
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState('');
  const [showText, setShowText] = useState(false);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode.trim()) {
      setError('Please enter your passcode or PIN.');
      return;
    }
    setChecking(true);
    const ok = await unlockWithPasscode(passcode);
    setChecking(false);
    if (!ok) {
      setError('Incorrect passcode. Please try again.');
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 safe-pt safe-pb"
      style={{ backgroundColor: 'var(--bg-canvas)' }}
    >
      <div className="surface-card w-full max-w-md p-8 text-center animate-gentle">
        <div
          className="mx-auto mb-5 w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ backgroundColor: 'var(--bg-lavender-soft)' }}
        >
          {data.settings.profilePhoto ? (
            <img
              src={data.settings.profilePhoto}
              alt="Profile"
              className="w-14 h-14 rounded-2xl object-cover"
            />
          ) : (
            <Lock className="w-6 h-6" style={{ color: 'var(--accent-lavender-strong)' }} />
          )}
        </div>

        <p
          className="text-xs uppercase tracking-[0.2em] mb-1"
          style={{ color: 'var(--text-muted)' }}
        >
          Private Space
        </p>
        <h1 className="font-serif-display text-3xl font-semibold mb-1">
          It&apos;s me
        </h1>
        <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>
          {data.settings.profileName
            ? `Welcome back, ${data.settings.profileName}. Enter your passcode to open your diary.`
            : 'Enter your passcode or PIN to unlock your little world.'}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          <div className="relative">
            <input
              type={showText ? 'text' : 'password'}
              value={passcode}
              onChange={(e) => {
                setPasscode(e.target.value);
                if (error) setError('');
              }}
              placeholder="Enter passcode or PIN"
              className="input-field pr-11 text-center tracking-widest"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowText((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md cursor-pointer"
              style={{ color: 'var(--text-muted)' }}
              aria-label={showText ? 'Hide passcode' : 'Show passcode'}
            >
              {showText ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <p className="text-xs text-center" style={{ color: 'var(--accent-pink-strong)' }}>
              {error}
            </p>
          )}

          <button type="submit" disabled={checking} className="btn-primary w-full py-2.5">
            {checking ? 'Unlocking...' : 'Unlock'}
          </button>
        </form>
      </div>
    </div>
  );
};
