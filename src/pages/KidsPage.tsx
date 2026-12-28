import { useMemo, useState } from 'react';
import { ExternalLink, Music, Tv } from 'lucide-react';
import {
  KIDS_SERIES_CREDITS,
  KIDS_VIDEOS,
  type KidsCategory,
  type KidsVideoItem,
} from '../data/kids';
import {
  youtubeEmbedUrl,
  youtubeWatchUrl,
  type GlossaryTermEntry,
} from '../lib/catalog';
import { segmentVerseText } from '../lib/glossaryMatcher';
import { WordSignDialog } from '../components/WordSignDialog';

export function KidsPage() {
  const [category, setCategory] = useState<KidsCategory>('desenhos');
  const [selectedId, setSelectedId] = useState<string>(
    () => KIDS_VIDEOS.find((v) => v.category === 'desenhos')?.id ?? KIDS_VIDEOS[0].id,
  );
  const [dialogWord, setDialogWord] = useState<{
    word: string;
    terms: GlossaryTermEntry[];
  } | null>(null);

  const items = useMemo(
    () => KIDS_VIDEOS.filter((v) => v.category === category),
    [category],
  );

  const activeItem: KidsVideoItem = useMemo(
    () => items.find((v) => v.id === selectedId) ?? items[0],
    [items, selectedId],
  );

  const handleCategoryChange = (next: KidsCategory) => {
    setCategory(next);
    const first = KIDS_VIDEOS.find((v) => v.category === next);
    if (first) setSelectedId(first.id);
  };

  const credit = KIDS_SERIES_CREDITS[category];

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">Ferramentas · Infantil</div>
        <h1 className="page-title">Desenhos e Músicas em Libras</h1>
        <p className="page-lead">
          Assista a episódios de <strong>Min e as Mãozinhas</strong> e clipes de{' '}
          <strong>3 Palavrinhas em Libras</strong> no mesmo formato da leitura: vídeo ao
          lado do acompanhamento com sinais clicáveis do glossário.
        </p>
      </div>

      <div className="glossary-toolbar">
        <div className="chips-row" role="tablist" aria-label="Tipo de conteúdo infantil">
          <button
            type="button"
            role="tab"
            className="chip-btn kids-tab-btn"
            aria-selected={category === 'desenhos'}
            aria-pressed={category === 'desenhos'}
            onClick={() => handleCategoryChange('desenhos')}
          >
            <Tv size={14} aria-hidden="true" />
            Desenhos · Min e as Mãozinhas ({KIDS_VIDEOS.filter((v) => v.category === 'desenhos').length})
          </button>
          <button
            type="button"
            role="tab"
            className="chip-btn kids-tab-btn"
            aria-selected={category === 'musicas'}
            aria-pressed={category === 'musicas'}
            onClick={() => handleCategoryChange('musicas')}
          >
            <Music size={14} aria-hidden="true" />
            Músicas · 3 Palavrinhas ({KIDS_VIDEOS.filter((v) => v.category === 'musicas').length})
          </button>
        </div>
      </div>

      <section className="reader-grid kids-split" aria-label="Player e acompanhamento">
        <div className="video-column">
          <div className="card">
            <div className="video-frame-wrap">
              <iframe
                key={activeItem.videoId}
                className="video-frame"
                src={youtubeEmbedUrl(activeItem.videoId)}
                title={`${activeItem.title} — ${activeItem.series}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
            <div className="video-meta">
              <div className="video-meta-row">
                <span className="source-badge">{activeItem.series}</span>
                {activeItem.badge && (
                  <span className="course-level">{activeItem.badge}</span>
                )}
                <span className="video-dur">{activeItem.duration}</span>
              </div>
              <div className="video-meta-title">{activeItem.title}</div>
              <div className="video-meta-links">
                <a
                  href={youtubeWatchUrl(activeItem.videoId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                >
                  Abrir no YouTube
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
                <a
                  href={credit.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                >
                  Mais vídeos da série
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="scripture-panel kids-side-panel">
          <div className="scripture-eyebrow">{activeItem.series}</div>
          <h2 className="kids-panel-title">{activeItem.title}</h2>
          <p className="kids-panel-summary">{activeItem.summary}</p>

          <div className="kids-study-block">
            <div className="kids-study-label">
              {category === 'musicas'
                ? 'Acompanhamento e sinais da música'
                : 'Sinais para acompanhar no episódio'}
            </div>
            <div className="kids-study-lines">
              {activeItem.studyLines.map((line, idx) => (
                <p key={idx} className="kids-study-line">
                  {segmentVerseText(line).map((seg, sIdx) => {
                    if (!seg.entries || seg.entries.length === 0) {
                      return <span key={sIdx}>{seg.text}</span>;
                    }
                    return (
                      <button
                        key={sIdx}
                        type="button"
                        className="sign-token"
                        onClick={() =>
                          setDialogWord({ word: seg.text, terms: seg.entries! })
                        }
                        title={`Ver sinal em Libras para "${seg.text}"`}
                      >
                        {seg.text}
                      </button>
                    );
                  })}
                </p>
              ))}
            </div>
            {category === 'musicas' && (
              <p className="kids-copyright-note">
                Para respeitar direitos autorais, a letra completa e as legendas oficiais
                ficam disponíveis diretamente no{' '}
                <a
                  href={youtubeWatchUrl(activeItem.videoId)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  vídeo oficial no YouTube
                </a>
                . Toque nas palavras sublinhadas acima para ver o sinal no glossário.
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="kids-list-section" aria-label="Lista de vídeos">
        <h2 className="kids-list-heading">
          {category === 'desenhos'
            ? 'Episódios de Min e as Mãozinhas'
            : 'Clipes e volumes de 3 Palavrinhas em Libras'}
        </h2>
        <div className="kids-list-grid">
          {items.map((item) => {
            const isActive = item.id === activeItem.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`kids-item-card${isActive ? ' is-active' : ''}`}
                aria-pressed={isActive}
                onClick={() => {
                  setSelectedId(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <div className="kids-item-top">
                  <span className="course-order">{item.badge ?? `#${item.order}`}</span>
                  <span className="kids-item-dur">{item.duration}</span>
                </div>
                <div className="kids-item-title">{item.title}</div>
                <div className="kids-item-meta">{item.channel}</div>
              </button>
            );
          })}
        </div>
      </section>

      <WordSignDialog
        open={dialogWord !== null}
        clickedWord={dialogWord?.word ?? ''}
        entries={dialogWord?.terms ?? []}
        onClose={() => setDialogWord(null)}
      />
    </div>
  );
}
