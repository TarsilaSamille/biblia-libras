import {
  BookMarked,
  BookOpen,
  ExternalLink,
  GraduationCap,
  Hand,
  Info,
  LayoutGrid,
  Music,
  Sparkles,
} from 'lucide-react';
import type { AppRoute } from './Header';

interface DesktopSidebarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function DesktopSidebar({ route, onNavigate }: DesktopSidebarProps) {
  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(target);
  };

  return (
    <aside className="desktop-sidebar" aria-label="Navegação lateral">
      <div className="sidebar-group">
        <a
          href="/"
          className="sidebar-link"
          aria-current={route === '/' ? 'page' : undefined}
          onClick={(e) => go(e, '/')}
        >
          <BookOpen size={17} aria-hidden="true" />
          <span>Leitura</span>
        </a>
      </div>

      <div className="sidebar-group">
        <a
          href="/ferramentas"
          className="sidebar-link sidebar-heading-link"
          aria-current={route === '/ferramentas' ? 'page' : undefined}
          onClick={(e) => go(e, '/ferramentas')}
        >
          <LayoutGrid size={17} aria-hidden="true" />
          <span>Ferramentas</span>
        </a>
        <div className="sidebar-sublinks">
          <a
            href="/basico"
            className="sidebar-link sidebar-sublink"
            aria-current={route === '/basico' ? 'page' : undefined}
            onClick={(e) => go(e, '/basico')}
          >
            <Hand size={15} aria-hidden="true" />
            <span>Alfabeto e Sinais</span>
          </a>
          <a
            href="/praticar"
            className="sidebar-link sidebar-sublink"
            aria-current={route === '/praticar' ? 'page' : undefined}
            onClick={(e) => go(e, '/praticar')}
          >
            <Sparkles size={15} aria-hidden="true" />
            <span>Quiz de Sinais</span>
          </a>
          <a
            href="/glossario"
            className="sidebar-link sidebar-sublink"
            aria-current={route === '/glossario' ? 'page' : undefined}
            onClick={(e) => go(e, '/glossario')}
          >
            <BookMarked size={15} aria-hidden="true" />
            <span>Glossário</span>
          </a>
          <a
            href="/curso"
            className="sidebar-link sidebar-sublink"
            aria-current={route === '/curso' ? 'page' : undefined}
            onClick={(e) => go(e, '/curso')}
          >
            <GraduationCap size={15} aria-hidden="true" />
            <span>Curso de Libras</span>
          </a>
          <a
            href="/infantil"
            className="sidebar-link sidebar-sublink"
            aria-current={route === '/infantil' ? 'page' : undefined}
            onClick={(e) => go(e, '/infantil')}
          >
            <Music size={15} aria-hidden="true" />
            <span>Desenhos e Músicas</span>
          </a>
        </div>
      </div>

      <div className="sidebar-group sidebar-group-bottom">
        <a
          href="/sobre"
          className="sidebar-link"
          aria-current={route === '/sobre' ? 'page' : undefined}
          onClick={(e) => go(e, '/sobre')}
        >
          <Info size={17} aria-hidden="true" />
          <span>Sobre</span>
        </a>
        <a
          href="https://scriptorium.fun"
          className="sidebar-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink size={17} aria-hidden="true" />
          <span>Scriptorium</span>
        </a>
      </div>
    </aside>
  );
}
