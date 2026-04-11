// ── Full Knowledge Graph Dataset ────────────────────────────────────────────
// Auto-generated from user's YouTube data

export interface ZettelNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  links: string[];
  youtube_ref: string[];
  importance: number;
  understanding_level: 'low' | 'medium' | 'high';
}

export interface YouTubeRef {
  id: string;
  title: string;
  channel: string;
  duration: string;
  topic: string;
  linked_notes: string[];
  thumbnail?: string;
  videoId: string;
}

export const YOUTUBE_REFS: YouTubeRef[] = [
  {
    "id": "Y001",
    "title": "I Will Survive",
    "channel": "Demi Lovato - Topic",
    "duration": "PT4M6S",
    "topic": "demi lovato",
    "linked_notes": [
      "Z001",
      "Z002",
      "Z003"
    ],
    "thumbnail": "https://i.ytimg.com/vi/ulHcNwK1q_U/mqdefault.jpg",
    "videoId": "ulHcNwK1q_U"
  },
  {
    "id": "Y002",
    "title": "[Moonknight] - A man without love",
    "channel": "I knew it channel",
    "duration": "PT3M18S",
    "topic": "general",
    "linked_notes": [],
    "thumbnail": "https://i.ytimg.com/vi/2nP3ElUtFDU/mqdefault.jpg",
    "videoId": "2nP3ElUtFDU"
  },
  {
    "id": "Y003",
    "title": "Tame Impala - Borderline (Official Audio)",
    "channel": "tameimpalaVEVO",
    "duration": "PT3M58S",
    "topic": "kevin parker",
    "linked_notes": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008",
      "Z009",
      "Z010",
      "Z011",
      "Z012",
      "Z013",
      "Z014",
      "Z015",
      "Z016",
      "Z017",
      "Z018",
      "Z019",
      "Z020",
      "Z021",
      "Z022",
      "Z023",
      "Z024",
      "Z025",
      "Z026"
    ],
    "thumbnail": "https://i.ytimg.com/vi/2g5xkLqIElU/mqdefault.jpg",
    "videoId": "2g5xkLqIElU"
  },
  {
    "id": "Y004",
    "title": "Tame Impala - The Less I Know The Better (Audio)",
    "channel": "tameimpalaVEVO",
    "duration": "PT3M38S",
    "topic": "the less know the better lyrics",
    "linked_notes": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031",
      "Z032",
      "Z033",
      "Z034",
      "Z035",
      "Z036",
      "Z037",
      "Z038",
      "Z039",
      "Z040",
      "Z041",
      "Z042",
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008",
      "Z009"
    ],
    "thumbnail": "https://i.ytimg.com/vi/2SUwOgmvzK4/mqdefault.jpg",
    "videoId": "2SUwOgmvzK4"
  },
  {
    "id": "Y005",
    "title": "Saitama Breaks His Limiter | One Punch Man (Manga Edit)",
    "channel": "ŁeøŁeø",
    "duration": "PT4M23S",
    "topic": "#onepunchman #manga",
    "linked_notes": [
      "Z043"
    ],
    "thumbnail": "https://i.ytimg.com/vi/9wYNlYSqiVs/mqdefault.jpg",
    "videoId": "9wYNlYSqiVs"
  },
  {
    "id": "Y006",
    "title": "Enna Sona | @ARRahman | OK Jaanu | Arijit Singh | Shraddha Kapoor | Aditya Roy | Gulzar | 4K",
    "channel": "Sony Music India",
    "duration": "PT3M46S",
    "topic": "enna sona",
    "linked_notes": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048",
      "Z049",
      "Z050",
      "Z051",
      "Z052",
      "Z053",
      "Z054",
      "Z055",
      "Z056",
      "Z057",
      "Z058",
      "Z059",
      "Z060",
      "Z061",
      "Z062",
      "Z063",
      "Z064",
      "Z065",
      "Z066",
      "Z067",
      "Z068",
      "Z069",
      "Z070",
      "Z071"
    ],
    "thumbnail": "https://i.ytimg.com/vi/IZF-rOe9u-g/mqdefault.jpg",
    "videoId": "IZF-rOe9u-g"
  },
  {
    "id": "Y007",
    "title": "Tera Fitoor Jab Se Chadh Gaya Re | Arijit Singh - Romantic Song | Genius Full Movie Song",
    "channel": "RAJAT LFS - TERMIRAIDER",
    "duration": "PT17M",
    "topic": "general",
    "linked_notes": [],
    "thumbnail": "https://i.ytimg.com/vi/2XI-w2lkmCk/mqdefault.jpg",
    "videoId": "2XI-w2lkmCk"
  },
  {
    "id": "Y008",
    "title": "Matargashti Full Song with LYRICS | Tamasha | Ranbir Kapoor, Deepika Padukone | T-Series",
    "channel": "T-Series",
    "duration": "PT5M29S",
    "topic": "tamasha",
    "linked_notes": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076",
      "Z077",
      "Z078",
      "Z079",
      "Z080",
      "Z081",
      "Z082",
      "Z083",
      "Z084",
      "Z085",
      "Z086",
      "Z087",
      "Z088",
      "Z089",
      "Z090",
      "Z091",
      "Z092",
      "Z093"
    ],
    "thumbnail": "https://i.ytimg.com/vi/iid7cxx0keU/mqdefault.jpg",
    "videoId": "iid7cxx0keU"
  },
  {
    "id": "Y009",
    "title": "Locha - E - Ulfat (Lyrical) | 2 States | Arjun Kapoor, Alia Bhatt | Shankar Ehsaan Loy | Benny Dayal",
    "channel": "T-Series",
    "duration": "PT5M8S",
    "topic": "hindi songs",
    "linked_notes": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098",
      "Z099",
      "Z100",
      "Z101",
      "Z102",
      "Z103",
      "Z104",
      "Z105",
      "Z106",
      "Z107",
      "Z108"
    ],
    "thumbnail": "https://i.ytimg.com/vi/9tYngcASnTA/mqdefault.jpg",
    "videoId": "9tYngcASnTA"
  },
  {
    "id": "Y010",
    "title": "Jugraafiya - Lyrical | Super 30 | Hrithik Roshan & Mrunal Thakur | Udit Narayan & Shreya Ghoshal",
    "channel": "Zee Music Company",
    "duration": "PT4M46S",
    "topic": "jugraafiya",
    "linked_notes": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113",
      "Z114",
      "Z115",
      "Z116",
      "Z117",
      "Z118",
      "Z119",
      "Z120",
      "Z121",
      "Z122",
      "Z123",
      "Z124",
      "Z125",
      "Z126",
      "Z127",
      "Z128",
      "Z129",
      "Z130",
      "Z131",
      "Z132",
      "Z133"
    ],
    "thumbnail": "https://i.ytimg.com/vi/rS4G5az-MKA/mqdefault.jpg",
    "videoId": "rS4G5az-MKA"
  },
  {
    "id": "Y011",
    "title": "Requested Desi playlist that reminds me of Wattpad Scenes Part 5 (Mafia Love Version)",
    "channel": "Verses and Vibes",
    "duration": "PT9M49S",
    "topic": "general",
    "linked_notes": [],
    "thumbnail": "https://i.ytimg.com/vi/suvmkKIQ8dE/mqdefault.jpg",
    "videoId": "suvmkKIQ8dE"
  },
  {
    "id": "Y012",
    "title": "yung kai - blue (official music video)",
    "channel": "yung kai",
    "duration": "PT3M42S",
    "topic": "yung kai",
    "linked_notes": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138",
      "Z139",
      "Z140",
      "Z141",
      "Z142",
      "Z143",
      "Z144",
      "Z145",
      "Z146",
      "Z147",
      "Z148",
      "Z149",
      "Z150",
      "Z151",
      "Z152",
      "Z153",
      "Z154",
      "Z155",
      "Z156",
      "Z157"
    ],
    "thumbnail": "https://i.ytimg.com/vi/IpFX2vq8HKw/mqdefault.jpg",
    "videoId": "IpFX2vq8HKw"
  },
  {
    "id": "Y013",
    "title": "Lord Huron - The Night We Met (Official Audio)",
    "channel": "Lord Huron",
    "duration": "PT3M29S",
    "topic": "#strange trails",
    "linked_notes": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162",
      "Z163",
      "Z164",
      "Z165",
      "Z166",
      "Z167",
      "Z168",
      "Z169",
      "Z170",
      "Z171",
      "Z172",
      "Z173",
      "Z174",
      "Z175"
    ],
    "thumbnail": "https://i.ytimg.com/vi/KtlgYxa6BMU/mqdefault.jpg",
    "videoId": "KtlgYxa6BMU"
  },
  {
    "id": "Y014",
    "title": "sombr - back to friends (official audio)",
    "channel": "sombr",
    "duration": "PT3M20S",
    "topic": "sombr",
    "linked_notes": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z180",
      "Z181",
      "Z182",
      "Z183",
      "Z184",
      "Z185",
      "Z186",
      "Z187",
      "Z168",
      "Z188"
    ],
    "thumbnail": "https://i.ytimg.com/vi/fOQ_-gZsnYQ/mqdefault.jpg",
    "videoId": "fOQ_-gZsnYQ"
  },
  {
    "id": "Y015",
    "title": "Turing Machine for Regular Language || GATECSE || TOC",
    "channel": "THE GATEHUB",
    "duration": "PT17M35S",
    "topic": "turing machine for regular language",
    "linked_notes": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193",
      "Z194",
      "Z195",
      "Z196",
      "Z197",
      "Z198",
      "Z199",
      "Z200",
      "Z201",
      "Z202",
      "Z203",
      "Z204",
      "Z205",
      "Z206",
      "Z207",
      "Z208",
      "Z209",
      "Z210",
      "Z211",
      "Z212"
    ],
    "thumbnail": "https://i.ytimg.com/vi/5U4WWN7VSqc/mqdefault.jpg",
    "videoId": "5U4WWN7VSqc"
  },
  {
    "id": "Y016",
    "title": "MONTAGEM PEGADORA (Slowed)",
    "channel": "SUKA.",
    "duration": "PT5M32S",
    "topic": "montagem pegadora slowed",
    "linked_notes": [
      "Z213",
      "Z214",
      "Z215",
      "Z216",
      "Z217",
      "Z218"
    ],
    "thumbnail": "https://i.ytimg.com/vi/6mWJ4FfNAYI/mqdefault.jpg",
    "videoId": "6mWJ4FfNAYI"
  },
  {
    "id": "Y017",
    "title": "Shawn Mendes, Camila Cabello - Señorita",
    "channel": "ShawnMendesVEVO",
    "duration": "PT3M26S",
    "topic": "shawn",
    "linked_notes": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223",
      "Z224",
      "Z225",
      "Z226",
      "Z227",
      "Z228",
      "Z229",
      "Z230",
      "Z231",
      "Z232",
      "Z233",
      "Z234",
      "Z235",
      "Z236",
      "Z237",
      "Z238",
      "Z239",
      "Z240"
    ],
    "thumbnail": "https://i.ytimg.com/vi/Pkh8UtuejGw/mqdefault.jpg",
    "videoId": "Pkh8UtuejGw"
  },
  {
    "id": "Y018",
    "title": "Smooth Operator (Single Version)",
    "channel": "Sade - Topic",
    "duration": "PT4M19S",
    "topic": "sade",
    "linked_notes": [
      "Z241",
      "Z242",
      "Z243",
      "Z244",
      "Z245"
    ],
    "thumbnail": "https://i.ytimg.com/vi/mRNcPbCJNJ8/mqdefault.jpg",
    "videoId": "mRNcPbCJNJ8"
  },
  {
    "id": "Y019",
    "title": "TVアニメ『呪術廻戦』第2期「渋谷事変」ノンクレジットOPムービー／OPテーマ：King Gnu「SPECIALZ」｜毎週木曜夜11時56分～MBS/TBS系列全国28局にて放送中!!",
    "channel": "TOHO animation チャンネル",
    "duration": "PT1M31S",
    "topic": "東宝",
    "linked_notes": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250",
      "Z251",
      "Z252",
      "Z253",
      "Z254",
      "Z255",
      "Z256",
      "Z257",
      "Z258",
      "Z259",
      "Z260",
      "Z261",
      "Z262",
      "Z263",
      "Z264",
      "Z265",
      "Z266",
      "Z267",
      "Z268",
      "Z269",
      "Z270",
      "Z271",
      "Z272",
      "Z273",
      "Z274",
      "Z275",
      "Z276",
      "Z277",
      "Z278",
      "Z279",
      "Z280",
      "Z281",
      "Z282",
      "Z283",
      "Z284",
      "Z285",
      "Z286",
      "Z287",
      "Z288",
      "Z289",
      "Z290",
      "Z291",
      "Z292",
      "Z293",
      "Z294",
      "Z295"
    ],
    "thumbnail": "https://i.ytimg.com/vi/5yb2N3pnztU/mqdefault.jpg",
    "videoId": "5yb2N3pnztU"
  },
  {
    "id": "Y020",
    "title": "Ai Đưa Em Về (Low Cortisol Song) - TiA ft. Lê Thiện Hiếu (Cukak Remix) (Lirik Terjemahan Indonesia)",
    "channel": "For You Music",
    "duration": "PT3M49S",
    "topic": "general",
    "linked_notes": [],
    "thumbnail": "https://i.ytimg.com/vi/2ODmjWh4b3U/mqdefault.jpg",
    "videoId": "2ODmjWh4b3U"
  }
];

