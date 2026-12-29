import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, CheckCircle2, Clock, ExternalLink, RotateCcw, X, ZoomIn } from 'lucide-react';
import {
  formatTimestamp,
  glossarySourceDisplayName,
  normalizeSearchText,
  youtubeEmbedUrl,
  youtubeWatchUrl,
  type GlossaryTermEntry,
} from '../lib/catalog';
import {
  getSignStatus,
  recordViewedSign,
  setSignStatus,
} from '../lib/savedSigns';
import {
  fetchConceptPictogram,
  getCachedConceptPictogram,
  type ConceptPictogram,
} from '../lib/conceptImage';
import { SIGN_LANG_META, type SignLang } from '../lib/signLanguage';

interface WordSignDialogProps {
  open: boolean;
  clickedWord: string;
  entries: GlossaryTermEntry[];
  signLang?: SignLang;
  onClose: () => void;
}

/**
 * Modal nativo <dialog> para exibir um sinal isolado em Libras (ou recorte start/end)
 * ao clicar em uma palavra destacada no texto ou no glossário A–Z.
 */
export function WordSignDialog({
  open,
  clickedWord,
  entries,
  signLang = 'libras',
  onClose,
}: WordSignDialogProps) {
  const isPt = signLang === 'libras';
  const langMeta = SIGN_LANG_META[signLang];
  const arasaacLocale = langMeta.arasaacLocale;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const [favTick, setFavTick] = useState(0);
  const [pictogram, setPictogram] = useState<ConceptPictogram | null>(null);
  const [pictogramZoom, setPictogramZoom] = useState(false);
  const titleId = 'word-sign-dialog-title';

  // Prioriza sinais individuais exatos antes de vídeos de pares de antônimos ("Maior / Menor")
  const sortedEntries = useMemo(() => {
    const clickedNorm = normalizeSearchText(clickedWord);
    const score = (e: GlossaryTermEntry) => {
      const isPair = e.term.includes(' / ') || e.context?.includes('Antônimos');
      const termNorm = normalizeSearchText(e.term);
      if (!isPair && termNorm === clickedNorm) return 0;
      if (!isPair) return 1;
      return 2;
    };
    return [...entries].sort((a, b) => score(a) - score(b));
  }, [entries, clickedWord]);

  useEffect(() => {
    setSelectedIndex(0);
    setReplayKey(0);
    setPictogramZoom(false);
  }, [clickedWord, entries]);

  useEffect(() => {
    if (!open || !sortedEntries[selectedIndex]) return;
    const item = sortedEntries[selectedIndex];
    recordViewedSign({
      id: item.id,
      term: item.term,
      videoId: item.videoId,
      videoUrl: item.videoUrl,
      source: item.source,
      context: item.context,
      startSeconds: item.startSeconds,
      endSeconds: item.endSeconds,
    });
  }, [open, sortedEntries, selectedIndex]);

  const active = sortedEntries[selectedIndex] ?? sortedEntries[0] ?? null;

  useEffect(() => {
    if (!open || !active) {
      setPictogram(null);
      setPictogramZoom(false);
      return;
    }
    const isPair = active.term.includes(' / ');
    const queryTerm = isPair && clickedWord ? clickedWord : active.term || clickedWord;
    const cached = getCachedConceptPictogram(queryTerm, arasaacLocale);
    if (cached !== undefined) {
      setPictogram(cached);
      return;
    }
    setPictogram(null);
    const controller = new AbortController();
    void fetchConceptPictogram(queryTerm, controller.signal, arasaacLocale).then((result) => {
      if (!controller.signal.aborted) {
        setPictogram(result);
      }
    });
    return () => controller.abort();
  }, [open, active, clickedWord, arasaacLocale]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && active) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, active]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };
    dialog.addEventListener('close', handleClose);

    // Fallback de clique fora (light dismiss) para navegadores sem suporte a closedby
    let removeFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
      removeFallback = () => {
        dialog.removeEventListener('pointerdown', onDown);
        dialog.removeEventListener('pointerup', onUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      removeFallback?.();
    };
  }, [onClose]);

  const hasClipRange =
    active !== null &&
    (active.startSeconds !== undefined || active.endSeconds !== undefined);

  const timeLabel = (() => {
    if (!active || !hasClipRange) return null;
    if (active.startSeconds !== undefined && active.endSeconds !== undefined) {
      return `${formatTimestamp(active.startSeconds)} – ${formatTimestamp(active.endSeconds)}`;
    }
    if (active.startSeconds !== undefined) {
      return isPt
        ? `a partir de ${formatTimestamp(active.startSeconds)}`
        : `from ${formatTimestamp(active.startSeconds)}`;
    }
    return null;
  })();

  const isDirectVideo = Boolean(active?.videoUrl);

  const sourceLabel = !active
    ? ''
    : isPt
      ? active.source === 'clip'
        ? 'Recorte de vídeo em Libras'
        : active.source === 'signbank-ufsc'
          ? 'Libras Signbank · UFSC (CC BY-NC-SA 4.0)'
          : active.source === 'ufv-capes'
            ? 'Dicionário Libras · CEAD/UFV / CAPES (CC BY-NC-SA)'
            : 'Glossário em Libras · Bíblia TPS / Kophós'
      : active.source === 'clip'
        ? `${langMeta.name} video clip`
        : glossarySourceDisplayName(active.source);

  const displayWord = clickedWord || active?.term;

  return (
    <dialog
      ref={dialogRef}
      className="video-dialog"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-head">
        <div className="dialog-head-main">
          {pictogram && (
            <button
              type="button"
              className="dialog-concept-wrap dialog-concept-btn"
              onClick={() => setPictogramZoom(true)}
              aria-label={isPt ? `Ampliar imagem de ${displayWord}` : `Enlarge image of ${displayWord}`}
              title={
                isPt
                  ? `Clique para ampliar (${pictogram.keyword} · ARASAAC)`
                  : `Click to enlarge (${pictogram.keyword} · ARASAAC)`
              }
            >
              <img
                src={pictogram.url}
                alt={
                  isPt
                    ? `Imagem representando: ${displayWord}`
                    : `Image representing: ${displayWord}`
                }
                className="dialog-concept-img"
                width={56}
                height={56}
                loading="eager"
              />
              <span className="dialog-concept-zoom-icon" aria-hidden="true">
                <ZoomIn size={11} />
              </span>
            </button>
          )}
          <div className="dialog-head-text">
            <h1 id={titleId} className="dialog-title">
              {active?.term ?? clickedWord}
            </h1>
            {(active?.context || timeLabel || sortedEntries.length > 1) && (
              <div className="dialog-subtitle-row">
                {active?.context && <span>{active.context}</span>}
                {sortedEntries.length > 1 && (
                  <span className="variants-count-hint">
                    {isPt
                      ? `${sortedEntries.length} variantes · arraste`
                      : `${sortedEntries.length} variants · scroll`}
                  </span>
                )}
                {timeLabel && (
                  <span className="clip-time-badge">
                    <Clock size={12} aria-hidden="true" />
                    {timeLabel}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label={isPt ? 'Fechar sinal' : 'Close sign'}
          autoFocus
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {sortedEntries.length > 1 && (
        <div
          className="word-variants-bar"
          role="group"
          aria-label={isPt ? 'Variantes deste sinal' : 'Variants of this sign'}
        >
          {sortedEntries.map((entry, idx) => (
            <button
              key={entry.id}
              type="button"
              className="chip-btn"
              aria-pressed={idx === selectedIndex}
              onClick={() => {
                setSelectedIndex(idx);
                setReplayKey((k) => k + 1);
              }}
            >
              {entry.term}
              {entry.context ? ` · ${entry.context}` : ''}
              {entry.startSeconds !== undefined
                ? ` (${formatTimestamp(entry.startSeconds)})`
                : ''}
            </button>
          ))}
        </div>
      )}

      <div className="video-frame-wrap">
        {open && active && isDirectVideo && active.videoUrl ? (
          <video
            key={`${active.id}-${replayKey}`}
            className="video-frame"
            src={active.videoUrl}
            controls
            autoPlay
            loop
            playsInline
            preload="metadata"
            aria-label={
              isPt
                ? `Sinal em Libras: ${active.term}${active.context ? ` (${active.context})` : ''}`
                : `${langMeta.name} sign: ${active.term}${active.context ? ` (${active.context})` : ''}`
            }
          />
        ) : (
          open &&
          active && (
            <iframe
              key={`${active.id}-${replayKey}`}
              className="video-frame"
              src={youtubeEmbedUrl(active.videoId, {
                startSeconds: active.startSeconds,
                endSeconds: active.endSeconds,
                autoplay: true,
              })}
              title={
                isPt
                  ? `Sinal em Libras: ${active.term}${active.context ? ` (${active.context})` : ''}`
                  : `${langMeta.name} sign: ${active.term}${active.context ? ` (${active.context})` : ''}`
              }
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          )
        )}
      </div>

      <div className="dialog-foot">
        <span className="dialog-source">
          {sourceLabel}
          {pictogram
            ? isPt
              ? ' · Pictograma: ARASAAC (CC BY-NC-SA)'
              : ' · Pictogram: ARASAAC (CC BY-NC-SA)'
            : ''}
        </span>
        <div className="btn-group">
          {active && (() => {
            const currentStatus = favTick >= 0 ? getSignStatus(active.id) : null;
            const baseEntry = {
              id: active.id,
              term: active.term,
              videoId: active.videoId,
              videoUrl: active.videoUrl,
              source: active.source,
              context: active.context,
              startSeconds: active.startSeconds,
              endSeconds: active.endSeconds,
            };
            return (
              <>
                <button
                  type="button"
                  className={`btn btn-learning${currentStatus === 'learning' ? ' is-active' : ''}`}
                  aria-pressed={currentStatus === 'learning'}
                  onClick={() => {
                    setSignStatus(baseEntry, currentStatus === 'learning' ? null : 'learning');
                    setFavTick((t) => t + 1);
                  }}
                  title={
                    isPt
                      ? 'Marcar como aprendendo (sublinhado amaranto)'
                      : 'Mark as learning (amaranth underline)'
                  }
                >
                  <BookOpen size={14} aria-hidden="true" />
                  {isPt ? 'Aprendendo' : 'Learning'}
                </button>
                <button
                  type="button"
                  className={`btn btn-known${currentStatus === 'known' ? ' is-active' : ''}`}
                  aria-pressed={currentStatus === 'known'}
                  onClick={() => {
                    setSignStatus(baseEntry, currentStatus === 'known' ? null : 'known');
                    setFavTick((t) => t + 1);
                  }}
                  title={
                    isPt
                      ? 'Marcar como já sei (sublinhado dourado-alaranjado)'
                      : 'Mark as known (gold underline)'
                  }
                >
                  <CheckCircle2 size={14} aria-hidden="true" />
                  {isPt ? 'Sei' : 'Known'}
                </button>
              </>
            );
          })()}
          {hasClipRange && (
            <button
              type="button"
              className="btn"
              onClick={() => setReplayKey((k) => k + 1)}
            >
              <RotateCcw size={14} aria-hidden="true" />
              {isPt ? 'Repetir sinal' : 'Replay sign'}
            </button>
          )}
          {active && (
            <a
              href={
                isDirectVideo && active.videoUrl
                  ? active.videoUrl
                  : youtubeWatchUrl(active.videoId, active.startSeconds)
              }
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
            >
              {isDirectVideo ? (isPt ? 'Abrir vídeo' : 'Open video') : 'YouTube'}
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
      {pictogramZoom && pictogram && (
        <div
          className="dialog-concept-lightbox"
          role="dialog"
          aria-label={
            isPt
              ? `Imagem ampliada de ${displayWord}`
              : `Enlarged image of ${displayWord}`
          }
          onClick={() => setPictogramZoom(false)}
        >
          <div
            className="dialog-concept-lightbox-card"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={`https://static.arasaac.org/pictograms/${pictogram.id}/${pictogram.id}_500.png`}
              alt={
                isPt
                  ? `Imagem ampliada representando: ${displayWord}`
                  : `Enlarged image representing: ${displayWord}`
              }
              className="dialog-concept-lightbox-img"
            />
            <div className="dialog-concept-lightbox-foot">
              <span>
                <strong>{displayWord}</strong> · ARASAAC (CC BY-NC-SA)
              </span>
              <button
                type="button"
                className="btn"
                onClick={() => setPictogramZoom(false)}
              >
                <X size={14} aria-hidden="true" />
                {isPt ? 'Fechar imagem' : 'Close image'}
              </button>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
