import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Hand,
  Image as ImageIcon,
  Play,
  PlayCircle,
  Square,
} from 'lucide-react';
import {
  GLOSSARY_TERMS,
  normalizeSearchText,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  type GlossaryTermEntry,
} from '../lib/catalog';
import { getBestStatusForIds, getStatusMap, type SignStatus } from '../lib/savedSigns';
import {
  fetchConceptPictogram,
  getCachedConceptPictogram,
  type ConceptPictogram,
} from '../lib/conceptImage';
import { WordSignDialog } from '../components/WordSignDialog';

interface AlphabetVideo {
  id: string;
  title: string;
  channel: string;
  videoId: string;
  hint: string;
}

const ALPHABET_VIDEOS: AlphabetVideo[] = [
  {
    id: 'academia-az',
    title: 'Alfabeto em Libras: Letras passo a passo',
    channel: 'Academia de Libras',
    videoId: 'sntDyFlilGE',
    hint: 'Completo (A–Z)',
  },
  {
    id: 'lipe-az',
    title: 'Alfabeto em Libras: A–Z fácil e rápido',
    channel: 'Prof. Lipe Libras',
    videoId: 'nlNndFeEAls',
    hint: 'Orientações de mão',
  },
  {
    id: 'neto-az',
    title: 'Alfabeto em Libras',
    channel: 'Neto Libras',
    videoId: 'ARX0sl6apCw',
    hint: 'Pausado para iniciantes',
  },
];

