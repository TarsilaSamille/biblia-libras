import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Play,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  GLOSSARY_TERMS,
  normalizeSearchText,
  youtubeEmbedUrl,
  type GlossaryTermEntry,
} from '../lib/catalog';
import {
  getKnownSigns,
  getLearningSigns,
  setSignStatus,
  type SavedSignEntry,
} from '../lib/savedSigns';
import {
  fetchConceptPictogram,
  getCachedConceptPictogram,
  type ConceptPictogram,
} from '../lib/conceptImage';

type QuizDeck = 'basic' | 'learning' | 'all_saved';

interface QuizQuestion {
  target: SavedSignEntry;
  /** Se existir um .mp4 direto (UFSC/UFV) para a mesma palavra, usa ele para evitar spoiler do YouTube */
  mp4Url: string | null;
  options: string[];
}

function toSavedSign(entry: GlossaryTermEntry): SavedSignEntry {
  return {
    id: entry.id,
    term: entry.term,
    videoId: entry.videoId,
    videoUrl: entry.videoUrl,
    source: entry.source,
    context: entry.context,
    startSeconds: entry.startSeconds,
    endSeconds: entry.endSeconds,
    savedAt: 0,
  };
}

function pickRandom<T>(arr: T[], count: number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

const BASIC_FALLBACK_WORDS = [
  'Amor', 'Paz', 'Casa', 'Água', 'Pão', 'Dia', 'Noite', 'Hoje', 'Amanhã',
  'Ontem', 'Verde', 'Azul', 'Branco', 'Preto', 'Amar', 'Falar', 'Comer',
  'Beber', 'Aprender', 'Ajudar', 'Amigo', 'Família', 'Feliz', 'Triste',
  'Trabalho', 'Escola', 'Igreja', 'Coração', 'Olho', 'Mão', 'Tempo',
  'Vida', 'Luz', 'Livro', 'Caminho', 'Porta', 'Chave', 'Sol', 'Chuva',
];

export function PracticePage() {
  const [learning, setLearning] = useState<SavedSignEntry[]>(() => getLearningSigns());
  const [known, setKnown] = useState<SavedSignEntry[]>(() => getKnownSigns());
  const [deck, setDeck] = useState<QuizDeck>('basic');
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [flashcardRevealed, setFlashcardRevealed] = useState(false);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [showHintImg, setShowHintImg] = useState(true);
  const [pictogram, setPictogram] = useState<ConceptPictogram | null>(null);
  const [promoted, setPromoted] = useState(false);

  useEffect(() => {
    const sync = () => {
      setLearning(getLearningSigns());
      setKnown(getKnownSigns());
    };
    window.addEventListener('scriptorium-libras-signs-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('scriptorium-libras-signs-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  // Índice de vídeos diretos (.mp4 sem overlay de título do YouTube) por palavra normalizada
  const mp4ByTerm = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of GLOSSARY_TERMS) {
      if (!e.videoUrl) continue;
      const n = normalizeSearchText(e.term);
      if (!map.has(n)) map.set(n, e.videoUrl);
    }
    return map;
  }, []);

  const basicPool = useMemo(() => {
    const wanted = new Set(BASIC_FALLBACK_WORDS.map(normalizeSearchText));
    const seen = new Set<string>();
    const preferred: SavedSignEntry[] = [];
    const extra: SavedSignEntry[] = [];
    for (const e of GLOSSARY_TERMS) {
      if (!e.videoUrl) continue; // apenas .mp4 sem spoiler do YouTube
      if (e.term.includes(' / ') || e.term.includes('-') || e.term.length > 18) continue;
      const n = normalizeSearchText(e.term);
      if (seen.has(n)) continue;
      seen.add(n);
      if (wanted.has(n)) preferred.push(toSavedSign(e));
      else if (!e.term.includes(' ') && extra.length < 120) extra.push(toSavedSign(e));
    }
    return [...preferred, ...extra];
  }, []);

  const distractorPool = useMemo(() => {
    const seen = new Set<string>();
    const terms: string[] = [];
    for (const e of GLOSSARY_TERMS) {
      if (!e.videoUrl) continue;
      if (e.term.includes(' / ') || e.term.includes('-') || e.term.length > 20) continue;
      const n = normalizeSearchText(e.term);
      if (!seen.has(n)) {
        seen.add(n);
        terms.push(e.term);
      }
      if (terms.length >= 260) break;
    }
    return terms;
  }, []);

  const activePool = useMemo(() => {
    if (deck === 'learning') return learning;
    if (deck === 'all_saved') return [...learning, ...known];
    return basicPool;
  }, [deck, learning, known, basicPool]);

  const nextQuestion = useCallback(
    (avoidId?: string) => {
      if (activePool.length === 0) {
        setQuestion(null);
        return;
      }
      const candidates =
        activePool.length > 1 ? activePool.filter((x) => x.id !== avoidId) : activePool;
      const target = candidates[Math.floor(Math.random() * candidates.length)];
      const baseTerm = target.term.split(' / ')[0];
      const mp4Url = target.videoUrl ?? mp4ByTerm.get(normalizeSearchText(baseTerm)) ?? null;
      const targetNorm = normalizeSearchText(target.term);
      const wrong = pickRandom(
        distractorPool.filter((w) => normalizeSearchText(w) !== targetNorm),
        3,
      );
      const options = pickRandom([target.term, ...wrong], 4);
      setQuestion({ target, mp4Url, options });
      setPicked(null);
      setFlashcardRevealed(false);
      setPromoted(false);
    },
    [activePool, distractorPool, mp4ByTerm],
  );

  useEffect(() => {
    nextQuestion();
  }, [deck, activePool.length]);

  useEffect(() => {
    if (!question || !showHintImg) {
      setPictogram(null);
      return;
    }
    const query = question.target.term.split(' / ')[0];
    const cached = getCachedConceptPictogram(query);
    if (cached !== undefined) {
      setPictogram(cached);
      return;
    }
    setPictogram(null);
    const controller = new AbortController();
    void fetchConceptPictogram(query, controller.signal).then((res) => {
      if (!controller.signal.aborted) setPictogram(res);
    });
    return () => controller.abort();
  }, [question, showHintImg]);

  const handlePick = (option: string) => {
    if (!question || picked !== null) return;
    setPicked(option);
    const isRight = option === question.target.term;
    setScore((s) => ({ right: s.right + (isRight ? 1 : 0), total: s.total + 1 }));
  };

  const handleSelfGrade = (remembered: boolean) => {
    if (!question) return;
    setScore((s) => ({ right: s.right + (remembered ? 1 : 0), total: s.total + 1 }));
    if (remembered && deck === 'learning') {
      setSignStatus(question.target, 'known');
    }
    nextQuestion(question.target.id);
  };

  const handlePromoteKnown = () => {
    if (!question) return;
    setSignStatus(question.target, 'known');
    setPromoted(true);
  };

  const isCorrect = question && picked === question.target.term;
  const isFlashcard = Boolean(question && !question.mp4Url);

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Ferramentas</div>
        <h1 className="page-title">Quiz de Sinais</h1>
        <p className="page-lead">
          Prática sem spoiler: sinais com vídeo direto (UFSC/UFV) abrem no modo quiz
          sem título nem nome de canal; sinais apenas do YouTube abrem no modo flashcard.
        </p>
      </div>

      <div className="alpha-filter-bar" role="group" aria-label="Baralho de prática">
        <button
          type="button"
          className="chip-btn"
          aria-pressed={deck === 'basic'}
          onClick={() => setDeck('basic')}
        >
          Quiz sem spoiler ({basicPool.length})
        </button>
        <button
          type="button"
          className="chip-btn status-chip-learning"
          aria-pressed={deck === 'learning'}
          onClick={() => setDeck('learning')}
        >
          Aprendendo ({learning.length})
        </button>
        <button
          type="button"
          className="chip-btn status-chip-known"
          aria-pressed={deck === 'all_saved'}
          onClick={() => setDeck('all_saved')}
        >
          Todos salvos ({learning.length + known.length})
        </button>
      </div>

      <div className="practice-scoreboard">
        <span>
          <Sparkles size={15} aria-hidden="true" />
          Acertos: <strong>{score.right}</strong> / {score.total}
        </span>
        <div className="btn-group">
          <button
            type="button"
            className="btn"
            onClick={() => setShowHintImg((v) => !v)}
          >
            {showHintImg ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
            {showHintImg ? 'Ocultar imagem' : 'Mostrar imagem'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              setScore({ right: 0, total: 0 });
              nextQuestion();
            }}
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reiniciar
          </button>
        </div>
      </div>

      {!question ? (
        <div className="panel basics-card">
          <p className="basics-card-desc" style={{ margin: 0 }}>
            Você ainda não tem sinais marcados neste grupo. Marque palavras como{' '}
            <strong>Aprendendo</strong> durante a leitura bíblica ou use o baralho{' '}
            <strong>Quiz sem spoiler</strong> acima.
          </p>
        </div>
      ) : isFlashcard ? (
        <div className="panel practice-card" style={{ padding: 18 }}>
          <div style={{ textAlign: 'center', marginBottom: 14 }}>
            <div className="scripture-eyebrow" style={{ marginBottom: 6 }}>
              Flashcard (vídeo no YouTube)
            </div>
            <h2 className="page-title" style={{ fontSize: '1.7rem', margin: '0 0 8px' }}>
              {question.target.term}
            </h2>
            {showHintImg && pictogram && (
              <div
                style={{
                  display: 'inline-flex',
                  padding: 8,
                  background: '#ffffff',
                  border: '1px solid var(--sk-divider)',
                  borderRadius: 'var(--sk-radius)',
                  marginBottom: 8,
                }}
              >
                <img
                  src={pictogram.url}
                  alt={`Apoio visual: ${question.target.term}`}
                  width={92}
                  height={92}
                  style={{ objectFit: 'contain' }}
                />
              </div>
            )}
            <p className="basics-card-desc" style={{ margin: '6px auto 0', maxWidth: 420 }}>
              Tente lembrar ou fazer o sinal em Libras primeiro. Depois revele o vídeo
              para conferir.
            </p>
          </div>

          {!flashcardRevealed ? (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setFlashcardRevealed(true)}
              >
                <Play size={14} aria-hidden="true" />
                Revelar vídeo em Libras
              </button>
            </div>
          ) : (
            <>
              <div className="video-frame-wrap" style={{ marginBottom: 14 }}>
                <iframe
                  key={question.target.id}
                  className="video-frame"
                  src={youtubeEmbedUrl(question.target.videoId, {
                    startSeconds: question.target.startSeconds,
                    endSeconds: question.target.endSeconds,
                    autoplay: true,
                  })}
                  title={`Sinal em Libras: ${question.target.term}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-learning is-active"
                  onClick={() => handleSelfGrade(false)}
                >
                  Ainda aprendendo
                </button>
                <button
                  type="button"
                  className="btn btn-known is-active"
                  onClick={() => handleSelfGrade(true)}
                >
                  <CheckCircle2 size={14} aria-hidden="true" />
                  Lembrei! {deck === 'learning' ? '(Mover p/ Sei)' : ''}
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="panel practice-card">
          <div className="practice-media">
            <div className="video-frame-wrap">
              <video
                key={question.mp4Url}
                className="video-frame"
                src={question.mp4Url!}
                controls
                autoPlay
                loop
                muted
                playsInline
                preload="metadata"
                aria-label="Vídeo do sinal em Libras (sem título)"
              />
            </div>

            {showHintImg && pictogram && (
              <div className="practice-hint-card">
                <img
                  src={pictogram.url}
                  alt="Dica visual (pictograma)"
                  className="practice-hint-img"
                  width={96}
                  height={96}
                />
                <span>Apoio visual · ARASAAC</span>
              </div>
            )}
          </div>

          <div className="practice-options" role="group" aria-label="Alternativas">
            {question.options.map((opt) => {
              const isSelected = picked === opt;
              const isAnswer = opt === question.target.term;
              let cls = 'practice-opt-btn';
              if (picked !== null) {
                if (isAnswer) cls += ' is-correct';
                else if (isSelected) cls += ' is-wrong';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  className={cls}
                  disabled={picked !== null}
                  onClick={() => handlePick(opt)}
                >
                  {picked !== null && isAnswer && <CheckCircle2 size={16} aria-hidden="true" />}
                  {picked !== null && isSelected && !isAnswer && <XCircle size={16} aria-hidden="true" />}
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <div className="practice-feedback">
              <div className={isCorrect ? 'feedback-ok' : 'feedback-err'}>
                {isCorrect ? (
                  <>
                    <strong>Correto!</strong> Sinal de <strong>{question.target.term}</strong>.
                  </>
                ) : (
                  <>
                    A resposta certa é <strong>{question.target.term}</strong>.
                  </>
                )}
              </div>
              <div className="btn-group">
                {isCorrect && deck === 'learning' && !promoted && (
                  <button
                    type="button"
                    className="btn btn-known is-active"
                    onClick={handlePromoteKnown}
                  >
                    <CheckCircle2 size={14} aria-hidden="true" />
                    Marcar como Sei
                  </button>
                )}
                {promoted && (
                  <span className="promoted-pill">Movido para Sei!</span>
                )}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => nextQuestion(question.target.id)}
                >
                  Próximo sinal
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
