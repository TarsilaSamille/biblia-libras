import { useEffect, useRef } from 'react';
import { Monitor, Share, Smartphone, X } from 'lucide-react';
import { SIGN_LANG_META, type SignLang } from '../lib/signLanguage';

interface InstallDialogProps {
  open: boolean;
  signLang: SignLang;
  onClose: () => void;
}

export function InstallDialog({ open, signLang, onClose }: InstallDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const isPt = signLang === 'libras';
  const appName = `Scriptorium ${SIGN_LANG_META[signLang].name}`;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="video-dialog install-dialog"
      aria-labelledby="install-dialog-title"
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-head">
        <h1 id="install-dialog-title" className="dialog-title">
          {isPt ? 'Instalar Scriptorium Libras' : `Install ${appName}`}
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

      <div className="install-dialog-body">
        <p className="install-dialog-lead">
          {isPt ? (
            <>
              Adicione o <strong>Scriptorium Libras</strong> à tela inicial para abrir como
              aplicativo e ler a Bíblia mais rápido mesmo com conexão instável.
            </>
          ) : (
            <>
              Add <strong>{appName}</strong> to your home screen to open it like an app and
              read the Bible faster even on unstable connections.
            </>
          )}
        </p>

        <div className="install-steps-list">
          <div className="install-step-card">
            <div className="install-step-head">
              <Share size={16} aria-hidden="true" />
              <strong>iPhone / iPad (Safari)</strong>
            </div>
            <p>
              {isPt ? (
                <>
                  Toque em <strong>Compartilhar</strong> na barra inferior e escolha{' '}
                  <strong>Adicionar à Tela de Início</strong>.
                </>
              ) : (
                <>
                  Tap <strong>Share</strong> in the bottom bar and choose{' '}
                  <strong>Add to Home Screen</strong>.
                </>
              )}
            </p>
          </div>

          <div className="install-step-card">
            <div className="install-step-head">
              <Smartphone size={16} aria-hidden="true" />
              <strong>Android (Chrome)</strong>
            </div>
            <p>
              {isPt ? (
                <>
                  Toque no menu <strong>⋮</strong> no canto superior e selecione{' '}
                  <strong>Instalar aplicativo</strong> ou{' '}
                  <strong>Adicionar à tela inicial</strong>.
                </>
              ) : (
                <>
                  Tap the <strong>⋮</strong> menu in the top corner and select{' '}
                  <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                </>
              )}
            </p>
          </div>

          <div className="install-step-card">
            <div className="install-step-head">
              <Monitor size={16} aria-hidden="true" />
              <strong>{isPt ? 'Computador (Chrome / Edge / Safari)' : 'Desktop (Chrome / Edge / Safari)'}</strong>
            </div>
            <p>
              {isPt ? (
                <>
                  Clique no ícone de instalação na barra de endereços (ou em{' '}
                  <strong>Arquivo → Adicionar ao Dock</strong> no Safari).
                </>
              ) : (
                <>
                  Click the install icon in the address bar (or{' '}
                  <strong>File → Add to Dock</strong> in Safari).
                </>
              )}
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
