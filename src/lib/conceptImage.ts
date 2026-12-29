/**
 * Busca pictogramas educativos de apoio visual (alfabetização de surdos)
 * na API pública do ARASAAC (CC BY-NC-SA — uso educacional não comercial).
 * Créditos: Sergio Palao / ARASAAC (http://www.arasaac.org).
 */

export interface ConceptPictogram {
  id: number;
  url: string;
  keyword: string;
}

const MEMORY_CACHE = new Map<string, ConceptPictogram | null>();
const STORAGE_KEY = 'scriptorium-libras-arasaac-v1';

let storageLoaded = false;

function loadStorageCache(): void {
  if (storageLoaded) return;
  storageLoaded = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const obj = JSON.parse(raw) as Record<string, ConceptPictogram | null>;
    for (const [k, v] of Object.entries(obj)) {
      MEMORY_CACHE.set(k, v);
    }
  } catch {
    // ignore storage errors
  }
}

function saveStorageCache(): void {
  try {
    // Mantém até 200 entradas em cache local para não inflar localStorage
    const entries = Array.from(MEMORY_CACHE.entries()).slice(-200);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // ignore storage errors
  }
}

function normalizeQuery(term: string): string {
  return term
    .normalize('NFC')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

export function getCachedConceptPictogram(term: string): ConceptPictogram | null | undefined {
  loadStorageCache();
  const key = normalizeQuery(term);
  return MEMORY_CACHE.has(key) ? MEMORY_CACHE.get(key) : undefined;
}

export async function fetchConceptPictogram(
  term: string,
  signal?: AbortSignal,
): Promise<ConceptPictogram | null> {
  loadStorageCache();
  const key = normalizeQuery(term);
  if (!key || key.length < 2) return null;
  if (MEMORY_CACHE.has(key)) return MEMORY_CACHE.get(key) ?? null;

  try {
    const url = `https://api.arasaac.org/v1/pictograms/pt/search/${encodeURIComponent(key)}`;
    const res = await fetch(url, { signal });
    if (!res.ok) {
      if (res.status === 404) {
        MEMORY_CACHE.set(key, null);
        saveStorageCache();
      }
      return null;
    }
    const items = (await res.json()) as Array<{
      _id?: number;
      keywords?: Array<{ keyword?: string }>;
    }>;
    if (!Array.isArray(items) || items.length === 0 || !items[0]._id) {
      MEMORY_CACHE.set(key, null);
      saveStorageCache();
      return null;
    }
    const best = items[0];
    const id = best._id as number;
    const result: ConceptPictogram = {
      id,
      url: `https://static.arasaac.org/pictograms/${id}/${id}_300.png`,
      keyword: best.keywords?.[0]?.keyword ?? key,
    };
    MEMORY_CACHE.set(key, result);
    saveStorageCache();
    return result;
  } catch {
    return null;
  }
}
