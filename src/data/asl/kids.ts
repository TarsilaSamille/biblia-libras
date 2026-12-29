import type { KidsVideoItem } from '../kids';

export type { KidsVideoItem };

export const ASL_KIDS_SERIES_CREDITS = {
  desenhos: {
    name: 'Wonderful Works & Deaf Missions Kids (ASL)',
    description:
      'Accessible Bible stories in American Sign Language created for Deaf and hearing children by Wonderful Works Bible Stories, Deaf Missions, and Jingle Jacqui.',
    channelUrl: 'https://www.youtube.com/@WWBibleStories',
  },
  musicas: {
    name: 'ASL Christian Kids Songs & Worship',
    description:
      'Joyful Sunday school songs and Bible verses signed in ASL by We Play Along, Jingle Jacqui, Deaf Missions, and Signing Soul.',
    channelUrl: 'https://www.youtube.com/@weplayalong',
  },
} as const;

export const ASL_KIDS_VIDEOS: KidsVideoItem[] = [
  // ---- Stories (desenhos) ----
  {
    id: 'asl-kids-peter',
    category: 'desenhos',
    order: 1,
    title: 'Peter and the Man at the Temple Gate',
    series: 'Wonderful Works Bible Stories',
    channel: 'Wonderful Works Bible Stories',
    duration: 'Story',
    videoId: 'kfRbhR2DzYE',
    badge: 'Adapted Bible Story',
    summary:
      'An accessible ASL Bible story about faith, healing, and praising God at the temple gate.',
    studyLines: [
      'God, Jesus, pray, faith, miracle, and help.',
      'Church, friend, thank you, joy, and praise.',
    ],
  },
  {
    id: 'asl-kids-ascension',
    category: 'desenhos',
    order: 2,
    title: 'Jesus Goes to Heaven',
    series: 'Wonderful Works Bible Stories',
    channel: 'Wonderful Works Bible Stories',
    duration: 'Story',
    videoId: 'Ib1m4yjC8x4',
    badge: 'Adapted Bible Story',
    summary:
      'Learn about Jesus returning to heaven and His promise to stay with His friends.',
    studyLines: [
      'Jesus, heaven, ascension, love, and hope.',
      'Friend, spirit, peace, sky, and believe.',
    ],
  },
  {
    id: 'asl-kids-disciples',
    category: 'desenhos',
    order: 3,
    title: 'Jesus Calls His Disciples',
    series: 'Wonderful Works Bible Stories',
    channel: 'Wonderful Works Bible Stories',
    duration: 'Story',
    videoId: 'oAW8kBC65ZY',
    badge: 'Adapted Bible Story',
    summary:
      'Discover how Jesus called His disciples to follow Him and share God’s love with others.',
    studyLines: [
      'Jesus, God, love, friend, help, and obey.',
      'Bible, story, water, heart, and truth.',
    ],
  },
  {
    id: 'asl-kids-jonah',
    category: 'desenhos',
    order: 4,
    title: 'Big Bible Stories with Miss Vonda: Jonah',
    series: 'Deaf Missions',
    channel: 'Deaf Missions',
    duration: 'Story',
    videoId: 'N1OnirjGmT4',
    badge: 'Deaf Signer',
    summary:
      'The classic Bible story of Jonah signed expressively in ASL for children.',
    studyLines: [
      'God, pray, obey, forgive, and mercy.',
      'Water, river, sorry, repent, and love.',
    ],
  },
  {
    id: 'asl-kids-deaf-boy',
    category: 'desenhos',
    order: 5,
    title: 'A Deaf Boy Meets Jesus',
    series: 'Deaf Missions',
    channel: 'Deaf Missions',
    duration: 'Story',
    videoId: 'Ld8G9ymZ2AM',
    badge: 'Children Story',
    summary:
      'A heartwarming children’s story showing God’s care and love for Deaf children.',
    studyLines: [
      'Jesus, love, heart, friend, family, and happy.',
      'Good, peace, hope, help, and trust.',
    ],
  },
  {
    id: 'asl-kids-nativity',
    category: 'desenhos',
    order: 6,
    title: 'The Nativity Story for Kids in ASL',
    series: 'Jingle Jacqui - Christian Learning for Kids',
    channel: 'Jingle Jacqui - Christian Learning for Kids',
    duration: '13:44',
    videoId: '_-DyLYDUb8E',
    badge: 'Christmas Story',
    summary:
      'The birth of Jesus read from the Bible with clear American Sign Language signing.',
    studyLines: [
      'Jesus, king, angel, star, heaven, and peace.',
      'Mother, father, son, light, joy, and love.',
    ],
  },
  {
    id: 'asl-kids-fiery-furnace',
    category: 'desenhos',
    order: 7,
    title: 'Shadrach, Meshach & Abednego: In the Fiery Furnace',
    series: 'Jingle Jacqui - Christian Learning for Kids',
    channel: 'Jingle Jacqui - Christian Learning for Kids',
    duration: 'Story + Signs',
    videoId: 'nwuvQ7XyAhc',
    badge: 'Old Testament',
    summary:
      'A lively Bible lesson about standing strong in faith, trust, and obedience to God.',
    studyLines: [
      'God, faith, trust, obey, angel, and save.',
      'King, pray, brave, light, and praise.',
    ],
  },

  // ---- Songs (musicas) ----
  {
    id: 'asl-song-joy',
    category: 'musicas',
    order: 1,
    title: "I've Got the Joy (ASL Sunday School Song)",
    series: 'We Play Along',
    channel: 'We Play Along',
    duration: 'Song',
    videoId: '4ILA-BSuO5w',
    badge: 'Sing & Sign',
    summary:
      'Classic Sunday school song taught with joyful American Sign Language signs.',
    studyLines: [
      'Joy, happy, heart, peace, and love.',
      'Jesus, good, day, thank you, and sing.',
    ],
  },
  {
    id: 'asl-song-amazing-grace',
    category: 'musicas',
    order: 2,
    title: 'Learn to Sign Amazing Grace',
    series: 'We Play Along',
    channel: 'We Play Along',
    duration: 'Song',
    videoId: 'lU-Zk_mbZ-U',
    badge: 'Hymn',
    summary:
      'Learn the ASL signs for the beloved hymn Amazing Grace step by step.',
    studyLines: [
      'Grace, save, salvation, heart, and heaven.',
      'God, forgive, light, peace, and home.',
    ],
  },
  {
    id: 'asl-song-creation',
    category: 'musicas',
    order: 3,
    title: 'Creation ASL Song',
    series: 'Deaf Missions',
    channel: 'Deaf Missions',
    duration: 'Song',
    videoId: 'gVMHeOFjmv0',
    badge: 'Genesis',
    summary:
      'A children’s ASL song celebrating God creating the earth, sky, water, and light.',
    studyLines: [
      'God, earth, light, water, moon, and star.',
      'Tree, day, life, good, and heaven.',
    ],
  },
  {
    id: 'asl-song-jesus-loves',
    category: 'musicas',
    order: 4,
    title: 'Jesus Loves the Little Children',
    series: 'Jingle Jacqui - Christian Learning for Kids',
    channel: 'Jingle Jacqui - Christian Learning for Kids',
    duration: 'Song',
    videoId: 'J_xtfKwBr3g',
    badge: 'Preschool Worship',
    summary:
      'Inclusive preschool worship song reminding every child that Jesus loves them.',
    studyLines: [
      'Jesus, love, earth, nation, and family.',
      'Friend, happy, heart, good, and smile.',
    ],
  },
  {
    id: 'asl-song-genesis-1',
    category: 'musicas',
    order: 5,
    title: 'Genesis 1:6–8 — And God Said',
    series: 'Jingle Jacqui - Christian Learning for Kids',
    channel: 'Jingle Jacqui - Christian Learning for Kids',
    duration: 'Song',
    videoId: '7xjBpgE9DNQ',
    badge: 'Scripture Song',
    summary:
      'Sing and sign along to Genesis 1:6–8 with simple movements for young learners.',
    studyLines: [
      'God, sky, heaven, water, earth, and day.',
      'Word, Bible, light, good, and life.',
    ],
  },
  {
    id: 'asl-song-bible',
    category: 'musicas',
    order: 6,
    title: 'The B-I-B-L-E Song (ASL Tutorial)',
    series: 'Signing Soul',
    channel: 'Signing Soul',
    duration: 'Tutorial',
    videoId: 'xBguk4H1mAs',
    badge: 'Classic',
    summary:
      'Step-by-step ASL tutorial for the classic Sunday school song "The B-I-B-L-E".',
    studyLines: [
      'Bible, book, word, God, yes, and true.',
      'Truth, read, believe, love, and amen.',
    ],
  },
  {
    id: 'asl-song-obey',
    category: 'musicas',
    order: 7,
    title: 'Listen & Obey — Bible Songs for Kids (Ephesians 6:1)',
    series: 'Jingle Jacqui - Christian Learning for Kids',
    channel: 'Jingle Jacqui - Christian Learning for Kids',
    duration: 'Lesson + Song',
    videoId: '9Y2-_g5RyC8',
    badge: 'Ephesians 6:1',
    summary:
      'Kids learn to honor and obey their parents with fun songs and ASL signs.',
    studyLines: [
      'Obey, honor, mother, father, and family.',
      'Love, thank you, please, help, and God.',
    ],
  },
];
