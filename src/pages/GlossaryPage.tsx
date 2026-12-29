import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, PlayCircle } from 'lucide-react';
import { getStatusMap, type SignStatus } from '../lib/savedSigns';
import {
  FELIPE_SOUZA_TERMS,
  GLOSSARY,
  GLOSSARY_TERMS,
  HELLEN_BIBLIA_TERMS,
  SIGNBANK_UFSC_TERMS,
  SIGN_CLIPS,
  TPS_GLOSSARY_TERMS,
  UFV_CAPES_TERMS,
  filterGlossary,
  filterGlossaryTerms,
  formatTimestamp,
  glossarySourceDisplayName,
  loadGlossaryTermsForLang,
  youtubeThumbUrl,
  type GlossaryEntry,
  type GlossaryTermEntry,
  type GlossaryTermSource,
} from '../lib/catalog';
import { SIGN_LANG_META, type SignLang } from '../lib/signLanguage';
import { VideoDialog } from '../components/VideoDialog';
import { WordSignDialog } from '../components/WordSignDialog';

type GlossaryView = 'words' | 'chapters';
type TermSourceFilter =
  | 'all'
  | 'glossario-tps'
  | 'hellen'
  | 'felipe'
  | 'clip'
  | 'signbank-ufsc'
  | 'ufv-capes'
  | GlossaryTermSource;

interface GlossaryPageProps {
  signLang?: SignLang;
}

