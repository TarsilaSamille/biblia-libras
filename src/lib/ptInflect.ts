/**
 * Regras leves de plural, conjugação verbal e sinônimos curados em português
 * para ligar formas flexionadas do texto bíblico aos lemas em Libras
 * (ex.: "falou" -> "falar", "casas" -> "casa", "disse" -> "dizer" / "falar").
 */

// Formas irregulares frequentes em textos bíblicos -> lema(s) normalizados (sem acento).
const IRREGULAR_LEMMAS: Record<string, string[]> = {
  // ir / dar / ver / crer / viver / existir / fazer / escrever / seguir / dever / sentar / acusar
  va: ['ir'],
  creiam: ['crer', 'acreditar'],
  viviam: ['viver'],
  vivia: ['viver'],
  existe: ['existir'],
  existem: ['existir'],
  faco: ['fazer'],
  escrevi: ['escrever'],
  escreveu: ['escrever'],
  escreveram: ['escrever'],
  devia: ['dever'],
  deviam: ['dever'],
  assentado: ['sentar'],
  assentada: ['sentar'],
  assentados: ['sentar'],
  assentadas: ['sentar'],
  acusacao: ['acusar'],
  acusacoes: ['acusar'],
  riqueza: ['rico'],
  riquezas: ['rico'],
  ave: ['passaro'],
  aves: ['passaro'],
  companheiro: ['amigo'],
  companheiros: ['amigo'],
  plenamente: ['cheio'],
  pleno: ['cheio'],
  plena: ['cheio'],
  siga: ['seguir'],
  sigam: ['seguir'],
  segue: ['seguir'],
  seguem: ['seguir'],
  seguia: ['seguir'],
  seguiam: ['seguir'],
  seguiu: ['seguir'],
  seguiram: ['seguir'],
  // dizer / falar
  digo: ['dizer', 'falar'],
  diga: ['dizer', 'falar'],
  digam: ['dizer', 'falar'],
  digamos: ['dizer', 'falar'],
  disse: ['dizer', 'falar'],
  disseram: ['dizer', 'falar'],
  dissemos: ['dizer', 'falar'],
  disser: ['dizer', 'falar'],
  disseres: ['dizer', 'falar'],
  dirao: ['dizer', 'falar'],
  direi: ['dizer', 'falar'],
  dira: ['dizer', 'falar'],
  dizia: ['dizer', 'falar'],
  diziam: ['dizer', 'falar'],
  diz: ['dizer', 'falar'],
  dizem: ['dizer', 'falar'],
  dizendo: ['dizer', 'falar'],
  dito: ['dizer', 'falar'],
  // morrer / morte / escrever / trabalhar / tristeza / saudação
  morte: ['morrer'],
  morto: ['morrer'],
  morta: ['morrer'],
  mortos: ['morrer'],
  mortas: ['morrer'],
  escrito: ['escrever'],
  escrita: ['escrever'],
  escritos: ['escrever'],
  escritas: ['escrever'],
  trabalho: ['trabalhar'],
  trabalhos: ['trabalhar'],
  tristeza: ['triste'],
  saudacoes: ['saudar', 'saudacao'],
  saudacao: ['saudar'],
  duas: ['dois'],
  pes: ['pe'],
  ama: ['amar'],
  amam: ['amar'],
  ame: ['amar'],
  amem: ['amar'],
  // querer / conhecer / saber / vir / fazer / ter / ser / estar / haver
  quiser: ['querer'],
  quiserem: ['querer'],
  conheco: ['conhecer'],
  conhece: ['conhecer'],
  conhecem: ['conhecer'],
  sei: ['saber'],
  saiba: ['saber'],
  saibam: ['saber'],
  venha: ['vir'],
  venham: ['vir'],
  vejam: ['ver'],
  veja: ['ver'],
  farei: ['fazer'],
  fara: ['fazer'],
  farao: ['fazer'],
  faca: ['fazer'],
  facas: ['fazer'],
  sou: ['ser'],
  somos: ['ser'],
  sendo: ['ser'],
  sido: ['ser'],
  for: ['ser'],
  forem: ['ser'],
  tenho: ['ter'],
  temos: ['ter'],
  tenha: ['ter'],
  tenham: ['ter'],
  terem: ['ter'],
  estiver: ['estar'],
  esteja: ['estar'],
  estejam: ['estar'],
  haviam: ['haver'],
  tomou: ['tomar', 'pegar'],
  levantou: ['levantar'],
  levante: ['levantar'],
  gerou: ['gerar'],
  geraram: ['gerar'],
  gerar: ['nascer', 'criar'],
  reparos: ['reparar', 'consertar'],
  principio: ['comeco', 'inicio'],
  oucam: ['ouvir', 'escutar'],
  ouca: ['ouvir', 'escutar'],
  dou: ['dar'],
  darei: ['dar'],
  faze: ['fazer'],
  fizer: ['fazer'],
  fizerem: ['fazer'],
  vier: ['vir'],
  vierem: ['vir'],
  vivam: ['viver'],
  viva: ['viver'],
  fiquem: ['ficar'],
  fique: ['ficar'],
  entregue: ['entregar'],
  entreguem: ['entregar'],
  dirigiu: ['dirigir'],
  aproximaram: ['aproximar'],
  aproximou: ['aproximar'],
  houve: ['haver', 'ter'],
  tivesse: ['ter'],
  tivessem: ['ter'],
  terao: ['ter'],
  asseguro: ['afirmar', 'garantir'],
  mata: ['matar'],
  matam: ['matar'],
  matar: ['morrer'],
  verdadeiro: ['verdade'],
  verdadeira: ['verdade'],
  verdadeiros: ['verdade'],
  verdadeiras: ['verdade'],
  bendito: ['abencoar', 'abencoado'],
  bendita: ['abencoar', 'abencoado'],
  semelhante: ['igual', 'parecido'],
  semelhantes: ['igual', 'parecido'],
  servico: ['trabalhar', 'servir'],
  servicos: ['trabalhar', 'servir'],
  // ir
  foi: ['ir'],
  foram: ['ir'],
  fui: ['ir'],
  fomos: ['ir'],
  vai: ['ir'],
  vao: ['ir'],
  vou: ['ir'],
  vamos: ['ir'],
  ia: ['ir'],
  iam: ['ir'],
  indo: ['ir'],
  ido: ['ir'],
  // vir
  veio: ['vir'],
  vieram: ['vir'],
  vim: ['vir'],
  viemos: ['vir'],
  vem: ['vir'],
  vinha: ['vir'],
  vinham: ['vir'],
  vindo: ['vir'],
  vinda: ['vir'],
  // ver
  viu: ['ver'],
  viram: ['ver'],
  vi: ['ver'],
  vimos: ['ver'],
  ve: ['ver'],
  veem: ['ver'],
  vera: ['ver'],
  verao: ['ver'],
  via: ['ver'],
  viam: ['ver'],
  vendo: ['ver'],
  visto: ['ver'],
  // fazer
  fez: ['fazer'],
  fizeram: ['fazer'],
  fiz: ['fazer'],
  fizemos: ['fazer'],
  faz: ['fazer'],
  fazem: ['fazer'],
  fazia: ['fazer'],
  faziam: ['fazer'],
  fazendo: ['fazer'],
  feito: ['fazer'],
  feita: ['fazer'],
  feitos: ['fazer'],
  feitas: ['fazer'],
  // dar
  deu: ['dar'],
  deram: ['dar'],
  dei: ['dar'],
  demos: ['dar'],
  da: ['dar'],
  dao: ['dar'],
  dava: ['dar'],
  davam: ['dar'],
  dando: ['dar'],
  dado: ['dar'],
  dada: ['dar'],
  // ter
  teve: ['ter'],
  tiveram: ['ter'],
  tive: ['ter'],
  tivemos: ['ter'],
  tem: ['ter'],
  tinha: ['ter'],
  tinham: ['ter'],
  tendo: ['ter'],
  tido: ['ter'],
  // saber
  soube: ['saber'],
  souberam: ['saber'],
  sabe: ['saber'],
  sabem: ['saber'],
  sabia: ['saber'],
  sabiam: ['saber'],
  sabendo: ['saber'],
  // poder
  pode: ['poder'],
  podem: ['poder'],
  podia: ['poder'],
  podiam: ['poder'],
  podendo: ['poder'],
  // trazer
  trouxe: ['trazer'],
  trouxeram: ['trazer'],
  traz: ['trazer'],
  trazem: ['trazer'],
  trazendo: ['trazer'],
  // ouvir / escutar
  ouviu: ['ouvir', 'escutar'],
  ouviram: ['ouvir', 'escutar'],
  ouvi: ['ouvir', 'escutar'],
  ouvimos: ['ouvir', 'escutar'],
  ouve: ['ouvir', 'escutar'],
  ouvem: ['ouvir', 'escutar'],
  ouvia: ['ouvir', 'escutar'],
  ouvindo: ['ouvir', 'escutar'],
  ouvido: ['ouvir', 'escutar'],
  // sair / entrar / cair
  saiu: ['sair'],
  sairam: ['sair'],
  sai: ['sair'],
  saindo: ['sair'],
  caiu: ['cair'],
  cairam: ['cair'],
  cai: ['cair'],
  caindo: ['cair'],
  // pôr / colocar
  pos: ['por', 'colocar'],
  puseram: ['por', 'colocar'],
  poe: ['por', 'colocar'],
  pondo: ['por', 'colocar'],
  posto: ['por', 'colocar'],
  // crer / acreditar
  creu: ['crer', 'acreditar'],
  creram: ['crer', 'acreditar'],
  cre: ['crer', 'acreditar'],
  creem: ['crer', 'acreditar'],
  creia: ['crer', 'acreditar'],
  crendo: ['crer', 'acreditar'],
  // ser / estar (evita "da"/"e"/"o" por causa de stopwords)
  era: ['ser'],
  eram: ['ser'],
  serao: ['ser'],
  serem: ['ser'],
  estava: ['estar'],
  estavam: ['estar'],
  esteve: ['estar'],
  estiveram: ['estar'],
  // pedir / produzir / julgar / querer / receber / encontrar / levar
  pecam: ['pedir'],
  pede: ['pedir'],
  pedem: ['pedir'],
  pedirem: ['pedir'],
  produz: ['produzir'],
  julguem: ['julgar'],
  julgarem: ['julgar'],
  querem: ['querer'],
  recebe: ['receber'],
  recebem: ['receber'],
  encontra: ['encontrar', 'achar'],
  encontram: ['encontrar', 'achar'],
  encontrarao: ['encontrar', 'achar'],
  leva: ['levar'],
  levam: ['levar'],
  repara: ['reparar'],
  voltando: ['voltar'],
  devoradores: ['devorar'],
  peles: ['pele'],
  semelhantemente: ['semelhante', 'igual'],
  // adjetivos e formas verbais frequentes (Mateus 7 / Evangelhos)
  aberta: ['abrir', 'aberto'],
  aberto: ['abrir'],
  boa: ['bom'],
  boas: ['bom'],
  bons: ['bom'],
  dara: ['dar'],
  deem: ['dar'],
  facam: ['fazer'],
  reconhecerao: ['reconhecer'],
  conheci: ['conhecer'],
  busquem: ['buscar'],
  busca: ['buscar'],
  batam: ['bater'],
  bate: ['bater'],
  afastem: ['afastar'],
  atirem: ['atirar'],
  deixe: ['deixar'],
  caes: ['cao', 'cachorro'],
  // plurais irregulares comuns
  homens: ['homem'],
  mulheres: ['mulher'],
  maos: ['mao'],
  coracoes: ['coracao'],
  nacoes: ['nacao'],
  oracoes: ['oracao'],
  irmoes: ['irmao'],
  irmaos: ['irmao'],
  pais: ['pai'],
  luzes: ['luz'],
  vozes: ['voz'],
  raizes: ['raiz'],
  paises: ['pais'],
  ceus: ['ceu'],
  leis: ['lei'],
  reis: ['rei'],
  deuses: ['deus'],
};

