export interface ScenarioAttempt {
  passed: boolean;
  updatedAt: string;
}

export interface ModuleStampRecord {
  earnedAt: string;
  passedCount: number;
  totalCount: number;
}

export interface PassportProgress {
  version: 1;
  attempts: Record<string, ScenarioAttempt>;
  stamps: Record<string, ModuleStampRecord>;
}

const STORAGE_KEY = 'passforai-passport-progress-v1';

let memoryProgress: PassportProgress = { version: 1, attempts: {}, stamps: {} };
let storageAvailable: boolean | null = null;

export function isLocalStorageAvailable(): boolean {
  if (storageAvailable !== null) return storageAvailable;
  try {
    const probe = '__pfa_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    storageAvailable = true;
  } catch {
    storageAvailable = false;
  }
  return storageAvailable;
}

export function loadProgress(): PassportProgress {
  if (!isLocalStorageAvailable()) return memoryProgress;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: 1, attempts: {}, stamps: {} };
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version === 1 && typeof parsed.attempts === 'object') {
      memoryProgress = {
        version: 1,
        attempts: parsed.attempts || {},
        stamps: parsed.stamps || {},
      };
      return memoryProgress;
    }
  } catch {
    // ignore corrupted data
  }
  return { version: 1, attempts: {}, stamps: {} };
}

export function saveProgress(next: PassportProgress): boolean {
  memoryProgress = next;
  if (!isLocalStorageAvailable()) return false;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function recordScenarioResult(
  moduleId: string,
  scenarioId: string,
  passed: boolean,
  moduleScenarioIds: string[],
  thresholdPercent: number
): PassportProgress {
  const prog = loadProgress();
  prog.attempts[scenarioId] = {
    passed,
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  const passedCount = moduleScenarioIds.filter((id) => prog.attempts[id]?.passed).length;
  const pct = moduleScenarioIds.length > 0 ? Math.round((passedCount / moduleScenarioIds.length) * 100) : 0;
  if (pct >= thresholdPercent) {
    if (!prog.stamps[moduleId]) {
      prog.stamps[moduleId] = {
        earnedAt: new Date().toISOString().slice(0, 10),
        passedCount,
        totalCount: moduleScenarioIds.length,
      };
    } else {
      prog.stamps[moduleId].passedCount = passedCount;
      prog.stamps[moduleId].totalCount = moduleScenarioIds.length;
    }
  }

  saveProgress(prog);
  return prog;
}

export function clearProgress(): PassportProgress {
  const empty: PassportProgress = { version: 1, attempts: {}, stamps: {} };
  memoryProgress = empty;
  if (isLocalStorageAvailable()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }
  return empty;
}

export function exportProgressJson(): string {
  const prog = loadProgress();
  return JSON.stringify(
    {
      schema: 'passforai-passport-progress-v1',
      exportedAt: new Date().toISOString(),
      ...prog,
    },
    null,
    2
  );
}

export function importProgressJson(raw: string): PassportProgress | null {
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.version !== 1 || typeof parsed.attempts !== 'object') {
      return null;
    }
    const clean: PassportProgress = {
      version: 1,
      attempts: parsed.attempts || {},
      stamps: parsed.stamps || {},
    };
    saveProgress(clean);
    return clean;
  } catch {
    return null;
  }
}

export function announcePolite(message: string): void {
  const region = document.getElementById('pfa-live-polite');
  if (!region) return;
  region.textContent = '';
  window.setTimeout(() => {
    region.textContent = message;
  }, 40);
}

/**
 * Two-state color-scheme toggle aligned with modern-web-guidance `dark-mode-toggle`:
 * - Base meta stays `light dark` (follows OS).
 * - Toggling stores explicit literal (`light` or `dark`) only when diverging from OS;
 *   when target matches current OS preference, removes stored entry to return to system default.
 * - Never clears stored value retroactively on matchMedia change.
 */
export function initThemeToggle(): void {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const btn = document.getElementById('pfa-theme-toggle');
  if (!meta || !btn) return;

  const getSystemScheme = (): 'light' | 'dark' =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  const getStored = (): 'light' | 'dark' | null => {
    try {
      const v = window.localStorage.getItem('color-scheme');
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  };

  const applyMeta = (val: 'light' | 'dark' | null) => {
    meta.setAttribute('content', val ?? 'light dark');
  };

  btn.addEventListener('click', () => {
    const currentRendered = getStored() ?? getSystemScheme();
    const target: 'light' | 'dark' = currentRendered === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();

    if (target === system) {
      try {
        window.localStorage.removeItem('color-scheme');
      } catch {
        // fallback applies to current session
      }
      applyMeta(null);
    } else {
      try {
        window.localStorage.setItem('color-scheme', target);
      } catch {
        // fallback applies to current session
      }
      applyMeta(target);
    }
  });

  window.addEventListener('storage', (ev) => {
    if (ev.key === 'color-scheme') {
      const v = ev.newValue;
      applyMeta(v === 'light' || v === 'dark' ? v : null);
    }
  });
}
