import { describe, expect, it } from 'bun:test';
import {
  GLOSSARY,
  GLOSSARY_TERMS,
  filterGlossary,
  filterGlossaryTerms,
  formatTimestamp,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from './catalog';
import { segmentVerseText } from './glossaryMatcher';

describe('glossário de palavras em Libras', () => {
  it('todos os videoIds em glossary-terms.json são válidos (11 chars) e sem capas de 1 letra', () => {
    expect(GLOSSARY_TERMS.length).toBeGreaterThanOrEqual(900);
    for (const entry of GLOSSARY_TERMS) {
      expect(entry.videoId).toMatch(/^[A-Za-z0-9_-]{11}$/);
      expect(entry.term.trim().length).toBeGreaterThanOrEqual(2);
      expect(entry.matchForms.length).toBeGreaterThanOrEqual(1);
    }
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
    const lowerMatched = lowerSegs
      .filter((s) => s.entries && s.entries.length > 0)
      .map((s) => s.text.toLowerCase());
    expect(lowerMatched).toContain('fé');
    expect(lowerMatched).not.toContain('sem');
    expect(lowerMatched).not.toContain('sete');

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
      endSeconds: 46,
      autoplay: true,
    });
    expect(url).toContain('https://www.youtube-nocookie.com/embed/abc12345678?');
    expect(url).toContain('start=42');
    expect(url).toContain('end=46');
    expect(url).toContain('autoplay=1');
    expect(youtubeWatchUrl('abc12345678', 42)).toBe(
      'https://www.youtube.com/watch?v=abc12345678&t=42s',
    );
    expect(formatTimestamp(125)).toBe('2:05');
  });
});
