const STORAGE_KEY = 'color-scheme';

export type RenderedScheme = 'light' | 'dark';

function getMeta(): HTMLMetaElement | null {
  return document.querySelector('meta[name="color-scheme"]');
}

export function getSystemScheme(): RenderedScheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getStoredScheme(): RenderedScheme | null {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

export function getRenderedScheme(): RenderedScheme {
  return getStoredScheme() ?? getSystemScheme();
}

export function applyStoredScheme(value: RenderedScheme | null): void {
  const meta = getMeta();
  if (meta) {
    meta.content = value ?? 'light dark';
  }
}

/**
 * Toggle de 2 estados conforme guia dark-mode-toggle:
 * - Se o alvo diferir da preferência do sistema, persiste literalmente.
 * - Se coincidir com o sistema, remove a chave para voltar a seguir o SO.
 */
export function toggleColorScheme(): RenderedScheme {
  const current = getRenderedScheme();
  const target: RenderedScheme = current === 'dark' ? 'light' : 'dark';
  const system = getSystemScheme();
  try {
    if (target === system) {
      localStorage.removeItem(STORAGE_KEY);
      applyStoredScheme(null);
    } else {
      localStorage.setItem(STORAGE_KEY, target);
      applyStoredScheme(target);
    }
  } catch {
    applyStoredScheme(target);
  }
  return target;
}

export function listenSchemeStorage(onChange: () => void): () => void {
  const handler = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      applyStoredScheme(getStoredScheme());
      onChange();
    }
  };
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}
