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
  youtubeThumbUrl,
  type GlossaryEntry,
  type GlossaryTermEntry,
} from '../lib/catalog';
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
  | 'ufv-capes';

export function GlossaryPage() {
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

  useEffect(() => {
    const sync = () => setStatusTick((t) => t + 1);
    window.addEventListener('scriptorium-libras-signs-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('scriptorium-libras-signs-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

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

  const sourceTerms = useMemo(() => {
    if (sourceFilter === 'glossario-tps') return TPS_GLOSSARY_TERMS;
    if (sourceFilter === 'hellen') return HELLEN_BIBLIA_TERMS;
    if (sourceFilter === 'felipe') return FELIPE_SOUZA_TERMS;
    if (sourceFilter === 'clip') return SIGN_CLIPS;
    if (sourceFilter === 'signbank-ufsc') return SIGNBANK_UFSC_TERMS;
    if (sourceFilter === 'ufv-capes') return UFV_CAPES_TERMS;
    return GLOSSARY_TERMS;
  }, [sourceFilter]);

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
    const related = GLOSSARY_TERMS.filter(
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
        <div className="scripture-eyebrow">Bíblia TPS / Kophós · UFSC Signbank · CEAD/UFV CAPES</div>
        <h1 className="page-title">Glossário de Sinais</h1>
        <p className="page-lead">
          Consulte {GLOSSARY_TERMS.length} sinais individuais em Libras (A–Z) —{' '}
          {TPS_GLOSSARY_TERMS.length} termos bíblicos (TPS),{' '}
          {SIGNBANK_UFSC_TERMS.length} sinais do Signbank UFSC (CC BY-NC-SA 4.0) e{' '}
          {UFV_CAPES_TERMS.length} sinais do Dicionário CEAD/UFV CAPES (CC BY-NC-SA) —
          ou navegue pelos {GLOSSARY.length} vídeos completos de glossário por capítulo.
        </p>
      </div>

      <div className="glossary-toolbar">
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

        <div className="glossary-search">
          <label htmlFor="glossary-q" className="sr-only">
            Buscar no glossário
          </label>
          <input
            id="glossary-q"
            type="search"
            className="search-input"
            placeholder={
              view === 'words'
                ? 'Buscar sinal (ex.: Graça, Espírito, Abraão, Jerusalém)…'
                : 'Buscar por livro, capítulo ou termo (ex.: Neemias 9, Aliança)…'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {view === 'words' ? (
        <>
          <div className="chips-row" style={{ marginBottom: 10 }} role="group" aria-label="Filtrar por fonte">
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
          </div>
          <div className="chips-row" role="group" aria-label="Filtrar por progresso">
            <button
              type="button"
              className="chip-btn"
              aria-pressed={statusFilter === 'all'}
              onClick={() => setStatusFilter('all')}
            >
              Todos
            </button>
            <button
              type="button"
              className="chip-btn status-chip-learning"
              aria-pressed={statusFilter === 'learning'}
              onClick={() => setStatusFilter('learning')}
            >
              <BookOpen size={13} aria-hidden="true" />
              Aprendendo ({learningCount})
            </button>
            <button
              type="button"
              className="chip-btn status-chip-known"
              aria-pressed={statusFilter === 'known'}
              onClick={() => setStatusFilter('known')}
            >
              <CheckCircle2 size={13} aria-hidden="true" />
              Sei ({knownCount})
            </button>
          </div>
          <div className="alpha-filter-bar" role="group" aria-label="Filtrar por letra">
            <button
              type="button"
              className="chip-btn"
              aria-pressed={selectedLetter === null}
              onClick={() => setSelectedLetter(null)}
            >
              Todas ({sourceTerms.length})
            </button>
            {letters.map(([letter, count]) => (
              <button
                key={letter}
                type="button"
                className="chip-btn alpha-chip"
                aria-pressed={selectedLetter === letter}
                onClick={() => setSelectedLetter(letter)}
                title={`${count} sinais com a letra ${letter}`}
              >
                {letter}
              </button>
            ))}
          </div>

          <div className="glossary-count-note">
            Mostrando <strong>{filteredWords.length}</strong> de {sourceTerms.length}{' '}
            sinais
            {selectedLetter ? ` · letra ${selectedLetter}` : ''}
          </div>

          {filteredWords.length === 0 ? (
            <div className="panel empty-video">
              <h2>Nenhum sinal encontrado</h2>
              <p>Tente outro termo de busca ou selecione outra letra.</p>
              <button
                type="button"
                className="btn"
                onClick={() => {
                  setQuery('');
                  setSelectedLetter(null);
                }}
              >
                Limpar filtros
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
                  {(item.context || item.startSeconds !== undefined) && (
                    <div className="word-glossary-meta">
                      {item.context && <span>{item.context}</span>}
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
