import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  PlayCircle,
  Hand,
} from 'lucide-react';
import verseTimestampsRaw from '../data/verse-timestamps.json';
import {
  BIBLE_BOOKS,
  BIBLE_VERSIONS,
  BOOK_BY_ABBREV,
  BOOK_BY_ID,
  type BibleVersionCode,
} from '../data/books';
import {
  BOOKS_WITH_VIDEOS,
  VIDEOS,
  VIDEO_COUNT_BY_BOOK,
  findVideoForVerse,
  getBooksWithVideosFromList,
  getChaptersWithVideosFromList,
  getGlossaryForChapter,
  getVideosForChapterFromList,
  loadBibleBook,
  loadGlossaryTermsForLang,
  loadVideosForLang,
  sourceDisplayName,
  youtubeEmbedUrl,
  type BibleVerse,
  type GlossaryEntry,
  type GlossaryTermEntry,
  type LibrasSource,
  type VideoEntry,
} from '../lib/catalog';
import {
  buildGlossaryIndex,
  countChapterGlossaryMatches,
  segmentVerseText,
  type GlossaryIndex,
} from '../lib/glossaryMatcher';
import { VideoDialog } from '../components/VideoDialog';
import { WordSignDialog } from '../components/WordSignDialog';
import { DatilologiaDialog } from '../components/DatilologiaDialog';
import { getBestStatusForIds, getStatusMap } from '../lib/savedSigns';
import { SIGN_LANG_META, langStorageKey, type SignLang } from '../lib/signLanguage';

const LAST_READ_KEY_BASE = 'scriptorium-libras-last-read-v1';
const BIBLE_VERSION_KEY_BASE = 'scriptorium-libras-bible-version';
const TS_OVERRIDES_KEY = 'scriptorium-libras-ts-overrides-v1';

type SignStudyFilter = 'all' | 'learning' | 'hide_known';

function versionsForLang(signLang: SignLang) {
  const bibleLang = SIGN_LANG_META[signLang].bibleLang;
  return BIBLE_VERSIONS.filter((v) => v.lang === bibleLang);
}

