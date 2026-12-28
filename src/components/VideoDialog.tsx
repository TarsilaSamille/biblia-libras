import { useEffect, useRef } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { youtubeEmbedUrl, youtubeWatchUrl } from '../lib/catalog';

interface VideoDialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  videoId: string | null;
  onClose: () => void;
}

/**
 * Modal nativo <dialog> acessível seguindo Modern Web Guidance:
 * - showModal() para foco contido, camada superior e suporte a Esc / voltar.
 * - closedby="any" com fallback pointerdown/pointerup para Safari.
 * - Sem role="dialog" nem aria-modal redundantes.
 */
export function VideoDialog({ open, title, subtitle, videoId, onClose }: VideoDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = 'video-dialog-title';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && videoId) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, videoId]);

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
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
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

  return (
    <dialog
      ref={dialogRef}
      className="video-dialog"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-head">
        <h1 id={titleId} className="dialog-title">
          {title}
        </h1>
        <button
          type="button"
          className="icon-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Fechar vídeo"
          autoFocus
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="video-frame-wrap">
        {open && videoId && (
          <iframe
            className="video-frame"
            src={youtubeEmbedUrl(videoId)}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        )}
      </div>

      <div className="dialog-foot">
        <span>{subtitle ?? 'Vídeo em Libras no YouTube'}</span>
        {videoId && (
          <a
            href={youtubeWatchUrl(videoId)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn"
          >
            Abrir no YouTube
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>
    </dialog>
  );
}
