import { BookOpen, ExternalLink, Info, LayoutGrid } from 'lucide-react';
import type { AppRoute } from './Header';

interface MobileBottomNavProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function MobileBottomNav({ route, onNavigate }: MobileBottomNavProps) {
  const isToolsActive =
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
    <nav className="mobile-bottom-nav" aria-label="Navegação inferior">
      <a
        href="/"
        className="mobile-nav-item"
        aria-current={route === '/' ? 'page' : undefined}
        onClick={(e) => go(e, '/')}
      >
        <BookOpen size={20} aria-hidden="true" />
        <span>Leitura</span>
      </a>
      <a
        href="/ferramentas"
        className="mobile-nav-item"
        aria-current={isToolsActive ? 'page' : undefined}
        onClick={(e) => go(e, '/ferramentas')}
      >
        <LayoutGrid size={20} aria-hidden="true" />
        <span>Ferramentas</span>
      </a>
      <a
        href="/sobre"
        className="mobile-nav-item"
        aria-current={route === '/sobre' ? 'page' : undefined}
        onClick={(e) => go(e, '/sobre')}
      >
        <Info size={20} aria-hidden="true" />
        <span>Sobre</span>
      </a>
      <a
        href="https://scriptorium.fun"
        className="mobile-nav-item"
        target="_blank"
        rel="noopener noreferrer"
      >
        <ExternalLink size={20} aria-hidden="true" />
        <span>Scriptorium</span>
      </a>
    </nav>
  );
}