function loadTsOverrides(): Record<string, number> {
  try {
    const raw = localStorage.getItem(TS_OVERRIDES_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

function saveTsOverride(videoId: string, verse: number, seconds: number): void {
  try {
    const map = loadTsOverrides();
    map[`${videoId}:${verse}`] = Math.max(0, Math.round(seconds));
    localStorage.setItem(TS_OVERRIDES_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function parseTimeToSeconds(input: string): number | null {
  const clean = input.trim();
  if (/^\d+$/.test(clean)) return Number(clean);
  const m = clean.match(/^(\d{1,2}):(\d{2})$/);
  if (!m) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

interface ReaderState {
  version: BibleVersionCode;
  bookId: number;
  chapter: number;
  vid: string | null;
}

function readInitialState(signLang: SignLang): ReaderState {
  const allowedVersions = versionsForLang(signLang);
  const defaultVer = SIGN_LANG_META[signLang].defaultBibleVersion;
  const lastReadKey = langStorageKey(signLang, LAST_READ_KEY_BASE);
  const versionKey = langStorageKey(signLang, BIBLE_VERSION_KEY_BASE);
  const params = new URLSearchParams(window.location.search);
  const hasUrlParams =
    params.has('v') || params.has('b') || params.has('c') || params.has('vid');
  if (!hasUrlParams) {
    try {
      const saved = JSON.parse(localStorage.getItem(lastReadKey) || 'null');
      const savedVersionRaw = localStorage.getItem(versionKey);
      if (saved && typeof saved === 'object') {
        const candidateVer = saved.version ?? savedVersionRaw;
        const validVer =
          allowedVersions.find((v) => v.code === candidateVer)?.code ?? defaultVer;
        const book = BOOK_BY_ID.get(Number(saved.bookId)) ?? BOOK_BY_ID.get(40)!;
        const ch = Number(saved.chapter);
        const chapter =
          Number.isFinite(ch) && ch >= 1 && ch <= book.chapters ? ch : 1;
        const vid = typeof saved.vid === 'string' ? saved.vid : null;
        return { version: validVer, bookId: book.id, chapter, vid };
      }
      if (savedVersionRaw) {
        const validVer =
          allowedVersions.find((v) => v.code === savedVersionRaw)?.code ?? defaultVer;
        return { version: validVer, bookId: 40, chapter: 1, vid: null };
      }
    } catch {
      // ignore storage errors
    }
  }
  const rawVer = (params.get('v') || defaultVer).toUpperCase();
  const validVer = allowedVersions.find((v) => v.code === rawVer)?.code ?? defaultVer;
  const rawBook = (params.get('b') || 'mt').toLowerCase();
  const book = BOOK_BY_ABBREV.get(rawBook) ?? BOOK_BY_ID.get(40)!;
  const rawCh = Number(params.get('c') || '1');
  const chapter =
    Number.isFinite(rawCh) && rawCh >= 1 && rawCh <= book.chapters ? rawCh : 1;
  const vid = params.get('vid') || null;
  return { version: validVer, bookId: book.id, chapter, vid };
}

interface VerseTimestampRange {
  v: number;
  start: number;
  end: number;
}
const VERSE_TIMESTAMPS = verseTimestampsRaw as Record<
  string,
  { approximate?: boolean; verses: VerseTimestampRange[] }
>;

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

interface ReaderPageProps {
  signLang?: SignLang;
}

export function ReaderPage({ signLang = 'libras' }: ReaderPageProps) {
  const isPt = signLang === 'libras';
  const langMeta = SIGN_LANG_META[signLang];
  const bibleLang = langMeta.bibleLang;
  const availableVersions = useMemo(() => versionsForLang(signLang), [signLang]);

  const initial = useMemo(() => readInitialState(signLang), [signLang]);
  const [version, setVersion] = useState<BibleVersionCode>(initial.version);
  const [bookId, setBookId] = useState<number>(initial.bookId);
  const [chapter, setChapter] = useState<number>(initial.chapter);
  const [onlyWithVideos, setOnlyWithVideos] = useState<boolean>(() =>
    signLang === 'libras' ? VIDEO_COUNT_BY_BOOK.has(initial.bookId) : true,
  );
  const [sourceFilter, setSourceFilter] = useState<'all' | LibrasSource>('all');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(initial.vid);
  const [selectedVerseJump, setSelectedVerseJump] = useState<{
    videoId: string;
    v: number;
    start: number;
    end: number;
    nonce: number;
  } | null>(null);
  const [onlyVideoVerses, setOnlyVideoVerses] = useState<boolean>(false);
  const [highlightSigns, setHighlightSigns] = useState<boolean>(true);
  const [signStudyFilter, setSignStudyFilter] = useState<SignStudyFilter>('all');
  const [tsOverrides, setTsOverrides] = useState<Record<string, number>>(() => loadTsOverrides());
  const [copiedLink, setCopiedLink] = useState(false);

  const [langVideos, setLangVideos] = useState<VideoEntry[]>(() =>
    signLang === 'libras' ? VIDEOS : [],
  );
  const [langGlossaryIndex, setLangGlossaryIndex] = useState<GlossaryIndex | undefined>(
    undefined,
  );
  const [videosLoadedFor, setVideosLoadedFor] = useState<SignLang>(
    signLang === 'libras' ? 'libras' : 'libras',
  );

  const [verses, setVerses] = useState<BibleVerse[]>([]);
  const [loadingText, setLoadingText] = useState<boolean>(true);
  const [textError, setTextError] = useState<string | null>(null);
  const [glossaryModal, setGlossaryModal] = useState<GlossaryEntry | null>(null);
  const [wordSignModal, setWordSignModal] = useState<{
    word: string;
    entries: GlossaryTermEntry[];
  } | null>(null);
  const [datilologiaWord, setDatilologiaWord] = useState<string | null>(null);
  const [signStatusTick, setSignStatusTick] = useState(0);

  useEffect(() => {
    const sync = () => setSignStatusTick((t) => t + 1);
    window.addEventListener('scriptorium-libras-signs-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('scriptorium-libras-signs-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // Load videos & glossary dynamically for ASL/BSL; use static bundles for Libras
  useEffect(() => {
    let cancelled = false;
    const nextInit = readInitialState(signLang);
    setVersion(nextInit.version);
    setBookId(nextInit.bookId);
    setChapter(nextInit.chapter);
    setActiveVideoId(nextInit.vid);
    setSourceFilter('all');
    setSelectedVerseJump(null);
    setOnlyVideoVerses(false);
    setWordSignModal(null);
    setDatilologiaWord(null);
    setGlossaryModal(null);

    if (signLang === 'libras') {
      setLangVideos(VIDEOS);
      setLangGlossaryIndex(undefined);
      setVideosLoadedFor('libras');
      setOnlyWithVideos(VIDEO_COUNT_BY_BOOK.has(nextInit.bookId));
      return () => {
        cancelled = true;
      };
    }

    setLangVideos([]);
    setLangGlossaryIndex(undefined);
    Promise.all([loadVideosForLang(signLang), loadGlossaryTermsForLang(signLang)])
      .then(([loadedVideos, loadedTerms]) => {
        if (cancelled) return;
        setLangVideos(loadedVideos);
        setLangGlossaryIndex(buildGlossaryIndex(loadedTerms));
        setVideosLoadedFor(signLang);
        const booksWithVid = getBooksWithVideosFromList(loadedVideos);
        const hasCurrent = booksWithVid.some((b) => b.id === nextInit.bookId);
        if (booksWithVid.length > 0) {
          setOnlyWithVideos(hasCurrent);
        } else {
          setOnlyWithVideos(false);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setLangVideos([]);
        setLangGlossaryIndex(buildGlossaryIndex([]));
        setVideosLoadedFor(signLang);
      });

    return () => {
      cancelled = true;
    };
  }, [signLang]);

  const signStatusMap = useMemo(() => {
    void signStatusTick;
    void signLang;
    return getStatusMap();
  }, [signStatusTick, signLang]);

  const videoCountByBook = useMemo(() => {
    if (isPt) return VIDEO_COUNT_BY_BOOK;
    const m = new Map<number, number>();
    for (const v of langVideos) {
      m.set(v.bookId, (m.get(v.bookId) ?? 0) + 1);
    }
    return m;
  }, [isPt, langVideos]);

  const booksWithVideos = useMemo(
    () => (isPt ? BOOKS_WITH_VIDEOS : getBooksWithVideosFromList(langVideos)),
    [isPt, langVideos],
  );

  const currentBook = BOOK_BY_ID.get(bookId) ?? BIBLE_BOOKS[39];
  const currentBookName = isPt ? currentBook.name : currentBook.nameEn;
  const selectableBooks =
    onlyWithVideos && booksWithVideos.length > 0 ? booksWithVideos : BIBLE_BOOKS;
  const otBooks = useMemo(
    () => selectableBooks.filter((b) => b.testament === 'AT'),
    [selectableBooks],
  );
  const ntBooks = useMemo(
    () => selectableBooks.filter((b) => b.testament === 'NT'),
    [selectableBooks],
  );

  const availableSources = useMemo(() => {
    const ordered = getVideosForChapterFromList(langVideos, bookId, chapter, 'all');
    const seen = new Set<LibrasSource>();
    const list: LibrasSource[] = [];
    for (const v of ordered) {
      if (!seen.has(v.source)) {
        seen.add(v.source);
        list.push(v.source);
      }
    }
    return list;
  }, [langVideos, bookId, chapter]);

  const effectiveSource: 'all' | LibrasSource =
    sourceFilter !== 'all' && availableSources.includes(sourceFilter)
      ? sourceFilter
      : 'all';

  const chapterVideos = useMemo(
    () => getVideosForChapterFromList(langVideos, bookId, chapter, effectiveSource),
    [langVideos, bookId, chapter, effectiveSource],
  );

  const chapterGlossary = useMemo(
    () => (isPt ? getGlossaryForChapter(bookId, chapter) : []),
    [isPt, bookId, chapter],
  );

  const activeVideo: VideoEntry | null = useMemo(() => {
    if (chapterVideos.length === 0) return null;
    if (activeVideoId) {
      const hit = chapterVideos.find((v) => v.videoId === activeVideoId);
      if (hit) return hit;
    }
    return chapterVideos[0];
  }, [chapterVideos, activeVideoId]);

  const activeVideoIndex = activeVideo
    ? chapterVideos.findIndex((v) => v.videoId === activeVideo.videoId)
    : -1;

  // Keep activeVideoId synced with valid chapter videos & remap verse jump when switching videos
  useEffect(() => {
    if (videosLoadedFor !== signLang) return;
    if (activeVideo && activeVideo.videoId !== activeVideoId) {
      setActiveVideoId(activeVideo.videoId);
    } else if (!activeVideo && activeVideoId !== null) {
      setActiveVideoId(null);
    }
    setSelectedVerseJump((prev) => {
      if (!prev || !activeVideo || !isPt) return null;
      if (prev.videoId === activeVideo.videoId) return prev;
      const targetTs = VERSE_TIMESTAMPS[activeVideo.videoId]?.verses.find(
        (r) => r.v === prev.v,
      );
      if (!targetTs) return null;
      return {
        videoId: activeVideo.videoId,
        v: prev.v,
        start: targetTs.start,
        end: targetTs.end,
        nonce: Date.now(),
      };
    });
  }, [activeVideo, activeVideoId, isPt, videosLoadedFor, signLang]);

  // Sync URL query params so passages are shareable (preserving ?lang= for ASL/BSL)
  useEffect(() => {
    if (window.location.pathname !== '/') return;
    const params = new URLSearchParams();
    if (signLang !== 'libras') params.set('lang', signLang);
    params.set('v', version);
    params.set('b', currentBook.abbrev);
    params.set('c', String(chapter));
    if (activeVideo) params.set('vid', activeVideo.videoId);
    const nextUrl = `/?${params.toString()}`;
    window.history.replaceState(null, '', nextUrl);
    try {
      localStorage.setItem(
        langStorageKey(signLang, LAST_READ_KEY_BASE),
        JSON.stringify({ version, bookId, chapter, vid: activeVideo?.videoId ?? null }),
      );
      localStorage.setItem(langStorageKey(signLang, BIBLE_VERSION_KEY_BASE), version);
    } catch {
      // ignore storage errors
    }
  }, [signLang, version, currentBook.abbrev, bookId, chapter, activeVideo]);

  // Load Bible book JSON from static /bible/
  useEffect(() => {
    let cancelled = false;
    setLoadingText(true);
    setTextError(null);
    loadBibleBook(version, bookId)
      .then((bookData) => {
        if (cancelled) return;
        setVerses(bookData[String(chapter)] ?? []);
        setLoadingText(false);
      })
      .catch(() => {
        if (cancelled) return;
        setTextError(
          isPt
            ? 'Não foi possível carregar o texto deste capítulo.'
            : 'Could not load the text for this chapter.',
        );
        setVerses([]);
        setLoadingText(false);
      });
    return () => {
      cancelled = true;
    };
  }, [version, bookId, chapter, isPt]);

  const handleBookChange = (nextBookId: number) => {
    const targetBook = BOOK_BY_ID.get(nextBookId);
    if (!targetBook) return;
    setBookId(nextBookId);
    setSourceFilter('all');
    const chaptersWithVid = getChaptersWithVideosFromList(langVideos, nextBookId);
    if (onlyWithVideos && chaptersWithVid.length > 0) {
      setChapter(chaptersWithVid[0]);
    } else {
      setChapter(1);
    }
    setActiveVideoId(null);
  };

  const handleToggleOnlyVideos = (checked: boolean) => {
    setOnlyWithVideos(checked);
    if (checked && !videoCountByBook.has(bookId) && booksWithVideos.length > 0) {
      handleBookChange(booksWithVideos[0].id);
    }
  };

  const displayedVerses = useMemo(() => {
    if (!onlyVideoVerses || !activeVideo) return verses;
    return verses.filter(
      (v) => v.v >= activeVideo.verseStart && v.v <= activeVideo.verseEnd,
    );
  }, [verses, onlyVideoVerses, activeVideo]);

  const chapterMatchCount = useMemo(
    () =>
      isPt
        ? countChapterGlossaryMatches(displayedVerses, currentBookName)
        : langGlossaryIndex
          ? countChapterGlossaryMatches(
              displayedVerses,
              currentBookName,
              langGlossaryIndex,
              'en',
            )
          : 0,
    [isPt, displayedVerses, currentBookName, langGlossaryIndex],
  );

  const versionLabel =
    availableVersions.find((v) => v.code === version)?.label ?? version;

  const activeVideoTs =
    isPt && activeVideo ? VERSE_TIMESTAMPS[activeVideo.videoId] ?? null : null;
  const activeJumpForVideo =
    isPt && activeVideo && selectedVerseJump && selectedVerseJump.videoId === activeVideo.videoId
      ? selectedVerseJump
      : null;

  return (
    <div className="reader-root">
      <h1 className="sr-only">
        {isPt
          ? `Bíblia em Libras — ${currentBookName} ${chapter}`
          : `${langMeta.name} Bible — ${currentBookName} ${chapter}`}
      </h1>

      {/* Controls */}
      <section
        className="controls-card"
        aria-label={isPt ? 'Selecionar passagem bíblica' : 'Select Bible passage'}
      >
        <div className="controls-row">
          <div className="field field-book">
            <label htmlFor="select-book" className="field-label">
              {isPt ? 'Livro' : 'Book'}
            </label>
            <select
              id="select-book"
              className="select-input"
              value={bookId}
              onChange={(e) => handleBookChange(Number(e.target.value))}
            >
              {otBooks.length > 0 && (
                <optgroup label={isPt ? 'Antigo Testamento' : 'Old Testament'}>
                  {otBooks.map((b) => {
                    const cnt = videoCountByBook.get(b.id) ?? 0;
                    return (
                      <option key={b.id} value={b.id}>
                        {isPt ? b.name : b.nameEn}
                        {cnt > 0 ? ` (${cnt})` : ''}
                      </option>
                    );
                  })}
                </optgroup>
              )}
              {ntBooks.length > 0 && (
                <optgroup label={isPt ? 'Novo Testamento' : 'New Testament'}>
                  {ntBooks.map((b) => {
                    const cnt = videoCountByBook.get(b.id) ?? 0;
                    return (
                      <option key={b.id} value={b.id}>
                        {isPt ? b.name : b.nameEn}
                        {cnt > 0 ? ` (${cnt})` : ''}
                      </option>
                    );
                  })}
                </optgroup>
              )}
            </select>
          </div>

          <div className="field field-chapter">
            <label htmlFor="select-chapter" className="field-label">
              {isPt ? 'Capítulo' : 'Chapter'}
            </label>
            <div className="chapter-stepper">
              <button
                type="button"
                className="icon-btn"
                disabled={chapter <= 1}
                onClick={() => {
                  setChapter((c) => Math.max(1, c - 1));
                  setActiveVideoId(null);
                }}
                aria-label={isPt ? 'Capítulo anterior' : 'Previous chapter'}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>
              <select
                id="select-chapter"
                className="select-input"
                value={chapter}
                onChange={(e) => {
                  setChapter(Number(e.target.value));
                  setActiveVideoId(null);
                }}
              >
                {Array.from({ length: currentBook.chapters }, (_, i) => i + 1).map(
                  (c) => {
                    const hasVid = getChaptersWithVideosFromList(langVideos, bookId).includes(c);
                    return (
                      <option key={c} value={c}>
                        {c}
                        {hasVid && !onlyWithVideos ? ' ●' : ''}
                      </option>
                    );
                  },
                )}
              </select>
              <button
                type="button"
                className="icon-btn"
                disabled={chapter >= currentBook.chapters}
                onClick={() => {
                  setChapter((c) => Math.min(currentBook.chapters, c + 1));
                  setActiveVideoId(null);
                }}
                aria-label={isPt ? 'Próximo capítulo' : 'Next chapter'}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="field field-version">
            <label htmlFor="select-version" className="field-label">
              {isPt ? 'Tradução' : 'Translation'}
            </label>
            <select
              id="select-version"
              className="select-input"
              value={version}
              onChange={(e) => setVersion(e.target.value as BibleVersionCode)}
            >
              {availableVersions.map((v) => (
                <option key={v.code} value={v.code}>
                  {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="controls-subrow">
          <label className="toggle-label">
            <input
              type="checkbox"
              checked={onlyWithVideos}
              onChange={(e) => handleToggleOnlyVideos(e.target.checked)}
            />
            <span className="label-full">
              {isPt
                ? `Só livros com vídeo em Libras (${booksWithVideos.length} de 66)`
                : `Only books with ${langMeta.name} video (${booksWithVideos.length} of 66)`}
            </span>
            <span className="label-short">
              {isPt
                ? `Só c/ vídeo (${booksWithVideos.length})`
                : `With video (${booksWithVideos.length})`}
            </span>
          </label>

          {availableSources.length > 0 && (
            <div
              className="segmented"
              role="group"
              aria-label={
                isPt
                  ? 'Filtrar fonte do vídeo em Libras'
                  : `Filter ${langMeta.name} video source`
              }
            >
              <button
                type="button"
                aria-pressed={effectiveSource === 'all'}
                onClick={() => setSourceFilter('all')}
              >
                {isPt ? 'Todas' : 'All'} ({getVideosForChapterFromList(langVideos, bookId, chapter, 'all').length})
              </button>
              {isPt ? (
                <>
                  {availableSources.includes('dot') && (
                    <button
                      type="button"
                      aria-pressed={effectiveSource === 'dot'}
                      onClick={() => setSourceFilter('dot')}
                    >
                      <span className="label-full">Bíblia TPS / DOT</span>
                      <span className="label-short">TPS</span>{' '}
                      ({getVideosForChapterFromList(langVideos, bookId, chapter, 'dot').length})
                    </button>
                  )}
                  {availableSources.includes('sbb') && (
                    <button
                      type="button"
                      aria-pressed={effectiveSource === 'sbb'}
                      onClick={() => setSourceFilter('sbb')}
                    >
                      SBB ({getVideosForChapterFromList(langVideos, bookId, chapter, 'sbb').length})
                    </button>
                  )}
                  {availableSources.includes('multiplique') && (
                    <button
                      type="button"
                      aria-pressed={effectiveSource === 'multiplique'}
                      onClick={() => setSourceFilter('multiplique')}
                    >
                      Multiplique TV ({getVideosForChapterFromList(langVideos, bookId, chapter, 'multiplique').length})
                    </button>
                  )}
                  {availableSources.includes('comunicar') && (
                    <button
                      type="button"
                      aria-pressed={effectiveSource === 'comunicar'}
                      onClick={() => setSourceFilter('comunicar')}
                    >
                      <span className="label-full">Comunicar</span>
                      <span className="label-short">Com.</span>{' '}
                      ({getVideosForChapterFromList(langVideos, bookId, chapter, 'comunicar').length})
                    </button>
                  )}
                </>
              ) : (
                availableSources.map((src) => (
                  <button
                    key={src}
                    type="button"
                    aria-pressed={effectiveSource === src}
                    onClick={() => setSourceFilter(src)}
                  >
                    {sourceDisplayName(src)} (
                    {getVideosForChapterFromList(langVideos, bookId, chapter, src).length})
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </section>

      {/* Split Reading Workspace */}
      <div className="reader-grid">
        {/* Video Column */}
        <section
          className="video-column"
          aria-label={isPt ? 'Vídeo em Libras' : `${langMeta.name} video`}
        >
          <div className="panel">
            {activeVideo ? (
              <>
                <div className="video-frame-wrap">
                  <iframe
                    key={
                      activeJumpForVideo
                        ? `${activeVideo.videoId}-${activeJumpForVideo.v}-${activeJumpForVideo.nonce}`
                        : activeVideo.videoId
                    }
                    className="video-frame"
                    src={
                      activeJumpForVideo
                        ? youtubeEmbedUrl(activeVideo.videoId, {
                            startSeconds: activeJumpForVideo.start,
                            autoplay: true,
                          })
                        : youtubeEmbedUrl(activeVideo.videoId)
                    }
                    title={
                      activeVideo.title ||
                      (isPt
                        ? `${currentBookName} ${activeVideo.label} em Libras`
                        : `${currentBookName} ${activeVideo.label} in ${langMeta.name}`)
                    }
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
                {activeVideoTs && (
                  <div className="verse-ts-bar">
                    <span>
                      {activeJumpForVideo
                        ? `${sourceDisplayName(activeVideo!.source)} · v.${activeJumpForVideo.v} (${fmtTime(activeJumpForVideo.start)})`
                        : `Toque em um versículo para pular em ${sourceDisplayName(activeVideo!.source)}`}
                      {activeVideoTs.approximate ? ' (≈ estimado)' : ''}
                    </span>
                    <span className="verse-ts-actions">
                      {activeJumpForVideo && (
                        <button
                          type="button"
                          className="verse-ts-reset"
                          onClick={() => setSelectedVerseJump(null)}
                        >
                          Vídeo inteiro
                        </button>
                      )}
                      {activeJumpForVideo && (
                        <button
                          type="button"
                          className="verse-ts-report"
                          onClick={() => {
                            const suggested = fmtTime(
                              tsOverrides[`${activeVideo!.videoId}:${activeJumpForVideo.v}`] ??
                                activeJumpForVideo.start,
                            );
                            const answer = window.prompt(
                              `Tempo exato para ${currentBookName} ${chapter}:${activeJumpForVideo.v} (ex.: 1:25):`,
                              suggested,
                            );
                            if (!answer) return;
                            const sec = parseTimeToSeconds(answer);
                            if (sec === null) return;
                            saveTsOverride(activeVideo!.videoId, activeJumpForVideo.v, sec);
                            setTsOverrides(loadTsOverrides());
                            setSelectedVerseJump({
                              ...activeJumpForVideo,
                              start: sec,
                              nonce: Date.now(),
                            });
                          }}
                          title="Salvar localmente o segundo exato deste versículo"
                        >
                          Marcar tempo
                        </button>
                      )}
                      {activeJumpForVideo && (
                        <button
                          type="button"
                          className="verse-ts-report"
                          onClick={() => {
                            const url = new URL(window.location.href);
                            url.searchParams.set('v', version);
                            url.searchParams.set('b', currentBook.abbrev);
                            url.searchParams.set('c', String(chapter));
                            url.searchParams.set('vid', activeVideo!.videoId);
                            url.searchParams.set('vs', String(activeJumpForVideo.v));
                            void navigator.clipboard?.writeText(url.toString());
                            setCopiedLink(true);
                            window.setTimeout(() => setCopiedLink(false), 1800);
                          }}
                          title="Copiar link direto para este versículo"
                        >
                          {copiedLink ? 'Copiado!' : 'Copiar link'}
                        </button>
                      )}
                      {activeJumpForVideo && (
                        <a
                          className="verse-ts-report"
                          href={`mailto:scriptorium.reader@gmail.com?subject=${encodeURIComponent(
                            `Ajuste de timestamp — ${currentBookName} ${chapter}:${activeJumpForVideo.v}`,
                          )}&body=${encodeURIComponent(
                            `Passagem: ${currentBookName} ${chapter}:${activeJumpForVideo.v}\nFonte: ${sourceDisplayName(activeVideo!.source)}\nVideo ID: ${activeVideo!.videoId}\nTempo atual: ${fmtTime(activeJumpForVideo.start)}\nTempo correto sugerido: ${fmtTime(tsOverrides[`${activeVideo!.videoId}:${activeJumpForVideo.v}`] ?? activeJumpForVideo.start)}`,
                          )}`}
                          title="Enviar sugestão de tempo exato para este versículo"
                        >
                          Enviar ajuste
                        </a>
                      )}
                    </span>
                  </div>
                )}

                <div className="video-meta">
                  <div className="video-head">
                    <div style={{ minWidth: 0 }}>
                      <h2 className="video-title">
                        {currentBookName} {activeVideo.label}
                      </h2>
                      {activeVideo.title && (
                        <div style={{ fontSize: '0.8125rem', color: 'var(--sk-text-2)' }}>
                          {activeVideo.title}
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <span className={`source-badge ${activeVideo.source}`}>
                        {sourceDisplayName(activeVideo.source)}
                      </span>
                      {chapterVideos.length > 1 && (
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ minWidth: 30, height: 30, padding: 0 }}
                            disabled={activeVideoIndex <= 0}
                            onClick={() => {
                              if (activeVideoIndex > 0) {
                                setActiveVideoId(chapterVideos[activeVideoIndex - 1].videoId);
                              }
                            }}
                            aria-label={isPt ? 'Trecho anterior' : 'Previous passage'}
                            title={isPt ? 'Trecho anterior' : 'Previous passage'}
                          >
                            <ChevronLeft size={16} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ minWidth: 30, height: 30, padding: 0 }}
                            disabled={
                              activeVideoIndex < 0 ||
                              activeVideoIndex >= chapterVideos.length - 1
                            }
                            onClick={() => {
                              if (activeVideoIndex < chapterVideos.length - 1) {
                                setActiveVideoId(chapterVideos[activeVideoIndex + 1].videoId);
                              }
                            }}
                            aria-label={isPt ? 'Próximo trecho' : 'Next passage'}
                            title={isPt ? 'Próximo trecho' : 'Next passage'}
                          >
                            <ChevronRight size={16} aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {chapterVideos.length > 1 && (
                    <div
                      className="pericope-strip"
                      role="group"
                      aria-label={isPt ? 'Trechos deste capítulo' : 'Passages in this chapter'}
                    >
                      {chapterVideos.map((v) => {
                        const isSelected = v.videoId === activeVideo.videoId;
                        return (
                          <button
                            key={`${v.source}-${v.videoId}-${v.label}`}
                            type="button"
                            className={`pericope-chip ${v.source}`}
                            aria-pressed={isSelected}
                            onClick={() => setActiveVideoId(v.videoId)}
                            title={`${sourceDisplayName(v.source)} — ${v.title || v.label}`}
                          >
                            <span
                              className={
                                v.source === 'comunicar'
                                  ? 'comunicar-pip'
                                  : v.source === 'sbb'
                                    ? 'sbb-pip'
                                    : 'dot-pip'
                              }
                              aria-hidden="true"
                            />
                            {v.label}
                            {effectiveSource === 'all' && availableSources.length > 1 && (
                              <span style={{ opacity: 0.78, fontSize: '0.6875rem' }}>
                                {v.source === 'comunicar'
                                  ? 'Com.'
                                  : v.source === 'sbb'
                                    ? 'SBB'
                                    : v.source === 'multiplique'
                                      ? 'Mult.'
                                      : v.source === 'dot'
                                        ? 'TPS'
                                        : sourceDisplayName(v.source)}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="empty-video">
                <BookOpen size={28} aria-hidden="true" color="var(--sk-text-3)" />
                <h2>
                  {isPt
                    ? `Sem vídeo em Libras indexado para ${currentBookName} ${chapter}`
                    : `No ${langMeta.name} video indexed for ${currentBookName} ${chapter}`}
                </h2>
                <p>
                  {isPt
                    ? 'Ainda não há vídeo catalogado para este capítulo. Você pode ler o texto completo ao lado e tocar nas palavras sublinhadas para consultar os sinais individuais no glossário.'
                    : 'There is no cataloged video for this chapter yet. You can read the full text beside it and tap underlined words to look up individual signs in the glossary.'}
                </p>
              </div>
            )}
          </div>

          {chapterGlossary.length > 0 && (
            <div className="chapter-glossary-bar">
              <span>
                Glossário de sinais disponível para {currentBookName} {chapter}
              </span>
              <div className="btn-group">
                {chapterGlossary.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className="btn btn-gold"
                    onClick={() => setGlossaryModal(g)}
                  >
                    <PlayCircle size={14} aria-hidden="true" />
                    {chapterGlossary.length > 1 ? g.title : 'Ver sinais'}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Scripture Column */}
        <section
          className="panel scripture-panel"
          aria-label={isPt ? 'Texto bíblico' : 'Bible text'}
        >
          <div className="scripture-head">
            <div>
              <div className="scripture-eyebrow">
                {currentBook.testament === 'AT'
                  ? isPt
                    ? 'Antigo Testamento'
                    : 'Old Testament'
                  : isPt
                    ? 'Novo Testamento'
                    : 'New Testament'}{' '}
                · {versionLabel}
              </div>
              <h2 className="scripture-title">
                {currentBookName} {chapter}
              </h2>
            </div>

            <div className="scripture-actions">
              {chapterMatchCount > 0 && (
                <button
                  type="button"
                  className="sign-toggle-btn"
                  aria-pressed={highlightSigns}
                  onClick={() => setHighlightSigns((prev) => !prev)}
                  title={
                    isPt
                      ? 'Destacar palavras que possuem vídeo de sinal em Libras'
                      : `Highlight words that have a ${langMeta.name} sign video`
                  }
                >
                  <Hand size={13} aria-hidden="true" />
                  {isPt ? 'Sinais' : 'Signs'} ({chapterMatchCount})
                </button>
              )}

              {chapterMatchCount > 0 && highlightSigns && (
                <button
                  type="button"
                  className="sign-toggle-btn"
                  aria-pressed={signStudyFilter !== 'all'}
                  onClick={() =>
                    setSignStudyFilter((prev) =>
                      prev === 'all' ? 'hide_known' : prev === 'hide_known' ? 'learning' : 'all',
                    )
                  }
                  title={
                    isPt
                      ? 'Alternar filtro: todos os sinais / ocultar Sei / só Aprendendo'
                      : 'Toggle filter: all signs / hide Known / Learning only'
                  }
                >
                  {isPt
                    ? signStudyFilter === 'all'
                      ? 'Foco: todos'
                      : signStudyFilter === 'hide_known'
                        ? 'Foco: sem Sei'
                        : 'Foco: Aprendendo'
                    : signStudyFilter === 'all'
                      ? 'Focus: all'
                      : signStudyFilter === 'hide_known'
                        ? 'Focus: hide Known'
                        : 'Focus: Learning'}
                </button>
              )}

              {activeVideo && (
                <div
                  className="segmented"
                  role="group"
                  aria-label={isPt ? 'Escopo dos versículos' : 'Verse scope'}
                >
                  <button
                    type="button"
                    aria-pressed={!onlyVideoVerses}
                    onClick={() => setOnlyVideoVerses(false)}
                  >
                    {isPt ? 'Capítulo inteiro' : 'Full chapter'}
                  </button>
                  <button
                    type="button"
                    aria-pressed={onlyVideoVerses}
                    onClick={() => setOnlyVideoVerses(true)}
                  >
                    {isPt ? 'Só do vídeo' : 'Video only'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {loadingText ? (
            <p style={{ color: 'var(--sk-text-2)', fontSize: '0.9rem' }}>
              {isPt ? 'Carregando capítulo…' : 'Loading chapter…'}
            </p>
          ) : textError ? (
            <p style={{ color: 'var(--sk-warn-text)', fontSize: '0.9rem' }}>
              {textError}
            </p>
          ) : (
            <div className="verses-list">
              {displayedVerses.map((verse) => {
                const inActiveRange =
                  activeVideo !== null &&
                  verse.v >= activeVideo.verseStart &&
                  verse.v <= activeVideo.verseEnd;
                const matchingVideo =
                  !onlyVideoVerses && chapterVideos.length > 1
                    ? findVideoForVerse(
                        chapterVideos,
                        verse.v,
                        activeVideo?.source,
                      )
                    : undefined;
                const isInteractive =
                  Boolean(matchingVideo) && matchingVideo?.videoId !== activeVideo?.videoId;

                const segments = highlightSigns
                  ? isPt
                    ? segmentVerseText(verse.t, currentBookName)
                    : langGlossaryIndex
                      ? segmentVerseText(verse.t, currentBookName, langGlossaryIndex, bibleLang)
                      : null
                  : null;
                const isInActive =
                  activeVideo !== null &&
                  verse.v >= activeVideo.verseStart &&
                  verse.v <= activeVideo.verseEnd;
                const videoForTs = isInActive ? activeVideo : matchingVideo;
                const rawTsEntry =
                  isPt && videoForTs
                    ? VERSE_TIMESTAMPS[videoForTs.videoId]?.verses.find(
                        (r) => r.v === verse.v,
                      ) ?? null
                    : null;
                const overrideSec =
                  isPt && videoForTs
                    ? tsOverrides[`${videoForTs.videoId}:${verse.v}`]
                    : undefined;
                const tsEntry = rawTsEntry
                  ? overrideSec !== undefined
                    ? { ...rawTsEntry, start: overrideSec }
                    : rawTsEntry
                  : null;
                const tsApprox =
                  overrideSec !== undefined
                    ? false
                    : isPt && videoForTs
                      ? Boolean(VERSE_TIMESTAMPS[videoForTs.videoId]?.approximate)
                      : false;
                const isJumpSelected =
                  videoForTs &&
                  selectedVerseJump &&
                  selectedVerseJump.videoId === videoForTs.videoId &&
                  selectedVerseJump.v === verse.v;

                const triggerVerseJump = () => {
                  if (!videoForTs || !tsEntry) return;
                  if (videoForTs.videoId !== activeVideo?.videoId) {
                    setActiveVideoId(videoForTs.videoId);
                  }
                  setSelectedVerseJump({
                    videoId: videoForTs.videoId,
                    v: verse.v,
                    start: tsEntry.start,
                    end: tsEntry.end,
                    nonce: Date.now(),
                  });
                };

                return (
                  <p
                    key={verse.v}
                    className={`verse-item${inActiveRange ? ' active' : ''}${isJumpSelected ? ' ts-active' : ''}${isInteractive ? ' interactive' : ''}`}
                    onClick={
                      isInteractive && matchingVideo
                        ? () => {
                            if (videoForTs && tsEntry) {
                              triggerVerseJump();
                            } else {
                              setActiveVideoId(matchingVideo.videoId);
                            }
                          }
                        : undefined
                    }
                    title={
                      tsEntry && videoForTs
                        ? `Reproduzir v.${verse.v} em ${sourceDisplayName(videoForTs.source)} (${fmtTime(tsEntry.start)}${tsApprox ? ', estimado' : ''})`
                        : isInteractive && matchingVideo
                          ? isPt
                            ? `Ir para o vídeo ${matchingVideo.label} (${sourceDisplayName(matchingVideo.source)})`
                            : `Go to video ${matchingVideo.label} (${sourceDisplayName(matchingVideo.source)})`
                          : undefined
                    }
                  >
                    <span className="verse-num">{verse.v}</span>
                    {tsEntry && videoForTs && (
                      <button
                        type="button"
                        className={`verse-jump-pill${isJumpSelected ? ' is-active' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerVerseJump();
                        }}
                        title={`Ir para ${fmtTime(tsEntry.start)} em ${sourceDisplayName(videoForTs.source)}${tsApprox ? ' (≈ estimado)' : ''}`}
                      >
                        {tsApprox ? '≈' : '▶'} {fmtTime(tsEntry.start)}
                      </button>
                    )}
                    {segments
                      ? segments.map((seg, idx) =>
                          seg.entries && seg.entries.length > 0 ? (() => {
                            const status = getBestStatusForIds(
                              seg.entries!.map((e) => e.id),
                              signStatusMap,
                            );
                            const hideUnderline =
                              (signStudyFilter === 'hide_known' && status === 'known') ||
                              (signStudyFilter === 'learning' && status !== 'learning');
                            if (hideUnderline) {
                              return <span key={`${verse.v}-${idx}`}>{seg.text}</span>;
                            }
                            const statusCls =
                              status === 'known'
                                ? ' sign-known'
                                : status === 'learning'
                                  ? ' sign-learning'
                                  : '';
                            return (
                              <button
                                key={`${verse.v}-${idx}-${seg.text}`}
                                type="button"
                                className={`glossary-word${statusCls}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setWordSignModal({
                                    word: seg.text,
                                    entries: seg.entries!,
                                  });
                                }}
                                title={
                                  isPt
                                    ? seg.entries!.length > 1
                                      ? `Ver sinal de "${seg.text}" (${seg.entries!.length} variantes)`
                                      : `Ver sinal em Libras de "${seg.text}"`
                                    : seg.entries!.length > 1
                                      ? `View sign for "${seg.text}" (${seg.entries!.length} variants)`
                                      : `View ${langMeta.name} sign for "${seg.text}"`
                                }
                              >
                                {seg.text}
                              </button>
                            );
                          })() : (
                            <span key={`${verse.v}-${idx}`}>
                              {seg.text
                                .split(/(\b\p{Lu}\p{Ll}{2,}\b)/gu)
                                .map((part, pIdx) => {
                                  const isCapProper =
                                    idx > 0 &&
                                    /^\p{Lu}\p{Ll}{2,}$/u.test(part) &&
                                    !/[.!?:;]\s*$/.test(
                                      seg.text.slice(0, seg.text.indexOf(part)),
                                    );
                                  if (!isCapProper) {
                                    return <span key={pIdx}>{part}</span>;
                                  }
                                  return (
                                    <button
                                      key={pIdx}
                                      type="button"
                                      className="datilologia-word"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setDatilologiaWord(part);
                                      }}
                                      title={
                                        isPt
                                          ? `Ver soletração (datilologia) de "${part}"`
                                          : `View fingerspelling for "${part}"`
                                      }
                                    >
                                      {part}
                                    </button>
                                  );
                                })}
                            </span>
                          ),
                        )
                      : verse.t}
                  </p>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <WordSignDialog
        open={wordSignModal !== null}
        clickedWord={wordSignModal?.word ?? ''}
        entries={wordSignModal?.entries ?? []}
        signLang={signLang}
        onClose={() => setWordSignModal(null)}
      />

      <DatilologiaDialog
        open={datilologiaWord !== null}
        word={datilologiaWord ?? ''}
        signLang={signLang}
        onClose={() => setDatilologiaWord(null)}
      />

      <VideoDialog
        open={glossaryModal !== null}
        title={glossaryModal?.title ?? (isPt ? 'Glossário em Libras' : `${langMeta.name} Glossary`)}
        subtitle={
          glossaryModal
            ? `${glossaryModal.bookName} ${glossaryModal.chapter} · Bíblia TPS / DOT Brasil`
            : undefined
        }
        videoId={glossaryModal?.videoId ?? null}
        onClose={() => setGlossaryModal(null)}
      />
    </div>
  );
}
