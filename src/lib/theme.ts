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
  return getStoredScheme() ?? 'light';
}

export function applyStoredScheme(value: RenderedScheme | null): void {
  const meta = getMeta();
  if (meta) {
    meta.content = value ?? 'light';
  }
}

/**
 * Toggle de 2 estados com padrão claro:
 * - Quando não há escolha salva, o site abre sempre em modo claro.
 * - Ao alternar, salva explicitamente 'dark' ou 'light' em localStorage.
 */
export function toggleColorScheme(): RenderedScheme {
  const current = getRenderedScheme();
  const target: RenderedScheme = current === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(STORAGE_KEY, target);
  } catch {
    // ignore storage errors
  }
  applyStoredScheme(target);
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