// Sinônimos seguros e diretos para termos comuns sem risco de falso cognato.
const SYNONYMS: Record<string, string[]> = {
  caminhar: ['andar'],
  falar: ['dizer', 'conversar'],
  dizer: ['falar'],
  escutar: ['ouvir'],
  ouvir: ['escutar'],
  olhar: ['ver'],
  encontrar: ['achar'],
  achar: ['encontrar'],
  crer: ['acreditar'],
  acreditar: ['crer'],
  feliz: ['alegre'],
  alegre: ['feliz'],
  estrada: ['caminho'],
  caminho: ['estrada'],
  lar: ['casa'],
  gente: ['povo'],
  colocar: ['por', 'botar'],
  pegar: ['tomar'],
  receber: ['ganhar'],
  iniciar: ['comecar'],
  comecar: ['iniciar'],
  terminar: ['acabar'],
  acabar: ['terminar'],
  responder: ['falar'],
  perguntar: ['duvida'],
};

const REGULAR_VERB_SUFFIXES: ReadonlyArray<[string, string[]]> = [
  ['arao', ['ar']],
  ['erao', ['er']],
  ['irao', ['ir']],
  ['arem', ['ar']],
  ['erem', ['er']],
  ['irem', ['ir']],
  ['ando', ['ar']],
  ['aram', ['ar']],
  ['asse', ['ar']],
  ['assem', ['ar']],
  ['aria', ['ar']],
  ['ariam', ['ar']],
  ['avam', ['ar']],
  ['ava', ['ar']],
  ['amos', ['ar']],
  ['ara', ['ar']],
  ['arei', ['ar']],
  ['ado', ['ar']],
  ['ada', ['ar']],
  ['ados', ['ar']],
  ['adas', ['ar']],
  ['am', ['ar']],
  ['ou', ['ar']],
  ['endo', ['er']],
  ['eram', ['er']],
  ['esse', ['er']],
  ['essem', ['er']],
  ['eria', ['er']],
  ['eriam', ['er']],
  ['emos', ['er']],
  ['era', ['er']],
  ['erei', ['er']],
  ['em', ['ar', 'er']],
  ['eu', ['er']],
  ['ido', ['er', 'ir']],
  ['ida', ['er', 'ir']],
  ['idos', ['er', 'ir']],
  ['idas', ['er', 'ir']],
  ['indo', ['ir']],
  ['iram', ['ir']],
  ['isse', ['ir']],
  ['issem', ['ir']],
  ['iria', ['ir']],
  ['iriam', ['ir']],
  ['imos', ['ir']],
  ['ira', ['ir']],
  ['irei', ['ir']],
  ['iu', ['ir']],
  ['a', ['ar']],
  ['e', ['ar', 'er']],
  ['o', ['ar', 'er', 'ir']],
];

