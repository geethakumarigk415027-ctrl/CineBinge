/* ==========================================================================
   CineBinge — Dark Liquid Anime & Movie Tracker Application Logic
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEY = "cinebinge_tracker_v1";
  const LEGACY_STORAGE_KEY = "lumina_liquid_tracker_v1";
  const STATUS_LABELS = {
    watching: "Watching",
    plan: "Plan to Watch",
    watched: "Watched",
  };

  /**
   * Generates a crisp, zero-dependency SVG cover poster data URI so cards
   * always display rich artwork even offline or before a custom URL is added.
   */
  function createLiquidPoster(title, type, paletteIndex = 0) {
    const animePalettes = [
      ["#0ea5e9", "#6366f1", "#ec4899"],
      ["#06b6d4", "#8b5cf6", "#38bdf8"],
      ["#14b8a6", "#3b82f6", "#a855f7"],
      ["#f43f5e", "#8b5cf6", "#22d3ee"],
    ];
    const moviePalettes = [
      ["#0e7490", "#5b21b6", "#9d174d"],
      ["#155e75", "#4c1d95", "#831843"],
      ["#0f766e", "#3730a3", "#7e22ce"],
      ["#164e63", "#581c87", "#be185d"],
    ];
    const bank = type === "movie" ? moviePalettes : animePalettes;
    const [c1, c2, c3] = bank[Math.abs(paletteIndex) % bank.length];
    const safeTitle = String(title || "Untitled").slice(0, 34);
    const badge = type === "movie" ? "CINEMA" : "ANIME";
    const initial = safeTitle.trim().charAt(0).toUpperCase() || "✦";

    const esc = (s) =>
      s
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    // Split long title cleanly into max 2 lines inside the SVG
    const words = safeTitle.split(/\s+/);
    let line1 = "";
    let line2 = "";
    for (const w of words) {
      if ((line1 + " " + w).trim().length <= 15) {
        line1 = (line1 + " " + w).trim();
      } else {
        line2 = (line2 + " " + w).trim();
      }
    }
    if (line2.length > 16) line2 = line2.slice(0, 15) + "…";

    const svg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#03040a"/>
      <stop offset="55%" stop-color="#080c1c"/>
      <stop offset="100%" stop-color="#020308"/>
    </linearGradient>
    <radialGradient id="g1" cx="25%" cy="22%" r="60%">
      <stop offset="0%" stop-color="${c1}" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="${c1}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g2" cx="82%" cy="68%" r="58%">
      <stop offset="0%" stop-color="${c2}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="g3" cx="45%" cy="92%" r="50%">
      <stop offset="0%" stop-color="${c3}" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="${c3}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="360" height="480" fill="url(#bg)"/>
  <rect width="360" height="480" fill="url(#g1)"/>
  <rect width="360" height="480" fill="url(#g2)"/>
  <rect width="360" height="480" fill="url(#g3)"/>
  <path d="M-20 310 Q 95 250 190 305 T 390 275 L 390 490 L -20 490 Z" fill="rgba(255,255,255,0.06)"/>
  <circle cx="180" cy="182" r="76" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.28)" stroke-width="1.5"/>
  <text x="180" y="206" text-anchor="middle" font-family="Outfit, Segoe UI, sans-serif" font-size="68" font-weight="800" fill="rgba(255,255,255,0.92)">${esc(initial)}</text>
  <rect x="26" y="26" width="84" height="26" rx="13" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.3)"/>
  <text x="68" y="43" text-anchor="middle" font-family="Outfit, Segoe UI, sans-serif" font-size="11" font-weight="700" letter-spacing="1.6" fill="#ffffff">${badge}</text>
  <text x="28" y="392" font-family="Outfit, Segoe UI, sans-serif" font-size="25" font-weight="800" fill="#ffffff">${esc(line1)}</text>
  ${line2 ? `<text x="28" y="424" font-family="Outfit, Segoe UI, sans-serif" font-size="23" font-weight="700" fill="rgba(255,255,255,0.84)">${esc(line2)}</text>` : ""}
