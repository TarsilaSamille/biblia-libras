/**
 * Catálogos e vídeos verificados de ASL (American Sign Language) e BSL (British Sign Language).
 * Carregados via dynamic import para que usuários de Libras não baixem dados extras.
 */

export interface IntlVideoEntry {
  source: 'deafharbor' | 'bsl-community';
  bookId: number;
  book: string;
  chapter: number;
  verseStart: number;
  verseEnd: number;
  label: string;
  title: string;
  playlistId: string;
  videoId: string;
}

export interface IntlVocabEntry {
  id: string;
  term: string;
  channel: string;
  videoId: string;
  category: string;
}

export interface IntlAlphabetVideo {
  id: string;
  title: string;
  channel: string;
  videoId: string;
  hint: string;
}

export const ASL_ALPHABET_VIDEOS: IntlAlphabetVideo[] = [
  {
    id: 'asl-lhts',
    title: 'Learn the ASL Alphabet Fast (ABCs)',
    channel: 'Learn How to Sign',
    videoId: 'DBQINq0SsAw',
    hint: 'Step-by-step A–Z',
  },
  {
    id: 'asl-that',
    title: 'The ASL Alphabet',
    channel: 'ASL THAT',
    videoId: 'tkMg8g8vVUo',
    hint: 'Deaf signer',
  },
  {
    id: 'asl-obl',
    title: 'Learn ASL Alphabet Video',
    channel: 'Our Berg Life',
    videoId: '6_gXiBe9y9A',
    hint: 'Beginner friendly',
  },
];

export const BSL_ALPHABET_VIDEOS: IntlAlphabetVideo[] = [
  {
    id: 'bsl-ch-1',
    title: 'The Alphabet and Fingerspelling in BSL',
    channel: 'Commanding Hands',
    videoId: '_3-hGEb-5MY',
    hint: 'Full A–Z guide',
  },
  {
    id: 'bsl-ch-pov',
    title: 'BSL Alphabet — Right-handed (Signer POV)',
    channel: 'Commanding Hands',
    videoId: 'mkTeqA4kwUQ',
    hint: 'Point of view',
  },
  {
    id: 'bsl-suchet',
    title: 'How to Sign the Alphabet in BSL (A–Z)',
    channel: 'Suchet B',
    videoId: 'XTu9JTzjqKU',
    hint: 'Clear A–Z guide',
  },
];

export const ASL_VOCAB_VIDEOS: IntlVocabEntry[] = [
  {
    id: 'asl-100-basic',
    term: '100 Basic ASL Signs (Lifeprint)',
    channel: 'Dr. Bill Vicars',
    videoId: 'ianCxd71xIo',
    category: 'Everyday Basics',
  },
  {
    id: 'asl-101-phrases',
    term: '101 Most Searched ASL Phrases',
    channel: 'Dr. Bill Vicars',
    videoId: 'ChiWKqGbxYc',
    category: 'Everyday Basics',
  },
  {
    id: 'asl-50-christian',
    term: '50 Christian ASL Signs',
    channel: 'Hayden Daum',
    videoId: 'qyZ9QvRMets',
    category: 'Christian & Bible',
  },
  {
    id: 'asl-church-signs',
    term: 'Church & Religious Signs',
    channel: 'Learn How to Sign',
    videoId: '1VNpO-DPYa4',
    category: 'Christian & Bible',
  },
  {
    id: 'asl-god-names',
    term: "God's Name & Titles",
    channel: 'SignForJesus',
    videoId: 'zq8Wb6UXmts',
    category: 'Christian & Bible',
  },
  {
    id: 'asl-phrases',
    term: '10 Christian Conversation Phrases',
    channel: 'Hayden Daum',
    videoId: 'K9ajlnvX5Og',
    category: 'Conversation',
  },
  {
    id: 'asl-verses',
    term: '5 Bible Verses in ASL',
    channel: 'Learn How to Sign',
    videoId: 'Lm1mdzns7bw',
    category: 'Scripture',
  },
];

export const BSL_VOCAB_VIDEOS: IntlVocabEntry[] = [
  {
    id: 'bsl-lords-prayer',
    term: "The Lord's Prayer (BSL)",
    channel: 'Devana Parish Church of Scotland, Aberdeen',
    videoId: 'q1iG0JaetSA',
    category: 'Scripture & Prayer',
  },
  {
    id: 'bsl-john-5-24',
    term: 'John 5:24 — Believe in Christ (BSL)',
    channel: 'Deaf Bible Fellowship',
    videoId: 'du0-i77xCXQ',
    category: 'Scripture & Prayer',
  },
  {
    id: 'bsl-articles-faith',
    term: 'Gospel Fundamentals (BSL)',
    channel: 'BSL.ComeUntoChrist',
    videoId: 'bS2isdMh1Ls',
    category: 'Christian & Bible',
  },
  {
    id: 'bsl-god-faithful',
    term: 'Our God Is Faithful (BSL)',
    channel: 'Christian BSL',
    videoId: 'Yo87n-ya3HU',
    category: 'Worship & Scripture',
  },
  {
    id: 'bsl-amazing-grace',
    term: 'Amazing Grace (BSL)',
    channel: 'Christian BSL',
    videoId: '-rsmc8qzndg',
    category: 'Worship & Scripture',
  },
];

export async function loadAslVideos(): Promise<IntlVideoEntry[]> {
  const mod = await import('./asl/videos.json');
  return mod.default as IntlVideoEntry[];
}

export async function loadBslVideos(): Promise<IntlVideoEntry[]> {
  const mod = await import('./bsl/videos.json');
  return mod.default as IntlVideoEntry[];
}
