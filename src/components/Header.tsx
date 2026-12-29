import { ChevronDown, Download, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import {
  SIGN_LANG_META,
  setSignLang,
  type SignLang,
} from '../lib/signLanguage';

export type AppRoute =
  | '/'
  | '/ferramentas'
  | '/basico'
  | '/praticar'
  | '/glossario'
  | '/curso'
  | '/infantil'
  | '/sobre';

interface HeaderProps {
  route: AppRoute;
  signLang: SignLang;
  onNavigate: (route: AppRoute) => void;
  onToggleTheme: () => void;
  onFontDecrease: () => void;
  onFontIncrease: () => void;
  canInstall?: boolean;
  onInstall?: () => void;
}

export function Header({
  signLang,
  onNavigate,
  onToggleTheme,
  onFontDecrease,
  onFontIncrease,
  canInstall = false,
  onInstall,
}: HeaderProps) {
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const activeMeta = SIGN_LANG_META[signLang];

  const go = (e: React.MouseEvent<HTMLAnchorElement>, target: AppRoute) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(target);
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-group">
          <a
            href="/"
            className="brand"
            onClick={(e) => go(e, '/')}
            aria-label="Scriptorium Libras — início"
          >
            <img src="/brand-light.png" alt="" className="brand-mark brand-mark-light" width={38} height={38} />
            <img src="/brand-dark.png" alt="" className="brand-mark brand-mark-dark" width={38} height={38} />
            <span className="brand-word">SCRIPTORIUM</span>
          </a>
          <div className="sign-lang-picker">
            <button
              type="button"
              className="brand-pill sign-lang-btn"
              aria-expanded={langMenuOpen}
              aria-haspopup="menu"
              onClick={() => setLangMenuOpen((v) => !v)}
              title="Selecionar língua de sinais (Libras, ASL, BSL)"
            >
              {activeMeta.shortLabel}
              <ChevronDown size={11} aria-hidden="true" />
            </button>
            {langMenuOpen && (
              <div className="sign-lang-menu" role="menu" onMouseLeave={() => setLangMenuOpen(false)}>
                {(['libras', 'asl', 'bsl'] as const).map((id) => {
                  const m = SIGN_LANG_META[id];
                  const isActive = signLang === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="menuitem"
                      className={`sign-lang-item${isActive ? ' is-active' : ''}`}
                      onClick={() => {
                        setSignLang(id);
                        setLangMenuOpen(false);
                      }}
                    >
                      <strong>{m.name}</strong>
                      <span>
                        {m.region}
                        {isActive ? ' · ativo' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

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
