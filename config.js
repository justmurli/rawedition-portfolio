/* ============================================================================
   PORTFOLIO CONFIGURATION — Edit everything here in one place!
   - Update your name, bio, tools, and milestones anytime.
   - Drop compressed .mp4 files into media/clips/slot-01.mp4 ... slot-20.mp4
     and media/clips/proj-01.mp4, proj-02.mp4 to autoplay them on the 3D sphere
     and project cards.
   ============================================================================ */

export const SITE = {
  name: "Raw Edition",
  brand: "Raw Edition",
  roleShort: "Video Editor · Filmmaker · Creator",
  instagramHandle: "@rawedition.co",
  instagramUrl: "https://instagram.com/rawedition.co",
  email: "justamnute@gmail.com",
  availability:
    "Open for freelance video editing, cinematic reels, motion design, and creative collaborations.",
  footer: "Raw Edition — @rawedition.co",
};

/* ============================================================================
   VIEW 1 — 20-Slot 3D Gallery Sphere
   Slots 01–06 are pre-linked to your Google Drive folder ("Video projects").
   Slots 07–20 are ready for future clips — just drop slot-07.mp4 .. slot-20.mp4
   into media/clips/ and edit their metadata below.
   ============================================================================ */

export const GALLERY_SLOTS = [
  {
    id: "slot-01",
    src: "./media/clips/slot-01.mp4",
    thumb: "./media/thumbs/slot-01.jpg",
    driveId: "143BhJe87YloCyB7CPMd1LFjsjfb65d22",
    aspect: "9:16",
    palette: ["#2a231c", "#141110", "#4d3826"],
    title: "Apex — Final Render",
    category: "Edit",
    year: "2026",
    description: "High-impact vertical final render crafted for social pacing and retention.",
    tags: ["Vertical 9:16", "Color Grade", "Final Cut"],
  },
  {
    id: "slot-02",
    src: "./media/clips/slot-02.mp4",
    thumb: "./media/thumbs/slot-02.jpg",
    driveId: "1PQCzr2FnnvRLdRtoiFuu7V1gsDGBqJK-",
    aspect: "9:16",
    palette: ["#1b242e", "#0f1216", "#2f4354"],
    title: "Barrie Vertical Final",
    category: "Reel",
    year: "2026",
    description: "Fast-paced vertical edit shaped with clean cuts, rhythm, and modern framing.",
    tags: ["Vertical 9:16", "Short-Form", "Motion"],
  },
  {
    id: "slot-03",
    src: "./media/clips/slot-03.mp4",
    thumb: "./media/thumbs/slot-03.jpg",
    driveId: "12YUkCcSaH-UUpFfr4aGgtpRfnTEzzXR5",
    aspect: "16:9",
    palette: ["#232629", "#111214", "#464d54"],
    title: "Design Business Client",
    category: "Client Work",
    year: "2026",
    description: "Landscape client showcase cut with crisp pacing and clean visual storytelling.",
    tags: ["16:9 Widescreen", "Client Project", "Storytelling"],
  },
  {
    id: "slot-04",
    src: "./media/clips/slot-04.mp4",
    thumb: "./media/thumbs/slot-04.jpg",
    driveId: "1OtBp3Wj0_jBaiAClejmBPsYja1ynyGq8",
    aspect: "9:16",
    palette: ["#1a2826", "#0e1413", "#2b4a45"],
    title: "Teeth Regrowing — Educational",
    category: "Educational",
    year: "2026",
    description: "Concise vertical explainer edit turning science facts into engaging visual pacing.",
    tags: ["Vertical 9:16", "Explainer", "Retention Edit"],
  },
  {
    id: "slot-05",
    src: "./media/clips/slot-05.mp4",
    thumb: "./media/thumbs/slot-05.jpg",
    driveId: "1wLtj1ZM08_NTpV1FONUSIpWzta7gtGUb",
    aspect: "9:16",
    palette: ["#2a1e2e", "#120e14", "#4d3257"],
    title: "Music Video — Test Subject",
    category: "Music Video",
    year: "2026",
    description: "Mood-driven vertical music visual study syncing rhythm, motion, and atmosphere.",
    tags: ["Vertical 9:16", "Music Visual", "Experimental"],
  },
  {
    id: "slot-06",
    src: "./media/clips/slot-06.mp4",
    thumb: "./media/thumbs/slot-06.jpg",
    driveId: "15oCQPRz3YHIbW6jtBydx_wT6fMHZnFwK",
    aspect: "16:9",
    palette: ["#2b241d", "#13110f", "#574331"],
    title: "Renovation — Final",
    category: "Showcase",
    year: "2026",
    description: "Widescreen renovation transformation edit built for clean transitions and flow.",
    tags: ["16:9 Widescreen", "Transformation", "Final Render"],
  },

  // --- Placeholder Slots 07–20 (drop slot-XX.mp4 or thumbs into media/) ---
  ...Array.from({ length: 14 }, (_, idx) => {
    const num = String(idx + 7).padStart(2, "0");
    return {
      id: `slot-${num}`,
      src: `./media/clips/slot-${num}.mp4`,
      thumb: `./media/thumbs/slot-${num}.jpg`,
      driveId: null,
      aspect: idx % 3 === 1 ? "9:16" : "16:9",
      title: `Untitled Clip ${num}`,
      category: "Upcoming",
      year: "2026",
      description: `Placeholder slot ${num}. Drop media/clips/slot-${num}.mp4 (or media/thumbs/slot-${num}.jpg) and update its details inside config.js.`,
      tags: ["Slot " + num, "16:9 / 9:16", "Editable"],
    };
  }),
];

