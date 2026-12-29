import { Download, Moon, Sun, ExternalLink } from 'lucide-react';

export type AppRoute = '/' | '/ferramentas' | '/glossario' | '/curso' | '/infantil' | '/sobre';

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
  const isToolsRoute =
    route === '/ferramentas' ||
    route === '/glossario' ||
    route === '/curso' ||
    route === '/infantil';

  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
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
          <a
            href="/ferramentas"
            className="nav-link"
            aria-current={isToolsRoute ? 'page' : undefined}
            onClick={(e) => go(e, '/ferramentas')}
          >
            Ferramentas
          </a>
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
              <span className="install-label">Instalar</span>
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