export const ZETTEL_NOTES: ZettelNote[] = [
  {
    "id": "Z001",
    "title": "Demi Lovato",
    "content": "A conceptual node extracted from YouTube learning history centered around: Demi Lovato.",
    "tags": [
      "demi lovato"
    ],
    "links": [
      "Z002",
      "Z003"
    ],
    "youtube_ref": [
      "Y001"
    ],
    "importance": 0.9663065798676707,
    "understanding_level": "high"
  },
  {
    "id": "Z002",
    "title": "The Angry Birds Movie (Original Motion Picture Soundtrack)",
    "content": "A conceptual node extracted from YouTube learning history centered around: The Angry Birds Movie (Original Motion Picture Soundtrack).",
    "tags": [
      "the angry birds movie (original motion picture soundtrack)"
    ],
    "links": [
      "Z001",
      "Z003"
    ],
    "youtube_ref": [
      "Y001"
    ],
    "importance": 0.872225613878758,
    "understanding_level": "low"
  },
  {
    "id": "Z003",
    "title": "I Will Survive",
    "content": "A conceptual node extracted from YouTube learning history centered around: I Will Survive.",
    "tags": [
      "i will survive"
    ],
    "links": [
      "Z001",
      "Z002"
    ],
    "youtube_ref": [
      "Y001"
    ],
    "importance": 0.9486684363249716,
    "understanding_level": "low"
  },
  {
    "id": "Z004",
    "title": "Kevin Parker",
    "content": "A conceptual node extracted from YouTube learning history centered around: Kevin Parker.",
    "tags": [
      "kevin parker"
    ],
    "links": [
      "Z005",
      "Z006",
      "Z007",
      "Z008",
      "Z009"
    ],
    "youtube_ref": [
      "Y003",
      "Y004"
    ],
    "importance": 0.5948924409912869,
    "understanding_level": "medium"
  },
  {
    "id": "Z005",
    "title": "Alternative Rock Music",
    "content": "A conceptual node extracted from YouTube learning history centered around: Alternative Rock Music.",
    "tags": [
      "alternative rock music"
    ],
    "links": [
      "Z004",
      "Z006",
      "Z007",
      "Z008",
      "Z009"
    ],
    "youtube_ref": [
      "Y003",
      "Y004"
    ],
    "importance": 0.599138058502387,
    "understanding_level": "medium"
  },
  {
    "id": "Z006",
    "title": "Alternative Pop Music",
    "content": "A conceptual node extracted from YouTube learning history centered around: Alternative Pop Music.",
    "tags": [
      "alternative pop music"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z007",
      "Z008",
      "Z009"
    ],
    "youtube_ref": [
      "Y003",
      "Y004"
    ],
    "importance": 0.5327476561042973,
    "understanding_level": "medium"
  },
  {
    "id": "Z007",
    "title": "Official Channel",
    "content": "A conceptual node extracted from YouTube learning history centered around: Official Channel.",
    "tags": [
      "official channel"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z008",
      "Z009"
    ],
    "youtube_ref": [
      "Y003",
      "Y004"
    ],
    "importance": 0.8864636043810206,
    "understanding_level": "medium"
  },
  {
    "id": "Z008",
    "title": "New Tame Impala Video",
    "content": "A conceptual node extracted from YouTube learning history centered around: New Tame Impala Video.",
    "tags": [
      "new tame impala video"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z009"
    ],
    "youtube_ref": [
      "Y003",
      "Y004"
    ],
    "importance": 0.7364758161500177,
    "understanding_level": "high"
  },
  {
    "id": "Z009",
    "title": "New Tame Impala Song",
    "content": "A conceptual node extracted from YouTube learning history centered around: New Tame Impala Song.",
    "tags": [
      "new tame impala song"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003",
      "Y004"
    ],
    "importance": 0.8936485817546058,
    "understanding_level": "medium"
  },
  {
    "id": "Z010",
    "title": "New Tame Impala Album",
    "content": "A conceptual node extracted from YouTube learning history centered around: New Tame Impala Album.",
    "tags": [
      "new tame impala album"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.5084239634911061,
    "understanding_level": "medium"
  },
  {
    "id": "Z011",
    "title": "Tame Impala Music",
    "content": "A conceptual node extracted from YouTube learning history centered around: Tame Impala Music.",
    "tags": [
      "tame impala music"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.5630336670119673,
    "understanding_level": "high"
  },
  {
    "id": "Z012",
    "title": "Tame Impala Video",
    "content": "A conceptual node extracted from YouTube learning history centered around: Tame Impala Video.",
    "tags": [
      "tame impala video"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.827416204665594,
    "understanding_level": "medium"
  },
  {
    "id": "Z013",
    "title": "Tame Impala Lyrics",
    "content": "A conceptual node extracted from YouTube learning history centered around: Tame Impala Lyrics.",
    "tags": [
      "tame impala lyrics"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.7147118607852756,
    "understanding_level": "medium"
  },
  {
    "id": "Z014",
    "title": "Tame Impala The Slow Rush",
    "content": "A conceptual node extracted from YouTube learning history centered around: Tame Impala The Slow Rush.",
    "tags": [
      "tame impala the slow rush"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.9275273752133094,
    "understanding_level": "high"
  },
  {
    "id": "Z015",
    "title": "Tame Impala 2019",
    "content": "A conceptual node extracted from YouTube learning history centered around: Tame Impala 2019.",
    "tags": [
      "tame impala 2019"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.8489302836086708,
    "understanding_level": "medium"
  },
  {
    "id": "Z016",
    "title": "Tame Impala 2020",
    "content": "A conceptual node extracted from YouTube learning history centered around: Tame Impala 2020.",
    "tags": [
      "tame impala 2020"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.7604465655063846,
    "understanding_level": "low"
  },
  {
    "id": "Z017",
    "title": "Lost In Yesterday",
    "content": "A conceptual node extracted from YouTube learning history centered around: Lost In Yesterday.",
    "tags": [
      "lost in yesterday"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.6035182460092372,
    "understanding_level": "high"
  },
  {
    "id": "Z018",
    "title": "Breathe Deeper",
    "content": "A conceptual node extracted from YouTube learning history centered around: Breathe Deeper.",
    "tags": [
      "breathe deeper"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.8890861346175659,
    "understanding_level": "high"
  },
  {
    "id": "Z019",
    "title": "The Slow Rush",
    "content": "A conceptual node extracted from YouTube learning history centered around: The Slow Rush.",
    "tags": [
      "the slow rush"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.7667179470123362,
    "understanding_level": "high"
  },
  {
    "id": "Z020",
    "title": "Posthumous Forgiveness",
    "content": "A conceptual node extracted from YouTube learning history centered around: Posthumous Forgiveness.",
    "tags": [
      "posthumous forgiveness"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.734809646392379,
    "understanding_level": "high"
  },
  {
    "id": "Z021",
    "title": "Borderline",
    "content": "A conceptual node extracted from YouTube learning history centered around: Borderline.",
    "tags": [
      "borderline"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.8673415207546841,
    "understanding_level": "medium"
  },
  {
    "id": "Z022",
    "title": "Patience",
    "content": "A conceptual node extracted from YouTube learning history centered around: Patience.",
    "tags": [
      "patience"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.9225521234133021,
    "understanding_level": "high"
  },
  {
    "id": "Z023",
    "title": "It Might Be Time",
    "content": "A conceptual node extracted from YouTube learning history centered around: It Might Be Time.",
    "tags": [
      "it might be time"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.6928479282777215,
    "understanding_level": "high"
  },
  {
    "id": "Z024",
    "title": "The Less Know The Better",
    "content": "A conceptual node extracted from YouTube learning history centered around: The Less Know The Better.",
    "tags": [
      "the less know the better"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.5449427134622717,
    "understanding_level": "low"
  },
  {
    "id": "Z025",
    "title": "Let It Happen",
    "content": "A conceptual node extracted from YouTube learning history centered around: Let It Happen.",
    "tags": [
      "let it happen"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.8222951685642081,
    "understanding_level": "medium"
  },
  {
    "id": "Z026",
    "title": "Feels Like We Only Go Backwards",
    "content": "A conceptual node extracted from YouTube learning history centered around: Feels Like We Only Go Backwards.",
    "tags": [
      "feels like we only go backwards"
    ],
    "links": [
      "Z004",
      "Z005",
      "Z006",
      "Z007",
      "Z008"
    ],
    "youtube_ref": [
      "Y003"
    ],
    "importance": 0.5850713322930681,
    "understanding_level": "high"
  },
  {
    "id": "Z027",
    "title": "the less know the better lyrics",
    "content": "A conceptual node extracted from YouTube learning history centered around: the less know the better lyrics.",
    "tags": [
      "the less know the better lyrics"
    ],
    "links": [
      "Z028",
      "Z029",
      "Z030",
      "Z031",
      "Z032"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.896061487014276,
    "understanding_level": "low"
  },
  {
    "id": "Z028",
    "title": "the less know the better slowed",
    "content": "A conceptual node extracted from YouTube learning history centered around: the less know the better slowed.",
    "tags": [
      "the less know the better slowed"
    ],
    "links": [
      "Z027",
      "Z029",
      "Z030",
      "Z031",
      "Z032"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.8139892381321387,
    "understanding_level": "low"
  },
  {
    "id": "Z029",
    "title": "the less know the better tame",
    "content": "A conceptual node extracted from YouTube learning history centered around: the less know the better tame.",
    "tags": [
      "the less know the better tame"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z030",
      "Z031",
      "Z032"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.7051706076001177,
    "understanding_level": "medium"
  },
  {
    "id": "Z030",
    "title": "the less know the better tik tok",
    "content": "A conceptual node extracted from YouTube learning history centered around: the less know the better tik tok.",
    "tags": [
      "the less know the better tik tok"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z031",
      "Z032"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.8635844184624109,
    "understanding_level": "medium"
  },
  {
    "id": "Z031",
    "title": "the less know the better live",
    "content": "A conceptual node extracted from YouTube learning history centered around: the less know the better live.",
    "tags": [
      "the less know the better live"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z032"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.8042983828954327,
    "understanding_level": "medium"
  },
  {
    "id": "Z032",
    "title": "currents",
    "content": "A conceptual node extracted from YouTube learning history centered around: currents.",
    "tags": [
      "currents"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.727897978436335,
    "understanding_level": "low"
  },
  {
    "id": "Z033",
    "title": "tame impala currents",
    "content": "A conceptual node extracted from YouTube learning history centered around: tame impala currents.",
    "tags": [
      "tame impala currents"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.509770096956773,
    "understanding_level": "low"
  },
  {
    "id": "Z034",
    "title": "tame impala",
    "content": "A conceptual node extracted from YouTube learning history centered around: tame impala.",
    "tags": [
      "tame impala"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.7046668213766746,
    "understanding_level": "low"
  },
  {
    "id": "Z035",
    "title": "tame impala on track",
    "content": "A conceptual node extracted from YouTube learning history centered around: tame impala on track.",
    "tags": [
      "tame impala on track"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.6809603263422583,
    "understanding_level": "high"
  },
  {
    "id": "Z036",
    "title": "Is It True",
    "content": "A conceptual node extracted from YouTube learning history centered around: Is It True.",
    "tags": [
      "is it true"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.5425979315329171,
    "understanding_level": "low"
  },
  {
    "id": "Z037",
    "title": "is it true lyrics",
    "content": "A conceptual node extracted from YouTube learning history centered around: is it true lyrics.",
    "tags": [
      "is it true lyrics"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.5523234159201699,
    "understanding_level": "low"
  },
  {
    "id": "Z038",
    "title": "Tame Impala Coachella",
    "content": "A conceptual node extracted from YouTube learning history centered around: Tame Impala Coachella.",
    "tags": [
      "tame impala coachella"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.9801219035551652,
    "understanding_level": "low"
  },
  {
    "id": "Z039",
    "title": "Tame Coachella",
    "content": "A conceptual node extracted from YouTube learning history centered around: Tame Coachella.",
    "tags": [
      "tame coachella"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.7181883969626113,
    "understanding_level": "medium"
  },
  {
    "id": "Z040",
    "title": "tame live",
    "content": "A conceptual node extracted from YouTube learning history centered around: tame live.",
    "tags": [
      "tame live"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.6011968108681743,
    "understanding_level": "medium"
  },
  {
    "id": "Z041",
    "title": "tame impala live",
    "content": "A conceptual node extracted from YouTube learning history centered around: tame impala live.",
    "tags": [
      "tame impala live"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.955433827186039,
    "understanding_level": "low"
  },
  {
    "id": "Z042",
    "title": "Patience live",
    "content": "A conceptual node extracted from YouTube learning history centered around: Patience live.",
    "tags": [
      "patience live"
    ],
    "links": [
      "Z027",
      "Z028",
      "Z029",
      "Z030",
      "Z031"
    ],
    "youtube_ref": [
      "Y004"
    ],
    "importance": 0.958814398884144,
    "understanding_level": "high"
  },
  {
    "id": "Z043",
    "title": "#onepunchman #manga",
    "content": "A conceptual node extracted from YouTube learning history centered around: #onepunchman #manga.",
    "tags": [
      "#onepunchman #manga"
    ],
    "links": [],
    "youtube_ref": [
      "Y005"
    ],
    "importance": 0.7514585693056575,
    "understanding_level": "high"
  },
  {
    "id": "Z044",
    "title": "Enna Sona",
    "content": "A conceptual node extracted from YouTube learning history centered around: Enna Sona.",
    "tags": [
      "enna sona"
    ],
    "links": [
      "Z045",
      "Z046",
      "Z047",
      "Z048",
      "Z049"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.5574134811690483,
    "understanding_level": "medium"
  },
  {
    "id": "Z045",
    "title": "Ena Sona",
    "content": "A conceptual node extracted from YouTube learning history centered around: Ena Sona.",
    "tags": [
      "ena sona"
    ],
    "links": [
      "Z044",
      "Z046",
      "Z047",
      "Z048",
      "Z049"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.7793161856872745,
    "understanding_level": "high"
  },
  {
    "id": "Z046",
    "title": "Humma",
    "content": "A conceptual node extracted from YouTube learning history centered around: Humma.",
    "tags": [
      "humma"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z047",
      "Z048",
      "Z049"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.9566601957873537,
    "understanding_level": "high"
  },
  {
    "id": "Z047",
    "title": "Humma Song",
    "content": "A conceptual node extracted from YouTube learning history centered around: Humma Song.",
    "tags": [
      "humma song"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z048",
      "Z049"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.8833226923909286,
    "understanding_level": "high"
  },
  {
    "id": "Z048",
    "title": "A r Rahman",
    "content": "A conceptual node extracted from YouTube learning history centered around: A r Rahman.",
    "tags": [
      "a r rahman"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z049"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.8901975668595636,
    "understanding_level": "medium"
  },
  {
    "id": "Z049",
    "title": "A R Rahman Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: A R Rahman Songs.",
    "tags": [
      "a r rahman songs"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.9578358352494455,
    "understanding_level": "medium"
  },
  {
    "id": "Z050",
    "title": "Humma Humma Bombay",
    "content": "A conceptual node extracted from YouTube learning history centered around: Humma Humma Bombay.",
    "tags": [
      "humma humma bombay"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.7841871449040916,
    "understanding_level": "low"
  },
  {
    "id": "Z051",
    "title": "Humma Humma Song",
    "content": "A conceptual node extracted from YouTube learning history centered around: Humma Humma Song.",
    "tags": [
      "humma humma song"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.7159758686899422,
    "understanding_level": "low"
  },
  {
    "id": "Z052",
    "title": "OK Jannu",
    "content": "A conceptual node extracted from YouTube learning history centered around: OK Jannu.",
    "tags": [
      "ok jannu"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.9919560988949815,
    "understanding_level": "medium"
  },
  {
    "id": "Z053",
    "title": "OK janu",
    "content": "A conceptual node extracted from YouTube learning history centered around: OK janu.",
    "tags": [
      "ok janu"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.5872579620277549,
    "understanding_level": "low"
  },
  {
    "id": "Z054",
    "title": "The Humma Song",
    "content": "A conceptual node extracted from YouTube learning history centered around: The Humma Song.",
    "tags": [
      "the humma song"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.6376659351142084,
    "understanding_level": "medium"
  },
  {
    "id": "Z055",
    "title": "Shraddha Kapoor",
    "content": "A conceptual node extracted from YouTube learning history centered around: Shraddha Kapoor.",
    "tags": [
      "shraddha kapoor"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.9279203286503679,
    "understanding_level": "high"
  },
  {
    "id": "Z056",
    "title": "Aditya Roy Kapur",
    "content": "A conceptual node extracted from YouTube learning history centered around: Aditya Roy Kapur.",
    "tags": [
      "aditya roy kapur"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.7273278884742245,
    "understanding_level": "high"
  },
  {
    "id": "Z057",
    "title": "Badshah New Songs 2016",
    "content": "A conceptual node extracted from YouTube learning history centered around: Badshah New Songs 2016.",
    "tags": [
      "badshah new songs 2016"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.6953257182246527,
    "understanding_level": "low"
  },
  {
    "id": "Z058",
    "title": "Shraddha Kapoor Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Shraddha Kapoor Songs.",
    "tags": [
      "shraddha kapoor songs"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.9149272181794842,
    "understanding_level": "medium"
  },
  {
    "id": "Z059",
    "title": "Mani Ratnam Movies",
    "content": "A conceptual node extracted from YouTube learning history centered around: Mani Ratnam Movies.",
    "tags": [
      "mani ratnam movies"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.6477841097088486,
    "understanding_level": "high"
  },
  {
    "id": "Z060",
    "title": "Karan Johar",
    "content": "A conceptual node extracted from YouTube learning history centered around: Karan Johar.",
    "tags": [
      "karan johar"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.9189214890544266,
    "understanding_level": "low"
  },
  {
    "id": "Z061",
    "title": "AR Rahman",
    "content": "A conceptual node extracted from YouTube learning history centered around: AR Rahman.",
    "tags": [
      "ar rahman"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.5753920531231225,
    "understanding_level": "low"
  },
  {
    "id": "Z062",
    "title": "The Hamma Song",
    "content": "A conceptual node extracted from YouTube learning history centered around: The Hamma Song.",
    "tags": [
      "the hamma song"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.6599144592851325,
    "understanding_level": "low"
  },
  {
    "id": "Z063",
    "title": "Huma Song",
    "content": "A conceptual node extracted from YouTube learning history centered around: Huma Song.",
    "tags": [
      "huma song"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.5084510032032624,
    "understanding_level": "medium"
  },
  {
    "id": "Z064",
    "title": "Retro",
    "content": "A conceptual node extracted from YouTube learning history centered around: Retro.",
    "tags": [
      "retro"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.9962631823452008,
    "understanding_level": "low"
  },
  {
    "id": "Z065",
    "title": "Official Hindi Old Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Official Hindi Old Songs.",
    "tags": [
      "official hindi old songs"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.6243501961941459,
    "understanding_level": "medium"
  },
  {
    "id": "Z066",
    "title": "Old Romantic Hindi Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Old Romantic Hindi Songs.",
    "tags": [
      "old romantic hindi songs"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.6476267599415737,
    "understanding_level": "high"
  },
  {
    "id": "Z067",
    "title": "Evergreen Hindi Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Evergreen Hindi Songs.",
    "tags": [
      "evergreen hindi songs"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.7741633742668802,
    "understanding_level": "medium"
  },
  {
    "id": "Z068",
    "title": "Evergreen Romantic Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Evergreen Romantic Songs.",
    "tags": [
      "evergreen romantic songs"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.7956627962446114,
    "understanding_level": "medium"
  },
  {
    "id": "Z069",
    "title": "Best Evergreen Romantic Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Best Evergreen Romantic Songs.",
    "tags": [
      "best evergreen romantic songs"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.9985973219549663,
    "understanding_level": "low"
  },
  {
    "id": "Z070",
    "title": "Indian Music",
    "content": "A conceptual node extracted from YouTube learning history centered around: Indian Music.",
    "tags": [
      "indian music"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.7697332760631048,
    "understanding_level": "low"
  },
  {
    "id": "Z071",
    "title": "enna sona song",
    "content": "A conceptual node extracted from YouTube learning history centered around: enna sona song.",
    "tags": [
      "enna sona song"
    ],
    "links": [
      "Z044",
      "Z045",
      "Z046",
      "Z047",
      "Z048"
    ],
    "youtube_ref": [
      "Y006"
    ],
    "importance": 0.9374299688823339,
    "understanding_level": "medium"
  },
  {
    "id": "Z072",
    "title": "Tamasha",
    "content": "A conceptual node extracted from YouTube learning history centered around: Tamasha.",
    "tags": [
      "tamasha"
    ],
    "links": [
      "Z073",
      "Z074",
      "Z075",
      "Z076",
      "Z077"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.6112607469812106,
    "understanding_level": "high"
  },
  {
    "id": "Z073",
    "title": "Deepika Padukone (Award Winner)",
    "content": "A conceptual node extracted from YouTube learning history centered around: Deepika Padukone (Award Winner).",
    "tags": [
      "deepika padukone (award winner)"
    ],
    "links": [
      "Z072",
      "Z074",
      "Z075",
      "Z076",
      "Z077"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.6611340564922921,
    "understanding_level": "high"
  },
  {
    "id": "Z074",
    "title": "Ranbir Kapoor (Film Actor)",
    "content": "A conceptual node extracted from YouTube learning history centered around: Ranbir Kapoor (Film Actor).",
    "tags": [
      "ranbir kapoor (film actor)"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z075",
      "Z076",
      "Z077"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.863445937738407,
    "understanding_level": "low"
  },
  {
    "id": "Z075",
    "title": "matargashti",
    "content": "A conceptual node extracted from YouTube learning history centered around: matargashti.",
    "tags": [
      "matargashti"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z076",
      "Z077"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.662297117466242,
    "understanding_level": "medium"
  },
  {
    "id": "Z076",
    "title": "matargashti song",
    "content": "A conceptual node extracted from YouTube learning history centered around: matargashti song.",
    "tags": [
      "matargashti song"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z077"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.8508792826480749,
    "understanding_level": "medium"
  },
  {
    "id": "Z077",
    "title": "matargashti full song",
    "content": "A conceptual node extracted from YouTube learning history centered around: matargashti full song.",
    "tags": [
      "matargashti full song"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.9682463281579781,
    "understanding_level": "low"
  },
  {
    "id": "Z078",
    "title": "matargashti video song",
    "content": "A conceptual node extracted from YouTube learning history centered around: matargashti video song.",
    "tags": [
      "matargashti video song"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.7440105433317453,
    "understanding_level": "medium"
  },
  {
    "id": "Z079",
    "title": "mohit chauhan songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: mohit chauhan songs.",
    "tags": [
      "mohit chauhan songs"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.5243368140105495,
    "understanding_level": "medium"
  },
  {
    "id": "Z080",
    "title": "A. R. Rahman (Composer)",
    "content": "A conceptual node extracted from YouTube learning history centered around: A. R. Rahman (Composer).",
    "tags": [
      "a. r. rahman (composer)"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.9687287657638173,
    "understanding_level": "high"
  },
  {
    "id": "Z081",
    "title": "tamasha songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: tamasha songs.",
    "tags": [
      "tamasha songs"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.7112949628110196,
    "understanding_level": "low"
  },
  {
    "id": "Z082",
    "title": "tamasha songs 2015",
    "content": "A conceptual node extracted from YouTube learning history centered around: tamasha songs 2015.",
    "tags": [
      "tamasha songs 2015"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.9130853994895306,
    "understanding_level": "medium"
  },
  {
    "id": "Z083",
    "title": "tamasha full songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: tamasha full songs.",
    "tags": [
      "tamasha full songs"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.9425835454457903,
    "understanding_level": "low"
  },
  {
    "id": "Z084",
    "title": "am#1290asco",
    "content": "A conceptual node extracted from YouTube learning history centered around: am#1290asco.",
    "tags": [
      "am#1290asco"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.6385814970087479,
    "understanding_level": "medium"
  },
  {
    "id": "Z085",
    "title": "matargasti",
    "content": "A conceptual node extracted from YouTube learning history centered around: matargasti.",
    "tags": [
      "matargasti"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.6890983792935493,
    "understanding_level": "medium"
  },
  {
    "id": "Z086",
    "title": "matargasti song",
    "content": "A conceptual node extracted from YouTube learning history centered around: matargasti song.",
    "tags": [
      "matargasti song"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.9767261269889068,
    "understanding_level": "low"
  },
  {
    "id": "Z087",
    "title": "tamasha matargashti",
    "content": "A conceptual node extracted from YouTube learning history centered around: tamasha matargashti.",
    "tags": [
      "tamasha matargashti"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.6843400587970381,
    "understanding_level": "low"
  },
  {
    "id": "Z088",
    "title": "bollywood songs 2015",
    "content": "A conceptual node extracted from YouTube learning history centered around: bollywood songs 2015.",
    "tags": [
      "bollywood songs 2015"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.8845981084013647,
    "understanding_level": "high"
  },
  {
    "id": "Z089",
    "title": "mohit chauhan songs 2015",
    "content": "A conceptual node extracted from YouTube learning history centered around: mohit chauhan songs 2015.",
    "tags": [
      "mohit chauhan songs 2015"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.9980074514452577,
    "understanding_level": "high"
  },
  {
    "id": "Z090",
    "title": "tamasha ranbir and deepika",
    "content": "A conceptual node extracted from YouTube learning history centered around: tamasha ranbir and deepika.",
    "tags": [
      "tamasha ranbir and deepika"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.7441214516721335,
    "understanding_level": "low"
  },
  {
    "id": "Z091",
    "title": "Mohit Chauhan (Musical Artist)",
    "content": "A conceptual node extracted from YouTube learning history centered around: Mohit Chauhan (Musical Artist).",
    "tags": [
      "mohit chauhan (musical artist)"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.6130077501907187,
    "understanding_level": "medium"
  },
  {
    "id": "Z092",
    "title": "matargashti lyrics",
    "content": "A conceptual node extracted from YouTube learning history centered around: matargashti lyrics.",
    "tags": [
      "matargashti lyrics"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.8655182023488127,
    "understanding_level": "high"
  },
  {
    "id": "Z093",
    "title": "Lyrics (Website Category)",
    "content": "A conceptual node extracted from YouTube learning history centered around: Lyrics (Website Category).",
    "tags": [
      "lyrics (website category)"
    ],
    "links": [
      "Z072",
      "Z073",
      "Z074",
      "Z075",
      "Z076"
    ],
    "youtube_ref": [
      "Y008"
    ],
    "importance": 0.6154012355540549,
    "understanding_level": "low"
  },
  {
    "id": "Z094",
    "title": "hindi songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: hindi songs.",
    "tags": [
      "hindi songs"
    ],
    "links": [
      "Z095",
      "Z096",
      "Z097",
      "Z098",
      "Z099"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.8891216493854877,
    "understanding_level": "low"
  },
  {
    "id": "Z095",
    "title": "2021 hindi songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: 2021 hindi songs.",
    "tags": [
      "2021 hindi songs"
    ],
    "links": [
      "Z094",
      "Z096",
      "Z097",
      "Z098",
      "Z099"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.681358375467726,
    "understanding_level": "high"
  },
  {
    "id": "Z096",
    "title": "new hindi songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: new hindi songs.",
    "tags": [
      "new hindi songs"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z097",
      "Z098",
      "Z099"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.9919774185632609,
    "understanding_level": "high"
  },
  {
    "id": "Z097",
    "title": "2021 new songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: 2021 new songs.",
    "tags": [
      "2021 new songs"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z098",
      "Z099"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.9142946684236192,
    "understanding_level": "low"
  },
  {
    "id": "Z098",
    "title": "t-series",
    "content": "A conceptual node extracted from YouTube learning history centered around: t-series.",
    "tags": [
      "t-series"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z099"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.7168694088699054,
    "understanding_level": "medium"
  },
  {
    "id": "Z099",
    "title": "tseries",
    "content": "A conceptual node extracted from YouTube learning history centered around: tseries.",
    "tags": [
      "tseries"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.7369026858063169,
    "understanding_level": "medium"
  },
  {
    "id": "Z100",
    "title": "tseries songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: tseries songs.",
    "tags": [
      "tseries songs"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.9197020021936396,
    "understanding_level": "high"
  },
  {
    "id": "Z101",
    "title": "new song",
    "content": "A conceptual node extracted from YouTube learning history centered around: new song.",
    "tags": [
      "new song"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.926185412099842,
    "understanding_level": "medium"
  },
  {
    "id": "Z102",
    "title": "hit songs 2021",
    "content": "A conceptual node extracted from YouTube learning history centered around: hit songs 2021.",
    "tags": [
      "hit songs 2021"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.9107627598197727,
    "understanding_level": "low"
  },
  {
    "id": "Z103",
    "title": "2021 film songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: 2021 film songs.",
    "tags": [
      "2021 film songs"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.9958956366081027,
    "understanding_level": "medium"
  },
  {
    "id": "Z104",
    "title": "bollywood songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: bollywood songs.",
    "tags": [
      "bollywood songs"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.6096679749783038,
    "understanding_level": "medium"
  },
  {
    "id": "Z105",
    "title": "2021 songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: 2021 songs.",
    "tags": [
      "2021 songs"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.7831390983951079,
    "understanding_level": "low"
  },
  {
    "id": "Z106",
    "title": "hindi 2021 songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: hindi 2021 songs.",
    "tags": [
      "hindi 2021 songs"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.8227817435143145,
    "understanding_level": "medium"
  },
  {
    "id": "Z107",
    "title": "film songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: film songs.",
    "tags": [
      "film songs"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.6849259400317603,
    "understanding_level": "high"
  },
  {
    "id": "Z108",
    "title": "hindi movie songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: hindi movie songs.",
    "tags": [
      "hindi movie songs"
    ],
    "links": [
      "Z094",
      "Z095",
      "Z096",
      "Z097",
      "Z098"
    ],
    "youtube_ref": [
      "Y009"
    ],
    "importance": 0.6155939410565099,
    "understanding_level": "medium"
  },
  {
    "id": "Z109",
    "title": "Jugraafiya",
    "content": "A conceptual node extracted from YouTube learning history centered around: Jugraafiya.",
    "tags": [
      "jugraafiya"
    ],
    "links": [
      "Z110",
      "Z111",
      "Z112",
      "Z113",
      "Z114"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.9082436798176907,
    "understanding_level": "medium"
  },
  {
    "id": "Z110",
    "title": "super 30 songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: super 30 songs.",
    "tags": [
      "super 30 songs"
    ],
    "links": [
      "Z109",
      "Z111",
      "Z112",
      "Z113",
      "Z114"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.6991459838365589,
    "understanding_level": "low"
  },
  {
    "id": "Z111",
    "title": "Jugrafiya super30",
    "content": "A conceptual node extracted from YouTube learning history centered around: Jugrafiya super30.",
    "tags": [
      "jugrafiya super30"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z112",
      "Z113",
      "Z114"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.5400086836075766,
    "understanding_level": "high"
  },
  {
    "id": "Z112",
    "title": "Gujrafiya",
    "content": "A conceptual node extracted from YouTube learning history centered around: Gujrafiya.",
    "tags": [
      "gujrafiya"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z113",
      "Z114"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.7984754620561445,
    "understanding_level": "low"
  },
  {
    "id": "Z113",
    "title": "Hrithik Roshan Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Hrithik Roshan Songs.",
    "tags": [
      "hrithik roshan songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z114"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.873559251337774,
    "understanding_level": "medium"
  },
  {
    "id": "Z114",
    "title": "Udit Narayan Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Udit Narayan Songs.",
    "tags": [
      "udit narayan songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.8501937185565914,
    "understanding_level": "high"
  },
  {
    "id": "Z115",
    "title": "Shreya Ghosal Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Shreya Ghosal Songs.",
    "tags": [
      "shreya ghosal songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.7390291179816786,
    "understanding_level": "low"
  },
  {
    "id": "Z116",
    "title": "Ajay Atul Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Ajay Atul Songs.",
    "tags": [
      "ajay atul songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.8505499672881662,
    "understanding_level": "low"
  },
  {
    "id": "Z117",
    "title": "Hrithik Roshan New Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Hrithik Roshan New Songs.",
    "tags": [
      "hrithik roshan new songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.8305621829044093,
    "understanding_level": "high"
  },
  {
    "id": "Z118",
    "title": "New Songs Hindi",
    "content": "A conceptual node extracted from YouTube learning history centered around: New Songs Hindi.",
    "tags": [
      "new songs hindi"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.9570155121089814,
    "understanding_level": "high"
  },
  {
    "id": "Z119",
    "title": "Super 30 Hindi Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Super 30 Hindi Songs.",
    "tags": [
      "super 30 hindi songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.9573023160674466,
    "understanding_level": "low"
  },
  {
    "id": "Z120",
    "title": "Shreya Ghosal New Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Shreya Ghosal New Songs.",
    "tags": [
      "shreya ghosal new songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.9207933596373262,
    "understanding_level": "low"
  },
  {
    "id": "Z121",
    "title": "Ajay Atul Hindi Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Ajay Atul Hindi Songs.",
    "tags": [
      "ajay atul hindi songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.8164373915614709,
    "understanding_level": "medium"
  },
  {
    "id": "Z122",
    "title": "New Hindi Songs 2019",
    "content": "A conceptual node extracted from YouTube learning history centered around: New Hindi Songs 2019.",
    "tags": [
      "new hindi songs 2019"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.8142327430346606,
    "understanding_level": "high"
  },
  {
    "id": "Z123",
    "title": "2019 Hindi Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: 2019 Hindi Songs.",
    "tags": [
      "2019 hindi songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.8864290540420326,
    "understanding_level": "high"
  },
  {
    "id": "Z124",
    "title": "Geography Song",
    "content": "A conceptual node extracted from YouTube learning history centered around: Geography Song.",
    "tags": [
      "geography song"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.8023925268874678,
    "understanding_level": "medium"
  },
  {
    "id": "Z125",
    "title": "Romantic Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Romantic Songs.",
    "tags": [
      "romantic songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.9252543313644607,
    "understanding_level": "medium"
  },
  {
    "id": "Z126",
    "title": "Love Songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: Love Songs.",
    "tags": [
      "love songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.8794412176652897,
    "understanding_level": "low"
  },
  {
    "id": "Z127",
    "title": "hrithik roshan",
    "content": "A conceptual node extracted from YouTube learning history centered around: hrithik roshan.",
    "tags": [
      "hrithik roshan"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.5040837508847852,
    "understanding_level": "low"
  },
  {
    "id": "Z128",
    "title": "udit narayan",
    "content": "A conceptual node extracted from YouTube learning history centered around: udit narayan.",
    "tags": [
      "udit narayan"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.9557275658208136,
    "understanding_level": "high"
  },
  {
    "id": "Z129",
    "title": "shreya ghoshal",
    "content": "A conceptual node extracted from YouTube learning history centered around: shreya ghoshal.",
    "tags": [
      "shreya ghoshal"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.7867700591961646,
    "understanding_level": "medium"
  },
  {
    "id": "Z130",
    "title": "shreya ghoshal songs",
    "content": "A conceptual node extracted from YouTube learning history centered around: shreya ghoshal songs.",
    "tags": [
      "shreya ghoshal songs"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.5257836442459094,
    "understanding_level": "low"
  },
  {
    "id": "Z131",
    "title": "ajay atul",
    "content": "A conceptual node extracted from YouTube learning history centered around: ajay atul.",
    "tags": [
      "ajay atul"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.6892889314430182,
    "understanding_level": "low"
  },
  {
    "id": "Z132",
    "title": "ajay atul new song",
    "content": "A conceptual node extracted from YouTube learning history centered around: ajay atul new song.",
    "tags": [
      "ajay atul new song"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.6758683432831135,
    "understanding_level": "medium"
  },
  {
    "id": "Z133",
    "title": "jugrafiya",
    "content": "A conceptual node extracted from YouTube learning history centered around: jugrafiya.",
    "tags": [
      "jugrafiya"
    ],
    "links": [
      "Z109",
      "Z110",
      "Z111",
      "Z112",
      "Z113"
    ],
    "youtube_ref": [
      "Y010"
    ],
    "importance": 0.8660286395916919,
    "understanding_level": "low"
  },
  {
    "id": "Z134",
    "title": "yung kai",
    "content": "A conceptual node extracted from YouTube learning history centered around: yung kai.",
    "tags": [
      "yung kai"
    ],
    "links": [
      "Z135",
      "Z136",
      "Z137",
      "Z138",
      "Z139"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.9101097676222427,
    "understanding_level": "high"
  },
  {
    "id": "Z135",
    "title": "blue",
    "content": "A conceptual node extracted from YouTube learning history centered around: blue.",
    "tags": [
      "blue"
    ],
    "links": [
      "Z134",
      "Z136",
      "Z137",
      "Z138",
      "Z139"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.9467745904097606,
    "understanding_level": "medium"
  },
  {
    "id": "Z136",
    "title": "tiktok viral",
    "content": "A conceptual node extracted from YouTube learning history centered around: tiktok viral.",
    "tags": [
      "tiktok viral"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z137",
      "Z138",
      "Z139"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.5065406244953286,
    "understanding_level": "high"
  },
  {
    "id": "Z137",
    "title": "tik tok",
    "content": "A conceptual node extracted from YouTube learning history centered around: tik tok.",
    "tags": [
      "tik tok"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z138",
      "Z139"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.8345300137338088,
    "understanding_level": "medium"
  },
  {
    "id": "Z138",
    "title": "wave to earth",
    "content": "A conceptual node extracted from YouTube learning history centered around: wave to earth.",
    "tags": [
      "wave to earth"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z139"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.9537748828050141,
    "understanding_level": "low"
  },
  {
    "id": "Z139",
    "title": "keshi",
    "content": "A conceptual node extracted from YouTube learning history centered around: keshi.",
    "tags": [
      "keshi"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.791351748297346,
    "understanding_level": "low"
  },
  {
    "id": "Z140",
    "title": "beabadoobee",
    "content": "A conceptual node extracted from YouTube learning history centered around: beabadoobee.",
    "tags": [
      "beabadoobee"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.8741037912411331,
    "understanding_level": "low"
  },
  {
    "id": "Z141",
    "title": "laufey",
    "content": "A conceptual node extracted from YouTube learning history centered around: laufey.",
    "tags": [
      "laufey"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.5106483523062144,
    "understanding_level": "medium"
  },
  {
    "id": "Z142",
    "title": "mxmtoon",
    "content": "A conceptual node extracted from YouTube learning history centered around: mxmtoon.",
    "tags": [
      "mxmtoon"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.6857252749550421,
    "understanding_level": "high"
  },
  {
    "id": "Z143",
    "title": "w2e",
    "content": "A conceptual node extracted from YouTube learning history centered around: w2e.",
    "tags": [
      "w2e"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.5952046407373699,
    "understanding_level": "medium"
  },
  {
    "id": "Z144",
    "title": "kpop",
    "content": "A conceptual node extracted from YouTube learning history centered around: kpop.",
    "tags": [
      "kpop"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.6661856915467431,
    "understanding_level": "medium"
  },
  {
    "id": "Z145",
    "title": "yung kai blue",
    "content": "A conceptual node extracted from YouTube learning history centered around: yung kai blue.",
    "tags": [
      "yung kai blue"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.5058686584352238,
    "understanding_level": "low"
  },
  {
    "id": "Z146",
    "title": "blue yung kai",
    "content": "A conceptual node extracted from YouTube learning history centered around: blue yung kai.",
    "tags": [
      "blue yung kai"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.6058924346679583,
    "understanding_level": "high"
  },
  {
    "id": "Z147",
    "title": "kai blue",
    "content": "A conceptual node extracted from YouTube learning history centered around: kai blue.",
    "tags": [
      "kai blue"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.54799202664183,
    "understanding_level": "high"
  },
  {
    "id": "Z148",
    "title": "blue kai",
    "content": "A conceptual node extracted from YouTube learning history centered around: blue kai.",
    "tags": [
      "blue kai"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.8453479104631751,
    "understanding_level": "high"
  },
  {
    "id": "Z149",
    "title": "wild flower",
    "content": "A conceptual node extracted from YouTube learning history centered around: wild flower.",
    "tags": [
      "wild flower"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.5909819775007552,
    "understanding_level": "low"
  },
  {
    "id": "Z150",
    "title": "wildflower",
    "content": "A conceptual node extracted from YouTube learning history centered around: wildflower.",
    "tags": [
      "wildflower"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.6063529283424134,
    "understanding_level": "high"
  },
  {
    "id": "Z151",
    "title": "yung kai wildflower",
    "content": "A conceptual node extracted from YouTube learning history centered around: yung kai wildflower.",
    "tags": [
      "yung kai wildflower"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.692795545303715,
    "understanding_level": "low"
  },
  {
    "id": "Z152",
    "title": "wildflower yung kai",
    "content": "A conceptual node extracted from YouTube learning history centered around: wildflower yung kai.",
    "tags": [
      "wildflower yung kai"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.6720840603884559,
    "understanding_level": "medium"
  },
  {
    "id": "Z153",
    "title": "blue official music video",
    "content": "A conceptual node extracted from YouTube learning history centered around: blue official music video.",
    "tags": [
      "blue official music video"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.568238206997005,
    "understanding_level": "high"
  },
  {
    "id": "Z154",
    "title": "blue music vide",
    "content": "A conceptual node extracted from YouTube learning history centered around: blue music vide.",
    "tags": [
      "blue music vide"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.6346812150161897,
    "understanding_level": "medium"
  },
  {
    "id": "Z155",
    "title": "blue audio",
    "content": "A conceptual node extracted from YouTube learning history centered around: blue audio.",
    "tags": [
      "blue audio"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.6134934929345506,
    "understanding_level": "high"
  },
  {
    "id": "Z156",
    "title": "blue official audio",
    "content": "A conceptual node extracted from YouTube learning history centered around: blue official audio.",
    "tags": [
      "blue official audio"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.747554405544749,
    "understanding_level": "medium"
  },
  {
    "id": "Z157",
    "title": "blue lyrics",
    "content": "A conceptual node extracted from YouTube learning history centered around: blue lyrics.",
    "tags": [
      "blue lyrics"
    ],
    "links": [
      "Z134",
      "Z135",
      "Z136",
      "Z137",
      "Z138"
    ],
    "youtube_ref": [
      "Y012"
    ],
    "importance": 0.9103956110285972,
    "understanding_level": "low"
  },
  {
    "id": "Z158",
    "title": "#Strange Trails",
    "content": "A conceptual node extracted from YouTube learning history centered around: #Strange Trails.",
    "tags": [
      "#strange trails"
    ],
    "links": [
      "Z159",
      "Z160",
      "Z161",
      "Z162",
      "Z163"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.7925072516369317,
    "understanding_level": "low"
  },
  {
    "id": "Z159",
    "title": "#music",
    "content": "A conceptual node extracted from YouTube learning history centered around: #music.",
    "tags": [
      "#music"
    ],
    "links": [
      "Z158",
      "Z160",
      "Z161",
      "Z162",
      "Z163"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.6500834001680639,
    "understanding_level": "high"
  },
  {
    "id": "Z160",
    "title": "#Lord Huron",
    "content": "A conceptual node extracted from YouTube learning history centered around: #Lord Huron.",
    "tags": [
      "#lord huron"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z161",
      "Z162",
      "Z163"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.9906770830999304,
    "understanding_level": "low"
  },
  {
    "id": "Z161",
    "title": "lord",
    "content": "A conceptual node extracted from YouTube learning history centered around: lord.",
    "tags": [
      "lord"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z162",
      "Z163"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.9904950371740836,
    "understanding_level": "medium"
  },
  {
    "id": "Z162",
    "title": "huron",
    "content": "A conceptual node extracted from YouTube learning history centered around: huron.",
    "tags": [
      "huron"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z163"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.6595780340394526,
    "understanding_level": "low"
  },
  {
    "id": "Z163",
    "title": "13 reasons why",
    "content": "A conceptual node extracted from YouTube learning history centered around: 13 reasons why.",
    "tags": [
      "13 reasons why"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.7179486898849698,
    "understanding_level": "medium"
  },
  {
    "id": "Z164",
    "title": "prom",
    "content": "A conceptual node extracted from YouTube learning history centered around: prom.",
    "tags": [
      "prom"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.5669332619286616,
    "understanding_level": "low"
  },
  {
    "id": "Z165",
    "title": "strange",
    "content": "A conceptual node extracted from YouTube learning history centered around: strange.",
    "tags": [
      "strange"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.5364472279782219,
    "understanding_level": "high"
  },
  {
    "id": "Z166",
    "title": "trails",
    "content": "A conceptual node extracted from YouTube learning history centered around: trails.",
    "tags": [
      "trails"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.6172402466990352,
    "understanding_level": "high"
  },
  {
    "id": "Z167",
    "title": "the affair",
    "content": "A conceptual node extracted from YouTube learning history centered around: the affair.",
    "tags": [
      "the affair"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.542478851721945,
    "understanding_level": "high"
  },
  {
    "id": "Z168",
    "title": "indie",
    "content": "A conceptual node extracted from YouTube learning history centered around: indie.",
    "tags": [
      "indie"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013",
      "Y014"
    ],
    "importance": 0.814381142418859,
    "understanding_level": "low"
  },
  {
    "id": "Z169",
    "title": "rock",
    "content": "A conceptual node extracted from YouTube learning history centered around: rock.",
    "tags": [
      "rock"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.9097768314097325,
    "understanding_level": "low"
  },
  {
    "id": "Z170",
    "title": "lnvn",
    "content": "A conceptual node extracted from YouTube learning history centered around: lnvn.",
    "tags": [
      "lnvn"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.6992807098939372,
    "understanding_level": "high"
  },
  {
    "id": "Z171",
    "title": "the night we met",
    "content": "A conceptual node extracted from YouTube learning history centered around: the night we met.",
    "tags": [
      "the night we met"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.8517918832548365,
    "understanding_level": "low"
  },
  {
    "id": "Z172",
    "title": "night we met",
    "content": "A conceptual node extracted from YouTube learning history centered around: night we met.",
    "tags": [
      "night we met"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.7954270916995927,
    "understanding_level": "medium"
  },
  {
    "id": "Z173",
    "title": "13 reasons why song",
    "content": "A conceptual node extracted from YouTube learning history centered around: 13 reasons why song.",
    "tags": [
      "13 reasons why song"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.7738274661180949,
    "understanding_level": "low"
  },
  {
    "id": "Z174",
    "title": "13 reasons why soundtrack",
    "content": "A conceptual node extracted from YouTube learning history centered around: 13 reasons why soundtrack.",
    "tags": [
      "13 reasons why soundtrack"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.620905083474586,
    "understanding_level": "medium"
  },
  {
    "id": "Z175",
    "title": "the day we met",
    "content": "A conceptual node extracted from YouTube learning history centered around: the day we met.",
    "tags": [
      "the day we met"
    ],
    "links": [
      "Z158",
      "Z159",
      "Z160",
      "Z161",
      "Z162"
    ],
    "youtube_ref": [
      "Y013"
    ],
    "importance": 0.9948473218108367,
    "understanding_level": "low"
  },
  {
    "id": "Z176",
    "title": "sombr",
    "content": "A conceptual node extracted from YouTube learning history centered around: sombr.",
    "tags": [
      "sombr"
    ],
    "links": [
      "Z177",
      "Z178",
      "Z179",
      "Z180",
      "Z181"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.5744933231612619,
    "understanding_level": "low"
  },
  {
    "id": "Z177",
    "title": "weak",
    "content": "A conceptual node extracted from YouTube learning history centered around: weak.",
    "tags": [
      "weak"
    ],
    "links": [
      "Z176",
      "Z178",
      "Z179",
      "Z180",
      "Z181"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.9073835520461421,
    "understanding_level": "low"
  },
  {
    "id": "Z178",
    "title": "caroline",
    "content": "A conceptual node extracted from YouTube learning history centered around: caroline.",
    "tags": [
      "caroline"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z179",
      "Z180",
      "Z181"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.7844755667751425,
    "understanding_level": "medium"
  },
  {
    "id": "Z179",
    "title": "willow",
    "content": "A conceptual node extracted from YouTube learning history centered around: willow.",
    "tags": [
      "willow"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z180",
      "Z181"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.652176872476893,
    "understanding_level": "high"
  },
  {
    "id": "Z180",
    "title": "luke hemmings",
    "content": "A conceptual node extracted from YouTube learning history centered around: luke hemmings.",
    "tags": [
      "luke hemmings"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z181"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.7812846946791613,
    "understanding_level": "high"
  },
  {
    "id": "Z181",
    "title": "nessa barrett",
    "content": "A conceptual node extracted from YouTube learning history centered around: nessa barrett.",
    "tags": [
      "nessa barrett"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z180"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.8049405107369224,
    "understanding_level": "medium"
  },
  {
    "id": "Z182",
    "title": "back to friends",
    "content": "A conceptual node extracted from YouTube learning history centered around: back to friends.",
    "tags": [
      "back to friends"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z180"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.892279614122554,
    "understanding_level": "low"
  },
  {
    "id": "Z183",
    "title": "can we go back to friends",
    "content": "A conceptual node extracted from YouTube learning history centered around: can we go back to friends.",
    "tags": [
      "can we go back to friends"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z180"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.5566851415337359,
    "understanding_level": "low"
  },
  {
    "id": "Z184",
    "title": "do i ever cross your mind",
    "content": "A conceptual node extracted from YouTube learning history centered around: do i ever cross your mind.",
    "tags": [
      "do i ever cross your mind"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z180"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.6359365604329074,
    "understanding_level": "high"
  },
  {
    "id": "Z185",
    "title": "makes me want you",
    "content": "A conceptual node extracted from YouTube learning history centered around: makes me want you.",
    "tags": [
      "makes me want you"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z180"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.5014144626803999,
    "understanding_level": "high"
  },
  {
    "id": "Z186",
    "title": "alt",
    "content": "A conceptual node extracted from YouTube learning history centered around: alt.",
    "tags": [
      "alt"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z180"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.7665417366830262,
    "understanding_level": "high"
  },
  {
    "id": "Z187",
    "title": "timothee chalamet",
    "content": "A conceptual node extracted from YouTube learning history centered around: timothee chalamet.",
    "tags": [
      "timothee chalamet"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z180"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.9971776944585378,
    "understanding_level": "high"
  },
  {
    "id": "Z188",
    "title": "moody",
    "content": "A conceptual node extracted from YouTube learning history centered around: moody.",
    "tags": [
      "moody"
    ],
    "links": [
      "Z176",
      "Z177",
      "Z178",
      "Z179",
      "Z180"
    ],
    "youtube_ref": [
      "Y014"
    ],
    "importance": 0.9531733873804245,
    "understanding_level": "high"
  },
  {
    "id": "Z189",
    "title": "turing machine for regular language",
    "content": "A conceptual node extracted from YouTube learning history centered around: turing machine for regular language.",
    "tags": [
      "turing machine for regular language"
    ],
    "links": [
      "Z190",
      "Z191",
      "Z192",
      "Z193",
      "Z194"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.5815160373554557,
    "understanding_level": "high"
  },
  {
    "id": "Z190",
    "title": "turing machine for regular",
    "content": "A conceptual node extracted from YouTube learning history centered around: turing machine for regular.",
    "tags": [
      "turing machine for regular"
    ],
    "links": [
      "Z189",
      "Z191",
      "Z192",
      "Z193",
      "Z194"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.6544478971889484,
    "understanding_level": "medium"
  },
  {
    "id": "Z191",
    "title": "language accepted by turing machine",
    "content": "A conceptual node extracted from YouTube learning history centered around: language accepted by turing machine.",
    "tags": [
      "language accepted by turing machine"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z192",
      "Z193",
      "Z194"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.9084324298800145,
    "understanding_level": "low"
  },
  {
    "id": "Z192",
    "title": "turing machine for regular expression",
    "content": "A conceptual node extracted from YouTube learning history centered around: turing machine for regular expression.",
    "tags": [
      "turing machine for regular expression"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z193",
      "Z194"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.7227318848470727,
    "understanding_level": "high"
  },
  {
    "id": "Z193",
    "title": "turing machine for (a+b)*",
    "content": "A conceptual node extracted from YouTube learning history centered around: turing machine for (a+b)*.",
    "tags": [
      "turing machine for (a+b)*"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z194"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.7513680058805585,
    "understanding_level": "medium"
  },
  {
    "id": "Z194",
    "title": "turing machine for a(a+b)*",
    "content": "A conceptual node extracted from YouTube learning history centered around: turing machine for a(a+b)*.",
    "tags": [
      "turing machine for a(a+b)*"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.7424067555491696,
    "understanding_level": "high"
  },
  {
    "id": "Z195",
    "title": "turing machine examples",
    "content": "A conceptual node extracted from YouTube learning history centered around: turing machine examples.",
    "tags": [
      "turing machine examples"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.8359247593573498,
    "understanding_level": "high"
  },
  {
    "id": "Z196",
    "title": "turing machine",
    "content": "A conceptual node extracted from YouTube learning history centered around: turing machine.",
    "tags": [
      "turing machine"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.5916387608775657,
    "understanding_level": "high"
  },
  {
    "id": "Z197",
    "title": "regular language",
    "content": "A conceptual node extracted from YouTube learning history centered around: regular language.",
    "tags": [
      "regular language"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.5462315399843581,
    "understanding_level": "medium"
  },
  {
    "id": "Z198",
    "title": "design turing machine for regular language",
    "content": "A conceptual node extracted from YouTube learning history centered around: design turing machine for regular language.",
    "tags": [
      "design turing machine for regular language"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.6545547709780103,
    "understanding_level": "low"
  },
  {
    "id": "Z199",
    "title": "turing machine for a*b*",
    "content": "A conceptual node extracted from YouTube learning history centered around: turing machine for a*b*.",
    "tags": [
      "turing machine for a*b*"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.5598911801333846,
    "understanding_level": "low"
  },
  {
    "id": "Z200",
    "title": "design",
    "content": "A conceptual node extracted from YouTube learning history centered around: design.",
    "tags": [
      "design"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.5597608169078141,
    "understanding_level": "low"
  },
  {
    "id": "Z201",
    "title": "construct",
    "content": "A conceptual node extracted from YouTube learning history centered around: construct.",
    "tags": [
      "construct"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.7064098293783708,
    "understanding_level": "medium"
  },
  {
    "id": "Z202",
    "title": "turing",
    "content": "A conceptual node extracted from YouTube learning history centered around: turing.",
    "tags": [
      "turing"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.5637440234014087,
    "understanding_level": "low"
  },
  {
    "id": "Z203",
    "title": "machine",
    "content": "A conceptual node extracted from YouTube learning history centered around: machine.",
    "tags": [
      "machine"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.5341853783664497,
    "understanding_level": "medium"
  },
  {
    "id": "Z204",
    "title": "Formal Language Theory",
    "content": "A conceptual node extracted from YouTube learning history centered around: Formal Language Theory.",
    "tags": [
      "formal language theory"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.6011652515802711,
    "understanding_level": "medium"
  },
  {
    "id": "Z205",
    "title": "Computational Complexity",
    "content": "A conceptual node extracted from YouTube learning history centered around: Computational Complexity.",
    "tags": [
      "computational complexity"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.9863997539742937,
    "understanding_level": "medium"
  },
  {
    "id": "Z206",
    "title": "Language Recognition",
    "content": "A conceptual node extracted from YouTube learning history centered around: Language Recognition.",
    "tags": [
      "language recognition"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.798696577672482,
    "understanding_level": "low"
  },
  {
    "id": "Z207",
    "title": "Finite State Machine",
    "content": "A conceptual node extracted from YouTube learning history centered around: Finite State Machine.",
    "tags": [
      "finite state machine"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.9755485844937068,
    "understanding_level": "high"
  },
  {
    "id": "Z208",
    "title": "dfa",
    "content": "A conceptual node extracted from YouTube learning history centered around: dfa.",
    "tags": [
      "dfa"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.9936997771131542,
    "understanding_level": "low"
  },
  {
    "id": "Z209",
    "title": "nfa",
    "content": "A conceptual node extracted from YouTube learning history centered around: nfa.",
    "tags": [
      "nfa"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.7054728086705171,
    "understanding_level": "medium"
  },
  {
    "id": "Z210",
    "title": "toc",
    "content": "A conceptual node extracted from YouTube learning history centered around: toc.",
    "tags": [
      "toc"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.6034788407720391,
    "understanding_level": "low"
  },
  {
    "id": "Z211",
    "title": "automata",
    "content": "A conceptual node extracted from YouTube learning history centered around: automata.",
    "tags": [
      "automata"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.7880652251559067,
    "understanding_level": "high"
  },
  {
    "id": "Z212",
    "title": "gatecse",
    "content": "A conceptual node extracted from YouTube learning history centered around: gatecse.",
    "tags": [
      "gatecse"
    ],
    "links": [
      "Z189",
      "Z190",
      "Z191",
      "Z192",
      "Z193"
    ],
    "youtube_ref": [
      "Y015"
    ],
    "importance": 0.934686870915587,
    "understanding_level": "high"
  },
  {
    "id": "Z213",
    "title": "montagem pegadora slowed",
    "content": "A conceptual node extracted from YouTube learning history centered around: montagem pegadora slowed.",
    "tags": [
      "montagem pegadora slowed"
    ],
    "links": [
      "Z214",
      "Z215",
      "Z216",
      "Z217",
      "Z218"
    ],
    "youtube_ref": [
      "Y016"
    ],
    "importance": 0.5851802294274752,
    "understanding_level": "medium"
  },
  {
    "id": "Z214",
    "title": "montagem pegadora",
    "content": "A conceptual node extracted from YouTube learning history centered around: montagem pegadora.",
    "tags": [
      "montagem pegadora"
    ],
    "links": [
      "Z213",
      "Z215",
      "Z216",
      "Z217",
      "Z218"
    ],
    "youtube_ref": [
      "Y016"
    ],
    "importance": 0.5446920806333423,
    "understanding_level": "low"
  },
  {
    "id": "Z215",
    "title": "phonk",
    "content": "A conceptual node extracted from YouTube learning history centered around: phonk.",
    "tags": [
      "phonk"
    ],
    "links": [
      "Z213",
      "Z214",
      "Z216",
      "Z217",
      "Z218"
    ],
    "youtube_ref": [
      "Y016"
    ],
    "importance": 0.8625005276911052,
    "understanding_level": "medium"
  },
  {
    "id": "Z216",
    "title": "funk",
    "content": "A conceptual node extracted from YouTube learning history centered around: funk.",
    "tags": [
      "funk"
    ],
    "links": [
      "Z213",
      "Z214",
      "Z215",
      "Z217",
      "Z218"
    ],
    "youtube_ref": [
      "Y016"
    ],
    "importance": 0.5599633935240476,
    "understanding_level": "medium"
  },
  {
    "id": "Z217",
    "title": "suka",
    "content": "A conceptual node extracted from YouTube learning history centered around: suka.",
    "tags": [
      "suka"
    ],
    "links": [
      "Z213",
      "Z214",
      "Z215",
      "Z216",
      "Z218"
    ],
    "youtube_ref": [
      "Y016"
    ],
    "importance": 0.5764627098352887,
    "understanding_level": "high"
  },
  {
    "id": "Z218",
    "title": "suka.",
    "content": "A conceptual node extracted from YouTube learning history centered around: suka..",
    "tags": [
      "suka."
    ],
    "links": [
      "Z213",
      "Z214",
      "Z215",
      "Z216",
      "Z217"
    ],
    "youtube_ref": [
      "Y016"
    ],
    "importance": 0.7058367478217286,
    "understanding_level": "medium"
  },
  {
    "id": "Z219",
    "title": "Shawn",
    "content": "A conceptual node extracted from YouTube learning history centered around: Shawn.",
    "tags": [
      "shawn"
    ],
    "links": [
      "Z220",
      "Z221",
      "Z222",
      "Z223",
      "Z224"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.8980943585579964,
    "understanding_level": "medium"
  },
  {
    "id": "Z220",
    "title": "Mendes",
    "content": "A conceptual node extracted from YouTube learning history centered around: Mendes.",
    "tags": [
      "mendes"
    ],
    "links": [
      "Z219",
      "Z221",
      "Z222",
      "Z223",
      "Z224"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5332226541385107,
    "understanding_level": "low"
  },
  {
    "id": "Z221",
    "title": "Camila",
    "content": "A conceptual node extracted from YouTube learning history centered around: Camila.",
    "tags": [
      "camila"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z222",
      "Z223",
      "Z224"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.8673511574868265,
    "understanding_level": "high"
  },
  {
    "id": "Z222",
    "title": "Cabello",
    "content": "A conceptual node extracted from YouTube learning history centered around: Cabello.",
    "tags": [
      "cabello"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z223",
      "Z224"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.9874210799222727,
    "understanding_level": "high"
  },
  {
    "id": "Z223",
    "title": "Señorita",
    "content": "A conceptual node extracted from YouTube learning history centered around: Señorita.",
    "tags": [
      "señorita"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z224"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5436681525816743,
    "understanding_level": "high"
  },
  {
    "id": "Z224",
    "title": "Island",
    "content": "A conceptual node extracted from YouTube learning history centered around: Island.",
    "tags": [
      "island"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5502742956953204,
    "understanding_level": "high"
  },
  {
    "id": "Z225",
    "title": "Records",
    "content": "A conceptual node extracted from YouTube learning history centered around: Records.",
    "tags": [
      "records"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5130149055784393,
    "understanding_level": "high"
  },
  {
    "id": "Z226",
    "title": "Pop",
    "content": "A conceptual node extracted from YouTube learning history centered around: Pop.",
    "tags": [
      "pop"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5831066674222354,
    "understanding_level": "low"
  },
  {
    "id": "Z227",
    "title": "한글자막",
    "content": "A conceptual node extracted from YouTube learning history centered around: 한글자막.",
    "tags": [
      "한글자막"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.777686648730939,
    "understanding_level": "medium"
  },
  {
    "id": "Z228",
    "title": "日本語字幕",
    "content": "A conceptual node extracted from YouTube learning history centered around: 日本語字幕.",
    "tags": [
      "日本語字幕"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.8333186093579686,
    "understanding_level": "medium"
  },
  {
    "id": "Z229",
    "title": "subtítulos en español",
    "content": "A conceptual node extracted from YouTube learning history centered around: subtítulos en español.",
    "tags": [
      "subtítulos en español"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.7809953498533928,
    "understanding_level": "high"
  },
  {
    "id": "Z230",
    "title": "Türkçe Altyazılı",
    "content": "A conceptual node extracted from YouTube learning history centered around: Türkçe Altyazılı.",
    "tags": [
      "türkçe altyazılı"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5198654719663313,
    "understanding_level": "high"
  },
  {
    "id": "Z231",
    "title": "Phụ đề tiếng Việt",
    "content": "A conceptual node extracted from YouTube learning history centered around: Phụ đề tiếng Việt.",
    "tags": [
      "phụ đề tiếng việt"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5807290435117842,
    "understanding_level": "low"
  },
  {
    "id": "Z232",
    "title": "Subtitles in Tagalog",
    "content": "A conceptual node extracted from YouTube learning history centered around: Subtitles in Tagalog.",
    "tags": [
      "subtitles in tagalog"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.7405512942962396,
    "understanding_level": "medium"
  },
  {
    "id": "Z233",
    "title": "Teks dalam Bahasa Indonesia",
    "content": "A conceptual node extracted from YouTube learning history centered around: Teks dalam Bahasa Indonesia.",
    "tags": [
      "teks dalam bahasa indonesia"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5481650801397566,
    "understanding_level": "high"
  },
  {
    "id": "Z234",
    "title": "उपशीर्षक हिंदी में",
    "content": "A conceptual node extracted from YouTube learning history centered around: उपशीर्षक हिंदी में.",
    "tags": [
      "उपशीर्षक हिंदी में"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.8738771863273477,
    "understanding_level": "medium"
  },
  {
    "id": "Z235",
    "title": "Sarikata Dalam Bahasa Malaysia",
    "content": "A conceptual node extracted from YouTube learning history centered around: Sarikata Dalam Bahasa Malaysia.",
    "tags": [
      "sarikata dalam bahasa malaysia"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5143976767877287,
    "understanding_level": "high"
  },
  {
    "id": "Z236",
    "title": "คำบรรยายภาษาไทย",
    "content": "A conceptual node extracted from YouTube learning history centered around: คำบรรยายภาษาไทย.",
    "tags": [
      "คำบรรยายภาษาไทย"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.5778148744595718,
    "understanding_level": "low"
  },
  {
    "id": "Z237",
    "title": "ショーン・メンデス",
    "content": "A conceptual node extracted from YouTube learning history centered around: ショーン・メンデス.",
    "tags": [
      "ショーン・メンデス"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.7114324165438559,
    "understanding_level": "low"
  },
  {
    "id": "Z238",
    "title": "멘데스",
    "content": "A conceptual node extracted from YouTube learning history centered around: 멘데스.",
    "tags": [
      "멘데스"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.7182089108401841,
    "understanding_level": "high"
  },
  {
    "id": "Z239",
    "title": "尚恩曼德斯",
    "content": "A conceptual node extracted from YouTube learning history centered around: 尚恩曼德斯.",
    "tags": [
      "尚恩曼德斯"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.9807494450649967,
    "understanding_level": "medium"
  },
  {
    "id": "Z240",
    "title": "肖恩门德斯",
    "content": "A conceptual node extracted from YouTube learning history centered around: 肖恩门德斯.",
    "tags": [
      "肖恩门德斯"
    ],
    "links": [
      "Z219",
      "Z220",
      "Z221",
      "Z222",
      "Z223"
    ],
    "youtube_ref": [
      "Y017"
    ],
    "importance": 0.8407012107223066,
    "understanding_level": "low"
  },
  {
    "id": "Z241",
    "title": "Sade",
    "content": "A conceptual node extracted from YouTube learning history centered around: Sade.",
    "tags": [
      "sade"
    ],
    "links": [
      "Z242",
      "Z243",
      "Z244",
      "Z245"
    ],
    "youtube_ref": [
      "Y018"
    ],
    "importance": 0.8378323326279098,
    "understanding_level": "low"
  },
  {
    "id": "Z242",
    "title": "シャーデー",
    "content": "A conceptual node extracted from YouTube learning history centered around: シャーデー.",
    "tags": [
      "シャーデー"
    ],
    "links": [
      "Z241",
      "Z243",
      "Z244",
      "Z245"
    ],
    "youtube_ref": [
      "Y018"
    ],
    "importance": 0.8684585778252439,
    "understanding_level": "high"
  },
  {
    "id": "Z243",
    "title": "莎黛",
    "content": "A conceptual node extracted from YouTube learning history centered around: 莎黛.",
    "tags": [
      "莎黛"
    ],
    "links": [
      "Z241",
      "Z242",
      "Z244",
      "Z245"
    ],
    "youtube_ref": [
      "Y018"
    ],
    "importance": 0.7959318632206296,
    "understanding_level": "low"
  },
  {
    "id": "Z244",
    "title": "The Best of Sade",
    "content": "A conceptual node extracted from YouTube learning history centered around: The Best of Sade.",
    "tags": [
      "the best of sade"
    ],
    "links": [
      "Z241",
      "Z242",
      "Z243",
      "Z245"
    ],
    "youtube_ref": [
      "Y018"
    ],
    "importance": 0.9878751775493745,
    "understanding_level": "medium"
  },
  {
    "id": "Z245",
    "title": "Smooth Operator",
    "content": "A conceptual node extracted from YouTube learning history centered around: Smooth Operator.",
    "tags": [
      "smooth operator"
    ],
    "links": [
      "Z241",
      "Z242",
      "Z243",
      "Z244"
    ],
    "youtube_ref": [
      "Y018"
    ],
    "importance": 0.6177604432965926,
    "understanding_level": "high"
  },
  {
    "id": "Z246",
    "title": "東宝",
    "content": "A conceptual node extracted from YouTube learning history centered around: 東宝.",
    "tags": [
      "東宝"
    ],
    "links": [
      "Z247",
      "Z248",
      "Z249",
      "Z250",
      "Z251"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.5009973526494187,
    "understanding_level": "medium"
  },
  {
    "id": "Z247",
    "title": "TOHO",
    "content": "A conceptual node extracted from YouTube learning history centered around: TOHO.",
    "tags": [
      "toho"
    ],
    "links": [
      "Z246",
      "Z248",
      "Z249",
      "Z250",
      "Z251"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9476701298165737,
    "understanding_level": "medium"
  },
  {
    "id": "Z248",
    "title": "anime",
    "content": "A conceptual node extracted from YouTube learning history centered around: anime.",
    "tags": [
      "anime"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z249",
      "Z250",
      "Z251"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.7439935172519151,
    "understanding_level": "low"
  },
  {
    "id": "Z249",
    "title": "公式",
    "content": "A conceptual node extracted from YouTube learning history centered around: 公式.",
    "tags": [
      "公式"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z250",
      "Z251"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.6136974978011801,
    "understanding_level": "high"
  },
  {
    "id": "Z250",
    "title": "オフィシャル",
    "content": "A conceptual node extracted from YouTube learning history centered around: オフィシャル.",
    "tags": [
      "オフィシャル"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z251"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.631430009348479,
    "understanding_level": "medium"
  },
  {
    "id": "Z251",
    "title": "アニメ",
    "content": "A conceptual node extracted from YouTube learning history centered around: アニメ.",
    "tags": [
      "アニメ"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.7555215751018335,
    "understanding_level": "low"
  },
  {
    "id": "Z252",
    "title": "Entertainment",
    "content": "A conceptual node extracted from YouTube learning history centered around: Entertainment.",
    "tags": [
      "entertainment"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.990677849329395,
    "understanding_level": "high"
  },
  {
    "id": "Z253",
    "title": "配給",
    "content": "A conceptual node extracted from YouTube learning history centered around: 配給.",
    "tags": [
      "配給"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9884865190990773,
    "understanding_level": "high"
  },
  {
    "id": "Z254",
    "title": "宣伝",
    "content": "A conceptual node extracted from YouTube learning history centered around: 宣伝.",
    "tags": [
      "宣伝"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9892171575990385,
    "understanding_level": "medium"
  },
  {
    "id": "Z255",
    "title": "キャラクター",
    "content": "A conceptual node extracted from YouTube learning history centered around: キャラクター.",
    "tags": [
      "キャラクター"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.8006847513636866,
    "understanding_level": "high"
  },
  {
    "id": "Z256",
    "title": "声優",
    "content": "A conceptual node extracted from YouTube learning history centered around: 声優.",
    "tags": [
      "声優"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.5817247038506731,
    "understanding_level": "high"
  },
  {
    "id": "Z257",
    "title": "週刊少年ジャンプ",
    "content": "A conceptual node extracted from YouTube learning history centered around: 週刊少年ジャンプ.",
    "tags": [
      "週刊少年ジャンプ"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.7689029368003546,
    "understanding_level": "high"
  },
  {
    "id": "Z258",
    "title": "ジャンプ",
    "content": "A conceptual node extracted from YouTube learning history centered around: ジャンプ.",
    "tags": [
      "ジャンプ"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9689312382111165,
    "understanding_level": "high"
  },
  {
    "id": "Z259",
    "title": "jump",
    "content": "A conceptual node extracted from YouTube learning history centered around: jump.",
    "tags": [
      "jump"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9591048740544224,
    "understanding_level": "low"
  },
  {
    "id": "Z260",
    "title": "呪術",
    "content": "A conceptual node extracted from YouTube learning history centered around: 呪術.",
    "tags": [
      "呪術"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.6190212364239782,
    "understanding_level": "high"
  },
  {
    "id": "Z261",
    "title": "呪術廻戦",
    "content": "A conceptual node extracted from YouTube learning history centered around: 呪術廻戦.",
    "tags": [
      "呪術廻戦"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.8645150323179923,
    "understanding_level": "low"
  },
  {
    "id": "Z262",
    "title": "懐玉",
    "content": "A conceptual node extracted from YouTube learning history centered around: 懐玉.",
    "tags": [
      "懐玉"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9755251640795041,
    "understanding_level": "low"
  },
  {
    "id": "Z263",
    "title": "玉折",
    "content": "A conceptual node extracted from YouTube learning history centered around: 玉折.",
    "tags": [
      "玉折"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.889873873708745,
    "understanding_level": "medium"
  },
  {
    "id": "Z264",
    "title": "懐玉・玉折",
    "content": "A conceptual node extracted from YouTube learning history centered around: 懐玉・玉折.",
    "tags": [
      "懐玉・玉折"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.7942031638575726,
    "understanding_level": "medium"
  },
  {
    "id": "Z265",
    "title": "渋谷事変",
    "content": "A conceptual node extracted from YouTube learning history centered around: 渋谷事変.",
    "tags": [
      "渋谷事変"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9012180653136607,
    "understanding_level": "high"
  },
  {
    "id": "Z266",
    "title": "五条",
    "content": "A conceptual node extracted from YouTube learning history centered around: 五条.",
    "tags": [
      "五条"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.8174856681220755,
    "understanding_level": "medium"
  },
  {
    "id": "Z267",
    "title": "夏油",
    "content": "A conceptual node extracted from YouTube learning history centered around: 夏油.",
    "tags": [
      "夏油"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.5513000415081691,
    "understanding_level": "low"
  },
  {
    "id": "Z268",
    "title": "五条悟",
    "content": "A conceptual node extracted from YouTube learning history centered around: 五条悟.",
    "tags": [
      "五条悟"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.7560068694188407,
    "understanding_level": "high"
  },
  {
    "id": "Z269",
    "title": "夏油傑",
    "content": "A conceptual node extracted from YouTube learning history centered around: 夏油傑.",
    "tags": [
      "夏油傑"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9346356101608972,
    "understanding_level": "low"
  },
  {
    "id": "Z270",
    "title": "OP",
    "content": "A conceptual node extracted from YouTube learning history centered around: OP.",
    "tags": [
      "op"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.8052952532625127,
    "understanding_level": "low"
  },
  {
    "id": "Z271",
    "title": "中村悠一",
    "content": "A conceptual node extracted from YouTube learning history centered around: 中村悠一.",
    "tags": [
      "中村悠一"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.5944837761720354,
    "understanding_level": "medium"
  },
  {
    "id": "Z272",
    "title": "櫻井孝宏",
    "content": "A conceptual node extracted from YouTube learning history centered around: 櫻井孝宏.",
    "tags": [
      "櫻井孝宏"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.827100042942664,
    "understanding_level": "high"
  },
  {
    "id": "Z273",
    "title": "虎杖悠仁",
    "content": "A conceptual node extracted from YouTube learning history centered around: 虎杖悠仁.",
    "tags": [
      "虎杖悠仁"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.5822526977845016,
    "understanding_level": "high"
  },
  {
    "id": "Z274",
    "title": "虎杖",
    "content": "A conceptual node extracted from YouTube learning history centered around: 虎杖.",
    "tags": [
      "虎杖"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.5029218077950187,
    "understanding_level": "medium"
  },
  {
    "id": "Z275",
    "title": "伏黒恵",
    "content": "A conceptual node extracted from YouTube learning history centered around: 伏黒恵.",
    "tags": [
      "伏黒恵"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9659227484670199,
    "understanding_level": "medium"
  },
  {
    "id": "Z276",
    "title": "伏黒",
    "content": "A conceptual node extracted from YouTube learning history centered around: 伏黒.",
    "tags": [
      "伏黒"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.549822548508768,
    "understanding_level": "low"
  },
  {
    "id": "Z277",
    "title": "釘崎",
    "content": "A conceptual node extracted from YouTube learning history centered around: 釘崎.",
    "tags": [
      "釘崎"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9929951215933247,
    "understanding_level": "medium"
  },
  {
    "id": "Z278",
    "title": "真人",
    "content": "A conceptual node extracted from YouTube learning history centered around: 真人.",
    "tags": [
      "真人"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.500276782950227,
    "understanding_level": "high"
  },
  {
    "id": "Z279",
    "title": "脹相",
    "content": "A conceptual node extracted from YouTube learning history centered around: 脹相.",
    "tags": [
      "脹相"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.7579962777979187,
    "understanding_level": "low"
  },
  {
    "id": "Z280",
    "title": "10月31日",
    "content": "A conceptual node extracted from YouTube learning history centered around: 10月31日.",
    "tags": [
      "10月31日"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.6955253935054719,
    "understanding_level": "low"
  },
  {
    "id": "Z281",
    "title": "渋谷",
    "content": "A conceptual node extracted from YouTube learning history centered around: 渋谷.",
    "tags": [
      "渋谷"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.6846467885379369,
    "understanding_level": "low"
  },
  {
    "id": "Z282",
    "title": "Jujutsukaisen",
    "content": "A conceptual node extracted from YouTube learning history centered around: Jujutsukaisen.",
    "tags": [
      "jujutsukaisen"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9339462279055593,
    "understanding_level": "medium"
  },
  {
    "id": "Z283",
    "title": "jjk",
    "content": "A conceptual node extracted from YouTube learning history centered around: jjk.",
    "tags": [
      "jjk"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.6621215951423755,
    "understanding_level": "high"
  },
  {
    "id": "Z284",
    "title": "呪術2期",
    "content": "A conceptual node extracted from YouTube learning history centered around: 呪術2期.",
    "tags": [
      "呪術2期"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.8017929931554686,
    "understanding_level": "low"
  },
  {
    "id": "Z285",
    "title": "榎木淳弥",
    "content": "A conceptual node extracted from YouTube learning history centered around: 榎木淳弥.",
    "tags": [
      "榎木淳弥"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.6436845611085527,
    "understanding_level": "low"
  },
  {
    "id": "Z286",
    "title": "内田雄馬",
    "content": "A conceptual node extracted from YouTube learning history centered around: 内田雄馬.",
    "tags": [
      "内田雄馬"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.6478799065114983,
    "understanding_level": "high"
  },
  {
    "id": "Z287",
    "title": "宿儺",
    "content": "A conceptual node extracted from YouTube learning history centered around: 宿儺.",
    "tags": [
      "宿儺"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.674176255378037,
    "understanding_level": "high"
  },
  {
    "id": "Z288",
    "title": "両面宿儺",
    "content": "A conceptual node extracted from YouTube learning history centered around: 両面宿儺.",
    "tags": [
      "両面宿儺"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.8939895180614412,
    "understanding_level": "low"
  },
  {
    "id": "Z289",
    "title": "瀬戸麻沙美",
    "content": "A conceptual node extracted from YouTube learning history centered around: 瀬戸麻沙美.",
    "tags": [
      "瀬戸麻沙美"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.5494003038266917,
    "understanding_level": "medium"
  },
  {
    "id": "Z290",
    "title": "諏訪部順一",
    "content": "A conceptual node extracted from YouTube learning history centered around: 諏訪部順一.",
    "tags": [
      "諏訪部順一"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.856654832120528,
    "understanding_level": "high"
  },
  {
    "id": "Z291",
    "title": "島﨑信長",
    "content": "A conceptual node extracted from YouTube learning history centered around: 島﨑信長.",
    "tags": [
      "島﨑信長"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.8847843219640091,
    "understanding_level": "medium"
  },
  {
    "id": "Z292",
    "title": "KingGnu",
    "content": "A conceptual node extracted from YouTube learning history centered around: KingGnu.",
    "tags": [
      "kinggnu"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.6069471611522566,
    "understanding_level": "high"
  },
  {
    "id": "Z293",
    "title": "SPECIALZ",
    "content": "A conceptual node extracted from YouTube learning history centered around: SPECIALZ.",
    "tags": [
      "specialz"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.9367607296881981,
    "understanding_level": "high"
  },
  {
    "id": "Z294",
    "title": "羊文学",
    "content": "A conceptual node extracted from YouTube learning history centered around: 羊文学.",
    "tags": [
      "羊文学"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.734023459079244,
    "understanding_level": "medium"
  },
  {
    "id": "Z295",
    "title": "morethanwords",
    "content": "A conceptual node extracted from YouTube learning history centered around: morethanwords.",
    "tags": [
      "morethanwords"
    ],
    "links": [
      "Z246",
      "Z247",
      "Z248",
      "Z249",
      "Z250"
    ],
    "youtube_ref": [
      "Y019"
    ],
    "importance": 0.7611450154858949,
    "understanding_level": "low"
  }
];

// Derived categories for coloring
export const TAG_COLORS: Record<string, string> = {
  general: '#64748b',
  xai: '#3B82F6',         
  gnn: '#8B5CF6',         
  toc: '#EC4899',         
  os: '#14B8A6',          
  ml: '#6366F1',          
  'deep-learning': '#A855F7', 
  education: '#22C55E',   
  learning: '#10B981',    
  kg: '#F59E0B',          
  llm: '#7C3AED',         
  systems: '#64748B',     
  devops: '#84CC16',      
  db: '#06B6D4',          
  distributed: '#EF4444', 
  entertainment: '#F97316', 
  geography: '#0EA5E9',   
  audio: '#D946EF',       
  basics: '#3B82F6',      
  concurrency: '#EF4444', 
  memory: '#14B8A6',      
};

export function getNodeColor(node: ZettelNote | YouTubeRef): string {
  if ('videoId' in node) return '#22D3EE'; // cyan for YouTube
  const primaryTag = node.tags[0];
  if (!primaryTag) return '#94A3B8';

  let hash = 0;
  for (let i = 0; i < primaryTag.length; i++) {
    hash = primaryTag.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = ['#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6', '#6366F1', '#A855F7', '#22C55E', '#10B981', '#F59E0B', '#7C3AED', '#64748B', '#84CC16', '#06B6D4', '#EF4444', '#F97316', '#0EA5E9', '#D946EF'];
  
  return TAG_COLORS[primaryTag] || colors[Math.abs(hash) % colors.length];
}
