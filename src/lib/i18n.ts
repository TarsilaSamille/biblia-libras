import type { SignLang } from './signLanguage';

export type UiLang = 'pt' | 'en';

export function uiLang(signLang: SignLang): UiLang {
  return signLang === 'libras' ? 'pt' : 'en';
}

export function tr(signLang: SignLang, pt: string, en: string): string {
  return signLang === 'libras' ? pt : en;
}

export function navLabels(signLang: SignLang) {
  const isPt = signLang === 'libras';
  const courseLabel =
    signLang === 'libras'
      ? 'Curso de Libras'
      : signLang === 'asl'
        ? 'ASL Course'
        : 'BSL Course';

  return {
    sidebarAria: isPt ? 'Navegação lateral' : 'Sidebar navigation',
    bottomNavAria: isPt ? 'Navegação inferior' : 'Bottom navigation',
    reader: isPt ? 'Leitura' : 'Read',
    tools: isPt ? 'Ferramentas' : 'Tools',
    basics: isPt ? 'Alfabeto e Sinais' : 'Alphabet & Signs',
    practice: isPt ? 'Quiz de Sinais' : 'Sign Quiz',
    glossary: isPt ? 'Glossário' : 'Glossary',
    course: courseLabel,
    kids: isPt ? 'Desenhos e Músicas' : 'Stories & Songs',
    about: isPt ? 'Sobre' : 'About',
    scriptorium: 'Scriptorium',
    install: isPt ? 'Instalar' : 'Install',
    installAria: isPt
      ? 'Instalar aplicativo Scriptorium Libras'
      : `Install Scriptorium ${signLang.toUpperCase()} app`,
    fontDecrease: isPt ? 'Diminuir fonte' : 'Decrease font size',
    fontDecreaseAria: isPt
      ? 'Diminuir tamanho do texto bíblico'
      : 'Decrease Bible text size',
    fontIncrease: isPt ? 'Aumentar fonte' : 'Increase font size',
    fontIncreaseAria: isPt
      ? 'Aumentar tamanho do texto bíblico'
      : 'Increase Bible text size',
    themeToggle: isPt ? 'Alternar tema' : 'Toggle theme',
    themeToggleAria: isPt
      ? 'Alternar tema claro e escuro'
      : 'Toggle light and dark theme',
    loading: isPt ? 'Carregando…' : 'Loading…',
    updateAvailable: isPt ? 'Nova versão disponível' : 'New version available',
    updateBtn: isPt ? 'Atualizar' : 'Update',
    pickSignLang: isPt
      ? 'Selecionar língua de sinais (Libras, ASL, BSL)'
      : 'Select sign language (Libras, ASL, BSL)',
    activeTag: isPt ? 'ativo' : 'active',
  };
}
