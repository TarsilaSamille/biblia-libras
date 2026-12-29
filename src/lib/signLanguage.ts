/**
 * Estado global da língua de sinais ativa: Libras (PT), ASL (EN) ou BSL (EN).
 * Permite manter tudo em um único domínio/app com catálogos, alfabetos,
 * pictogramas ARASAAC e progresso local completamente isolados por língua.
 */

export type SignLang = 'libras' | 'asl' | 'bsl';

export const SIGN_LANG_STORAGE_KEY = 'scriptorium-sign-lang-v1';
export const SIGN_LANG_EVENT = 'scriptorium-sign-lang-changed';

export interface SignLangMeta {
  id: SignLang;
  shortLabel: string;
  name: string;
  region: string;
  arasaacLocale: 'pt' | 'en';
  bibleLang: 'pt' | 'en';
  defaultBibleVersion: 'NVIPT' | 'BSB';
  alphabetLabel: string;
  alphabetCredit: string;
}

export const SIGN_LANG_META: Record<SignLang, SignLangMeta> = {
  libras: {
    id: 'libras',
    shortLabel: 'LIBRAS',
    name: 'Libras',
    region: 'Brasil',
    arasaacLocale: 'pt',
    bibleLang: 'pt',
    defaultBibleVersion: 'NVIPT',
    alphabetLabel: 'Alfabeto manual (Libras)',
    alphabetCredit: 'Fonte Libras 2020 (Anderson Pereira, freeware)',
  },
  asl: {
    id: 'asl',
    shortLabel: 'ASL',
    name: 'ASL',
    region: 'USA / Canada',
    arasaacLocale: 'en',
    bibleLang: 'en',
    defaultBibleVersion: 'BSB',
    alphabetLabel: 'Manual Alphabet (ASL)',
    alphabetCredit: 'WPClipart / Wikimedia Commons (Public Domain)',
  },
  bsl: {
    id: 'bsl',
    shortLabel: 'BSL',
    name: 'BSL',
    region: 'United Kingdom',
    arasaacLocale: 'en',
    bibleLang: 'en',
    defaultBibleVersion: 'BSB',
    alphabetLabel: 'Two-Handed Alphabet (BSL)',
    alphabetCredit: 'Wikimedia Commons (CC BY-SA 3.0)',
  },
};

export function isSignLang(value: string | null | undefined): value is SignLang {
  return value === 'libras' || value === 'asl' || value === 'bsl';
}

export function getSignLang(): SignLang {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get('lang');
    if (isSignLang(fromUrl)) {
      localStorage.setItem(SIGN_LANG_STORAGE_KEY, fromUrl);
      return fromUrl;
    }
    const saved = localStorage.getItem(SIGN_LANG_STORAGE_KEY);
    if (isSignLang(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'libras';
}

export function setSignLang(lang: SignLang): void {
  try {
    localStorage.setItem(SIGN_LANG_STORAGE_KEY, lang);
    const url = new URL(window.location.href);
    if (lang === 'libras') url.searchParams.delete('lang');
    else url.searchParams.set('lang', lang);
    window.history.replaceState(null, '', url.toString());
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent<SignLang>(SIGN_LANG_EVENT, { detail: lang }));
}

export function langStorageKey(lang: SignLang, baseKey: string): string {
  return lang === 'libras' ? baseKey : `${lang}-${baseKey}`;
}
