import { useEffect, useRef } from 'react';
import { Monitor, Share, Smartphone, X } from 'lucide-react';

interface InstallDialogProps {
  open: boolean;
  onClose: () => void;
}

export function InstallDialog({ open, onClose }: InstallDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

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
          Instalar Scriptorium Libras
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

      <div className="install-dialog-body">
        <p className="install-dialog-lead">
          Adicione o <strong>Scriptorium Libras</strong> à tela inicial para abrir como
          aplicativo e ler a Bíblia mais rápido mesmo com conexão instável.
        </p>

        <div className="install-steps-list">
          <div className="install-step-card">
            <div className="install-step-head">
              <Share size={16} aria-hidden="true" />
              <strong>iPhone / iPad (Safari)</strong>
            </div>
            <p>
              Toque em <strong>Compartilhar</strong> na barra inferior e escolha{' '}
              <strong>Adicionar à Tela de Início</strong>.
            </p>
          </div>

          <div className="install-step-card">
            <div className="install-step-head">
              <Smartphone size={16} aria-hidden="true" />
              <strong>Android (Chrome)</strong>
            </div>
            <p>
              Toque no menu <strong>⋮</strong> no canto superior e selecione{' '}
              <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong>.
            </p>
          </div>

          <div className="install-step-card">
            <div className="install-step-head">
              <Monitor size={16} aria-hidden="true" />
              <strong>Computador (Chrome / Edge / Safari)</strong>
            </div>
            <p>
              Clique no ícone de instalação na barra de endereços (ou em{' '}
              <strong>Arquivo → Adicionar ao Dock</strong> no Safari).
            </p>
          </div>
        </div>
      </div>
    </dialog>
  );
}