/**
 * Gera formas candidatas (base singular, infinitivo verbal e sinônimos) para
 * uma palavra já normalizada (minúscula e sem acentos).
 * Retorna apenas formas derivadas — nunca repete a própria palavra de entrada.
 */
export function portugueseLookupCandidates(normWord: string): string[] {
  if (!normWord || normWord.length < 2 || normWord.includes(' ')) {
    return [];
  }

  // Para palavras de 2 letras, aceita apenas irregulares explícitos seguros
  // (ex.: "va" -> "ir", "vi"/"ve" -> "ver", "ia" -> "ir"), evitando falsos positivos.
  if (normWord.length === 2) {
    const shortIrreg = IRREGULAR_LEMMAS[normWord];
    if (!shortIrreg || normWord === 'da' || normWord === 'de') {
      return [];
    }
    const shortOut: string[] = [];
    const shortSeen = new Set<string>([normWord]);
    for (const lemma of shortIrreg) {
      if (!shortSeen.has(lemma)) {
        shortSeen.add(lemma);
        shortOut.push(lemma);
      }
    }
    return shortOut;
  }

  const out: string[] = [];
  const seen = new Set<string>([normWord]);
  const push = (w: string) => {
    if (w && w.length >= 2 && !seen.has(w)) {
      seen.add(w);
      out.push(w);
    }
  };

  // 1) Irregulares diretos
  const irreg = IRREGULAR_LEMMAS[normWord];
  if (irreg) {
    for (const lemma of irreg) {
      push(lemma);
      for (const syn of SYNONYMS[lemma] ?? []) push(syn);
    }
  }

  // 2) Sinônimo direto
  for (const syn of SYNONYMS[normWord] ?? []) push(syn);

  // 3) Advérbios em -mente (ex.: "claramente" -> "claro") e adjetivo feminino (-a -> -o)
  if (normWord.length >= 7 && normWord.endsWith('mente')) {
    const base = normWord.slice(0, -5);
    push(base);
    if (base.endsWith('a')) push(base.slice(0, -1) + 'o');
  }
  if (normWord.length >= 4 && normWord.endsWith('a')) {
    push(normWord.slice(0, -1) + 'o');
  }

  // 4) Verbos regulares (ex.: "falando" -> "falar", "andou" -> "andar", "abriu" -> "abrir")
  for (const [suffix, infs] of REGULAR_VERB_SUFFIXES) {
    const minStem = suffix.length === 1 ? 3 : 2;
    if (normWord.endsWith(suffix) && normWord.length - suffix.length >= minStem) {
      const stem = normWord.slice(0, -suffix.length);
      for (const inf of infs) {
        const lemma = stem + inf;
        push(lemma);
        for (const syn of SYNONYMS[lemma] ?? []) push(syn);
      }
    }
  }

  // 4) Plurais regulares (ex.: "casas" -> "casa", "flores" -> "flor", "animais" -> "animal")
  if (normWord.length >= 4 && normWord.endsWith('s')) {
    if (normWord.endsWith('oes') || normWord.endsWith('aes') || normWord.endsWith('aos')) {
      push(normWord.slice(0, -3) + 'ao');
    } else if (normWord.endsWith('ais') || normWord.endsWith('eis') || normWord.endsWith('ois')) {
      push(normWord.slice(0, -2) + 'l');
    } else if (normWord.endsWith('ns')) {
      push(normWord.slice(0, -2) + 'm');
    } else if (normWord.endsWith('es') && normWord.length >= 5) {
      push(normWord.slice(0, -2));
      push(normWord.slice(0, -1));
    } else {
      push(normWord.slice(0, -1));
    }
  }

  return out;
}
