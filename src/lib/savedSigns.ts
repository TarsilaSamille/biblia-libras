export type SignStatus = 'learning' | 'known';

export interface SavedSignEntry {
  id: string;
  term: string;
  videoId: string;
  videoUrl?: string;
  source: string;
  context?: string;
  startSeconds?: number;
  endSeconds?: number;
  status?: SignStatus;
  savedAt: number;
}

import { getSignLang, langStorageKey } from './signLanguage';

const FAV_KEY_BASE = 'scriptorium-libras-fav-signs-v1';
const RECENT_KEY_BASE = 'scriptorium-libras-recent-signs-v1';
const MAX_RECENT = 20;

function favKey(): string {
  return langStorageKey(getSignLang(), FAV_KEY_BASE);
}

function recentKey(): string {
  return langStorageKey(getSignLang(), RECENT_KEY_BASE);
}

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

function normalizeStatus(item: SavedSignEntry): SignStatus {
  return item.status === 'learning' ? 'learning' : 'known';
}

export function getSavedSigns(): SavedSignEntry[] {
  return readList(favKey()).map((item) => ({
    ...item,
    status: normalizeStatus(item),
  }));
}

export function getFavoriteSigns(): SavedSignEntry[] {
  return getSavedSigns();
}

export function getLearningSigns(): SavedSignEntry[] {
  return getSavedSigns().filter((item) => item.status === 'learning');
}

export function getKnownSigns(): SavedSignEntry[] {
  return getSavedSigns().filter((item) => item.status === 'known');
}

export function getRecentSigns(): SavedSignEntry[] {
  return readList(recentKey());
}

export function getSignStatus(id: string): SignStatus | null {
  const hit = getSavedSigns().find((item) => item.id === id);
  return hit ? normalizeStatus(hit) : null;
}

export function getStatusMap(): Map<string, SignStatus> {
  const map = new Map<string, SignStatus>();
  for (const item of getSavedSigns()) {
    map.set(item.id, normalizeStatus(item));
  }
  return map;
}

export function getBestStatusForIds(
  ids: string[],
  statusMap: Map<string, SignStatus>,
): SignStatus | null {
  let hasLearning = false;
  for (const id of ids) {
    const st = statusMap.get(id);
    if (st === 'known') return 'known';
    if (st === 'learning') hasLearning = true;
  }
  return hasLearning ? 'learning' : null;
}

export function setSignStatus(
  entry: Omit<SavedSignEntry, 'savedAt' | 'status'>,
  nextStatus: SignStatus | null,
): SignStatus | null {
  const list = getSavedSigns().filter((item) => item.id !== entry.id);
  if (nextStatus === null) {
    writeList(favKey(), list);
    return null;
  }
  const updated: SavedSignEntry[] = [
    { ...entry, status: nextStatus, savedAt: Date.now() },
    ...list,
  ].slice(0, 300);
  writeList(favKey(), updated);
  return nextStatus;
}

export function recordViewedSign(entry: Omit<SavedSignEntry, 'savedAt'>): void {
  const list = readList(recentKey()).filter((item) => item.id !== entry.id);
  const next: SavedSignEntry[] = [{ ...entry, savedAt: Date.now() }, ...list].slice(
    0,
    MAX_RECENT,
  );
  writeList(recentKey(), next);
}

export function clearRecentSigns(): void {
  writeList(recentKey(), []);
}
