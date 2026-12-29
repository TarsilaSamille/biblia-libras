import {
  GLOSSARY_TERMS,
  normalizeSearchText,
  type BibleVerse,
  type GlossaryTermEntry,
} from './catalog';
import { portugueseLookupCandidates } from './ptInflect';
import { englishLookupCandidates } from './enInflect';

export interface VerseSegment {
  text: string;
  entries?: GlossaryTermEntry[];
}

export interface GlossaryIndex {
  byForm: Map<string, GlossaryTermEntry[]>;
  maxWords: number;
}

interface WordToken {
  raw: string;
  norm: string;
  start: number;
  end: number;
  startsUpper: boolean;
}

const WORD_TOKEN_RE = /[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu;
const MAX_PHRASE_WORDS = 4;

function isUppercaseStart(word: string): boolean {
  const first = word.charAt(0);
  if (!first) return false;
  return first === first.toUpperCase() && first !== first.toLowerCase();
}

export function buildGlossaryIndex(terms: GlossaryTermEntry[]): GlossaryIndex {
  const byForm = new Map<string, GlossaryTermEntry[]>();
  let maxWords = 1;

  for (const entry of terms) {
    for (const rawForm of entry.matchForms) {
      const form = normalizeSearchText(rawForm).replace(/\s+/g, ' ');
      if (!form || form.length < 2) continue;
      const wordCount = form.split(' ').length;
      if (wordCount > maxWords) maxWords = Math.min(wordCount, MAX_PHRASE_WORDS);
      const list = byForm.get(form);
      if (list) {
        if (!list.some((existing) => existing.id === entry.id)) {
          list.push(entry);
        }
      } else {
        byForm.set(form, [entry]);
      }
    }
  }

  return { byForm, maxWords };
}

const DEFAULT_INDEX = buildGlossaryIndex(GLOSSARY_TERMS);

function rankEntriesForContext(
  entries: GlossaryTermEntry[],
  bookName?: string,
): GlossaryTermEntry[] {
  if (entries.length <= 1) return entries;
  const bookNorm = bookName ? normalizeSearchText(bookName) : '';
  return [...entries].sort((a, b) => {
    // Prefer timestamped clip if it explicitly matches the current book context
    const aBook = bookNorm && a.context ? (normalizeSearchText(a.context).includes(bookNorm) ? 1 : 0) : 0;
    const bBook = bookNorm && b.context ? (normalizeSearchText(b.context).includes(bookNorm) ? 1 : 0) : 0;
    if (aBook !== bBook) return bBook - aBook;
    // Prefer dedicated single-sign videos (TPS/Comunicar -> SignBank UFSC -> UFV/CAPES) over timestamped clips
    const sourceRank = (s: GlossaryTermEntry['source']) =>
      s === 'glossario-tps' ? 0 : s === 'signbank-ufsc' ? 1 : s === 'ufv-capes' ? 2 : 3;
    const rankDiff = sourceRank(a.source) - sourceRank(b.source);
    if (rankDiff !== 0) return rankDiff;
    // Prefer shorter/primary display term (e.g., "José" before "José, filho de...")
    return a.term.length - b.term.length;
  });
}

function tokenizeWords(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  WORD_TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = WORD_TOKEN_RE.exec(text)) !== null) {
    const raw = m[0];
    tokens.push({
      raw,
      norm: normalizeSearchText(raw),
      start: m.index,
      end: m.index + raw.length,
      startsUpper: isUppercaseStart(raw),
    });
  }
  return tokens;
}

/**
 * Segmenta o texto de um versículo em trechos simples e palavras/expressões
 * clicáveis com sinal em Libras usando longest-match (até 4 palavras).
 */
