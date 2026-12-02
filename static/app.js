/* NewsLens 2 — immigration education and policy tracker.
   Plain JavaScript, no libraries. Personal data (bookmarks, highlights,
   progress, settings) is stored only in this browser with localStorage. */
(() => {
  "use strict";

  // =====================================================================
  // Saved state (this browser only)
  // =====================================================================
  const STORE_KEY = "newslens.v2";
  let storageOk = true;
  function readStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {}; }
    catch { storageOk = false; return {}; }
  }
  const DEFAULTS = () => ({
    lang: "en", level: "simple", theme: "system", fontScale: 1,
    bookmarks: [], highlights: [], progress: {}, history: [],
    journeys: [], lastVisit: null,
  });
  // Private mode: nothing is written to this browser's storage while it is on.
  // The on/off switch itself lives only in this tab (sessionStorage) and ends when the tab closes.
  let privateMode = false;
  try { privateMode = sessionStorage.getItem("newslens.private") === "1"; } catch { /* storage blocked */ }
  const state = Object.assign(DEFAULTS(), privateMode ? {} : readStore());
  if (!["en", "zh", "hi", "es", "ar", "fr", "bn", "pt", "id", "ur", "ru", "de"].includes(state.lang)) state.lang = "en";
  if (!["simple", "standard", "detailed"].includes(state.level)) state.level = "simple";
  if (!Array.isArray(state.journeys)) state.journeys = [];
  function save() {
    if (privateMode) return;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); storageOk = true; }
    catch { storageOk = false; }
  }
  function clearMyData() {
    try { localStorage.removeItem(STORE_KEY); sessionStorage.removeItem("newslens.private"); } catch { /* nothing stored */ }
    // Language and appearance stay on screen for now, but nothing is written back to storage.
    const keep = { lang: state.lang, theme: state.theme };
    for (const k of Object.keys(state)) delete state[k];
    Object.assign(state, DEFAULTS(), keep);
    privateMode = false;
  }

  // =====================================================================
  // Interface text (12 languages)
  // =====================================================================
  // Interface text lives in static/i18n/<language>.json (one file per language).
  // English is always loaded as the fallback; other languages load when chosen.
  const T = {};
  const TMETA = {};
  const LANGS = [
    { code: "en", name: "English", en: "English", locale: "en-US", dir: "ltr" },
    { code: "zh", name: "简体中文", en: "Chinese", locale: "zh-CN", dir: "ltr", html: "zh-Hans" },
    { code: "hi", name: "हिन्दी", en: "Hindi", locale: "hi-IN", dir: "ltr" },
    { code: "es", name: "Español", en: "Spanish", locale: "es-US", dir: "ltr" },
    { code: "ar", name: "العربية", en: "Arabic", locale: "ar", dir: "rtl" },
    { code: "fr", name: "Français", en: "French", locale: "fr-FR", dir: "ltr" },
    { code: "bn", name: "বাংলা", en: "Bengali", locale: "bn-BD", dir: "ltr" },
    { code: "pt", name: "Português", en: "Portuguese", locale: "pt-BR", dir: "ltr" },
    { code: "id", name: "Bahasa Indonesia", en: "Indonesian", locale: "id-ID", dir: "ltr" },
    { code: "ur", name: "اردو", en: "Urdu", locale: "ur-PK", dir: "rtl" },
    { code: "ru", name: "Русский", en: "Russian", locale: "ru-RU", dir: "ltr" },
    { code: "de", name: "Deutsch", en: "German", locale: "de-DE", dir: "ltr" },
  ];
  const langInfo = (code = state.lang) => LANGS.find((l) => l.code === code) || LANGS[0];
  async function loadLang(code) {
    if (T[code]) return true;
    try {
      const res = await fetch(`static/i18n/${code}.json`, { cache: "no-cache" });
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      T[code] = json.strings || {};
      TMETA[code] = json._meta || {};
      return true;
    } catch { return false; }
  }
  // Official agency names, with a Spanish explanation (the official English name stays visible).
  const AGENCY_ES = {
    "U.S. Citizenship and Immigration Services": "Servicio de Ciudadanía e Inmigración (USCIS)",
    "U.S. Citizenship and Immigration Services (USCIS)": "Servicio de Ciudadanía e Inmigración (USCIS)",
    "Executive Office for Immigration Review": "Oficina Ejecutiva de Revisión de Casos de Inmigración (EOIR)",
    "U.S. Immigration and Customs Enforcement": "Servicio de Inmigración y Control de Aduanas (ICE)",
    "U.S. Customs and Border Protection": "Oficina de Aduanas y Protección Fronteriza (CBP)",
    "Executive Office of the President": "Oficina Ejecutiva del Presidente",
    "Homeland Security Department": "Departamento de Seguridad Nacional (DHS)",
    "Justice Department": "Departamento de Justicia (DOJ)",
  };
  const agencyName = (name) => (state.lang === "es" && AGENCY_ES[name]) ? AGENCY_ES[name] : name;
  const agencyList = (list) => (list || []).map(agencyName).join(", ");
  const docTypeLabel = (type) => (T.en[`doctype.${type}`] ? t(`doctype.${type}`) : type);
  function t(key, vars) {
    let s = (T[state.lang] && T[state.lang][key]) ?? T.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  }
  const L = (obj) => (obj && typeof obj === "object") ? (obj[state.lang] ?? obj.en ?? "") : (obj ?? "");

  // =====================================================================
  // Icons (simple line icons)
  // =====================================================================
  const P = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
    book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 21.5A2.5 2.5 0 0 1 6.5 19H20v3H6.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    capitol: '<path d="M12 2v3"/><path d="M7 11a5 5 0 0 1 10 0"/><path d="M4 11h16"/><path d="M6 11v8M10 11v8M14 11v8M18 11v8"/><path d="M3 21h18"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    bookmarkFill: '<path d="M6 3h12v18l-6-4-6 4z" fill="currentColor"/>',
    settings: '<path d="M4 18 9 6l5 12"/><path d="M5.8 14h6.4"/><path d="M15 18l2.5-6 2.5 6"/><path d="M15.8 16.2h3.4"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 8 7.5 9 4.3-1 7.5-4.4 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
    graduation: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 9v6"/>',
    passport: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><circle cx="12" cy="10" r="3.5"/><path d="M9 17h6"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5.5 16c.6-1.4 1.5-2 2.5-2s1.9.6 2.5 2"/><path d="M14 10h4M14 13.5h4"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/>',
    door: '<path d="M14 3H6v18h8"/><path d="M10 12h11"/><path d="m18 9 3 3-3 3"/>',
    gavel: '<path d="m12.5 4.5 7 7-2 2-7-7z"/><path d="M11 10 3 18l2 2 8-8"/><path d="M13 21h8"/>',
    scale: '<path d="M12 3v18"/><path d="M7 21h10"/><path d="M5 7h14"/><path d="m5 7-3 7a3 3 0 0 0 6 0z"/><path d="m19 7-3 7a3 3 0 0 0 6 0z"/>',
    arrowLeft: '<path d="M19 12H5"/><path d="m11 6-6 6 6 6"/>',
    arrowRight: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M18 14v6H4V6h6"/>',
    check: '<path d="m5 12 5 5 9-10"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    highlighter: '<path d="m9 15 6.5-6.5 3 3L12 18H9z"/><path d="m15.5 8.5 2-2 3 3-2 2"/><path d="M4 21h8"/>',
    trash: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 14h10l1-14"/><path d="M9 7V4h6v3"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4"/><path d="M12 17.5v.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.5v.01"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    doc: '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4"/><path d="M9 11h6M9 14.5h6M9 18h4"/>',
    seal: '<circle cx="12" cy="10" r="6.5"/><path d="m9.3 10 1.8 1.8 3.6-3.6"/><path d="m8.5 15.5-1.5 6 5-2.5 5 2.5-1.5-6"/>',
    draft: '<path d="M6 2.5h8l4 4v15H6z" stroke-dasharray="2.5 2"/><path d="M9 12h6M9 15.5h4"/>',
    megaphone: '<path d="M3 10v4h3l7 4V6l-7 4z"/><path d="M17 9a4 4 0 0 1 0 6"/><path d="M6 14l1.5 5h2.5l-1-5"/>',
    bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    quote: '<path d="M10 7H6a2 2 0 0 0-2 2v3h4v3a2 2 0 0 1-2 2"/><path d="M20 7h-4a2 2 0 0 0-2 2v3h4v3a2 2 0 0 1-2 2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
    route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  };

  // =====================================================================
  // Book covers: original line illustrations (drawn for NewsLens, no outside art)
  // viewBox 0 0 120 160; drawn in the cover's accent color.
  // =====================================================================
  const COVER_ART = {
    asylum: '<circle cx="60" cy="74" r="34" opacity=".22"/><path d="M60 24v9M36 33l5 7M84 33l-5 7"/><path d="M26 82 60 52l34 30"/><path d="M34 75v37h52V75"/><circle cx="52" cy="88" r="4.5"/><path d="M44 112c0-9 3.6-14 8-14s8 5 8 14"/><circle cx="70" cy="92" r="3.5"/><path d="M64 112c0-7 2.6-11 6-11s6 4 6 11"/>',
    daca: '<path d="M28 60 60 45l32 15-32 15z"/><path d="M41 67v13c11 8 27 8 38 0V67"/><path d="M92 60v16"/><circle cx="92" cy="79" r="2.4"/><path d="M22 134h19v-10h19v-10h19v-10h19" opacity=".8"/><path d="m94 22 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
    visas: '<path d="M16 134C40 100 70 70 104 30" stroke-dasharray="2 5" opacity=".7"/><rect x="34" y="42" width="50" height="68" rx="5"/><circle cx="59" cy="70" r="13"/><path d="M46 70h26M59 57c-6 5-6 21 0 26M59 57c6 5 6 21 0 26"/><path d="M48 98h22"/><circle cx="88" cy="114" r="15" stroke-dasharray="3 3"/><circle cx="88" cy="114" r="9"/>',
    "green-cards": '<rect x="24" y="48" width="72" height="48" rx="6"/><circle cx="43" cy="67" r="7"/><path d="M33 88c2-6 6-8.5 10-8.5s8 2.5 10 8.5"/><path d="M62 63h24M62 71h24M62 79h15"/><path d="M34 132c16-5 32-8 46-26"/><path d="M47 128c-3-6 1-11 6-11 0 5-2 10-6 11z"/><path d="M60 122c-2-6 2-10 7-10-.5 5-3 9-7 10z"/><path d="M72 114c0-6 4-9 9-9-1 5-4 9-9 9z"/>',
    citizenship: '<path d="M38 30v104"/><path d="M28 134h20"/><path d="M38 36c12-7 23 7 35 0s17-4 19-2v36c-2-2-7-4-19 2s-23-7-35 0"/><path d="M50 48c8 1 15 4 23-1M50 58c8 1 15 4 23-1" opacity=".7"/><circle cx="44" cy="45" r="1.6"/><circle cx="44" cy="55" r="1.6"/><circle cx="44" cy="65" r="1.6"/><path d="M60 106c12 0 22 6 30 16M60 106c-8 0-14 2-18 6" opacity=".6"/>',
    "deportation-removal": '<path d="M38 118V58a22 22 0 0 1 44 0v60"/><path d="M47 118V61a13 13 0 0 1 26 0v57"/><path d="M66 90h3"/><path d="M20 118h80"/><path d="M57 118 44 146M63 118l13 28" opacity=".55"/><path d="M60 22v10M44 28l4 7M76 28l-4 7" opacity=".7"/>',
    "immigration-courts": '<path d="M24 60 60 38l36 22z"/><circle cx="60" cy="51" r="3.2"/><path d="M28 64h64M28 112h64M22 120h76"/><path d="M37 68v40M51 68v40M69 68v40M83 68v40"/><path d="M48 134h24" opacity=".7"/>',
    "immigration-legislation": '<path d="M60 26v8M56 26h8"/><rect x="55" y="36" width="10" height="10" rx="2"/><path d="M43 64a17 17 0 0 1 34 0"/><path d="M39 64h42M42 68v18M51 68v18M60 68v18M69 68v18M78 68v18"/><path d="M28 90h64M24 96h72"/><path d="M38 112h42a6 6 0 0 1 0 12H38a6 6 0 0 1 0-12z"/><path d="M46 118h26" opacity=".6"/>',
    "know-your-rights": '<circle cx="60" cy="32" r="3.2"/><path d="M60 35v58"/><path d="M34 46h52"/><path d="m34 46-10 22a10 10 0 0 0 20 0z"/><path d="m86 46-10 22a10 10 0 0 0 20 0z"/><path d="M47 93h26"/><path d="M28 110c11-4 21-4 32 2 11-6 21-6 32-2v22c-11-4-21-4-32 2-11-6-21-6-32-2z"/><path d="M60 112v22"/>',
  };
  const COVER_DEFAULT = '<circle cx="60" cy="74" r="30" opacity=".3"/><path d="M40 52h40v50H40z"/><path d="M48 66h24M48 76h24M48 86h16"/>';
  const coverArt = (id, cls = "") =>
    `<svg class="${cls}" viewBox="0 0 120 160" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${COVER_ART[id] || COVER_DEFAULT}</svg>`;
  function bookCover(book, size = "") {
    return `<span class="cover cover-${esc(book.id)} ${size}" aria-hidden="true">
      <span class="cover-frame"></span>${coverArt(book.id, "cover-art")}
      <span class="cover-title">${esc(L(book.title))}</span></span>`;
  }

  // =====================================================================
  // Kinds of updates: each kind gets its own color and icon everywhere
  // (proposed legislation, enacted law, agency regulation, court decision...).
  // =====================================================================
  const KIND_ICON = { proposed: "draft", law: "seal", rule: "doc", "proposed-rule": "draft", court: "gavel", exec: "flag", agency: "megaphone", other: "info" };
  const kindOfLegal = (lk) => ({ bill: "proposed", enacted_law: "law", proposed_rule: "proposed-rule", final_rule: "rule", interim_final_rule: "rule", presidential_action: "exec", notice: "agency" }[lk] || "other");
  const kindOfEvent = (ek) => ({ proposal: "proposed", congressional_action: "proposed", enacted_law: "law", regulation: "rule", court_ruling: "court", executive_action: "exec", agency_announcement: "agency" }[ek] || "other");
  const kindOfBill = (b) => (["signed_into_law", "became_law"].includes(b.status.status) ? "law" : "proposed");
  function kindOfDoc(d) {
    if (verified(d)) return kindOfLegal(d.explanation.legal_kind);
    if (d.category === "executive" || d.state === "presidential") return "exec";
    if (d.state === "proposed") return "proposed-rule";
    if (d.doc_type === "Rule") return "rule";
    return "agency";
  }
  const kindTag = (kind, label) => `<span class="chip kind-chip ktag k-${kind}">${icon(KIND_ICON[kind] || "info")}${esc(label)}</span>`;
  const icon = (name, cls = "") =>
    `<svg class="${cls} i-${name}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || ""}</svg>`;

  // =====================================================================
  // Helpers
  // =====================================================================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const locale = () => langInfo().locale;
  function fmtDate(iso) {
    if (!iso) return "";
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
    if (!m) return iso;
    return new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(locale(), { year: "numeric", month: "long", day: "numeric" });
  }
  function fmtDateTime(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleString(locale(), { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  }
  const truncate = (s, n) => (s && s.length > n ? s.slice(0, n).replace(/\s+\S*$/, "") + "…" : s || "");
  const safeUrl = (u) => (/^https:\/\//i.test(u || "") ? u : "#");
  const ext = (url, label, cls = "btn small ghost") =>
    `<a class="${cls}" href="${esc(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon("external")}<span class="sr-only"> ${esc(t("common.newTab"))}</span></a>`;
  function ordinal(n) {
    if (state.lang === "es" || state.lang === "pt") return `${n}.º`;
    if (state.lang !== "en") return String(n);
    const s = ["th", "st", "nd", "rd"], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }
  function congressLabel(n) {
    const start = 1789 + 2 * (n - 1);
    return t("bill.congressN", { n: ordinal(n), years: `${start}–${start + 1}` });
  }

  let toastTimer;
  function toast(message) {
    const el = $("#toast");
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
  }
  // On the public GitHub Pages site there is no server: build_static.py saves
  // each /api/... answer as a file (api/....json), refreshed by GitHub Actions.
  const STATIC_SITE = !!window.NEWSLENS_STATIC;
  async function api(path, options) {
    if (STATIC_SITE) {
      if (path.startsWith("/api/refresh/")) return { started: false, message: t("toast.staticRefresh") };
      const live = path !== "/api/content";
      path = path.replace(/^\/api\//, "api/") + ".json" + (live ? `?t=${Date.now()}` : "");
      options = undefined;
    }
    const response = await fetch(path, options);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = await response.json();
    if (STATIC_SITE && json && json.fetched_at) {
      // Work out the age now, in the visitor's browser, not when the files were built.
      json.age_hours = (Date.now() - Date.parse(json.fetched_at)) / 3600000;
      json.stale = json.age_hours > 24;
      json.refreshing = false;
    }
    return json;
  }

  // =====================================================================
  // Data
  // =====================================================================
  const data = { content: null, books: [], topics: [], chapters: [], bills: null, policy: null };

  async function loadContent() {
    if (data.content) return;
    const c = await api("/api/content");
    data.content = c;
    data.books = c.books;
    data.topics = c.topics;
    data.chapters = [];
    for (const book of c.books) {
      book.chapters.forEach((ch, i) => {
        ch._book = book; ch._index = i; ch._key = `${book.id}/${ch.id}`;
        data.chapters.push(ch);
      });
    }
  }
  const findBook = (id) => data.books.find((b) => b.id === id);
  const findChapter = (key) => data.chapters.find((c) => c._key === key);
  const topicFor = (id) => data.topics.find((tp) => tp.id === id);
  function topicLabel(id) {
    const tp = topicFor(id);
    if (tp) return L(tp.title);
    const key = `topic.${id}`;
    return T.en[key] ? t(key) : t("topic.general");
  }

  const pollers = {};
  async function loadLive(name, force = false) {
    if (data[name] && !force) return data[name];
    data[name] = await api(`/api/${name}`);
    overlayAll();
    if (data[name].refreshing) startPolling(name);
    return data[name];
  }

  // Phase 2: long content (library, legal explanations, news) in the 10 new languages.
  // Stored separately in static/i18n/content/<lang>/<part>.json as {unit: {path: text}} and loaded only
  // for the chosen language; the original English/Spanish content files are never changed.
  const CT = {};
  async function loadContentLang(lang) {
    if (lang === "en" || lang === "es" || CT[lang]) return;
    CT[lang] = {};
    await Promise.all(["library", "explanations", "news"].map(async (part) => {
      try {
        const r = await fetch(`static/i18n/content/${lang}/${part}.json`, { cache: "no-cache" });
        if (r.ok) CT[lang][part] = await r.json();
      } catch { /* not translated yet: the English original is shown with a notice */ }
    }));
  }
  function overlayUnit(root, fields, lang) {
    if (!root || !fields) return;
    for (const [path, value] of Object.entries(fields)) {
      let o = root;
      for (const k of path.split(".")) { if (o == null) break; o = o[k]; }
      if (o && typeof o === "object" && "en" in o) o[lang] = value;
    }
  }
  function overlayAll() {
    const lang = state.lang, ct = CT[lang];
    if (!ct) return;
    const lib = ct.library || {}, ex = ct.explanations || {}, nw = ct.news || {};
    for (const b of data.books || []) overlayUnit(b, lib[b.id], lang);
    overlayUnit(data.topics, lib._topics, lang);
    for (const b of data.bills?.bills || []) overlayUnit(b, ex[`bill:${b.key}`], lang);
    for (const d of data.policy?.documents || []) overlayUnit(d, ex[`fr:${d.id}`], lang);
    for (const e of data["daily-news"]?.editions || []) overlayUnit(e, nw[e.date], lang);
  }
  function startPolling(name) {
    if (pollers[name]) return;
    pollers[name] = setInterval(async () => {
      try {
        const fresh = await api(`/api/${name}`);
        if (!fresh.refreshing) {
          clearInterval(pollers[name]); delete pollers[name];
          data[name] = fresh;
          searchIndex = null;
          const r = currentRoute().name;
          if (["home", "congress", "bill", "policy", "book", "search"].includes(r)) render({ keepScroll: true });
        }
      } catch { clearInterval(pollers[name]); delete pollers[name]; }
    }, 3000);
  }
  async function forceRefresh(name) {
    toast(t("toast.refreshing"));
    try {
      const res = await api(`/api/refresh/${name}`, { method: "POST" });
      if (!res.started) toast(res.message);
    } catch { /* the status line shows problems */ }
    await loadLive(name, true);
    startPolling(name);
    render({ keepScroll: true });
  }

  // Topic label for policy documents, based on the official title only
  // (abstracts mention many topics in passing, which led to wrong labels).
  function policyTopic(doc) {
    const s = String(doc.title || "").toLowerCase();
    if (/asylum|refugee|credible fear|withholding/.test(s)) return "asylum";
    if (/naturaliz|citizenship/.test(s)) return "citizenship";
    if (/daca|deferred action for childhood/.test(s)) return "daca";
    if (/immigration judge|board of immigration appeals|eoir|immigration court/.test(s)) return "courts";
    if (/h-1b|h-2|nonimmigrant|visa|student/.test(s)) return "visas";
    if (/removal|removed|deport/.test(s)) return "removal";
    if (/border|entry/.test(s)) return "border";
    if (/green card|permanent resident|adjustment of status/.test(s)) return "green-cards";
    return "general";
  }

  // =====================================================================
  // Bookmarks, progress, history, highlights
  // =====================================================================
  const isBookmarked = (type, id) => state.bookmarks.some((b) => b.type === type && b.id === id);
  function toggleBookmark(type, id, title) {
    if (isBookmarked(type, id)) {
      state.bookmarks = state.bookmarks.filter((b) => !(b.type === type && b.id === id));
      toast(t("bm.removed"));
    } else {
      state.bookmarks.unshift({ type, id, title, at: new Date().toISOString() });
      toast(t("bm.added"));
    }
    save();
  }
  const chapterProgress = (key) => state.progress[key] || { pct: 0, done: false };
  function recordOpen(key) {
    const p = chapterProgress(key);
    p.opened = new Date().toISOString();
    state.progress[key] = p;
    state.history = [{ key, at: p.opened }, ...state.history.filter((h) => h.key !== key)].slice(0, 30);
    save();
  }
  function bookProgress(book) {
    const done = book.chapters.filter((c) => chapterProgress(`${book.id}/${c.id}`).done).length;
    return { done, total: book.chapters.length };
  }

  // =====================================================================
  // Settings: language, theme, font size, level
  // =====================================================================
  function applySettings() {
    const html = document.documentElement;
    html.lang = langInfo().html || state.lang;
    html.dir = langInfo().dir;
    const dark = state.theme === "dark" || (state.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    html.dataset.theme = dark ? "dark" : "light";
    $('meta[name="theme-color"]').content = dark ? "#0F151E" : "#203A5B";
    html.style.setProperty("--font-scale", String(state.fontScale));
    $("#font-value").textContent = `${Math.round(state.fontScale * 100)}%`;
    $$("[data-action=lang-open]").forEach((b) => { b.innerHTML = langButtonLabel(); b.setAttribute("aria-label", `${t("lang.choose")}: ${langInfo().name}`); });
    const trn = $("#tr-footer"); if (trn) trn.textContent = state.lang === "en" ? "" : t("lang.note");
    privateBanner();
    $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$("[data-i18n-label]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
    renderSegmented($('.segmented[data-setting="level"]'), ["simple", "standard", "detailed"], state.level, (v) => t(`level.${v}`));
    renderSegmented($('.segmented[data-setting="theme"]'), ["system", "light", "dark"], state.theme, (v) => t(`theme.${v}`));
    $$('[data-action="theme-toggle"]').forEach((b) => { b.setAttribute("aria-pressed", String(dark)); b.innerHTML = icon(dark ? "sun" : "moon"); });
  }
  function renderSegmented(el, values, current, label) {
    if (!el) return;
    el.innerHTML = values.map((v) =>
      `<button type="button" role="radio" aria-checked="${v === current}" data-value="${v}">${esc(label(v))}</button>`).join("");
  }
  function setLevel(level) {
    if (state.level === level) return;
    state.level = level; save(); applySettings();
    if (currentRoute().name === "read") render({ keepScroll: true });
  }

  // =====================================================================
  // Router
  // =====================================================================
  function currentRoute() {
    const hash = location.hash.replace(/^#/, "") || "/";
    const [path, query = ""] = hash.split("?");
    const parts = path.split("/").filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
    const params = new URLSearchParams(query);
    if (parts.length === 0) return { name: "home", params };
    const [a, b, c] = parts;
    if (a === "library") return { name: "library", params };
    if (a === "book" && b) return { name: "book", id: b, params };
    if (a === "read" && b && c) return { name: "read", key: `${b}/${c}`, params };
    if (a === "congress") return { name: "congress", tab: b || "bills", params };
    if (a === "bill" && b) return { name: "bill", key: b, params };
    if (a === "policy" && b) return { name: "policy", id: b, params };
    if (a === "my") return { name: "my", tab: b || "saved", params };
    if (a === "search") return { name: "search", params };
    if (a === "news") return c ? { name: "story", date: b, slug: c, params } : { name: "news", date: b || null, params };
    if (a === "track") return b === "j" && c ? { name: "track", jid: c, params } : { name: "track", pid: b === "add" ? c : null, params };
    if (a === "explain") return { name: "explain", id: b || null, params };
    if (a === "privacy") return { name: "privacy", params };
    return { name: "notfound", params };
  }

  const navFor = { home: "home", library: "library", book: "library", read: "library", congress: "congress", bill: "congress", policy: "congress", my: "my", search: "search", news: "home", story: "home", track: "track", explain: "home", privacy: "my" };
  let lastRouteKey = "";
  let renderCount = 0;

  async function render(opts = {}) {
    const myRender = ++renderCount;
    const route = currentRoute();
    const view = $("#view");
    const activeNav = navFor[route.name];
    $$("[data-nav]").forEach((a) => {
      if (a.dataset.nav === activeNav) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    hideHlPop();
    hideTermPop();
    removeReadingProgress();
    const isNewPage = location.hash !== lastRouteKey;
    lastRouteKey = location.hash;
    const scrollY = window.scrollY;

    try {
      await loadContent();
      await loadContentLang(state.lang);
      overlayAll();
    } catch {
      view.innerHTML = `<div class="empty"><h3>${esc(t("common.unavailable"))}</h3><p>${esc(t("err.content"))}</p></div>`;
      return;
    }
    if (myRender !== renderCount) return;
    if (isNewPage) { view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter"); }
    const renderers = { home: viewHome, library: viewLibrary, book: viewBook, read: viewReader, congress: viewCongress, bill: viewBill, policy: viewPolicy, news: viewNewsArchive, story: viewStory, my: viewMy, search: viewSearch, track: viewTrack, explain: viewExplain, privacy: viewPrivacy, notfound: viewNotFound };
    const done = renderers[route.name](view, route, () => myRender === renderCount);
    if (opts.keepScroll) window.scrollTo(0, scrollY);
    else if (isNewPage) window.scrollTo(0, 0);
    document.title = `${pageTitle(route)} · NewsLens`;
    if (isNewPage && opts.fromNav) $("#main").focus({ preventScroll: true });
    await done;
    if (opts.keepScroll && myRender === renderCount) window.scrollTo(0, scrollY);
  }
  function pageTitle(route) {
    if (route.name === "read") { const ch = findChapter(route.key); return ch ? L(ch.title) : t("reader.notFound"); }
    if (route.name === "book") { const b = findBook(route.id); return b ? L(b.title) : t("library.title"); }
    if (route.name === "news" || route.name === "story") return t("dn.title");
    if (route.name === "track") return t("nav.track");
    if (route.name === "explain") return t("xp.title");
    if (route.name === "privacy") return t("pv.title");
    return { home: t("nav.home"), library: t("library.title"), congress: t("congress.title"), bill: t("congress.tabBills"), policy: t("congress.tabPolicy"), my: t("my.title"), search: t("search.title"), notfound: t("notfound.title") }[route.name] || "NewsLens";
  }

  // =====================================================================
  // Shared pieces
  // =====================================================================
  function freshnessLine(name, d) {
    let msg;
    if (d.refreshing && !d.fetched_at) msg = t("common.checking");
    else if (!d.fetched_at) msg = d.last_error ? `${t("common.unavailable")}. ${t("common.neverFetched")}` : t("common.neverFetched");
    else msg = t("fresh.lastVerified", { when: fmtDateTime(d.fetched_at) }) + (d.refreshing ? ` · ${t("common.checking")}` : "");
    const err = d.last_error && d.fetched_at ? ` <span class="badge warn">${esc(t("common.lastError", { when: fmtDateTime(d.last_error_at) }))}</span>` : "";
    const stale = d.stale && !d.refreshing ? `<p class="stale-warning" role="status">${icon("alert")} ${esc(t("fresh.stale", { hours: Math.round(d.age_hours) }))}</p>` : "";
    return `<div class="status-line"><span style="flex:1">${esc(msg)}${err}</span>
      <button class="btn small" type="button" data-action="refresh" data-name="${name}">${icon("refresh")} ${esc(t("common.refresh"))}</button></div>${stale}`;
  }
  function bookmarkButton(type, id, title) {
    const on = isBookmarked(type, id);
    return `<button class="btn small" type="button" data-action="bookmark" data-type="${type}" data-id="${esc(id)}"
      data-title="${esc(JSON.stringify(title))}" aria-pressed="${on}">${icon(on ? "bookmarkFill" : "bookmark")} <span>${esc(on ? t("common.saved") : t("common.save"))}</span></button>`;
  }
  function statusBadge(status) {
    const cls = { signed_into_law: "ok", became_law: "ok", vetoed: "bad", did_not_become_law: "bad", to_president: "info", passed_both: "info", passed_house: "info", passed_senate: "info" }[status] || "neutral";
    return `<span class="badge ${cls}">${esc(t(`status.${status}`))}</span>`;
  }
  function stepper(bill) {
    const st = bill.status;
    const stop = st.status === "vetoed" || st.status === "did_not_become_law";
    return `<ol class="stepper" aria-label="${esc(t("filter.status"))}">${st.steps.map((s) =>
      `<li class="${s.done ? "done" : ""}${!s.done && stop && s.id === "law" ? " stop" : ""}">${esc(t(`step.${s.id}`))}<span class="sr-only">: ${s.done ? "✓" : "—"}</span></li>`).join("")}</ol>
      <p class="stage-label">${esc(t("stage.label", { a: st.steps.filter((s) => s.done).length, b: st.steps.length, name: t(`status.${st.status}`) }))}</p>`;
  }
  const unavailableBox = () => `<div class="empty"><h3>${esc(t("common.unavailable"))}</h3><p>${esc(t("err.content"))}</p></div>`;

  // =====================================================================
  // Home
  // =====================================================================
  function dayIndex() {
    const now = new Date();
    return Math.floor((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(now.getFullYear(), 0, 0)) / 86400000);
  }
  function greeting() {
    const h = new Date().getHours();
    return t(h < 12 ? "greet.morning" : h < 18 ? "greet.afternoon" : "greet.evening");
  }

  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

  // Plain-language explanation built only from the document's own type and dates.
  function plainPolicy(doc) {
    const agency = agencyList(doc.agencies);
    if (doc.state === "proposed") return t("simple.proposed", { agency }) + (doc.comments_open ? " " + t("simple.proposedComments", { date: fmtDate(doc.comments_close_on) }) : "");
    if (doc.state === "presidential") return t("simple.presidential");
    if (doc.doc_type === "Rule") {
      if (doc.state === "scheduled") return t("simple.scheduled", { agency, date: fmtDate(doc.effective_on) });
      if (doc.state === "took_effect") return t("simple.tookEffect", { agency, date: fmtDate(doc.effective_on) });
      return t("simple.finalRule", { agency });
    }
    return t("simple.notice", { agency }) + (doc.effective_on ? ` ${t("pstate.took_effect", { date: fmtDate(doc.effective_on) })}.` : "");
  }
  function activeText(doc) {
    const key = { proposed: "active.proposed", scheduled: "active.scheduled", took_effect: doc.doc_type === "Rule" ? "active.tookEffect" : "active.notice", final_rule: "active.finalRule", notice: "active.notice", presidential: "active.presidential" }[doc.state] || "active.notice";
    return `${t(key, { date: fmtDate(doc.effective_on) })} ${t("active.caveat")}`;
  }

  let homeTab = "news";
  const HOME_TABS = [["news", "home.tabNews", "#/news", "home.moreNews"], ["policy", "home.tabPolicy", "#/congress/rules", "home.morePolicy"],
    ["bills", "home.tabBills", "#/congress/bills", "home.moreBills"], ["agency", "home.tabAgency", "#/congress/news", "home.moreAgency"]];

  function libraryProgress() {
    const total = data.chapters.length;
    const done = data.chapters.filter((c) => chapterProgress(c._key).done).length;
    const books = data.books.filter((b) => b.chapters.some((c) => chapterProgress(`${b.id}/${c.id}`).done)).length;
    return { done, total, books, pct: total ? Math.round((done / total) * 100) : 0 };
  }
  function progressRing(pct, label) {
    const r = 26, c = 2 * Math.PI * r;
    return `<span class="ring" role="img" aria-label="${esc(label)}"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="${r}" class="ring-track"/><circle cx="32" cy="32" r="${r}" class="ring-fill" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct / 100)).toFixed(1)}"/></svg>
      <strong>${pct}%</strong></span>`;
  }
  // Compact one-line update rows for the homepage (full details are one tap away).
  function rowStory(s) {
    const slug = s.id.slice(s.edition.length + 1);
    const kind = kindOfEvent(s.event_kind);
    return `<li class="urow k-${kind}"><a href="#/news/${esc(s.edition)}/${esc(slug)}">
      <span class="urow-top">${kindTag(kind, t(`ek.${s.event_kind}`))}<span class="badge ok">${icon("check")} ${esc(t("dn.verifiedBadge"))}</span></span>
      <strong class="urow-title">${esc(L(s.headline))}</strong>
      <span class="urow-meta"><span>${esc(s.primary_source.publisher)}</span><time datetime="${esc(s.primary_source.published)}">${esc(t("dn.published", { date: fmtDate(s.primary_source.published) }))}</time></span></a></li>`;
  }
  function rowPolicy(d) {
    const ex = verified(d) ? d.explanation : null;
    const kind = kindOfDoc(d);
    return `<li class="urow k-${kind}"><a href="#/policy/${esc(d.id)}">
      <span class="urow-top">${kindTag(kind, ex ? t(`lk.${ex.legal_kind}`) : docTypeLabel(d.doc_type))}${policyStateBadge(d)}${statusChip(d)}</span>
      <strong class="urow-title"${ex ? "" : ' lang="en"'}>${esc(ex ? L(ex.headline) : d.title)}</strong>
      <span class="urow-meta"><span>${esc(agencyList(d.agencies))}</span><time datetime="${esc(d.publication_date)}">${esc(t("brief.published", { date: fmtDate(d.publication_date) }))}</time></span></a></li>`;
  }
  function rowBill(b) {
    const ex = verified(b) ? b.explanation : null;
    const kind = kindOfBill(b);
    return `<li class="urow k-${kind}"><a href="#/bill/${esc(b.key)}">
      <span class="urow-top">${kindTag(kind, ex ? t(`lk.${ex.legal_kind}`) : (kind === "law" ? t("lk.enacted_law") : t("lk.bill")))}<span class="bill-num">${esc(b.label)}</span>${statusBadge(b.status.status)}${statusChip(b)}</span>
      <strong class="urow-title"${ex ? "" : ' lang="en"'}>${esc(ex ? L(ex.headline) : b.title)}</strong>
      <span class="urow-meta"><time datetime="${esc(b.latest_action.date)}">${esc(t("bill.lastAction"))}: ${esc(fmtDate(b.latest_action.date))}</time></span></a></li>`;
  }
  function rowAgency(n) {
    return `<li class="urow k-agency"><a href="${esc(safeUrl(n.url))}" target="_blank" rel="noopener noreferrer">
      <span class="urow-top">${kindTag("agency", n.feed === "alert" ? t("dn.alert") : t("brief.pressRelease"))}</span>
      <strong class="urow-title" lang="en">${esc(n.title)}</strong>
      <span class="urow-meta"><span>${esc(agencyName(n.source))}</span><time datetime="${esc(n.published)}">${esc(t("brief.published", { date: fmtDate(n.published) }))}</time><span class="sr-only"> ${esc(t("common.newTab"))}</span></span></a>${autoNote(n.auto, n.first_seen)}</li>`;
  }
  const staleLine = (d) => d && d.stale && !d.refreshing ? `<p class="stale-warning" role="status">${icon("alert")} ${esc(t("fresh.stale", { hours: Math.round(d.age_hours) }))}</p>` : "";
  // Tells apart "checked, nothing new" from "could not update (showing the last saved copy)".
  const checkLine = (d) => d && d.last_check_status === "failed" && d.fetched_at
    ? `<p class="stale-warning" role="status">${icon("alert")} ${esc(t("tpl.failed", { date: fmtDate(String(d.fetched_at).slice(0, 10)) }))}</p>`
    : (d && d.last_check_status === "ok" && d.new_count === 0 && d.last_checked_at ? `<p class="fresh-tiny">${icon("clock")} ${esc(t("tpl.nothingNew", { date: fmtDate(String(d.last_checked_at).slice(0, 10)) }))}</p>` : "");
  const freshTiny = (d) => d && d.fetched_at ? `<p class="fresh-tiny">${icon("clock")} ${esc(t("fresh.lastVerified", { when: fmtDateTime(d.fetched_at) }))}</p>${checkLine(d)}` : "";

  async function viewHome(view, route, alive) {
    const featOk = await loadFeatures();
    if (!alive()) return;
    const featured = data.chapters.length ? data.chapters[dayIndex() % data.chapters.length] : null;
    const continueItems = state.history
      .map((h) => findChapter(h.key)).filter(Boolean)
      .filter((c) => !chapterProgress(c._key).done).slice(0, 3);
    const lp = libraryProgress();
    const fp = featured ? Math.round(chapterProgress(featured._key).pct || 0) : 0;

    view.innerHTML = `
      <p class="greeting">${esc(greeting())}</p>
      <section class="home-intro" aria-label="NewsLens"><p>${esc(t("home.intro"))}</p>
        <p class="tiny muted"><span class="badge warn">${esc(t("beta.badge"))}</span> ${esc(t("beta.note"))}</p></section>
      ${featOk ? explainBox({ compact: true }) : ""}
      ${featured ? `<section class="hero hero-feature cover-${esc(featured._book.id)}" aria-labelledby="featured-title">
        <div class="hero-text">
          <span class="eyebrow">${esc(t("home.featured"))} · <span${enAttr(featured._book.title)}>${esc(L(featured._book.title))}</span></span>
          <h1 id="featured-title"${enAttr(featured.title)}>${esc(L(featured.title))}</h1>
          <p class="hero-sum"${enAttr(featured.summary)}>${esc(firstSentences(L(featured.summary), 1))}</p>
          ${fallbackNote(featured.title)}
          <p class="meta">${icon("clock")} ${esc(t("home.minutes", { n: featured.reading_minutes || 3 }))} · ${esc(t("reader.lastVerified", { date: fmtDate(featured.last_verified) }))}</p>
          <a class="btn primary" href="#/read/${esc(featured._key)}">${esc(fp > 0 && fp < 100 ? t("home.continue") : t("home.startReading"))} ${icon("arrowRight")}</a>
        </div>
        <div class="hero-art" aria-hidden="true"><span class="hero-orb"></span>${coverArt(featured._book.id, "hero-svg")}</div>
      </section>` : ""}

      <section class="section continue" aria-labelledby="continue-title">
        <div class="section-head"><h2 id="continue-title">${esc(t("home.continueReading"))}</h2></div>
        ${continueItems.length ? `<div class="continue-row">${continueItems.map((c) => {
          const pct = Math.round(chapterProgress(c._key).pct || 0);
          return `<a class="cont-card" href="#/read/${esc(c._key)}">
            ${bookCover(c._book, "cover-xs")}
            <span class="cont-body"><span class="eyebrow">${esc(L(c._book.title))}</span>
            <strong>${esc(L(c.title))}</strong>
            <span class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(L(c.title))}"><span style="width:${pct}%"></span></span>
            <span class="tiny muted">${esc(t("reader.pctRead", { n: pct }))}</span></span></a>`;
        }).join("")}</div>` : `<p class="empty-line">${icon("book")} ${esc(t("home.noHistory"))}</p>`}
        <div class="my-progress">
          ${progressRing(lp.pct, t("home.progressPct", { n: lp.pct }))}
          <div><strong>${esc(t("home.yourReading"))}</strong>
            <p>${esc(lp.done ? t("home.progressSome", { a: lp.done, b: lp.total, n: lp.books }) : t("home.progressNone"))}</p></div>
          <a class="btn small" href="#/my/progress">${esc(t("my.tabProgress"))}</a>
        </div>
      </section>

      <section class="section journey-home" aria-labelledby="journey-title">
        <div class="section-head"><h2 id="journey-title">${esc(t("tr.myJourney"))}</h2><a href="#/track">${esc(state.journeys.length ? t("home.seeAll") : t("tr.start"))}</a></div>
        <div id="home-journeys">${state.journeys.length ? `<div class="skeleton short"></div>` : `<a class="journey-cta" href="#/track">
          <span class="jc-code">${icon("route")}</span><span><strong>${esc(t("tr.ctaTitle"))}</strong><span class="small muted">${esc(t("tr.ctaBody"))}</span></span>${icon("arrowRight", "jc-arrow")}</a>`}</div>
      </section>

      <section class="section updates" aria-labelledby="updates-title">
        <div class="section-head"><h2 id="updates-title">${esc(t("home.updatesTitle"))}</h2></div>
        <div class="seg-tabs" role="tablist" aria-label="${esc(t("home.updatesTitle"))}">
          ${HOME_TABS.map(([id, key]) => `<button type="button" role="tab" id="ht-${id}" aria-controls="hp-${id}" aria-selected="${id === homeTab}" data-action="home-tab" data-tab="${id}">${esc(t(key))}</button>`).join("")}
        </div>
        ${HOME_TABS.map(([id, , href, more]) => `<div class="tab-panel" role="tabpanel" id="hp-${id}" aria-labelledby="ht-${id}" ${id === homeTab ? "" : "hidden"}>
          <div class="panel-body"><div class="skeleton short"></div></div>
          <a class="btn more-btn" href="${href}">${esc(t(more))} ${icon("arrowRight")}</a></div>`).join("")}
        <details class="about-line"><summary>${icon("info")} ${esc(t("home.howChecked"))}</summary>
          <p>${esc(t("dn.sub"))}</p><p>${esc(t("cp.sub"))}</p><p>${esc(t("dn.agencyUpdatesSub"))}</p></details>
      </section>

      <section class="section" aria-labelledby="explore-title">
        <div class="section-head"><h2 id="explore-title">${esc(t("home.shelf"))}</h2><a href="#/library">${esc(t("home.seeAll"))}</a></div>
        <div class="shelf">${data.books.map((b) => {
          const p = bookProgress(b);
          return `<a class="shelf-item" href="#/book/${esc(b.id)}">${bookCover(b, "cover-sm")}
            <span class="shelf-label">${esc(L(b.title))}</span><span class="tiny muted">${esc(t("library.progress", { a: p.done, b: p.total }))}</span></a>`;
        }).join("")}</div>
      </section>`;

    const [policy, news, bills, daily] = await Promise.allSettled([loadLive("policy"), loadLive("news"), loadLive("bills"), loadLive("daily-news")]);
    if (!alive()) return;
    // ---- Followed processes, with relevant developments that are new since the last visit ----
    if (featOk && state.journeys.length) {
      const devs = await loadDevelopments().catch(() => null);
      const hj = $("#home-journeys");
      if (hj && alive()) hj.innerHTML = `<div class="journey-list">${state.journeys.map((j) => journeyCard(j, devs)).join("")}</div>`;
    }
    const fill = (id, html) => { const el = $(`#hp-${id} .panel-body`); if (el) el.innerHTML = html; };
    const none = (msg) => `<p class="empty-line">${icon("info")} ${esc(msg)}</p>`;

    // ---- News: the 3 newest verified Daily Immigration News summaries ----
    {
      const editions = daily.status === "fulfilled" ? daily.value.editions.filter((e) => e.stories.length) : [];
      const latest = editions[0];
      const today = todayISO();
      if (!latest) fill("news", none(t("dn.empty")));
      else {
        const stories = editions.flatMap((e) => e.stories).slice(0, 3);
        fill("news", `<p class="brief-status">${icon(latest.date === today ? "check" : "info")} ${esc(latest.date === today
            ? `${t("dn.edition", { date: fmtDate(latest.date) })} · ${t("dn.count", { n: latest.stories.length, target: latest.target })}`
            : t("dn.noneToday", { date: fmtDate(today), latest: fmtDate(latest.date) }))}</p>
          <ul class="urows">${stories.map(rowStory).join("")}</ul>`);
      }
    }
    // ---- Policy: 3 recent Federal Register documents (checked explanations first, then newest) ----
    {
      const docs = policy.status === "fulfilled" ? [...policy.value.documents].sort((a, b) => (b.publication_date || "").localeCompare(a.publication_date || "")) : [];
      const recent = docs.slice(0, 12);
      const picked = [...recent.filter(verified).slice(0, 3)];
      if (picked.length < 3) picked.push(...recent.filter((d) => !verified(d)).slice(0, 3 - picked.length));
      picked.sort((a, b) => (b.publication_date || "").localeCompare(a.publication_date || ""));
      const awaitingMore = recent.filter((d) => !verified(d) && !picked.includes(d)).length;
      if (!picked.length) {
        const busy = [policy, news].some((r) => r.value && r.value.refreshing);
        fill("policy", none(busy ? t("common.checking") : t("common.neverFetched")));
      } else {
        const today = todayISO();
        const nToday = picked.filter((d) => d.publication_date === today).length;
        fill("policy", `<p class="brief-status">${icon(nToday ? "check" : "info")} ${esc(nToday ? t("brief.today", { n: nToday, date: fmtDate(today) }) : t("cp.newest", { date: fmtDate(docs[0].publication_date) }))}</p>
          ${staleLine(policy.value)}
          <ul class="urows">${picked.map(rowPolicy).join("")}</ul>
          ${freshTiny(policy.value)}
          ${awaitingMore ? `<p class="fresh-tiny"><a href="#/congress/rules">${esc(t("cp.awaitingMore", { n: awaitingMore }))}</a></p>` : ""}`);
      }
    }
    // ---- Congress: 3 bills with the newest official actions ----
    {
      if (bills.status !== "fulfilled" || !bills.value.bills.length) {
        fill("bills", none(t("home.congressNone")) + (bills.value && bills.value.refreshing ? `<p class="small">${esc(t("common.checking"))}</p>` : ""));
      } else {
        const d = bills.value;
        const sorted = [...d.bills].sort((a, b) => (b.latest_action.date || "").localeCompare(a.latest_action.date || ""));
        fill("bills", `${staleLine(d)}<ul class="urows">${sorted.slice(0, 3).map(rowBill).join("")}</ul>${freshTiny(d)}`);
      }
    }
    // ---- USCIS: the agency's own newest announcements ----
    {
      if (news.status === "fulfilled" && news.value.items.length) {
        const recent = [...news.value.items].sort((a, b) => (b.published || "").localeCompare(a.published || "")).slice(0, 3);
        fill("agency", `<p class="brief-status">${icon("megaphone")} ${esc(t("brief.pressNote"))}</p>
          ${state.lang !== "en" ? `<p class="lang-note">${esc(t("news.official"))}</p>` : ""}
          ${staleLine(news.value)}<ul class="urows">${recent.map(rowAgency).join("")}</ul>${freshTiny(news.value)}`);
      } else fill("agency", none(news.value && news.value.refreshing ? t("common.checking") : t("news.none")));
    }
  }
  function updateCardBill(b) {
    const what = b.explain ? L(b.explain.what) : truncate(b.crs_summary?.text || "", 220);
    return `<article class="card bill-card k-${kindOfBill(b)}">
      <div class="card-meta">${kindTag(kindOfBill(b), t("kind.bill"))}<span class="chip">${esc(topicLabel(b.topics[0]))}</span>${statusBadge(b.status.status)}</div>
      <span class="bill-num">${esc(b.label)}</span>
      <h3 lang="en">${esc(b.title)}</h3>
      <div class="card-meta"><span>${esc(t("bill.lastAction"))}: ${esc(fmtDate(b.latest_action.date))}</span></div>
      <p class="small">${esc(truncate(what, 220))}</p>
      <div class="card-actions"><a class="btn small primary" href="#/bill/${esc(b.key)}">${esc(t("common.readMore"))}</a>${ext(b.congress_gov_url, t("bill.congressGov"))}</div>
    </article>`;
  }

  // =====================================================================
  // Library and books
  // =====================================================================
  function bookCard(book) {
    const prog = bookProgress(book);
    const pct = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;
    return `<a class="book-card" href="#/book/${esc(book.id)}">
      ${bookCover(book)}
      <span class="book-info"><h3>${esc(L(book.title))}</h3>
        <p class="small muted book-sub">${esc(L(book.subtitle))}</p>
        <span class="book-meta"><span>${esc(t("common.chapters", { n: book.chapters.length }))}</span>${pct === 100 ? `<span class="badge ok">${icon("check")} ${esc(t("reader.complete"))}</span>` : ""}</span>
        <span class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(t("library.progress", { a: prog.done, b: prog.total }))}"><span style="width:${pct}%"></span></span>
        <span class="tiny muted">${esc(t("library.progress", { a: prog.done, b: prog.total }))}</span>
      </span></a>`;
  }
  async function viewLibrary(view) {
    view.innerHTML = `
      <header class="page-head">
        <span class="eyebrow">${esc(t("nav.library"))}</span>
        <h1>${esc(t("library.title"))}</h1>
        <p class="lede">${esc(t("library.sub"))}</p>
        ${data.books[0] ? langNote(data.books[0].title) : ""}
      </header>
      <div class="book-grid">${data.books.map(bookCard).join("")}</div>
      <p class="tiny muted" style="margin-top:2rem">${esc(t("library.contentNote"))}</p>`;
  }
  async function viewBook(view, route, alive) {
    const book = findBook(route.id);
    if (!book) return viewNotFound(view);
    const tp = data.topics.find((x) => x.book === book.id);
    const prog = bookProgress(book);
    const next = book.chapters.find((c) => !chapterProgress(`${book.id}/${c.id}`).done) || book.chapters[0];
    const pctBook = prog.total ? Math.round((prog.done / prog.total) * 100) : 0;
    view.innerHTML = `
      <a class="crumb" href="#/library">${icon("arrowLeft")} ${esc(t("library.title"))}</a>
      <section class="book-hero cover-${esc(book.id)}">
        ${bookCover(book, "cover-lg")}
        <div class="book-hero-text">
          <span class="eyebrow">${esc(tp ? L(tp.title) : t("nav.library"))}</span>
          <h1>${esc(L(book.title))}</h1>
          <p class="lede">${esc(L(book.subtitle))}</p>
          <div class="book-hero-prog">
            <span class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pctBook}" aria-label="${esc(t("library.progress", { a: prog.done, b: prog.total }))}"><span style="width:${pctBook}%"></span></span>
            <span class="small muted">${esc(t("common.chapters", { n: book.chapters.length }))} · ${esc(t("library.progress", { a: prog.done, b: prog.total }))}</span>
          </div>
          <a class="btn primary" href="#/read/${esc(book.id)}/${esc(next.id)}">${esc(prog.done ? t("book.resume") : t("book.start"))} ${icon("arrowRight")}</a>
        </div>
      </section>
      <section class="section"><h2>${esc(t("book.chapters"))}</h2>
        <ol class="chapter-list">${book.chapters.map((c, i) => {
          const p = chapterProgress(`${book.id}/${c.id}`);
          const pct = p.done ? 100 : Math.round(p.pct || 0);
          return `<li class="chapter-item ${p.done ? "done" : ""}${pct && !p.done ? " started" : ""}"><a href="#/read/${esc(book.id)}/${esc(c.id)}">
            <span class="chapter-num" aria-hidden="true">${p.done ? icon("check") : i + 1}</span>
            <span class="chapter-text"><h3>${esc(L(c.title))}</h3><p>${esc(L(c.summary))}</p>
              <span class="chapter-prog"><span class="progress thin" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(t("reader.pctRead", { n: pct }))}"><span style="width:${pct}%"></span></span></span></span>
            <span class="chapter-side tiny muted">${c.time_sensitive ? `<span class="badge warn">${esc(t("reader.timeSensitive"))}</span>` : ""}<span>${esc(t("home.minutes", { n: c.reading_minutes || 3 }))}</span></span>
          </a></li>`;
        }).join("")}</ol>
      </section>
      <section class="section" id="related-bills"><h2>${esc(t("book.related"))}</h2><div class="skeleton"></div></section>`;

    try {
      const bills = await loadLive("bills");
      const box = $("#related-bills");
      if (!box || !alive()) return;
      const related = tp ? bills.bills.filter((b) => b.topics.includes(tp.id)) : [];
      box.innerHTML = `<h2>${esc(t("book.related"))}</h2>` + (related.length
        ? `<div class="grid grid-2">${related.map(updateCardBill).join("")}</div>`
        : `<div class="empty"><p>${esc(t("book.relatedNone"))}</p><a class="btn small" href="#/congress">${esc(t("nav.congress"))}</a></div>`);
    } catch { const box = $("#related-bills"); if (box) box.remove(); }
  }

  // =====================================================================
  // Reader
  // =====================================================================
  function paragraphHtml(text, hls) {
    const ranges = hls.slice().sort((a, b) => a.start - b.start);
    let out = "", pos = 0;
    for (const h of ranges) {
      if (h.start < pos || h.end > text.length || h.start >= h.end) continue;
      if (text.slice(h.start, h.end).trim() !== h.text) continue; // text changed since highlighting
      out += esc(text.slice(pos, h.start));
      out += `<mark class="hl" data-hid="${esc(h.id)}" tabindex="0" title="${esc(t("hl.remove"))}">${esc(text.slice(h.start, h.end))}</mark>`;
      pos = h.end;
    }
    return out + esc(text.slice(pos));
  }
  const chapterLang = (ch) => (ch.levels[state.level][state.lang] ? state.lang : "en");
  const chapterHighlights = (key, level, lang) =>
    state.highlights.filter((h) => h.key === key && h.level === level && h.lang === lang);

  async function viewReader(view, route) {
    const ch = findChapter(route.key);
    if (!ch) return viewNotFound(view, t("reader.notFound"));
    const book = ch._book;
    const prev = book.chapters[ch._index - 1];
    const next = book.chapters[ch._index + 1];
    const cLang = chapterLang(ch);
    const paras = ch.levels[state.level][cLang];
    const hls = chapterHighlights(ch._key, state.level, cLang);
    const p = chapterProgress(ch._key);
    recordOpen(ch._key);

    const sources = (ch.sources || []).map((s) => `<li>
        <a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer" lang="en">${esc(s.title)}<span class="sr-only"> ${esc(t("common.newTab"))}</span></a>
        <div class="muted small" lang="en">${esc(s.publisher || "")}</div>
        <div class="tiny muted">${[s.published ? t("reader.published", { date: fmtDate(s.published) }) : "", s.accessed ? t("reader.accessed", { date: fmtDate(s.accessed) }) : ""].filter(Boolean).map(esc).join(" · ")}</div>
        ${s.supports ? `<div class="tiny muted"><span>${esc(t("reader.supports", { text: "" }))}</span><span lang="en">${esc(s.supports)}</span>${state.lang !== "en" ? ` <span>${esc(t("reader.supportsEn"))}</span>` : ""}</div>` : ""}
      </li>`).join("");

    const dark = document.documentElement.dataset.theme === "dark";
    view.innerHTML = `
      <article class="reader" data-key="${esc(ch._key)}">
        <div class="reader-top">
          <a class="crumb" href="#/book/${esc(book.id)}">${icon("arrowLeft")} ${esc(L(book.title))}</a>
          <span class="ch-dots" aria-label="${esc(t("common.of", { a: ch._index + 1, b: book.chapters.length }))}" role="img">
            ${book.chapters.map((c, i) => `<span class="${i === ch._index ? "on" : chapterProgress(`${book.id}/${c.id}`).done ? "done" : ""}"></span>`).join("")}
            <span class="tiny muted" aria-hidden="true">${esc(t("common.of", { a: ch._index + 1, b: book.chapters.length }))}</span></span>
        </div>
        <header class="reader-head">
          <span class="eyebrow">${esc(t("common.chapter", { n: ch._index + 1 }))} · ${esc(L(book.title))}</span>
          <h1>${esc(L(ch.title))}</h1>
          <div class="reader-meta">
            <span>${icon("clock")} ${esc(t("home.minutes", { n: ch.reading_minutes || 3 }))}</span>
            <span>${icon("check")} ${esc(t("reader.lastVerified", { date: fmtDate(ch.last_verified) }))}</span>
            ${p.done ? `<span class="badge ok">${esc(t("reader.complete"))}</span>` : ""}
          </div>
        </header>

        <div class="reader-toolbar" role="toolbar" aria-label="${esc(t("reader.toolbar"))}">
          <div class="segmented" role="radiogroup" aria-label="${esc(t("settings.level"))}" data-setting="level-inline">
            ${["simple", "standard", "detailed"].map((lv) => `<button type="button" role="radio" aria-checked="${lv === state.level}" data-value="${lv}">${esc(t(`level.${lv}`))}</button>`).join("")}
          </div>
          <div class="tb-group">
            <button class="tb-btn lang-btn mini" type="button" data-action="lang-open" aria-haspopup="dialog" aria-label="${esc(t("lang.choose"))}: ${esc(langInfo().name)}">${langButtonLabel()}</button>
            <span class="tb-pair" role="group" aria-label="${esc(t("settings.textSize"))}">
              <button class="tb-btn" type="button" data-action="font-down" aria-label="${esc(t("settings.smaller"))}"><span aria-hidden="true" class="aa-s">A</span></button>
              <button class="tb-btn" type="button" data-action="font-up" aria-label="${esc(t("settings.larger"))}"><span aria-hidden="true" class="aa-l">A</span></button>
            </span>
            <button class="tb-btn" type="button" data-action="theme-toggle" aria-label="${esc(t("theme.toggle"))}" aria-pressed="${dark}">${icon(dark ? "sun" : "moon")}</button>
            ${bookmarkButton("chapter", ch._key, ch.title)}
            <button class="tb-btn" type="button" data-action="settings" aria-label="${esc(t("settings.title"))}">${icon("settings")}</button>
          </div>
        </div>
        <p class="level-note">${esc(t(`level.${state.level}.note`))} ${esc(t("reader.hlHelp"))}</p>

        ${ch.summary ? `<p class="overview"><span class="sr-only">${esc(t("overview"))}: </span>${esc(L(ch.summary))}</p>` : ""}

        ${ch.time_sensitive ? `<details class="ts-banner" role="note">
          <summary>${icon("alert")} <span><strong>${esc(t("reader.timeSensitive"))}.</strong> ${esc(t("ts.short"))} <u>${esc(t("ts.show"))}</u></span></summary>
          <p>${esc(ch.time_sensitive_note ? L(ch.time_sensitive_note) : t("reader.timeSensitiveDefault"))}</p></details>` : ""}

        ${cLang !== state.lang ? `<p class="tr-note fallback">${icon("info")} ${esc(t("tr.fallback", { lang: langInfo().name }))}</p>` : trNote()}
        <div class="reading-body" lang="${cLang}">
          ${paras.map((text, i) => `<p data-p="${i}">${paragraphHtml(text, hls.filter((h) => h.p === i))}</p>`).join("")}
        </div>

        ${ch.definitions?.length ? `<section class="section glossary" aria-labelledby="defs"><h2 id="defs">${icon("book")} ${esc(t("reader.definitions"))}</h2>
          <dl class="definitions">${ch.definitions.map((d) => `<div><dt>${esc(L(d.term))}</dt><dd>${esc(L(d.definition))}</dd></div>`).join("")}</dl></section>` : ""}

        ${ch.example ? `<aside class="callout example"><h3>${icon("bulb")} ${esc(t("reader.example"))}</h3><p>${esc(L(ch.example))}</p>
          <p class="tiny muted">${esc(t("reader.exampleNote"))}</p></aside>` : ""}

        ${ch.why_it_matters ? `<aside class="callout why"><h3>${icon("star")} ${esc(t("reader.why"))}</h3><p>${esc(L(ch.why_it_matters))}</p></aside>` : ""}

        <section class="section" aria-labelledby="srcs"><h2 id="srcs">${esc(t("reader.sources"))}</h2>
          <ul class="sources">${sources}</ul>
          <p class="tiny muted" style="margin-top:.75rem">${esc(t("reader.lastVerified", { date: fmtDate(ch.last_verified) }))}</p>
        </section>

        <div id="end-sentinel" aria-hidden="true" style="height:1px"></div>
        ${!next ? `<div class="done-banner">${icon("seal")}<h3>${esc(t("reader.bookDone"))}</h3><a class="btn" href="#/book/${esc(book.id)}">${esc(t("reader.backToBook"))}</a></div>` : ""}

        <nav class="chapter-nav" aria-label="${esc(t("book.chapters"))}">
          ${prev ? `<a class="prev" href="#/read/${esc(book.id)}/${esc(prev.id)}">${icon("arrowLeft", "cn-arrow")}<span><small>${esc(t("reader.prev"))}</small><strong>${esc(L(prev.title))}</strong></span></a>` : '<span aria-hidden="true"></span>'}
          ${next ? `<a class="next" href="#/read/${esc(book.id)}/${esc(next.id)}"><span><small>${esc(t("reader.next"))}</small><strong>${esc(L(next.title))}</strong></span>${icon("arrowRight", "cn-arrow")}</a>` : `<a class="next" href="#/book/${esc(book.id)}"><span><small>${esc(t("reader.backToBook"))}</small><strong>${esc(L(book.title))}</strong></span>${icon("arrowRight", "cn-arrow")}</a>`}
        </nav>
      </article>`;

    setupReadingProgress(ch._key);
  }

  let progressHandler = null, endObserver = null;
  function removeReadingProgress() {
    if (progressHandler) window.removeEventListener("scroll", progressHandler);
    progressHandler = null;
    if (endObserver) endObserver.disconnect();
    endObserver = null;
    $(".reading-progress")?.remove();
  }
  function setupReadingProgress(key) {
    const bar = document.createElement("div");
    bar.className = "reading-progress";
    bar.innerHTML = "<span></span>";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    let saveTimer, lastY = window.scrollY;
    progressHandler = () => {
      const body = $(".reading-body");
      if (!body) return;
      // Distraction-free reading: the toolbar slides away while scrolling down
      // and comes back on scroll up (or when it holds keyboard focus).
      const tb = $(".reader-toolbar");
      if (tb) {
        const y = window.scrollY;
        if (Math.abs(y - lastY) > 6) {
          tb.classList.toggle("tb-hidden", y > lastY && y > 420 && !tb.contains(document.activeElement));
          lastY = y;
        }
      }
      const rect = body.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.5;
      const pct = Math.max(0, Math.min(100, ((window.innerHeight * 0.5 - rect.top) / Math.max(total, 1)) * 100));
      bar.firstChild.style.width = `${pct}%`;
      const p = chapterProgress(key);
      if (pct > (p.pct || 0)) {
        p.pct = pct; state.progress[key] = p;
        clearTimeout(saveTimer); saveTimer = setTimeout(save, 400);
      }
      // Reaching the end of the reading text by scrolling counts as finishing the
      // chapter (a backup for browsers where the end-of-page observer doesn't run).
      if (pct >= 99 && !p.done && window.scrollY > 200) {
        p.done = true; p.pct = 100; p.doneAt = new Date().toISOString();
        state.progress[key] = p; save();
        toast(`${t("reader.complete")} ✓`);
      }
    };
    window.addEventListener("scroll", progressHandler, { passive: true });
    // Only draw the bar now. Saved progress changes only when the reader scrolls,
    // so a chapter is never marked as read just by opening it.
    const body0 = $(".reading-body");
    if (body0) bar.firstChild.style.width = "0%";
    const sentinel = $("#end-sentinel");
    if ("IntersectionObserver" in window && sentinel) {
      // Only count the chapter as finished after the reader has scrolled to the end.
      endObserver = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting) && window.scrollY > 200) {
          const p = chapterProgress(key);
          if (!p.done) {
            p.done = true; p.pct = 100; p.doneAt = new Date().toISOString();
            state.progress[key] = p; save();
            toast(`${t("reader.complete")} ✓`);
          }
        }
      });
      endObserver.observe(sentinel);
    }
  }

  // ---- Highlighting ----
  let pendingSelection = null;
  function hideHlPop() { const pop = $("#hl-pop"); if (pop) { pop.hidden = true; pop.dataset.mark = ""; } pendingSelection = null; }
  function textOffset(container, node, offset) {
    const r = document.createRange();
    r.selectNodeContents(container);
    r.setEnd(node, offset);
    return r.toString().length;
  }
  function showPop(rect, html) {
    const pop = $("#hl-pop");
    pop.innerHTML = html;
    pop.hidden = false;
    const w = pop.offsetWidth;
    const left = Math.max(8, Math.min(window.scrollX + rect.left + rect.width / 2 - w / 2, window.scrollX + document.documentElement.clientWidth - w - 8));
    const top = window.scrollY + rect.top - pop.offsetHeight - 10;
    pop.style.left = `${left}px`;
    pop.style.top = `${Math.max(window.scrollY + 70, top)}px`;
  }
  function onSelectionEnd() {
    const reader = $(".reader[data-key]");
    if (!reader) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) { if (!$("#hl-pop").dataset.mark) hideHlPop(); return; }
    const range = sel.getRangeAt(0);
    const elOf = (n) => (n.nodeType === 1 ? n : n.parentElement);
    const startP = elOf(range.startContainer)?.closest(".reading-body p[data-p]");
    const endP = elOf(range.endContainer)?.closest(".reading-body p[data-p]");
    if (!startP || startP !== endP) { hideHlPop(); return; }
    const start = textOffset(startP, range.startContainer, range.startOffset);
    const end = textOffset(startP, range.endContainer, range.endOffset);
    const raw = startP.textContent.slice(start, end);
    if (!raw.trim()) { hideHlPop(); return; }
    // Trim spaces at the edges so the saved text matches exactly.
    const lead = raw.length - raw.trimStart().length, trail = raw.length - raw.trimEnd().length;
    pendingSelection = { key: reader.dataset.key, lang: startP.closest(".reading-body").getAttribute("lang"), p: +startP.dataset.p, start: start + lead, end: end - trail, text: raw.trim() };
    $("#hl-pop").dataset.mark = "";
    showPop(range.getBoundingClientRect(), `<button type="button" data-action="hl-add">${icon("highlighter")} ${esc(t("hl.add"))}</button>`);
  }
  function addHighlight() {
    if (!pendingSelection) return;
    const s = pendingSelection;
    const overlaps = state.highlights.some((h) => h.key === s.key && h.level === state.level && h.lang === s.lang && h.p === s.p && h.start < s.end && s.start < h.end);
    if (!overlaps) {
      state.highlights.unshift({ id: `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, key: s.key, level: state.level, lang: s.lang, p: s.p, start: s.start, end: s.end, text: s.text, at: new Date().toISOString() });
      save();
      toast(t("hl.added"));
    }
    window.getSelection()?.removeAllRanges();
    hideHlPop();
    rerenderParagraph(s.key, s.p);
  }
  function rerenderParagraph(key, i) {
    const ch = findChapter(key);
    const el = $(`.reading-body p[data-p="${i}"]`);
    if (!ch || !el) return;
    const cl = chapterLang(ch);
    el.innerHTML = paragraphHtml(ch.levels[state.level][cl][i], chapterHighlights(key, state.level, cl).filter((h) => h.p === i));
  }
  function removeHighlight(id) {
    const h = state.highlights.find((x) => x.id === id);
    state.highlights = state.highlights.filter((x) => x.id !== id);
    save();
    toast(t("hl.removed"));
    hideHlPop();
    if (h && currentRoute().name === "read") rerenderParagraph(h.key, h.p);
  }

  // =====================================================================
  // Congress & Policy
  // =====================================================================
  const filters = { topic: "", status: "", congress: "", q: "", pq: "", category: "", pstate: "" };
  const openExplain = new Set();
  const openPolicy = new Set();

  const CTABS = [["bills", "tab.bills"], ["laws", "tab.laws"], ["executive", "tab.executive"], ["rules", "tab.rules"], ["courts", "tab.courts"], ["news", "tab.news"]];
  const CTAB_ICON = { bills: "draft", laws: "seal", executive: "flag", rules: "doc", courts: "gavel", news: "megaphone" };
  function kindLegend() {
    return `<ul class="kind-legend" aria-label="${esc(t("home.updatesKinds"))}">${["proposed", "law", "rule", "court", "exec", "agency"].map((k) =>
      `<li class="k-${k}">${icon(KIND_ICON[k])}${esc(t(`kind.legend.${k}`))}</li>`).join("")}</ul>`;
  }
  let currentPolicyGroup = "rules";
  async function viewCongress(view, route, alive) {
    let tab = route.tab === "policy" ? "rules" : route.tab;
    if (!CTABS.some(([id]) => id === tab)) tab = "bills";
    view.innerHTML = `
      <header class="page-head">
        <span class="eyebrow">${esc(t("nav.congress"))}</span>
        <h1>${esc(t("congress.title"))}</h1>
        <p class="lede">${esc(t("congress.sub"))}</p>
      </header>
      ${kindLegend()}
      <details class="kinds"><summary>${icon("info")} ${esc(t("kinds.toggle"))}</summary><p>${esc(t("congress.kinds"))}</p></details>
      <nav class="pill-tabs" aria-label="${esc(t("congress.title"))}">
        ${CTABS.map(([id, key]) => `<a class="tab-${id}" href="#/congress/${id}" ${id === tab ? 'aria-current="page"' : ""}>${icon(CTAB_ICON[id])}${esc(t(key))}</a>`).join("")}
      </nav>
      <div id="tab-body"><div class="skeleton"></div></div>`;
    const body = $("#tab-body");
    if (tab === "courts") return renderCourts(body);
    const dataset = { bills: "bills", laws: "bills", executive: "policy", rules: "policy", news: "news" }[tab];
    try { await loadLive(dataset); } catch { if (alive()) body.innerHTML = unavailableBox(); return; }
    if (!alive()) return;
    if (tab === "bills") renderBillList(body);
    else if (tab === "laws") renderLaws(body);
    else if (tab === "news") renderNews(body);
    else renderPolicyList(body, tab);
  }
  function renderLaws(body) {
    const d = data.bills;
    const laws = d.bills.filter((b) => ["signed_into_law", "became_law"].includes(b.status.status))
      .sort((a, b) => (b.latest_action.date || "").localeCompare(a.latest_action.date || ""));
    body.innerHTML = `${freshnessLine("bills", d)}
      <aside class="callout info"><p>${esc(t("laws.intro"))}</p></aside>
      <div class="grid" style="gap:1rem">${laws.length ? laws.map(billCard).join("") : `<div class="empty"><p>${esc(t("laws.none"))}</p></div>`}</div>
      <p class="tiny muted" style="margin-top:1.5rem">${esc(t("congress.source"))}</p>`;
  }
  function renderNews(body) {
    const d = data.news;
    body.innerHTML = `${freshnessLine("news", d)}
      <aside class="callout info"><p>${esc(t("news.intro"))}</p></aside>
      ${state.lang !== "en" ? `<p class="lang-note">${esc(t("news.official"))}</p>` : ""}
      <div class="grid" style="gap:1rem">${d.items.length ? d.items.map((n) => `<article class="card k-agency">
        <div class="card-meta">${kindTag("agency", n.feed === "alert" ? t("dn.alert") : t("brief.pressRelease"))}<span>${esc(agencyName(n.source))}</span><span>${esc(t("brief.published", { date: fmtDate(n.published) }))}</span></div>
        <h3 lang="en">${esc(n.title)}</h3>
        ${n.summary ? `<p class="small" lang="en">${esc(n.summary)}</p>` : ""}
        <div class="card-actions">${ext(n.url, t("common.readMore"), "btn small primary")}</div>
      </article>`).join("") : `<div class="empty"><p>${esc(d.refreshing ? t("common.checking") : t("news.none"))}</p></div>`}</div>`;
  }

  // ---- Daily Immigration News ----
  function storyCard(s) {
    const [date] = [s.edition];
    const slug = s.id.slice(date.length + 1);
    const kind = kindOfEvent(s.event_kind);
    return `<article class="card brief-card story-card k-${kind}">
      <div class="card-meta">${kindTag(kind, t(`ek.${s.event_kind}`))}<span class="badge ok">${icon("check")} ${esc(t("dn.verifiedBadge"))}</span></div>
      <h3><a class="stretched" href="#/news/${esc(date)}/${esc(slug)}">${esc(L(s.headline))}</a></h3>
      <div class="card-meta"><span>${esc(s.primary_source.publisher)}</span><span>${esc(t("dn.published", { date: fmtDate(s.primary_source.published) }))}</span></div>
      <p class="simple-summary">${esc(truncate(L(s.what_happened), 230))}</p>
      <p class="tiny muted">${esc(t("dn.verifiedOn", { date: fmtDate(s.review.checked_on) }))}</p>
      <div class="card-actions"><a class="btn small primary" href="#/news/${esc(date)}/${esc(slug)}">${esc(t("dn.read"))}</a>${ext(s.primary_source.url, t("common.officialSource"))}</div>
    </article>`;
  }
  async function viewNewsArchive(view, route, alive) {
    view.innerHTML = `<div class="skeleton"></div>`;
    let d;
    try { d = await loadLive("daily-news"); } catch { view.innerHTML = `<div class="empty"><p>${esc(t("common.unavailable"))}</p></div>`; return; }
    if (!alive()) return;
    const editions = d.editions.filter((e) => e.stories.length && (!route.date || e.date === route.date));
    view.innerHTML = `${route.date ? `<a class="crumb" href="#/news">${icon("arrowLeft")} ${esc(t("dn.backArchive"))}</a>` : ""}
      <header class="masthead">
        <span class="mh-kicker">${esc(t("dn.title"))}</span>
        <h1>${esc(route.date ? t("dn.edition", { date: fmtDate(route.date) }) : t("dn.archive"))}</h1>
        <p class="mh-sub">${esc(t("dn.archiveSub"))}</p>
      </header>
      ${kindLegend()}
      ${editions.length ? editions.map((e) => `<section class="edition" aria-label="${esc(t("dn.edition", { date: fmtDate(e.date) }))}">
        <div class="edition-head"><h2><a href="#/news/${esc(e.date)}">${esc(t("dn.edition", { date: fmtDate(e.date) }))}</a></h2>
        <p class="small muted">${esc(t("dn.count", { n: e.stories.length, target: e.target }))}${e.not_verified_count ? ` · ${esc(t("dn.notVerified", { n: e.not_verified_count }))}` : ""}</p></div>
        ${e.note && e.stories.length < e.target ? `<p class="small edition-note">${esc(L(e.note))}</p>` : ""}
        <div class="news-grid">${e.stories.map(storyCard).join("")}</div></section>`).join("")
      : `<div class="empty"><p>${esc(t("dn.empty"))}</p></div>`}`;
  }
  async function viewStory(view, route, alive) {
    view.innerHTML = `<div class="skeleton"></div>`;
    let d;
    try { d = await loadLive("daily-news"); } catch { view.innerHTML = `<div class="empty"><p>${esc(t("common.unavailable"))}</p></div>`; return; }
    if (!alive()) return;
    const edition = d.editions.find((e) => e.date === route.date);
    const s = edition && edition.stories.find((x) => x.id === `${route.date}-${route.slug}`);
    if (!s) { view.innerHTML = `<div class="empty"><h3>${esc(t("dn.notFound"))}</h3><p><a href="#/news">${esc(t("dn.backArchive"))}</a></p></div>`; return; }
    const sec = (n, title, body) => `<section class="ex-section"><h2><span class="ex-num">${n}</span>${esc(title)}</h2>${body}</section>`;
    const p = (x) => `<p>${esc(L(x))}</p>`;
    const sources = s.sources.map((x) => `<li><a href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener noreferrer" lang="en">${esc(x.title)}<span class="sr-only"> ${esc(t("common.newTab"))}</span></a>
      <span class="tiny muted"> · ${esc(x.publisher || "")} · ${esc(t(`dn.kind.${x.kind}`))}${x.published ? ` · ${esc(t("dn.published", { date: fmtDate(x.published) }))}` : ""}</span></li>`).join("");
    const kind = kindOfEvent(s.event_kind);
    view.innerHTML = `<a class="crumb" href="#/news/${esc(s.edition)}">${icon("arrowLeft")} ${esc(t("dn.edition", { date: fmtDate(s.edition) }))}</a>
      <article class="explainer article k-${kind}">
      <span class="eyebrow">${esc(s.primary_source.publisher)} · ${esc(t("dn.published", { date: fmtDate(s.primary_source.published) }))}</span>
      <h1>${esc(L(s.headline))}</h1>
      ${langNote(s.headline)}
      <div class="card-meta">${kindTag(kind, t(`ek.${s.event_kind}`))}<span class="badge ok">${icon("check")} ${esc(t("dn.verifiedBadge"))} · ${esc(fmtDate(s.review.checked_on))}</span></div>
      <div class="card-actions">${ext(s.primary_source.url, t("dn.source"), "btn small primary")}</div>
      ${sec(1, t("dn.s1"), p(s.what_happened))}
      ${sec(2, t("dn.s2"), p(s.why_it_matters))}
      ${sec(3, t("dn.s3"), p(s.who_affected))}
      ${sec(4, t("dn.s4"), p(s.background))}
      ${sec(5, t("dn.s5"), `<p><strong>${esc(t(`ek.${s.event_kind}`))}.</strong> ${esc(L(s.status_note))}</p>`)}
      ${sec(6, t("dn.s6"), `<ul class="sources">${sources}</ul><p class="tiny muted" style="margin-top:.75rem">${esc(t("dn.checked", { date: fmtDate(s.review.checked_on) }))}</p>`)}
      <p class="ex-disclaimer" role="note">${esc(t("ex.disclaimer"))}</p>
    </article>`;
  }

  function renderBillList(body) {
    const d = data.bills;
    const bills = d.bills;
    const statuses = [...new Set(bills.map((b) => b.status.status))];
    const congresses = [...new Set(bills.map((b) => b.congress))].sort((a, b) => b - a);
    const topics = [...new Set(bills.flatMap((b) => b.topics))];
    const compact = filters.q.trim().toLowerCase().replace(/[.\s]/g, "");
    const words = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const shown = bills.filter((b) =>
      (!filters.topic || b.topics.includes(filters.topic)) &&
      (!filters.status || b.status.status === filters.status) &&
      (!filters.congress || String(b.congress) === filters.congress) &&
      (!words.length || b.label.toLowerCase().replace(/[.\s]/g, "") === compact ||
        words.every((w) => `${b.label} ${b.title} ${b.explain ? L(b.explain.what) : ""} ${b.sponsors.map((s) => s.name).join(" ")}`.toLowerCase().includes(w))))
      .sort((a, b) => (b.latest_action.date || "").localeCompare(a.latest_action.date || ""));

    const opt = (v, label, cur) => `<option value="${esc(v)}" ${String(cur) === String(v) ? "selected" : ""}>${esc(label)}</option>`;
    body.innerHTML = `
      ${freshnessLine("bills", d)}
      ${bills.length ? `<p class="small muted">${esc(explainedCount(bills))}</p>` : ""}
      ${bills.length ? `<p class="small muted">${esc(t("congress.watchlist", { n: bills.filter((b) => b.curated).length }))}
        ${esc(d.discovery === "congress.gov" ? t("congress.discovered") : t("congress.keyHint"))}</p>` : ""}
      <form class="filters" data-form="bills" onsubmit="return false">
        <div class="field"><label for="f-q">${esc(t("filter.search"))}</label><input id="f-q" type="search" name="q" value="${esc(filters.q)}" placeholder="${esc(t("filter.searchBills"))}"></div>
        <div class="field"><label for="f-topic">${esc(t("filter.topic"))}</label><select id="f-topic" name="topic">${opt("", t("common.allTopics"), filters.topic)}${topics.map((x) => opt(x, topicLabel(x), filters.topic)).join("")}</select></div>
        <div class="field"><label for="f-status">${esc(t("filter.status"))}</label><select id="f-status" name="status">${opt("", t("common.all"), filters.status)}${statuses.map((x) => opt(x, t(`status.${x}`), filters.status)).join("")}</select></div>
        <div class="field"><label for="f-congress">${esc(t("filter.session"))}</label><select id="f-congress" name="congress">${opt("", t("common.all"), filters.congress)}${congresses.map((x) => opt(x, congressLabel(x), filters.congress)).join("")}</select></div>
      </form>
      <p class="tiny muted" aria-live="polite">${esc(t("search.results", { n: shown.length }))}</p>
      <div class="grid" style="gap:1rem">${shown.length ? shown.map(billCard).join("") : `<div class="empty"><p>${esc(bills.length ? t("filter.none") : (d.refreshing ? t("common.checking") : t("common.neverFetched")))}</p></div>`}</div>
      <p class="tiny muted" style="margin-top:1.5rem">${esc(t("congress.source"))}</p>`;
  }

  // ---- Explanation library: shared pieces ----
  // An explanation is shown when its content was checked: "verified", or "status_unconfirmed"
  // (content checked, current legal status not confirmed; shown with a warning).
  const verified = (item) => item && ["verified", "status_unconfirmed"].includes(item.review_status) && item.explanation;
  const unconfirmed = (item) => item && item.review_status === "status_unconfirmed";
  function legalKindChip(ex) { return ex ? kindTag(kindOfLegal(ex.legal_kind), t(`lk.${ex.legal_kind}`)) : ""; }
  // The label for an item, by state: no file / written but unchecked / legal status unconfirmed.
  function statusChip(item) {
    if (unconfirmed(item)) return `<span class="badge warn">${icon("alert")} ${esc(t("ex.unconfirmed"))}</span>`;
    if (verified(item)) return "";
    return `<span class="badge neutral">${esc(t(item && item.review_status === "awaiting_review" ? "ex.awaiting" : "ex.notWritten"))}</span>`;
  }
  function missingCallout(item) {
    const key = item && item.review_status === "awaiting_review" ? "ex.awaiting" : "ex.notWritten";
    return `<aside class="callout warn" role="note"><h3>${esc(t(key))}</h3><p>${esc(t(key + "Body"))}</p></aside>`;
  }
  function explainedCount(list) {
    const n = (s) => list.filter((x) => x.review_status === s).length;
    return t("ex.explainedCount", { a: list.filter(verified).length, b: list.length, u: n("status_unconfirmed"), n: n("not_written"), w: n("awaiting_review") });
  }
  function unconfirmedBanner(ex) {
    const c = ex.legal_status_check || {};
    return `<aside class="callout warn legal-unconfirmed" role="note">
      <h3>${icon("alert")} ${esc(t("ex.unconfirmedTitle"))}</h3>
      <p>${esc(t("ex.unconfirmedBody"))}</p>
      ${c.uncertain ? `<p><strong>${esc(t("ex.uncertain"))}:</strong> ${esc(L(c.uncertain))}</p>` : ""}
      ${c.needed ? `<p><strong>${esc(t("ex.needed"))}:</strong> ${esc(L(c.needed))}</p>` : ""}
      ${c.records_through ? `<p class="small">${esc(t("ex.recordsThrough", { date: fmtDate(c.records_through), checked: fmtDate(c.checked_on) }))}</p>` : ""}
    </aside>`;
  }
  function checkedNote(ex) {
    const c = ex.legal_status_check;
    const h = ex.human_legal_review;
    return `<p class="tiny muted" style="margin-top:.75rem">${esc(t("ex.checked", { date: fmtDate(ex.review.checked_on) }))}</p>
      ${c && c.result !== "unconfirmed" ? `<p class="tiny muted">${esc(t("ex.statusChecked", { checked: fmtDate(c.checked_on), date: fmtDate(c.records_through) }))}</p>` : ""}
      <p class="tiny muted">${esc(t("ex.aiCheck"))}</p>
      ${h ? `<p class="tiny muted">${esc(t("ex.humanReview", { who: h.reviewer, qual: h.qualification, date: fmtDate(h.date) }))}</p>` : ""}`;
  }
  function firstSentences(text, n = 2) {
    const parts = String(text || "").match(/[^.!?]+[.!?]+(\s|$)/g) || [text || ""];
    return parts.slice(0, n).join("").trim();
  }
  function explainerSections(ex, opts) {
    const sec = (n, title, inner, cls = "") => `<section class="ex-section ${cls}" aria-labelledby="ex-s${n}">
        <h2 id="ex-s${n}"><span class="ex-num" aria-hidden="true">${n}</span>${esc(title)}</h2>${inner}</section>`;
    const changes = (L(ex.what_changes) || []).map((c) => `<li>${esc(c)}</li>`).join("");
    const done = ["enacted_law", "final_rule", "interim_final_rule"].includes(ex.legal_kind);
    const sources = (ex.sources || []).map((s) => `<li><a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer" lang="en">${esc(s.title)}</a>
        <div class="muted small" lang="en">${esc(s.publisher || "")}</div>
        <div class="tiny muted">${[s.published ? t("reader.published", { date: fmtDate(s.published) }) : "", s.accessed ? t("reader.accessed", { date: fmtDate(s.accessed) }) : ""].filter(Boolean).map(esc).join(" · ")}</div></li>`).join("");
    const lsc = ex.legal_status_check;
    const isUnconfirmed = lsc && lsc.result === "unconfirmed";
    return `
      ${isUnconfirmed ? unconfirmedBanner(ex) : ""}
      ${ex.time_sensitive_note ? `<details class="ts-banner" role="note"><summary>${icon("alert")} <span><strong>${esc(t("reader.timeSensitive"))}.</strong> ${esc(t("ts.short"))} <u>${esc(t("ts.show"))}</u></span></summary><p>${esc(L(ex.time_sensitive_note))}</p></details>` : ""}
      ${sec(1, t("ex.s1"), `<p>${esc(L(ex.what_happened))}</p>`)}
      ${opts.isBill && ex.why_introduced ? `<aside class="callout"><h3>${esc(t("ex.whyIntroduced"))}</h3><p>${esc(L(ex.why_introduced))}</p></aside>` : ""}
      ${sec(2, t("ex.s2"), `<p class="ex-simple">${esc(L(ex.simple_terms))}</p>`, "ex-highlight")}
      ${sec(3, t("ex.s3"), ex.before ? `<p>${esc(L(ex.before))}</p>` : `<p class="muted">${esc(t("ex.beforeUnknown"))}</p>`)}
      ${sec(4, done ? t("ex.s4done") : t("ex.s4"), `<ul class="ex-changes">${changes}</ul>`)}
      ${sec(5, t("ex.s5"), `<p>${esc(L(ex.who_affected))}</p>`)}
      ${sec(6, t("ex.s6"), `${isUnconfirmed ? `<p><span class="badge warn">${icon("alert")} ${esc(t("ex.unconfirmed"))}</span></p>` : ""}<p>${esc(L(ex.status))}</p>${lsc ? `<p class="small"><strong>${esc(t("ex.statusCheck", { summary: "" }).trim())}</strong> ${esc(L(lsc.summary))}</p>` : ""}${opts.liveStatus || ""}`)}
      ${sec(7, t("ex.s7"), `<p>${esc(L(ex.why_it_matters))}</p>`)}
      ${sec(8, t("ex.s8"), `<ul class="sources">${sources}</ul>${checkedNote(ex)}`)}
      <p class="ex-disclaimer" role="note">${esc(t("ex.disclaimer"))}</p>`;
  }
  function itemNav(list, index, hrefOf, labelOf) {
    const prev = list[index - 1], next = list[index + 1];
    return `<nav class="chapter-nav" aria-label="${esc(t("ex.next"))}">
      ${prev ? `<a class="prev" href="${hrefOf(prev)}">${icon("arrowLeft", "cn-arrow")}<span><small>${esc(t("ex.prev"))}</small><strong>${esc(labelOf(prev))}</strong></span></a>` : '<span aria-hidden="true"></span>'}
      ${next ? `<a class="next" href="${hrefOf(next)}"><span><small>${esc(t("ex.next"))}</small><strong>${esc(labelOf(next))}</strong></span>${icon("arrowRight", "cn-arrow")}</a>` : '<span aria-hidden="true"></span>'}
    </nav>`;
  }

  function billCard(b) {
    const ex = verified(b) ? b.explanation : null;
    const kind = kindOfBill(b);
    return `<article class="card bill-card ex-card k-${kind}" id="bill-${esc(b.key)}">
      <div class="card-meta">${ex ? legalKindChip(ex) : kindTag(kind, kind === "law" ? t("lk.enacted_law") : t("lk.bill"))}<span class="bill-num">${esc(b.label)}</span>${statusBadge(b.status.status)}</div>
      <h3>${esc(ex ? L(ex.headline) : b.title)}</h3>
      ${ex ? `<p class="official-title" lang="en">${esc(t("ex.officialTitle"))}: ${esc(b.title)}</p>` : (state.lang !== "en" ? `<p class="lang-note">${esc(t("bill.officialTitle"))}</p>` : "")}
      ${stepper(b)}
      ${ex ? `${unconfirmed(b) ? `<p>${statusChip(b)}</p>` : ""}<p class="ex-lead">${esc(firstSentences(L(ex.simple_terms)))}</p>` : `<p>${statusChip(b)}</p>`}
      <div class="card-meta">
        <span>${esc(t("bill.introduced"))}: ${esc(fmtDate(b.introduced))}</span>
        <span>${esc(t("bill.sponsor"))}: ${esc(b.sponsors[0]?.name || "—")}</span>
        <span>${esc(t("bill.lastAction"))}: ${esc(fmtDate(b.latest_action.date))}</span>
      </div>
      <div class="card-actions">
        <a class="btn small primary" href="#/bill/${esc(b.key)}">${esc(ex ? t("ex.read") : t("bill.details"))} ${icon("arrowRight")}</a>
        ${ext(b.congress_gov_url, t("bill.congressGov"))}
        ${bookmarkButton("bill", b.key, `${b.label} — ${b.title}`)}
      </div>
    </article>`;
  }

  function lawInfo(b) {
    const law = b.laws[0];
    const entry = b.timeline.find((a) => /^Became Public Law/.test(a.text));
    return { law: law ? `${law.type} ${law.number}` : "", date: entry?.date };
  }
  function nextStepText(b) {
    const st = b.status.status;
    const end = fmtDate(b.status.congress_end_date);
    if (st === "signed_into_law" || st === "became_law") return t("next.law");
    if (st === "in_committee") return t("next.introduced", { end });
    return t(`next.${st}`, { end });
  }
  function explainPanel(b) {
    const st = b.status.status;
    const isLaw = st === "signed_into_law" || st === "became_law";
    const li = lawInfo(b);
    const q5 = isLaw
      ? (li.date ? t("bill.lawYes", { law: li.law, date: fmtDate(li.date) }) : t("bill.lawYesNoDate", { law: li.law }))
      : `${t("bill.lawNo", { stage: t(`status.${st}`) })}${["passed_house", "passed_senate", "passed_both"].includes(st) ? " " + t("bill.lawOneChamber") : ""}`;
    const q = (n, title, inner) => `<div class="explain-q"><h4><span>${n}</span>${esc(title)}</h4>${inner}</div>`;
    const ex = b.explain;
    const crs = b.crs_summary;
    if (!ex) {
      const crsBlock = crs ? `<div class="explain-q"><h4>${esc(t("bill.crs"))}</h4>
        <p class="tiny muted">${esc(t("bill.crsVersion", { v: crs.version, date: fmtDate(crs.date) }))}${state.lang !== "en" ? " · " + esc(t("common.englishOnly")) : ""}</p>
        <div class="official-text" lang="en">${esc(truncate(crs.text, 1800))}</div></div>` : "";
      return `<div class="explain"><p class="small">${esc(t("bill.noExplain"))}</p>
        ${q(5, t("bill.q5"), `<p>${esc(q5)}</p>`)}${q(6, t("bill.q6"), `<p>${esc(nextStepText(b))}</p>`)}${crsBlock}</div>`;
    }
    const impacts = b.impacts ? L(b.impacts) : null;
    return `<div class="explain">
      ${q(1, t("bill.q1"), `<p>${esc(L(ex.what))}</p>`)}
      ${q(2, t("bill.q2"), `<p>${esc(L(ex.why))}</p>`)}
      ${q(3, t("bill.q3"), `<p>${esc(L(ex.who))}</p>${Array.isArray(impacts) && impacts.length ? `<p class="tiny muted" style="margin:.5rem 0 .25rem">${esc(isLaw ? t("bill.impactsLaw") : t("bill.impacts"))}</p><ul>${impacts.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}`)}
      ${q(4, isLaw ? t("bill.q4law") : t("bill.q4"), `<p>${esc(L(ex.change))}</p>`)}
      ${q(5, t("bill.q5"), `<p>${esc(q5)}</p>`)}
      ${q(6, t("bill.q6"), `<p>${esc(nextStepText(b))}</p>`)}
      ${b.explained_from ? `<p class="tiny muted">${esc(t("bill.explainedFrom", { src: b.explained_from }))}</p>` : ""}
    </div>`;
  }

  async function viewBill(view, route, alive) {
    let d;
    try { d = await loadLive("bills"); } catch { view.innerHTML = unavailableBox(); return; }
    if (!alive()) return;
    const list = [...d.bills].sort((a, b) => (b.latest_action.date || "").localeCompare(a.latest_action.date || ""));
    const idx = list.findIndex((x) => x.key === route.key);
    const b = list[idx];
    if (!b) {
      view.innerHTML = `<a class="crumb" href="#/congress">${icon("arrowLeft")} ${esc(t("ex.backBills"))}</a>
        <div class="empty" style="margin-top:1rem"><h3>${esc(t("bill.notFound"))}</h3>${d.refreshing ? `<p>${esc(t("common.checking"))}</p>` : ""}</div>`;
      return;
    }
    const ex = verified(b) ? b.explanation : null;
    const st = b.status.status;
    const isLaw = st === "signed_into_law" || st === "became_law";
    const li = lawInfo(b);
    const q5 = isLaw
      ? (li.date ? t("bill.lawYes", { law: li.law, date: fmtDate(li.date) }) : t("bill.lawYesNoDate", { law: li.law }))
      : `${t("bill.lawNo", { stage: t(`status.${st}`) })}${["passed_house", "passed_senate", "passed_both"].includes(st) ? " " + t("bill.lawOneChamber") : ""}`;
    const live = `<div class="ex-live"><h3>${esc(t("ex.liveStatus"))}</h3>${stepper(b)}
      <p><strong>${esc(q5)}</strong></p>
      <p class="small"><strong>${esc(t("bill.lastAction"))} (${esc(fmtDate(b.latest_action.date))}):</strong> <span lang="en">${esc(b.latest_action.text)}</span></p>
      <p class="small">${esc(t("bill.q6"))} ${esc(nextStepText(b))}</p>
      <p class="tiny muted">${esc(t("fresh.lastVerified", { when: fmtDateTime(d.fetched_at) }))}</p></div>`;
    const crs = b.crs_summary ? `<details class="official-box"><summary>${esc(t("ex.official"))}</summary>
        <p class="tiny muted">${esc(t("bill.crsVersion", { v: b.crs_summary.version, date: fmtDate(b.crs_summary.date) }))}</p>
        <div class="official-text" lang="en">${esc(b.crs_summary.text)}</div></details>` : "";
    view.innerHTML = `
      <a class="crumb" href="#/congress/${isLaw ? "laws" : "bills"}">${icon("arrowLeft")} ${esc(t("ex.backBills"))}</a>
      <article class="reader explainer article k-${kindOfBill(b)}" style="margin-top:1rem">
        <span class="eyebrow">${esc(b.label)} · ${esc(congressLabel(b.congress))}</span>
        <h1>${esc(ex ? L(ex.headline) : b.title)}</h1>
        ${ex ? langNote(ex.headline) : ""}
        <p class="official-title" lang="en">${esc(t("ex.officialTitle"))}: ${esc(b.title)}</p>
        <div class="card-meta">${ex ? legalKindChip(ex) : kindTag(kindOfBill(b), isLaw ? t("lk.enacted_law") : t("lk.bill"))}${statusBadge(st)}</div>
        <div class="reader-meta">
          <span>${esc(t("bill.introduced"))}: ${esc(fmtDate(b.introduced))}</span>
          <span>${esc(t("bill.sponsor"))}: ${esc(b.sponsors.map((s) => s.name).join(", ") || "—")}</span>
          <span>${esc(t("bill.cosponsors", { n: b.cosponsor_count }))}</span>
        </div>
        <div class="card-actions" style="margin-bottom:1.5rem">
          ${ext(b.congress_gov_url, t("bill.congressGov"), "btn small primary")}
          ${bookmarkButton("bill", b.key, `${b.label} — ${b.title}`)}
        </div>
        ${ex ? explainerSections(ex, { isBill: true, liveStatus: live })
             : `${missingCallout(b)}${live}`}
        ${crs}
        <section class="section"><h2>${esc(t("bill.timeline"))}</h2>
          ${state.lang !== "en" ? `<p class="lang-note">${esc(t("common.englishOnly"))}</p>` : ""}
          <ol class="timeline" lang="en">${b.timeline.map((a) => `<li><time datetime="${esc(a.date)}">${esc(fmtDate(a.date))}</time>${esc(a.text)}</li>`).join("")}</ol>
        </section>
        ${itemNav(list, idx, (x) => `#/bill/${esc(x.key)}`, (x) => `${x.label} — ${verified(x) ? L(x.explanation.headline) : x.title}`)}
      </article>`;
  }

  function policyStateLabel(d) {
    return {
      proposed: t("pstate.proposed"), scheduled: t("pstate.scheduled", { date: fmtDate(d.effective_on) }),
      took_effect: t("pstate.took_effect", { date: fmtDate(d.effective_on) }), final_rule: t("pstate.final_rule"),
      notice: t("pstate.notice"), presidential: t("pstate.presidential"),
    }[d.state] || d.doc_type;
  }
  function policyStateBadge(d) {
    const cls = { proposed: "warn", scheduled: "info", took_effect: "neutral", final_rule: "neutral", notice: "neutral", presidential: "info" }[d.state] || "neutral";
    return `<span class="badge ${cls}">${esc(policyStateLabel(d))}</span>`;
  }
  function renderPolicyList(body, group = currentPolicyGroup) {
    currentPolicyGroup = group;
    const d = data.policy;
    const inGroup = (x) => group === "executive" ? x.category === "executive" : x.category !== "executive";
    const docs = d.documents.filter(inGroup);
    const types = [...new Set(docs.map((x) => x.doc_type))];
    const states = [...new Set(docs.map((x) => x.state))];
    const words = filters.pq.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const shown = docs.filter((x) =>
      (!filters.category || x.doc_type === filters.category) &&
      (!filters.pstate || x.state === filters.pstate) &&
      (!words.length || words.every((w) => `${x.title} ${x.abstract} ${agencyList(x.agencies)} ${x.agencies.join(" ")}`.toLowerCase().includes(w))));
    const opt = (v, label, cur) => `<option value="${esc(v)}" ${cur === v ? "selected" : ""}>${esc(label)}</option>`;
    const stateName = (s) => (s === "scheduled" || s === "took_effect") ? t(`pstate.f.${s}`) : t(`pstate.${s}`);
    if (filters.category && !types.includes(filters.category)) filters.category = "";
    body.innerHTML = `
      ${freshnessLine("policy", d)}
      <aside class="callout info"><p>${esc(t(group === "executive" ? "exec.intro" : "rules.intro"))}</p></aside>
      <p class="small muted">${esc(explainedCount(docs))}</p>
      <aside class="callout warn" role="note"><p>${esc(t("policy.caveat"))}</p></aside>
      <form class="filters" data-form="policy" onsubmit="return false">
        <div class="field"><label for="p-q">${esc(t("filter.search"))}</label><input id="p-q" type="search" name="pq" value="${esc(filters.pq)}"></div>
        ${types.length > 1 ? `<div class="field"><label for="p-cat">${esc(t("filter.category"))}</label><select id="p-cat" name="category">${opt("", t("common.all"), filters.category)}${types.map((c) => opt(c, docTypeLabel(c), filters.category)).join("")}</select></div>` : ""}
        ${states.length > 1 ? `<div class="field"><label for="p-state">${esc(t("filter.state"))}</label><select id="p-state" name="pstate">${opt("", t("common.all"), filters.pstate)}${states.map((s) => opt(s, stateName(s), filters.pstate)).join("")}</select></div>` : ""}
      </form>
      <p class="tiny muted" aria-live="polite">${esc(t("search.results", { n: shown.length }))}</p>
      <div class="grid" style="gap:1rem">${shown.length ? shown.map(policyCard).join("") : `<div class="empty"><p>${esc(docs.length ? t("filter.noneDocs") : (d.refreshing ? t("common.checking") : t("common.neverFetched")))}</p></div>`}</div>`;
  }
  function policyCard(doc) {
    const ex = verified(doc) ? doc.explanation : null;
    const kind = kindOfDoc(doc);
    return `<article class="card ex-card k-${kind}" id="policy-${esc(doc.id)}">
      <div class="card-meta">${ex ? legalKindChip(ex) : kindTag(kind, docTypeLabel(doc.doc_type))}${policyStateBadge(doc)}
        ${doc.comments_open ? `<span class="badge info">${esc(t("pstate.commentsOpen", { date: fmtDate(doc.comments_close_on) }))}</span>` : ""}</div>
      <h3>${esc(ex ? L(ex.headline) : doc.title)}</h3>
      ${ex ? `<p class="official-title" lang="en">${esc(t("ex.officialTitle"))}: ${esc(doc.title)}</p>` : ""}
      <div class="card-meta"><span>${esc(agencyList(doc.agencies))}</span><span>${esc(t("brief.published", { date: fmtDate(doc.publication_date) }))}</span></div>
      ${ex ? `${unconfirmed(doc) ? `<p>${statusChip(doc)}</p>` : ""}<p class="ex-lead">${esc(firstSentences(L(ex.simple_terms)))}</p>`
           : `<p>${statusChip(doc)}</p><p class="simple-summary"><strong>${esc(t("about.doc"))}:</strong> ${esc(plainPolicy(doc))}</p>`}
      <div class="card-actions">
        <a class="btn small primary" href="#/policy/${esc(doc.id)}">${esc(ex ? t("ex.read") : t("bill.details"))} ${icon("arrowRight")}</a>
        ${ext(doc.url, t("fr.button"))}
        ${bookmarkButton("policy", doc.id, doc.title)}
      </div>
    </article>`;
  }
  function policyQA(doc) {
    const q = (n, title, inner) => `<div class="explain-q"><h4><span>${n}</span>${esc(title)}</h4>${inner}</div>`;
    const when = doc.signing_date && doc.category === "executive"
      ? `${t("policy.a2sign", { date: fmtDate(doc.signing_date) })} ${t("policy.a2pub", { date: fmtDate(doc.publication_date) })}`
      : t("policy.a2pub", { date: fmtDate(doc.publication_date) });
    const datesText = doc.dates_text ? `<p class="small">${esc(t("policy.a6dates", { text: "" }))}</p><div class="official-text" lang="en">${esc(doc.dates_text)}</div>` : "";
    return `<div class="explain">
      ${doc.explanation ? "" : autoNote(doc.auto, doc.fetched_at)}
      ${q(1, t("pq.q1"), `<p>${esc(t("policy.a1", { agency: agencyList(doc.agencies), type: docTypeLabel(doc.doc_type).toLowerCase() }))}</p>${doc.abstract ? `<p class="small">${esc(t("policy.a4"))}</p><div class="official-text" lang="en">${esc(doc.abstract)}</div>` : `<p class="small">${esc(t("policy.a4none"))}</p>`}`)}
      ${q(2, t("pq.q2"), `<p>${esc(plainPolicy(doc))}</p>`)}
      ${q(3, t("pq.q3"), `<p>${esc(t("policy.a5"))}</p>`)}
      ${q(4, t("pq.q4"), `<p>${esc(activeText(doc))}</p>${datesText}`)}
      ${q(5, t("pq.q5"), `<p>${esc(when)}</p>`)}
      ${q(6, t("pq.q6"), `<p>${ext(doc.url, "federalregister.gov", "btn small primary")}${doc.pdf_url ? " " + ext(doc.pdf_url, "PDF") : ""}</p>`)}
    </div>`;
  }
  async function viewPolicy(view, route, alive) {
    let d;
    try { d = await loadLive("policy"); } catch { view.innerHTML = unavailableBox(); return; }
    if (!alive()) return;
    const doc = d.documents.find((x) => x.id === route.id);
    if (!doc) {
      view.innerHTML = `<a class="crumb" href="#/congress/rules">${icon("arrowLeft")} ${esc(t("ex.backPolicy"))}</a>
        <div class="empty" style="margin-top:1rem"><h3>${esc(t("policy.notFound"))}</h3></div>`;
      return;
    }
    const group = doc.category === "executive" ? "executive" : "rules";
    const list = d.documents.filter((x) => (x.category === "executive") === (group === "executive"));
    const idx = list.findIndex((x) => x.id === doc.id);
    const ex = verified(doc) ? doc.explanation : null;
    const live = `<div class="ex-live"><h3>${esc(t("ex.liveStatus"))}</h3>
      <p>${policyStateBadge(doc)} ${doc.comments_open ? `<span class="badge info">${esc(t("pstate.commentsOpen", { date: fmtDate(doc.comments_close_on) }))}</span>` : ""}</p>
      <p class="small">${esc(activeText(doc))}</p>
      ${doc.dates_text ? `<div class="official-text" lang="en">${esc(doc.dates_text)}</div>` : ""}
      <p class="tiny muted">${esc(t("fresh.lastVerified", { when: fmtDateTime(d.fetched_at) }))}</p></div>`;
    view.innerHTML = `
      <a class="crumb" href="#/congress/${group}">${icon("arrowLeft")} ${esc(t("ex.backPolicy"))}</a>
      <article class="reader explainer article k-${kindOfDoc(doc)}" style="margin-top:1rem">
        <span class="eyebrow">${esc(agencyList(doc.agencies))} · ${esc(t("brief.published", { date: fmtDate(doc.publication_date) }))}</span>
        <h1>${esc(ex ? L(ex.headline) : doc.title)}</h1>
        ${ex ? langNote(ex.headline) : ""}
        <p class="official-title" lang="en">${esc(t("ex.officialTitle"))}: ${esc(doc.title)} (FR Doc. ${esc(doc.id)})</p>
        <div class="card-meta">${ex ? legalKindChip(ex) : kindTag(kindOfDoc(doc), docTypeLabel(doc.doc_type))}${policyStateBadge(doc)}</div>
        <div class="card-actions" style="margin-bottom:1.5rem">${ext(doc.url, t("fr.button"), "btn small primary")}${bookmarkButton("policy", doc.id, doc.title)}</div>
        ${ex ? explainerSections(ex, { isBill: false, liveStatus: live })
             : `${missingCallout(doc)}
                <p class="simple-summary"><strong>${esc(t("about.doc"))}:</strong> ${esc(plainPolicy(doc))}</p>${live}`}
        ${doc.abstract ? `<details class="official-box"><summary>${esc(t("ex.official"))}</summary><div class="official-text" lang="en">${esc(doc.abstract)}</div></details>` : ""}
        <aside class="callout warn" role="note"><p>${esc(t("policy.caveat"))}</p></aside>
        ${itemNav(list, idx, (x) => `#/policy/${esc(x.id)}`, (x) => verified(x) ? L(x.explanation.headline) : x.title)}
      </article>`;
  }

  function renderCourts(body) {
    const link = (url, title, desc) => `<a class="card clickable k-court" href="${esc(url)}" target="_blank" rel="noopener noreferrer">
      <h3>${esc(title)}</h3><p class="small muted" style="margin:0">${esc(desc)}</p><p class="tiny muted" style="margin:.4rem 0 0">${esc(url.replace("https://", ""))} ↗</p></a>`;
    body.innerHTML = `
      <h2>${esc(t("courts.title"))}</h2>
      <p style="max-width:66ch">${esc(t("courts.body"))}</p>
      <div class="grid grid-3">
        ${link("https://www.supremecourt.gov/opinions/opinions.aspx", t("courts.scotus"), t("courts.scotusD"))}
        ${link("https://www.justice.gov/eoir/ag-bia-decisions", t("courts.bia"), t("courts.biaD"))}
        ${link("https://www.uscourts.gov/about-federal-courts", t("courts.uscourts"), t("courts.uscourtsD"))}
      </div>`;
  }

  // =====================================================================
  // Feature data: process catalog, glossary, verified disruptions
  // (static/data/*.json; all wording is in static/i18n/<lang>.json)
  // =====================================================================
  const feat = { processes: null, glossary: null, disruptions: null, byId: {}, termById: {} };
  async function loadFeatures() {
    if (feat.processes) return true;
    try {
      const [p, g, d] = await Promise.all(["processes", "glossary", "disruptions"].map((n) =>
        fetch(`static/data/${n}.json`, { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json(); })));
      feat.processes = p; feat.glossary = g; feat.disruptions = d;
      feat.byId = Object.fromEntries(p.processes.map((x) => [x.id, x]));
      feat.termById = Object.fromEntries(g.terms.map((x) => [x.id, x]));
      return true;
    } catch { return false; }
  }
  const procName = (p) => t(`proc.${p.id}.name`);
  const procLabel = (p) => (p.code ? `${p.code} · ${procName(p)}` : procName(p));
  const glText = (id, part) => t(`gl.${id}.${part}`);

  // ---- Text matching that works for every script (Latin, Cyrillic, Arabic, Devanagari, Bengali, Chinese) ----
  const fold = (s) => String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const toks = (s) => fold(s).split(/[^\p{L}\p{N}\p{M}]+/u).filter(Boolean);
  const isCJK = (s) => /[㐀-鿿豈-﫿]/.test(s);
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  function hasPhrase(qt, nt) {
    outer: for (let i = 0; i + nt.length <= qt.length; i++) {
      for (let j = 0; j < nt.length; j++) if (qt[i + j] !== nt[j]) continue outer;
      return true;
    }
    return false;
  }
  // Question words in the 12 languages, ignored when matching ("what is", "qué es", "что такое"...).
  const QSTOP = new Set(("what whats is are a an the does do mean means meaning explain define definition about tell me of to my how why " +
    "que qué es el la los las un una significa significado sobre como cómo por " +
    "quest qu est ce c le les des une signifie veut dire " +
    "o os as um uma é e significa " +
    "apa itu arti adalah yang " +
    "was ist sind der die das ein eine bedeutet heißt " +
    "что такое это значит означает " +
    "ما هو هي معنى ماذا يعني " +
    "کیا ہے کا کی مطلب " +
    "क्या है का की मतलब " +
    "কী কি মানে হলো").split(" "));

  // ---- Explain It Simply: local, sourced knowledge base (no AI service, nothing sent anywhere) ----
  let gIndex = null;
  function glossaryIndex() {
    const langs = [...new Set([state.lang, "en"])].filter((l) => T[l]);
    const key = langs.join(",");
    if (gIndex && gIndex.key === key) return gIndex.items;
    const items = feat.glossary.terms.map((g) => {
      const names = [];
      for (const l of langs) {
        const term = T[l][`gl.${g.id}.term`];
        const aliases = T[l][`gl.${g.id}.aliases`];
        if (term) names.push(term, term.replace(/\s*\(.*?\)\s*/g, " ").trim());
        const paren = term && /\(([^)]+)\)/.exec(term);
        if (paren) names.push(paren[1]);
        if (aliases) names.push(...aliases.split(/\s*[,،、，;]\s*/));
      }
      const uniq = [...new Set(names.map((n) => fold(n).trim()).filter((n) => n.replace(/[^\p{L}\p{N}]/gu, "").length >= 2))];
      const mains = new Set(langs.map((l) => fold(T[l][`gl.${g.id}.term`] || "").replace(/\s*\(.*?\)\s*/g, " ").trim()));
      return { g, names: uniq.map((n) => { const all = toks(n); const core = all.filter((w) => !QSTOP.has(w)); return { n, t: core.length ? core : all, cjk: isCJK(n), main: mains.has(n) }; }) };
    });
    gIndex = { key, items };
    return items;
  }
  function nameScore(fq, qt, n, nt, cjk) {
    if (fq === n || (nt.length && qt.join(" ") === nt.join(" "))) return 100;
    if (cjk ? fq.includes(n) : (nt.length && hasPhrase(qt, nt))) return 40 + nt.length * 5 + n.length / 10;
    if (fq.length >= 3 && n.startsWith(fq)) return 30;
    // Word by word, allowing spelling mistakes (1 letter off for short words, 2 for long ones)
    let hits = 0, typos = 0;
    for (const x of nt) {
      if (qt.includes(x)) { hits++; continue; }
      if (x.length >= 4 && qt.some((w) => w.length >= 4 && lev(w, x) <= (x.length >= 8 ? 2 : 1))) { hits++; typos++; }
    }
    if (!hits || !nt.length) return 0;
    if (hits === nt.length && (nt.length > 1 || typos)) return 40 + nt.length * 5 - typos * 2;
    return (hits / nt.length) * 28;
  }
  function explainSearch(q, min = 14, max = Infinity) {
    const fq = fold(q).trim();
    if (!fq) return [];
    const qt = toks(q).filter((w) => !QSTOP.has(w));
    const out = [];
    for (const it of glossaryIndex()) {
      let score = 0;
      for (const { n, t: nt, cjk, main } of it.names) {
        // A match on the entry's own title wins a tie with a match on another entry's alias.
        const s = nameScore(fq, qt, n, nt, cjk);
        if (s > 0) score = Math.max(score, s + (main ? 3 : 0));
      }
      if (score >= min && score < max) out.push({ g: it.g, score });
    }
    return out.sort((a, b) => b.score - a.score);
  }
  function explainCard(id) {
    const g = feat.termById[id];
    if (!g) return "";
    const srcs = g.sources.map((s) => feat.glossary.sources[s]).filter(Boolean);
    const chapters = g.chapters.map(findChapter).filter(Boolean);
    const sec = (title, body, cls = "") => `<section class="xp-sec ${cls}"><h3>${esc(title)}</h3><p>${esc(body)}</p></section>`;
    return `<article class="explain-card" aria-labelledby="xp-${esc(id)}">
      <header><span class="eyebrow">${esc(t(`xp.cat.${g.cat}`))}</span>
        <h2 id="xp-${esc(id)}">${esc(glText(id, "term"))}</h2>
        <p class="tiny muted">${esc(t("xp.levelNote"))}</p></header>
      ${sec(t("xp.meaning"), glText(id, "meaning"))}
      ${sec(t("xp.how"), glText(id, "how"))}
      <aside class="callout example"><h3>${icon("bulb")} ${esc(t("xp.example"))}</h3><p>${esc(glText(id, "example"))}</p></aside>
      ${sec(t("xp.why"), glText(id, "why"))}
      <section class="xp-sec"><h3>${esc(t("xp.learn"))}</h3>
        ${chapters.length ? `<ul class="xp-links">${chapters.map((c) => `<li><a href="#/read/${esc(c._key)}">${icon("book")} ${esc(L(c.title))}</a> <span class="tiny muted">· ${esc(L(c._book.title))}</span></li>`).join("")}</ul>` : ""}
        <ul class="xp-links">${srcs.map((s) => `<li>${ext(s.url, s.title, "xp-src")}</li>`).join("")}</ul>
        ${g.related.length ? `<p class="xp-related"><span class="tiny muted">${esc(t("xp.related"))}</span> ${g.related.map((r) => `<a class="chip" href="#/explain/${esc(r)}">${esc(glText(r, "term"))}</a>`).join("")}</p>` : ""}
      </section>
      ${trNote()}${state.lang !== "en" && (feat.glossary.revised || []).includes(id) ? `<p class="tr-note fallback">${icon("alert")} ${esc(t("tpl.updatedEnglish"))}</p>` : ""}
      <p class="tiny muted">${esc(t("xp.notAdvice"))}</p>
    </article>`;
  }
  // The glossary entry lists this exact text (e.g. "I-485") as a name for itself, so the entry is the right answer.
  function literalName(id, q) {
    const k = fold(q).trim();
    return [...new Set([state.lang, "en"])].some((l) => T[l] && [T[l][`gl.${id}.term`], ...String(T[l][`gl.${id}.aliases`] || "").split(/\s*[,،、，;]\s*/)].some((n) => n && fold(n).trim() === k));
  }
  function explainResults(q) {
    const res = explainSearch(q);
    const procs = exactProcesses(q);
    if (procs.length && !(res[0] && literalName(res[0].g.id, q))) {
      // A visa letter or form number we have no word explanation for (F-1, H-1B): never answer with a look-alike entry.
      return procs.slice(0, 2).map((p) => `<div class="explain-card xp-none"><h3>${esc(p.code)} · ${esc(procName(p))}</h3><p>${esc(t("tr.ctaBody"))}</p>
        <p><a class="btn primary small" href="#/track/add/${esc(p.id)}">${icon("arrowRight")} ${esc(t("tr.ctaTitle"))}</a></p></div>`).join("");
    }
    if (!res.length) {
      // Weak matches are offered only as "did you mean" links, never as an answer.
      const near = explainSearch(q, 1, 14).slice(0, 4);
      const pop = near.length ? near.map((r) => r.g.id) : (feat.glossary?.popular || []).slice(0, 5);
      return `<div class="explain-card xp-none"><h3>${esc(t("xp.noneTitle"))}</h3><p>${esc(t("xp.noneBody"))}</p>
        <p class="xp-related"><span class="tiny muted">${esc(t(near.length ? "xp.alsoMatches" : "xp.popular"))}</span> ${pop.map((id) => `<a class="chip" href="#/explain/${esc(id)}">${esc(glText(id, "term"))}</a>`).join("")}</p>
        <p><button class="btn small" type="button" data-action="search-library" data-q="${esc(q)}">${icon("search")} ${esc(t("xp.searchLibrary"))}</button>
        ${ext("https://www.uscis.gov/tools/glossary", t("xp.uscisGlossary"))}</p></div>`;
    }
    const [best, ...rest] = res;
    return explainCard(best.g.id) + (rest.length ? `<p class="xp-also"><span class="tiny muted">${esc(t("xp.alsoMatches"))}</span> ${rest.slice(0, 5).map((r) =>
      `<a class="chip" href="#/explain/${esc(r.g.id)}">${esc(glText(r.g.id, "term"))}</a>`).join("")}</p>` : "");
  }
  function explainBox(opts = {}) {
    const pop = (feat.glossary?.popular || []).map((id) => `<button class="chip" type="button" data-action="xp-pick" data-id="${esc(id)}">${esc(glText(id, "term"))}</button>`).join("");
    return `<section class="xp-box ${opts.compact ? "compact" : ""}" aria-labelledby="xp-title">
      <div class="xp-head">
        <h2 id="xp-title">${icon("bulb")} ${esc(t("xp.title"))}</h2>
        <p>${esc(t("xp.sub"))}</p>
        <form class="xp-form" data-form="explain" role="search" onsubmit="return false">
          <label class="sr-only" for="xp-input">${esc(t("xp.title"))}</label>
          ${icon("search")}<input id="xp-input" type="search" autocomplete="off" spellcheck="true" placeholder="${esc(t("xp.placeholder"))}">
          <button class="btn primary small" type="submit">${esc(t("xp.go"))}</button>
        </form>
      </div>
      <div class="xp-popular"><span class="tiny muted">${esc(t("xp.popular"))}</span>${pop}</div>
      <div id="xp-out" aria-live="polite">${opts.id ? explainCard(opts.id) : ""}</div>
      <p class="tiny muted xp-privacy">${icon("shield")} ${esc(t("xp.privacy"))}</p>
    </section>`;
  }
  async function viewExplain(view, route) {
    view.innerHTML = `<div class="skeleton"></div>`;
    if (!(await loadFeatures())) { view.innerHTML = unavailableBox(); return; }
    const id = route.id && feat.termById[route.id] ? route.id : null;
    view.innerHTML = explainBox({ id }) + `<section class="section"><h2>${esc(t("xp.all"))}</h2>
      <div class="xp-index">${["government", "courts", "process"].map((cat) => `<div><h3>${esc(t(`xp.cat.${cat}`))}</h3><p>${feat.glossary.terms
        .filter((g) => g.cat === cat).map((g) => `<a class="chip" href="#/explain/${esc(g.id)}">${esc(glText(g.id, "term"))}</a>`).join(" ")}</p></div>`).join("")}</div></section>`;
    if (!id) $("#xp-input")?.focus();
  }

  // ---- Clickable terms: complicated words open a small explanation without leaving the page ----
  const LINKABLE = ["congress", "senate", "house", "bill", "veto", "committee", "executive_order", "regulation", "proposed_rule", "federal_register",
    "certiorari", "injunction", "jurisdiction", "petition", "beneficiary", "sponsor", "adjustment_of_status", "consular_processing", "nvc",
    "priority_date", "visa_bulletin", "retrogression", "chargeability", "preference_category", "immediate_relative", "derivative",
    "administrative_processing", "rfe", "biometrics", "receipt_notice", "i94", "labor_certification", "ead", "advance_parole", "parole",
    "asylum", "refugee", "deportation", "notice_to_appear", "daca", "tps", "waiver", "inadmissibility", "naturalization", "uscis", "dhs",
    "cbp", "ice", "green_card", "immigrant_visa", "federal_court", "government_shutdown", "backlog", "appeal", "processing_time", "state_dept", "supreme_court", "constitution", "immigration_court"];
  const matcherCache = {};
  function termMatchers(lang) {
    if (matcherCache[lang]) return matcherCache[lang];
    const dict = T[lang];
    if (!dict || !feat.glossary) return [];
    const list = [];
    for (const id of LINKABLE) {
      const term = dict[`gl.${id}.term`];
      if (!term) continue;
      const forms = [term.replace(/\s*\(.*?\)\s*/g, " ").trim()];
      const paren = /\(([^)]+)\)/.exec(term);
      if (paren && /^[A-Z0-9-]{2,}$/.test(paren[1])) forms.push(paren[1]);
      for (const a of String(dict[`gl.${id}.aliases`] || "").split(/\s*[,،、，;]\s*/)) if (/^[A-Z][A-Z0-9-]{1,}$/.test(a) && a.length >= 3) forms.push(a);
      for (const f of forms) {
        if (f.length < 2) continue;
        const cjk = isCJK(f);
        const plural = lang === "en" && /[a-z]$/i.test(f) && !/^[A-Z0-9-]+$/.test(f) ? "(?:e?s)?" : "";
        const re = cjk ? null : new RegExp(`(?<![\\p{L}\\p{N}])(${escRe(f)}${plural})(?![\\p{L}\\p{N}])`, /^[A-Z0-9-]+$/.test(f) ? "u" : "iu");
        list.push({ id, f, re, cjk });
      }
    }
    list.sort((a, b) => b.f.length - a.f.length);
    return (matcherCache[lang] = list);
  }
  const GL_SKIP = "a, button, h1, h2, h3, h4, .gl, mark, input, textarea, select, label, .badge, .chip, .ktag, .official-text, .official-title, .eyebrow, .ex-num, .explain-card, .xp-box, .cover, svg, nav, summary, dt, .tb-group, .urow-meta, .bill-num, .no-gl, .stepper, .timeline, .tl-step, .masthead";
  let glObserver = null, glTimer = null, glBusy = false;
  // Safety net: in languages that are not written in Latin letters, any plain English passage is marked lang="en" dir="ltr".
  const NON_LATIN = ["zh", "hi", "ar", "bn", "ru", "ur"];
  function markEnglish() {
    const view = $("#view");
    if (!view || !NON_LATIN.includes(state.lang)) return;
    const walker = document.createTreeWalker(view, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      const el = n.parentElement, s = n.nodeValue.trim();
      if (s.length < 15 || !/^[\x20-\x7E\u2019\u201C\u201D\u2013\u2014\u00B7]+$/.test(s) || (s.match(/[A-Za-z]{3,}/g) || []).length < 3) continue;
      if (el.closest("[lang], .sr-only, script, style")) continue;
      el.setAttribute("lang", "en"); el.setAttribute("dir", "ltr");
    }
  }
  function linkTerms() {
    markEnglish();
    const view = $("#view");
    if (!view || !feat.glossary || glBusy) return;
    glBusy = true;
    try {
      const used = new Set($$(".gl", view).map((e) => e.dataset.term));
      let budget = 30 - used.size;
      const walker = document.createTreeWalker(view, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => (n.nodeValue.trim().length > 3 && !n.parentElement.closest(GL_SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
      });
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        if (budget <= 0) break;
        const lang = (node.parentElement.closest("[lang]")?.getAttribute("lang") || state.lang).slice(0, 2);
        const matchers = termMatchers(T[lang] ? lang : "en");
        let best = null;
        for (const m of matchers) {
          if (used.has(m.id)) continue;
          let idx = -1, len = 0;
          if (m.cjk) { idx = node.nodeValue.indexOf(m.f); len = m.f.length; }
          else { const r = m.re.exec(node.nodeValue); if (r) { idx = r.index; len = r[0].length; } }
          if (idx >= 0 && (!best || idx < best.idx)) best = { idx, len, id: m.id };
        }
        if (!best) continue;
        const after = node.splitText(best.idx);
        after.splitText(best.len);
        const span = document.createElement("span");
        span.className = "gl";
        span.dataset.term = best.id;
        span.setAttribute("role", "button");
        span.tabIndex = 0;
        span.setAttribute("aria-label", `${after.nodeValue}: ${t("xp.tapToExplain")}`);
        span.textContent = after.nodeValue;
        after.replaceWith(span);
        used.add(best.id);
        budget--;
      }
    } finally { glBusy = false; }
  }
  function watchTerms() {
    if (glObserver) return;
    glObserver = new MutationObserver(() => { if (glBusy) return; clearTimeout(glTimer); glTimer = setTimeout(linkTerms, 150); });
    glObserver.observe($("#view"), { childList: true, subtree: true });
  }
  function showTermPop(el) {
    const id = el.dataset.term;
    const pop = $("#gl-pop");
    pop.innerHTML = `<div class="gl-head"><strong>${esc(glText(id, "term"))}</strong>
        <button class="icon-btn" type="button" data-action="gl-close" aria-label="${esc(t("common.close"))}">${icon("close")}</button></div>
      <p>${esc(glText(id, "meaning"))}</p>
      <a class="btn small" href="#/explain/${esc(id)}">${esc(t("xp.learnMore"))} ${icon("arrowRight")}</a>`;
    pop.hidden = false;
    const r = el.getBoundingClientRect();
    const w = pop.offsetWidth;
    const left = Math.max(8, Math.min(window.scrollX + r.left + r.width / 2 - w / 2, window.scrollX + document.documentElement.clientWidth - w - 8));
    const below = r.bottom + pop.offsetHeight + 12 < window.innerHeight;
    pop.style.left = `${left}px`;
    pop.style.top = `${window.scrollY + (below ? r.bottom + 8 : r.top - pop.offsetHeight - 8)}px`;
    glReturn = el;
    $("button", pop).focus();
  }
  let glReturn = null;
  function hideTermPop(restore) { const pop = $("#gl-pop"); if (pop && !pop.hidden) { pop.hidden = true; if (restore) glReturn?.focus?.(); } }

  // ---- Translation labels ----
  const TR_STATUS = { en: "original", es: "ai" };
  const trStatus = (code = state.lang) => TMETA[code]?.status || (TR_STATUS[code] || "machine");
  function trNote() { return ""; }  // one discreet disclaimer lives in the language list and footer (lang.note)
  // Under translated content: says how it was translated. Where it isn't translated yet: says the English original is shown.
  const langNote = (obj) => fallbackNote(obj) || (state.lang !== "en" && obj && typeof obj === "object" && obj[state.lang] ? trNote() : "");
  // Shown wherever content is not available in the chosen language: the English original appears instead.
  // Attributes for English-only text shown inside another language: correct language and left-to-right direction.
  const enAttr = (obj) => (state.lang !== "en" && obj && typeof obj === "object" && !obj[state.lang]) ? ' lang="en" dir="ltr"' : "";
  function fallbackNote(obj) {
    if (state.lang === "en" || !obj || typeof obj !== "object" || obj[state.lang]) return "";
    return `<p class="tr-note fallback">${icon("info")} ${esc(t("tr.fallback", { lang: langInfo().name }))}</p>`;
  }

  // =====================================================================
  // Track My Process
  // =====================================================================
  const WHO = ["me", "spouse", "parent", "child", "sibling", "other"];
  const PRIVATE_NEVER = "names, receipt numbers, A-numbers, passport numbers, Social Security numbers";
  void PRIVATE_NEVER;
  const OFFICES = ["California Service Center", "Nebraska Service Center", "Texas Service Center", "Vermont Service Center", "Potomac Service Center",
    "National Benefits Center", "Asylum Vetting Center", "Arlington Asylum Office", "Chicago Asylum Office", "Houston Asylum Office", "Los Angeles Asylum Office",
    "Miami Asylum Office", "Newark Asylum Office", "New York Asylum Office", "San Francisco Asylum Office"];
  const POSTS = ["Ciudad Juárez", "Mexico City", "Monterrey", "Guadalajara", "Tijuana", "Santo Domingo", "Port-au-Prince", "Havana", "Kingston", "San Salvador",
    "Guatemala City", "Tegucigalpa", "Bogotá", "Lima", "Quito", "São Paulo", "Rio de Janeiro", "Manila", "Ho Chi Minh City", "Hanoi", "Guangzhou", "Beijing",
    "Shanghai", "Mumbai", "New Delhi", "Chennai", "Hyderabad", "Kolkata", "Dhaka", "Islamabad", "Karachi", "Lagos", "Abuja", "Accra", "Nairobi",
    "Addis Ababa", "Kinshasa", "Kampala", "Juba", "Cairo", "Amman", "Istanbul", "Ankara", "Frankfurt", "London", "Paris", "Madrid", "Moscow", "Warsaw",
    "Jakarta", "Seoul", "Tokyo", "Bangkok", "Abu Dhabi", "Dubai", "Montreal", "Toronto", "Vancouver"];
  const COUNTRIES = ("AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ " +
    "DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI XK KW KG LA LV LB LS LR LY " +
    "LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM " +
    "ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW").split(" ");
  const regionNames = {};
  function countryName(code, lang = state.lang) {
    if (!code) return "";
    try {
      regionNames[lang] = regionNames[lang] || new Intl.DisplayNames([langInfo(lang).locale, "en"], { type: "region" });
      return regionNames[lang].of(code) || code;
    } catch { return code; }
  }
  const findJourney = (id) => state.journeys.find((j) => j.id === id);
  const todayDate = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const parseDay = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
  function waited(iso) {
    const from = parseDay(iso);
    if (!from) return null;
    const to = todayDate();
    if (from > to) return { future: true };
    let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
    let anchor = new Date(from.getFullYear(), from.getMonth() + months, from.getDate());
    if (anchor > to) { months--; anchor = new Date(from.getFullYear(), from.getMonth() + months, from.getDate()); }
    const days = Math.round((to - anchor) / 86400000);
    return { months, days, totalMonths: months + days / 30.44 };
  }
  const waitedText = (w) => (!w ? "" : w.future ? t("tr.futureDate") : t("tr.waited", { m: w.months, d: w.days }));

  // ---- Developments: official data NewsLens already downloads, tagged and matched to a process ----
  const DELAY_TYPES = [
    ["entry", /suspen\w* (of )?(the )?entry|entry (ban|suspension)|travel ban|suspend\w* .{0,40}entry/],
    ["shutdown", /shutdown|lapse in appropriations/],
    ["closure", /clos(ure|ed|ing) .{0,30}(embass|consulate|office)|suspend\w* .{0,30}visa services|pause\w* .{0,30}(visa|processing|applications)|hold on .{0,30}(applications|benefit)/],
    ["appointments", /appointment|interview wait|scheduling/],
    ["visa_availability", /visa bulletin|retrogress|priority date|annual (limit|cap)|visa numbers|numerical limit/],
    ["screening", /screening|vetting|security check|social media|enhanced review|re-?review/],
    ["staffing", /staffing|hiring freeze|workforce|furlough|layoffs?|reduction in force/],
    ["outage", /outage|system (error|issue|down)|technical (issue|problem)/],
    ["backlog", /backlog|pending (cases|applications)|processing times?|wait times?/],
    ["court", /court|injunction|judge|certiorari|ruling|lawsuit/],
    ["regulation", /final rule|interim final rule|proposed rule|regulation|federal register/],
    ["fees", /\bfees?\b/],
    ["policy", /policy|memorand|guidance|executive order|proclamation/],
  ];
  function delayType(text, kind) {
    const s = fold(text);
    for (const [k, re] of DELAY_TYPES) if (re.test(s)) return k;
    return { court: "court", rule: "regulation", "proposed-rule": "regulation", exec: "policy" }[kind] || "other";
  }
  let devCache = null;
  async function loadDevelopments(force = false) {
    if (devCache && !force) return devCache;
    const [policy, news, bills, daily, press] = await Promise.allSettled([loadLive("policy"), loadLive("news"), loadLive("bills"), loadLive("daily-news"), loadLive("press")]);
    const devs = [];
    const errors = [];
    const val = (r, name) => { if (r.status === "fulfilled") return r.value; errors.push(name); return null; };
    const dn = val(daily, "daily-news"), pol = val(policy, "policy"), nw = val(news, "news"), bl = val(bills, "bills"), pr = val(press, "press");
    // A failed refresh keeps the older saved items; say so (different from "checked, nothing new").
    for (const [n, d] of [["policy", pol], ["news", nw], ["bills", bl]]) if (d && d.last_error && !errors.includes(n)) errors.push(n);
    for (const e of dn?.editions || []) for (const s of e.stories) {
      devs.push({ id: `story:${s.id}`, src: "story", official: s.primary_source.official !== false, title: L(s.headline), titleLang: s.headline[state.lang] ? state.lang : "en",
        date: s.primary_source.published, agency: s.primary_source.publisher, url: s.primary_source.url, href: `#/news/${s.edition}/${s.id.slice(s.edition.length + 1)}`,
        text: [s.headline.en, s.what_happened.en, s.who_affected.en].join(" "), kind: kindOfEvent(s.event_kind), kindLabel: t(`ek.${s.event_kind}`),
        what: L(s.what_happened), who: L(s.who_affected), stateText: L(s.status_note), checked: s.review.checked_on, reviewed: true, obj: s.headline });
    }
    for (const d of pol?.documents || []) {
      const ex = verified(d) ? d.explanation : null;
      devs.push({ id: `fr:${d.id}`, src: "policy", official: true, title: ex ? L(ex.headline) : d.title, titleLang: ex && ex.headline[state.lang] ? state.lang : "en",
        date: d.publication_date, agency: agencyList(d.agencies), url: d.url, href: `#/policy/${d.id}`,
        text: [d.title, d.abstract, ex ? ex.what_happened.en : ""].join(" "), kind: kindOfDoc(d), kindLabel: ex ? t(`lk.${ex.legal_kind}`) : docTypeLabel(d.doc_type),
        what: ex ? L(ex.what_happened) : plainPolicy(d), who: ex ? L(ex.who_affected) : null, stateText: `${policyStateLabel(d)}. ${activeText(d)}`,
        checked: ex ? ex.review.checked_on : null, fetched: pol.fetched_at, reviewed: !!ex, unconfirmed: unconfirmed(d), obj: ex ? ex.headline : null, auto: ex ? null : d.auto });
    }
    for (const n of nw?.items || []) {
      devs.push({ id: `news:${n.id}`, src: "agency", official: true, title: n.title, titleLang: "en", date: n.published, agency: agencyName(n.source), url: n.url, href: null,
        text: `${n.title} ${n.summary || ""}`, kind: "agency", kindLabel: n.feed === "alert" ? t("dn.alert") : t("brief.pressRelease"),
        what: n.summary || n.title, whatLang: "en", who: null, stateText: t("brief.pressNote"), checked: null, fetched: nw.fetched_at, reviewed: false, auto: n.auto });
    }
    // Independent journalism (public RSS feed). Not an official source; shown with its own label.
    for (const n of pr?.items || []) {
      devs.push({ id: `press:${n.id}`, src: "press", official: false, title: n.title, titleLang: "en", date: n.published, agency: n.source, url: n.url, href: null,
        text: `${n.title} ${n.summary || ""}`, kind: "press", kindLabel: t("na.press"), what: n.summary || n.title, whatLang: "en", who: null, stateText: t("na.pressNote"),
        checked: null, fetched: pr.fetched_at, reviewed: false });
    }
    for (const b of bl?.bills || []) {
      const ex = verified(b) ? b.explanation : null;
      devs.push({ id: `bill:${b.key}`, src: "bill", official: true, title: ex ? L(ex.headline) : `${b.label} · ${b.title}`, titleLang: ex && ex.headline[state.lang] ? state.lang : "en",
        date: b.latest_action.date, agency: "Congress", url: b.congress_gov_url, href: `#/bill/${b.key}`,
        text: [b.title, b.explain ? b.explain.what.en : "", ex ? ex.what_happened.en : "", b.topics.join(" ")].join(" "), kind: kindOfBill(b),
        kindLabel: kindOfBill(b) === "law" ? t("lk.enacted_law") : t("lk.bill"), what: ex ? L(ex.what_happened) : (b.explain ? L(b.explain.what) : null),
        who: ex ? L(ex.who_affected) : null, stateText: t(`status.${b.status.status}`), checked: ex ? ex.review.checked_on : null, fetched: bl.fetched_at, reviewed: !!ex });
    }
    const seen = new Set();
    devCache = { items: devs.filter((d) => { const k = d.url || d.id; if (seen.has(k)) return false; seen.add(k); return true; }), errors,
      fetched: { policy: pol?.fetched_at, news: nw?.fetched_at, bills: bl?.fetched_at }, stale: [pol, nw, bl].some((x) => x && x.stale) };
    for (const d of devCache.items) d.type = delayType(d.text, d.kind);
    return devCache;
  }
  // Agency press releases about prosecutions or arrests describe enforcement, not how applications are processed.
  const ENFORCEMENT = /\b(charged|convicted|sentenced|indicted|pleads? guilty|pleaded guilty|arrested|denaturali[sz]ed|fraud scheme|prison)\b/i;
  function relevance(dev, j, p) {
    if (dev.src === "agency" && ENFORCEMENT.test(dev.title)) return { score: 0, why: [] };
    const text = fold(dev.text);
    const has = (k) => { const f = fold(k); return f.length > 1 && new RegExp(`(?<![\\p{L}\\p{N}])${escRe(f)}(?![\\p{L}\\p{N}])`, "u").test(text); };
    let score = 0;
    const why = [];
    for (const k of [p.code, ...p.forms]) if (k && /\d/.test(k) && has(k)) { score += 3; why.push(k); }
    let kw = 0;
    // Overlapping keywords ("visa" inside "visa interview") count once.
    const overlaps = (k) => why.some((w) => fold(w).includes(fold(k)) || fold(k).includes(fold(w)));
    for (const k of [...p.keys].sort((a, b) => b.length - a.length)) if (!overlaps(k) && has(k)) { kw++; why.push(k); }
    score += Math.min(kw, 3);
    // A country or consulate counts only together with a match on the process itself,
    // so news that merely mentions a country is not shown to everyone from that country.
    const f = j.f || {};
    if (score > 0 && f.citizenship && has(countryName(f.citizenship, "en"))) { score += 2; why.push(countryName(f.citizenship)); }
    if (score > 0 && f.consulate && f.consulate.length > 3 && has(f.consulate)) { score += 2; why.push(f.consulate); }
    return { score, why: [...new Set(why)].slice(0, 5) };
  }
  // ---- News About Your Application: which saved news fits one immigration process (all matching happens in the browser) ----
  // Words about a whole kind of process. Used together with each process's own keywords (processes.json).
  const NA_TOPICS = {
    visitor: ["visitor visa", "tourist visa", "visa waiver", "business visitor", "travel ban"],
    student: ["student visa", "international student", "international students", "SEVIS", "optional practical training", "exchange visitor", "F-1", "OPT"],
    work: ["work visa", "foreign workers", "temporary workers", "guest worker", "employment visa", "labor certification", "specialty occupation", "H-1B"],
    family: ["family immigration", "family based", "spousal", "marriage based", "marriage green card", "I-130", "fiance", "spouses of"],
    employment_gc: ["employment based", "green card backlog", "investor visa", "labor certification", "PERM", "I-140", "visa bulletin"],
    greencard: ["green card", "adjustment of status", "I-485", "permanent resident", "visa bulletin", "public charge"],
    citizenship: ["naturalization", "naturalize", "civics test", "citizenship test", "citizenship application", "oath ceremony", "become a citizen"],
    humanitarian: ["asylum", "refugee", "refugees", "temporary protected status", "TPS", "DACA", "humanitarian parole"],
  };
  // Prosecutions and arrests describe enforcement, not how an application is handled.
  const NA_ENFORCEMENT = /\b(charged|convicted|sentenced|indicted|pleads? guilty|pleaded guilty|admits|conspir\w*|smuggl\w*|arrested|denaturali[sz]ed|strip citizenship|fraud|voting|criminals?|prison)\b/i;
  const NA_CODE = /\b(?:[a-z]-\d[a-z]?|i-\d{2,3}|n-\d{3}|ds-\d{3}|eb-\d)\b/gi;
  let keyFreq = null;
  function newsMatch(d, p) {
    if ((d.src === "agency" || d.src === "press") && NA_ENFORCEMENT.test(d.title)) return { score: 0, why: [] };
    if (!keyFreq) { keyFreq = {}; for (const q of feat.processes.processes) for (const k of new Set(q.keys)) keyFreq[fold(k)] = (keyFreq[fold(k)] || 0) + 1; }
    // "Citizenship and Immigration Services" is the agency's name, not news about citizenship.
    const raw = String(d.text || "").replace(/citizenship and immigration services/gi, "USCIS");
    const text = fold(raw);
    // Short all-capital names (TN, OPT, TPS) must be written in capitals, so "tn" inside other words or names never matches.
    const has = (k) => {
      if (k.length <= 4 && k === k.toUpperCase() && !/\d/.test(k)) return new RegExp(`(?<![\\p{L}\\p{N}])${escRe(k)}(?![\\p{L}\\p{N}])`, "u").test(raw);
      const f = fold(k); return f.length > 1 && new RegExp(`(?<![\\p{L}\\p{N}])${escRe(f)}(?![\\p{L}\\p{N}])`, "u").test(text);
    };
    const overlap = (a, b) => fold(a).includes(fold(b)) || fold(b).includes(fold(a));
    const code = [p.code, ...p.forms].filter((k) => k && /\d/.test(k) && has(k));
    const birthright = /birthright/.test(text);
    const weak = (k) => (keyFreq[fold(k)] || 0) > 4 || (fold(k) === "citizenship");
    const spec = p.keys.filter((k) => !code.some((c) => overlap(c, k)) && !weak(k) && has(k) && !(birthright && fold(k) === "citizenship"));
    const gen = p.keys.filter((k) => weak(k) && has(k) && !(birthright && fold(k) === "citizenship"));
    const top = (NA_TOPICS[p.group] || []).filter((k) => has(k) && ![...code, ...spec].some((x) => overlap(x, k)));
    if (!code.length && !spec.length && !top.length) {
      // Only general words (embassy, visa interview...) match: needs two of them and must not be about another named visa or form.
      const mine = [p.code, ...p.forms].map(fold);
      const others = (raw.match(NA_CODE) || []).map(fold).filter((c) => !mine.includes(c));
      if (gen.length < 2 || others.length) return { score: 0, why: [] };
    }
    let score = 3 * code.length + 2 * Math.min(spec.length, 2) + 2 * Math.min(top.length, 1) + Math.min(gen.length, 2);
    return { score, why: [...new Set([...code, ...spec, ...top, ...gen])].slice(0, 4) };
  }
  const WAIT_MAYBE = new Set(["shutdown", "closure", "appointments", "backlog", "outage", "screening", "staffing", "court", "visa_availability", "entry"]);
  function newsFor(devs, j, p) {
    const today = todayDate();
    const out = [];
    for (const d of devs?.items || []) {
      const day = parseDay(String(d.date || "").slice(0, 10));
      if (!day || (today - day) / 86400000 > 450) continue;
      const r = newsMatch(d, p);
      if (r.score < 2) continue;
      const age = (today - day) / 86400000;
      out.push({ d, why: r.why, rank: r.score + (age <= 30 ? 2 : age <= 90 ? 1 : 0) });
    }
    return out.sort((a, b) => b.rank - a.rank || b.d.date.localeCompare(a.d.date)).slice(0, 6);
  }
  function naItem({ d, why }, p) {
    const en = state.lang !== "en" && (d.whatLang === "en" || d.titleLang === "en");
    const ea = en ? ' lang="en" dir="ltr"' : "";
    const a = d.auto && d.auto.ai_checked ? d.auto : null;
    // Up to two whole sentences (a full stop inside "(c)(5)" or "No. 1." must not cut the text).
    const sentences = String(a ? a.what : (d.what || d.title)).replace(/\s+/g, " ").trim().split(/(?<=[.!?。])\s+(?=[A-Z"“(\p{Lu}])/u);
    let what = sentences.slice(0, 2).join(" ");
    if (what.length > 380) what = sentences[0].length > 380 ? sentences[0].slice(0, 377).replace(/\s+\S*$/, "") + " …" : sentences[0];
    const terms = why.filter((w, i) => !why.some((o, k) => k !== i && fold(o).length > fold(w).length && fold(o).includes(fold(w))));
    const pname = p.code && !procName(p).includes(p.code) ? `${p.code} (${procName(p)})` : procName(p);
    const wait = WAIT_MAYBE.has(d.type) ? t("na.wait.maybe") : t("na.wait.unclear");
    const q = (n, label, body, attrs = "") => `<div class="na-q"><dt>${esc(label)}</dt><dd${attrs}>${body}</dd></div>`;
    return `<li class="na-item">
      <h3 class="na-title"${ea}>${esc(d.title)}</h3>
      <p class="tiny"><span class="badge ${d.official ? "neutral" : "warn"}">${esc(d.official ? t("na.official") : t("na.press"))}</span> ${esc(d.agency || "")}</p>
      <dl class="na-qs">
        ${q(1, t("na.q1"), esc(what), ea)}
        ${q(2, t("na.q2"), `<time datetime="${esc(d.date)}">${esc(fmtDate(d.date))}</time>`)}
        ${q(3, t("na.q3"), esc(t("na.why", { terms: terms.join(", "), process: pname })))}
        ${q(4, t("na.q4"), esc(wait))}
        ${q(5, t("na.q5"), `${ext(d.url, t("na.read"), "xp-src")}${d.official ? "" : `<br><small class="muted">${esc(t("na.pressNote"))}</small>`}`)}
      </dl>
      ${en ? `<p class="tr-note fallback">${icon("info")} ${esc(t("tr.fallback", { lang: langInfo().name }))}</p>` : ""}</li>`;
  }
  function renderNewsFor(j, p, devs) {
    const el = $("#na-body");
    if (!el) return;
    if (!devs) { el.innerHTML = `<p class="empty-line">${icon("info")} ${esc(t("na.failed"))}</p>`; return; }
    const items = newsFor(devs, j, p);
    el.innerHTML = `<p class="small muted">${esc(t("na.intro", { process: procName(p) }))}</p>` +
      (items.length ? `<ol class="na-list">${items.map((x) => naItem(x, p)).join("")}</ol>`
        : `<p class="empty-line">${icon("info")} ${esc(t("na.none", { process: procName(p) }))}</p>`);
  }
  // A verified disruption can name the processes it touches (match.processes / kinds / groups / timelines; all that
  // are listed must fit) and, optionally, who it touches (countries / consulate_words). With no "who" rule, it applies
  // to everyone who follows a matching process. Entry restrictions without a process rule keep the old behavior.
  function disruptionAppliesTo(m, p) {
    if (m.entry_processes && !p.entry) return false;
    const rules = [["processes", p.id], ["kinds", p.kind], ["groups", p.group], ["timelines", p.timeline]];
    return rules.every(([k, v]) => !(m[k] || []).length || m[k].includes(v));
  }
  function confirmedDisruptions(j, p) {
    const f = j.f || {};
    const out = [];
    for (const d of feat.disruptions?.items || []) {
      const m = d.match || {};
      if (!disruptionAppliesTo(m, p)) continue;
      const hasWho = (m.countries || []).length || (m.consulate_words || []).length;
      const countryHit = f.citizenship && (m.countries || []).includes(f.citizenship);
      const postHit = f.consulate && (m.consulate_words || []).some((w) => fold(f.consulate).includes(fold(w)));
      // confirm:false = this development may apply, but NewsLens can never confirm it for one person from the answers alone.
      out.push({ d, matches: m.confirm === false ? false : hasWho ? !!(countryHit || postHit) : true });
    }
    return out;
  }
  // Text of a disruption: translated strings when they exist, otherwise the item's own English text.
  const dtext = (d, part) => { const k = `dis.${d.id}.${part}`; return (T[state.lang] && T[state.lang][k]) ?? d.text?.en?.[part] ?? t(k); };
  // What kind of development this is, and how it was checked. English labels (no translations yet), always shown with lang="en".
  const NATURE = ["processing_delay", "decision_hold", "policy_restriction", "added_requirement", "service_interruption", "policy_change"];
  const natureMeaning = (n) => ({ processing_delay: "tpl.disruption", decision_hold: "tpl.disruption", policy_change: "tpl.policyChange" })[n];
  function reviewOverdue(d) { const due = parseDay(d.review_due); return !!due && todayDate() > due; }
  function disruptionState(d) {
    if (reviewOverdue(d)) return { key: "uncertain", text: t("tpl.outdated", { date: fmtDate(d.review_due) }) };
    if (d.status === "uncertain" || d.status === "resolved") return { key: d.status, text: dtext(d, "status") };
    const end = parseDay(d.end), today = todayDate();
    if (end && today > end) return { key: "uncertain", text: t("dis.ended", { date: fmtDate(d.end) }) };
    return { key: "ongoing", text: d.end ? t("dis.until", { date: fmtDate(d.end) }) : t("dis.ongoing") };
  }
  function journeyStatus(j, p, dis) {
    const f = j.f || {};
    const out = [];
    if (dis.some((x) => x.matches && disruptionState(x.d).key === "ongoing")) out.push(["disruption", "bad"]);
    if (f.bulletin === "no") out.push(["visa_backlog", "warn"]);
    if (f.appt === "waiting") out.push(["appointment_backlog", "warn"]);
    const w = waited(f.filed);
    const max = Number(f.officialMax);
    if (!f.filed || !w || w.future) out.push(["insufficient", "neutral"]);
    else if (!max) out.push(["unavailable", "neutral"]);
    else out.push(w.totalMonths > max ? ["exceeded", "warn"] : ["within", "ok"]);
    return out;
  }
  const tsChip = ([key, tone]) => `<span class="badge ${tone} st-chip">${esc(t(`ts.${key}`))}</span>`;
  function toolsFor(p) {
    const tools = new Set();
    for (const a of p.agency) for (const tl of feat.processes.agency_tools[a] || []) tools.add(tl);
    if (p.agency.includes("DOS")) {
      if (["immigrant_visa"].includes(p.kind) || ["consular_iv", "family_iv", "employment_gc", "eb5", "dv"].includes(p.timeline)) ["nvc_timeframes", "iv_scheduling", "ceac"].forEach((x) => tools.add(x));
      else ["niv_wait", "ceac"].forEach((x) => tools.add(x));
    }
    if (p.fields.includes("priority")) tools.add("visa_bulletin");
    return [...tools];
  }
  function relatedChapters(p) {
    const byId = { asylum: ["asylum/what-is-asylum", "asylum/application-process"], refugee: ["asylum/what-is-asylum"], daca: ["daca/daca-today"],
      court: ["immigration-courts/what-is-immigration-court", "immigration-courts/notices-to-appear-and-hearings"], appeals: ["immigration-courts/lawyers-representatives-appeals"] };
    const byGroup = { visitor: ["visas/visas-status-admission", "visas/common-visa-categories"], student: ["visas/common-visa-categories"], work: ["visas/common-visa-categories"],
      diplomatic: ["visas/common-visa-categories"], family: ["green-cards/ways-to-get-a-green-card", "green-cards/adjustment-vs-consular-processing"],
      employment_gc: ["green-cards/ways-to-get-a-green-card"], greencard: ["green-cards/what-is-a-green-card", "green-cards/adjustment-vs-consular-processing"],
      citizenship: ["citizenship/the-naturalization-process"], humanitarian: ["asylum/what-is-asylum"], other: ["visas/visas-status-admission"] };
    return (byId[p.id] || byGroup[p.group] || []).map(findChapter).filter(Boolean);
  }
  function relatedTerms(p) {
    const ids = ["delays", "processing_time", "backlog"];
    if (p.fields.includes("priority")) ids.push("priority_date", "visa_bulletin", "retrogression");
    if (p.fields.includes("chargeability")) ids.push("chargeability");
    if (p.agency.includes("USCIS")) ids.push("rfe", "biometrics", "receipt_notice", "case_inquiry");
    if (p.agency.includes("DOS")) ids.push("administrative_processing", "embassy");
    if (["family_iv", "consular_iv", "employment_gc", "dv"].includes(p.timeline)) ids.push("nvc");
    if (p.kind === "petition") ids.push("petition", "beneficiary");
    return [...new Set(ids)].filter((id) => feat.termById[id]);
  }

  // ---- Searchable process picker (a combobox listing every process, grouped) ----
  function processMatches(q) {
    const fq = fold(q).trim();
    const qt = toks(q);
    return feat.processes.processes.filter((p) => {
      if (!fq) return true;
      const hay = fold(`${p.code} ${p.forms.join(" ")} ${procName(p)} ${T.en[`proc.${p.id}.name`]} ${p.keys.join(" ")} ${t(`pgroup.${p.group}`)}`);
      return qt.every((w) => hay.includes(w)) || hay.includes(fq);
    });
  }
  const codeKey = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  // A visa letter or form number the user typed exactly (F-1, H1B, I-485) comes first.
  const exactProcesses = (q) => { const k = codeKey(q); if (k.length < 2) return [];
    const raw = String(q).trim().toLowerCase(), all = feat.processes.processes;
    const strict = all.filter((p) => String(p.code).toLowerCase() === raw || p.forms.some((f) => String(f).toLowerCase() === raw));
    return strict.length ? strict : all.filter((p) => codeKey(p.code) === k || p.forms.some((f) => codeKey(f) === k)); };
  function pickerList(q) {
    const list = processMatches(q);
    if (!list.length) return `<p class="empty-line">${icon("info")} ${esc(t("tr.noProcess"))}</p>`;
    const exact = exactProcesses(q).filter((p) => list.includes(p));
    const pkItem = (p) => `<li role="option" id="pk-${esc(p.id)}" tabindex="-1" aria-selected="false" data-action="pick-process" data-pid="${esc(p.id)}" class="pk-item">
          <span class="pk-code">${esc(p.code || "·")}</span><span class="pk-name">${esc(procName(p))}<small>${esc(t(`pkind.${p.kind}`))}</small></span></li>`;
    return exact.map(pkItem).join("") + feat.processes.groups.map((g) => {
      const items = list.filter((p) => p.group === g && !exact.includes(p));
      if (!items.length) return "";
      return `<li role="presentation" class="pk-group">${esc(t(`pgroup.${g}`))}</li>${items.map((p) =>
        `<li role="option" id="pk-${esc(p.id)}" tabindex="-1" aria-selected="false" data-action="pick-process" data-pid="${esc(p.id)}" class="pk-item">
          <span class="pk-code">${esc(p.code || "·")}</span><span class="pk-name">${esc(procName(p))}<small>${esc(t(`pkind.${p.kind}`))}</small></span></li>`).join("")}`;
    }).join("");
  }

  async function viewTrack(view, route, alive) {
    view.innerHTML = `<div class="skeleton"></div>`;
    if (!(await loadFeatures())) { view.innerHTML = unavailableBox(); return; }
    if (!alive()) return;
    if (route.jid) return viewJourney(view, route, alive);
    const pre = route.pid && feat.byId[route.pid] ? route.pid : null;
    const devs = state.journeys.length ? await loadDevelopments().catch(() => null) : null;
    if (!alive()) return;
    view.innerHTML = `
      <header class="page-head track-head">
        <span class="eyebrow">${esc(t("nav.track"))}</span>
        <h1>${esc(t("tr.title"))}</h1>
        <p class="lede">${esc(t("tr.sub"))}</p>
      </header>
      <p class="privacy-strip">${icon("shield")} ${esc(t("tr.privacy"))}</p>
      ${state.journeys.length ? `<section class="section" aria-labelledby="my-journeys"><div class="section-head"><h2 id="my-journeys">${esc(t("tr.myJourney"))}</h2></div>
        <div class="journey-list">${state.journeys.map((j) => journeyCard(j, devs)).join("")}</div></section>` : ""}
      <section class="section add-process" aria-labelledby="add-title">
        <h2 id="add-title">${esc(state.journeys.length ? t("tr.addAnother") : t("tr.start"))}</h2>
        <p class="muted">${esc(t("tr.pickHelp"))}</p>
        <div class="picker" id="picker">
          <label class="sr-only" for="pk-input">${esc(t("tr.pickLabel"))}</label>
          <div class="pk-box">${icon("search")}<input id="pk-input" type="text" role="combobox" aria-expanded="true" aria-controls="pk-list" aria-autocomplete="list"
            autocomplete="off" placeholder="${esc(t("tr.pickPlaceholder"))}"></div>
          <ul class="pk-list" id="pk-list" role="listbox" aria-label="${esc(t("tr.pickLabel"))}">${pickerList("")}</ul>
        </div>
        <div id="pk-form">${pre ? addForm(feat.byId[pre]) : ""}</div>
      </section>
      <section class="section"><details class="kinds"><summary>${icon("info")} ${esc(t("tr.kindsToggle"))}</summary>
        ${feat.processes.kinds.map((k) => `<p><strong>${esc(t(`pkind.${k}`))}.</strong> ${esc(t(`pkind.${k}.help`))}</p>`).join("")}
        <p class="tiny">${ext(feat.processes.tools.dos_categories, t("tr.dosDirectory"))} ${ext(feat.processes.tools.uscis_forms, t("tr.uscisForms"))}</p></details></section>`;
    if (pre) $("#pk-form").scrollIntoView({ block: "start" });
  }
  function journeyCard(j, devs) {
    const p = feat.byId[j.pid];
    if (!p) return "";
    const tl = feat.processes.timelines[p.timeline];
    const done = tl.filter((s) => j.done?.[s]).length;
    const st = journeyStatus(j, p, confirmedDisruptions(j, p));
    const fresh = devs ? newSince(j, p, devs) : 0;
    return `<a class="journey-card" href="#/track/j/${esc(j.id)}">
      <span class="jc-code">${esc(p.code || "·")}</span>
      <span class="jc-body"><strong>${esc(procName(p))}</strong>
        <span class="tiny muted">${esc(t(`tr.who.${j.who || "me"}`))} · ${esc(t("tr.stepsDone", { a: done, b: tl.length }))}</span>
        <span class="progress thin"><span style="width:${Math.round((done / tl.length) * 100)}%"></span></span>
        <span class="jc-chips">${tsChip(st[0])}${fresh ? `<span class="badge info">${esc(t("tr.newSince", { n: fresh }))}</span>` : ""}</span></span>
      ${icon("arrowRight", "jc-arrow")}</a>`;
  }
  function newSince(j, p, devs) {
    const since = j.lastSeen || j.created;
    return devs.items.filter((d) => d.date && since && d.date > since.slice(0, 10) && relevance(d, j, p).score >= 2).length;
  }
  function fieldInputs(p, f, prefix) {
    const opt = (v, label, cur) => `<option value="${esc(v)}" ${String(cur ?? "") === String(v) ? "selected" : ""}>${esc(label)}</option>`;
    const countries = (cur) => opt("", t("tr.notSay"), cur) + COUNTRIES.map((c) => [c, countryName(c)]).sort((a, b) => a[1].localeCompare(b[1], locale()))
      .map(([c, n]) => opt(c, n, cur)).join("");
    const fld = (id, label, input, help = "") => `<div class="field"><label for="${prefix}-${id}">${esc(label)}</label>${input}${help ? `<p class="tiny muted">${esc(help)}</p>` : ""}</div>`;
    const rows = [];
    rows.push(fld("who", t("tr.f.who"), `<select id="${prefix}-who" name="who">${WHO.map((w) => opt(w, t(`tr.who.${w}`), f.who || "me")).join("")}</select>`));
    if (p.forms.length > 1) rows.push(fld("form", t("tr.f.form"), `<select id="${prefix}-form" name="form">${opt("", t("tr.notSure"), f.form)}${p.forms.map((x) => opt(x, x, f.form)).join("")}</select>`));
    rows.push(fld("filed", t("tr.f.filed"), `<input id="${prefix}-filed" name="filed" type="date" value="${esc(f.filed || "")}" max="${todayISO()}">`, t("tr.f.filedHelp")));
    rows.push(fld("citizenship", t("tr.f.citizenship"), `<select id="${prefix}-citizenship" name="citizenship">${countries(f.citizenship)}</select>`));
    if (p.fields.includes("chargeability")) rows.push(fld("chargeability", t("tr.f.chargeability"), `<select id="${prefix}-chargeability" name="chargeability">${countries(f.chargeability)}</select>`, t("tr.f.chargeabilityHelp")));
    if (p.fields.includes("location")) rows.push(fld("location", t("tr.f.location"), `<select id="${prefix}-location" name="location">${opt("", t("tr.notSay"), f.location)}${opt("inside", t("tr.inside"), f.location)}${opt("outside", t("tr.outside"), f.location)}</select>`));
    if (p.fields.includes("office")) rows.push(fld("office", t("tr.f.office"), `<input id="${prefix}-office" name="office" type="text" list="dl-offices" maxlength="60" value="${esc(f.office || "")}">`, t("tr.f.officeHelp")));
    if (p.fields.includes("consulate")) rows.push(fld("consulate", t("tr.f.consulate"), `<input id="${prefix}-consulate" name="consulate" type="text" list="dl-posts" maxlength="60" value="${esc(f.consulate || "")}">`));
    if (p.fields.includes("priority")) {
      rows.push(fld("priority", t("tr.f.priority"), `<input id="${prefix}-priority" name="priority" type="date" value="${esc(f.priority || "")}" max="${todayISO()}">`, t("tr.f.priorityHelp")));
      rows.push(fld("bulletin", t("tr.f.bulletin"), `<select id="${prefix}-bulletin" name="bulletin">${opt("", t("tr.notSure"), f.bulletin)}${opt("yes", t("tr.yesCurrent"), f.bulletin)}${opt("no", t("tr.noNotCurrent"), f.bulletin)}</select>`, t("tr.f.bulletinHelp")));
    }
    if (p.fields.includes("consulate")) rows.push(fld("appt", t("tr.f.appt"), `<select id="${prefix}-appt" name="appt">${opt("", t("tr.notSure"), f.appt)}${opt("have", t("tr.apptHave"), f.appt)}${opt("waiting", t("tr.apptWaiting"), f.appt)}</select>`));
    return rows.join("") + `<datalist id="dl-offices">${OFFICES.map((o) => `<option value="${esc(o)}">`).join("")}</datalist>
      <datalist id="dl-posts">${POSTS.map((o) => `<option value="${esc(o)}">`).join("")}</datalist>`;
  }
  function addForm(p) {
    return `<form class="add-form" data-form="add-journey" data-pid="${esc(p.id)}" onsubmit="return false">
      <div class="pf-head"><span class="jc-code">${esc(p.code || "·")}</span><div><h3>${esc(procName(p))}</h3>
        <p class="small muted">${esc(t(`proc.${p.id}.desc`))}</p><span class="chip">${esc(t(`pkind.${p.kind}`))}</span></div></div>
      <p class="small">${esc(t("tr.optional"))}</p>
      <div class="field-grid">${fieldInputs(p, {}, "af")}</div>
      <p class="privacy-strip small">${icon("shield")} ${esc(t("tr.neverAsk"))}</p>
      <div class="card-actions"><button class="btn primary" type="submit" data-action="add-journey">${icon("check")} ${esc(t("tr.follow"))}</button></div>
    </form>`;
  }
  function readForm(form) {
    const f = {};
    for (const el of $$("select, input", form)) if (el.name) f[el.name] = el.value.trim().slice(0, 60);
    return f;
  }

  const devFilter = { range: "all", from: "", to: "", source: "all", agency: "", type: "" };
  async function viewJourney(view, route, alive) {
    const j = findJourney(route.jid);
    const p = j && feat.byId[j.pid];
    if (!p) { view.innerHTML = `<a class="crumb" href="#/track">${icon("arrowLeft")} ${esc(t("nav.track"))}</a><div class="empty"><h3>${esc(t("tr.notFound"))}</h3></div>`; return; }
    const f = j.f || (j.f = {});
    const tl = feat.processes.timelines[p.timeline];
    const optional = new Set(feat.processes.optional_stages);
    const current = tl.find((s) => !j.done?.[s]);
    const dis = confirmedDisruptions(j, p);
    const st = journeyStatus(j, p, dis);
    const w = waited(f.filed);
    const max = Number(f.officialMax) || 0;
    const tools = toolsFor(p);
    view.innerHTML = `
      <a class="crumb" href="#/track">${icon("arrowLeft")} ${esc(t("tr.myJourney"))}</a>
      <section class="board" aria-labelledby="board-title">
        <div class="board-top"><span class="board-code">${esc(p.code || "·")}</span>
          <div><span class="eyebrow">${esc(t(`tr.who.${j.who || "me"}`))} · ${esc(t(`pkind.${p.kind}`))}</span>
          <h1 id="board-title">${esc(procName(p))}</h1></div></div>
        <div class="board-grid">
          <div><small>${esc(t("tr.b.status"))}</small><div class="board-chips">${st.map(tsChip).join("")}</div></div>
          <div><small>${esc(t("tr.b.waiting"))}</small><strong>${esc(w ? waitedText(w) : t("tr.b.noDate"))}</strong></div>
          <div><small>${esc(t("tr.b.step"))}</small><strong>${esc(current ? t(`stage.${current}`) : t("tr.allDone"))}</strong></div>
          <div><small>${esc(t("tr.b.place"))}</small><strong>${esc([f.office, f.consulate].filter(Boolean).join(" · ") || "—")}</strong></div>
        </div>
        <p class="board-note">${icon("info")} ${esc(t("tr.selfReported"))}</p>
      </section>

      <section class="section" aria-labelledby="tl-title">
        <div class="section-head"><h2 id="tl-title">${esc(t("tr.timeline"))}</h2></div>
        <p class="small muted">${esc(t("tr.timelineHelp"))}</p>
        <ol class="track-line">${tl.map((s, i) => {
          const isDone = !!j.done?.[s];
          return `<li class="tl-step ${isDone ? "done" : ""} ${s === current ? "current" : ""}">
            <span class="tl-dot" aria-hidden="true">${isDone ? icon("check") : i + 1}</span>
            <span class="tl-text"><strong>${esc(t(`stage.${s}`))}</strong>${optional.has(s) ? `<small>${esc(t("tr.ifHappens"))}</small>` : ""}
              ${s === current ? `<small class="tl-now">${esc(t("tr.youAreHere"))}</small>` : ""}</span>
            <button class="btn small tl-btn ${isDone ? "" : "ghost"}" type="button" data-action="toggle-stage" data-jid="${esc(j.id)}" data-stage="${esc(s)}" aria-pressed="${isDone}">
              ${icon("check")}<span class="tl-btn-label">${esc(isDone ? t("tr.marked") : t("tr.markDone"))}</span><span class="sr-only">: ${esc(t(`stage.${s}`))}</span></button></li>`;
        }).join("")}</ol>
      </section>

      <section class="section na-section" aria-labelledby="na-title">
        <h2 id="na-title">${icon("info")} ${esc(t("na.title"))}</h2>
        <div id="na-body"><p class="muted">${esc(t("na.loading"))}</p></div>
      </section>

      <section class="section" aria-labelledby="pt-title">
        <h2 id="pt-title">${esc(t("tr.times"))}</h2>
        <div class="pt-grid">
          <div class="pt-card"><small>${esc(t("tr.pt.official"))}</small>
            <strong>${esc(max ? t("tr.pt.upTo", { n: max }) : t("tr.pt.notAuto"))}</strong>
            <p class="tiny muted">${esc(max ? t("tr.pt.youEntered", { date: f.officialUpdated ? fmtDate(f.officialUpdated) : t("tr.pt.noDate") }) : t("tr.pt.why"))}</p></div>
          <div class="pt-card"><small>${esc(t("tr.b.waiting"))}</small><strong>${esc(w ? waitedText(w) : t("tr.b.noDate"))}</strong>
            <p class="tiny muted">${esc(f.filed ? t("tr.pt.since", { date: fmtDate(f.filed) }) : t("tr.pt.addDate"))}</p></div>
          <div class="pt-card"><small>${esc(t("tr.pt.history"))}</small><strong>${esc(t("tr.pt.historyNone"))}</strong>
            <p class="tiny muted">${esc(t("tr.pt.historyWhy"))}</p></div>
        </div>
        <form class="pt-form" data-form="journey" data-jid="${esc(j.id)}" onsubmit="return false">
          <div class="field"><label for="jf-officialMax">${esc(t("tr.pt.enterMax"))}</label>
            <input id="jf-officialMax" name="officialMax" type="number" min="0" max="240" step="0.5" inputmode="decimal" value="${esc(f.officialMax || "")}"></div>
          <div class="field"><label for="jf-officialUpdated">${esc(t("tr.pt.enterDate"))}</label>
            <input id="jf-officialUpdated" name="officialUpdated" type="date" value="${esc(f.officialUpdated || "")}" max="${todayISO()}"></div>
        </form>
        <p class="callout info small">${esc(t("tr.pt.notWrong"))}</p>
        ${p.agency.includes("USCIS") ? `<p class="small">${esc(t("tr.pt.inquiry"))} ${ext(feat.processes.tools.uscis_inquiry, t("tool.uscis_inquiry"))}</p>` : ""}
        <h3 class="subhead">${esc(t("tr.tools"))}</h3>
        <ul class="tool-list">${tools.map((k) => `<li>${ext(feat.processes.tools[k], t(`tool.${k}`), "tool-link")}<span class="tiny muted">${esc(t(`tool.${k}.help`))}</span></li>`).join("")}</ul>
        <p class="tiny muted">${esc(t("tr.toolsNote"))}</p>
      </section>

      <section class="section why-slow" aria-labelledby="why-title">
        <h2 id="why-title">${esc(t("tr.why"))}</h2>
        <div id="why-body"><div class="skeleton short"></div></div>
      </section>

      <section class="section" aria-labelledby="ans-title">
        <details class="answers"><summary><h2 id="ans-title">${esc(t("tr.answers"))}</h2></summary>
          <form class="field-grid" data-form="journey" data-jid="${esc(j.id)}" onsubmit="return false">${fieldInputs(p, Object.assign({ who: j.who }, f), "jf")}</form>
          <p class="privacy-strip small">${icon("shield")} ${esc(t("tr.neverAsk"))}</p>
          <p><button class="btn small danger" type="button" data-action="remove-journey" data-jid="${esc(j.id)}">${icon("trash")} ${esc(t("tr.stop"))}</button></p>
        </details>
      </section>`;
    const devs = await loadDevelopments().catch(() => null);
    if (!alive()) return;
    renderNewsFor(j, p, devs);
    renderWhy(j, p, dis, devs);
    j.lastSeen = new Date().toISOString(); save();
  }
  // Reusable translated templates (tpl.* in static/i18n): official facts are inserted into the sentence, nothing is invented.
  const KIND_TPL = { proposed_rule: "proposed", final_rule: "final", notice: "notice", presidential: "presidential", agency_announcement: "announcement" };
  const firstSentence = (s) => String(s).split(/[.。۔।]/)[0];
  const quoteEn = (text) => `<q lang="en" dir="ltr">${esc(text)}</q>`;
  function autoNote(a, fetched) {
    if (!a || a.review === undefined) return "";
    const f = a.facts || {};
    // Only items nobody could explain get a visible "no explanation yet" badge. Checked items carry a quiet label next to the source link.
    const head = a.review ? `<p class="tiny"><span class="badge neutral">${esc(firstSentence(t("tpl.review")))}</span></p>` : "";
    const checkLabel = a.ai_checked ? t("chk.ai") : t("chk.auto");
    const foot = `<p class="tiny muted src-line">${ext(a.source.url, t("tpl.source"), "xp-src")} · ${icon("check")} ${esc(checkLabel)}${a.checked_on ? " · " + esc(fmtDate(a.checked_on)) : (fetched ? " · " + esc(t("tpl.verifiedOn", { date: fmtDate(String(fetched).slice(0, 10)) })) : "")}${state.lang !== "en" && !a.ai_checked ? " · " + esc(t("tpl.sourceEnglish")) : ""}</p>`;
    if (a.ai_checked) {
      // Written in English by an AI reviewer from the official page; shown as English (left to right) in other languages.
      const ea = state.lang !== "en" ? ' lang="en" dir="ltr"' : "";
      const warn = a.status === "uncertain" ? t("chk.change") : a.status === "outdated" ? t("chk.old") : "";
      return `<div class="auto-note ai-checked">
        <div${ea}><p>${esc(a.what)}</p><p>${esc(a.who)}</p>${a.dates ? `<p>${esc(a.dates)}</p>` : ""}${a.careful ? `<p>${esc(a.careful)}</p>` : ""}</div>
        ${state.lang !== "en" ? `<p class="tr-note fallback">${icon("info")} ${esc(t("tr.fallback", { lang: langInfo().name }))}</p>` : ""}
        ${warn ? `<p class="tier-warning" role="note">${icon("alert")} ${esc(warn)}</p>` : ""}${foot}</div>`;
    }
    if (a.review) return `<div class="auto-note" lang="${state.lang}">${head}<p>${esc(t("tpl.review"))}</p>${foot}</div>`;
    if (!f.date) return `<div class="auto-note">${head}<p>${esc(t("tpl.unavailable"))}</p>${foot}</div>`;
    const k = KIND_TPL[a.kind] || "notice";
    const title = t("tpl.officialTitle", { title: "\u0001" }).split("\u0001");
    const today = todayDate();
    const dates = [];
    if (f.effective) dates.push(t(parseDay(f.effective) <= today ? "tpl.date.started" : "tpl.date.starts", { date: fmtDate(f.effective) }));
    if (f.comments_close) dates.push(t(parseDay(f.comments_close) < today ? "tpl.date.commentsClosed" : "tpl.date.commentsOpen", { date: fmtDate(f.comments_close) }));
    const who = (f.named && f.named.length ? t("tpl.named", { names: f.named.join(", ") }) : t("tpl.unnamed")) + (f.exception ? " " + t("tpl.exception") : "");
    return `<div class="auto-note">${head}
      <p>${esc(t(`tpl.kind.${k}`, { agency: agencyList(f.agencies), date: fmtDate(f.date) }))} ${esc(title[0])}${quoteEn(f.title)}${esc(title[1] || "")}</p>
      ${dates.length ? `<p>${esc(dates.join(" "))}</p>` : ""}<p>${esc(who)}</p>
      <p>${esc(t(`tpl.matters.${k}`))} ${esc(t("tpl.notAboutYou"))}</p>${foot}</div>`;
  }
  // Automatic notes (rules + official fields, no AI). Always labelled; items that may be complicated get no note at all.
  const autoBadge = (d) => d.auto && !d.reviewed && d.auto.review ? `<span class="badge neutral">${esc(firstSentence(t(d.auto.review ? "tpl.review" : "tpl.autoLabel")))}</span>` : "";
  function devItem(d, rel, p) {
    const official = d.official;
    const q = (n, title, body) => `<div class="dq"><dt><span>${n}</span>${esc(title)}</dt><dd>${body}</dd></div>`;
    const verifiedText = d.checked ? t("dev.checked", { date: fmtDate(d.checked) }) : (d.fetched ? t("dev.fetched", { when: fmtDateTime(d.fetched) }) : t("dev.notChecked"));
    const bmId = d.href || d.url;
    return `<li class="dev k-${esc(d.kind)}"><details>
      <summary><span class="urow-top">${kindTag(d.kind, d.kindLabel)}<span class="badge ${official ? "info" : "neutral"}">${esc(official ? t("dev.gov") : t("dev.journalism"))}</span>
        <span class="badge neutral">${esc(t(`dtype.${d.type}`))}</span>${autoBadge(d)}${d.unconfirmed ? `<span class="badge warn">${icon("alert")} ${esc(t("ex.unconfirmed"))}</span>` : ""}</span>
        <strong class="urow-title" lang="${esc(d.titleLang)}">${esc(d.title)}</strong>
        <span class="urow-meta"><span>${esc(d.agency)}</span><time datetime="${esc(d.date)}">${esc(fmtDate(d.date))}</time></span></summary>
      <dl class="dqs">
        ${q(1, t("dev.q1"), `<p${d.whatLang ? ` lang="${d.whatLang}"` : ""}>${esc(d.what || t("dev.seeSource"))}</p>`)}
        ${q(2, t("dev.q2"), `<p>${esc(t("dev.published", { date: fmtDate(d.date) }))}</p>`)}
        ${q(3, t("dev.q3"), `<p>${esc(t("dev.matched", { proc: procLabel(p), words: rel.why.join(", ") }))}</p>`)}
        ${q(4, t("dev.q4"), `<p>${esc(d.who || t("dev.whoUnknown"))}</p>`)}
        ${q(5, t("dev.q5"), `<p>${esc(t("dev.effectUnknown"))}</p>`)}
        ${q(6, t("dev.q6"), `<p>${esc(d.stateText || t("dev.stateUnknown"))}</p>`)}
        ${q(7, t("dev.q7"), `<p>${ext(d.url, d.agency || t("common.officialSource"), "xp-src")} ${d.href ? `<a class="btn small" href="${esc(d.href)}">${esc(t("dev.openNewsLens"))}</a>` : ""}</p>`)}
        ${q(8, t("dev.q8"), `<p>${esc(verifiedText)}</p>`)}
      </dl>
      ${d.reviewed ? "" : autoNote(d.auto, d.fetched)}
      <p>${bookmarkButton("dev", bmId, d.title)}</p></details></li>`;
  }
  function disItem(x, p) {
    const d = x.d;
    const s = disruptionState(d);
    // Text that exists only in English is marked lang="en" dir="ltr" and the card says so.
    const isEn = (part) => state.lang !== "en" && !(T[state.lang] && T[state.lang][`dis.${d.id}.${part}`]);
    const ea = (part) => isEn(part) ? ' lang="en" dir="ltr"' : "";
    const anyEn = ["title", "what", "when", "categories", "who", "effect"].some(isEn);
    const q = (n, title, body, part) => `<div class="dq"><dt><span>${n}</span>${esc(title)}</dt><dd><p${part ? ea(part) : ""}>${esc(body)}</p></dd></div>`;
    return `<li class="dev k-exec dis ${x.matches ? "match" : ""}"><details ${x.matches ? "open" : ""}>
      <summary><span class="urow-top"><span class="badge warn">${icon("alert")} ${esc(x.matches ? t("dis.matches") : t("dis.mayApply"))}</span>
        <span class="badge neutral">${esc(t(`dtype.${d.type === "entry_restriction" ? "entry" : d.type}`))}</span>${NATURE.includes(d.nature) ? `<span class="badge neutral">${esc(t(`tpl.nature.${d.nature}`))}</span>` : ""}<span class="badge ${s.key === "ongoing" ? "info" : "warn"}">${esc(s.text)}</span></span>
        <strong class="urow-title"${ea("title")}>${esc(dtext(d, "title"))}</strong>
        <span class="urow-meta"><span>${esc(d.source.publisher)}</span><time>${esc(fmtDate(d.published))}</time></span></summary>
      ${anyEn ? `<p class="tr-note fallback">${icon("info")} ${esc(t("tr.fallback", { lang: langInfo().name }))}</p>` : ""}
      <dl class="dqs">
        ${q(1, t("dev.q1"), dtext(d, "what"), "what")}
        ${q(2, t("dev.q2"), dtext(d, "when"), "when")}
        ${q(3, t("dev.q3"), dtext(d, "categories"), "categories")}
        ${q(4, t("dev.q4"), dtext(d, "who"), "who")}
        ${q(5, t("dev.q5"), dtext(d, "effect"), "effect")}
        ${q(6, t("dev.q6"), s.text, d.status === "uncertain" || d.status === "resolved" ? "status" : null)}
        <div class="dq"><dt><span>7</span>${esc(t("dev.q7"))}</dt><dd><p>${ext(d.source.url, d.source.publisher, "xp-src")}</p>${(d.more_sources || []).map((m) => `<p>${ext(m.url, m.title, "xp-src")}</p>`).join("")}</dd></div>
        ${q(8, t("dev.q8"), t("dev.checked", { date: fmtDate(d.checked_on) }) + (T.en[`tpl.level.${d.verification_level}`] ? ` ${t(`tpl.level.${d.verification_level}`)}` : "") + (d.review_due ? ` ${t("tpl.reviewDue", { date: fmtDate(d.review_due) })}` : ""))}
      </dl>
      ${(d.match?.processes || []).length ? `<p class="tiny muted">${esc(t("tpl.affects", { processes: d.match.processes.map((id) => feat.byId[id]).filter(Boolean).map(procName).join(", ") }))}</p>` : ""}
      ${natureMeaning(d.nature) ? `<p class="tiny muted">${esc(t(natureMeaning(d.nature)))}</p>` : ""}${d.type === "backlog" ? `<p class="tiny muted">${esc(t("tpl.backlog"))}</p>` : ""}
      ${x.matches ? `<p class="tiny muted"><strong>${esc(t("tpl.confirmedAction"))}</strong> ${esc(t("tpl.notConfirmedEffect"))}</p>` : `<p class="tiny muted">${esc(t("tpl.confirmedAction"))} ${esc(t("tpl.notConfirmedEffect"))}</p>`}
      ${d.recheck_note ? `<p class="tiny muted" lang="en" dir="ltr">${esc(d.recheck_note)}</p>${state.lang !== "en" ? `<p class="tiny muted">${esc(t("tpl.sourceEnglish"))}</p>` : ""}` : ""}
      <p class="tiny muted">${esc(t("dis.notCause"))}</p></details></li>`;
  }
  function inRange(date) {
    if (devFilter.range === "all") return true;
    if (!date) return false;
    const d = parseDay(date.slice(0, 10));
    if (devFilter.range === "custom") {
      const a = parseDay(devFilter.from), b = parseDay(devFilter.to);
      return (!a || d >= a) && (!b || d <= b);
    }
    const days = { "24h": 1, "7d": 7, "30d": 30, "90d": 90 }[devFilter.range] || 0;
    return (todayDate() - d) / 86400000 <= days;
  }
  function renderWhy(j, p, dis, devs) {
    const box = $("#why-body");
    if (!box) return;
    const matched = dis.filter((x) => x.matches);
    const general = dis.filter((x) => !x.matches);
    let html = `<p class="tier-warning" role="note">${icon("info")} ${esc(t("tier.warning"))}</p>`;
    if (!devs) html += `<p class="stale-warning" role="status">${icon("alert")} ${esc(t("dev.loadFailed"))}</p>`;
    else {
      if (devs.errors.length) html += `<p class="stale-warning" role="status">${icon("alert")} ${esc(t("dev.partial", { list: devs.errors.join(", ") }))}</p>`;
      if (devs.stale) html += `<p class="stale-warning" role="status">${icon("alert")} ${esc(t("dev.stale"))}</p>`;
    }
    html += `<h3 class="tier-title">${icon("alert")} ${esc(t("tier.confirmed"))}</h3>`;
    html += matched.length ? `<ul class="devs">${matched.map((x) => disItem(x, p)).join("")}</ul>`
      : `<p class="no-explain">${esc(t("tier.none"))}</p>`;
    const rel = devs ? devs.items.map((d) => ({ d, r: relevance(d, j, p) })).filter((x) => x.r.score >= 2)
      .sort((a, b) => (b.d.date || "").localeCompare(a.d.date || "")) : [];
    const agencies = [...new Set(rel.map((x) => x.d.agency))].sort();
    const types = [...new Set(rel.map((x) => x.d.type))];
    const shown = rel.filter(({ d }) => inRange(d.date) && (devFilter.source === "all" || (devFilter.source === "gov") === d.official) &&
      (!devFilter.agency || d.agency === devFilter.agency) && (!devFilter.type || d.type === devFilter.type));
    const opt = (v, label, cur) => `<option value="${esc(v)}" ${cur === v ? "selected" : ""}>${esc(label)}</option>`;
    html += `<h3 class="tier-title">${icon("info")} ${esc(t("tier.possible"))}</h3>
      <p class="small muted">${esc(t("tier.possibleHelp"))}</p>
      <form class="filters dev-filters" data-form="devs" onsubmit="return false">
        <div class="field"><label for="df-range">${esc(t("df.range"))}</label><select id="df-range" name="range">${["all", "24h", "7d", "30d", "90d", "custom"].map((r) => opt(r, t(`df.r.${r}`), devFilter.range)).join("")}</select></div>
        ${devFilter.range === "custom" ? `<div class="field"><label for="df-from">${esc(t("df.from"))}</label><input id="df-from" name="from" type="date" value="${esc(devFilter.from)}"></div>
          <div class="field"><label for="df-to">${esc(t("df.to"))}</label><input id="df-to" name="to" type="date" value="${esc(devFilter.to)}"></div>` : ""}
        <div class="field"><label for="df-source">${esc(t("df.source"))}</label><select id="df-source" name="source">${opt("all", t("common.all"), devFilter.source)}${opt("gov", t("dev.gov"), devFilter.source)}${opt("journalism", t("dev.journalism"), devFilter.source)}</select></div>
        <div class="field"><label for="df-agency">${esc(t("df.agency"))}</label><select id="df-agency" name="agency">${opt("", t("common.all"), devFilter.agency)}${agencies.map((a) => opt(a, a, devFilter.agency)).join("")}</select></div>
        <div class="field"><label for="df-type">${esc(t("df.type"))}</label><select id="df-type" name="type">${opt("", t("common.all"), devFilter.type)}${types.map((x) => opt(x, t(`dtype.${x}`), devFilter.type)).join("")}</select></div>
      </form>
      ${devFilter.source === "journalism" ? `<p class="empty-line">${icon("info")} ${esc(t("df.noJournalism"))}</p>` : ""}
      <p class="tiny muted" aria-live="polite">${esc(t("search.results", { n: shown.length }))}</p>
      ${shown.length ? `<ul class="devs">${shown.slice(0, 25).map(({ d, r }) => devItem(d, r, p)).join("")}</ul>` : `<p class="empty-line">${icon("info")} ${esc(t("df.none"))}</p>`}
      ${general.length ? `<ul class="devs">${general.map((x) => disItem(x, p)).join("")}</ul>` : ""}
      ${devs ? `<p class="fresh-tiny">${icon("clock")} ${esc(t("dev.lastRefresh", { when: [devs.fetched.policy, devs.fetched.news, devs.fetched.bills].filter(Boolean).map(fmtDateTime).join(" · ") || "—" }))}</p>` : ""}
      <p><button class="btn small" type="button" data-action="refresh-devs">${icon("refresh")} ${esc(t("common.refresh"))}</button></p>
      <h3 class="tier-title">${icon("book")} ${esc(t("tier.background"))}</h3>
      <ul class="xp-links">${relatedChapters(p).map((c) => `<li><a href="#/read/${esc(c._key)}">${icon("book")} ${esc(L(c.title))}</a></li>`).join("")}</ul>
      <p class="xp-related">${relatedTerms(p).map((id) => `<a class="chip" href="#/explain/${esc(id)}">${esc(glText(id, "term"))}</a>`).join("")}</p>`;
    box.innerHTML = html;
    box.dataset.jid = j.id;
  }

  // =====================================================================
  // Privacy
  // =====================================================================
  function viewPrivacy(view) {
    const li = (k) => `<li>${esc(t(k))}</li>`;
    view.innerHTML = `<header class="page-head"><span class="eyebrow">${esc(t("pv.eyebrow"))}</span><h1>${esc(t("pv.title"))}</h1><p class="lede">${esc(t("pv.sub"))}</p></header>
      <section class="pv-sec"><h2>${icon("shield")} ${esc(t("pv.never"))}</h2><ul>${["pv.never1", "pv.never2", "pv.never3"].map(li).join("")}</ul></section>
      <section class="pv-sec"><h2>${icon("bookmark")} ${esc(t("pv.local"))}</h2><ul>${["pv.local1", "pv.local2", "pv.local3"].map(li).join("")}</ul></section>
      <section class="pv-sec"><h2>${icon("info")} ${esc(t("pv.limits"))}</h2><ul>${["pv.limits1", "pv.limits2", "pv.limits3", "pv.limits4"].map(li).join("")}</ul></section>
      <section class="pv-sec"><h2>${icon("moon")} ${esc(t("pv.private"))}</h2><p>${esc(t("pv.privateBody"))}</p>
        <p><button class="btn ${privateMode ? "" : "primary"}" type="button" data-action="private-toggle" aria-pressed="${privateMode}">${esc(privateMode ? t("pv.privateOff") : t("pv.privateOn"))}</button></p></section>
      <section class="pv-sec"><h2>${icon("trash")} ${esc(t("pv.clear"))}</h2><p>${esc(t("pv.clearBody"))}</p>
        <p><button class="btn danger" type="button" data-action="clear-all">${icon("trash")} ${esc(t("pv.clearBtn"))}</button></p></section>`;
  }
  function privateBanner() {
    $$(".setting [data-action=private-toggle]").forEach((b) => b.setAttribute("aria-pressed", String(privateMode)));
    let bar = $("#private-bar");
    if (!privateMode) { bar?.remove(); return; }
    if (!bar) { bar = document.createElement("div"); bar.id = "private-bar"; bar.className = "private-bar"; bar.setAttribute("role", "status"); $(".topbar").after(bar); }
    bar.innerHTML = `${icon("moon")} <span>${esc(t("pv.bar"))}</span> <button class="btn small" type="button" data-action="private-toggle">${esc(t("pv.privateOff"))}</button>`;
  }

  // =====================================================================
  // Language picker (12 languages, shown in their own scripts)
  // =====================================================================
  function langButtonLabel() { const l = langInfo(); return `${icon("globe")}<span class="lang-name">${esc(l.name)}</span>`; }
  function openLangSheet() {
    langReturn = document.activeElement;
    const sheet = $("#lang-sheet");
    $("#lang-list").innerHTML = LANGS.map((l) => `<li><button type="button" class="lang-opt" data-lang="${l.code}" lang="${l.html || l.code}" dir="${l.dir}" aria-pressed="${l.code === state.lang}">
      <span class="lo-name">${esc(l.name)}${l.en === l.name ? "" : `<span class="lo-en" lang="en" dir="ltr"> — ${esc(l.en)}</span>`}</span>${l.code === state.lang ? icon("check") : ""}</button></li>`).join("");
    sheet.hidden = false; $("#lang-backdrop").hidden = false;
    $(".lang-opt[aria-pressed=true]", sheet)?.focus();
  }
  let langReturn = null;
  function closeLangSheet() {
    if ($("#lang-sheet").hidden) return;
    $("#lang-sheet").hidden = true; $("#lang-backdrop").hidden = true;
    langReturn?.focus?.();
  }
  async function setLanguage(code) {
    closeLangSheet();
    if (code === state.lang) return;
    const ok = await loadLang(code);
    if (!ok) { toast(t("tr.langFailed")); return; }
    state.lang = code; save(); searchIndex = null; gIndex = null;
    applySettings(); render({ keepScroll: true });
  }

  // =====================================================================
  // My Library
  // =====================================================================
  async function viewMy(view, route) {
    const tab = ["saved", "highlights", "progress"].includes(route.tab) ? route.tab : "saved";
    const finished = Object.entries(state.progress).filter(([k, p]) => p.done && findChapter(k)).length;
    const booksDone = data.books.filter((b) => { const p = bookProgress(b); return p.total && p.done === p.total; }).length;
    view.innerHTML = `
      <span class="eyebrow">${esc(t("nav.my"))}</span>
      <h1>${esc(t("my.title"))}</h1>
      <aside class="callout info" role="note"><p>${esc(t("my.local"))}</p>
        ${storageOk ? "" : `<p><strong>${esc(t("my.storageOff"))}</strong></p>`}</aside>
      <div class="stats">
        <div class="stat"><strong>${finished}</strong><span>${esc(t("my.statRead"))}</span></div>
        <div class="stat"><strong>${booksDone}</strong><span>${esc(t("my.statBooks"))}</span></div>
        <div class="stat"><strong>${state.bookmarks.length}</strong><span>${esc(t("my.statSaved"))}</span></div>
        <div class="stat"><strong>${state.highlights.length}</strong><span>${esc(t("my.statHl"))}</span></div>
      </div>
      <nav class="pill-tabs" aria-label="${esc(t("my.title"))}" style="margin-top:2rem">
        ${[["saved", "my.tabSaved"], ["highlights", "my.tabHighlights"], ["progress", "my.tabProgress"]].map(([id, key]) =>
          `<a href="#/my/${id}" ${id === tab ? 'aria-current="page"' : ""}>${esc(t(key))}</a>`).join("")}
      </nav>
      <div id="my-body"></div>
      <p style="margin-top:2.5rem"><button class="btn small danger" type="button" data-action="clear-all">${icon("trash")} ${esc(t("my.clear"))}</button></p>`;
    const body = $("#my-body");

    if (tab === "saved") {
      if (!state.bookmarks.length) { body.innerHTML = `<div class="empty"><p>${esc(t("my.noSaved"))}</p></div>`; return; }
      const group = (type, title, href) => {
        const items = state.bookmarks.filter((b) => b.type === type);
        if (!items.length) return "";
        return `<section class="section" style="margin-top:1.5rem"><h2>${esc(title)}</h2><div class="grid" style="gap:.6rem">${items.map((b) => {
          const ch = type === "chapter" ? findChapter(b.id) : null;
          const label = ch ? L(ch.title) : (typeof b.title === "object" ? L(b.title) : b.title);
          return `<div class="card saved-item"><div><a href="${href(b.id)}"><strong>${esc(label)}</strong></a>
            ${ch ? `<div class="tiny muted">${esc(L(ch._book.title))}</div>` : ""}<div class="tiny muted">${esc(fmtDateTime(b.at))}</div></div>
            <button class="btn small" type="button" data-action="unbookmark" data-type="${type}" data-id="${esc(b.id)}">${icon("trash")} ${esc(t("common.remove"))}</button></div>`;
        }).join("")}</div></section>`;
      };
      body.innerHTML = group("chapter", t("my.chapters"), (id) => `#/read/${esc(id)}`) +
        group("bill", t("my.bills"), (id) => `#/bill/${esc(id)}`) +
        group("policy", t("my.policies"), (id) => `#/policy/${esc(id)}`) +
        group("dev", t("my.devs"), (id) => (id.startsWith("#/") ? esc(id) : esc(safeUrl(id))));
      return;
    }
    if (tab === "highlights") {
      if (!state.highlights.length) { body.innerHTML = `<div class="empty"><p>${esc(t("my.noHl"))}</p></div>`; return; }
      body.innerHTML = `<div class="grid" style="gap:.6rem">${state.highlights.map((h) => {
        const ch = findChapter(h.key);
        return `<div class="card saved-item"><div style="flex:1">
          ${ch ? `<a href="#/read/${esc(h.key)}"><strong>${esc(L(ch.title))}</strong></a> <span class="tiny muted">· ${esc(L(ch._book.title))}</span>` : ""}
          <blockquote lang="${esc(h.lang)}">${esc(h.text)}</blockquote>
          <div class="tiny muted" style="margin-top:.4rem">${esc(t("my.hlIn", { level: t(`level.${h.level}`), lang: langInfo(h.lang).name }))} · ${esc(fmtDateTime(h.at))}</div></div>
          <button class="btn small" type="button" data-action="hl-remove-list" data-hid="${esc(h.id)}">${icon("trash")} ${esc(t("common.remove"))}</button></div>`;
      }).join("")}</div>`;
      return;
    }
    const books = data.books.map((b) => {
      const p = bookProgress(b); const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
      return `<a class="cont-card" href="#/book/${esc(b.id)}">${bookCover(b, "cover-xs")}<span class="cont-body"><strong>${esc(L(b.title))}</strong>
        <span class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}" aria-label="${esc(t("library.progress", { a: p.done, b: p.total }))}"><span style="width:${pct}%"></span></span>
        <span class="tiny muted">${esc(t("library.progress", { a: p.done, b: p.total }))}</span></span></a>`;
    }).join("");
    const recent = state.history.map((h) => ({ h, ch: findChapter(h.key) })).filter((x) => x.ch).slice(0, 15);
    body.innerHTML = `<div class="grid grid-3">${books}</div>
      <section class="section"><h2>${esc(t("my.recent"))}</h2>
      ${recent.length ? `<ol class="timeline">${recent.map(({ h, ch }) => `<li><time>${esc(fmtDateTime(h.at))}</time>
        <a href="#/read/${esc(ch._key)}">${esc(L(ch.title))}</a> <span class="tiny muted">· ${esc(L(ch._book.title))}</span>
        ${chapterProgress(ch._key).done ? ` <span class="badge ok">${esc(t("reader.complete"))}</span>` : ""}</li>`).join("")}</ol>`
        : `<div class="empty"><p>${esc(t("my.noHistory"))}</p></div>`}</section>`;
  }

  // =====================================================================
  // Search (local word search, not AI)
  // =====================================================================
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const STOP = new Set("a an and are as at be by can do does for from how i in is it me my of on or the to what when where which who why will with you your about el la los las un una unos unas y o de del en es que como por para con se su sus al lo le les mi mis yo cuando donde quien hago hace esta sobre happens happen happening work works working become doing pasa funciona hacer haciendo puedo".split(" "));
  const SYNONYMS = {
    citizen: ["citizenship", "naturalization", "ciudadania"], ciudadano: ["citizenship", "ciudadania", "naturalizacion"],
    ciudadania: ["citizenship", "naturalization"], deport: ["removal", "deportation", "deportacion"], deported: ["removal", "deportation"],
    deportation: ["removal"], deportacion: ["removal", "expulsion"], court: ["eoir", "judge", "hearing"],
    corte: ["court", "juez", "audiencia"], congress: ["bill", "legislation"], congreso: ["bill", "proyecto"],
    asilo: ["asylum"], asylum: ["asilo", "refugee"], visa: ["visas", "nonimmigrant"], rights: ["derechos", "amendment", "warrant"],
    derechos: ["rights"], residencia: ["permanent", "green"], dreamers: ["daca"], sonadores: ["daca"],
    lawyer: ["attorney", "representative", "abogado"], abogado: ["attorney", "lawyer", "representante"],
  };
  let searchIndex = null;
  function buildIndex() {
    const docs = [];
    for (const ch of data.chapters) {
      const allText = ["simple", "standard", "detailed"].flatMap((lv) => [...new Set(["en", "es", state.lang])].flatMap((lg) => ch.levels[lv][lg] || [])).join(" ");
      docs.push({ kind: "chapter", href: `#/read/${ch._key}`,
        title: () => L(ch.title), sub: () => L(ch._book.title),
        snippet: () => ch.levels.standard[state.lang].join(" "),
        tTitle: norm(`${ch.title.en} ${ch.title.es} ${ch.title[state.lang] || ""} ${ch._book.title.en} ${ch._book.title.es} ${ch._book.title[state.lang] || ""}`),
        tBody: norm(`${ch.summary?.en} ${ch.summary?.es} ${allText} ${(ch.definitions || []).map((d) => `${d.term.en} ${d.term.es}`).join(" ")}`) });
      for (const d of ch.definitions || []) {
        docs.push({ kind: "term", href: `#/read/${ch._key}`,
          title: () => L(d.term), sub: () => `${L(ch._book.title)} · ${L(ch.title)}`, snippet: () => L(d.definition),
          tTitle: norm(`${d.term.en} ${d.term.es}`), tBody: norm(`${d.definition.en} ${d.definition.es}`) });
      }
    }
    for (const b of data.bills?.bills || []) {
      docs.push({ kind: "bill", href: `#/bill/${b.key}`, title: () => `${b.label} — ${b.title}`, sub: () => t(`status.${b.status.status}`),
        snippet: () => (b.explain ? L(b.explain.what) : b.crs_summary?.text || ""),
        tTitle: norm(`${b.label} ${b.label.replace(/[.\s]/g, "")} ${b.title}`),
        tBody: norm(`${b.explain ? Object.values(b.explain).map((x) => `${x.en} ${x.es}`).join(" ") : ""} ${b.crs_summary?.text || ""} ${b.topics.join(" ")} congress bill legislation proyecto ley congreso`) });
    }
    for (const d of data.policy?.documents || []) {
      docs.push({ kind: "policy", href: `#/policy/${d.id}`, title: () => d.title, sub: () => `${d.agencies.join(", ")} · ${fmtDate(d.publication_date)}`,
        snippet: () => d.abstract, tTitle: norm(d.title), tBody: norm(`${d.abstract} ${d.agencies.join(" ")} ${d.doc_type} policy politica`) });
    }
    if (feat.glossary) for (const g of feat.glossary.terms) {
      const langs = [...new Set([state.lang, "en"])];
      docs.push({ kind: "explain", href: `#/explain/${g.id}`, title: () => glText(g.id, "term"), sub: () => t("xp.title"), snippet: () => glText(g.id, "meaning"),
        tTitle: norm(langs.map((l) => `${T[l]?.[`gl.${g.id}.term`] || ""} ${T[l]?.[`gl.${g.id}.aliases`] || ""}`).join(" ")),
        tBody: norm(langs.map((l) => `${T[l]?.[`gl.${g.id}.meaning`] || ""} ${T[l]?.[`gl.${g.id}.how`] || ""}`).join(" ")) });
    }
    if (feat.processes) for (const pr of feat.processes.processes) {
      docs.push({ kind: "process", href: `#/track/add/${pr.id}`, title: () => procLabel(pr), sub: () => t(`pkind.${pr.kind}`), snippet: () => t(`proc.${pr.id}.desc`),
        tTitle: norm(`${pr.code} ${pr.forms.join(" ")} ${procName(pr)} ${T.en[`proc.${pr.id}.name`]}`), tBody: norm(`${t(`proc.${pr.id}.desc`)} ${pr.keys.join(" ")}`) });
    }
    for (const n of data.news?.items || []) {
      docs.push({ kind: "news", href: n.url, external: true, title: () => n.title, sub: () => `${agencyName(n.source)} · ${fmtDate(n.published)}`,
        snippet: () => n.summary, tTitle: norm(n.title), tBody: norm(`${n.summary} uscis news noticias`) });
    }
    for (const d of docs) d.tWords = [...new Set(d.tTitle.split(/[^\p{L}\p{N}]+/u).filter(Boolean))];
    return docs;
  }
  const stemOf = (w) => (w.length > 5 ? w.slice(0, w.length - 2) : w);
  function searchFor(query) {
    if (!searchIndex || searchIndex.lang !== state.lang) { searchIndex = buildIndex(); searchIndex.lang = state.lang; }
    const tokens = norm(query).split(/[^\p{L}\p{N}\p{M}ñ-]+/u).filter((w) => (w.length > 1 || isCJK(w)) && !STOP.has(w) && !QSTOP.has(w));
    if (!tokens.length) return { tokens, results: [] };
    const groups = tokens.map((w) => [w, ...(SYNONYMS[w] || []).map(norm)]);
    const results = [];
    for (const doc of searchIndex) {
      let score = 0, matched = 0;
      for (const group of groups) {
        let best = 0;
        group.forEach((w, i) => {
          const weight = i === 0 ? 1 : 0.6;
          const stem = stemOf(w);
          if (doc.tTitle.includes(stem)) best = Math.max(best, 6 * weight);
          else if (doc.tBody.includes(stem)) {
            const count = doc.tBody.split(stem).length - 1;
            best = Math.max(best, (1 + Math.min(count, 6) * 0.3) * weight);
          } else if (w.length >= 5 && !isCJK(w)) {
            // Spelling mistakes: a title word one letter away (two for long words) still counts.
            if (doc.tWords.some((x) => x.length >= 5 && lev(x, w) <= (w.length >= 9 ? 2 : 1))) best = Math.max(best, 3 * weight);
          }
        });
        if (best > 0) matched++;
        score += best;
      }
      if (!matched) continue;
      score *= matched / groups.length;
      if (doc.kind === "chapter") score *= 1.2;
      results.push({ doc, score });
    }
    results.sort((a, b) => b.score - a.score);
    return { tokens: groups.flat(), results };
  }
  function snippetHtml(text, tokens) {
    const plain = String(text || "");
    const n = norm(plain); // same length as plain for Latin text after removing accents? not always, so use it only to find a start
    let at = -1;
    for (const w of tokens) { const i = n.indexOf(stemOf(w)); if (i >= 0 && (at < 0 || i < at)) at = i; }
    const start = Math.max(0, at - 70);
    const s = (start > 0 ? "…" : "") + plain.slice(start, start + 220) + (plain.length > start + 220 ? "…" : "");
    let html = esc(s);
    for (const w of tokens) {
      if (w.length < 3) continue;
      const pattern = stemOf(w).split("").map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[\\u0300-\\u036f]?").join("");
      const accentFree = { a: "[aá]", e: "[eé]", i: "[ií]", o: "[oó]", u: "[uúü]", n: "[nñ]" };
      const re = new RegExp(`(${stemOf(w).split("").map((c) => accentFree[c] || c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("")})`, "gi");
      void pattern;
      html = html.replace(re, "<mark>$1</mark>");
    }
    return html;
  }
  let pendingSearch = "";
  async function viewSearch(view, route, alive) {
    const q = pendingSearch || route.params.get("q") || "";
    pendingSearch = "";
    await loadFeatures();
    view.innerHTML = `
      <span class="eyebrow">${esc(t("search.title"))}</span>
      <h1>${esc(t("search.title"))}</h1>
      <form id="search-form" role="search" class="search-box">
        ${icon("search")}
        <label class="sr-only" for="search-input">${esc(t("search.title"))}</label>
        <input id="search-input" type="search" name="q" value="${esc(q)}" placeholder="${esc(t("search.placeholder"))}" autocomplete="off">
      </form>
      <p class="tiny muted" style="margin-top:.75rem">${esc(t("search.note"))}</p>
      <div class="suggestions"><span class="small muted">${esc(t("search.try"))}</span>${t("search.suggest").split("|").map((s) => `<button class="chip" type="button" data-action="suggest" data-q="${esc(s)}">${esc(s)}</button>`).join("")}</div>
      <div id="search-results"></div>`;
    if (!q) $("#search-input").focus();
    renderResults(q);
    await Promise.allSettled([loadLive("bills"), loadLive("policy"), loadLive("news")]);
    if (!alive()) return;
    searchIndex = null;
    renderResults($("#search-input")?.value || q);
  }
  function renderResults(q) {
    const box = $("#search-results");
    if (!box) return;
    if (!q.trim()) { box.innerHTML = ""; return; }
    const { tokens, results } = searchFor(q);
    if (!results.length) { box.innerHTML = `<div class="empty" style="margin-top:2rem"><p>${esc(t("search.none", { q }))}</p></div>`; return; }
    const kinds = [["explain", "xp.title"], ["chapter", "search.chapters"], ["term", "search.terms"], ["process", "nav.track"], ["bill", "search.bills"], ["policy", "search.policies"], ["news", "tab.news"]];
    box.innerHTML = `<p class="tiny muted" style="margin-top:1.5rem" aria-live="polite">${esc(t("search.results", { n: results.length }))}</p>` +
      kinds.map(([kind, label]) => {
        const items = results.filter((r) => r.doc.kind === kind).slice(0, kind === "policy" || kind === "news" ? 5 : 8);
        if (!items.length) return "";
        const official = kind === "bill" || kind === "policy" || kind === "news";
        return `<section class="result-group"><h2>${esc(t(label))}</h2>${items.map(({ doc }) => `<a class="result" href="${esc(doc.href)}"${doc.external ? ' target="_blank" rel="noopener noreferrer"' : ""}>
          <strong ${official ? 'lang="en"' : ""}>${esc(doc.title())}</strong> <span class="tiny muted">· ${esc(doc.sub())}</span>
          <p ${kind === "policy" || kind === "news" ? 'lang="en"' : ""}>${snippetHtml(doc.snippet(), tokens)}</p></a>`).join("")}</section>`;
      }).join("");
  }

  function viewNotFound(view, message) {
    view.innerHTML = `<div class="empty"><h3>${esc(t("notfound.title"))}</h3><p>${esc(message || t("notfound.body"))}</p><a class="btn primary" href="#/">${esc(t("notfound.home"))}</a></div>`;
  }

  // =====================================================================
  // Events
  // =====================================================================
  document.addEventListener("click", (event) => {
    const gl = event.target.closest(".gl");
    if (gl) { showTermPop(gl); return; }
    if (!event.target.closest("#gl-pop")) hideTermPop();
    const target = event.target.closest("[data-action], [data-lang], .segmented button, mark.hl");
    if (!target) {
      if (!event.target.closest("#hl-pop")) setTimeout(() => { const s = window.getSelection(); if (!s || s.isCollapsed) hideHlPop(); }, 0);
      return;
    }
    if (target.matches("mark.hl")) {
      const r = target.getBoundingClientRect();
      showPop(r, `<button type="button" data-action="hl-remove" data-hid="${esc(target.dataset.hid)}">${icon("trash")} ${esc(t("hl.remove"))}</button>`);
      $("#hl-pop").dataset.mark = target.dataset.hid;
      $("#hl-pop button")?.focus();
      return;
    }
    if (target.dataset.lang) { setLanguage(target.dataset.lang); return; }
    const seg = target.closest(".segmented");
    if (seg && target.dataset.value) {
      const which = seg.dataset.setting;
      if (which === "level" || which === "level-inline") setLevel(target.dataset.value);
      if (which === "theme") { state.theme = target.dataset.value; save(); applySettings(); }
      return;
    }
    switch (target.dataset.action) {
      case "bookmark": {
        let title; try { title = JSON.parse(target.dataset.title); } catch { title = target.dataset.title; }
        toggleBookmark(target.dataset.type, target.dataset.id, title);
        const on = isBookmarked(target.dataset.type, target.dataset.id);
        target.setAttribute("aria-pressed", String(on));
        target.innerHTML = `${icon(on ? "bookmarkFill" : "bookmark")} <span>${esc(on ? t("common.saved") : t("common.save"))}</span>`;
        break;
      }
      case "unbookmark":
        state.bookmarks = state.bookmarks.filter((b) => !(b.type === target.dataset.type && b.id === target.dataset.id));
        save(); toast(t("bm.removed")); render({ keepScroll: true });
        break;
      case "hl-add": addHighlight(); break;
      case "hl-remove": removeHighlight(target.dataset.hid); break;
      case "hl-remove-list": removeHighlight(target.dataset.hid); render({ keepScroll: true }); break;
      case "settings": openSettings(); break;
      case "refresh": forceRefresh(target.dataset.name); break;
      case "explain": {
        const key = target.dataset.key;
        if (openExplain.has(key)) openExplain.delete(key); else openExplain.add(key);
        const b = data.bills.bills.find((x) => x.key === key);
        const card = target.closest(".bill-card");
        if (b && card) { card.outerHTML = billCard(b); $(`[data-action="explain"][data-key="${CSS.escape(key)}"]`)?.focus(); }
        break;
      }
      case "policy-explain": {
        const id = target.dataset.id;
        if (openPolicy.has(id)) openPolicy.delete(id); else openPolicy.add(id);
        const doc = data.policy.documents.find((x) => x.id === id);
        const card = target.closest("article");
        if (doc && card) { card.outerHTML = policyCard(doc); $(`[data-action="policy-explain"][data-id="${CSS.escape(id)}"]`)?.focus(); }
        break;
      }
      case "home-tab": {
        homeTab = target.dataset.tab;
        $$('[data-action="home-tab"]').forEach((b) => b.setAttribute("aria-selected", String(b === target)));
        $$(".updates .tab-panel").forEach((p) => { p.hidden = p.id !== `hp-${homeTab}`; });
        break;
      }
      case "font-down": case "font-up": {
        const step = target.dataset.action === "font-up" ? 0.1 : -0.1;
        state.fontScale = Math.min(1.6, Math.max(0.85, Math.round((state.fontScale + step) * 100) / 100));
        save(); applySettings(); toast(`${t("settings.textSize")}: ${Math.round(state.fontScale * 100)}%`);
        break;
      }
      case "theme-toggle": {
        state.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        save(); applySettings();
        break;
      }
      case "suggest": pendingSearch = target.dataset.q; if (location.hash === "#/search") render(); else location.hash = "#/search"; break;
      case "search-library": pendingSearch = target.dataset.q; location.hash = "#/search"; break;
      case "clear-all":
        if (confirm(t("my.clearConfirm"))) {
          // Go to the home page afterwards: opening a chapter would start a new reading history.
          clearMyData(); devCache = null; toast(t("my.cleared")); applySettings();
          if (location.hash === "#/" || location.hash === "") render(); else location.hash = "#/";
        }
        break;
      case "lang-open": openLangSheet(); break;
      case "lang-close": closeLangSheet(); break;
      case "gl-close": hideTermPop(true); break;
      case "xp-pick": {
        const out = $("#xp-out");
        if (out) { out.innerHTML = explainCard(target.dataset.id); out.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
        const input = $("#xp-input"); if (input) input.value = glText(target.dataset.id, "term");
        break;
      }
      case "pick-process": {
        const pf = $("#pk-form");
        const proc = feat.byId[target.dataset.pid];
        if (pf && proc) { pf.innerHTML = addForm(proc); pf.scrollIntoView({ block: "start", behavior: "smooth" }); $("select, input", pf)?.focus({ preventScroll: true }); }
        break;
      }
      case "add-journey": {
        const form = target.closest("form");
        const f = readForm(form);
        const who = f.who || "me"; delete f.who;
        const j = { id: `j${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, pid: form.dataset.pid, who, f, done: {}, created: new Date().toISOString() };
        state.journeys.push(j); save();
        toast(t("tr.added"));
        location.hash = `#/track/j/${j.id}`;
        break;
      }
      case "toggle-stage": {
        const j = findJourney(target.dataset.jid);
        if (!j) break;
        j.done = j.done || {};
        if (j.done[target.dataset.stage]) delete j.done[target.dataset.stage]; else j.done[target.dataset.stage] = true;
        save(); render({ keepScroll: true });
        break;
      }
      case "remove-journey":
        if (confirm(t("tr.stopConfirm"))) {
          state.journeys = state.journeys.filter((j) => j.id !== target.dataset.jid); save();
          toast(t("tr.stopped")); location.hash = "#/track";
        }
        break;
      case "refresh-devs": refreshDevelopments(); break;
      case "private-toggle":
        if (!privateMode) {
          if (!confirm(t("pv.confirmOn"))) break;
          privateMode = true;
          try { sessionStorage.setItem("newslens.private", "1"); } catch { /* still private in memory */ }
          toast(t("pv.onToast"));
        } else {
          // Leaving private mode: forget everything done while it was on and go back to what was saved before.
          privateMode = false;
          try { sessionStorage.removeItem("newslens.private"); } catch { /* nothing */ }
          const stored = Object.assign(DEFAULTS(), readStore());
          for (const k of Object.keys(state)) delete state[k];
          Object.assign(state, stored);
          devCache = null; searchIndex = null; gIndex = null;
          toast(t("pv.offToast"));
          loadLang(state.lang).then(() => { applySettings(); render({ keepScroll: true }); });
          break;
        }
        applySettings(); render({ keepScroll: true });
        break;
    }
  });

  document.addEventListener("mouseup", () => setTimeout(onSelectionEnd, 10));
  document.addEventListener("touchend", () => setTimeout(onSelectionEnd, 300));
  document.addEventListener("keyup", (e) => {
    if (e.shiftKey || e.key === "Shift") onSelectionEnd();
    if (e.key === "Escape") { hideHlPop(); closeSettings(); closeLangSheet(); hideTermPop(true); }
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("mark.hl, .gl, .pk-item")) { e.preventDefault(); e.target.click(); }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && e.target.matches?.("#pk-input, .pk-item")) {
      e.preventDefault();
      const items = $$(".pk-item");
      const i = items.indexOf(e.target);
      const next = e.key === "ArrowDown" ? items[Math.min(i + 1, items.length - 1)] : (i <= 0 ? $("#pk-input") : items[i - 1]);
      next?.focus();
    }
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target.matches?.('[role="tab"]')) {
      const tabs = $$('[role="tab"]', e.target.parentElement);
      const i = tabs.indexOf(e.target) + (e.key === "ArrowRight" ? 1 : -1);
      const nextTab = tabs[(i + tabs.length) % tabs.length];
      nextTab.focus(); nextTab.click();
    }
    if (e.key === "/" && !e.target.closest?.("input, textarea, select")) { e.preventDefault(); location.hash = "#/search"; }
  });

  // Filters (bills and policy) and live search
  let filterTimer;
  document.addEventListener("input", (e) => {
    const form = e.target.closest("form[data-form]");
    if (form && form.dataset.form === "journey") {
      const j = findJourney(form.dataset.jid);
      if (!j) return;
      if (e.target.name === "who") j.who = e.target.value; else { j.f = j.f || {}; j.f[e.target.name] = e.target.value.trim().slice(0, 60); }
      save();
      clearTimeout(filterTimer);
      filterTimer = setTimeout(() => { if (e.target.type !== "text" && e.target.type !== "number") render({ keepScroll: true }); }, 400);
      return;
    }
    if (form && form.dataset.form === "devs") {
      devFilter[e.target.name] = e.target.value;
      const box = $("#why-body"); const j = box && findJourney(box.dataset.jid); const proc = j && feat.byId[j.pid];
      if (proc) { const id = e.target.id; renderWhy(j, proc, confirmedDisruptions(j, proc), devCache); document.getElementById(id)?.focus(); }
      return;
    }
    if (form && (form.dataset.form === "explain" || form.dataset.form === "add-journey")) return;
    if (e.target.id === "pk-input") { const list = $("#pk-list"); if (list) list.innerHTML = pickerList(e.target.value); return; }
    if (form) {
      filters[e.target.name] = e.target.value;
      clearTimeout(filterTimer);
      const isText = e.target.type === "search";
      filterTimer = setTimeout(() => {
        const body = $("#tab-body");
        if (!body) return;
        const focusId = e.target.id, pos = e.target.selectionStart;
        if (form.dataset.form === "bills") renderBillList(body); else renderPolicyList(body);
        const el = document.getElementById(focusId);
        if (el) { el.focus(); if (isText && pos != null) el.setSelectionRange(pos, pos); }
      }, isText ? 220 : 0);
      return;
    }
    if (e.target.id === "search-input") {
      clearTimeout(filterTimer);
      const value = e.target.value;
      // The search words are never put in the address bar or saved.
      filterTimer = setTimeout(() => renderResults(value), 200);
    }
  });
  document.addEventListener("submit", (e) => {
    if (e.target.id === "search-form") e.preventDefault();
    if (e.target.dataset.form === "explain") {
      e.preventDefault();
      const q = $("#xp-input", e.target)?.value || "";
      const out = $("#xp-out");
      if (out && q.trim()) out.innerHTML = explainResults(q);
    }
  });
  async function refreshDevelopments() {
    toast(t("toast.refreshing"));
    for (const n of ["policy", "news", "bills", "daily-news", "press"]) {
      try { const res = await api(`/api/refresh/${n}`, { method: "POST" }); if (n === "policy" && res && !res.started && res.message) toast(res.message); } catch { /* shown below */ }
      try { await loadLive(n, true); } catch { /* the page says which sources failed */ }
    }
    devCache = null;
    render({ keepScroll: true });
  }

  // Settings sheet
  let settingsReturn = null;
  function openSettings() {
    settingsReturn = document.activeElement;
    $("#settings-sheet").hidden = false; $("#settings-backdrop").hidden = false;
    $("#settings-close").focus();
  }
  function closeSettings() {
    if ($("#settings-sheet").hidden) return;
    $("#settings-sheet").hidden = true; $("#settings-backdrop").hidden = true;
    settingsReturn?.focus?.();
  }
  $("#settings-open").addEventListener("click", openSettings);
  $("#settings-close").addEventListener("click", closeSettings);
  $("#settings-backdrop").addEventListener("click", closeSettings);
  $("#settings-sheet").addEventListener("keydown", (e) => {
    if (e.key !== "Tab") return;
    const items = $$("button", $("#settings-sheet"));
    if (e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items[items.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === items[items.length - 1]) { e.preventDefault(); items[0].focus(); }
  });
  $("#font-down").addEventListener("click", () => { state.fontScale = Math.max(0.85, Math.round((state.fontScale - 0.1) * 100) / 100); save(); applySettings(); });
  $("#font-up").addEventListener("click", () => { state.fontScale = Math.min(1.6, Math.round((state.fontScale + 0.1) * 100) / 100); save(); applySettings(); });
  $("#search-open").addEventListener("click", () => { location.hash = "#/search"; });
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", applySettings);

  // Icons in the page shell
  $("#search-open").innerHTML = icon("search");
  $("#settings-open").innerHTML = icon("settings");
  $("#settings-close").innerHTML = icon("close");
  $$("[data-icon]").forEach((el) => { el.innerHTML = icon(el.dataset.icon); });

  window.addEventListener("hashchange", () => render({ fromNav: true }));
  $("#lang-backdrop").addEventListener("click", closeLangSheet);
  (async () => {
    await loadLang("en");
    if (state.lang !== "en" && !(await loadLang(state.lang))) state.lang = "en";
    applySettings();
    await render();
    if (await loadFeatures()) { watchTerms(); linkTerms(); }
  })();
})();
