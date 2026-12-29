import type { KidsVideoItem } from '../kids';

export type { KidsVideoItem };

export const BSL_KIDS_SERIES_CREDITS = {
  desenhos: {
    name: 'Cheeky Pandas & BSL Signed Stories',
    description:
      'BSL-enhanced Bible stories for children from Cheeky Pandas TV (The Jesus Storybook Bible) and Royal Association for Deaf people.',
    channelUrl: 'https://www.youtube.com/@CheekyPandasTV',
  },
  musicas: {
    name: 'BSL Christian Kids Songs & Hymns',
    description:
      'Christian songs and worship hymns in British Sign Language by Christian BSL, Sing Up, Duggie Dug Dug, and New Springs City Church.',
    channelUrl: 'https://www.youtube.com/@ChristianBSL',
  },
} as const;

export const BSL_KIDS_VIDEOS: KidsVideoItem[] = [
  // ---- Stories (desenhos) ----
  {
    id: 'bsl-kids-nativity',
    category: 'desenhos',
    order: 1,
    title: 'BSL Signed Stories: The Nativity Story',
    series: 'Royal Association for Deaf people',
    channel: 'Royal Association for Deaf people',
    duration: 'Story',
    videoId: 'TImMtyyvilw',
    badge: 'Christmas Story',
    summary:
      'A wonderful British Sign Language signed story telling the birth of Jesus.',
    studyLines: [
      'Jesus, Christmas, story, family, and love.',
      'Peace, heaven, good, gift, and joy.',
    ],
  },
  {
    id: 'bsl-kids-cp-prayer',
    category: 'desenhos',
    order: 2,
    title: "The Cheeky Pandas — Scriptural Prayer (BSL Enhanced)",
    series: 'Cheeky Pandas TV',
    channel: 'Cheeky Pandas TV',
    duration: 'Episode',
    videoId: 'HX2uNlYzxJg',
    badge: 'BSL Enhanced',
    summary:
      "The Cheeky Pandas learn how to pray to God using the words of the Lord's Prayer.",
    studyLines: [
      'Pray, prayer, father, heaven, bread, and amen.',
      'Bible, God, kingdom, love, and help.',
    ],
  },
  {
    id: 'bsl-kids-cp-filled',
    category: 'desenhos',
    order: 3,
    title: 'The Jesus Storybook Bible — Filled Full (BSL Enhanced)',
    series: 'Cheeky Pandas TV',
    channel: 'Cheeky Pandas TV',
    duration: 'Episode',
    videoId: 'EMUpPG4B6cU',
    badge: 'BSL Enhanced',
    summary:
      'A joyful BSL-enhanced Bible story about God’s great story of grace and love.',
    studyLines: [
      'God, Bible, grace, love, kingdom, and happy.',
      'Friend, help, family, peace, and good.',
    ],
  },
  {
    id: 'bsl-kids-cp-servant-king',
    category: 'desenhos',
    order: 4,
    title: 'The Jesus Storybook Bible — The Servant King (BSL Enhanced)',
    series: 'Cheeky Pandas TV',
    channel: 'Cheeky Pandas TV',
    duration: 'Episode',
    videoId: 'Po-TY7A5Gtk',
    badge: 'BSL Enhanced',
    summary:
      'Watch the story of Jesus the Servant King with integrated British Sign Language.',
    studyLines: [
      'Jesus, kingdom, love, grace, and friend.',
      'Eat, bread, thank you, help, and peace.',
    ],
  },
  {
    id: 'bsl-kids-cp-daniel',
    category: 'desenhos',
    order: 5,
    title: 'The Jesus Storybook Bible — Daniel and the Scary Sleepover (BSL)',
    series: 'Cheeky Pandas TV',
    channel: 'Cheeky Pandas TV',
    duration: 'Episode',
    videoId: 'TA3nXEavFIU',
    badge: 'BSL Enhanced',
    summary:
      'Daniel trusts God in a scary night and discovers God is always faithful.',
    studyLines: [
      'God, faith, pray, love, grace, and save.',
      'Good, scared, happy, animal, and hope.',
    ],
  },
  {
    id: 'bsl-kids-cp-no-friends',
    category: 'desenhos',
    order: 6,
    title: "The Jesus Storybook Bible — The Man Who Didn't Have Any Friends (BSL)",
    series: 'Cheeky Pandas TV',
    channel: 'Cheeky Pandas TV',
    duration: 'Episode',
    videoId: '8LSidatWgrk',
    badge: 'BSL Enhanced',
    summary:
      'A story about friendship, welcome, and how Jesus welcomes everyone with love.',
    studyLines: [
      'Jesus, friend, friends, welcome, and love.',
      'Happy, sad, eat, community, and grace.',
    ],
  },

  // ---- Songs (musicas) ----
  {
    id: 'bsl-song-peace-of-god',
    category: 'musicas',
    order: 1,
    title: "The Peace of God (Don't Worry About Anything)",
    series: 'Duggie Dug Dug / Doug Horley Official Channel',
    channel: 'Duggie Dug Dug / Doug Horley Official Channel',
    duration: 'Song',
    videoId: 'ILIL80Hgnw4',
    badge: 'Kids Worship',
    summary:
      'Upbeat kids worship song teaching children to pray and trust in the peace of God.',
    studyLines: [
      'Peace, God, Jesus, pray, and trust.',
      'Worried, happy, hope, love, and good.',
    ],
  },
  {
    id: 'bsl-song-wise-man',
    category: 'musicas',
    order: 2,
    title: 'The Wise Man and the Foolish Man (BSL)',
    series: 'Sing Up',
    channel: 'Sing Up',
    duration: 'Song',
    videoId: 'ljO3z8I9e6Q',
    badge: 'Parable Song',
    summary:
      'Classic children’s Bible song based on Jesus’ parable, performed in BSL.',
    studyLines: [
      'God, Jesus, Bible, sing, song, and good.',
      'Help, family, happy, and peace.',
    ],
  },
  {
    id: 'bsl-song-lords-prayer',
    category: 'musicas',
    order: 3,
    title: "The Lord's Prayer Song in British Sign Language",
    series: 'New Springs City Church',
    channel: 'New Springs City Church',
    duration: 'Song',
    videoId: 't4FKl3Q7T_4',
    badge: 'Prayer Song',
    summary:
      "A gentle musical setting of the Lord's Prayer signed in British Sign Language.",
    studyLines: [
      'Father, heaven, kingdom, bread, and amen.',
      'Pray, prayer, god, grace, and peace.',
    ],
  },
  {
    id: 'bsl-song-amazing-grace',
    category: 'musicas',
    order: 4,
    title: 'Amazing Grace (BSL)',
    series: 'Christian BSL',
    channel: 'Christian BSL',
    duration: 'Hymn',
    videoId: '-rsmc8qzndg',
    badge: 'Hymn',
    summary:
      'The classic hymn Amazing Grace translated into natural British Sign Language.',
    studyLines: [
      'Grace, God, love, hope, and heaven.',
      'Good, peace, faith, and sing.',
    ],
  },
  {
    id: 'bsl-song-thine-glory',
    category: 'musicas',
    order: 5,
    title: 'Thine Be The Glory (BSL)',
    series: 'Christian BSL',
    channel: 'Christian BSL',
    duration: 'Hymn',
    videoId: 'xNizd-JXCFs',
    badge: 'Easter Hymn',
    summary:
      'Celebratory Easter hymn translated into expressive British Sign Language.',
    studyLines: [
      'Jesus, God, Easter, love, and kingdom.',
      'Hope, joy, heaven, and sing.',
    ],
  },
];
