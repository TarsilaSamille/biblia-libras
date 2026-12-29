/**
 * Complete credits, channel URLs, and licenses for every ASL & BSL source
 * used across Bible chapters, glossary, course, kids, alphabet, Bible text, and symbols.
 */

export interface SourceCredit {
  name: string;
  role: string;
  url: string;
  license: string;
  note?: string;
}

const YT_STANDARD = 'YouTube Standard License — embedded via youtube-nocookie.com';

export const ASL_SOURCES_CREDITS: SourceCredit[] = [
  {
    name: 'Deaf Harbor (ASL Bible)',
    role: 'ASL Bible chapter videos (135 passages)',
    url: 'https://www.deafharbor.org/',
    license: YT_STANDARD,
    note: 'Curated passages from the ASL Bible playlist embedded with attribution.',
  },
  {
    name: 'Dr. Bill Vicars / ASL University (Lifeprint.com · @aslu & @sign-language)',
    role: 'ASL Glossary single signs (1,260+ signs incl. WLASL v0.3) & Course lessons',
    url: 'https://www.youtube.com/@aslu',
    license: YT_STANDARD,
    note: 'Educational ASL dictionary and free curriculum by Dr. William Grant Vicars (Lifeprint.com).',
  },
  {
    name: 'WLASL v0.3 (Word-Level American Sign Language)',
    role: 'Academic ASL glossary index (2,776 verified YouTube entries across 1,783 glosses)',
    url: 'https://github.com/dxli94/WLASL',
    license: 'C-UDA 1.0 — Computational Use of Data Agreement (non-commercial academic/educational use)',
    note: 'Only live, embeddable (HTTP 200 oEmbed) YouTube videos from WLASL v0.3 contributor channels are included; no external MP4 files are hotlinked.',
  },
  {
    name: 'ASL5200 (via WLASL v0.3)',
    role: 'ASL Glossary clips (1,213 timestamped single-sign entries)',
    url: 'https://github.com/dxli94/WLASL',
    license: YT_STANDARD,
  },
  {
    name: 'UNT / North Texas (via WLASL v0.3)',
    role: 'ASL Glossary clips (236 timestamped single-sign entries)',
    url: 'https://github.com/dxli94/WLASL',
    license: YT_STANDARD,
  },
  {
    name: 'Valencia ASL (via WLASL v0.3)',
    role: 'ASL Glossary single signs (127 entries)',
    url: 'https://github.com/dxli94/WLASL',
    license: YT_STANDARD,
  },
  {
    name: 'Scott ASL (via WLASL v0.3)',
    role: 'ASL Glossary single signs (18 entries)',
    url: 'https://github.com/dxli94/WLASL',
    license: YT_STANDARD,
  },
  {
    name: 'Learn How to Sign',
    role: 'ASL Glossary clips, Alphabet guide, Course lessons & Bible verses',
    url: 'https://www.youtube.com/@LearnHowtoSign',
    license: YT_STANDARD,
  },
  {
    name: 'Hayden Daum',
    role: 'ASL Course — 50 Christian Signs & 10 Conversation Phrases',
    url: 'https://www.youtube.com/@Hayden_daum',
    license: YT_STANDARD,
  },
  {
    name: 'SignForJesus',
    role: "ASL Course — God's Name & Titles, Attributes & Gifts",
    url: 'https://www.youtube.com/@Sign.ForJesus',
    license: YT_STANDARD,
  },
  {
    name: 'Signing With Omar',
    role: 'ASL Glossary shorts & religious sign clips',
    url: 'https://www.youtube.com/@SigningWithOmar',
    license: YT_STANDARD,
  },
  {
    name: 'ASL THAT',
    role: 'ASL Alphabet video (Deaf signer)',
    url: 'https://www.youtube.com/@ASLTHAT',
    license: YT_STANDARD,
  },
  {
    name: 'Our Berg Life',
    role: 'ASL Alphabet guide & Kids food song',
    url: 'https://www.youtube.com/@OurBergLife',
    license: YT_STANDARD,
  },
  {
    name: 'Deaf Millennial Project',
    role: 'ASL Course — Bible Characters in ASL',
    url: 'https://www.youtube.com/@DeafMillennialProject',
    license: YT_STANDARD,
  },
  {
    name: 'Sign and Sing Along',
    role: "ASL Course — The Lord's Prayer tutorial",
    url: 'https://www.youtube.com/@signandsingalong81',
    license: YT_STANDARD,
  },
  {
    name: 'Wonderful Works Bible Stories',
    role: 'ASL Kids — Adapted Bible stories',
    url: 'https://www.youtube.com/@WWBibleStories',
    license: YT_STANDARD,
  },
  {
    name: 'Deaf Missions',
    role: 'ASL Kids — Big Bible Stories with Miss Vonda & Creation Song',
    url: 'https://www.youtube.com/@DeafMissionsASL',
    license: YT_STANDARD,
  },
  {
    name: 'Jingle Jacqui - Christian Learning for Kids',
    role: 'ASL Kids — Nativity, Fiery Furnace & Bible songs',
    url: 'https://www.youtube.com/@JingleJacquiKids',
    license: YT_STANDARD,
  },
  {
    name: 'We Play Along',
    role: "ASL Kids — I've Got the Joy & Amazing Grace",
    url: 'https://www.youtube.com/@weplayalong',
    license: YT_STANDARD,
  },
  {
    name: 'Signing Soul',
    role: 'ASL Kids — The B-I-B-L-E Song tutorial',
    url: 'https://www.youtube.com/@signingsoul5796',
    license: YT_STANDARD,
  },
  {
    name: 'World English Bible (WEB)',
    role: 'English Bible text (default translation)',
    url: 'https://ebible.org/web/',
    license: 'Public Domain',
  },
  {
    name: 'ARASAAC',
    role: 'Pictograms for visual/symbol reading support',
    url: 'https://arasaac.org/',
    license: 'CC BY-NC-SA 4.0',
  },
];

