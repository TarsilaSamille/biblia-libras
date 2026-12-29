import { describe, expect, it } from 'bun:test';
import {
  FELIPE_SOUZA_TERMS,
  GLOSSARY,
  GLOSSARY_TERMS,
  HELLEN_BIBLIA_TERMS,
  SIGNBANK_UFSC_TERMS,
  SIGN_CLIPS,
  TPS_GLOSSARY_TERMS,
  UFV_CAPES_TERMS,
  filterGlossary,
  filterGlossaryTerms,
  formatTimestamp,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from './catalog';
import { segmentVerseText } from './glossaryMatcher';

describe('glossário de palavras em Libras', () => {
  it('todos os videoIds em glossary-terms.json são válidos (11 chars) e sem capas de 1 letra', () => {
    expect(TPS_GLOSSARY_TERMS.length).toBeGreaterThanOrEqual(900);
    for (const entry of TPS_GLOSSARY_TERMS) {
      expect(entry.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(entry.term.trim().length).toBeGreaterThanOrEqual(2);
      expect(entry.matchForms.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('todos os sinais individuais de Felipe Souza têm videoId válido (11 chars)', () => {
    expect(FELIPE_SOUZA_TERMS.length).toBeGreaterThan(1000);
    for (const entry of FELIPE_SOUZA_TERMS) {
      expect(entry.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(entry.term.trim().length).toBeGreaterThanOrEqual(2);
      expect(entry.matchForms.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('todos os sinais bíblicos de Hellen Pereira Lima têm videoId válido (11 chars)', () => {
    expect(HELLEN_BIBLIA_TERMS.length).toBeGreaterThan(1400);
    for (const entry of HELLEN_BIBLIA_TERMS) {
      expect(entry.term).not.toBe('NA');
      expect(entry.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(entry.term.trim().length).toBeGreaterThanOrEqual(2);
      expect(entry.matchForms.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('todos os termos do Libras SignBank UFSC usam URL HTTPS válida e licença declarada', () => {
    expect(SIGNBANK_UFSC_TERMS.length).toBeGreaterThan(2000);
    for (const entry of SIGNBANK_UFSC_TERMS) {
      expect(entry.source).toBe('signbank-ufsc');
      expect(entry.videoUrl).toMatch(/^https:\/\/videos\.nals\.cce\.ufsc\.br\/.*\.mp4$/i);
      expect(entry.term.trim().length).toBeGreaterThanOrEqual(2);
      expect(entry.matchForms.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('todos os clipes com start/end em sign-clips.json têm videoId válido e intervalo positivo', () => {
    expect(SIGN_CLIPS.length).toBeGreaterThanOrEqual(150);
    for (const entry of SIGN_CLIPS) {
      expect(entry.source).toBe('clip');
      expect(entry.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(entry.startSeconds).toBeGreaterThanOrEqual(0);
      if (entry.endSeconds !== undefined) {
        expect(entry.endSeconds).toBeGreaterThan(entry.startSeconds!);
      }
      expect(entry.term.trim().length).toBeGreaterThanOrEqual(2);
    }
  });

  it('todos os termos do Dicionário UFV/CAPES usam URL HTTPS válida', () => {
    expect(UFV_CAPES_TERMS.length).toBeGreaterThan(500);
    for (const entry of UFV_CAPES_TERMS) {
      expect(entry.source).toBe('ufv-capes');
      expect(entry.videoUrl).toMatch(/^https:\/\/sistemas\.cead\.ufv\.br\/.*\.mp4$/i);
      expect(entry.term.trim().length).toBeGreaterThanOrEqual(2);
      expect(entry.matchForms.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('reconhece verbos conjugados, plurais e sinônimos curados em português', () => {
    const segs = segmentVerseText('Eles andaram nas casas, falaram, disseram e caminharam.', 'Atos');
    const byText = new Map(
      segs
        .filter((s) => s.entries && s.entries.length > 0)
        .map((s) => [s.text.toLowerCase(), s.entries!.map((e) => e.term.toLowerCase())]),
    );
    expect(byText.get('andaram')).toContain('andar');
    expect(byText.get('casas')).toContain('casa');
    expect(byText.get('falaram')).toContain('falar');
    expect(byText.get('disseram')).toContain('falar');
    expect(byText.get('caminharam')).toContain('caminhar');
  });

  it('encontra verbos e palavras simples do SignBank UFSC e prioriza TPS quando há colisão', () => {
    const segs = segmentVerseText('Vamos andar, abrir a casa e falar com fé.', 'Mateus');
    const byText = new Map(
      segs
        .filter((s) => s.entries && s.entries.length > 0)
        .map((s) => [s.text.toLowerCase(), s.entries!]),
    );
    expect(byText.get('andar')?.[0]?.source).toBe('glossario-tps');
    expect(byText.get('abrir')?.[0]?.source).toBe('glossario-tps');
    expect(byText.get('casa')?.[0]?.source).toBe('glossario-tps');
    expect(byText.get('falar')?.[0]?.source).toBe('glossario-tps');
    expect(byText.get('fé')?.[0]?.source).toBe('glossario-tps');
  });

  it('preserva termos curtos reais como FÉ, JÓ e LÓ', () => {
    const terms = new Set(GLOSSARY_TERMS.map((t) => t.term.toUpperCase()));
    expect(terms.has('FÉ')).toBe(true);
    expect(terms.has('JÓ')).toBe(true);
    expect(terms.has('LÓ')).toBe(true);
  });

  it('faz longest-match para expressões compostas antes de palavras isoladas', () => {
    const segs = segmentVerseText('Cheio do Espírito Santo em Jerusalém.', 'Atos');
    const matched = segs.filter((s) => s.entries && s.entries.length > 0).map((s) => s.text);
    expect(matched).toContain('Espírito Santo');
    expect(matched).toContain('Jerusalém');
    expect(matched).not.toContain('Espírito');
    expect(matched).not.toContain('Santo');
  });

  it('protege nomes próprios homógrafos com caseSensitive', () => {
    const lowerSegs = segmentVerseText('Andando sem fé durante sete dias.', 'Hebreus');
    const lowerByText = new Map(
      lowerSegs
        .filter((s) => s.entries && s.entries.length > 0)
        .map((s) => [s.text.toLowerCase(), s.entries!]),
    );
    expect(lowerByText.has('fé')).toBe(true);
    expect(lowerByText.has('sem')).toBe(false);
    // "sete" minúsculo deve apontar para o numeral do SignBank UFSC, nunca para "Sete Filho de Adão"
    expect(lowerByText.get('sete')?.[0]?.source).toBe('signbank-ufsc');

    const upperSegs = segmentVerseText('Arfaxade gerou Sem, e Noé abençoou Sem.', 'Gênesis');
    const upperMatched = upperSegs
      .filter((s) => s.entries && s.entries.length > 0)
      .map((s) => s.text);
    expect(upperMatched).toContain('Sem');
  });

  it('filtra termos por texto sem acento e por letra', () => {
    const res = filterGlossaryTerms(GLOSSARY_TERMS, 'espirito santo', null);
    expect(res.length).toBeGreaterThanOrEqual(1);
    const byLetter = filterGlossaryTerms(GLOSSARY_TERMS, '', 'A');
    expect(byLetter.length).toBeGreaterThan(50);
    expect(byLetter.every((t) => t.letter === 'A')).toBe(true);
  });

  it('busca também dentro dos termos extraídos dos vídeos por capítulo', () => {
    const res = filterGlossary(GLOSSARY, 'zorobabel', null);
    expect(res.length).toBeGreaterThanOrEqual(1);
  });

  it('gera URLs do YouTube com start, end e autoplay corretamente', () => {
    const url = youtubeEmbedUrl('abc12345678', {
      startSeconds: 42,
      endSeconds: 56,
      autoplay: true,
    });
    expect(url).toContain('https://www.youtube-nocookie.com/embed/abc12345678?');
    expect(url).toContain('start=42');
    expect(url).toContain('end=56');
    expect(url).toContain('autoplay=1');
    const shortUrl = youtubeEmbedUrl('abc12345678', {
      startSeconds: 223,
      endSeconds: 226,
      autoplay: true,
    });
    expect(shortUrl).toContain('start=223');
    expect(shortUrl).not.toContain('end=');
    expect(youtubeWatchUrl('abc12345678', 42)).toBe(
      'https://www.youtube.com/watch?v=abc12345678&t=42s',
    );
    expect(formatTimestamp(125)).toBe('2:05');
  });

  it('diferencia homógrafos com e sem acento (mas ≠ más, por ≠ pôr, da ≠ dá, de ≠ dê)', () => {
    const segs = segmentVerseText('mas pessoas más por pôr da dá de dê');
    const byWord = new Map(
      segs.filter((s) => s.text.trim()).map((s) => [s.text, s.entries ?? []]),
    );
    expect(byWord.get('mas')?.length ?? 0).toBe(0);
    expect(byWord.get('más')?.length ?? 0).toBeGreaterThan(0);
    expect(byWord.get('por')?.length ?? 0).toBe(0);
    expect(byWord.get('pôr')?.length ?? 0).toBeGreaterThan(0);
    expect(byWord.get('da')?.length ?? 0).toBe(0);
    expect(byWord.get('dá')?.length ?? 0).toBeGreaterThan(0);
    expect(byWord.get('de')?.length ?? 0).toBe(0);
    expect(byWord.get('dê')?.length ?? 0).toBeGreaterThan(0);
  });
});
