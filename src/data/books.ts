export interface BibleBook {
  id: number;
  abbrev: string;
  name: string;
  testament: 'AT' | 'NT';
  group: string;
  chapters: number;
}

export const BIBLE_VERSIONS = [
  { code: 'NVIPT', label: 'NVI', name: 'Nova Versão Internacional' },
  { code: 'NTLH', label: 'NTLH', name: 'Nova Tradução na Linguagem de Hoje' },
  { code: 'ARA', label: 'ARA', name: 'Almeida Revista e Atualizada' },
  { code: 'ACF11', label: 'ACF', name: 'Almeida Corrigida Fiel' },
] as const;

export type BibleVersionCode = (typeof BIBLE_VERSIONS)[number]['code'];

export const BIBLE_BOOKS: BibleBook[] = [
  { id: 1, abbrev: 'gn', name: 'Gênesis', testament: 'AT', group: 'Pentateuco', chapters: 50 },
  { id: 2, abbrev: 'ex', name: 'Êxodo', testament: 'AT', group: 'Pentateuco', chapters: 40 },
  { id: 3, abbrev: 'lv', name: 'Levítico', testament: 'AT', group: 'Pentateuco', chapters: 27 },
  { id: 4, abbrev: 'nm', name: 'Números', testament: 'AT', group: 'Pentateuco', chapters: 36 },
  { id: 5, abbrev: 'dt', name: 'Deuteronômio', testament: 'AT', group: 'Pentateuco', chapters: 34 },
  { id: 6, abbrev: 'js', name: 'Josué', testament: 'AT', group: 'Históricos', chapters: 24 },
  { id: 7, abbrev: 'jz', name: 'Juízes', testament: 'AT', group: 'Históricos', chapters: 21 },
  { id: 8, abbrev: 'rt', name: 'Rute', testament: 'AT', group: 'Históricos', chapters: 4 },
  { id: 9, abbrev: '1sm', name: '1 Samuel', testament: 'AT', group: 'Históricos', chapters: 31 },
  { id: 10, abbrev: '2sm', name: '2 Samuel', testament: 'AT', group: 'Históricos', chapters: 24 },
  { id: 11, abbrev: '1rs', name: '1 Reis', testament: 'AT', group: 'Históricos', chapters: 22 },
  { id: 12, abbrev: '2rs', name: '2 Reis', testament: 'AT', group: 'Históricos', chapters: 25 },
  { id: 13, abbrev: '1cr', name: '1 Crônicas', testament: 'AT', group: 'Históricos', chapters: 29 },
  { id: 14, abbrev: '2cr', name: '2 Crônicas', testament: 'AT', group: 'Históricos', chapters: 36 },
  { id: 15, abbrev: 'ed', name: 'Esdras', testament: 'AT', group: 'Históricos', chapters: 10 },
  { id: 16, abbrev: 'ne', name: 'Neemias', testament: 'AT', group: 'Históricos', chapters: 13 },
  { id: 17, abbrev: 'et', name: 'Ester', testament: 'AT', group: 'Históricos', chapters: 10 },
  { id: 18, abbrev: 'jó', name: 'Jó', testament: 'AT', group: 'Poéticos', chapters: 42 },
  { id: 19, abbrev: 'sl', name: 'Salmos', testament: 'AT', group: 'Poéticos', chapters: 150 },
  { id: 20, abbrev: 'pv', name: 'Provérbios', testament: 'AT', group: 'Poéticos', chapters: 31 },
  { id: 21, abbrev: 'ec', name: 'Eclesiastes', testament: 'AT', group: 'Poéticos', chapters: 12 },
  { id: 22, abbrev: 'ct', name: 'Cânticos', testament: 'AT', group: 'Poéticos', chapters: 8 },
  { id: 23, abbrev: 'is', name: 'Isaías', testament: 'AT', group: 'Profetas Maiores', chapters: 66 },
  { id: 24, abbrev: 'jr', name: 'Jeremias', testament: 'AT', group: 'Profetas Maiores', chapters: 52 },
  { id: 25, abbrev: 'lm', name: 'Lamentações', testament: 'AT', group: 'Profetas Maiores', chapters: 5 },
  { id: 26, abbrev: 'ez', name: 'Ezequiel', testament: 'AT', group: 'Profetas Maiores', chapters: 48 },
  { id: 27, abbrev: 'dn', name: 'Daniel', testament: 'AT', group: 'Profetas Maiores', chapters: 12 },
  { id: 28, abbrev: 'os', name: 'Oséias', testament: 'AT', group: 'Profetas Menores', chapters: 14 },
  { id: 29, abbrev: 'jl', name: 'Joel', testament: 'AT', group: 'Profetas Menores', chapters: 3 },
  { id: 30, abbrev: 'am', name: 'Amós', testament: 'AT', group: 'Profetas Menores', chapters: 9 },
  { id: 31, abbrev: 'ob', name: 'Obadias', testament: 'AT', group: 'Profetas Menores', chapters: 1 },
  { id: 32, abbrev: 'jn', name: 'Jonas', testament: 'AT', group: 'Profetas Menores', chapters: 4 },
  { id: 33, abbrev: 'mq', name: 'Miquéias', testament: 'AT', group: 'Profetas Menores', chapters: 7 },
  { id: 34, abbrev: 'na', name: 'Naum', testament: 'AT', group: 'Profetas Menores', chapters: 3 },
  { id: 35, abbrev: 'hc', name: 'Habacuque', testament: 'AT', group: 'Profetas Menores', chapters: 3 },
  { id: 36, abbrev: 'sf', name: 'Sofonias', testament: 'AT', group: 'Profetas Menores', chapters: 3 },
  { id: 37, abbrev: 'ag', name: 'Ageu', testament: 'AT', group: 'Profetas Menores', chapters: 2 },
  { id: 38, abbrev: 'zc', name: 'Zacarias', testament: 'AT', group: 'Profetas Menores', chapters: 14 },
  { id: 39, abbrev: 'ml', name: 'Malaquias', testament: 'AT', group: 'Profetas Menores', chapters: 4 },
  { id: 40, abbrev: 'mt', name: 'Mateus', testament: 'NT', group: 'Evangelhos', chapters: 28 },
  { id: 41, abbrev: 'mc', name: 'Marcos', testament: 'NT', group: 'Evangelhos', chapters: 16 },
  { id: 42, abbrev: 'lc', name: 'Lucas', testament: 'NT', group: 'Evangelhos', chapters: 24 },
  { id: 43, abbrev: 'jo', name: 'João', testament: 'NT', group: 'Evangelhos', chapters: 21 },
  { id: 44, abbrev: 'at', name: 'Atos', testament: 'NT', group: 'Histórico', chapters: 28 },
  { id: 45, abbrev: 'rm', name: 'Romanos', testament: 'NT', group: 'Cartas Paulinas', chapters: 16 },
  { id: 46, abbrev: '1co', name: '1 Coríntios', testament: 'NT', group: 'Cartas Paulinas', chapters: 16 },
  { id: 47, abbrev: '2co', name: '2 Coríntios', testament: 'NT', group: 'Cartas Paulinas', chapters: 13 },
  { id: 48, abbrev: 'gl', name: 'Gálatas', testament: 'NT', group: 'Cartas Paulinas', chapters: 6 },
  { id: 49, abbrev: 'ef', name: 'Efésios', testament: 'NT', group: 'Cartas Paulinas', chapters: 6 },
  { id: 50, abbrev: 'fp', name: 'Filipenses', testament: 'NT', group: 'Cartas Paulinas', chapters: 4 },
  { id: 51, abbrev: 'cl', name: 'Colossenses', testament: 'NT', group: 'Cartas Paulinas', chapters: 4 },
  { id: 52, abbrev: '1ts', name: '1 Tessalonicenses', testament: 'NT', group: 'Cartas Paulinas', chapters: 5 },
  { id: 53, abbrev: '2ts', name: '2 Tessalonicenses', testament: 'NT', group: 'Cartas Paulinas', chapters: 3 },
  { id: 54, abbrev: '1tm', name: '1 Timóteo', testament: 'NT', group: 'Cartas Paulinas', chapters: 6 },
  { id: 55, abbrev: '2tm', name: '2 Timóteo', testament: 'NT', group: 'Cartas Paulinas', chapters: 4 },
  { id: 56, abbrev: 'tt', name: 'Tito', testament: 'NT', group: 'Cartas Paulinas', chapters: 3 },
  { id: 57, abbrev: 'fm', name: 'Filemom', testament: 'NT', group: 'Cartas Paulinas', chapters: 1 },
  { id: 58, abbrev: 'hb', name: 'Hebreus', testament: 'NT', group: 'Cartas Gerais', chapters: 13 },
  { id: 59, abbrev: 'tg', name: 'Tiago', testament: 'NT', group: 'Cartas Gerais', chapters: 5 },
  { id: 60, abbrev: '1pe', name: '1 Pedro', testament: 'NT', group: 'Cartas Gerais', chapters: 5 },
  { id: 61, abbrev: '2pe', name: '2 Pedro', testament: 'NT', group: 'Cartas Gerais', chapters: 3 },
  { id: 62, abbrev: '1jo', name: '1 João', testament: 'NT', group: 'Cartas Gerais', chapters: 5 },
  { id: 63, abbrev: '2jo', name: '2 João', testament: 'NT', group: 'Cartas Gerais', chapters: 1 },
  { id: 64, abbrev: '3jo', name: '3 João', testament: 'NT', group: 'Cartas Gerais', chapters: 1 },
  { id: 65, abbrev: 'jd', name: 'Judas', testament: 'NT', group: 'Cartas Gerais', chapters: 1 },
  { id: 66, abbrev: 'ap', name: 'Apocalipse', testament: 'NT', group: 'Profético', chapters: 22 },
];

export const BOOK_BY_ID = new Map<number, BibleBook>(BIBLE_BOOKS.map((b) => [b.id, b]));
export const BOOK_BY_ABBREV = new Map<string, BibleBook>(BIBLE_BOOKS.map((b) => [b.abbrev, b]));
