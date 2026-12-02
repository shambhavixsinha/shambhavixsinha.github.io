export type Panel = {
  label: string;
  title?: string;
  text?: string;
  items?: { title: string; text: string }[];
};

export type SubstackFeedConfig = {
  feedUrl?: string;
  publicationUrl?: string;
  publicationName?: string;
  intro?: string;
  limit?: number;
};

export type WritingPiece = {
  title: string;
  byline: string;
  source: string;
  url: string;
  publishedAt: string;
};

export type SpotifyShelfItem = {
  url: string;
  /** A line about why it's on repeat; shows under the featured record. */
  note?: string;
  /** Put this one on the turntable at the top. Defaults to the first item. */
  featured?: boolean;
  /** Who made it, if Spotify doesn't say (shown under playlists). */
  creator?: string;
};

export type SpotifyShelfConfig = {
  items: SpotifyShelfItem[];
};

export type TravelCityNote = {
  city: string;
  blurb: string;
  spots: string[];
};

export type ReadingLogEntry = {
  title: string;
  byline?: string;
  note?: string;
  source?: string;
  url?: string;
  loggedOn?: string;
};

export type ReadingLog = {
  books: ReadingLogEntry[];
  articles: ReadingLogEntry[];
};

export type ResearchPaper = {
  title: string;
  author: string;
  year: string;
  url?: string;
};

export type World = {
  slug: string;
  title: string;
  objectLabel: string;
  kicker: string;
  /** The page's headline. A part in brackets at the end, like "essays (among other thoughts)", is set smaller. */
  heroTitle: string;
  lede: string;
  /** Keep the headline on one line (it shrinks on small screens to fit) instead of wrapping at 13 characters. */
  oneLineTitle?: boolean;
  meta: string[];
  hidden?: boolean;
  /** Not ready yet: the page isn't built and its address forwards to /pages/coming-soon
      (see astro.config.mjs). Delete this line and that redirect to bring it back. */
  comingSoon?: boolean;
  introPanels: Panel[];
  sidePanels: Panel[];
  special?: "about-profile" | "chance-postcards" | "research-log" | "substack-feed" | "spotify-shelf" | "travel-scrapbook" | "photo-film" | "reading-log" | "articles" | "art-wall" | "art-collage" | "paintings-papers";
  substackFeed?: SubstackFeedConfig;
  writingPieces?: WritingPiece[];
  spotifyShelf?: SpotifyShelfConfig;
  travelNotes?: TravelCityNote[];
  travelNotesDocumentId?: string;
  /** The tab inside that Google Doc that holds the travel notes (the part after ?tab= in the link). */
  travelNotesTabId?: string;
  readingLog?: ReadingLog;
  /** Google Doc the reading log is pulled from at build time: books from tabId, articles from articlesTabId. */
  readingLogDocument?: { documentId: string; tabId?: string; articlesTabId?: string };
  /** Which view of the books opens first: "shelf" (the bookshelf) or "rolodex".
   *  Visitors can switch between the two on the page; their choice is remembered. */
  readingLogStyle?: "shelf" | "rolodex";
  /** Content for the About page. Edit freely: every field is optional. */
  about?: {
    greeting: string;
    paragraphs: string[];
    currently?: { what: string; where?: string; url?: string }[];
    /** Labelled lists under the paragraphs, e.g. education or activities. */
    lists?: { label: string; items: { what: string; where?: string; url?: string }[] }[];
    /** A small "more on…" link under the lists. */
    more?: { label: string; url: string };
    rooms?: { slug: string; text: string }[];
    projects?: { year: string; title: string; text?: string; url?: string }[];
    elsewhere?: { label: string; url: string }[];
    email?: string;
    signoff?: string;
  };
  researchPapers?: ResearchPaper[];
  /** Paintings for the art wall. `file` is the image's name on Wikimedia Commons
      (or any full image URL); width/height is the painting's real size in cm. */
  /** Your own art for the art page. `image` is a path in /public (or a full URL). */
  artPieces?: { title: string; medium: string; year: string; image: string; width: number; height: number; note?: string }[];
  /** Google Doc tab the paintings-and-papers page reads when the site builds (see src/utils/paintings-papers.ts). */
  paintingsPapersDocument?: { documentId: string; tabId: string; papersTabId?: string };
  /** Shown on the paintings-and-papers page until the doc lists papers of its own. */
  /** Paper details typed by hand, keyed by title (any capitalisation). They win over
   *  any lookup, same as "Authors:/Year:/Venue:/DOI:" lines written under a paper in the doc. */
  paperDetails?: Record<string, { by?: string; year?: string; where?: string; doi?: string }>;
  /** Extra words that keep their capital letter when titles are put in sentence case. */
  keepCapitalised?: string[];
  examplePapers?: { title: string; by: string; year: string; where: string; url: string; note: string }[];
  artworks?: { title: string; artist: string; year: string; museum: string; file: string; width: number; height: number; note?: string }[];
};

