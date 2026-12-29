import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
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

type QuizDeck = 'learning' | 'all_saved' | 'basic';

interface QuizQuestion {
  target: SavedSignEntry;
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
  'Deus', 'Jesus', 'Amor', 'Paz', 'Casa', 'Pai', 'Mãe', 'Água',
  'Pão', 'Dia', 'Noite', 'Hoje', 'Amanhã', 'Verde', 'Azul', 'Amar',
  'Falar', 'Comer', 'Beber', 'Aprender', 'Ajudar', 'Amigo', 'Família',
];

export function PracticePage() {
  const [learning, setLearning] = useState<SavedSignEntry[]>(() => getLearningSigns());
  const [known, setKnown] = useState<SavedSignEntry[]>(() => getKnownSigns());
  const [deck, setDeck] = useState<QuizDeck>(() =>
    getLearningSigns().length > 0 ? 'learning' : 'basic',
  );
  const [question, setQuestion] = useState<QuizQuestion | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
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

  const basicPool = useMemo(() => {
    const wanted = new Set(BASIC_FALLBACK_WORDS.map(normalizeSearchText));
    const seen = new Set<string>();
    const pool: SavedSignEntry[] = [];
    for (const e of GLOSSARY_TERMS) {
      if (e.term.includes(' / ')) continue;
      if (!e.videoId && !e.videoUrl) continue;
      const n = normalizeSearchText(e.term);
      if (wanted.has(n) && !seen.has(n)) {
        seen.add(n);
        pool.push(toSavedSign(e));
      }
    }
    return pool;
  }, []);

  const distractorPool = useMemo(() => {
    const seen = new Set<string>();
    const terms: string[] = [];
    for (const e of GLOSSARY_TERMS) {
      if (e.term.includes(' / ') || e.term.length > 22) continue;
      const n = normalizeSearchText(e.term);
      if (!seen.has(n)) {
        seen.add(n);
        terms.push(e.term);
      }
      if (terms.length >= 250) break;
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
      const targetNorm = normalizeSearchText(target.term);
      const wrong = pickRandom(
        distractorPool.filter((w) => normalizeSearchText(w) !== targetNorm),
        3,
      );
      const options = pickRandom([target.term, ...wrong], 4);
      setQuestion({ target, options });
      setPicked(null);
      setPromoted(false);
    },
    [activePool, distractorPool],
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

  const handlePromoteKnown = () => {
    if (!question) return;
    setSignStatus(question.target, 'known');
    setPromoted(true);
  };

  const isCorrect = question && picked === question.target.term;

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Ferramentas</div>
        <h1 className="page-title">Quiz de Sinais</h1>
        <p className="page-lead">
          Treine sua memória visual: assista ao sinal em Libras, use o pictograma como
          apoio opcional e escolha a palavra correspondente em português.
        </p>
      </div>

      <div className="alpha-filter-bar" role="group" aria-label="Baralho de prática">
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
        <button
          type="button"
          className="chip-btn"
          aria-pressed={deck === 'basic'}
          onClick={() => setDeck('basic')}
        >
          Sinais básicos ({basicPool.length})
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
            <strong>Aprendendo</strong> durante a leitura bíblica ou escolha o baralho{' '}
            <strong>Sinais básicos</strong> acima para praticar agora.
          </p>
        </div>
      ) : (
        <div className="panel practice-card">
          <div className="practice-media">
            <div className="video-frame-wrap">
              {question.target.videoUrl ? (
                <video
                  key={question.target.id}
                  className="video-frame"
                  src={question.target.videoUrl}
                  controls
                  autoPlay
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Vídeo do sinal para adivinhar"
                />
              ) : (
                <iframe
                  key={question.target.id}
                  className="video-frame"
                  src={youtubeEmbedUrl(question.target.videoId, {
                    startSeconds: question.target.startSeconds,
                    endSeconds: question.target.endSeconds,
                    autoplay: true,
                  })}
                  title="Vídeo do sinal em Libras"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              )}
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
