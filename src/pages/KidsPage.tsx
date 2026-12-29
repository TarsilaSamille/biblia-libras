import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Music, Tv } from 'lucide-react';
import {
  KIDS_SERIES_CREDITS,
  KIDS_VIDEOS,
  type KidsCategory,
  type KidsVideoItem,
} from '../data/kids';
import {
  ASL_KIDS_SERIES_CREDITS,
  ASL_KIDS_VIDEOS,
} from '../data/asl/kids';
import {
  BSL_KIDS_SERIES_CREDITS,
  BSL_KIDS_VIDEOS,
} from '../data/bsl/kids';
import {
  loadGlossaryTermsForLang,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  type GlossaryTermEntry,
} from '../lib/catalog';
import {
  buildGlossaryIndex,
  segmentVerseText,
  type GlossaryIndex,
} from '../lib/glossaryMatcher';
import { WordSignDialog } from '../components/WordSignDialog';
import { SIGN_LANG_META, type SignLang } from '../lib/signLanguage';

interface KidsPageProps {
  signLang?: SignLang;
}

export function KidsPage({ signLang = 'libras' }: KidsPageProps) {
  const isPt = signLang === 'libras';
  const meta = SIGN_LANG_META[signLang];

  const allVideos = useMemo<KidsVideoItem[]>(() => {
    if (signLang === 'asl') return ASL_KIDS_VIDEOS;
    if (signLang === 'bsl') return BSL_KIDS_VIDEOS;
    return KIDS_VIDEOS;
  }, [signLang]);

  const seriesCredits = useMemo(() => {
    if (signLang === 'asl') return ASL_KIDS_SERIES_CREDITS;
    if (signLang === 'bsl') return BSL_KIDS_SERIES_CREDITS;
    return KIDS_SERIES_CREDITS;
  }, [signLang]);

  const [category, setCategory] = useState<KidsCategory>('desenhos');
  const [selectedId, setSelectedId] = useState<string>(
    () => allVideos.find((v) => v.category === 'desenhos')?.id ?? allVideos[0].id,
  );
  const [langGlossaryIndex, setLangGlossaryIndex] = useState<GlossaryIndex | undefined>(
    undefined,
  );
  const [dialogWord, setDialogWord] = useState<{
    word: string;
    terms: GlossaryTermEntry[];
  } | null>(null);

  useEffect(() => {
    setCategory('desenhos');
    const first =
      allVideos.find((v) => v.category === 'desenhos') ?? allVideos[0];
    setSelectedId(first.id);
    setDialogWord(null);
  }, [signLang, allVideos]);

  useEffect(() => {
    if (signLang === 'libras') {
      setLangGlossaryIndex(undefined);
      return;
    }
    let alive = true;
    void loadGlossaryTermsForLang(signLang).then((terms) => {
      if (alive) setLangGlossaryIndex(buildGlossaryIndex(terms));
    });
    return () => {
      alive = false;
    };
  }, [signLang]);

  const items = useMemo(
    () => allVideos.filter((v) => v.category === category),
    [allVideos, category],
  );

  const activeItem: KidsVideoItem = useMemo(
    () => items.find((v) => v.id === selectedId) ?? items[0] ?? allVideos[0],
    [items, selectedId, allVideos],
  );

  const handleCategoryChange = (next: KidsCategory) => {
    setCategory(next);
    const first = allVideos.find((v) => v.category === next);
    if (first) setSelectedId(first.id);
  };

  const credit = seriesCredits[category];
  const cartoonsCount = allVideos.filter((v) => v.category === 'desenhos').length;
  const songsCount = allVideos.filter((v) => v.category === 'musicas').length;

  return (
    <div>
      <div className="page-header">
        <div className="scripture-eyebrow">
          {isPt ? 'Ferramentas · Infantil' : 'Tools · Kids'}
        </div>
        <h1 className="page-title">
          {isPt
            ? 'Desenhos e Músicas em Libras'
            : `Stories & Songs in ${meta.name}`}
        </h1>
        <p className="page-lead">
          {isPt ? (
            <>
              Assista a episódios de <strong>Min e as Mãozinhas</strong> e clipes de{' '}
              <strong>3 Palavrinhas em Libras</strong> no mesmo formato da leitura: vídeo
              ao lado do acompanhamento com sinais clicáveis do glossário.
            </>
          ) : (
            <>
              Watch <strong>{seriesCredits.desenhos.name}</strong> stories and{' '}
              <strong>{seriesCredits.musicas.name}</strong> songs in the same split layout
              as the Bible reader: video beside clickable vocabulary from the {meta.name}{' '}
              glossary.
            </>
          )}
        </p>
      </div>

      <div className="glossary-toolbar">
        <div
          className="chips-row"
          role="tablist"
          aria-label={isPt ? 'Tipo de conteúdo infantil' : 'Kids content type'}
        >
          <button
            type="button"
            role="tab"
            className="chip-btn kids-tab-btn"
            aria-selected={category === 'desenhos'}
            aria-pressed={category === 'desenhos'}
            onClick={() => handleCategoryChange('desenhos')}
          >
            <Tv size={14} aria-hidden="true" />
            {isPt
              ? `Desenhos · Min e as Mãozinhas (${cartoonsCount})`
              : `Stories · ${seriesCredits.desenhos.name} (${cartoonsCount})`}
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
            {isPt
              ? `Músicas · 3 Palavrinhas (${songsCount})`
              : `Songs · ${seriesCredits.musicas.name} (${songsCount})`}
          </button>
        </div>
      </div>

      <section
        className="reader-grid kids-split"
        aria-label={isPt ? 'Player e acompanhamento' : 'Player and companion text'}
      >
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
                  {isPt ? 'Abrir no YouTube' : 'Open on YouTube'}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
                <a
                  href={credit.channelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn"
                >
                  {isPt ? 'Mais vídeos da série' : 'More from this series'}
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
                ? isPt
                  ? 'Acompanhamento e sinais da música'
                  : 'Companion words & signs from this song'
                : isPt
                  ? 'Sinais para acompanhar no episódio'
                  : 'Signs to follow in this story'}
            </div>
            <div className="kids-study-lines">
              {activeItem.studyLines.map((line, idx) => (
                <p key={idx} className="kids-study-line">
                  {segmentVerseText(
                    line,
                    undefined,
                    langGlossaryIndex,
                    isPt ? 'pt' : 'en',
                  ).map((seg, sIdx) => {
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
                        title={
                          isPt
                            ? `Ver sinal em Libras para "${seg.text}"`
                            : `View ${meta.name} sign for "${seg.text}"`
                        }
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
                {isPt ? (
                  <>
                    Para respeitar direitos autorais, a letra completa e as legendas
                    oficiais ficam disponíveis diretamente no{' '}
                    <a
                      href={youtubeWatchUrl(activeItem.videoId)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      vídeo oficial no YouTube
                    </a>
                    . Toque nas palavras sublinhadas acima para ver o sinal no glossário.
                  </>
                ) : (
                  <>
                    To respect copyright, full lyrics and official captions stay on the{' '}
                    <a
                      href={youtubeWatchUrl(activeItem.videoId)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      official YouTube video
                    </a>
                    . Tap any underlined word above to view its sign in the glossary.
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      </section>

      <section
        className="kids-list-section"
        aria-label={isPt ? 'Lista de vídeos' : 'Video list'}
      >
        <h2 className="kids-list-heading">
          {category === 'desenhos'
            ? isPt
              ? 'Episódios de Min e as Mãozinhas'
              : `${seriesCredits.desenhos.name} episodes`
            : isPt
              ? 'Clipes e volumes de 3 Palavrinhas em Libras'
              : `${seriesCredits.musicas.name} songs`}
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
        signLang={signLang}
        onClose={() => setDialogWord(null)}
      />
    </div>
  );
}
