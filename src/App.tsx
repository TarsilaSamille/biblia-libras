import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Header, type AppRoute } from './components/Header';
import { DesktopSidebar } from './components/DesktopSidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { InstallDialog } from './components/InstallDialog';
import { ReaderPage } from './pages/ReaderPage';
import { listenSchemeStorage, toggleColorScheme } from './lib/theme';
import {
  SIGN_LANG_EVENT,
  getSignLang,
  type SignLang,
} from './lib/signLanguage';

const IntlExperience = lazy(() =>
  import('./components/IntlExperience').then((m) => ({ default: m.IntlExperience })),
);

const ToolsPage = lazy(() =>
  import('./pages/ToolsPage').then((m) => ({ default: m.ToolsPage })),
);
const BasicsPage = lazy(() =>
  import('./pages/BasicsPage').then((m) => ({ default: m.BasicsPage })),
);
const PracticePage = lazy(() =>
  import('./pages/PracticePage').then((m) => ({ default: m.PracticePage })),
);
const GlossaryPage = lazy(() =>
  import('./pages/GlossaryPage').then((m) => ({ default: m.GlossaryPage })),
);
const CoursePage = lazy(() =>
  import('./pages/CoursePage').then((m) => ({ default: m.CoursePage })),
);
const KidsPage = lazy(() =>
  import('./pages/KidsPage').then((m) => ({ default: m.KidsPage })),
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
);

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function normalizeRoute(pathname: string): AppRoute {
  if (pathname.startsWith('/ferramentas') || pathname.startsWith('/tools')) {
    return '/ferramentas';
  }
  if (
    pathname.startsWith('/basico') ||
    pathname.startsWith('/alfabeto') ||
    pathname.startsWith('/sinais-simples')
  ) {
    return '/basico';
  }
  if (pathname.startsWith('/praticar') || pathname.startsWith('/quiz')) {
    return '/praticar';
  }
  if (pathname.startsWith('/glossario')) return '/glossario';
  if (pathname.startsWith('/curso')) return '/curso';
  if (
    pathname.startsWith('/infantil') ||
    pathname.startsWith('/desenhos') ||
    pathname.startsWith('/musicas')
  ) {
    return '/infantil';
  }
  if (pathname.startsWith('/sobre') || pathname.startsWith('/about')) return '/sobre';
  return '/';
}

export function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname),
  );
  const [signLang, setSignLangState] = useState<SignLang>(() => getSignLang());
  const [fontScale, setFontScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem('scriptorium-libras-font-scale'));
      if (saved >= 0.85 && saved <= 1.5) return saved;
    } catch {
      // ignore storage errors
    }
    return 1;
  });
  const [, setThemeTick] = useState(0);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installDialogOpen, setInstallDialogOpen] = useState(false);
  const [swUpdateWorker, setSwUpdateWorker] = useState<ServiceWorker | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    try {
      return (
        window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstallPrompt(null);
      setIsStandalone(true);
      setInstallDialogOpen(false);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstall = useCallback(async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      try {
        await installPrompt.userChoice;
      } finally {
        setInstallPrompt(null);
      }
      return;
    }
    setInstallDialogOpen(true);
  }, [installPrompt]);

  useEffect(() => {
    const onPop = () => setRoute(normalizeRoute(window.location.pathname));
    const onLang = (e: Event) => {
      const next = (e as CustomEvent<SignLang>).detail;
      if (next) setSignLangState(next);
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener(SIGN_LANG_EVENT, onLang);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener(SIGN_LANG_EVENT, onLang);
    };
  }, []);

  useEffect(() => {
    return listenSchemeStorage(() => setThemeTick((t) => t + 1));
  }, []);

  // Detecta nova versão do PWA para exibir toast discreto de atualização
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    let refreshing = false;
    const onControllerChange = () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', onControllerChange);
    void navigator.serviceWorker.getRegistration().then((reg) => {
      if (!reg) return;
      if (reg.waiting) setSwUpdateWorker(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const next = reg.installing;
        if (!next) return;
        next.addEventListener('statechange', () => {
          if (next.state === 'installed' && navigator.serviceWorker.controller) {
            setSwUpdateWorker(next);
          }
        });
      });
    });
    return () => {
      navigator.serviceWorker.removeEventListener('controllerchange', onControllerChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      '--text-scripture',
      `${(1.0625 * fontScale).toFixed(4)}rem`,
    );
    try {
      localStorage.setItem('scriptorium-libras-font-scale', String(fontScale));
    } catch {
      // ignore storage errors
    }
  }, [fontScale]);

  const handleNavigate = useCallback((target: AppRoute) => {
    if (normalizeRoute(window.location.pathname) !== target) {
      window.history.pushState(null, '', target);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleToggleTheme = useCallback(() => {
    toggleColorScheme();
    setThemeTick((t) => t + 1);
  }, []);

  return (
    <>
      <Header
        route={route}
        signLang={signLang}
        onNavigate={handleNavigate}
        onToggleTheme={handleToggleTheme}
        onFontDecrease={() => setFontScale((s) => Math.max(0.85, Number((s - 0.1).toFixed(2))))}
        onFontIncrease={() => setFontScale((s) => Math.min(1.5, Number((s + 0.1).toFixed(2))))}
        canInstall={!isStandalone}
        onInstall={() => {
          void handleInstall();
        }}
      />

      <div className="app-shell">
        {signLang === 'libras' && (
          <DesktopSidebar route={route} onNavigate={handleNavigate} />
        )}
        <div className="app-content">
          <main className="main">
            {signLang !== 'libras' ? (
              <Suspense
                fallback={
                  <p style={{ color: 'var(--sk-text-2)', fontSize: '0.9rem' }}>
                    Loading…
                  </p>
                }
              >
                <IntlExperience lang={signLang} />
              </Suspense>
            ) : (
              <>
                {route === '/' && <ReaderPage />}
                {route !== '/' && (
                  <Suspense
                    fallback={
                      <p style={{ color: 'var(--sk-text-2)', fontSize: '0.9rem' }}>
                        Carregando…
                      </p>
                    }
                  >
                    {route === '/ferramentas' && <ToolsPage onNavigate={handleNavigate} />}
                    {route === '/basico' && <BasicsPage />}
                    {route === '/praticar' && <PracticePage />}
                    {route === '/glossario' && <GlossaryPage />}
                    {route === '/curso' && <CoursePage />}
                    {route === '/infantil' && <KidsPage />}
                    {route === '/sobre' && <AboutPage />}
                  </Suspense>
                )}
              </>
            )}
          </main>

          <Footer />
        </div>
      </div>
      {signLang === 'libras' && (
        <MobileBottomNav route={route} onNavigate={handleNavigate} />
      )}
      <InstallDialog
        open={installDialogOpen}
        onClose={() => setInstallDialogOpen(false)}
      />
      {swUpdateWorker && (
        <div className="pwa-update-toast" role="status">
          <span>Nova versão disponível</span>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => swUpdateWorker.postMessage({ type: 'SKIP_WAITING' })}
          >
            Atualizar
          </button>
        </div>
      )}
    </>
  );
}
