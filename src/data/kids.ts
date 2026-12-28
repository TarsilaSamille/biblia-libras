export type KidsCategory = 'desenhos' | 'musicas';

export interface KidsVideoItem {
  id: string;
  category: KidsCategory;
  order: number;
  title: string;
  series: string;
  channel: string;
  duration: string;
  videoId: string;
  summary: string;
  /** Trechos/palavras-chave em português para estudo e destaque de sinais em Libras. */
  studyLines: string[];
  /** Nota opcional (ex.: volume ou tipo de episódio). */
  badge?: string;
}

export const KIDS_SERIES_CREDITS = {
  desenhos: {
    name: 'Min e as Mãozinhas',
    description:
      'Primeira animação brasileira criada inteiramente em Libras, com episódios curtos que ensinam sinais do cotidiano para crianças surdas e ouvintes.',
    channelUrl: 'https://www.youtube.com/results?search_query=Min+e+as+M%C3%A3ozinhas+oficial',
  },
  musicas: {
    name: '3 Palavrinhas em Libras',
    description:
      'Clipes musicais infantis cristãos oficiais do canal 3Palavrinhas interpretados em Libras.',
    channelUrl: 'https://www.youtube.com/results?search_query=3+Palavrinhas+em+Libras+oficial',
  },
} as const;

