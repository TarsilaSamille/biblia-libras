import { useEffect, useRef } from 'react';
import { ExternalLink, Hand, X } from 'lucide-react';
import { SIGN_LANG_META, type SignLang } from '../lib/signLanguage';

interface DatilologiaDialogProps {
  open: boolean;
  word: string;
  signLang?: SignLang;
  onClose: () => void;
}

function splitLetters(word: string): string[] {
  return word
    .normalize('NFC')
    .replace(/[^\p{L}]/gu, '')
    .toUpperCase()
    .split('');
}

function librasGlyphChar(letter: string): string {
  if (letter === 'Ç' || letter === 'ç') return 'Ç';
  return letter
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

function latinLetterSlug(letter: string): string {
  return letter
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function DatilologiaDialog({
  open,
  word,
  signLang = 'libras',
  onClose,
}: DatilologiaDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isPt = signLang === 'libras';
  const langName = SIGN_LANG_META[signLang].name;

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
    signLang === 'libras'
      ? 'https://www.youtube.com/results?search_query=alfabeto+manual+em+libras+datilologia'
      : signLang === 'asl'
        ? 'https://www.youtube.com/results?search_query=asl+manual+alphabet+fingerspelling'
        : 'https://www.youtube.com/results?search_query=bsl+two+handed+alphabet+fingerspelling';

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
          {isPt ? `Soletração em Libras: ${word}` : `${langName} Fingerspelling: ${word}`}
        </h1>
        <button
          type="button"
          className="icon-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label={isPt ? 'Fechar' : 'Close'}
          autoFocus
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="datilologia-body">
        <p className="datilologia-note">
          {isPt ? (
            <>
              Este nome próprio raro ainda não tem um sinal individual catalogado. Em Libras,
              nomes assim são normalmente expressos por <strong>datilologia (alfabeto manual)</strong>:
            </>
          ) : (
            <>
              This rare proper name does not yet have an individual cataloged sign. In {langName},
              names like this are typically expressed using <strong>fingerspelling (manual alphabet)</strong>:
            </>
          )}
        </p>

        <div
          className="datilologia-letters"
          aria-label={isPt ? `Letras de ${word}` : `Letters of ${word}`}
        >
          {letters.map((ch, idx) => (
            <span key={`${ch}-${idx}`} className="basics-practice-card">
              {signLang === 'libras' ? (
                <span className="libras-glyph is-tile" aria-hidden="true">
                  {librasGlyphChar(ch)}
                </span>
              ) : (
                <img
                  src={`/alphabet/${signLang}/${latinLetterSlug(ch)}.svg`}
                  alt=""
                  className="basics-practice-hand"
                  width={52}
                  height={52}
                />
              )}
              <span className="basics-practice-glyph">{ch}</span>
            </span>
          ))}
        </div>

        <div className="datilologia-actions">
          <a
            href={alphabetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary"
          >
            {isPt ? 'Ver alfabeto manual no YouTube' : 'Watch manual alphabet on YouTube'}
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        </div>
      </div>
    </dialog>
  );
}
