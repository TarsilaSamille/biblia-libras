import { ChevronDown, Download, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { navLabels } from '../lib/i18n';
import {
  ENABLED_SIGN_LANGS,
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
  const t = navLabels(signLang);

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
            aria-label={`Scriptorium ${activeMeta.name} — ${signLang === 'libras' ? 'início' : 'home'}`}
          >
            <img src="/brand-light.png" alt="" className="brand-mark brand-mark-light" width={38} height={38} />
            <img src="/brand-dark.png" alt="" className="brand-mark brand-mark-dark" width={38} height={38} />
            <span className="brand-word">SCRIPTORIUM</span>
          </a>
          {ENABLED_SIGN_LANGS.length > 1 ? (
            <div className="sign-lang-picker">
              <button
                type="button"
                className="brand-pill sign-lang-btn"
                aria-expanded={langMenuOpen}
                aria-haspopup="menu"
                onClick={() => setLangMenuOpen((v) => !v)}
                title={t.pickSignLang}
              >
                {activeMeta.shortLabel}
                <ChevronDown size={11} aria-hidden="true" />
              </button>
              {langMenuOpen && (
                <div className="sign-lang-menu" role="menu" onMouseLeave={() => setLangMenuOpen(false)}>
                  {ENABLED_SIGN_LANGS.map((id) => {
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
                          {isActive ? ` · ${t.activeTag}` : ''}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : (
            <span className="brand-pill">{activeMeta.shortLabel}</span>
          )}
        </div>

        <div className="topbar-tools">
          {canInstall && onInstall && (
            <button
              type="button"
              className="install-btn"
              onClick={onInstall}
              aria-label={t.installAria}
              title={t.install}
            >
              <Download size={14} aria-hidden="true" />
              <span className="install-label">{t.install}</span>
            </button>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={onFontDecrease}
            aria-label={t.fontDecreaseAria}
            title={t.fontDecrease}
          >
            A−
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onFontIncrease}
            aria-label={t.fontIncreaseAria}
            title={t.fontIncrease}
          >
            A+
          </button>
          <button
            type="button"
            className="icon-btn theme-toggle"
            onClick={onToggleTheme}
            aria-label={t.themeToggleAria}
            title={t.themeToggle}
          >
            <span className="icon-moon" aria-hidden="true">
              <Moon size={16} />
            </span>
            <span className="icon-sun" aria-hidden="true">
              <Sun size={16} />
            </span>
            <span className="sr-only">{t.themeToggleAria}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
