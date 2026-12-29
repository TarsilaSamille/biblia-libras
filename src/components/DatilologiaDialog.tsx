import { useEffect, useRef } from 'react';
import { ExternalLink, Hand, X } from 'lucide-react';

interface DatilologiaDialogProps {
  open: boolean;
  word: string;
  onClose: () => void;
}

function splitLetters(word: string): string[] {
  return word
    .normalize('NFC')
    .replace(/[^\p{L}]/gu, '')
    .toUpperCase()
    .split('');
}

function letterHandSvg(letter: string): string | null {
  const base = letter
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  return /^[a-z]$/.test(base) ? `/alphabet/${base}.svg` : null;
}

export function DatilologiaDialog({ open, word, onClose }: DatilologiaDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && word) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open, word]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const letters = splitLetters(word);
  const alphabetUrl =
    'https://www.youtube.com/results?search_query=alfabeto+manual+em+libras+datilologia';

  return (
    <dialog
      ref={dialogRef}
      className="video-dialog datilologia-dialog"
      aria-labelledby="datilologia-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-head">
        <h1 id="datilologia-title" className="dialog-title">
          <Hand size={17} aria-hidden="true" style={{ marginRight: 6, verticalAlign: '-3px' }} />
          Soletração em Libras: {word}
        </h1>
        <button
          type="button"
          className="icon-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Fechar"
          autoFocus
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="datilologia-body">
        <p className="datilologia-note">
          Este nome próprio raro ainda não tem um sinal individual catalogado. Em Libras,
          nomes assim são normalmente expressos por <strong>datilologia (alfabeto manual)</strong>:
        </p>

        <div className="datilologia-letters" aria-label={`Letras de ${word}`}>
          {letters.map((ch, idx) => {
            const svg = letterHandSvg(ch);
            return (
              <span key={`${ch}-${idx}`} className="basics-practice-card">
                {svg && (
                  <img
                    src={svg}
                    alt=""
                    className="basics-practice-hand"
                    width={46}
                    height={46}
                    aria-hidden="true"
                  />
                )}
                <span className="basics-practice-glyph">{ch}</span>
              </span>
            );
          })}
        </div>

        <div className="datilologia-actions">
          <a
            href={alphabetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            Ver alfabeto manual no YouTube
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </dialog>
  );
}
