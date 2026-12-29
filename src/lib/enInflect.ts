/**
 * Lightweight English morphological lookup candidate generator for ASL/BSL
 * glossary matching in Bible verses (e.g., "loves" -> "love", "prayed" -> "pray",
 * "praying" -> "pray", "churches" -> "church", "stories" -> "story").
 */

const IRREGULAR_LEMMAS: Record<string, string[]> = {
  am: ['be'],
  is: ['be'],
  are: ['be'],
  was: ['be'],
  were: ['be'],
  been: ['be'],
  being: ['be'],
  men: ['man'],
  women: ['woman'],
  children: ['child'],
  people: ['person'],
  feet: ['foot'],
  hands: ['hand'],
  eyes: ['eye'],
  ears: ['ear'],
  lives: ['life', 'live'],
  lived: ['live'],
  living: ['live'],
  died: ['die'],
  dying: ['die'],
  said: ['say'],
  says: ['say'],
  saying: ['say'],
  told: ['tell'],
  came: ['come'],
  went: ['go'],
  gone: ['go'],
  goes: ['go'],
  saw: ['see'],
  seen: ['see'],
  gave: ['give'],
  given: ['give'],
  giving: ['give'],
  took: ['take'],
  taken: ['take'],
  made: ['make'],
  knew: ['know'],
  known: ['know'],
  heard: ['hear'],
  began: ['begin'],
  begun: ['begin'],
  spoke: ['speak'],
  spoken: ['speak'],
  wrote: ['write'],
  written: ['write'],
  rose: ['rise'],
  risen: ['rise'],
  born: ['birth', 'bear'],
  forgave: ['forgive'],
  forgiven: ['forgive'],
  forgiving: ['forgive'],
  blessed: ['bless'],
  saved: ['save'],
  saving: ['save'],
  believed: ['believe'],
  believing: ['believe'],
  prayed: ['pray'],
  praying: ['pray'],
  loved: ['love'],
  loving: ['love'],
  created: ['create'],
  creating: ['create'],
  sinned: ['sin'],
  sinning: ['sin'],
  sins: ['sin'],
  faithful: ['faith'],
  holy: ['holiness'],
  peaceful: ['peace'],
  truthful: ['truth'],
  graceful: ['grace'],
  merciful: ['mercy'],
  thankful: ['thank'],
  thanks: ['thank'],
  thanked: ['thank'],
  thanking: ['thank'],
  fathers: ['father'],
  mothers: ['mother'],
  brothers: ['brother'],
  sisters: ['sister'],
  friends: ['friend'],
  kings: ['king'],
  lords: ['lord'],
  angels: ['angel'],
  gods: ['god'],
  heavens: ['heaven'],
  hearts: ['heart'],
  spirits: ['spirit'],
  words: ['word'],
  works: ['work'],
  houses: ['house'],
  homes: ['home'],
  churches: ['church'],
  prayers: ['prayer', 'pray'],
  miracles: ['miracle'],
  disciples: ['disciple'],
  apostles: ['apostle'],
  prophets: ['prophet'],
  nations: ['nation'],
  waters: ['water'],
  breads: ['bread'],
  lights: ['light'],
  stones: ['stone'],
  trees: ['tree'],
  stars: ['star'],
  days: ['day'],
  nights: ['night'],
  years: ['year'],
  times: ['time'],
};

export function englishLookupCandidates(normWord: string): string[] {
  if (!normWord || normWord.length < 2) return [];
  const out: string[] = [];
  const push = (w: string) => {
    if (w && w.length >= 2 && w !== normWord && !out.includes(w)) out.push(w);
  };

  const irr = IRREGULAR_LEMMAS[normWord];
  if (irr) {
    for (const c of irr) push(c);
  }

  // Strip possessive / contractions if present
  if (normWord.endsWith("'s") || normWord.endsWith('’s')) {
    push(normWord.slice(0, -2));
  }

  // Plurals / 3rd-person singular
  if (normWord.length > 4 && normWord.endsWith('ies')) {
    push(normWord.slice(0, -3) + 'y');
  }
  if (normWord.length > 4 && normWord.endsWith('es')) {
    push(normWord.slice(0, -2));
    push(normWord.slice(0, -1));
  }
  if (normWord.length > 3 && normWord.endsWith('s') && !normWord.endsWith('ss')) {
    push(normWord.slice(0, -1));
  }

  // Past tense -ed
  if (normWord.length > 4 && normWord.endsWith('ied')) {
    push(normWord.slice(0, -3) + 'y');
  }
  if (normWord.length > 4 && normWord.endsWith('ed')) {
    const stem = normWord.slice(0, -2);
    push(stem);
    push(stem + 'e');
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
  }

  // Present participle -ing
  if (normWord.length > 5 && normWord.endsWith('ing')) {
    const stem = normWord.slice(0, -3);
    push(stem);
    push(stem + 'e');
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      push(stem.slice(0, -1));
    }
  }

  // Adverb -ly
  if (normWord.length > 4 && normWord.endsWith('ly')) {
    push(normWord.slice(0, -2));
  }

  return out;
}
