declare global {
  interface Window {
    VLibras?: {
      Widget: new (url: string) => unknown;
    };
    __scriptoriumVLibrasInit?: boolean;
  }
}

let loadingPromise: Promise<boolean> | null = null;

/**
 * Carrega o widget oficial do VLibras (Gov.br) sob demanda e de forma segura,
 * sem quebrar o app em ambiente offline ou quando o CDN estiver indisponível.
 */
export function loadVLibras(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if (window.__scriptoriumVLibrasInit) return Promise.resolve(true);
  if (loadingPromise) return loadingPromise;

  loadingPromise = new Promise((resolve) => {
    const init = () => {
      if (window.__scriptoriumVLibrasInit) {
        resolve(true);
        return;
      }
      try {
        if (window.VLibras?.Widget) {
          new window.VLibras.Widget('https://vlibras.gov.br/app');
          window.__scriptoriumVLibrasInit = true;
          resolve(true);
          return;
        }
      } catch {
        // Falha silenciosa se o CDN oficial mudar ou estiver indisponível
      }
      resolve(false);
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[data-vlibras-script="true"]',
    );
    if (existing) {
      if (window.VLibras) init();
      else {
        existing.addEventListener('load', init, { once: true });
        existing.addEventListener('error', () => resolve(false), { once: true });
      }
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    script.async = true;
    script.dataset.vlibrasScript = 'true';
    script.addEventListener('load', init, { once: true });
    script.addEventListener('error', () => resolve(false), { once: true });
    document.body.appendChild(script);
  });

  return loadingPromise;
}

export async function activateVLibras(): Promise<boolean> {
  const ok = await loadVLibras();
  if (!ok) return false;
  const btn = document.querySelector<HTMLElement>('[vw-access-button]');
  if (btn) {
    btn.click();
    return true;
  }
  return false;
}
