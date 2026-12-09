export interface VersionManifest {
  version: string;
  buildTime?: string;
  notes?: string;
}

export function getCurrentAppVersion(): string {
  return typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.0.0';
}

export function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

export async function fetchRemoteVersion(): Promise<VersionManifest | null> {
  try {
    const base =
      typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
        ? import.meta.env.BASE_URL
        : './';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    const res = await fetch(`${normalizedBase}version.json?t=${Date.now()}`, {
      cache: 'no-store',
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as Partial<VersionManifest>;
    if (!json || typeof json.version !== 'string') return null;
    return {
      version: json.version,
      buildTime: typeof json.buildTime === 'string' ? json.buildTime : undefined,
      notes: typeof json.notes === 'string' ? json.notes : undefined,
    };
  } catch {
    return null;
  }
}

export async function clearAppShellCaches(): Promise<void> {
  if (typeof window === 'undefined' || !('caches' in window)) return;
  try {
    const keys = await window.caches.keys();
    await Promise.all(keys.map((key) => window.caches.delete(key)));
  } catch {
    // ignore cache cleanup failures
  }
}

export function activateWaitingWorkerAndReload(waitingWorker: ServiceWorker | null): void {
  if (waitingWorker) {
    let reloaded = false;
    const onControllerChange = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    navigator.serviceWorker?.addEventListener('controllerchange', onControllerChange, {
      once: true,
    });
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    setTimeout(() => {
      if (!reloaded) {
        reloaded = true;
        window.location.reload();
      }
    }, 1200);
    return;
  }

  clearAppShellCaches().finally(() => {
    window.location.reload();
  });
}
