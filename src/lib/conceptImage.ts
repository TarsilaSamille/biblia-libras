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
const STORAGE_KEY = 'scriptorium-libras-arasaac-v3';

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

function normalizeMatch(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function isKeywordMatch(query: string, keyword: string): boolean {
  const q = normalizeMatch(query);
  const k = normalizeMatch(keyword);
  if (!q || !k) return false;
  if (q === k) return true;
  // Permite correspondência simples de plural (ex.: "casa" ↔ "casas")
  if (q.length >= 3 && (k === `${q}s` || q === `${k}s`)) return true;
  return false;
}

export function getCachedConceptPictogram(
  term: string,
  locale: 'pt' | 'en' = 'pt',
): ConceptPictogram | null | undefined {
  loadStorageCache();
  const key = `${locale}:${normalizeMatch(term)}`;
  return MEMORY_CACHE.has(key) ? MEMORY_CACHE.get(key) : undefined;
}

export async function fetchConceptPictogram(
  term: string,
  signal?: AbortSignal,
  locale: 'pt' | 'en' = 'pt',
): Promise<ConceptPictogram | null> {
  loadStorageCache();
  const key = `${locale}:${normalizeMatch(term)}`;
  if (!normalizeMatch(term) || normalizeMatch(term).length < 2) return null;
  if (MEMORY_CACHE.has(key)) return MEMORY_CACHE.get(key) ?? null;

  try {
    const url = `https://api.arasaac.org/v1/pictograms/${locale}/search/${encodeURIComponent(term.trim())}`;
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
    if (!Array.isArray(items) || items.length === 0) {
      MEMORY_CACHE.set(key, null);
      saveStorageCache();
      return null;
    }
    // Só aceita pictogramas cuja palavra-chave realmente corresponda ao termo buscado
    // (evita fallbacks aleatórios do ARASAAC, como relógio para "de nada" / "tudo bem").
    let best: { _id?: number; keywords?: Array<{ keyword?: string }> } | null = null;
    let bestKeyword = '';
    for (const item of items) {
      if (!item._id || !Array.isArray(item.keywords)) continue;
      const hit = item.keywords.find((kw) => kw.keyword && isKeywordMatch(term, kw.keyword));
      if (hit && hit.keyword) {
        best = item;
        bestKeyword = hit.keyword;
        break;
      }
    }
    if (!best || !best._id) {
      MEMORY_CACHE.set(key, null);
      saveStorageCache();
      return null;
    }
    const id = best._id;
    const result: ConceptPictogram = {
      id,
      url: `https://static.arasaac.org/pictograms/${id}/${id}_300.png`,
      keyword: bestKeyword,
    };
    MEMORY_CACHE.set(key, result);
    saveStorageCache();
    return result;
  } catch {
    return null;
  }
}