</svg>`.trim();

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  const SEED_ITEMS = [
    {
      id: "seed-anime-1",
      type: "anime",
      title: "Frieren: Beyond Journey's End",
      status: "watching",
      summary:
        "After a ten-year quest to defeat the Demon King concludes, an elven mage outlives her human companions and sets off on a quiet new journey to understand fleeting human lives.",
      poster: createLiquidPoster("Frieren: Beyond Journey's End", "anime", 0),
      watchUrl: "",
      createdAt: 1730000001000,
    },
    {
      id: "seed-anime-2",
      type: "anime",
      title: "Suzume",
      status: "watched",
      summary:
        "A seventeen-year-old girl living in a quiet Kyushu town meets a young traveler searching for mysterious doors, sparking a race across Japan to seal portals before disasters spill through.",
      poster: createLiquidPoster("Suzume", "anime", 1),
      watchUrl: "",
      createdAt: 1730000002000,
    },
    {
      id: "seed-anime-3",
      type: "anime",
      title: "Solo Leveling",
      status: "plan",
      summary:
        "In a world where hunters battle monsters inside dimensional gates, the weakest E-rank hunter awakens a rare system that lets him level up with no apparent limit.",
      poster: createLiquidPoster("Solo Leveling", "anime", 2),
      watchUrl: "",
      createdAt: 1730000003000,
    },
    {
      id: "seed-anime-4",
      type: "anime",
      title: "Spirited Away",
      status: "watched",
      summary:
        "While moving to a new neighborhood, ten-year-old Chihiro wanders into a hidden realm of spirits and must find work in an enchanted bathhouse to free herself and her parents.",
      poster: createLiquidPoster("Spirited Away", "anime", 3),
      watchUrl: "",
      createdAt: 1730000004000,
    },
    {
      id: "seed-movie-1",
      type: "movie",
      title: "Interstellar",
      status: "watched",
      summary:
        "As Earth's crops fail in a dusty near future, a former pilot joins a small crew venturing through a newly discovered wormhole to survey distant planets for humanity's next home.",
      poster: createLiquidPoster("Interstellar", "movie", 0),
      watchUrl: "",
      createdAt: 1730000005000,
    },
    {
      id: "seed-movie-2",
      type: "movie",
      title: "Dune: Part Two",
      status: "watching",
      summary:
        "Exiled in the deep desert of Arrakis, Paul Atreides learns the ways of the Fremen people while weighing a dangerous path between vengeance and a looming galactic war.",
      poster: createLiquidPoster("Dune: Part Two", "movie", 1),
      watchUrl: "",
      createdAt: 1730000006000,
    },
    {
      id: "seed-movie-3",
      type: "movie",
      title: "Spider-Man: Across the Spider-Verse",
      status: "plan",
      summary:
        "Miles Morales is catapulted across the multiverse and encounters an elite society of Spider-People tasked with protecting reality—only to clash over how to handle a new threat.",
      poster: createLiquidPoster("Across the Spider-Verse", "movie", 2),
      watchUrl: "",
      createdAt: 1730000007000,
    },
    {
      id: "seed-movie-4",
      type: "movie",
      title: "Inception",
      status: "watched",
      summary:
        "A skilled extractor who steals secrets from within the subconscious during sleep is offered a clean slate if he can pull off the reverse: planting an idea inside a target's mind.",
      poster: createLiquidPoster("Inception", "movie", 3),
      watchUrl: "",
      createdAt: 1730000008000,
    },
  ];

  // ==================== STATE ====================
  const state = {
    mode: "anime", // 'anime' | 'movie'
    page: "home", // 'home' | 'lists'
    statusFilter: "all", // 'all' | 'watching' | 'plan' | 'watched'
    showAllTypesInLists: false,
    searchQuery: "",
    activeModalId: null,
    items: [],
    livePreview: {
      query: "",
      type: "anime",
      matches: [],
      index: 0,
      loading: false,
    },
  };

  // ==================== DOM REFERENCES ====================
  const htmlEl = document.documentElement;
  const modeSwitchBtn = document.getElementById("modeSwitchBtn");
  const navPills = document.querySelectorAll("[data-nav]");
  const pageHome = document.getElementById("page-home");
  const pageLists = document.getElementById("page-lists");

  const heroModeLabel = document.getElementById("heroModeLabel");
  const heroAccentWord = document.getElementById("heroAccentWord");
  const statTotalMode = document.getElementById("statTotalMode");
  const statTotalLabel = document.getElementById("statTotalLabel");
  const statWatchingMode = document.getElementById("statWatchingMode");
  const statWatchedMode = document.getElementById("statWatchedMode");

  const addMediaForm = document.getElementById("addMediaForm");
  const formTargetType = document.getElementById("formTargetType");
  const formTypeChip = document.getElementById("formTypeChip");
  const mediaTitleInput = document.getElementById("mediaTitleInput");
  const mediaStatusInput = document.getElementById("mediaStatusInput");
  const mediaWatchUrlInput = document.getElementById("mediaWatchUrlInput");
  const addSubmitBtn = document.getElementById("addSubmitBtn");
  const lookupStatusText = document.getElementById("lookupStatusText");

  const autoPreviewBox = document.getElementById("autoPreviewBox");
  const autoPreviewImg = document.getElementById("autoPreviewImg");
  const autoPreviewSource = document.getElementById("autoPreviewSource");
  const matchPager = document.getElementById("matchPager");
  const prevMatchBtn = document.getElementById("prevMatchBtn");
  const nextMatchBtn = document.getElementById("nextMatchBtn");
  const matchCounter = document.getElementById("matchCounter");
  const autoPreviewTitle = document.getElementById("autoPreviewTitle");
  const autoPreviewSummary = document.getElementById("autoPreviewSummary");

  const shelfModeTitle = document.getElementById("shelfModeTitle");
  const homeSearchInput = document.getElementById("homeSearchInput");
  const homeMediaGrid = document.getElementById("homeMediaGrid");

  const navTotalCount = document.getElementById("navTotalCount");
  const listsModeBadge = document.getElementById("listsModeBadge");
  const listsAccentWord = document.getElementById("listsAccentWord");
  const showAllTypesToggle = document.getElementById("showAllTypesToggle");
  const statusTabs = document.querySelectorAll("[data-status-filter]");
  const countAll = document.getElementById("countAll");
  const countWatching = document.getElementById("countWatching");
  const countPlan = document.getElementById("countPlan");
  const countWatched = document.getElementById("countWatched");
  const listsContainer = document.getElementById("listsContainer");

  // Modal Elements
  const detailModal = document.getElementById("detailModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalPosterImg = document.getElementById("modalPosterImg");
  const modalTypeChip = document.getElementById("modalTypeChip");
  const modalStatusPill = document.getElementById("modalStatusPill");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummaryText = document.getElementById("modalSummaryText");
  const toggleEditSummaryBtn = document.getElementById("toggleEditSummaryBtn");
  const summaryEditWrap = document.getElementById("summaryEditWrap");
  const modalSummaryInput = document.getElementById("modalSummaryInput");
  const saveSummaryBtn = document.getElementById("saveSummaryBtn");
  const modalStatusBtns = document.querySelectorAll("[data-set-status]");

  const modalWatchUrlInput = document.getElementById("modalWatchUrlInput");
  const saveWatchUrlBtn = document.getElementById("saveWatchUrlBtn");
  const watchProviderBadge = document.getElementById("watchProviderBadge");
  const savedUrlPreview = document.getElementById("savedUrlPreview");
  const redirectWatchBtn = document.getElementById("redirectWatchBtn");
  const newTabWatchLink = document.getElementById("newTabWatchLink");
  const hostChips = document.querySelectorAll("[data-host-prefix]");
  const deleteMediaBtn = document.getElementById("deleteMediaBtn");
  const toastEl = document.getElementById("toast");

  // ==================== STORAGE & HELPERS ====================
  function loadItems() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ITEMS));
        return [...SEED_ITEMS];
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        if (!localStorage.getItem(STORAGE_KEY)) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
        return parsed;
      }
      return [...SEED_ITEMS];
    } catch {
      return [...SEED_ITEMS];
    }
  }

  function saveItems() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  /**
   * Validates and normalizes user-entered URLs strictly to http(s)://
   * so dangerous schemes like javascript: are never executed.
   */
  function normalizeHttpUrl(raw) {
    const trimmed = String(raw || "").trim();
    if (!trimmed) return "";
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const url = new URL(withScheme);
      if (url.protocol === "http:" || url.protocol === "https:") {
        return url.href;
      }
      return "";
    } catch {
      return "";
    }
  }

  function detectProviderName(url) {
    if (!url) return "Netmirror / Vidbox Ready";
    try {
      const host = new URL(url).hostname.replace(/^www\./i, "").toLowerCase();
      if (host.includes("netmirror")) return "Netmirror";
      if (host.includes("vidbox")) return "Vidbox";
      if (host.includes("crunchyroll")) return "Crunchyroll";
      if (host.includes("netflix")) return "Netflix";
      return host;
    } catch {
      return "Custom Stream";
    }
  }

  /**
   * Keeps auto-fetched summaries concise and spoiler-free: cleans markup/credits
   * and keeps up to 3 introductory sentences (~310 chars) summing up the premise.
   */
  function makeSpoilerFreePremise(text, title, type) {
    const cleaned = String(text || "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\[Written by.*?\]/gi, "")
      .replace(/\(Source:.*?\)/gi, "")
      .replace(/\s+/g, " ")
      .trim();

    if (!cleaned) {
      return type === "movie"
        ? `A saved movie titled "${title}". Couldn't reach online databases right now — you can edit this summary anytime.`
        : `A saved anime titled "${title}". Couldn't reach online databases right now — you can edit this summary anytime.`;
    }

    const sentences = cleaned.match(/[^.!?]+[.!?]+/g) || [cleaned];
    let premise = "";
    for (const s of sentences.slice(0, 3)) {
      const candidate = (premise + " " + s.trim()).trim();
      if (candidate.length <= 320 || !premise) {
        premise = candidate;
      } else {
        break;
      }
    }
    if (premise.length > 330) {
      premise = premise.slice(0, 327).replace(/\s+\S*$/, "") + "…";
    }
    return premise;
  }

  async function fetchJikanAnime(query, signal) {
    const url = `https://api.jikan.moe/v4/anime?q=${encodeURIComponent(query)}&limit=5&sfw=true`;
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.data || []).map((hit) => ({
      title: hit.title_english || hit.title || query,
      year: hit.year || hit.aired?.prop?.from?.year || "",
      poster: hit.images?.jpg?.large_image_url || hit.images?.jpg?.image_url || "",
      summary: makeSpoilerFreePremise(hit.synopsis, hit.title_english || hit.title || query, "anime"),
      source: "Jikan / MAL",
    }));
  }

  async function fetchAniListAnime(query, signal) {
    const gql = `
      query ($search: String) {
        Page(perPage: 5) {
          media(search: $search, type: ANIME, isAdult: false) {
            title { english romaji }
            seasonYear
            coverImage { extraLarge large }
            description(asHtml: false)
          }
        }
      }
    `;
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query: gql, variables: { search: query } }),
      signal,
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.data?.Page?.media || []).map((hit) => {
      const matchedTitle = hit.title?.english || hit.title?.romaji || query;
      return {
        title: matchedTitle,
        year: hit.seasonYear || "",
        poster: hit.coverImage?.extraLarge || hit.coverImage?.large || "",
        summary: makeSpoilerFreePremise(hit.description, matchedTitle, "anime"),
        source: "AniList",
      };
    });
  }

  function fetchItunesJsonp(query, signal) {
    return new Promise((resolve) => {
      if (signal?.aborted) {
        resolve(null);
        return;
      }
      const cbName = `__cbItunes_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const script = document.createElement("script");
      let settled = false;

      const cleanup = () => {
        if (script.parentNode) script.parentNode.removeChild(script);
        try {
          delete window[cbName];
        } catch {
          window[cbName] = undefined;
        }
      };

      const finish = (val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve(val);
      };

      const timer = setTimeout(() => finish(null), 3500);
      if (signal) {
        signal.addEventListener("abort", () => finish(null), { once: true });
      }

      window[cbName] = (data) => finish(data);
      script.onerror = () => finish(null);
      script.src = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=movie&limit=5&callback=${cbName}`;
      document.head.appendChild(script);
    });
  }

  async function fetchItunesMovies(query, signal) {
    let data = null;
    try {
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=movie&limit=5`;
      const res = await fetch(url, { signal });
      if (res.ok) data = await res.json();
    } catch {
      data = null;
    }

    if (!data) {
      data = await fetchItunesJsonp(query, signal);
    }

    return (data?.results || []).map((hit) => {
      const matchedTitle = hit.trackName || query;
      const hiResArt = (hit.artworkUrl100 || "").replace("100x100bb", "600x600bb");
      const rawDesc = hit.longDescription || hit.shortDescription || "";
      return {
        title: matchedTitle,
        year: hit.releaseDate ? String(hit.releaseDate).slice(0, 4) : "",
        poster: hiResArt,
        summary: rawDesc ? makeSpoilerFreePremise(rawDesc, matchedTitle, "movie") : "",
        source: "iTunes",
      };
    });
  }

  async function fetchWikipediaMovies(query, signal) {
    const runWiki = async (searchTerm) => {
      const url =
        `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
        `&gsrsearch=${encodeURIComponent(searchTerm)}&gsrlimit=4` +
        `&prop=pageimages|extracts&exintro=1&explaintext=1&exsentences=3` +
        `&piprop=thumbnail&pithumbsize=600&pilicense=any&format=json&origin=*`;
      const res = await fetch(url, { signal });
      if (!res.ok) return [];
      const data = await res.json();
      const pages = Object.values(data?.query?.pages || {}).sort(
        (a, b) => (a.index ?? 99) - (b.index ?? 99)
      );
      return pages
        .filter((p) => p.extract && !/may refer to:/i.test(p.extract))
        .map((p) => {
          const cleanTitle = String(p.title || query).replace(/\s*\([^)]*film[^)]*\)\s*$/i, "").trim();
          return {
            title: cleanTitle || query,
            year: "",
            poster: p.thumbnail?.source || "",
            summary: makeSpoilerFreePremise(p.extract, cleanTitle || query, "movie"),
            source: "Wikipedia",
          };
        });
    };

    const filmHits = await runWiki(`${query} film`);
    return filmHits.length ? filmHits : await runWiki(query);
  }

  const OFFLINE_CATALOG = [
    {
      type: "anime",
      title: "Attack on Titan",
      year: "2013",
      summary:
        "Centuries after humanity retreated behind towering concentric walls to survive giant man-eating Titans, a catastrophic breach forces young Eren Yeager to join the Scout Regiment and uncover the truth beyond the walls.",
    },
    {
      type: "anime",
      title: "Demon Slayer: Kimetsu no Yaiba",
      year: "2019",
      summary:
        "After returning home to find his family slaughtered and his sister Nezuko transformed into a demon, kind-hearted charcoal seller Tanjiro Kamado trains as a Demon Slayer to seek a cure.",
    },
    {
      type: "anime",
      title: "Jujutsu Kaisen",
      year: "2020",
      summary:
        "High schooler Yuji Itadori swallows a cursed talisman to save his friends and becomes the host of a powerful curse, enrolling in Tokyo Jujutsu High to master cursed energy alongside fellow sorcerers.",
    },
    {
      type: "anime",
      title: "Death Note",
      year: "2006",
      summary:
        "Brilliant yet disillusioned student Light Yagami discovers a supernatural notebook that kills anyone whose name is written inside, sparking a high-stakes cat-and-mouse duel with an enigmatic detective known only as L.",
    },
    {
      type: "anime",
      title: "Fullmetal Alchemist: Brotherhood",
      year: "2009",
      summary:
        "After a forbidden alchemy ritual goes terribly wrong, brothers Edward and Alphonse Elric travel across a war-scarred nation searching for the legendary Philosopher's Stone to restore their bodies.",
    },
    {
      type: "anime",
      title: "Your Name",
      year: "2016",
      summary:
        "A high school boy in Tokyo and a girl in rural Japan mysteriously begin swapping bodies in their dreams, forging an unlikely bond across distance as they try to piece together why it is happening.",
    },
    {
      type: "anime",
      title: "One Piece",
      year: "1999",
      summary:
        "Guided by an unbreakable dream and a rubber body granted by a Devil Fruit, cheerful pirate Monkey D. Luffy gathers an eclectic crew to sail the treacherous Grand Line in pursuit of the legendary One Piece.",
    },
    {
      type: "anime",
      title: "Chainsaw Man",
      year: "2022",
      summary:
        "Buried in debt, teenager Denji scrapes by hunting devils alongside his dog-like devil Pochita until a brutal betrayal merges them into Chainsaw Man, drawing him into Tokyo's Public Safety Devil Hunters.",
    },
    {
      type: "movie",
      title: "The Dark Knight",
      year: "2008",
      summary:
        "As Batman, Lieutenant Jim Gordon, and District Attorney Harvey Dent tighten the net around Gotham's organized crime, a chaotic mastermind calling himself the Joker forces the city to confront its moral limits.",
    },
    {
      type: "movie",
      title: "Parasite",
      year: "2019",
      summary:
        "Struggling in a cramped basement apartment, the resourceful Kim family gradually infiltrates the household of the wealthy Park family by posing as unrelated, highly qualified professionals.",
    },
    {
      type: "movie",
      title: "Oppenheimer",
      year: "2023",
      summary:
        "Tracking physicist J. Robert Oppenheimer from his academic rise to leading the top-secret Manhattan Project, this drama explores the scientific race and moral fallout of creating the atomic bomb.",
    },
    {
      type: "movie",
      title: "Everything Everywhere All at Once",
      year: "2022",
      summary:
        "While dealing with a stressful tax audit and strained family ties, laundromat owner Evelyn Wang discovers she must channel skills from parallel-universe versions of herself to stop a multiversal threat.",
    },
    {
      type: "movie",
      title: "The Matrix",
      year: "1999",
      summary:
        "A disillusioned computer hacker named Neo is contacted by underground rebels who reveal that everyday reality is a simulated construct—and offer him a perilous glimpse of the real world.",
    },
    {
      type: "movie",
      title: "Spirited Away",
      year: "2001",
      summary:
        "While moving to a new town, ten-year-old Chihiro stumbles into an enchanted realm of spirits and must find courage working inside a mysterious bathhouse to rescue her transformed parents.",
    },
  ];

  function searchOfflineCatalog(query, type) {
    const q = query.toLowerCase();
    return OFFLINE_CATALOG.filter(
      (entry) => entry.type === type && entry.title.toLowerCase().includes(q)
    ).map((entry) => ({
      ...entry,
      poster: createLiquidPoster(entry.title, type, entry.title.length),
      source: "Offline Catalog",
    }));
  }

  /**
   * Multi-source auto-lookup returning normalized matches with poster & spoiler-free summary.
   */
  async function searchMediaMatches(query, type, externalSignal) {
    const cleanQuery = String(query || "").trim();
    if (cleanQuery.length < 2) return [];

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    if (externalSignal) {
      if (externalSignal.aborted) controller.abort();
      else externalSignal.addEventListener("abort", () => controller.abort(), { once: true });
    }

    try {
      if (type === "anime") {
        const [jikanRes, anilistRes] = await Promise.allSettled([
          fetchJikanAnime(cleanQuery, controller.signal),
          fetchAniListAnime(cleanQuery, controller.signal),
        ]);
        const jikanHits = jikanRes.status === "fulfilled" ? jikanRes.value : [];
        const anilistHits = anilistRes.status === "fulfilled" ? anilistRes.value : [];

        const merged = [...jikanHits];
        for (const a of anilistHits) {
          if (!merged.some((m) => m.title.toLowerCase() === a.title.toLowerCase())) {
            merged.push(a);
          }
        }
        return merged.length ? merged.slice(0, 6) : searchOfflineCatalog(cleanQuery, "anime");
      }

      const [itunesRes, wikiRes] = await Promise.allSettled([
        fetchItunesMovies(cleanQuery, controller.signal),
        fetchWikipediaMovies(cleanQuery, controller.signal),
      ]);
      const itunesHits = itunesRes.status === "fulfilled" ? itunesRes.value : [];
      const wikiHits = wikiRes.status === "fulfilled" ? wikiRes.value : [];

      // Cross-enrich iTunes & Wikipedia hits so both poster and summary are populated
      const enrichedItunes = itunesHits.map((hit, idx) => {
        const wikiMatch =
          wikiHits.find((w) => w.title.toLowerCase() === hit.title.toLowerCase()) || wikiHits[idx];
        return {
          ...hit,
          poster: hit.poster || wikiMatch?.poster || "",
          summary:
            hit.summary ||
            wikiMatch?.summary ||
            makeSpoilerFreePremise("", hit.title, "movie"),
        };
      });

      const merged = [...enrichedItunes];
      for (const w of wikiHits) {
        if (!merged.some((m) => m.title.toLowerCase() === w.title.toLowerCase())) {
          const itunesArt = itunesHits.find(
            (i) => i.title.toLowerCase().includes(w.title.toLowerCase()) && i.poster
          )?.poster;
          merged.push({ ...w, poster: w.poster || itunesArt || "" });
        }
      }
      return merged.length ? merged.slice(0, 6) : searchOfflineCatalog(cleanQuery, "movie");
    } catch {
      return searchOfflineCatalog(cleanQuery, type);
    } finally {
      clearTimeout(timer);
    }
  }

  function renderLivePreview() {
    const lp = state.livePreview;
    if (!lp.query || lp.query.trim().length < 2) {
      autoPreviewBox.hidden = true;
      autoPreviewBox.classList.remove("is-loading");
      return;
    }

    autoPreviewBox.hidden = false;
    if (lp.loading) {
      autoPreviewBox.classList.add("is-loading");
      autoPreviewSource.textContent = "Fetching…";
      autoPreviewTitle.textContent = lp.query;
      autoPreviewSummary.textContent = `Looking up cover artwork and a short summary for "${lp.query}"…`;
      autoPreviewImg.src = createLiquidPoster(lp.query, lp.type, lp.query.length);
      matchPager.hidden = true;
      return;
    }

    autoPreviewBox.classList.remove("is-loading");
    const matches = lp.matches || [];
    const active = matches[lp.index];

    if (!active) {
      autoPreviewSource.textContent = "Liquid Fallback";
      autoPreviewTitle.textContent = lp.query;
      autoPreviewSummary.textContent =
        "No live online match found — a custom liquid cover will be saved automatically.";
      autoPreviewImg.src = createLiquidPoster(lp.query, lp.type, lp.query.length);
      matchPager.hidden = true;
      return;
    }

    autoPreviewSource.textContent = active.year ? `${active.source} • ${active.year}` : active.source;
    autoPreviewTitle.textContent = active.title;
    autoPreviewSummary.textContent = active.summary;
    autoPreviewImg.src = active.poster || createLiquidPoster(active.title, lp.type, active.title.length);
    autoPreviewImg.onerror = () => {
      autoPreviewImg.src = createLiquidPoster(active.title, lp.type, active.title.length);
    };

    if (matches.length > 1) {
      matchPager.hidden = false;
      matchCounter.textContent = `${lp.index + 1} / ${matches.length}`;
    } else {
      matchPager.hidden = true;
    }
  }

  let liveLookupTimer = null;
  let liveLookupController = null;

  function scheduleLiveLookup(rawQuery) {
    const query = String(rawQuery || "").trim();
    clearTimeout(liveLookupTimer);
    if (liveLookupController) {
      liveLookupController.abort();
      liveLookupController = null;
    }

    state.livePreview = {
      query,
      type: state.mode,
      matches: [],
      index: 0,
      loading: query.length >= 2,
    };
    renderLivePreview();

    if (query.length < 2) {
      lookupStatusText.textContent = "Type a name — cover & summary auto-load";
      return;
    }

    lookupStatusText.textContent = "Searching cover & spoiler-free summary…";
    const targetMode = state.mode;

    liveLookupTimer = setTimeout(async () => {
      liveLookupController = new AbortController();
      const matches = await searchMediaMatches(query, targetMode, liveLookupController.signal);
      if (
        state.livePreview.query !== query ||
        state.mode !== targetMode
      ) {
        return;
      }
      state.livePreview = {
        query,
        type: targetMode,
        matches,
        index: 0,
        loading: false,
      };
      renderLivePreview();
      lookupStatusText.textContent = matches.length
        ? `Ready — auto-fetched from ${matches[0].source}`
        : "No exact online hit — will use generated liquid cover";
    }, 380);
  }

  // ==================== RENDERING ====================
  function updateModeUI() {
    const isMovie = state.mode === "movie";
    htmlEl.setAttribute("data-mode", state.mode);
    modeSwitchBtn.setAttribute("aria-pressed", String(isMovie));

    const optAnime = modeSwitchBtn.querySelector(".opt-anime");
    const optMovie = modeSwitchBtn.querySelector(".opt-movie");
    optAnime.classList.toggle("active", !isMovie);
    optMovie.classList.toggle("active", isMovie);

    const label = isMovie ? "Movies" : "Anime";
    const singular = isMovie ? "Movie" : "Anime";

    heroModeLabel.textContent = isMovie ? "Cinema Lounge" : "Anime Sanctuary";
    heroAccentWord.textContent = label;
    statTotalLabel.textContent = `Saved ${label}`;
    formTargetType.textContent = label;
    formTypeChip.textContent = singular.toUpperCase();
    formTypeChip.classList.toggle("is-movie", isMovie);
    formTypeChip.classList.toggle("is-anime", !isMovie);
    mediaTitleInput.placeholder = isMovie
      ? "e.g. Everything Everywhere All at Once"
      : "e.g. Frieren: Beyond Journey's End";
    shelfModeTitle.textContent = label;

    listsModeBadge.textContent = state.showAllTypesInLists
      ? "Anime & Movies Watchlist"
      : `${singular} Watchlist`;
    listsAccentWord.textContent = state.showAllTypesInLists ? "Anime & Movie" : label;

    renderHomeStats();
    renderHomeGrid();
    renderListsPage();
  }

  function renderHomeStats() {
    const modeItems = state.items.filter((i) => i.type === state.mode);
    statTotalMode.textContent = String(modeItems.length);
    statWatchingMode.textContent = String(modeItems.filter((i) => i.status === "watching").length);
    statWatchedMode.textContent = String(modeItems.filter((i) => i.status === "watched").length);
    navTotalCount.textContent = String(state.items.length);
  }

  function attachPosterFallback(imgEl, item) {
    imgEl.addEventListener("error", () => {
      if (!imgEl.dataset.fallbackApplied) {
        imgEl.dataset.fallbackApplied = "1";
        imgEl.src = createLiquidPoster(item.title, item.type, item.title.length);
      }
    });
  }

  function renderHomeGrid() {
    const q = state.searchQuery.trim().toLowerCase();
    const filtered = state.items
      .filter((item) => item.type === state.mode)
      .filter((item) => !q || item.title.toLowerCase().includes(q))
      .sort((a, b) => b.createdAt - a.createdAt);

    homeMediaGrid.innerHTML = "";

    if (filtered.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state glass-panel";
      empty.style.gridColumn = "1 / -1";

      const heading = document.createElement("h3");
      const desc = document.createElement("p");

      if (q) {
        heading.textContent = `No saved ${state.mode === "movie" ? "movies" : "anime"} matched "${state.searchQuery.trim()}"`;
        desc.textContent = "Fetch its cover image and spoiler-free summary automatically right now:";
        const quickBtn = document.createElement("button");
        quickBtn.type = "button";
        quickBtn.className = "btn-liquid-primary btn-sm";
        quickBtn.style.marginTop = "14px";
        quickBtn.textContent = `+ Auto-Fetch & Save "${state.searchQuery.trim()}"`;
        quickBtn.addEventListener("click", async () => {
          quickBtn.disabled = true;
          quickBtn.textContent = "Fetching cover & summary…";
          const rawTitle = state.searchQuery.trim();
          const type = state.mode;
          const matches = await searchMediaMatches(rawTitle, type);
          const hit = matches[0] || null;
          const finalTitle = hit?.title || rawTitle;
          state.items.unshift({
            id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            type,
            title: finalTitle,
            status: "plan",
            summary: hit?.summary || makeSpoilerFreePremise("", finalTitle, type),
            poster: hit?.poster || createLiquidPoster(finalTitle, type, state.items.length),
            watchUrl: "",
            createdAt: Date.now(),
          });
          saveItems();
          state.searchQuery = "";
          homeSearchInput.value = "";
          renderHomeStats();
          renderHomeGrid();
          renderListsPage();
          showToast(`Saved "${finalTitle}" with auto-fetched cover`);
        });
        empty.append(heading, desc, quickBtn);
      } else {
        heading.textContent = `No ${state.mode === "movie" ? "movies" : "anime"} saved here yet`;
        desc.textContent = "Add a title above to save it straight to your home shelf.";
        empty.append(heading, desc);
      }

      homeMediaGrid.appendChild(empty);
      return;
    }

    for (const item of filtered) {
      const card = document.createElement("article");
      card.className = "media-card glass-panel";

      const posterBtn = document.createElement("button");
      posterBtn.type = "button";
      posterBtn.className = "poster-btn";
      posterBtn.setAttribute("aria-label", `Open ${item.title} spoiler-free summary and watch link`);
      posterBtn.addEventListener("click", () => openModal(item.id));

      const img = document.createElement("img");
      img.src = item.poster || createLiquidPoster(item.title, item.type, item.title.length);
      img.alt = `${item.title} poster`;
      img.loading = "lazy";
      attachPosterFallback(img, item);

      const overlay = document.createElement("div");
      overlay.className = "poster-overlay";
      const hint = document.createElement("span");
      hint.className = "poster-hint";
      hint.textContent = "Click for Summary & Watch";
      overlay.appendChild(hint);

      posterBtn.append(img, overlay);

      const info = document.createElement("div");
      info.className = "card-info";

      const titleRow = document.createElement("div");
      titleRow.className = "card-title-row";
      const h3 = document.createElement("h3");
      h3.className = "card-title";
      h3.textContent = item.title;
      titleRow.appendChild(h3);

      const badges = document.createElement("div");
      badges.className = "card-badges";

      const statusPill = document.createElement("span");
      statusPill.className = "status-pill";
      statusPill.dataset.status = item.status;
      statusPill.textContent = STATUS_LABELS[item.status] || "Plan to Watch";
      badges.appendChild(statusPill);

      if (item.watchUrl) {
        const linkFlag = document.createElement("span");
        linkFlag.className = "watch-mini-badge";
        linkFlag.textContent = `▶ ${detectProviderName(item.watchUrl)}`;
        badges.appendChild(linkFlag);
      }

      info.append(titleRow, badges);
      card.append(posterBtn, info);
      homeMediaGrid.appendChild(card);
    }
  }

  function renderListsPage() {
    const scoped = state.showAllTypesInLists
      ? state.items
      : state.items.filter((i) => i.type === state.mode);

    countAll.textContent = String(scoped.length);
    countWatching.textContent = String(scoped.filter((i) => i.status === "watching").length);
    countPlan.textContent = String(scoped.filter((i) => i.status === "plan").length);
    countWatched.textContent = String(scoped.filter((i) => i.status === "watched").length);

    const visible = scoped
      .filter((i) => state.statusFilter === "all" || i.status === state.statusFilter)
      .sort((a, b) => b.createdAt - a.createdAt);

    listsContainer.innerHTML = "";

    if (visible.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-state glass-panel";
      empty.innerHTML = `
        <h3>Nothing in this list yet</h3>
        <p>Add titles on the Home page or switch status filters to see more.</p>
      `;
      listsContainer.appendChild(empty);
      return;
    }

    for (const item of visible) {
      const row = document.createElement("article");
      row.className = "list-row-card glass-panel";

      const thumbBtn = document.createElement("button");
      thumbBtn.type = "button";
      thumbBtn.className = "list-thumb-btn";
      thumbBtn.setAttribute("aria-label", `Inspect ${item.title}`);
      thumbBtn.addEventListener("click", () => openModal(item.id));

      const img = document.createElement("img");
      img.src = item.poster || createLiquidPoster(item.title, item.type, item.title.length);
      img.alt = `${item.title} thumbnail`;
      img.loading = "lazy";
      attachPosterFallback(img, item);
      thumbBtn.appendChild(img);

      const main = document.createElement("div");
      main.className = "list-row-main";

      const top = document.createElement("div");
      top.className = "list-row-top";

      const h3 = document.createElement("h3");
      h3.textContent = item.title;
      const chip = document.createElement("span");
      chip.className = `type-chip ${item.type === "movie" ? "is-movie" : "is-anime"}`;
      chip.textContent = item.type === "movie" ? "MOVIE" : "ANIME";
      top.append(h3, chip);

      const summary = document.createElement("p");
      summary.className = "list-row-summary";
      summary.textContent = item.summary;

      main.append(top, summary);

      const actions = document.createElement("div");
      actions.className = "list-row-actions";

      const statusGroup = document.createElement("div");
      statusGroup.className = "status-pill-group";
      statusGroup.setAttribute("role", "group");
      statusGroup.setAttribute("aria-label", `Status for ${item.title}`);

      for (const [val, label] of [
        ["watching", "Watching"],
        ["plan", "Plan to Watch"],
        ["watched", "Watched"],
      ]) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `status-choice ${item.status === val ? "active" : ""}`;
        btn.dataset.statusVal = val;
        btn.textContent = label;
        btn.addEventListener("click", () => updateItemStatus(item.id, val));
        statusGroup.appendChild(btn);
      }

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn-glass-ghost btn-xs";
      openBtn.textContent = item.watchUrl
        ? `▶ Watch (${detectProviderName(item.watchUrl)})`
        : "Summary & Watch Link";
      openBtn.addEventListener("click", () => openModal(item.id));

      actions.append(statusGroup, openBtn);
      row.append(thumbBtn, main, actions);
      listsContainer.appendChild(row);
    }
  }

  // ==================== MODAL & ACTIONS ====================
  function openModal(id) {
    const item = state.items.find((i) => i.id === id);
    if (!item) return;

    state.activeModalId = id;
    summaryEditWrap.hidden = true;
    toggleEditSummaryBtn.textContent = "Edit";

    modalPosterImg.dataset.fallbackApplied = "";
    modalPosterImg.src = item.poster || createLiquidPoster(item.title, item.type, item.title.length);
    modalPosterImg.alt = `${item.title} poster`;
    modalPosterImg.onerror = () => {
      if (!modalPosterImg.dataset.fallbackApplied) {
        modalPosterImg.dataset.fallbackApplied = "1";
        modalPosterImg.src = createLiquidPoster(item.title, item.type, item.title.length);
      }
    };

    modalTitle.textContent = item.title;
    modalTypeChip.textContent = item.type === "movie" ? "MOVIE" : "ANIME";
    modalTypeChip.className = `type-chip ${item.type === "movie" ? "is-movie" : "is-anime"}`;

    syncModalStatus(item.status);

    modalSummaryText.textContent = item.summary;
    modalSummaryInput.value = item.summary;

    syncModalWatchBox(item.watchUrl);

    detailModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    detailModal.hidden = true;
    state.activeModalId = null;
    document.body.style.overflow = "";
  }

  function syncModalStatus(status) {
    modalStatusPill.dataset.status = status;
    modalStatusPill.textContent = STATUS_LABELS[status] || "Plan to Watch";
    modalStatusBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.setStatus === status);
    });
  }

  function syncModalWatchBox(watchUrl) {
    const safeUrl = normalizeHttpUrl(watchUrl);
    modalWatchUrlInput.value = safeUrl;
    watchProviderBadge.textContent = detectProviderName(safeUrl);

    if (safeUrl) {
      savedUrlPreview.textContent = safeUrl;
      redirectWatchBtn.disabled = false;
      newTabWatchLink.href = safeUrl;
      newTabWatchLink.classList.remove("disabled-link");
    } else {
      savedUrlPreview.textContent = "No watch link saved yet — paste one above to enable direct redirect.";
      redirectWatchBtn.disabled = true;
      newTabWatchLink.href = "#";
      newTabWatchLink.classList.add("disabled-link");
    }
  }

  function updateItemStatus(id, newStatus) {
    const item = state.items.find((i) => i.id === id);
    if (!item || !STATUS_LABELS[newStatus]) return;
    item.status = newStatus;
    saveItems();
    renderHomeStats();
    renderHomeGrid();
    renderListsPage();
    if (state.activeModalId === id) {
      syncModalStatus(newStatus);
    }
    showToast(`Marked "${item.title}" as ${STATUS_LABELS[newStatus]}`);
  }

  // ==================== NAVIGATION (HOME <-> LISTS) ====================
  function navigateTo(pageName) {
    state.page = pageName === "lists" ? "lists" : "home";
    pageHome.classList.toggle("active", state.page === "home");
    pageLists.classList.toggle("active", state.page === "lists");

    navPills.forEach((el) => {
      if (el.classList.contains("nav-pill")) {
        el.classList.toggle("active", el.dataset.nav === state.page);
      }
    });

    if (window.location.hash !== `#${state.page}`) {
      history.replaceState(null, "", `#${state.page}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ==================== EVENT LISTENERS ====================
  modeSwitchBtn.addEventListener("click", () => {
    state.mode = state.mode === "anime" ? "movie" : "anime";
    updateModeUI();
    if (mediaTitleInput.value.trim().length >= 2) {
      scheduleLiveLookup(mediaTitleInput.value);
    }
  });

  mediaTitleInput.addEventListener("input", (e) => {
    scheduleLiveLookup(e.target.value);
  });

  prevMatchBtn.addEventListener("click", () => {
    const len = state.livePreview.matches.length;
    if (len < 2) return;
    state.livePreview.index = (state.livePreview.index - 1 + len) % len;
    renderLivePreview();
  });

  nextMatchBtn.addEventListener("click", () => {
    const len = state.livePreview.matches.length;
    if (len < 2) return;
    state.livePreview.index = (state.livePreview.index + 1) % len;
    renderLivePreview();
  });

  navPills.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      navigateTo(link.dataset.nav);
    });
  });

  window.addEventListener("hashchange", () => {
    const target = window.location.hash.replace("#", "");
    if (target === "lists" || target === "home") {
      navigateTo(target);
    }
  });

  homeSearchInput.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderHomeGrid();
  });

  showAllTypesToggle.addEventListener("change", (e) => {
    state.showAllTypesInLists = e.target.checked;
    updateModeUI();
  });

  statusTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.statusFilter = tab.dataset.statusFilter;
      statusTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", String(active));
      });
      renderListsPage();
    });
  });

  addMediaForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rawTitle = mediaTitleInput.value.trim();
    if (!rawTitle) return;

    const type = state.mode;
    const status = mediaStatusInput.value;
    const customWatchUrl = normalizeHttpUrl(mediaWatchUrlInput.value);

    if (mediaWatchUrlInput.value.trim() && !customWatchUrl) {
      showToast("Please enter a valid http(s) watch link.");
      return;
    }

    addSubmitBtn.disabled = true;

    let selectedMatch = null;
    const lp = state.livePreview;
    if (
      lp.query === rawTitle &&
      lp.type === type &&
      !lp.loading &&
      lp.matches.length > 0
    ) {
      selectedMatch = lp.matches[lp.index] || lp.matches[0];
    } else {
      lookupStatusText.textContent = "Fetching cover & spoiler-free summary…";
      const matches = await searchMediaMatches(rawTitle, type);
      selectedMatch = matches[0] || null;
    }

    const finalTitle = selectedMatch?.title || rawTitle;
    const finalPoster =
      selectedMatch?.poster || createLiquidPoster(finalTitle, type, state.items.length);
    const finalSummary =
      selectedMatch?.summary || makeSpoilerFreePremise("", finalTitle, type);

    const newItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      type,
      title: finalTitle,
      status,
      summary: finalSummary,
      poster: finalPoster,
      watchUrl: customWatchUrl,
      createdAt: Date.now(),
    };

    state.items.unshift(newItem);
    saveItems();

    addMediaForm.reset();
    clearTimeout(liveLookupTimer);
    if (liveLookupController) {
      liveLookupController.abort();
      liveLookupController = null;
    }
    state.livePreview = { query: "", type: state.mode, matches: [], index: 0, loading: false };
    renderLivePreview();

    addSubmitBtn.disabled = false;
    lookupStatusText.textContent = "Type a name — cover & summary auto-load";

    renderHomeStats();
    renderHomeGrid();
    renderListsPage();
    showToast(`Saved "${finalTitle}" to your ${type === "movie" ? "Movies" : "Anime"} home shelf`);
  });

  // Modal Interactions
  modalCloseBtn.addEventListener("click", closeModal);
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !detailModal.hidden) closeModal();
  });

  modalStatusBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.activeModalId) {
        updateItemStatus(state.activeModalId, btn.dataset.setStatus);
      }
    });
  });

  toggleEditSummaryBtn.addEventListener("click", () => {
    const isHidden = summaryEditWrap.hidden;
    summaryEditWrap.hidden = !isHidden;
    toggleEditSummaryBtn.textContent = isHidden ? "Cancel" : "Edit";
  });

  saveSummaryBtn.addEventListener("click", () => {
    const item = state.items.find((i) => i.id === state.activeModalId);
    if (!item) return;
    const next = modalSummaryInput.value.trim();
    if (!next) {
      showToast("Summary cannot be empty.");
      return;
    }
    item.summary = next;
    saveItems();
    modalSummaryText.textContent = next;
    summaryEditWrap.hidden = true;
    toggleEditSummaryBtn.textContent = "Edit";
    renderListsPage();
    showToast("Spoiler-free summary updated");
  });

  hostChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const prefix = chip.dataset.hostPrefix;
      modalWatchUrlInput.value = prefix;
      modalWatchUrlInput.focus();
    });
  });

  saveWatchUrlBtn.addEventListener("click", () => {
    const item = state.items.find((i) => i.id === state.activeModalId);
    if (!item) return;
    const raw = modalWatchUrlInput.value.trim();
    if (!raw) {
      item.watchUrl = "";
      saveItems();
      syncModalWatchBox("");
      renderHomeGrid();
      renderListsPage();
      showToast("Watch link cleared");
      return;
    }

    const safeUrl = normalizeHttpUrl(raw);
    if (!safeUrl) {
      showToast("Enter a valid http:// or https:// stream URL");
      return;
    }

    item.watchUrl = safeUrl;
    saveItems();
    syncModalWatchBox(safeUrl);
    renderHomeGrid();
    renderListsPage();
    showToast(`Saved watch link (${detectProviderName(safeUrl)})`);
  });

  redirectWatchBtn.addEventListener("click", () => {
    const item = state.items.find((i) => i.id === state.activeModalId);
    const safeUrl = normalizeHttpUrl(item?.watchUrl || modalWatchUrlInput.value);
    if (!safeUrl) {
      showToast("Paste and save a valid watch link first.");
      return;
    }
    window.location.assign(safeUrl);
  });

  deleteMediaBtn.addEventListener("click", () => {
    const item = state.items.find((i) => i.id === state.activeModalId);
    if (!item) return;
    state.items = state.items.filter((i) => i.id !== item.id);
    saveItems();
    closeModal();
    renderHomeStats();
    renderHomeGrid();
    renderListsPage();
    showToast(`Removed "${item.title}"`);
  });

  async function hydrateSeedCovers() {
    const candidates = state.items.filter(
      (i) => i.id.startsWith("seed-") && String(i.poster || "").startsWith("data:image/svg+xml")
    );
    for (const item of candidates) {
      const matches = await searchMediaMatches(item.title, item.type);
      const best = matches.find((m) => m.poster && !m.poster.startsWith("data:image/svg+xml"));
      if (best?.poster) {
        item.poster = best.poster;
        saveItems();
        renderHomeGrid();
        renderListsPage();
      }
      await new Promise((r) => setTimeout(r, 300));
    }
  }

  // ==================== INITIALIZE ====================
  state.items = loadItems();
  const initialHash = window.location.hash.replace("#", "");
  if (initialHash === "lists") {
    navigateTo("lists");
  }
  updateModeUI();
  hydrateSeedCovers();
})();