export const homeObjects = [
  { slug: "contact", label: "send a note", image: "dove.webp", style: "left:18.8%;top:11.1%;width:15.9%;height:25.7%;--dur:5.2s;--delay:0.0s;" },
  { slug: "reading-log", label: "reading log", image: "miffy.webp", style: "left:46.2%;top:5.0%;width:8.6%;height:20.4%;--dur:6.1s;--delay:1.1s;" },
  { slug: "articles", label: "articles", image: "book.webp", style: "left:67.8%;top:10.6%;width:11.9%;height:15.1%;--dur:5.5s;--delay:0.8s;" },
  { slug: "about-me", label: "about me", image: "cats.webp", style: "left:26.6%;top:34.9%;width:41.0%;height:30.6%;--dur:5.0s;--delay:2.0s;" },
  { slug: "photos", label: "photos", image: "camera.webp", style: "left:79.0%;top:43.9%;width:9.8%;height:12.1%;--dur:4.2s;--delay:0.4s;" },
  { slug: "paintings-and-papers", label: "paintings & papers", image: "8ball.webp", style: "left:10.7%;top:48.4%;width:5.8%;height:9.4%;--dur:6.2s;--delay:1.5s;" },
  { slug: "writing", label: "writing", image: "typewriter.webp", style: "left:15.8%;top:74.1%;width:8.9%;height:16.1%;--dur:5.8s;--delay:0.9s;" },
  { slug: "music", label: "music", image: "headphones.webp", style: "left:46.0%;top:78.6%;width:9.2%;height:17.0%;--dur:4.9s;--delay:0.7s;" },
  { slug: "travel", label: "travel", image: "planeticket.webp", style: "left:70.4%;top:69.3%;width:17.6%;height:21.2%;--dur:5.3s;--delay:1.2s;" },
] as const;

