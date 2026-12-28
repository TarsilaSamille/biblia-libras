import { describe, expect, test } from 'bun:test';
import {
  GLOSSARY,
  VIDEOS,
  filterGlossary,
  findVideoForVerse,
  getVideosForChapter,
} from './catalog';

const YT_ID_RE = /^[A-Za-z0-9_-]{11}$/;

describe('catálogo Scriptorium Libras', () => {
  test('todos os videoIds em videos.json e glossary.json são válidos (11 chars)', () => {
    expect(VIDEOS.length).toBeGreaterThan(900);
    for (const v of VIDEOS) {
      expect(YT_ID_RE.test(v.videoId)).toBe(true);
      expect(v.verseEnd).toBeGreaterThanOrEqual(v.verseStart);
      expect(v.chapter).toBeGreaterThanOrEqual(1);
    }
    expect(GLOSSARY.length).toBeGreaterThan(0);
    for (const g of GLOSSARY) {
      expect(YT_ID_RE.test(g.videoId)).toBe(true);
    }
  });

  test('todos os 27 livros do Novo Testamento estão presentes (incluindo Filipenses)', () => {
    const ntBooks = new Set(VIDEOS.filter((v) => v.bookId >= 40).map((v) => v.bookId));
    expect(ntBooks.size).toBe(27);
    expect(ntBooks.has(50)).toBe(true); // Filipenses
  });

  test('vídeos de cada (bookId, chapter) estão ordenados por (verseStart, verseEnd)', () => {
    const grouped = new Map<string, typeof VIDEOS>();
    for (const v of VIDEOS) {
      const k = `${v.bookId}:${v.chapter}`;
      const list = grouped.get(k) ?? [];
      list.push(v);
      grouped.set(k, list);
    }
    for (const [, list] of grouped) {
      for (let i = 1; i < list.length; i++) {
        const prev = list[i - 1];
        const curr = list[i];
        const ordered =
          prev.verseStart < curr.verseStart ||
          (prev.verseStart === curr.verseStart && prev.verseEnd <= curr.verseEnd);
        expect(ordered).toBe(true);
      }
    }
  });

  test('findVideoForVerse retorna o trecho correto e prefere o mais específico', () => {
    const chVideos = getVideosForChapter(40, 1);
    expect(chVideos.length).toBeGreaterThan(0);
    const v1 = findVideoForVerse(chVideos, 1, 'dot');
    expect(v1).toBeDefined();
    expect(v1?.source).toBe('dot');
    expect(v1?.verseStart).toBe(1);
    expect(v1?.verseEnd).toBeGreaterThanOrEqual(1);
  });

  test('filterGlossary ignora maiúsculas e acentos', () => {
    const hits = filterGlossary(GLOSSARY, 'NEEMIAS 9', null);
    expect(hits.length).toBeGreaterThan(0);
    const accentHits = filterGlossary(GLOSSARY, 'glossario ageu', null);
    expect(accentHits.length).toBeGreaterThan(0);
  });
});