export function GlossaryPage({ signLang = 'libras' }: GlossaryPageProps) {
  const isPt = signLang === 'libras';
  const langMeta = SIGN_LANG_META[signLang];

  const [view, setView] = useState<GlossaryView>('words');
  const [sourceFilter, setSourceFilter] = useState<TermSourceFilter>('all');
  const [query, setQuery] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [selectedChapterVideo, setSelectedChapterVideo] = useState<GlossaryEntry | null>(
    null,
  );
  const [selectedWordModal, setSelectedWordModal] = useState<{
    word: string;
    entries: GlossaryTermEntry[];
  } | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | SignStatus>('all');
  const [statusTick, setStatusTick] = useState(0);
  const [intlTerms, setIntlTerms] = useState<GlossaryTermEntry[]>([]);
  const [intlLoading, setIntlLoading] = useState(false);

  useEffect(() => {
    const sync = () => setStatusTick((t) => t + 1);
    window.addEventListener('scriptorium-libras-signs-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('scriptorium-libras-signs-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    setView('words');
    setSourceFilter('all');
    setQuery('');
    setSelectedBookId(null);
    setSelectedLetter(null);
    setSelectedChapterVideo(null);
    setSelectedWordModal(null);
    setStatusFilter('all');
    setStatusTick((t) => t + 1);

    if (isPt) {
      setIntlTerms([]);
      setIntlLoading(false);
      return;
    }

    let cancelled = false;
    setIntlLoading(true);
    void loadGlossaryTermsForLang(signLang)
      .then((terms) => {
        if (!cancelled) setIntlTerms(terms);
      })
      .finally(() => {
        if (!cancelled) setIntlLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [signLang, isPt]);

  const statusMap = useMemo(() => {
    void statusTick;
    return getStatusMap();
  }, [statusTick]);

  const learningCount = useMemo(
    () => Array.from(statusMap.values()).filter((v) => v === 'learning').length,
    [statusMap],
  );
  const knownCount = useMemo(
    () => Array.from(statusMap.values()).filter((v) => v === 'known').length,
    [statusMap],
  );

  const books = useMemo(() => {
    const map = new Map<number, string>();
    for (const g of GLOSSARY) {
      map.set(g.bookId, g.bookName);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, []);

  const allTerms = useMemo(
    () => (isPt ? GLOSSARY_TERMS : intlTerms),
    [isPt, intlTerms],
  );

  const intlSources = useMemo(() => {
    if (isPt) return [] as Array<[GlossaryTermSource, number]>;
    const counts = new Map<GlossaryTermSource, number>();
    for (const t of intlTerms) {
      counts.set(t.source, (counts.get(t.source) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [isPt, intlTerms]);

  const sourceTerms = useMemo(() => {
    if (isPt) {
      if (sourceFilter === 'glossario-tps') return TPS_GLOSSARY_TERMS;
      if (sourceFilter === 'hellen') return HELLEN_BIBLIA_TERMS;
      if (sourceFilter === 'felipe') return FELIPE_SOUZA_TERMS;
      if (sourceFilter === 'clip') return SIGN_CLIPS;
      if (sourceFilter === 'signbank-ufsc') return SIGNBANK_UFSC_TERMS;
      if (sourceFilter === 'ufv-capes') return UFV_CAPES_TERMS;
      return GLOSSARY_TERMS;
    }
    if (sourceFilter === 'all') return intlTerms;
    return intlTerms.filter((t) => t.source === sourceFilter);
  }, [isPt, sourceFilter, intlTerms]);

  const letters = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of sourceTerms) {
      counts.set(t.letter, (counts.get(t.letter) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [sourceTerms]);

  const filteredWords = useMemo(() => {
    const base = filterGlossaryTerms(sourceTerms, query, selectedLetter);
    if (statusFilter === 'all') return base;
    return base.filter((t) => statusMap.get(t.id) === statusFilter);
  }, [sourceTerms, query, selectedLetter, statusFilter, statusMap]);

  const filteredChapters = useMemo(
    () => filterGlossary(GLOSSARY, query, selectedBookId),
    [query, selectedBookId],
  );

  const handleOpenWord = (entry: GlossaryTermEntry) => {
    const related = allTerms.filter(
      (item) =>
        item.id === entry.id ||
        item.matchForms.some((mf) => entry.matchForms.includes(mf)),
    );
    const ordered = [entry, ...related.filter((item) => item.id !== entry.id)];
    setSelectedWordModal({ word: entry.term, entries: ordered });
  };

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">
          {isPt
            ? 'Bíblia TPS / Kophós · UFSC Signbank · CEAD/UFV CAPES'
            : `${langMeta.name} · ${langMeta.region}`}
        </div>
        <h1 className="page-title">
          {isPt ? 'Glossário de Sinais' : `${langMeta.name} Sign Glossary`}
        </h1>
        <p className="page-lead">
          {isPt ? (
            <>
              Consulte {GLOSSARY_TERMS.length} sinais individuais em Libras (A–Z) —{' '}
              {TPS_GLOSSARY_TERMS.length} termos bíblicos (TPS),{' '}
              {SIGNBANK_UFSC_TERMS.length} sinais do Signbank UFSC (CC BY-NC-SA 4.0) e{' '}
              {UFV_CAPES_TERMS.length} sinais do Dicionário CEAD/UFV CAPES (CC BY-NC-SA) —
              ou navegue pelos {GLOSSARY.length} vídeos completos de glossário por capítulo.
            </>
          ) : (
            <>
              Browse {allTerms.length} individual {langMeta.name} signs (A–Z) with search,
              letter filter, and progress tracking.
            </>
          )}
        </p>
      </div>

      <div className="glossary-toolbar">
        {isPt && (
          <div className="segmented" role="group" aria-label="Modo de visualização do glossário">
            <button
              type="button"
              aria-pressed={view === 'words'}
              onClick={() => setView('words')}
            >
              Por palavra ({GLOSSARY_TERMS.length})
            </button>
            <button
              type="button"
              aria-pressed={view === 'chapters'}
              onClick={() => setView('chapters')}
            >
              Por capítulo ({GLOSSARY.length})
            </button>
          </div>
        )}

        <div className="glossary-search">
          <label htmlFor="glossary-q" className="sr-only">
            {isPt ? 'Buscar no glossário' : 'Search glossary'}
          </label>
          <input
            id="glossary-q"
            type="search"
            className="search-input"
            placeholder={
              !isPt
                ? `Search ${langMeta.name} sign (e.g. Grace, Spirit, Faith, Prayer)…`
                : view === 'words'
                  ? 'Buscar sinal (ex.: Graça, Espírito, Abraão, Jerusalém)…'
                  : 'Buscar por livro, capítulo ou termo (ex.: Neemias 9, Aliança)…'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {!isPt || view === 'words' ? (
        !isPt && intlLoading ? (
          <div className="panel empty-video">
            <h2>{`Loading ${langMeta.name} glossary…`}</h2>
            <p>Please wait while the sign catalog loads.</p>
          </div>
        ) : !isPt && intlTerms.length === 0 ? (
          <div className="panel empty-video">
            <h2>{`No individual ${langMeta.name} signs yet`}</h2>
            <p>
              Individual A–Z glossary entries for {langMeta.name} are still being added.
              Visit Alphabet &amp; Signs for verified video collections.
            </p>
          </div>
        ) : (
        <>
          <div
            className="chips-row"
            style={{ marginBottom: 10 }}
            role="group"
            aria-label={isPt ? 'Filtrar por fonte' : 'Filter by source'}
          >
            {isPt ? (
              <>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={sourceFilter === 'all'}
                  onClick={() => setSourceFilter('all')}
                >
                  Todas as fontes ({GLOSSARY_TERMS.length})
                </button>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={sourceFilter === 'glossario-tps'}
                  onClick={() => setSourceFilter('glossario-tps')}
                >
                  Bíblia TPS ({TPS_GLOSSARY_TERMS.length})
                </button>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={sourceFilter === 'hellen'}
                  onClick={() => setSourceFilter('hellen')}
                >
                  Hellen Bíblia ({HELLEN_BIBLIA_TERMS.length})
                </button>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={sourceFilter === 'felipe'}
                  onClick={() => setSourceFilter('felipe')}
                >
                  Felipe Souza ({FELIPE_SOUZA_TERMS.length})
                </button>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={sourceFilter === 'clip'}
                  onClick={() => setSourceFilter('clip')}
                >
                  Clipes YouTube ({SIGN_CLIPS.length})
                </button>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={sourceFilter === 'signbank-ufsc'}
                  onClick={() => setSourceFilter('signbank-ufsc')}
                >
                  SignBank UFSC ({SIGNBANK_UFSC_TERMS.length})
                </button>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={sourceFilter === 'ufv-capes'}
                  onClick={() => setSourceFilter('ufv-capes')}
                >
                  UFV / CAPES ({UFV_CAPES_TERMS.length})
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={sourceFilter === 'all'}
                  onClick={() => setSourceFilter('all')}
                >
                  All sources ({intlTerms.length})
                </button>
                {intlSources.map(([src, count]) => (
                  <button
                    key={src}
                    type="button"
                    className="chip-btn"
                    aria-pressed={sourceFilter === src}
                    onClick={() => setSourceFilter(src)}
                  >
                    {glossarySourceDisplayName(src)} ({count})
                  </button>
                ))}
              </>
            )}
          </div>
          <div
            className="chips-row"
            role="group"
            aria-label={isPt ? 'Filtrar por progresso' : 'Filter by progress'}
          >
            <button
              type="button"
              className="chip-btn"
              aria-pressed={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
            >
              {isPt ? 'Todos' : 'All'}
            </button>
            <button
              type="button"
              className="chip-btn status-chip-learning"
              aria-pressed={statusFilter === 'learning'}
              onClick={() => setStatusFilter('learning')}
            >
              <BookOpen size={13} aria-hidden="true" />
              {isPt ? `Aprendendo (${learningCount})` : `Learning (${learningCount})`}
            </button>
            <button
              type="button"
              className="chip-btn status-chip-known"
              aria-pressed={statusFilter === 'known'}
              onClick={() => setStatusFilter('known')}
            >
              <CheckCircle2 size={13} aria-hidden="true" />
              {isPt ? `Sei (${knownCount})` : `Known (${knownCount})`}
            </button>
          </div>
          <div
            className="alpha-filter-bar"
            role="group"
            aria-label={isPt ? 'Filtrar por letra' : 'Filter by letter'}
          >
            <button
              type="button"
              className="chip-btn"
              aria-pressed={selectedLetter === null}
              onClick={() => setSelectedLetter(null)}
            >
              {isPt ? `Todas (${sourceTerms.length})` : `All (${sourceTerms.length})`}
            </button>
            {letters.map(([letter, count]) => (
              <button
                key={letter}
                type="button"
                className="chip-btn alpha-chip"
                aria-pressed={selectedLetter === letter}
                onClick={() => setSelectedLetter(letter)}
                title={
                  isPt
                    ? `${count} sinais com a letra ${letter}`
                    : `${count} signs starting with ${letter}`
                }
              >
                {letter}
              </button>
            ))}
          </div>

          <div className="glossary-count-note">
            {isPt ? (
              <>
                Mostrando <strong>{filteredWords.length}</strong> de {sourceTerms.length}{' '}
                sinais
                {selectedLetter ? ` · letra ${selectedLetter}` : ''}
              </>
            ) : (
              <>
                Showing <strong>{filteredWords.length}</strong> of {sourceTerms.length}{' '}
                signs
                {selectedLetter ? ` · letter ${selectedLetter}` : ''}
              </>
            )}
          </div>

          {filteredWords.length === 0 ? (
            <div className="panel empty-video">
              <h2>{isPt ? 'Nenhum sinal encontrado' : 'No signs found'}</h2>
              <p>
                {isPt
                  ? 'Tente outro termo de busca ou selecione outra letra.'
                  : 'Try another search term or select another letter.'}
              </p>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setQuery('');
                  setSelectedLetter(null);
                  setStatusFilter('all');
                }}
              >
                {isPt ? 'Limpar filtros' : 'Clear filters'}
              </button>
            </div>
          ) : (
            <div className="word-glossary-grid">
              {filteredWords.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="word-glossary-card"
                  onClick={() => handleOpenWord(item)}
                >
                  <div className="word-glossary-card-head">
                    <span className="word-glossary-term">{item.term}</span>
                    <PlayCircle size={15} className="word-play-icon" aria-hidden="true" />
                  </div>
                  {(item.context || item.startSeconds !== undefined || !isPt) && (
                    <div className="word-glossary-meta">
                      {!isPt ? (
                        <span>{glossarySourceDisplayName(item.source)}</span>
                      ) : (
                        item.context && <span>{item.context}</span>
                      )}
                      {item.startSeconds !== undefined && (
                        <span className="clip-time-badge">
                          <Clock size={11} aria-hidden="true" />
                          {formatTimestamp(item.startSeconds)}
                          {item.endSeconds !== undefined
                            ? `–${formatTimestamp(item.endSeconds)}`
                            : ''}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </>
        )
      ) : (
        <>
          <div className="chips-row" style={{ marginBottom: 16 }} role="group" aria-label="Filtrar por livro">
            <button
              type="button"
              className="chip-btn"
              aria-pressed={selectedBookId === null}
              onClick={() => setSelectedBookId(null)}
            >
              Todos ({GLOSSARY.length})
            </button>
            {books.map(([id, name]) => {
              const count = GLOSSARY.filter((g) => g.bookId === id).length;
              return (
                <button
                  key={id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={selectedBookId === id}
                  onClick={() => setSelectedBookId(id)}
                >
                  {name} ({count})
                </button>
              );
            })}
          </div>

          {filteredChapters.length === 0 ? (
            <div className="panel empty-video">
              <h2>Nenhum vídeo encontrado</h2>
              <p>Tente outro termo de busca ou limpe o filtro de livro.</p>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setQuery('');
                  setSelectedBookId(null);
                }}
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="glossary-grid">
              {filteredChapters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="glossary-card"
                  onClick={() => setSelectedChapterVideo(item)}
                >
                  <img
                    src={youtubeThumbUrl(item.videoId)}
                    alt=""
                    className="glossary-thumb"
                    loading="lazy"
                  />
                  <div className="glossary-card-body">
                    <span className="glossary-card-title">{item.title}</span>
                    <span className="glossary-card-meta">
                      {item.bookName}
                      {item.chapter > 0 ? ` · Capítulo ${item.chapter}` : ''}
                    </span>
                    {item.terms && item.terms.length > 0 && (
                      <span className="glossary-card-terms">
                        {item.terms.slice(0, 8).join(', ')}
                        {item.terms.length > 8 ? ` (+${item.terms.length - 8})` : ''}
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      <WordSignDialog
        open={selectedWordModal !== null}
        clickedWord={selectedWordModal?.word ?? ''}
        entries={selectedWordModal?.entries ?? []}
        signLang={signLang}
        onClose={() => setSelectedWordModal(null)}
      />

      <VideoDialog
        open={selectedChapterVideo !== null}
        title={selectedChapterVideo?.title ?? 'Glossário em Libras'}
        subtitle={
          selectedChapterVideo
            ? `${selectedChapterVideo.bookName}${selectedChapterVideo.chapter > 0 ? ` · Cap. ${selectedChapterVideo.chapter}` : ''} · Bíblia TPS / DOT Brasil`
            : undefined
        }
        videoId={selectedChapterVideo?.videoId ?? null}
        onClose={() => setSelectedChapterVideo(null)}
      />
    </div>
  );
}
