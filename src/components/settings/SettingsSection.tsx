import React, { useRef, useState } from 'react';
import {
  User,
  Camera,
  Sun,
  Moon,
  Coins,
  Lock,
  Download,
  Upload,
  FileText,
  Trash2,
  Check,
  ShieldCheck,
  RefreshCw,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CurrencyCode } from '../../types';
import { CURRENCY_META } from '../../utils/currency';
import { hashPasscode } from '../../utils/crypto';
import { buildReadableTextExport } from '../../utils/storage';
import { getTodayISO } from '../../utils/date';
import { ConfirmDialog } from '../common/ConfirmDialog';

export const SettingsSection: React.FC = () => {
  const {
    data,
    updateSettings,
    updatePasscode,
    lockNow,
    restoreBackup,
    clearAllData,
    showToast,
    ota,
    checkForUpdates,
    applyOtaUpdate,
    canInstallApp,
    promptInstallApp,
  } = useApp();

  const [profileName, setProfileName] = useState<string>(data.settings.profileName);
  const [currentPin, setCurrentPin] = useState<string>('');
  const [newPin, setNewPin] = useState<string>('');
  const [confirmPin, setConfirmPin] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');
  const [clearDialogOpen, setClearDialogOpen] = useState<boolean>(false);

  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const backupInputRef = useRef<HTMLInputElement | null>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ profileName: profileName.trim() });
    showToast('Profile name saved.');
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 240;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        updateSettings({ profilePhoto: dataUrl });
        showToast('Profile photo updated.');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');

    if (data.settings.pinHash) {
      if (!currentPin.trim()) {
        setPinError('Please enter your current password or PIN.');
        return;
      }
      const currentHashed = await hashPasscode(currentPin);
      if (currentHashed !== data.settings.pinHash) {
        setPinError('Current password or PIN does not match.');
        return;
      }
    }

    if (newPin.trim().length < 4) {
      setPinError('New password or PIN must be at least 4 characters.');
      return;
    }
    if (newPin !== confirmPin) {
      setPinError('New password and confirmation do not match.');
      return;
    }

    await updatePasscode(newPin);
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    showToast('Privacy lock updated.');
  };

  const handleRemovePin = async () => {
    setPinError('');
    if (!currentPin.trim()) {
      setPinError('Enter your current password or PIN to remove the lock.');
      return;
    }
    const currentHashed = await hashPasscode(currentPin);
    if (currentHashed !== data.settings.pinHash) {
      setPinError('Current password or PIN does not match.');
      return;
    }
    await updatePasscode(null);
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    showToast('Privacy lock removed.', 'info');
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportReadable = () => {
    const txt = buildReadableTextExport(data);
    downloadFile(txt, `its-me-myday-diary-${getTodayISO()}.txt`, 'text/plain;charset=utf-8');
    showToast('Readable diary export downloaded.');
  };

  const handleDownloadBackup = () => {
    const json = JSON.stringify(data, null, 2);
    downloadFile(json, `its-me-myday-backup-${getTodayISO()}.json`, 'application/json');
    showToast('Full backup downloaded.');
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const ok = restoreBackup(parsed);
        if (ok) {
          setProfileName(parsed?.settings?.profileName || '');
          showToast('Backup restored successfully.');
        } else {
          showToast('Invalid backup file format.', 'error');
        }
      } catch {
        showToast('Could not read the selected JSON backup file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-gentle">
      {/* Header */}
      <div>
        <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
          Settings &amp; Privacy
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
          Personalize your space, protect your privacy, and back up your memories safely.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile */}
        <section className="surface-card p-6 space-y-5">
          <div className="flex items-center gap-2.5">
            <User className="w-5 h-5" style={{ color: 'var(--accent-lavender-strong)' }} />
            <h2 className="font-serif-display text-2xl font-semibold">Personal Profile</h2>
          </div>

          <div className="flex items-center gap-4">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center overflow-hidden shrink-0"
              style={{
                background: 'linear-gradient(135deg, var(--bg-lavender-soft), var(--bg-pink-soft))',
              }}
            >
              {data.settings.profilePhoto ? (
                <img
                  src={data.settings.profilePhoto}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-8 h-8" style={{ color: 'var(--accent-lavender-strong)' }} />
              )}
            </div>

            <div className="space-y-2">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="btn-secondary !py-1.5 text-xs"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{data.settings.profilePhoto ? 'Change Photo' : 'Upload Photo'}</span>
                </button>
                {data.settings.profilePhoto && (
                  <button
                    type="button"
                    onClick={() => {
                      updateSettings({ profilePhoto: '' });
                      showToast('Profile photo removed.', 'info');
                    }}
                    className="btn-secondary !py-1.5 text-xs"
                    style={{ color: 'var(--accent-pink-strong)' }}
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Stored privately on your own device.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-3">
            <label className="block text-sm font-medium" htmlFor="profile-name">
              Profile Name
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                id="profile-name"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Your name..."
                className="input-field"
              />
              <button type="submit" className="btn-primary shrink-0">
                <Check className="w-4 h-4" />
                <span>Save</span>
              </button>
            </div>
          </form>
        </section>

        {/* Appearance & Currency */}
        <section className="surface-card p-6 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              {data.settings.theme === 'dark' ? (
                <Moon className="w-5 h-5" style={{ color: 'var(--accent-lavender-strong)' }} />
              ) : (
                <Sun className="w-5 h-5" style={{ color: 'var(--accent-pink-strong)' }} />
              )}
              <h2 className="font-serif-display text-2xl font-semibold">Theme</h2>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className="p-3.5 rounded-2xl flex items-center gap-2.5 text-sm font-medium cursor-pointer transition-all"
                style={{
                  backgroundColor:
                    data.settings.theme === 'light'
                      ? 'var(--bg-lavender-soft)'
                      : 'var(--bg-surface-soft)',
                  border: `1px solid ${
                    data.settings.theme === 'light'
                      ? 'var(--accent-lavender)'
                      : 'var(--border-soft)'
                  }`,
                }}
              >
                <Sun className="w-4 h-4" />
                <span>Light Mode</span>
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className="p-3.5 rounded-2xl flex items-center gap-2.5 text-sm font-medium cursor-pointer transition-all"
                style={{
                  backgroundColor:
                    data.settings.theme === 'dark'
                      ? 'var(--bg-lavender-soft)'
                      : 'var(--bg-surface-soft)',
                  border: `1px solid ${
                    data.settings.theme === 'dark'
                      ? 'var(--accent-lavender)'
                      : 'var(--border-soft)'
                  }`,
                }}
              >
                <Moon className="w-4 h-4" />
                <span>Dark Mode</span>
              </button>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--border-soft)' }}>
            <div className="flex items-center gap-2.5">
              <Coins className="w-5 h-5" style={{ color: '#4d8b65' }} />
              <h3 className="font-serif-display text-xl font-semibold">Currency Selection</h3>
            </div>
            <select
              value={data.settings.currency}
              onChange={(e) => {
                updateSettings({ currency: e.target.value as CurrencyCode });
                showToast('Currency preference updated.');
              }}
              className="input-field"
              aria-label="Currency selection"
            >
              {(Object.keys(CURRENCY_META) as CurrencyCode[]).map((code) => (
                <option key={code} value={code}>
                  {CURRENCY_META[code].label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Privacy Lock / PIN */}
        <section className="surface-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <Lock className="w-5 h-5" style={{ color: 'var(--accent-pink-strong)' }} />
              <h2 className="font-serif-display text-2xl font-semibold">
                Password / PIN Lock
              </h2>
            </div>
            {data.settings.pinHash && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium"
                style={{ backgroundColor: 'var(--bg-sage-soft)', color: '#4d8b65' }}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Protected</span>
              </span>
            )}
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Protect your personal thoughts, conversations, and financial entries with a private PIN or password.
          </p>

          <form onSubmit={handleSavePin} className="space-y-3">
            {data.settings.pinHash && (
              <input
                type="password"
                value={currentPin}
                onChange={(e) => {
                  setCurrentPin(e.target.value);
                  if (pinError) setPinError('');
                }}
                placeholder="Current password or PIN"
                className="input-field"
              />
            )}

            <input
              type="password"
              value={newPin}
              onChange={(e) => {
                setNewPin(e.target.value);
                if (pinError) setPinError('');
              }}
              placeholder={
                data.settings.pinHash
                  ? 'New password or PIN (min 4 characters)'
                  : 'Set password or PIN (min 4 characters)'
              }
              className="input-field"
            />

            <input
              type="password"
              value={confirmPin}
              onChange={(e) => {
                setConfirmPin(e.target.value);
                if (pinError) setPinError('');
              }}
              placeholder="Confirm new password or PIN"
              className="input-field"
            />

            {pinError && (
              <p className="text-xs" style={{ color: 'var(--accent-pink-strong)' }}>
                {pinError}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button type="submit" className="btn-primary">
                {data.settings.pinHash ? 'Change Password / PIN' : 'Enable Privacy Lock'}
              </button>

              {data.settings.pinHash && (
                <>
                  <button
                    type="button"
                    onClick={lockNow}
                    className="btn-secondary"
                  >
                    Lock Now
                  </button>
                  <button
                    type="button"
                    onClick={handleRemovePin}
                    className="btn-secondary"
                    style={{ color: 'var(--accent-pink-strong)' }}
                  >
                    Remove Lock
                  </button>
                </>
              )}
            </div>
          </form>
        </section>

        {/* Data Export, Backup, Restore & Clear */}
        <section className="surface-card p-6 space-y-5">
          <div>
            <h2 className="font-serif-display text-2xl font-semibold">
              Data Export &amp; Backup
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
              Your records live locally in your browser (IndexedDB &amp; localStorage). Keep periodic backups safely.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleExportReadable}
              className="btn-secondary w-full justify-start"
            >
              <FileText className="w-4 h-4" />
              <span>Data Export — Readable Diary Archive (.txt)</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadBackup}
              className="btn-secondary w-full justify-start"
            >
              <Download className="w-4 h-4" />
              <span>Data Backup — Full JSON Backup (.json)</span>
            </button>

            <input
              ref={backupInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleRestoreFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => backupInputRef.current?.click()}
              className="btn-secondary w-full justify-start"
            >
              <Upload className="w-4 h-4" />
              <span>Restore Backup from JSON File</span>
            </button>
          </div>

          <div className="pt-4 border-t space-y-2" style={{ borderColor: 'var(--border-soft)' }}>
            <p className="text-xs font-medium" style={{ color: 'var(--accent-pink-strong)' }}>
              Danger Zone
            </p>
            <button
              type="button"
              onClick={() => setClearDialogOpen(true)}
              className="btn-secondary w-full justify-start"
              style={{
                borderColor: 'var(--accent-pink)',
                color: 'var(--accent-pink-strong)',
              }}
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Data</span>
            </button>
          </div>
        </section>

        {/* App Updates (OTA) & Mobile Install */}
        <section className="lg:col-span-2 surface-card p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-display text-2xl font-semibold">
                App Updates (OTA) &amp; Mobile App
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Receive over-the-air web app updates without losing your saved diary data.
              </p>
            </div>
            <span
              className="px-3 py-1 rounded-full text-xs font-medium self-start sm:self-auto"
              style={{
                backgroundColor: 'var(--bg-surface-soft)',
                color: 'var(--text-secondary)',
              }}
            >
              Version v{ota.currentVersion}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="surface-soft p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium">Over-the-Air (OTA) Update</span>
                {ota.lastCheckedAt && (
                  <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Checked {ota.lastCheckedAt}
                  </span>
                )}
              </div>

              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                {ota.updateAvailable
                  ? `A new update${ota.remoteVersion ? ` (v${ota.remoteVersion})` : ''} is ready to apply.`
                  : 'Your app automatically checks for new releases when opened.'}
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => checkForUpdates(true)}
                  disabled={ota.checking}
                  className="btn-secondary !py-2 text-xs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${ota.checking ? 'animate-spin' : ''}`} />
                  <span>{ota.checking ? 'Checking...' : 'Check for Updates'}</span>
                </button>

                {ota.updateAvailable && (
                  <button
                    type="button"
                    onClick={applyOtaUpdate}
                    className="btn-primary !py-2 text-xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Install OTA Update</span>
                  </button>
                )}
              </div>
            </div>

            <div className="surface-soft p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4" style={{ color: 'var(--accent-lavender-strong)' }} />
                <span className="text-sm font-medium">Install on Phone / Home Screen</span>
              </div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {canInstallApp
                  ? 'Install It’s me directly onto your device for full-screen mobile use.'
                  : 'On Android Chrome tap Menu → "Install app". On iPhone Safari tap Share → "Add to Home Screen".'}
              </p>
              {canInstallApp && (
                <button
                  type="button"
                  onClick={promptInstallApp}
                  className="btn-primary !py-2 text-xs"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Install App</span>
                </button>
              )}
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={clearDialogOpen}
        title="Clear All Data"
        message="This will permanently delete all your journal entries, financial records, self-improvement logs, people's words, life lessons, reflections, reminders, and settings from this device. Download a backup first if you want to keep your records."
        confirmLabel="Yes, Clear Everything"
        onCancel={() => setClearDialogOpen(false)}
        onConfirm={async () => {
          await clearAllData();
          setProfileName('');
          setClearDialogOpen(false);
          showToast('All data has been cleared.', 'info');
        }}
      />
    </div>
  );
};
