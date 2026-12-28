import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, Moon, Sun, ExternalLink } from 'lucide-react';

export type AppRoute = '/' | '/glossario' | '/curso' | '/infantil' | '/sobre';

interface HeaderProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onToggleTheme: () => void;
  onFontDecrease: () => void;
  onFontIncrease: () => void;
  canInstall?: boolean;
  onInstall?: () => void;
}

export function Header({
  route,
  onNavigate,
  onToggleTheme,
  onFontDecrease,
  onFontIncrease,
  canInstall = false,
  onInstall,
}: HeaderProps) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isToolsRoute =
    route === '/glossario' || route === '/curso' || route === '/infantil';

  useEffect(() => {
    if (!toolsOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setToolsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setToolsOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [toolsOpen]);

  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setToolsOpen(false);
    onNavigate(target);
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a
          href="/"
          className="brand"
          onClick={(e) => go(e, '/')}
          aria-label="Scriptorium Libras — início"
        >
          <img src="/brand-light.png" alt="" className="brand-mark brand-mark-light" width={28} height={28} />
          <img src="/brand-dark.png" alt="" className="brand-mark brand-mark-dark" width={28} height={28} />
          <span className="brand-word">SCRIPTORIUM</span>
          <span className="brand-pill">LIBRAS</span>
        </a>

        <nav className="nav-links" aria-label="Navegação principal">
          <a
            href="/"
            className="nav-link"
            aria-current={route === '/' ? 'page' : undefined}
            onClick={(e) => go(e, '/')}
          >
            Leitura
          </a>
          <div className="nav-dropdown" ref={dropdownRef}>
            <button
              type="button"
              className="nav-link nav-dropdown-trigger"
              aria-expanded={toolsOpen}
              aria-haspopup="menu"
              data-active={isToolsRoute ? 'true' : undefined}
              onClick={() => setToolsOpen((open) => !open)}
            >
              Ferramentas
              <ChevronDown
                size={13}
                aria-hidden="true"
                className={toolsOpen ? 'is-open' : undefined}
              />
            </button>
            {toolsOpen && (
              <div className="nav-dropdown-menu" role="menu" aria-label="Ferramentas">
                <a
                  href="/glossario"
                  role="menuitem"
                  className="nav-dropdown-item"
                  aria-current={route === '/glossario' ? 'page' : undefined}
                  onClick={(e) => go(e, '/glossario')}
                >
                  <strong>Glossário</strong>
                  <span>Sinais A–Z e por capítulo</span>
                </a>
                <a
                  href="/curso"
                  role="menuitem"
                  className="nav-dropdown-item"
                  aria-current={route === '/curso' ? 'page' : undefined}
                  onClick={(e) => go(e, '/curso')}
                >
                  <strong>Curso de Libras</strong>
                  <span>Trilha guiada com progresso local</span>
                </a>
                <a
                  href="/infantil"
                  role="menuitem"
                  className="nav-dropdown-item"
                  aria-current={route === '/infantil' ? 'page' : undefined}
                  onClick={(e) => go(e, '/infantil')}
                >
                  <strong>Desenhos e Músicas</strong>
                  <span>Min e as Mãozinhas · 3 Palavrinhas</span>
                </a>
              </div>
            )}
          </div>
          <a
            href="/sobre"
            className="nav-link"
            aria-current={route === '/sobre' ? 'page' : undefined}
            onClick={(e) => go(e, '/sobre')}
          >
            Sobre
          </a>
          <a
            href="https://scriptorium.fun"
            className="nav-link nav-ext"
            target="_blank"
            rel="noopener noreferrer"
          >
            Scriptorium
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </nav>

        <div className="topbar-tools">
          {canInstall && onInstall && (
            <button
              type="button"
              className="install-btn"
              onClick={onInstall}
              aria-label="Instalar aplicativo Scriptorium Libras"
              title="Instalar aplicativo"
            >
              <Download size={14} aria-hidden="true" />
              <span>Instalar</span>
            </button>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={onFontDecrease}
            aria-label="Diminuir tamanho do texto bíblico"
            title="Diminuir fonte"
          >
            A−
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onFontIncrease}
            aria-label="Aumentar tamanho do texto bíblico"
            title="Aumentar fonte"
          >
            A+
          </button>
          <button
            type="button"
            className="icon-btn theme-toggle"
            onClick={onToggleTheme}
            aria-label="Alternar tema claro e escuro"
            title="Alternar tema"
          >
            <span className="icon-moon" aria-hidden="true">
              <Moon size={16} />
            </span>
            <span className="icon-sun" aria-hidden="true">
              <Sun size={16} />
            </span>
            <span className="sr-only">Alternar tema claro e escuro</span>
          </button>
        </div>
      </div>
    </header>
  );
}