export function segmentVerseText(
  text: string,
  bookName?: string,
  index: GlossaryIndex = DEFAULT_INDEX,
  lang: 'pt' | 'en' = 'pt',
): VerseSegment[] {
  if (!text || index.byForm.size === 0) {
    return [{ text }];
  }

  const tokens = tokenizeWords(text);
  if (tokens.length === 0) {
    return [{ text }];
  }

  const segments: VerseSegment[] = [];
  let cursor = 0;
  let i = 0;

  while (i < tokens.length) {
    let matchedLen = 0;
    let matchedEntries: GlossaryTermEntry[] | null = null;
    const maxTry = Math.min(index.maxWords, tokens.length - i);

    for (let len = maxTry; len >= 1; len--) {
      const startTok = tokens[i];
      const endTok = tokens[i + len - 1];
      // Phrases cannot cross hard punctuation like comma, period, semicolon, colon, quotes
      if (len > 1) {
        const sliceBetween = text.slice(startTok.start, endTok.end);
        if (/[.,;:!?()"“”']/.test(sliceBetween)) {
          continue;
        }
      }

      const phraseKey =
        len === 1
          ? startTok.norm
          : tokens
              .slice(i, i + len)
              .map((t) => t.norm)
              .join(' ');

      const rawPhraseLower =
        len === 1
          ? text.slice(startTok.start, startTok.end).toLowerCase()
          : '';
      const candidates = index.byForm.get(phraseKey);
      if (candidates) {
        const filtered = candidates.filter((entry) => {
          if (entry.caseSensitive && !startTok.startsUpper) return false;
          // Diferenciação de acento em homógrafos comuns (pais ≠ país)
          if (len === 1 && rawPhraseLower === 'pais' && entry.term.toLowerCase() === 'país') {
            return false;
          }
          if (len === 1 && rawPhraseLower === 'país' && entry.term.toLowerCase() === 'pais') {
            return false;
          }
          return true;
        });
        if (filtered.length > 0) {
          matchedLen = len;
          matchedEntries = rankEntriesForContext(filtered, bookName);
          break;
        }
      }

      // Para palavra única sem match exato, tenta primeiro remover ênclise hifenizada
      // (ex.: "disse-lhe" -> "disse", "levantou-se" -> "levantou", "aproximaram-se" -> "aproximaram")
      // e depois plural, conjugação verbal e sinônimos curados
      // (nunca aciona entradas caseSensitive, preservando nomes próprios como Sem/Sete).
      if (len === 1) {
        const derivedForms: string[] = [];
        if (lang === 'en') {
          derivedForms.push(...englishLookupCandidates(startTok.norm));
        } else {
          // Formas acentuadas que colidem com preposições/conjunções sem acento
          // (ex.: "dá"/"dê" -> "dar", "má"/"más" -> "mau/mal", "pôr" -> "colocar", nunca "da"/"de"/"mas"/"por").
          const rawLower = text.slice(startTok.start, startTok.end).toLowerCase();
          const ACCENTED_LEMMA_MAP: Record<string, string[]> = {
            'dá': ['dar'],
            'dê': ['dar'],
            'má': ['mau', 'mal'],
            'más': ['mau', 'mal'],
            'pôr': ['colocar'],
            'pôde': ['poder'],
            'têm': ['ter'],
            'vêm': ['vir'],
          };
          const accentedTargets = ACCENTED_LEMMA_MAP[rawLower];
          if (accentedTargets) {
            const hits: GlossaryTermEntry[] = [];
            const seenIds = new Set<string>();
            for (const target of accentedTargets) {
              for (const entry of index.byForm.get(target) ?? []) {
                if (!entry.caseSensitive && !seenIds.has(entry.id)) {
                  seenIds.add(entry.id);
                  hits.push(entry);
                }
              }
            }
            if (hits.length > 0) {
              matchedLen = 1;
              matchedEntries = rankEntriesForContext(hits, bookName);
              break;
            }
          }

          const baseForm = startTok.norm.replace(
            /-(?:me|te|se|lhe|lhes|nos|vos|o|a|os|as|lo|la|los|las|no|na)$/,
            '',
          );
          if (baseForm !== startTok.norm && baseForm.length >= 2) {
            derivedForms.push(baseForm);
            derivedForms.push(...portugueseLookupCandidates(baseForm));
          }
          derivedForms.push(...portugueseLookupCandidates(startTok.norm));
        }
        const derivedHits: GlossaryTermEntry[] = [];
        const seenIds = new Set<string>();
        for (const df of derivedForms) {
          const hitList = index.byForm.get(df);
          if (!hitList) continue;
          for (const entry of hitList) {
            if (entry.caseSensitive || seenIds.has(entry.id)) continue;
            seenIds.add(entry.id);
            derivedHits.push(entry);
          }
        }
        if (derivedHits.length > 0) {
          matchedLen = 1;
          matchedEntries = rankEntriesForContext(derivedHits, bookName);
          break;
        }
      }
    }

    if (matchedEntries && matchedLen > 0) {
      const matchStart = tokens[i].start;
      const matchEnd = tokens[i + matchedLen - 1].end;
      if (matchStart > cursor) {
        segments.push({ text: text.slice(cursor, matchStart) });
      }
      segments.push({
        text: text.slice(matchStart, matchEnd),
        entries: matchedEntries,
      });
      cursor = matchEnd;
      i += matchedLen;
    } else {
      i += 1;
    }
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor) });
  }

  return segments.length > 0 ? segments : [{ text }];
}

export function countChapterGlossaryMatches(
  verses: BibleVerse[],
  bookName?: string,
  index: GlossaryIndex = DEFAULT_INDEX,
  lang: 'pt' | 'en' = 'pt',
): number {
  const seen = new Set<string>();
  for (const verse of verses) {
    const segs = segmentVerseText(verse.t, bookName, index, lang);
    for (const seg of segs) {
      if (seg.entries && seg.entries.length > 0) {
        seen.add(normalizeSearchText(seg.text));
      }
    }
  }
  return seen.size;
}