const ALPHABET_LETTERS = [
  'A', 'B', 'C', 'Ç', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L',
  'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const;

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'] as const;

const MOVEMENT_LETTERS: Partial<Record<string, string>> = {
  Ç: 'C tremido · movimento',
  H: 'Giro no punho · movimento',
  J: 'Traço em J · movimento',
  K: 'Sobe reto · movimento',
  X: 'Puxa em gancho · movimento',
  Z: 'Traço em Z · movimento',
};

function librasGlyphChar(letter: string): string {
  if (letter === 'Ç' || letter === 'ç') return 'Ç';
  return letter
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

const LETTER_TIPS: Record<string, string> = {
  A: 'Mão fechada com polegar encostado na lateral do indicador.',
  B: 'Quatro dedos retos unidos para cima; polegar dobrado na palma.',
  C: 'Dedos curvados formando um C voltado para o lado.',
  Ç: 'Mesma forma da letra C com pequeno movimento trêmulo (tem movimento).',
  D: 'Indicador erguido; demais dedos e polegar fecham um círculo.',
  E: 'Dedos curvados com as pontas tocando o polegar.',
  F: 'Indicador dobra por fora do polegar; médio, anelar e mínimo retos.',
  G: 'Indicador reto para cima e polegar paralelo encostado atrás.',
  H: 'Indicador e médio juntos para cima fazendo pequeno giro (tem movimento).',
  I: 'Apenas o dedo mínimo erguido; demais dedos fechados.',
  J: 'Mesma forma do I desenhando a curva de um J no ar (tem movimento).',
  K: 'Mesma forma do H, porém subindo reto no ar (tem movimento).',
  L: 'Indicador para cima e polegar esticado para o lado.',
  M: 'Três dedos (indicador, médio e anelar) dobrados para baixo.',
  N: 'Dois dedos (indicador e médio) dobrados para baixo.',
  O: 'Todos os dedos fechados em círculo formando um O.',
  P: 'Mesma forma do H/K apontada para a frente/horizontal.',
  Q: 'Indicador e polegar apontando para baixo.',
  R: 'Indicador e médio cruzados apontando para cima.',
  S: 'Mão fechada com o polegar passando à frente dos dedos.',
  T: 'Indicador dobra por dentro do polegar; demais dedos retos.',
  U: 'Indicador e médio retos e unidos para cima.',
  V: 'Indicador e médio retos e afastados em V.',
  W: 'Indicador, médio e anelar esticados e afastados.',
  X: 'Indicador curvado em gancho puxando para trás (tem movimento).',
  Y: 'Polegar e mínimo esticados para os lados.',
  Z: 'Indicador desenha o traço de um Z no ar (tem movimento).',
};

interface SimpleCategory {
  id: string;
  label: string;
  words: string[];
}

const SIMPLE_CATEGORIES: SimpleCategory[] = [
  {
    id: 'cumprimentos',
    label: 'Cumprimentos',
    words: [
      'Oi', 'Bom dia', 'Boa tarde', 'Boa noite', 'Obrigado', 'Desculpa',
      'Tchau', 'Bem-vindo', 'De nada', 'Tudo bem',
    ],
  },
  {
    id: 'familia',
    label: 'Família',
    words: [
      'Pai', 'Mãe', 'Filho', 'Filha', 'Irmão', 'Irmã', 'Tio', 'Tia',
      'Primo', 'Marido', 'Esposa', 'Família', 'Bebê', 'Criança', 'Amigo', 'Casa',
    ],
  },
  {
    id: 'pronomes',
    label: 'Pronomes',
    words: [
      'Você', 'Nós', 'Meu', 'Seu', 'Onde', 'Quando', 'Porque', 'Qual', 'Como',
    ],
  },
  {
    id: 'numeros',
    label: 'Números',
    words: [
      'Zero', 'Dois', 'Três', 'Quatro', 'Cinco', 'Seis', 'Sete',
      'Oito', 'Nove', 'Dez', 'Vinte', 'Cem', 'Mil', 'Primeiro',
    ],
  },
  {
    id: 'tempo',
    label: 'Tempo',
    words: [
      'Hoje', 'Ontem', 'Amanhã', 'Agora', 'Depois', 'Antes', 'Dia', 'Noite',
      'Semana', 'Mês', 'Ano', 'Hora', 'Manhã', 'Tarde', 'Sempre', 'Nunca',
    ],
  },
  {
    id: 'cores',
    label: 'Cores',
    words: [
      'Branco', 'Preto', 'Azul', 'Vermelho', 'Verde', 'Amarelo',
      'Rosa', 'Roxo', 'Laranja', 'Marrom', 'Cinza',
    ],
  },
  {
    id: 'essenciais',
    label: 'Essenciais',
    words: [
      'Sim', 'Não', 'Ajudar', 'Entender', 'Aprender', 'Saber', 'Querer',
      'Gostar', 'Amar', 'Falar', 'Ver', 'Ouvir', 'Comer', 'Beber',
      'Água', 'Pão', 'Nome', 'Paz', 'Amor', 'Deus', 'Jesus',
    ],
  },
];

interface ResolvedSign {
  label: string;
  entries: GlossaryTermEntry[];
  categoryId: string;
}

export function BasicsPage() {
  const [tab, setTab] = useState<'alfabeto' | 'simples'>('alfabeto');
  const [videoIdx, setVideoIdx] = useState(0);
  const [practiceText, setPracticeText] = useState('LIBRAS');
  const [selectedLetter, setSelectedLetter] = useState<string>('A');
  const [categoryFilter, setCategoryFilter] = useState<string>('todas');
  const [activeSign, setActiveSign] = useState<ResolvedSign | null>(null);
  const [statusTick, setStatusTick] = useState(0);
  const [slowIndex, setSlowIndex] = useState<number | null>(null);
  const [showThumbnails, setShowThumbnails] = useState<boolean>(true);
  const [thumbs, setThumbs] = useState<Record<string, ConceptPictogram | null>>({});

  useEffect(() => {
    const sync = () => setStatusTick((t) => t + 1);
    window.addEventListener('scriptorium-libras-signs-updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('scriptorium-libras-signs-updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const byNorm = useMemo(() => {
    const map = new Map<string, GlossaryTermEntry[]>();
    for (const entry of GLOSSARY_TERMS) {
      const key = normalizeSearchText(entry.term);
      const list = map.get(key);
      if (list) list.push(entry);
      else map.set(key, [entry]);
    }
    return map;
  }, []);

  const resolvedCategories = useMemo(() => {
    return SIMPLE_CATEGORIES.map((cat) => {
      const items: ResolvedSign[] = [];
      for (const word of cat.words) {
        const entries = byNorm.get(normalizeSearchText(word));
        if (entries && entries.length > 0) {
          // Prioriza vídeos do YouTube embutidos na frente de links externos
          const sorted = [...entries].sort((a, b) => {
            const aYt = a.videoId ? 0 : 1;
            const bYt = b.videoId ? 0 : 1;
            return aYt - bYt;
          });
          items.push({ label: word, entries: sorted, categoryId: cat.id });
        }
      }
      return { ...cat, items };
    }).filter((c) => c.items.length > 0);
  }, [byNorm]);

  const totalSimpleSigns = useMemo(
    () => resolvedCategories.reduce((acc, c) => acc + c.items.length, 0),
    [resolvedCategories],
  );

  const visibleCategories = useMemo(() => {
    if (categoryFilter === 'todas') return resolvedCategories;
    return resolvedCategories.filter((c) => c.id === categoryFilter);
  }, [resolvedCategories, categoryFilter]);

  const activeVideo = ALPHABET_VIDEOS[videoIdx] ?? ALPHABET_VIDEOS[0];

  const practiceLetters = useMemo(
    () =>
      practiceText
        .normalize('NFC')
        .toUpperCase()
        .split('')
        .filter((ch) => ch === ' ' || /\p{L}/u.test(ch) || /[0-9]/.test(ch))
        .slice(0, 28),
    [practiceText],
  );

  // Animação "Soletrar devagar" (destaca 1 letra por segundo)
  useEffect(() => {
    if (slowIndex === null) return;
    if (slowIndex >= practiceLetters.length) {
      setSlowIndex(null);
      return;
    }
    const timer = window.setTimeout(() => {
      let next = slowIndex + 1;
      while (next < practiceLetters.length && practiceLetters[next] === ' ') next++;
      setSlowIndex(next < practiceLetters.length ? next : null);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [slowIndex, practiceLetters]);

  // Busca sob demanda pictogramas ARASAAC para a aba Sinais simples
  useEffect(() => {
    if (tab !== 'simples' || !showThumbnails) return;
    const words = visibleCategories.flatMap((c) => c.items.map((i) => i.label));
    const missing = words.filter((w) => !(w in thumbs));
    if (missing.length === 0) return;

    let cancelled = false;
    const cachedPatch: Record<string, ConceptPictogram | null> = {};
    const toFetch: string[] = [];
    for (const w of missing) {
      const c = getCachedConceptPictogram(w);
      if (c !== undefined) cachedPatch[w] = c;
      else toFetch.push(w);
    }
    if (Object.keys(cachedPatch).length > 0) {
      setThumbs((prev) => ({ ...prev, ...cachedPatch }));
    }
    if (toFetch.length === 0) return;

    // Carrega até 24 pictogramas novos por vez com concorrência suave
    const batch = toFetch.slice(0, 24);
    void (async () => {
      const updates: Record<string, ConceptPictogram | null> = {};
      await Promise.all(
        batch.map(async (w) => {
          updates[w] = await fetchConceptPictogram(w);
        }),
      );
      if (!cancelled) {
        setThumbs((prev) => ({ ...prev, ...updates }));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [tab, showThumbnails, visibleCategories, thumbs]);

  const statusMap = useMemo(() => {
    void statusTick;
    return getStatusMap();
  }, [statusTick]);

  const getStatus = (item: ResolvedSign): SignStatus | null =>
    getBestStatusForIds(
      item.entries.map((e) => e.id),
      statusMap,
    );

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Ferramentas</div>
        <h1 className="page-title">Alfabeto e Sinais Simples</h1>
        <p className="page-lead">
          Aprenda o alfabeto manual (datilologia A–Z) para soletrar nomes e palavras e
          pratique {totalSimpleSigns} sinais básicos do dia a dia organizados por tema.
        </p>
      </div>

      <div className="tabs-bar" role="tablist" aria-label="Conteúdo básico em Libras">
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'alfabeto'}
          onClick={() => setTab('alfabeto')}
        >
          <Hand size={15} aria-hidden="true" />
          Alfabeto (A–Z)
        </button>
        <button
          type="button"
          role="tab"
          className="tab-btn"
          aria-selected={tab === 'simples'}
          onClick={() => setTab('simples')}
        >
          <PlayCircle size={15} aria-hidden="true" />
          Sinais simples ({totalSimpleSigns})
        </button>
      </div>

      {tab === 'alfabeto' && (
        <section className="basics-section" aria-label="Alfabeto manual em Libras">
          <div className="panel basics-video-panel">
            <div className="basics-video-switcher" role="group" aria-label="Vídeos do alfabeto">
              {ALPHABET_VIDEOS.map((vid, idx) => (
                <button
                  key={vid.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={idx === videoIdx}
                  onClick={() => setVideoIdx(idx)}
                >
                  {vid.channel} · {vid.hint}
                </button>
              ))}
            </div>

            <div className="video-frame-wrap">
              <iframe
                key={activeVideo.videoId}
                className="video-frame"
                src={youtubeEmbedUrl(activeVideo.videoId)}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>

            <div className="basics-video-meta">
              <div>
                <strong>{activeVideo.title}</strong>
                <div className="basics-video-channel">{activeVideo.channel}</div>
              </div>
              <a
                href={youtubeWatchUrl(activeVideo.videoId)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                YouTube <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="panel basics-card">
            <h2 className="basics-card-title">Guia rápido A–Z (datilologia em Libras)</h2>
            <p className="basics-card-desc">
              Toque em uma letra para ver o formato oficial da mão em{' '}
              <strong>Libras</strong> e as setas de movimento.
            </p>
            <div className="basics-alpha-legend" aria-label="Legenda">
              <span className="basics-legend-item">
                <span className="basics-dot is-movimento" aria-hidden="true" />
                Com movimento (Ç, H, J, K, X, Z)
              </span>
            </div>
            <div className="basics-alpha-grid" role="group" aria-label="Letras do alfabeto">
              {ALPHABET_LETTERS.map((letter) => {
                const mov = MOVEMENT_LETTERS[letter];
                return (
                  <button
                    key={letter}
                    type="button"
                    className={`basics-letter-btn${selectedLetter === letter ? ' is-active' : ''}`}
                    aria-pressed={selectedLetter === letter}
                    onClick={() => setSelectedLetter(letter)}
                  >
                    {letter}
                    {mov && (
                      <span
                        className="basics-letter-dot is-movimento"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
            {(() => {
              const mov = MOVEMENT_LETTERS[selectedLetter];
              return (
                <div className="basics-letter-tip" role="status">
                  <div className="basics-hand-wrap">
                    <span
                      className="libras-glyph is-large"
                      aria-label={`Configuração de mão em Libras para a letra ${selectedLetter}`}
                    >
                      {librasGlyphChar(selectedLetter)}
                    </span>
                    {mov && (
                      <span className="basics-hand-badge is-movimento">
                        {selectedLetter === 'Ç' ? 'tremido' : 'movimento'}
                      </span>
                    )}
                  </div>
                  <div className="basics-tip-body">
                    <div className="basics-tip-head">
                      <span className="basics-tip-glyph" aria-hidden="true">
                        {selectedLetter}
                      </span>
                      <strong>Letra {selectedLetter}</strong>
                      {mov && (
                        <span className="basics-var-pill is-movimento">{mov}</span>
                      )}
                    </div>
                    <p>{LETTER_TIPS[selectedLetter]}</p>
                  </div>
                </div>
              );
            })()}
            <p className="basics-license-note">
              Alfabeto manual em <strong>Libras</strong> renderizado com a fonte gratuita{' '}
              <strong>Libras 2020</strong> (Anderson Pereira, <em>freeware</em>). As setas
              nos sinais indicam o movimento correto de cada letra.
            </p>
          </div>

          <div className="panel basics-card">
            <h2 className="basics-card-title">Números em Libras (0–9)</h2>
            <p className="basics-card-desc">
              Configurações de mão numéricas usando a mesma fonte gratuita{' '}
              <strong>Libras 2020</strong>.
            </p>
            <div className="basics-practice-tiles">
              {DIGITS.map((d) => (
                <div key={d} className="basics-practice-card is-static">
                  <span className="libras-glyph is-tile" aria-hidden="true">
                    {d}
                  </span>
                  <span className="basics-practice-glyph">{d}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="panel basics-card">
            <h2 className="basics-card-title">Praticar soletração</h2>
            <p className="basics-card-desc">
              Digite um nome, palavra ou número (ex.: <em>Jesus</em>, <em>Társila</em> ou{' '}
              <em>2026</em>) para ver em Libras letra por letra.
            </p>
            <div className="basics-practice-toolbar">
              <label className="sr-only" htmlFor="practice-word-input">
                Palavra para soletrar
              </label>
              <input
                id="practice-word-input"
                type="text"
                className="search-input basics-practice-input"
                value={practiceText}
                onChange={(e) => {
                  setPracticeText(e.target.value);
                  setSlowIndex(null);
                }}
                placeholder="Digite um nome ou palavra…"
                maxLength={28}
              />
              <button
                type="button"
                className={`btn${slowIndex !== null ? ' btn-primary' : ''}`}
                disabled={practiceLetters.length === 0}
                onClick={() => {
                  if (slowIndex !== null) {
                    setSlowIndex(null);
                  } else {
                    const first = practiceLetters.findIndex((c) => c !== ' ');
                    setSlowIndex(first >= 0 ? first : null);
                  }
                }}
              >
                {slowIndex !== null ? (
                  <>
                    <Square size={13} aria-hidden="true" />
                    Parar
                  </>
                ) : (
                  <>
                    <Play size={14} aria-hidden="true" />
                    Soletrar devagar
                  </>
                )}
              </button>
            </div>
            {practiceLetters.length > 0 && (
              <div className="datilologia-letters basics-practice-tiles">
                {practiceLetters.map((ch, idx) =>
                  ch === ' ' ? (
                    <span key={`sp-${idx}`} className="basics-space-gap" aria-hidden="true" />
                  ) : (
                    <button
                      key={`${ch}-${idx}`}
                      type="button"
                      className={`basics-practice-card${slowIndex === idx ? ' is-playing' : ''}`}
                      onClick={() => {
                        if (!/[0-9]/.test(ch)) setSelectedLetter(librasGlyphChar(ch));
                      }}
                      title={/[0-9]/.test(ch) ? `Número ${ch}` : `Ver dica da letra ${ch}`}
                    >
                      <span className="libras-glyph is-tile" aria-hidden="true">
                        {librasGlyphChar(ch)}
                      </span>
                      <span className="basics-practice-glyph">{ch}</span>
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {tab === 'simples' && (
        <section className="basics-section" aria-label="Sinais simples por tema">
          <div className="basics-simple-topbar">
            <div className="alpha-filter-bar" role="group" aria-label="Filtrar por tema">
              <button
                type="button"
                className="chip-btn"
                aria-pressed={categoryFilter === 'todas'}
                onClick={() => setCategoryFilter('todas')}
              >
                Todas ({totalSimpleSigns})
              </button>
              {resolvedCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className="chip-btn"
                  aria-pressed={categoryFilter === cat.id}
                  onClick={() => setCategoryFilter(cat.id)}
                >
                  {cat.label} ({cat.items.length})
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn"
              onClick={() => setShowThumbnails((v) => !v)}
            >
              <ImageIcon size={14} aria-hidden="true" />
              {showThumbnails ? 'Ocultar imagens' : 'Mostrar imagens'}
            </button>
          </div>

          <div className="basics-categories">
            {visibleCategories.map((cat) => (
              <div key={cat.id} className="panel basics-card">
                <h2 className="basics-card-title">
                  {cat.label} <span className="basics-cat-count">({cat.items.length})</span>
                </h2>
                <div className={showThumbnails ? 'basics-visual-grid' : 'saved-signs-chips'}>
                  {cat.items.map((item) => {
                    const status = getStatus(item);
                    const cls =
                      status === 'learning'
                        ? ' is-learning'
                        : status === 'known'
                          ? ' is-known'
                          : '';
                    const pic = showThumbnails ? thumbs[item.label] : null;
                    if (showThumbnails) {
                      return (
                        <button
                          key={`${cat.id}-${item.label}`}
                          type="button"
                          className={`basics-visual-card${cls}`}
                          onClick={() => setActiveSign(item)}
                        >
                          <div className="basics-visual-img-wrap">
                            {pic ? (
                              <img
                                src={pic.url}
                                alt=""
                                className="basics-visual-img"
                                width={48}
                                height={48}
                                loading="lazy"
                              />
                            ) : (
                              <Hand size={22} aria-hidden="true" />
                            )}
                          </div>
                          <span className="basics-visual-label">{item.label}</span>
                        </button>
                      );
                    }
                    return (
                      <button
                        key={`${cat.id}-${item.label}`}
                        type="button"
                        className={`saved-sign-chip${cls}`}
                        onClick={() => setActiveSign(item)}
                      >
                        {status === 'learning' && <BookOpen size={12} aria-hidden="true" />}
                        {status === 'known' && <CheckCircle2 size={12} aria-hidden="true" />}
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <WordSignDialog
        open={activeSign !== null}
        clickedWord={activeSign?.label ?? ''}
        entries={activeSign?.entries ?? []}
        onClose={() => setActiveSign(null)}
      />
    </div>
  );
}
