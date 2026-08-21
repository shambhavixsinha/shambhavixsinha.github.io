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

export type SpotifyShelfItem = {
  url: string;
  note?: string;
};

export type SpotifyShelfConfig = {
  items: SpotifyShelfItem[];
};

export type PhotoAlbum = {
  title: string;
  note: string;
  year?: string;
  images: string[];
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

export type World = {
  slug: string;
  title: string;
  objectLabel: string;
  kicker: string;
  heroTitle: string;
  lede: string;
  meta: string[];
  introPanels: Panel[];
  sidePanels: Panel[];
  special?: "about-profile" | "chance-postcards" | "substack-feed" | "spotify-shelf" | "travel-scrapbook" | "photo-film" | "reading-log";
  substackFeed?: SubstackFeedConfig;
  spotifyShelf?: SpotifyShelfConfig;
  photoAlbums?: PhotoAlbum[];
  travelNotes?: TravelCityNote[];
  travelNotesDocumentId?: string;
  readingLog?: ReadingLog;
};

export const homeObjects = [
  { slug: "writing", label: "postcards", image: "dove.png", style: "left:5.5%;top:6.2857%;width:12.3571%;height:21.4857%;--dur:5.2s;--delay:0.0s;" },
  { slug: "chance", label: "chance", image: "playcard.png", style: "left:23.2143%;top:10.0571%;width:18.3571%;height:33.7143%;--dur:4.8s;--delay:0.5s;" },
  { slug: "stories", label: "stories", image: "miffy.png", style: "left:46.4286%;top:15.4286%;width:9.5714%;height:22.8571%;--dur:6.1s;--delay:1.1s;" },
  { slug: "contact", label: "contact", image: "telephone.png", style: "left:66%;top:13.4857%;width:9.9286%;height:12%;--dur:4.5s;--delay:0.3s;" },
  { slug: "thoughts", label: "thoughts", image: "book.png", style: "left:82.0714%;top:13.4857%;width:13.5%;height:17.3714%;--dur:5.5s;--delay:0.8s;" },
  { slug: "about", label: "about", image: "star.png", style: "left:7.5714%;top:35.8857%;width:7.5714%;height:20.3429%;--dur:7.0s;--delay:1.4s;" },
  { slug: "curiosities", label: "curiosities", image: "cats.png", style: "left:26.4286%;top:34.5143%;width:40.3571%;height:30.4%;--dur:5.0s;--delay:2.0s;" },
  { slug: "photos", label: "photos", image: "camera.png", style: "left:83.2143%;top:37.7143%;width:11.1429%;height:13.9429%;--dur:4.2s;--delay:0.4s;" },
  { slug: "travel", label: "travel", image: "planeticket.png", style: "left:63.8571%;top:50.2857%;width:19.2857%;height:23.2%;--dur:5.3s;--delay:1.2s;" },
  { slug: "words", label: "words", image: "typewriter.png", style: "left:9.5714%;top:63.3143%;width:9.7857%;height:18.2857%;--dur:5.8s;--delay:0.9s;" },
  { slug: "time", label: "time", image: "clock.png", style: "left:40.1429%;top:60.8%;width:18.9286%;height:26.7429%;--dur:4.7s;--delay:0.2s;" },
  { slug: "music", label: "music", image: "headphones.png", style: "left:82.7857%;top:66.5143%;width:10.2857%;height:19.6571%;--dur:4.9s;--delay:0.7s;" },
  { slug: "mystery", label: "mystery", image: "8ball.png", style: "left:20.5714%;top:82.5143%;width:6.5%;height:10.7429%;--dur:6.2s;--delay:1.5s;" },
  { slug: "sweet-things", label: "sweet things", image: "cherry.png", style: "left:67.7143%;top:78.5143%;width:7.8571%;height:14.2857%;--dur:5.6s;--delay:0.5s;" }
] as const;

export const worlds: World[] = [
  {
    slug: "about",
    title: "About",
    objectLabel: "star",
    kicker: "Personal / About",
    heroTitle: "About Shambhavi Sinha",
    lede: "A small, changing index of what I notice, make, and want to keep close.",
    meta: [],
    introPanels: [
      { label: "This site", title: "A place for the things I keep returning to.", text: "Photographs, writing, music, books, travel notes, and the smaller curiosities that do not always fit somewhere else." },
      { label: "In progress", title: "More archive than résumé.", text: "It is allowed to shift as I do: a place for ideas in motion, small observations, and work still taking shape." }
    ],
    sidePanels: [{ label: "A note", text: "The useful version of an about page is never quite finished." }],
    special: "about-profile"
  },
  {
    slug: "writing",
    title: "Postcards",
    objectLabel: "dove",
    kicker: "Dove / Postcards",
    heroTitle: "Leave a note that feels like it traveled here.",
    lede: "A small guestbook for passing thoughts, small sightings, and notes from wherever you are.",
    meta: ["guestbook", "notes", "small observations"],
    introPanels: [
      { label: "A note", title: "A few words are enough.", text: "Tell me what you are thinking, where you are visiting from, or what small thing followed you here today." }
    ],
    sidePanels: [{ label: "How it works", text: "Postcards are saved in this browser, so the stack stays with you on this device." }],
    special: "chance-postcards"
  },
  {
    slug: "words",
    title: "Words",
    objectLabel: "typewriter",
    kicker: "Typewriter / Words",
    heroTitle: "Fragments, poems, glossaries, and sentences worth keeping.",
    lede: "This page is lighter than the writing page. Think of it as a shelf for small pieces of language that land quickly and stay with people.",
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
    substackFeed: {
      feedUrl: import.meta.env.PUBLIC_SUBSTACK_FEED_URL || "https://shambhavisinha.substack.com/feed",
      publicationUrl: import.meta.env.PUBLIC_SUBSTACK_PUBLICATION_URL || "https://shambhavisinha.substack.com/archive",
      publicationName: import.meta.env.PUBLIC_SUBSTACK_PUBLICATION_NAME || "Shambhavi Sinha on Substack",
      intro: "Recent posts from Substack live here automatically, so this shelf can keep itself moving."
    }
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
    slug: "stories",
    title: "Stories",
    objectLabel: "miffy",
    kicker: "Miffy / Reading Log",
    heroTitle: "Books, articles, and notes worth keeping.",
    lede: "A personal index of things I have read, want to return to, or am still carrying around.",
    meta: ["books", "articles", "reading notes"],
    introPanels: [],
    sidePanels: [],
    special: "reading-log",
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
    heroTitle: "A contact sheet for visual memory, texture, and place.",
    lede: "Build this into a gallery, a photo diary, or a series-based archive. It works best when it feels edited, not overloaded.",
    meta: ["gallery", "visual diary", "series"],
    introPanels: [
      { label: "Could Hold", items: [
        { title: "Contact sheets", text: "Recent images grouped by day, city, or project." },
        { title: "Mini series", text: "Small sets around color, texture, architecture, or motion." },
        { title: "Captions", text: "Brief notes that expand what the image is doing." }
      ] }
    ],
    sidePanels: [{ label: "Next Step", text: "When you have real images ready, we can turn this into a thumbnail grid with a lightbox." }],
    special: "photo-film",
    photoAlbums: [
      {
        title: "Blue Hour",
        note: "soft light, city edges, and the in-between",
        year: "2026",
        images: [
          "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        title: "Weekend Roll",
        note: "small errands, glances, and accidental symmetry",
        year: "2026",
        images: [
          "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        title: "After Rain",
        note: "pavement reflections and washed-out color",
        year: "2025",
        images: [
          "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1519904981063-b0cf448d479e?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        title: "Rooms I Remember",
        note: "quiet interiors and things left on tables",
        year: "2025",
        images: [
          "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=80"
        ]
      },
      {
        title: "Passing Windows",
        note: "trains, storefronts, and brief frames",
        year: "2024",
        images: [
          "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1482192596544-9eb780fc7f66?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=900&q=80",
          "https://images.unsplash.com/photo-1502082553048-f009c37129b9?auto=format&fit=crop&w=900&q=80"
        ]
      }
    ]
  },
  {
    slug: "music",
    title: "Music",
    objectLabel: "headphones",
    kicker: "Headphones / Music",
    heroTitle: "Playlists, albums on repeat, and songs attached to memory.",
    lede: "This room can stay small and personal. It does not need to be a formal reviews page to feel worth visiting.",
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
    heroTitle: "City notes, itineraries, walks, and postcard-sized observations.",
    lede: "This page can hold both practical and atmospheric travel content, which keeps it more personal than a standard recommendations list.",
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
    slug: "curiosities",
    title: "Curiosities",
    objectLabel: "cats",
    kicker: "Cats / Curiosities",
    heroTitle: "A cabinet for references, obsessions, and side quests.",
    lede: "This page gives the site personality. It can collect archives, websites, screenshots, patterns, and links that feed your taste or research.",
    meta: ["references", "internet finds", "research trails"],
    introPanels: [
      { label: "What Belongs Here", items: [
        { title: "Archives", text: "Scans, collections, and source trails." },
        { title: "Odd websites", text: "Internet corners that still feel handmade." },
        { title: "Small treasures", text: "Things that influence taste even when they never become projects." }
      ] },
      { label: "Format Idea", text: "A monthly roundup works well here: a few links, a few images, and a sentence on why each one stayed with you." }
    ],
    sidePanels: [{ label: "Why It Matters", text: "This is the page that makes the site feel unmistakably yours rather than purely professional." }]
  },
  {
    slug: "chance",
    title: "Chance",
    objectLabel: "playcard",
    kicker: "Playcard / Chance",
    heroTitle: "Prompt-led work, games, and experiments shaped by luck.",
    lede: "A proper place for the work that starts with a rule, a draw, a dare, or an accident instead of a detailed plan.",
    meta: ["prompts", "randomness", "experiments"],
    introPanels: [
      { label: "Could Become", items: [
        { title: "Prompt archive", text: "Challenges or exercises you return to repeatedly." },
        { title: "Constraint projects", text: "Things made with intentional rules or limitations." },
        { title: "Games of chance", text: "Interactive ideas based on shuffle, draw, or spin mechanics." }
      ] }
    ],
    sidePanels: [
      { label: "Starting Point", text: "Start with a rule, a draw, or an accident and see what happens next." }
    ]
  },
  {
    slug: "time",
    title: "Time",
    objectLabel: "clock",
    kicker: "Clock / Time",
    heroTitle: "A now page, timeline, and record of what currently matters.",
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
    slug: "mystery",
    title: "Mystery",
    objectLabel: "8 ball",
    kicker: "8 Ball / Mystery",
    heroTitle: "The room for hidden links, secrets, and stranger ideas.",
    lede: "Let one page stay a little weird. It can hold anonymous notes, fortune text, hidden navigation, or playful interactions that are meant to be discovered.",
    meta: ["secrets", "oracle", "play"],
    introPanels: [
      { label: "Possible Features", items: [
        { title: "Fortune text", text: "Tiny random responses or symbols." },
        { title: "Question box", text: "Anonymous prompts or collected uncertainties." },
        { title: "Hidden page", text: "A discovery reward that changes occasionally." }
      ] }
    ],
    sidePanels: [{ label: "Why Keep It", text: "A website gets more memorable when not every page behaves the same way." }]
  },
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
        { title: "Email", text: "shambhavisinha@sh.com" },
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
