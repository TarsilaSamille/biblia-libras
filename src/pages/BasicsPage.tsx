import { useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, ExternalLink, Hand, PlayCircle } from 'lucide-react';
import {
  GLOSSARY_TERMS,
  normalizeSearchText,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  type GlossaryTermEntry,
} from '../lib/catalog';
import { getBestStatusForIds, getStatusMap, type SignStatus } from '../lib/savedSigns';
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

function letterHandSvg(letter: string): string {
  const base = letter
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return `/alphabet/${base === 'ç' ? 'c' : base}.svg`;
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
        .toUpperCase()
        .split('')
        .filter((ch) => ch === ' ' || /[A-ZÇ]/.test(ch))
        .slice(0, 24),
    [practiceText],
  );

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
            <h2 className="basics-card-title">Guia rápido A–Z (datilologia)</h2>
            <p className="basics-card-desc">
              Toque em uma letra para ver a dica de configuração de mão. As letras{' '}
              <strong>Ç, H, J, K, X e Z</strong> usam movimento.
            </p>
            <div className="basics-alpha-grid" role="group" aria-label="Letras do alfabeto">
              {ALPHABET_LETTERS.map((letter) => (
                <button
                  key={letter}
                  type="button"
                  className={`basics-letter-btn${selectedLetter === letter ? ' is-active' : ''}`}
                  aria-pressed={selectedLetter === letter}
                  onClick={() => setSelectedLetter(letter)}
                >
                  {letter}
                </button>
              ))}
            </div>
            <div className="basics-letter-tip" role="status">
              <div className="basics-hand-wrap">
                <img
                  src={letterHandSvg(selectedLetter)}
                  alt={`Configuração de mão para a letra ${selectedLetter}`}
                  className="basics-hand-img"
                  width={92}
                  height={92}
                />
                {selectedLetter === 'Ç' && (
                  <span className="basics-hand-badge">tremido</span>
                )}
              </div>
              <div className="basics-tip-body">
                <div className="basics-tip-head">
                  <span className="basics-tip-glyph" aria-hidden="true">
                    {selectedLetter}
                  </span>
                  <strong>Letra {selectedLetter}</strong>
                </div>
                <p>{LETTER_TIPS[selectedLetter]}</p>
              </div>
            </div>
            <p className="basics-license-note">
              Ilustrações em domínio público (Wikimedia Commons / WPClipart, base
              internacional). Em Libras há pequenas variações em relação ao vídeo acima —
              especialmente em <strong>Ç</strong> (C tremido), <strong>G, M, N, P, Q e T</strong>.
            </p>
          </div>

          <div className="panel basics-card">
            <h2 className="basics-card-title">Praticar soletração</h2>
            <p className="basics-card-desc">
              Digite um nome ou palavra (ex.: <em>Jesus</em>, <em>Maria</em> ou seu nome)
              para separar letra por letra.
            </p>
            <label className="sr-only" htmlFor="practice-word-input">
              Palavra para soletrar
            </label>
            <input
              id="practice-word-input"
              type="text"
              className="search-input basics-practice-input"
              value={practiceText}
              onChange={(e) => setPracticeText(e.target.value)}
              placeholder="Digite um nome ou palavra…"
              maxLength={24}
            />
            {practiceLetters.length > 0 && (
              <div className="datilologia-letters basics-practice-tiles">
                {practiceLetters.map((ch, idx) =>
                  ch === ' ' ? (
                    <span key={`sp-${idx}`} className="basics-space-gap" aria-hidden="true" />
                  ) : (
                    <button
                      key={`${ch}-${idx}`}
                      type="button"
                      className="basics-practice-card"
                      onClick={() => setSelectedLetter(ch)}
                      title={`Ver dica da letra ${ch}`}
                    >
                      <img
                        src={letterHandSvg(ch)}
                        alt=""
                        className="basics-practice-hand"
                        width={46}
                        height={46}
                        aria-hidden="true"
                      />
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

          <div className="basics-categories">
            {visibleCategories.map((cat) => (
              <div key={cat.id} className="panel basics-card">
                <h2 className="basics-card-title">
                  {cat.label} <span className="basics-cat-count">({cat.items.length})</span>
                </h2>
                <div className="saved-signs-chips">
                  {cat.items.map((item) => {
                    const status = getStatus(item);
                    const cls =
                      status === 'learning'
                        ? ' is-learning'
                        : status === 'known'
                          ? ' is-known'
                          : '';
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
