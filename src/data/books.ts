export interface BibleBook {
  id: number;
  abbrev: string;
  name: string;
  nameEn: string;
  testament: 'AT' | 'NT';
  group: string;
  chapters: number;
}

export const BIBLE_VERSIONS = [
  { code: 'NVIPT', label: 'NVI', name: 'Nova Versão Internacional', lang: 'pt' },
  { code: 'NTLH', label: 'NTLH', name: 'Nova Tradução na Linguagem de Hoje', lang: 'pt' },
  { code: 'ARA', label: 'ARA', name: 'Almeida Revista e Atualizada', lang: 'pt' },
  { code: 'ACF11', label: 'ACF', name: 'Almeida Corrigida Fiel', lang: 'pt' },
  { code: 'BSB', label: 'BSB', name: 'Berean Standard Bible (Public Domain)', lang: 'en' },
  { code: 'KJV', label: 'KJV', name: 'King James Version (Public Domain)', lang: 'en' },
] as const;

export type BibleVersionCode = (typeof BIBLE_VERSIONS)[number]['code'];

export const BIBLE_BOOKS: BibleBook[] = [
  { id: 1, abbrev: 'gn', name: 'Gênesis', nameEn: 'Genesis', testament: 'AT', group: 'Pentateuco', chapters: 50 },
  { id: 2, abbrev: 'ex', name: 'Êxodo', nameEn: 'Exodus', testament: 'AT', group: 'Pentateuco', chapters: 40 },
  { id: 3, abbrev: 'lv', name: 'Levítico', nameEn: 'Leviticus', testament: 'AT', group: 'Pentateuco', chapters: 27 },
  { id: 4, abbrev: 'nm', name: 'Números', nameEn: 'Numbers', testament: 'AT', group: 'Pentateuco', chapters: 36 },
  { id: 5, abbrev: 'dt', name: 'Deuteronômio', nameEn: 'Deuteronomy', testament: 'AT', group: 'Pentateuco', chapters: 34 },
  { id: 6, abbrev: 'js', name: 'Josué', nameEn: 'Joshua', testament: 'AT', group: 'Históricos', chapters: 24 },
  { id: 7, abbrev: 'jz', name: 'Juízes', nameEn: 'Judges', testament: 'AT', group: 'Históricos', chapters: 21 },
  { id: 8, abbrev: 'rt', name: 'Rute', nameEn: 'Ruth', testament: 'AT', group: 'Históricos', chapters: 4 },
  { id: 9, abbrev: '1sm', name: '1 Samuel', nameEn: '1 Samuel', testament: 'AT', group: 'Históricos', chapters: 31 },
  { id: 10, abbrev: '2sm', name: '2 Samuel', nameEn: '2 Samuel', testament: 'AT', group: 'Históricos', chapters: 24 },
  { id: 11, abbrev: '1rs', name: '1 Reis', nameEn: '1 Kings', testament: 'AT', group: 'Históricos', chapters: 22 },
  { id: 12, abbrev: '2rs', name: '2 Reis', nameEn: '2 Kings', testament: 'AT', group: 'Históricos', chapters: 25 },
  { id: 13, abbrev: '1cr', name: '1 Crônicas', nameEn: '1 Chronicles', testament: 'AT', group: 'Históricos', chapters: 29 },
  { id: 14, abbrev: '2cr', name: '2 Crônicas', nameEn: '2 Chronicles', testament: 'AT', group: 'Históricos', chapters: 36 },
  { id: 15, abbrev: 'ed', name: 'Esdras', nameEn: 'Ezra', testament: 'AT', group: 'Históricos', chapters: 10 },
  { id: 16, abbrev: 'ne', name: 'Neemias', nameEn: 'Nehemiah', testament: 'AT', group: 'Históricos', chapters: 13 },
  { id: 17, abbrev: 'et', name: 'Ester', nameEn: 'Esther', testament: 'AT', group: 'Históricos', chapters: 10 },
  { id: 18, abbrev: 'jó', name: 'Jó', nameEn: 'Job', testament: 'AT', group: 'Poéticos', chapters: 42 },
  { id: 19, abbrev: 'sl', name: 'Salmos', nameEn: 'Psalms', testament: 'AT', group: 'Poéticos', chapters: 150 },
  { id: 20, abbrev: 'pv', name: 'Provérbios', nameEn: 'Proverbs', testament: 'AT', group: 'Poéticos', chapters: 31 },
  { id: 21, abbrev: 'ec', name: 'Eclesiastes', nameEn: 'Ecclesiastes', testament: 'AT', group: 'Poéticos', chapters: 12 },
  { id: 22, abbrev: 'ct', name: 'Cânticos', nameEn: 'Song of Solomon', testament: 'AT', group: 'Poéticos', chapters: 8 },
  { id: 23, abbrev: 'is', name: 'Isaías', nameEn: 'Isaiah', testament: 'AT', group: 'Profetas Maiores', chapters: 66 },
  { id: 24, abbrev: 'jr', name: 'Jeremias', nameEn: 'Jeremiah', testament: 'AT', group: 'Profetas Maiores', chapters: 52 },
  { id: 25, abbrev: 'lm', name: 'Lamentações', nameEn: 'Lamentations', testament: 'AT', group: 'Profetas Maiores', chapters: 5 },
  { id: 26, abbrev: 'ez', name: 'Ezequiel', nameEn: 'Ezekiel', testament: 'AT', group: 'Profetas Maiores', chapters: 48 },
  { id: 27, abbrev: 'dn', name: 'Daniel', nameEn: 'Daniel', testament: 'AT', group: 'Profetas Maiores', chapters: 12 },
  { id: 28, abbrev: 'os', name: 'Oséias', nameEn: 'Hosea', testament: 'AT', group: 'Profetas Menores', chapters: 14 },
  { id: 29, abbrev: 'jl', name: 'Joel', nameEn: 'Joel', testament: 'AT', group: 'Profetas Menores', chapters: 3 },
  { id: 30, abbrev: 'am', name: 'Amós', nameEn: 'Amos', testament: 'AT', group: 'Profetas Menores', chapters: 9 },
  { id: 31, abbrev: 'ob', name: 'Obadias', nameEn: 'Obadiah', testament: 'AT', group: 'Profetas Menores', chapters: 1 },
  { id: 32, abbrev: 'jn', name: 'Jonas', nameEn: 'Jonah', testament: 'AT', group: 'Profetas Menores', chapters: 4 },
  { id: 33, abbrev: 'mq', name: 'Miquéias', nameEn: 'Micah', testament: 'AT', group: 'Profetas Menores', chapters: 7 },
  { id: 34, abbrev: 'na', name: 'Naum', nameEn: 'Nahum', testament: 'AT', group: 'Profetas Menores', chapters: 3 },
  { id: 35, abbrev: 'hc', name: 'Habacuque', nameEn: 'Habakkuk', testament: 'AT', group: 'Profetas Menores', chapters: 3 },
  { id: 36, abbrev: 'sf', name: 'Sofonias', nameEn: 'Zephaniah', testament: 'AT', group: 'Profetas Menores', chapters: 3 },
  { id: 37, abbrev: 'ag', name: 'Ageu', nameEn: 'Haggai', testament: 'AT', group: 'Profetas Menores', chapters: 2 },
  { id: 38, abbrev: 'zc', name: 'Zacarias', nameEn: 'Zechariah', testament: 'AT', group: 'Profetas Menores', chapters: 14 },
  { id: 39, abbrev: 'ml', name: 'Malaquias', nameEn: 'Malachi', testament: 'AT', group: 'Profetas Menores', chapters: 4 },
  { id: 40, abbrev: 'mt', name: 'Mateus', nameEn: 'Matthew', testament: 'NT', group: 'Evangelhos', chapters: 28 },
  { id: 41, abbrev: 'mc', name: 'Marcos', nameEn: 'Mark', testament: 'NT', group: 'Evangelhos', chapters: 16 },
  { id: 42, abbrev: 'lc', name: 'Lucas', nameEn: 'Luke', testament: 'NT', group: 'Evangelhos', chapters: 24 },
  { id: 43, abbrev: 'jo', name: 'João', nameEn: 'John', testament: 'NT', group: 'Evangelhos', chapters: 21 },
  { id: 44, abbrev: 'at', name: 'Atos', nameEn: 'Acts', testament: 'NT', group: 'Histórico', chapters: 28 },
  { id: 45, abbrev: 'rm', name: 'Romanos', nameEn: 'Romans', testament: 'NT', group: 'Cartas Paulinas', chapters: 16 },
  { id: 46, abbrev: '1co', name: '1 Coríntios', nameEn: '1 Corinthians', testament: 'NT', group: 'Cartas Paulinas', chapters: 16 },
  { id: 47, abbrev: '2co', name: '2 Coríntios', nameEn: '2 Corinthians', testament: 'NT', group: 'Cartas Paulinas', chapters: 13 },
  { id: 48, abbrev: 'gl', name: 'Gálatas', nameEn: 'Galatians', testament: 'NT', group: 'Cartas Paulinas', chapters: 6 },
  { id: 49, abbrev: 'ef', name: 'Efésios', nameEn: 'Ephesians', testament: 'NT', group: 'Cartas Paulinas', chapters: 6 },
  { id: 50, abbrev: 'fp', name: 'Filipenses', nameEn: 'Philippians', testament: 'NT', group: 'Cartas Paulinas', chapters: 4 },
  { id: 51, abbrev: 'cl', name: 'Colossenses', nameEn: 'Colossians', testament: 'NT', group: 'Cartas Paulinas', chapters: 4 },
  { id: 52, abbrev: '1ts', name: '1 Tessalonicenses', nameEn: '1 Thessalonians', testament: 'NT', group: 'Cartas Paulinas', chapters: 5 },
  { id: 53, abbrev: '2ts', name: '2 Tessalonicenses', nameEn: '2 Thessalonians', testament: 'NT', group: 'Cartas Paulinas', chapters: 3 },
  { id: 54, abbrev: '1tm', name: '1 Timóteo', nameEn: '1 Timothy', testament: 'NT', group: 'Cartas Paulinas', chapters: 6 },
  { id: 55, abbrev: '2tm', name: '2 Timóteo', nameEn: '2 Timothy', testament: 'NT', group: 'Cartas Paulinas', chapters: 4 },
  { id: 56, abbrev: 'tt', name: 'Tito', nameEn: 'Titus', testament: 'NT', group: 'Cartas Paulinas', chapters: 3 },
  { id: 57, abbrev: 'fm', name: 'Filemom', nameEn: 'Philemon', testament: 'NT', group: 'Cartas Paulinas', chapters: 1 },
  { id: 58, abbrev: 'hb', name: 'Hebreus', nameEn: 'Hebrews', testament: 'NT', group: 'Cartas Gerais', chapters: 13 },
  { id: 59, abbrev: 'tg', name: 'Tiago', nameEn: 'James', testament: 'NT', group: 'Cartas Gerais', chapters: 5 },
  { id: 60, abbrev: '1pe', name: '1 Pedro', nameEn: '1 Peter', testament: 'NT', group: 'Cartas Gerais', chapters: 5 },
  { id: 61, abbrev: '2pe', name: '2 Pedro', nameEn: '2 Peter', testament: 'NT', group: 'Cartas Gerais', chapters: 3 },
  { id: 62, abbrev: '1jo', name: '1 João', nameEn: '1 John', testament: 'NT', group: 'Cartas Gerais', chapters: 5 },
  { id: 63, abbrev: '2jo', name: '2 João', nameEn: '2 John', testament: 'NT', group: 'Cartas Gerais', chapters: 1 },
  { id: 64, abbrev: '3jo', name: '3 João', nameEn: '3 John', testament: 'NT', group: 'Cartas Gerais', chapters: 1 },
  { id: 65, abbrev: 'jd', name: 'Judas', nameEn: 'Jude', testament: 'NT', group: 'Cartas Gerais', chapters: 1 },
  { id: 66, abbrev: 'ap', name: 'Apocalipse', nameEn: 'Revelation', testament: 'NT', group: 'Profético', chapters: 22 },
];

export const BOOK_BY_ID = new Map<number, BibleBook>(BIBLE_BOOKS.map((b) => [b.id, b]));
export const BOOK_BY_ABBREV = new Map<string, BibleBook>(BIBLE_BOOKS.map((b) => [b.abbrev, b]));
