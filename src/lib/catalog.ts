import videosData from '../data/videos.json';
import glossaryData from '../data/glossary.json';
import glossaryTermsData from '../data/glossary-terms.json';
import hellenTermsData from '../data/hellen-biblia-terms.json';
import felipeTermsData from '../data/felipe-souza-terms.json';
import signClipsData from '../data/sign-clips.json';
import signbankTermsData from '../data/signbank-ufsc-terms.json';
import ufvTermsData from '../data/ufv-capes-terms.json';
import metaData from '../data/catalog-meta.json';
import { BIBLE_BOOKS, type BibleBook, type BibleVersionCode } from '../data/books';

export type LibrasSource = 'comunicar' | 'dot' | 'sbb' | 'multiplique';
export type GlossaryTermSource =
  | 'glossario-tps'
  | 'clip'
  | 'signbank-ufsc'
  | 'ufv-capes';

export interface VideoEntry {
  source: LibrasSource;
  bookId: number;
  book: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  label: string;
  title: string;
  playlistId: string;
  videoId: string;
}

export interface GlossaryEntry {
  id: string;
  title: string;
  bookId: number;
  book: string;
  bookName: string;
  chapter: number;
  videoId: string;
  source: LibrasSource;
  terms?: string[];
}

export interface GlossaryTermEntry {
  id: string;
  term: string;
  letter: string;
  matchForms: string[];
  videoId: string;
  videoUrl?: string;
  source: GlossaryTermSource;
  context?: string;
  startSeconds?: number;
  endSeconds?: number;
  caseSensitive?: boolean;
}

export interface CatalogMeta {
  updatedAt: string;
  totalVideos: number;
  totalBooks: number;
  ntBooksCovered: number;
  otBooksCovered: number;
  glossaryVideos: number;
  glossaryTerms?: number;
  glossaryClips?: number;
  glossaryTermsInvalidDropped?: number;
  sources: {
    comunicar: {
      name: string;
      videos: number;
      uniqueVideoIds: number;
      books: number;
      sheetInvalidDropped: number;
      extraAddedFromRss: number;
    };
    dot: {
      name: string;
      videos: number;
      uniqueVideoIds: number;
      books: number;
      sheetPrivateOrInvalidDropped: number;
      sheetDroppedByBook: Record<string, number>;
      extraAddedFromRss: number;
    };
  };
  rssInvalidDropped: number;
  notes: string[];
}

export interface BibleVerse {
  v: number;
  t: string;
}

export interface YoutubeEmbedOptions {
  startSeconds?: number;
  endSeconds?: number;
  autoplay?: boolean;
}

export const VIDEOS = videosData as VideoEntry[];
export const GLOSSARY = glossaryData as GlossaryEntry[];
export const TPS_GLOSSARY_TERMS = glossaryTermsData as GlossaryTermEntry[];
const TPS_VIDEO_IDS = new Set(TPS_GLOSSARY_TERMS.map((t) => t.videoId));
export const HELLEN_BIBLIA_TERMS = (hellenTermsData as GlossaryTermEntry[]).filter(
  (t) => !TPS_VIDEO_IDS.has(t.videoId),
);
const DEDUP_VIDEO_IDS = new Set([
  ...TPS_VIDEO_IDS,
  ...HELLEN_BIBLIA_TERMS.map((t) => t.videoId),
]);
export const FELIPE_SOUZA_TERMS = (felipeTermsData as GlossaryTermEntry[]).filter(
  (t) => !DEDUP_VIDEO_IDS.has(t.videoId),
);
export const SIGN_CLIPS = signClipsData as GlossaryTermEntry[];
export const SIGNBANK_UFSC_TERMS = signbankTermsData as GlossaryTermEntry[];
export const UFV_CAPES_TERMS = ufvTermsData as GlossaryTermEntry[];
export const GLOSSARY_TERMS: GlossaryTermEntry[] = [
  ...TPS_GLOSSARY_TERMS,
  ...HELLEN_BIBLIA_TERMS,
  ...FELIPE_SOUZA_TERMS,
  ...SIGN_CLIPS,
  ...SIGNBANK_UFSC_TERMS,
  ...UFV_CAPES_TERMS,
];
export const CATALOG_META = metaData as CatalogMeta;

export const VIDEO_COUNT_BY_BOOK: Map<number, number> = (() => {
  const m = new Map<number, number>();
  for (const v of VIDEOS) {
    m.set(v.bookId, (m.get(v.bookId) ?? 0) + 1);
  }
  return m;
})();

export const BOOKS_WITH_VIDEOS: BibleBook[] = BIBLE_BOOKS.filter(
  (b) => (VIDEO_COUNT_BY_BOOK.get(b.id) ?? 0) > 0,
);

const SOURCE_ORDER: Record<LibrasSource, number> = {
  dot: 0,
  sbb: 1,
  multiplique: 2,
  comunicar: 3,
};

