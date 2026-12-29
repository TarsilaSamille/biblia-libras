export interface SavedSignEntry {
  id: string;
  term: string;
  videoId: string;
  videoUrl?: string;
  source: string;
  context?: string;
  startSeconds?: number;
  endSeconds?: number;
  savedAt: number;
}

const FAV_KEY = 'scriptorium-libras-fav-signs-v1';
const RECENT_KEY = 'scriptorium-libras-recent-signs-v1';
const MAX_RECENT = 20;

function readList(key: string): SavedSignEntry[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeList(key: string, items: SavedSignEntry[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('scriptorium-libras-signs-updated'));
  } catch {
    // ignore storage errors
  }
}

export function getFavoriteSigns(): SavedSignEntry[] {
  return readList(FAV_KEY);
}

export function getRecentSigns(): SavedSignEntry[] {
  return readList(RECENT_KEY);
}

export function isFavoriteSign(id: string): boolean {
  return readList(FAV_KEY).some((item) => item.id === id);
}

export function toggleFavoriteSign(entry: Omit<SavedSignEntry, 'savedAt'>): boolean {
  const list = readList(FAV_KEY);
  const exists = list.some((item) => item.id === entry.id);
  if (exists) {
    writeList(
      FAV_KEY,
      list.filter((item) => item.id !== entry.id),
    );
    return false;
  }
  const next: SavedSignEntry[] = [{ ...entry, savedAt: Date.now() }, ...list].slice(0, 100);
  writeList(FAV_KEY, next);
  return true;
}

export function recordViewedSign(entry: Omit<SavedSignEntry, 'savedAt'>): void {
  const list = readList(RECENT_KEY).filter((item) => item.id !== entry.id);
  const next: SavedSignEntry[] = [{ ...entry, savedAt: Date.now() }, ...list].slice(
    0,
    MAX_RECENT,
  );
  writeList(RECENT_KEY, next);
}

export function clearRecentSigns(): void {
  writeList(RECENT_KEY, []);
}
