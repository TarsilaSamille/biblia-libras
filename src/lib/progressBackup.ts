/**
 * Exporta e importa o progresso local do Scriptorium Libras em JSON
 * (sinais Aprendendo/Sei, aulas assistidas do curso, última leitura e ajustes de tempo).
 */

const BASE_KEYS = [
  'scriptorium-libras-fav-signs-v1',
  'scriptorium-libras-saved-signs-v2',
  'scriptorium-libras-recent-signs-v1',
  'scriptorium-libras-course-progress-v1',
  'scriptorium-libras-last-read-v1',
  'scriptorium-libras-ts-overrides-v1',
] as const;

const BACKUP_KEYS = [
  ...BASE_KEYS,
  ...BASE_KEYS.map((k) => `asl-${k}`),
  ...BASE_KEYS.map((k) => `bsl-${k}`),
  'scriptorium-libras-font-scale',
  'scriptorium-sign-lang-v1',
] as const;

export interface ProgressBackup {
  app: 'scriptorium-libras';
  version: 1;
  exportedAt: string;
  data: Record<string, string>;
}

export function exportProgressJson(): string {
  const data: Record<string, string> = {};
  for (const key of BACKUP_KEYS) {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) data[key] = val;
    } catch {
      // ignore storage errors
    }
  }
  const payload: ProgressBackup = {
    app: 'scriptorium-libras',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
  return JSON.stringify(payload, null, 2);
}

export function downloadProgressBackup(): void {
  const json = exportProgressJson();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const day = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `scriptorium-libras-progresso-${day}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function importProgressJson(raw: string): { ok: boolean; count: number; error?: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressBackup>;
    if (!parsed || parsed.app !== 'scriptorium-libras' || !parsed.data || typeof parsed.data !== 'object') {
      return { ok: false, count: 0, error: 'Arquivo inválido (não é um backup do Scriptorium Libras).' };
    }
    let count = 0;
    const allowed = new Set<string>(BACKUP_KEYS);
    for (const [k, v] of Object.entries(parsed.data)) {
      if (allowed.has(k) && typeof v === 'string') {
        localStorage.setItem(k, v);
        count++;
      }
    }
    window.dispatchEvent(new Event('scriptorium-libras-signs-updated'));
    return { ok: true, count };
  } catch {
    return { ok: false, count: 0, error: 'Não foi possível ler o arquivo JSON.' };
  }
}