export function getVideosForChapter(
  bookId: number,
  chapter: number,
  sourceFilter: 'all' | LibrasSource = 'all',
): VideoEntry[] {
  return VIDEOS.filter(
    (v) =>
      v.bookId === bookId &&
      v.chapter === chapter &&
      (sourceFilter === 'all' || v.source === sourceFilter),
  ).sort(
    (a, b) =>
      SOURCE_ORDER[a.source] - SOURCE_ORDER[b.source] ||
      a.verseStart - b.verseStart ||
      a.verseEnd - b.verseEnd,
  );
}

export function getSourcesForChapter(bookId: number, chapter: number): LibrasSource[] {
  const set = new Set<LibrasSource>();
  for (const v of VIDEOS) {
    if (v.bookId === bookId && v.chapter === chapter) set.add(v.source);
  }
  return Array.from(set).sort((a, b) => SOURCE_ORDER[a] - SOURCE_ORDER[b]);
}

export function getChaptersWithVideos(bookId: number): number[] {
  const set = new Set<number>();
  for (const v of VIDEOS) {
    if (v.bookId === bookId) set.add(v.chapter);
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function getGlossaryForChapter(bookId: number, chapter: number): GlossaryEntry[] {
  return GLOSSARY.filter((g) => g.bookId === bookId && g.chapter === chapter);
}

export function findVideoForVerse(
  chapterVideos: VideoEntry[],
  verseNum: number,
  preferredSource?: LibrasSource,
): VideoEntry | undefined {
  const matches = chapterVideos.filter(
    (v) => verseNum >= v.verseStart && verseNum <= v.verseEnd,
  );
  if (matches.length === 0) return undefined;
  if (preferredSource) {
    const exactSource = matches.find((v) => v.source === preferredSource);
    if (exactSource) return exactSource;
  }
  // Prefer more specific pericope over full-chapter video; break ties with Bíblia TPS / DOT first
  return matches.sort(
    (a, b) =>
      a.verseEnd - a.verseStart - (b.verseEnd - b.verseStart) ||
      SOURCE_ORDER[a.source] - SOURCE_ORDER[b.source],
  )[0];
}

export function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterGlossary(
  entries: GlossaryEntry[],
  query: string,
  bookId: number | null,
): GlossaryEntry[] {
  const norm = normalizeSearchText(query);
  return entries.filter((g) => {
    if (bookId !== null && g.bookId !== bookId) return false;
    if (!norm) return true;
    const termsText = g.terms?.join(' ') ?? '';
    const hay = normalizeSearchText(`${g.title} ${g.bookName} ${g.chapter} ${termsText}`);
    return hay.includes(norm);
  });
}

export function filterGlossaryTerms(
  entries: GlossaryTermEntry[],
  query: string,
  letter: string | null,
): GlossaryTermEntry[] {
  const norm = normalizeSearchText(query);
  return entries.filter((t) => {
    if (letter && t.letter !== letter) return false;
    if (!norm) return true;
    const hay = normalizeSearchText(
      `${t.term} ${t.context ?? ''} ${t.matchForms.join(' ')}`,
    );
    return hay.includes(norm);
  });
}

const bibleBookCache = new Map<string, Promise<Record<string, BibleVerse[]>>>();

export function loadBibleBook(
  version: BibleVersionCode,
  bookId: number,
): Promise<Record<string, BibleVerse[]>> {
  const key = `${version}/${bookId}`;
  const cached = bibleBookCache.get(key);
  if (cached) return cached;

  const p = fetch(`/bible/${version}/${bookId}.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} loading ${key}`);
      return res.json() as Promise<Record<string, BibleVerse[]>>;
    })
    .catch((err) => {
      bibleBookCache.delete(key);
      throw err;
    });

  bibleBookCache.set(key, p);
  return p;
}

export function formatTimestamp(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function youtubeEmbedUrl(videoId: string, opts?: YoutubeEmbedOptions): string {
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
  });
  if (opts?.startSeconds !== undefined && Number.isFinite(opts.startSeconds)) {
    params.set('start', String(Math.max(0, Math.floor(opts.startSeconds))));
  }
  if (opts?.endSeconds !== undefined && Number.isFinite(opts.endSeconds)) {
    const start = opts.startSeconds !== undefined && Number.isFinite(opts.startSeconds)
      ? Math.max(0, Math.floor(opts.startSeconds))
      : 0;
    const end = Math.max(1, Math.floor(opts.endSeconds));
    // Clipes muito curtos (<=5s) costumam cortar no buffering do YouTube;
    // nesses casos abrimos no `start` sem forçar `end`.
    if (end - start > 5) {
      params.set('end', String(end));
    }
  }
  if (opts?.autoplay) {
    params.set('autoplay', '1');
  }
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

export function youtubeWatchUrl(videoId: string, startSeconds?: number): string {
  const base = `https://www.youtube.com/watch?v=${videoId}`;
  if (startSeconds !== undefined && Number.isFinite(startSeconds) && startSeconds > 0) {
    return `${base}&t=${Math.floor(startSeconds)}s`;
  }
  return base;
}

export function youtubeThumbUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
}

export function sourceDisplayName(source: LibrasSource): string {
  if (source === 'comunicar') return 'Comunicar';
  if (source === 'sbb') return 'SBB (A Bíblia em Libras)';
  if (source === 'multiplique') return 'Multiplique TV';
  return 'Bíblia TPS / DOT';
}