/* ============================================================================
   VIEW 2 — Featured Projects (#projects)
   - Card 01 & Card 02: Same 16:9 video preview tile format as the reference
   - Card 03: Large editorial title & contact/details tile
   ============================================================================ */

export const PROJECTS = {
  headingHtml: "A Curated Selection of <em>Edits, Motion &amp; Visual Stories</em>",
  items: [
    {
      type: "video",
      badge: "01 Client Work",
      title: "Design Business Client — Widescreen Showcase",
      fallbackTitle: "Design Business Client",
      role: "Video Editor & Storyteller",
      year: "2026",
      tools: "Premiere Pro, After Effects, Color Grading",
      description:
        "Clean landscape showcase cut for a design business client, pairing tight pacing with crisp visual presentation.",
      src: "./media/clips/proj-01.mp4",
      thumb: "./media/thumbs/proj-01.jpg",
      driveId: "12YUkCcSaH-UUpFfr4aGgtpRfnTEzzXR5",
    },
    {
      type: "video",
      badge: "02 Motion",
      title: "Renovation Final & Short-Form Edits",
      fallbackTitle: "Renovation Final",
      role: "Motion Designer & Video Editor",
      year: "2026",
      tools: "After Effects, Premiere Pro, CapCut",
      description:
        "Rhythmic transformation edits, smooth transitions, and high-retention pacing built for both widescreen and vertical formats.",
      src: "./media/clips/proj-02.mp4",
      thumb: "./media/thumbs/proj-02.jpg",
      driveId: "15oCQPRz3YHIbW6jtBydx_wT6fMHZnFwK",
    },
    {
      type: "details",
      badge: "03 Studio Details",
      status: "Available for Work",
      bigTitleHtml: "Raw Edition<br/><em>@rawedition.co</em>",
      tagline:
        "Cinematic edits, vertical reels, client showcases, and modern visual storytelling — let’s build your next project.",
      title: "Direct Contact & Collaborations",
      role: "Raw Edition · Creative Studio",
      year: "2026",
      tools: "justamnute@gmail.com · @rawedition.co",
    },
  ],
};

/* ============================================================================
   VIEW 3 — About / Studio (3D Orbit & 10 Numbered Milestones)
   Edit each milestone once your site is live!
   ============================================================================ */

export const ABOUT = {
  heroHeadlineHtml: "Dark cinematic visuals, crisp edits and modern Motion<sup>™</sup> stories.",
  heroSubtitle: `${SITE.brand} · ${SITE.instagramHandle} · ${SITE.email}`,
  milestones: [
    {
      label: "01 · Identity",
      copy: "Raw Edition — Video Editor, Visual Storyteller & Creative behind @rawedition.co.",
      italic: false,
    },
    {
      label: "02 · Approach",
      copy: "Blending dark cinematic visuals with crisp editing and high-retention pacing.",
      italic: false,
    },
    {
      label: "03 · Focus",
      copy: "Crafting client showcases, vertical reels, music visuals, and renovation edits.",
      italic: false,
    },
    {
      label: "04 · Channels",
      copy: "Sharing cuts, edits, and ongoing creative experiments under @rawedition.co.",
      italic: true,
    },
    {
      label: "05 · Post",
      copy: "Building clean narratives and smooth transitions — update your exact editing stack here.",
      italic: false,
    },
    {
      label: "06 · Visuals",
      copy: "Minimal aesthetics, intentional framing, sharp typography, and balanced color tones.",
      italic: true,
    },
    {
      label: "07 · Craft",
      copy: "Inspired by documentary pacing, rhythm-driven sound design, and crisp storytelling.",
      italic: false,
    },
    {
      label: "08 · Formats",
      copy: "Switching smoothly between 16:9 widescreen showcases and 9:16 social reels.",
      italic: false,
    },
    {
      label: "09 · Archive",
      copy: "Growing toward a full 20-clip interactive archive — new work dropped regularly.",
      italic: false,
    },
    {
      label: "10 · Contact",
      copy: "Open for freelance video editing, motion design, client reels, and collabs.",
      italic: false,
      links: [
        { label: SITE.email, href: `mailto:${SITE.email}`, external: false },
        { label: SITE.instagramHandle, href: SITE.instagramUrl, external: true },
        { label: "See featured projects", route: "projects" },
      ],
    },
  ],
};