export const KIDS_VIDEOS: KidsVideoItem[] = [
  // ---- Desenhos: Min e as Mãozinhas ----
  {
    id: 'min-ep01',
    category: 'desenhos',
    order: 1,
    title: 'EP 01 — Cadê?',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '8:26',
    videoId: 'zNCczm3jzgo',
    badge: 'Episódio 1',
    summary:
      'Min explora o mundo ao seu redor procurando objetos e pessoas queridas, apresentando sinais simples de pergunta e localização.',
    studyLines: [
      'Cadê? Onde está? Vamos procurar juntos.',
      'Olho, mão, casa, amigo, encontrar e alegria.',
    ],
  },
  {
    id: 'min-ep02',
    category: 'desenhos',
    order: 2,
    title: 'EP 02 — Presente',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '5:30',
    videoId: 'Rgphn9dLAz4',
    badge: 'Episódio 2',
    summary:
      'Um presente misterioso desperta curiosidade e carinho, trabalhando sinais de troca, surpresa e gratidão.',
    studyLines: [
      'Presente, dar, receber, obrigado e surpresa.',
      'Coração, amigo, família e feliz.',
    ],
  },
  {
    id: 'min-ep03',
    category: 'desenhos',
    order: 3,
    title: 'EP 03 — Presente Surpresa',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '6:22',
    videoId: '3THhbtzyw_Y',
    badge: 'Episódio 3',
    summary:
      'Continuação divertida com novas descobertas e expressões faciais em Libras para contar histórias.',
    studyLines: [
      'Abrir, descobrir, olhar, rir e compartilhar.',
      'Bom, grande, pequeno, novo e gostar.',
    ],
  },
  {
    id: 'min-ep04',
    category: 'desenhos',
    order: 4,
    title: 'EP 04 — As Cores Sumiram',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '6:49',
    videoId: 'lFGtxNYiGAc',
    badge: 'Episódio 4',
    summary:
      'Uma aventura visual para aprender e praticar sinais ligados às cores, água e natureza.',
    studyLines: [
      'Água, céu, terra, flor, luz e cor.',
      'Azul, verde, amarelo, vermelho e branco.',
    ],
  },
  {
    id: 'min-ep05',
    category: 'desenhos',
    order: 5,
    title: 'EP 05 — Aniversário',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '7:21',
    videoId: 'azV5_OWsxCI',
    badge: 'Episódio 5',
    summary:
      'Festa, família e celebração com vocabulário cotidiano muito usado em encontros com crianças.',
    studyLines: [
      'Festa, bolo, cantar, brincar, família e paz.',
      'Parabéns, alegria, dia, tempo e amor.',
    ],
  },
  {
    id: 'min-ep06',
    category: 'desenhos',
    order: 6,
    title: 'EP 06 — Natal',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '4:36',
    videoId: 'qRbJGCsD8BA',
    badge: 'Episódio 6',
    summary:
      'Episódio temático de Natal com sinais ligados a esperança, união, estrela e família.',
    studyLines: [
      'Estrela, noite, luz, paz, esperança e amor.',
      'Família, casa, presente, criança e agradecer.',
    ],
  },
  {
    id: 'min-ep07',
    category: 'desenhos',
    order: 7,
    title: 'EP 07 — Você Gosta?',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '7:51',
    videoId: 'OaXxIwOZIYk',
    badge: 'Episódio 7',
    summary:
      'Perguntas e respostas em Libras sobre preferências, expressando gostar, não gostar e escolher.',
    studyLines: [
      'Você gosta? Eu gosto, eu quero, comer e beber.',
      'Pão, água, fruta, doce, bom e bonito.',
    ],
  },
  {
    id: 'min-ep08',
    category: 'desenhos',
    order: 8,
    title: 'EP 08 — Brincar',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '7:45',
    videoId: 'bU2nAKxnpvs',
    badge: 'Episódio 8',
    summary:
      'Brincadeiras, amizade e movimento com foco em verbos de ação e expressão corporal em Libras.',
    studyLines: [
      'Brincar, correr, pular, cair, levantar e ajudar.',
      'Amigo, junto, mãos, sorriso e aprender.',
    ],
  },
  {
    id: 'min-ep09',
    category: 'desenhos',
    order: 9,
    title: 'EP 09 — Iara',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '6:30',
    videoId: 'OGKfdaP2aig',
    badge: 'Episódio 9',
    summary:
      'História inspirada no folclore brasileiro contada de forma visual e acessível em Libras.',
    studyLines: [
      'Rio, água, peixe, cantar, ouvir e história.',
      'Natureza, céu, noite, coração e cuidado.',
    ],
  },
  {
    id: 'min-especial',
    category: 'desenhos',
    order: 10,
    title: 'Especial — Min e o Gênio',
    series: 'Min e as Mãozinhas',
    channel: 'Min e as mãozinhas',
    duration: '21:42',
    videoId: '1RX12xORxFE',
    badge: 'Especial',
    summary:
      'Episódio estendido com narrativa completa em Libras para treinar compreensão contínua.',
    studyLines: [
      'Pedir, sonhar, acreditar, caminhar, voltar e cuidar.',
      'Sabedoria, verdade, bondade, amigo e família.',
    ],
  },

  // ---- Músicas: 3 Palavrinhas em Libras ----
  {
    id: '3p-3palavrinhas',
    category: 'musicas',
    order: 1,
    title: '3 Palavrinhas',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '1:54',
    videoId: 'b_ESSe_1AXE',
    badge: 'Vol. 1',
    summary:
      'Canção tema do projeto em Libras, celebrando a mensagem simples de que Deus é amor.',
    studyLines: [
      'Tema: Deus é amor.',
      'Sinais para praticar: Deus, amor, coração, cantar e alegria.',
    ],
  },
  {
    id: '3p-o-sabao',
    category: 'musicas',
    order: 2,
    title: 'O Sabão',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '2:34',
    videoId: 'IrlKr7o5snM',
    badge: 'Vol. 1',
    summary:
      'Clássico infantil em Libras sobre limpeza do rosto, das mãos e do coração diante de Deus.',
    studyLines: [
      'Tema: limpar o rosto, as mãos e o coração.',
      'Sinais para praticar: água, lavar, mão, rosto, coração e pecado.',
    ],
  },
  {
    id: '3p-toc-toc',
    category: 'musicas',
    order: 3,
    title: 'Toc Toc Toc',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '2:17',
    videoId: 'IM5V9y9ROQs',
    badge: 'Vol. 2',
    summary:
      'Música interativa com gestos claros sobre abrir a porta do coração para Jesus entrar.',
    studyLines: [
      'Tema: abrir a porta do coração.',
      'Sinais para praticar: porta, abrir, entrar, Jesus, coração e morar.',
    ],
  },
  {
    id: '3p-deus-e-tao-bom',
    category: 'musicas',
    order: 4,
    title: 'Deus É Tão Bom',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '2:20',
    videoId: 'AEFT7YS4KQY',
    badge: 'Vol. 4',
    summary:
      'Louvor simples e repetitivo ideal para iniciantes memorizarem sinais fundamentais.',
    studyLines: [
      'Tema: gratidão pela bondade de Deus.',
      'Sinais para praticar: Deus, bom, amar, eu e para sempre.',
    ],
  },
  {
    id: '3p-pedro-tiago-joao',
    category: 'musicas',
    order: 5,
    title: 'Pedro, Tiago, João no Barquinho',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '2:53',
    videoId: 'TplleGt2T2g',
    badge: 'Vol. 4',
    summary:
      'Canção bíblica tradicional sobre os discípulos pescando no mar e o milagre de Jesus.',
    studyLines: [
      'Tema: pesca maravilhosa com os discípulos.',
      'Sinais para praticar: Pedro, Tiago, João, barco, mar, rede e peixe.',
    ],
  },
  {
    id: '3p-estatua-de-sal',
    category: 'musicas',
    order: 6,
    title: 'Estátua de Sal',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '3:21',
    videoId: 'zK8lc_OQ1Hc',
    badge: 'Vol. 4',
    summary:
      'Música animada com referência à história bíblica de Ló, ótima para ritmo e expressão.',
    studyLines: [
      'Tema: olhar para frente e obedecer.',
      'Sinais para praticar: olhar, atrás, sal, cidade, fugir e Deus.',
    ],
  },
  {
    id: '3p-se-jesus-e-teu-amigo',
    category: 'musicas',
    order: 7,
    title: 'Se Jesus É Teu Amigo',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '2:52',
    videoId: 'ZTu8Qz56ork',
    badge: 'Vol. 5',
    summary:
      'Canção participativa com comandos simples para envolver crianças e famílias.',
    studyLines: [
      'Tema: amizade com Jesus e alegria.',
      'Sinais para praticar: Jesus, amigo, palma, mão, pé e dizer.',
    ],
  },
  {
    id: '3p-louvai-o',
    category: 'musicas',
    order: 8,
    title: 'Louvai-O',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '2:55',
    videoId: 'Pa-4WyO-7rg',
    badge: 'Vol. 5',
    summary:
      'Cântico bíblico de louvor com vocabulário recorrente nos Salmos e cultos infantis.',
    studyLines: [
      'Tema: louvar a Deus em todo o tempo.',
      'Sinais para praticar: louvar, Deus, cantar, céu, terra e glória.',
    ],
  },
  {
    id: '3p-cabeca-ombro',
    category: 'musicas',
    order: 9,
    title: 'Cabeça, Ombro, Joelho e Pé',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '2:30',
    videoId: 'vd3rI4I4z5M',
    badge: 'Vol. 7',
    summary:
      'Música clássica para fixar sinais das partes do corpo de maneira divertida.',
    studyLines: [
      'Tema: partes do corpo humano.',
      'Sinais para praticar: cabeça, olho, ouvido, boca, nariz e pé.',
    ],
  },
  {
    id: '3p-eu-preciso-de-voce',
    category: 'musicas',
    order: 10,
    title: 'Eu Preciso de Você',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '3:37',
    videoId: 'gQtmkj1SIJA',
    badge: 'Vol. 7',
    summary:
      'Canção sobre comunhão, amizade e cuidado mútuo interpretada em Libras.',
    studyLines: [
      'Tema: comunhão e cuidado entre amigos.',
      'Sinais para praticar: precisar, amigo, irmão, ajudar, amar e paz.',
    ],
  },
  {
    id: '3p-andando-com-cristo',
    category: 'musicas',
    order: 11,
    title: 'Andando com Cristo',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '3:20',
    videoId: 'gz3etWH4FJg',
    badge: 'Vol. 7',
    summary:
      'Música sobre caminhar com fé e coragem no dia a dia.',
    studyLines: [
      'Tema: caminhar com Cristo todos os dias.',
      'Sinais para praticar: andar, Cristo, caminho, luz, fé e força.',
    ],
  },
  {
    id: '3p-hora-de-dormir',
    category: 'musicas',
    order: 12,
    title: 'Hora de Dormir',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '3:09',
    videoId: 'kt5vXaFWMe8',
    badge: 'Vol. 9',
    summary:
      'Canção suave para a rotina da noite, oração e descanso em família.',
    studyLines: [
      'Tema: noite, descanso, pai e oração.',
      'Sinais para praticar: dormir, noite, orar, pai, paz e sonhar.',
    ],
  },
  {
    id: '3p-ninguem-e-igual',
    category: 'musicas',
    order: 13,
    title: 'Ninguém É Igual a Jesus',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '3:04',
    videoId: 'VXv6NeFtylU',
    badge: 'Vol. 10',
    summary:
      'Louvor sobre o cuidado único de Jesus e Seu amor pelas crianças.',
    studyLines: [
      'Tema: o amor único de Jesus.',
      'Sinais para praticar: Jesus, grande, amar, cuidar, verdade e vida.',
    ],
  },
  {
    id: '3p-vol6-completo',
    category: 'musicas',
    order: 14,
    title: 'Volume 6 Completo em Libras',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '27:34',
    videoId: 'GJxr0pImA9Y',
    badge: 'Completo',
    summary:
      'Coletânea completa do Volume 6 em Libras para assistir em sequência.',
    studyLines: [
      'Coletânea completa com diversas músicas em Libras.',
      'Use o player ou abra no YouTube para acompanhar capítulos e legendas.',
    ],
  },
  {
    id: '3p-vol7-completo',
    category: 'musicas',
    order: 15,
    title: 'Volume 7 Completo em Libras',
    series: '3 Palavrinhas em Libras',
    channel: '3Palavrinhas',
    duration: '24:21',
    videoId: 'HL4mg2b9JpY',
    badge: 'Completo',
    summary:
      'Coletânea completa do Volume 7 em Libras para maratonas infantis.',
    studyLines: [
      'Coletânea completa com diversas músicas em Libras.',
      'Use o player ou abra no YouTube para acompanhar capítulos e legendas.',
    ],
  },
];