export const worlds: World[] = [
  {
    slug: "about-me",
    title: "About me",
    objectLabel: "star",
    kicker: "Personal / About",
    heroTitle: "About Shambhavi Sinha",
    lede: "Hello! I am a designer, writer, and researcher. This is my personal site, which collects the things I keep returning to.",
    meta: [],
    introPanels: [
      { label: "This site", title: "A place for the things I keep returning to.", text: "Photographs, writing, music, books, travel notes, and the smaller curiosities that do not always fit somewhere else." },
      { label: "In progress", title: "More archive than résumé.", text: "It is allowed to shift as I do: a place for ideas in motion, small observations, and work still taking shape." },
      { label: "What I collect", items: [
        { title: "Archives", text: "Scans, collections, and source trails." },
        { title: "Odd websites", text: "Internet corners that still feel handmade." },
        { title: "Small treasures", text: "Things that influence taste even when they never become projects." }
      ] }
    ],
    sidePanels: [{ label: "A note", text: "The useful version of an about page is never quite finished." }, { label: "Why it matters", text: "A home for references, obsessions, and side quests that make the site unmistakably mine." }],
    special: "about-profile",
    about: {
      greeting: "hello! i’m shambhavi °❀.ೃ࿔*",
      paragraphs: [
        "i’m a senior at duke studying mathematics, computer science and economics. i like a lot of things, and i like writing about them sometimes! sometimes i regret them, sometimes i don’t!",
        "i’ve worked on a wide array of problems across fields, most involving a quantitative lens. i'm currently interested in problems interfacing AI innovation, alignment, and regulation; information asymmetries in emerging financial and healthcare markets.",
        "in the past, i've worked on problems involving innovation in emerging markets, sentiment and veracity identification in congressional speeches, and quantification of dark matter particles. please feel free to explore my interests across this website."
      ],
      // Past projects list, hidden for now. Uncomment to show it again under the paragraphs.
      // projects: [
      //   { year: "2026", title: "Algorithmic hiring and amicus briefs", text: "How screening technology shapes who gets hired, and whether scientific advocacy moves court cases." },
      //   { year: "2025", title: "Innovation in India", text: "Classifying 400,000 patents to trace how technology moves across patent offices, with Harvard Business School." },
      //   { year: "2025", title: "The Chronicle Opinion section", text: "Ran Duke's student opinion pages with a team of 75 writers; an ACP Pacemaker finalist." },
      //   { year: "2024", title: "The Coase Theorem in Congress", text: "Reading economic ideas in legislative text with NLP, as a Woodman Scholar." }
      // ],
      elsewhere: [
        { label: "Substack", url: "https://shambhavisinha.substack.com" },
        { label: "GitHub", url: "https://github.com/shambhavisinha" }
      ],
      email: "shambhavi.sinha@duke.edu",
      signoff: "Thanks for stopping by."
    }
  },
  {
    slug: "writing",
    title: "Writing",
    objectLabel: "typewriter",
    kicker: "Typewriter / Words",
    heroTitle: "essays (among other thoughts)",
    lede: "here are some things i've written about!",
    oneLineTitle: true,
    meta: ["fragments", "poetry", "quotes"],
    introPanels: [
      { label: "Core Idea", title: "A place for language that arrives before it fully explains itself.", text: "Keep this page lighter, smaller, and more frequent than the longform writing section." },
      { label: "Formats", items: [
        { title: "Tiny poems", text: "Short pieces that can stand alone on a line or two." },
        { title: "Word lists", text: "Collected vocabulary, phrases, and favorite pairings." },
        { title: "Favorite lines", text: "A quick way to archive language that keeps returning." }
      ] }
    ],
    sidePanels: [{ label: "How to Use It", text: "This page works best when it feels alive, not over-curated." }],
    special: "substack-feed",
    writingPieces: [
      {
        title: "I hate Duke’s sodding grass",
        byline: "Shambhavi Sinha",
        source: "The Duke Chronicle",
        url: "https://www.dukechronicle.com/article/d07a7515-6188-4fe4-9e17-25dd4cd1fc18",
        publishedAt: "2024-09-30"
      },
      {
        title: "Duke students don’t care about art",
        byline: "Shambhavi Sinha",
        source: "The Duke Chronicle",
        url: "https://www.dukechronicle.com/article/1d7f5014-6317-44b9-b780-42c7f6e9e0ff",
        publishedAt: "2024-10-30"
      },
      {
        title: "What your favorite library says about you",
        byline: "Shambhavi Sinha",
        source: "The Duke Chronicle",
        url: "https://www.dukechronicle.com/article/7dc3ea0b-56ea-4872-98db-1a2ce90e09af",
        publishedAt: "2024-11-25"
      },
      {
        title: "On becoming children (even if for a day)",
        byline: "Shambhavi Sinha",
        source: "The Duke Chronicle",
        url: "https://www.dukechronicle.com/article/60ea091c-d6dd-4d2a-946e-6ccc74e010a0",
        publishedAt: "2025-02-25"
      },
      {
        title: "Harvard and MIT are making more students tuition-free. What about Duke?",
        byline: "Shambhavi Sinha",
        source: "The Duke Chronicle",
        url: "https://www.dukechronicle.com/article/b237c7d9-0a83-4dc1-8546-010de983f1b4",
        publishedAt: "2025-03-31"
      },
      {
        title: "A house of glass",
        byline: "Shambhavi Sinha",
        source: "The Duke Chronicle",
        url: "https://www.dukechronicle.com/article/d84c3a00-3c36-4a95-a821-15d26b8698b6",
        publishedAt: "2026-04-22"
      }
    ],
    substackFeed: {
      feedUrl: import.meta.env.PUBLIC_SUBSTACK_FEED_URL || "https://shambhavisinha.substack.com/feed",
      publicationUrl: import.meta.env.PUBLIC_SUBSTACK_PUBLICATION_URL || "https://shambhavisinha.substack.com/archive",
      publicationName: import.meta.env.PUBLIC_SUBSTACK_PUBLICATION_NAME || "Shambhavi Sinha on Substack",
      intro: "Recent posts from Substack live here automatically, so this shelf can keep itself moving."
    }
  },
  {
    slug: "art",   // built, but not linked from the homepage for now
    title: "Art",
    objectLabel: "notebook",
    kicker: "Notebook / Art",
    heroTitle: "things i make by hand",
    lede: "Paintings, sketches, and collages from my notebooks.",
    meta: ["painting", "sketchbook", "collage"],
    introPanels: [],
    sidePanels: [],
    special: "art-collage",
    artPieces: [
      { title: "Self-portrait in a borrowed mirror", medium: "Gouache on paper", year: "2026", image: "/art/placeholder-1.jpg", width: 800, height: 1000, note: "The one in the middle of the lace." },
      { title: "Durham, late August", medium: "Watercolour", year: "2025", image: "/art/placeholder-2.jpg", width: 1000, height: 760 },
      { title: "Still life with cherries", medium: "Oil pastel", year: "2025", image: "/art/placeholder-3.jpg", width: 800, height: 800 },
      { title: "Blue study", medium: "Ink and wash", year: "2025", image: "/art/placeholder-4.jpg", width: 760, height: 1000 },
      { title: "Window, Delhi", medium: "Acrylic on board", year: "2024", image: "/art/placeholder-5.jpg", width: 1000, height: 700 },
      { title: "Sketchbook page no. 12", medium: "Pencil and collage", year: "2024", image: "/art/placeholder-6.jpg", width: 800, height: 1000 },
      { title: "Green hour", medium: "Gouache", year: "2024", image: "/art/placeholder-7.jpg", width: 900, height: 900 }
    ]
  },
  {
    slug: "thoughts",
    title: "Thoughts",
    objectLabel: "book",
    kicker: "Book / Thoughts",
    heroTitle: "Reading traces, marginalia, and ideas still becoming themselves.",
    lede: "This can feel like a notebook rather than a polished archive. It is useful for showing how you think, not just what you finish.",
    meta: ["notes", "reading", "questions"],
    introPanels: [
      { label: "Entries", items: [
        { title: "Reading notes", text: "What you underlined and why it mattered." },
        { title: "Questions", text: "Thoughts you are still turning over rather than conclusions." },
        { title: "Working ideas", text: "Loose theories connected to projects, classes, or life." }
      ] }
    ],
    sidePanels: [{ label: "Best Quality", text: "It can stay unfinished. That looseness is what makes the page distinct from your formal writing." }]
  },
  {
    slug: "reading-log",
    title: "Reading log",
    objectLabel: "miffy",
    kicker: "Miffy / Reading Log",
    heroTitle: "reading log",
    lede: "a selection of books i've read recently!",
    meta: ["books", "reading notes"],
    introPanels: [],
    sidePanels: [],
    special: "reading-log",
    readingLogDocument: {
      documentId: "1Cl-T-v93NF3JQHsepdGCWB3IFJELt7jOzN8uURIiSDk",
      tabId: "t.89yeh09xor44"         // books
    },
    readingLogStyle: "shelf",       // the view that opens first: "shelf" or "rolodex"
    // Used only if the Google Doc can't be reached during the build.
    readingLog: {
      books: [
        {
          title: "White Nights",
          byline: "Fyodor Dostoevsky"
        },
        {
          title: "The Metamorphosis",
          byline: "Franz Kafka"
        }
      ],
      articles: []
    }
  },
  {
    // The articles used to sit under the books on the reading log. For now they have
    // a page of their own, linked from the notebook on the homepage.
    slug: "articles",
    title: "Articles",
    objectLabel: "notebook",
    kicker: "Notebook / Articles",
    heroTitle: "articles",
    lede: "a collection of recently read articles!",
    meta: ["articles", "essays"],
    introPanels: [],
    sidePanels: [],
    special: "articles",
    readingLogDocument: {
      documentId: "1Cl-T-v93NF3JQHsepdGCWB3IFJELt7jOzN8uURIiSDk",
      articlesTabId: "t.mcb0b4kbkwrc" // articles (linked titles)
    },
    // Used only if the Google Doc can't be reached during the build.
    readingLog: {
      books: [],
      articles: [
        {
          title: "The Mission to Save Claude Monet’s Gardens at Giverny",
          byline: "Kelly Crow",
          source: "The Wall Street Journal",
          url: "https://www.wsj.com/style/design/monet-giverny-gardens-france-preservation-17dcd1a8"
        },
        {
          title: "Join the dirtyverse: Desktop was the place",
          byline: "Patrick McKemey",
          source: "Dirt",
          url: "https://dirt.fyi/article/2024/01/desktop-was-the-place"
        },
        {
          title: "The Unnerving Future of A.I.-Fueled Video Games",
          byline: "Zachary Small",
          source: "The New York Times",
          url: "https://www.nytimes.com/2025/07/28/arts/video-games-artificial-intelligence.html"
        }
      ]
    }
  },
  {
    slug: "photos",
    title: "Photos",
    objectLabel: "camera",
    kicker: "Camera / Photos",
    heroTitle: "my photos",
    lede: "here are some reels of my time at duke and beyond!",
    meta: ["gallery", "visual diary", "series"],
    introPanels: [
      { label: "Could Hold", items: [
        { title: "Contact sheets", text: "Recent images grouped by day, city, or project." },
        { title: "Mini series", text: "Small sets around color, texture, architecture, or motion." },
        { title: "Captions", text: "Brief notes that expand what the image is doing." }
      ] }
    ],
    sidePanels: [{ label: "Next Step", text: "When you have real images ready, we can turn this into a thumbnail grid with a lightbox." }],
    // the reels are the folders of photos in src/photos (see src/utils/photo-reels.ts)
    special: "photo-film"
  },
  {
    slug: "music",
    title: "Music",
    objectLabel: "headphones",
    kicker: "Headphones / Music",
    heroTitle: "music i'm listening to",
    lede: "tunes that have been on repeat lately!",
    meta: [],
    introPanels: [
      { label: "Possible Posts", items: [
        { title: "Monthly playlist", text: "A recurring mix with a short paragraph about its mood." },
        { title: "One-track obsession", text: "A note on the song you cannot stop replaying." },
        { title: "Seasonal listening", text: "Albums that define a certain stretch of time." }
      ] }
    ],
    sidePanels: [{ label: "Future Upgrade", text: "Streaming embeds can slot into this layout later without changing the page structure." }],
    special: "spotify-shelf",
    spotifyShelf: {
      items: [
        { url: "https://open.spotify.com/playlist/7HC3Cuxw5RktlZLYjDMqpS" },
        { url: "https://open.spotify.com/album/4p2TF9dDlk023Nb8S9DpUQ" },
        { url: "https://open.spotify.com/album/64AUWuw7LstVHT40CmFVg4" },
        { url: "https://open.spotify.com/album/1WoAX2N12cLcNMxU5nll8o?si=f43ff528194d43e8" },
        { url: "https://open.spotify.com/album/5tTmosmyV33wCiwniZc4Qs?si=a14944efc2804379" },
        { url: "https://open.spotify.com/playlist/4iRrFjbLhawpijAH6Surhw?si=07911d2fe745456d" },
        { url: "https://open.spotify.com/playlist/2A8QoqzhiFnkgHgiIv6g8h?si=2c4a7bb6383a439e" }
      ]
    }
  },
  {
    slug: "travel",
    title: "Travel",
    objectLabel: "plane ticket",
    kicker: "Plane Ticket / Travel",
    heroTitle: "places and notes",
    lede: "reflections from my time out, around, and about.",
    meta: ["cities", "routes", "postcards"],
    introPanels: [
      { label: "Useful Sections", items: [
        { title: "City notes", text: "Bookstores, museums, meals, and corners worth returning to." },
        { title: "Trip logs", text: "Dates, routes, and one memorable image from each stop." },
        { title: "Postcards", text: "Short dispatches that feel written in motion." }
      ] }
    ],
    sidePanels: [{ label: "Mood", text: "Less tourism guide, more memory archive with useful edges." }],
    travelNotesDocumentId: "1Cl-T-v93NF3JQHsepdGCWB3IFJELt7jOzN8uURIiSDk",
    travelNotesTabId: "t.0", // only this tab, so the reading-log tabs don't leak in
    travelNotes: [
      {
        city: "Boston",
        blurb: "Notes from Boston feel best when they hold both brick-and-river calm and the small academic corners that make the city feel quietly alive.",
        spots: ["bookstores worth ducking into", "museum afternoons", "walks along the Charles"]
      },
      {
        city: "New York",
        blurb: "Notes from New York can stay quick and observant: a train ride, a late meal, a storefront, the feeling of always arriving mid-sentence.",
        spots: ["subway overheard lines", "late-night food stops", "favorite downtown walks"]
      },
      {
        city: "Delhi",
        blurb: "Notes from Delhi can carry heat, family, motion, and memory all at once, with enough room for both everyday routines and sudden vivid details.",
        spots: ["markets and small stalls", "winter sunlight", "streets that feel familiar on sight"]
      }
    ],
    special: "travel-scrapbook"
  },
  {
    slug: "time",
    title: "Time",
    objectLabel: "clock",
    kicker: "Clock / Time",
    heroTitle: "projects i've worked on",
    lede: "This page keeps the site feeling alive. It is where visitors can quickly understand your present tense.",
    meta: ["now", "recently", "seasonal log"],
    introPanels: [
      { label: "Good Sections", items: [
        { title: "Now", text: "What you are making, reading, or paying attention to this month." },
        { title: "Next", text: "Upcoming deadlines, events, or ideas you are preparing for." },
        { title: "Recently", text: "A compact archive of what just changed or finished." }
      ] }
    ],
    sidePanels: [{ label: "Best Practice", text: "Update it regularly, even if the rest of the site changes more slowly." }]
  },
  {
    slug: "paintings-and-papers",
    title: "Paintings and papers",
    objectLabel: "8 ball",
    kicker: "8 Ball / Paintings and papers",
    heroTitle: "paintings and papers",
    lede: "here are some art and science that i've found interesting recently!",
    oneLineTitle: true,
    meta: ["paintings", "papers"],
    introPanels: [],
    sidePanels: [],
    special: "paintings-papers",
    paintingsPapersDocument: {
      documentId: "1Cl-T-v93NF3JQHsepdGCWB3IFJELt7jOzN8uURIiSDk",
      tabId: "t.pkufejh4fa6x",        // paintings
      papersTabId: "t.of5yd831971f"   // papers: a list of linked titles, each with an optional comment below
    },
    // Details typed by hand (title → details). Writing "Authors:", "Year:", "Venue:" or
    // "DOI:" lines under the paper in the doc does the same thing.
    paperDetails: {
      "bayesian persuasion": { doi: "10.1257/aer.101.6.2590", by: "Emir Kamenica & Matthew Gentzkow", year: "2011", where: "American Economic Review" }
    },
    keepCapitalised: [],
    // Placeholders: these show only if the papers tab can't be read or is empty.
    examplePapers: [
      { title: "Bayesian Persuasion", by: "Emir Kamenica & Matthew Gentzkow", year: "2011", where: "American Economic Review", url: "https://web.stanford.edu/~gentzkow/research/BayesianPersuasion.pdf", note: "How someone who controls what you get to learn can steer what you decide, even when you know exactly what they're up to." },
      { title: "Attention Is All You Need", by: "Ashish Vaswani et al.", year: "2017", where: "NeurIPS", url: "https://arxiv.org/abs/1706.03762", note: "The paper that introduced the transformer, the architecture behind today's language models." },
      { title: "The Market for “Lemons”: Quality Uncertainty and the Market Mechanism", by: "George A. Akerlof", year: "1970", where: "Quarterly Journal of Economics", url: "https://www.jstor.org/stable/1879431", note: "How hidden information about quality can unravel a whole market." },
      { title: "The Problem of Social Cost", by: "R. H. Coase", year: "1960", where: "Journal of Law and Economics", url: "https://www.jstor.org/stable/724810", note: "Harm as a two-sided problem: who should bear the cost, and why it can matter less than you'd think." }
    ],
    // Used only if the Google Doc can't be reached during the build.
    artworks: [
      { title: "Dance at Le Moulin de la Galette", artist: "Pierre-Auguste Renoir", year: "1876", museum: "Musée d'Orsay, Paris", file: "Pierre-Auguste_Renoir,_Le_Moulin_de_la_Galette.jpg", width: 175, height: 131, note: "A Sunday afternoon in Montmartre. Sunlight comes through the trees in patches, so faces and jackets keep flickering in and out of light." },
      { title: "Madame X (Madame Pierre Gautreau)", artist: "John Singer Sargent", year: "1883–84", museum: "The Metropolitan Museum of Art, New York", file: "Madame_X_(Madame_Pierre_Gautreau),_John_Singer_Sargent,_1884_(unfree_frame_crop).jpg", width: 110, height: 209, note: "Shown at the Paris Salon in 1884, where it caused a scandal. Sargent repainted the fallen strap and kept the canvas for decades before selling it to the Met." },
      { title: "Carnation, Lily, Lily, Rose", artist: "John Singer Sargent", year: "1885–86", museum: "Tate Britain, London", file: "John_Singer_Sargent_-_Carnation,_Lily,_Lily,_Rose_-_Google_Art_Project.jpg", width: 154, height: 174, note: "Two girls lighting paper lanterns at dusk. Sargent painted it outdoors for a few minutes each evening, over two summers, to catch the same light." },
      { title: "Two Sisters (On the Terrace)", artist: "Pierre-Auguste Renoir", year: "1881", museum: "Art Institute of Chicago", file: "Pierre-Auguste_Renoir_-_Two_Sisters_(On_the_Terrace)_-_Google_Art_Project.jpg", width: 81, height: 100, note: "Painted on the terrace of the Maison Fournaise, the same restaurant as the boating party. The older girl was in fact an actress, not a sister." },
      { title: "The Daughters of Edward Darley Boit", artist: "John Singer Sargent", year: "1882", museum: "Museum of Fine Arts, Boston", file: "The_Daughters_of_Edward_Darley_Boit,_John_Singer_Sargent,_1882_(unfree_frame_crop).jpg", width: 222, height: 222, note: "Four sisters spread across a dark Paris apartment, two almost lost in shadow. The tall vases in the painting now stand beside it at the MFA." },
      { title: "Luncheon of the Boating Party", artist: "Pierre-Auguste Renoir", year: "1880–81", museum: "The Phillips Collection, Washington", file: "Pierre-Auguste_Renoir_-_Luncheon_of_the_Boating_Party_-_Google_Art_Project.jpg", width: 175, height: 129 }
    ]
 , note: "Friends of Renoir's at lunch on a balcony over the Seine. Aline Charigot, who later married him, is the woman holding the little dog." },
  {
    slug: "contact",
    title: "Contact",
    objectLabel: "telephone",
    kicker: "Telephone / Contact",
    heroTitle: "Say hi & let's work together!",
    lede: "Instead of burying this in a footer, this gives contact its own room and makes the call to action feel intentional.",
    meta: ["email", "links", "availability"],
    introPanels: [
      { label: "Reach Out", items: [
        { title: "Call", text: "919xxxxxx" },
        { title: "Email", text: "shambhavi.sinha@duke.edu" },
        { title: "Visit", text: "121 whimsy dr" }
      ] }
    ],
    sidePanels: [
      { label: "Elsewhere", items: [
        { title: "Follow", text: "linkedin instagram" },
        { title: "Availability", text: "Open to thoughtful conversations, collaborations, and new projects." }
      ] }
    ]
  },
  {
    slug: "sweet-things",
    hidden: true,
    title: "Sweet Things",
    objectLabel: "cherry",
    kicker: "Cherry / Sweet Things",
    heroTitle: "Recipes, cafes, desserts, and small pleasures worth remembering.",
    lede: "A bright, affectionate page for the parts of life that do not need to justify themselves as projects.",
    meta: ["recipes", "cafes", "tiny joys"],
    introPanels: [
      { label: "Could Include", items: [
        { title: "Recipe cards", text: "Simple bakes, comfort foods, and repeat favorites." },
        { title: "Cafe notes", text: "Orders, ambiance, and places worth revisiting." },
        { title: "Small joys", text: "Tiny pleasures that deserve their own record." }
      ] }
    ],
    sidePanels: [{ label: "Why It Works", text: "It gives the site warmth and makes the ending of your site map feel human." }]
  }
];
