export type Panel = {
  label: string;
  title?: string;
  text?: string;
  items?: { title: string; text: string }[];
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
  special?: "chance-postcards";
};

export const homeObjects = [
  { slug: "writing", label: "writing", image: "dove.png", style: "left:5.5%;top:6.2857%;width:12.3571%;height:21.4857%;--dur:5.2s;--delay:0.0s;" },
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
    kicker: "Star / About",
    heroTitle: "A compact portrait of the person behind the collage.",
    lede: "This page can ground the whole website: who you are, the kind of work you care about, and the themes that connect everything else.",
    meta: ["bio", "values", "current focus"],
    introPanels: [
      { label: "Overview", title: "Introduce yourself without flattening everything into a resume.", text: "Use this space for a short first-person introduction that feels warm, specific, and alive. It can mention what you study or make, the mediums you return to, and the questions that keep pulling you forward." },
      { label: "Could Include", items: [
        { title: "Current direction", text: "A sentence about what you are building or exploring right now." },
        { title: "Past threads", text: "A few recurring interests that show continuity across projects." },
        { title: "Future hopes", text: "The kinds of opportunities, roles, or collaborations you want more of." }
      ] }
    ],
    sidePanels: [
      { label: "At a Glance", items: [
        { title: "Based in", text: "Your city, school, or current orbit." },
        { title: "Working with", text: "Writing, design, research, code, archives, or image-making." },
        { title: "Drawn to", text: "Projects with narrative, texture, and thoughtfulness." }
      ] }
    ]
  },
  {
    slug: "writing",
    title: "Writing",
    objectLabel: "dove",
    kicker: "Dove / Writing",
    heroTitle: "A room for essays, longer pieces, and considered language.",
    lede: "Use this page for finished writing: pieces that deserve a clear entry point, short summaries, and maybe links out to publications or PDFs.",
    meta: ["essays", "longform", "selected work"],
    introPanels: [
      { label: "Featured", title: "Lead with one piece that feels most like you.", text: "A featured essay section can include a title, a short pull line, and a link to read the full piece. If you publish elsewhere, this becomes the most useful bridge between the site and your wider writing life." },
      { label: "Archive Shape", items: [
        { title: "Published work", text: "Links to magazines, blogs, journals, or newsletters." },
        { title: "Personal essays", text: "Original pieces hosted directly on the site." },
        { title: "Process notes", text: "Occasional writing about how a piece came together." }
      ] }
    ],
    sidePanels: [{ label: "Suggested Tone", text: "Editorial, thoughtful, and calm. Let the writing itself do the work without crowding the page." }]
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
    sidePanels: [{ label: "How to Use It", text: "This page works best when it feels alive, not over-curated." }]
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
    kicker: "Miffy / Stories",
    heroTitle: "Narrative posts, case studies, and scenes with a point of view.",
    lede: "This page can hold personal stories and project stories together, as long as both are shaped by attention to scene and detail.",
    meta: ["narrative", "case studies", "memory"],
    introPanels: [
      { label: "Story Shapes", items: [
        { title: "Small memory", text: "A single moment, object, or conversation." },
        { title: "Project story", text: "How something came together, with texture instead of a dry timeline." },
        { title: "Travel scene", text: "A place rendered through a short narrative lens." }
      ] }
    ],
    sidePanels: [{ label: "Why This Page Exists", text: "It makes space for voice. Not everything has to read like a portfolio entry or a publication clip." }]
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
    sidePanels: [{ label: "Next Step", text: "When you have real images ready, we can turn this into a thumbnail grid with a lightbox." }]
  },
  {
    slug: "music",
    title: "Music",
    objectLabel: "headphones",
    kicker: "Headphones / Music",
    heroTitle: "Playlists, albums on repeat, and songs attached to memory.",
    lede: "This room can stay small and personal. It does not need to be a formal reviews page to feel worth visiting.",
    meta: ["playlists", "listening notes", "soundtrack"],
    introPanels: [
      { label: "Possible Posts", items: [
        { title: "Monthly playlist", text: "A recurring mix with a short paragraph about its mood." },
        { title: "One-track obsession", text: "A note on the song you cannot stop replaying." },
        { title: "Seasonal listening", text: "Albums that define a certain stretch of time." }
      ] }
    ],
    sidePanels: [{ label: "Future Upgrade", text: "Streaming embeds can slot into this layout later without changing the page structure." }]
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
    sidePanels: [{ label: "Mood", text: "Less tourism guide, more memory archive with useful edges." }]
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
    lede: "A proper place for the work that starts with a rule, a draw, a dare, or an accident instead of a detailed plan. The postcard feature from the other site lives here now as a playful way to let visitors talk back.",
    meta: ["prompts", "randomness", "experiments", "postcards"],
    introPanels: [
      { label: "Postcard Prompt", title: "Leave a note that feels like it traveled here.", text: "This website is mostly me talking. This postcard gives you a chance to talk back, even just for a line. Tell me what you are thinking, where you are visiting from, or what small thing followed you here today." },
      { label: "Could Also Become", items: [
        { title: "Prompt archive", text: "Challenges or exercises you return to repeatedly." },
        { title: "Constraint projects", text: "Things made with intentional rules or limitations." },
        { title: "Games of chance", text: "Interactive ideas based on shuffle, draw, or spin mechanics." }
      ] }
    ],
    sidePanels: [
      { label: "How This Version Works", text: "Postcards you add here are saved in your browser on this device, so the page stays fully static and GitHub Pages-friendly while still feeling interactive." },
      { label: "Good Next Step", text: "If you want later, I can turn this into a real guestbook with shared submissions, moderation, and a persistent backend." }
    ],
    special: "chance-postcards"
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
    heroTitle: "A clear invitation to collaborate, commission, or just say hello.",
    lede: "Instead of burying this in a footer, this gives contact its own room and makes the call to action feel intentional.",
    meta: ["email", "links", "availability"],
    introPanels: [
      { label: "What to Place Here", items: [
        { title: "Email", text: "Your main address for professional and personal outreach." },
        { title: "Elsewhere", text: "Links to social, GitHub, LinkedIn, or portfolio platforms." },
        { title: "Availability", text: "A sentence about what kinds of work or conversations you are open to." }
      ] }
    ],
    sidePanels: [{ label: "Good Closing Line", text: "Something warm and direct, so reaching out feels easy rather than formal." }]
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