export const BSL_SOURCES_CREDITS: SourceCredit[] = [
  {
    name: 'Commanding Hands',
    role: 'BSL Alphabet, Course lessons & Glossary signs',
    url: 'https://www.youtube.com/@CommandingHands',
    license: YT_STANDARD,
  },
  {
    name: 'Christian BSL',
    role: 'BSL worship translations, Glossary & Kids hymns',
    url: 'https://www.youtube.com/@ChristianBSL',
    license: YT_STANDARD,
  },
  {
    name: "National Deaf Children's Society (NDCS)",
    role: 'BSL Glossary & Course — Christianity signs',
    url: 'https://www.youtube.com/@NationalDeafChildrensSociety',
    license: YT_STANDARD,
  },
  {
    name: 'Westminster Baptist Church',
    role: 'BSL Bible passages (Matthew, Luke, Isaiah)',
    url: 'https://www.youtube.com/@westminsterbaptist6453',
    license: YT_STANDARD,
  },
  {
    name: 'Rev Mark Smith',
    role: 'BSL Bible — Mark 4:1–9, 18–20',
    url: 'https://www.youtube.com/@RevMarkSmith',
    license: YT_STANDARD,
  },
  {
    name: 'BSL.ComeUntoChrist',
    role: 'BSL Bible — John 3:17 & Gospel study guide (Hope)',
    url: 'https://www.youtube.com/@bsl.comeuntochrist',
    license: YT_STANDARD,
  },
  {
    name: 'Deaf Bible Fellowship',
    role: 'BSL Bible — John 5:24',
    url: 'https://www.youtube.com/@tabernacledeaf2138',
    license: YT_STANDARD,
  },
  {
    name: 'Devana Parish Church of Scotland, Aberdeen',
    role: "BSL Bible — The Lord's Prayer (Matthew 6:9–13)",
    url: 'https://www.youtube.com/@DevanaParishChurch',
    license: YT_STANDARD,
  },
  {
    name: 'D Flack',
    role: 'BSL Bible — John 1:1–4, 14',
    url: 'https://www.youtube.com/@dflack5150',
    license: YT_STANDARD,
  },
  {
    name: 'BSL Church Worship',
    role: 'BSL Bible — Psalm 23 (The Lord Is My Shepherd)',
    url: 'https://www.youtube.com/@BSLChurchWorship',
    license: YT_STANDARD,
  },
  {
    name: 'John Hardwick',
    role: 'BSL Bible — Romans 6:23',
    url: 'https://www.youtube.com/@johnhardwickorg',
    license: YT_STANDARD,
  },
  {
    name: 'BID Services',
    role: 'BSL Glossary — Greetings, Food, Meals, Wh-words, Animals & Numbers',
    url: 'https://www.youtube.com/@BIDServices',
    license: YT_STANDARD,
  },
  {
    name: 'The Church of England',
    role: 'BSL Glossary & Course — How to sign the Peace',
    url: 'https://www.youtube.com/@TheChurchofEngland',
    license: YT_STANDARD,
  },
  {
    name: 'Diocese of Oxford',
    role: 'BSL Glossary — Peace with you',
    url: 'https://www.youtube.com/@oxforddiocese',
    license: YT_STANDARD,
  },
  {
    name: 'Royal Association for Deaf people (RAD)',
    role: 'BSL Glossary (Feelings) & Kids (The Nativity Story)',
    url: 'https://www.youtube.com/@royaldeaf',
    license: YT_STANDARD,
  },
  {
    name: 'Cheeky Pandas TV',
    role: 'BSL Kids — The Jesus Storybook Bible (BSL Enhanced)',
    url: 'https://www.youtube.com/@CheekyPandasTV',
    license: YT_STANDARD,
  },
  {
    name: 'Duggie Dug Dug / Doug Horley Official Channel',
    role: 'BSL Kids — The Peace of God',
    url: 'https://www.youtube.com/@duggiedugdug1',
    license: YT_STANDARD,
  },
  {
    name: 'Sing Up',
    role: 'BSL Kids — The Wise Man and the Foolish Man',
    url: 'https://www.youtube.com/@singup',
    license: YT_STANDARD,
  },
  {
    name: 'New Springs City Church',
    role: "BSL Kids — The Lord's Prayer Song",
    url: 'https://www.youtube.com/@newsprings',
    license: YT_STANDARD,
  },
  {
    name: 'Birmingham City University',
    role: 'BSL Course — Free BSL course for students',
    url: 'https://www.youtube.com/@mybcu',
    license: YT_STANDARD,
  },
  {
    name: 'Abercynon Church',
    role: "BSL Course — Learning the Lord's Prayer in BSL",
    url: 'https://www.youtube.com/@abercynonchurch1648',
    license: YT_STANDARD,
  },
  {
    name: 'I Like Signing Songs',
    role: 'BSL Glossary — Family, Eat, Drink & Hello',
    url: 'https://www.youtube.com/@signingsongs',
    license: YT_STANDARD,
  },
  {
    name: 'Kate Burlow',
    role: 'BSL Glossary — Mother, Father, Community, Church & Jesus',
    url: 'https://www.youtube.com/@kateburlowbsl',
    license: YT_STANDARD,
  },
  {
    name: 'Time-LordTV',
    role: 'BSL Glossary — God, Heaven, Kingdom & Goodness of God',
    url: 'https://www.youtube.com/@time-lordtv',
    license: YT_STANDARD,
  },
  {
    name: 'Rebecca Andreo',
    role: 'BSL Glossary — Please & Thank you',
    url: 'https://www.youtube.com/@rebeccaandreo5658',
    license: YT_STANDARD,
  },
  {
    name: 'Francesca BSL Interpreter RSLI',
    role: 'BSL Glossary — Thank you',
    url: 'https://www.youtube.com/@Francesca_BSL',
    license: YT_STANDARD,
  },
  {
    name: 'Patient Wuth',
    role: 'BSL Glossary — Yes and No',
    url: 'https://www.youtube.com/@patientwuth',
    license: YT_STANDARD,
  },
  {
    name: 'StorySign UK',
    role: 'BSL Glossary — Happy and Sad',
    url: 'https://www.youtube.com/@storysignuk6489',
    license: YT_STANDARD,
  },
  {
    name: 'cSeeker Ltd',
    role: 'BSL Glossary — Love',
    url: 'https://www.youtube.com/@cseekercouk',
    license: YT_STANDARD,
  },
  {
    name: 'Suchet B',
    role: 'BSL Alphabet guide (A–Z)',
    url: 'https://www.youtube.com/@SuchetB',
    license: YT_STANDARD,
  },
  {
    name: 'CFC Sign Language Community',
    role: 'BSL Bible — Revelation 20:11–15',
    url: 'https://www.youtube.com/@cfcsignlanguage',
    license: YT_STANDARD,
  },
  {
    name: 'Jessica Kellgren-Fozard',
    role: 'BSL Glossary — Weather signs',
    url: 'https://www.youtube.com/@jessicaoutofthecloset',
    license: YT_STANDARD,
  },
  {
    name: 'World English Bible (WEB)',
    role: 'English Bible text (default translation)',
    url: 'https://ebible.org/web/',
    license: 'Public Domain',
  },
  {
    name: 'ARASAAC',
    role: 'Pictograms for visual/symbol reading support',
    url: 'https://arasaac.org/',
    license: 'CC BY-NC-SA 4.0',
  },
];
