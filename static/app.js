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
  const state = Object.assign({
    lang: "en", level: "simple", theme: "system", fontScale: 1,
    bookmarks: [], highlights: [], progress: {}, history: [],
  }, readStore());
  if (!["en", "es"].includes(state.lang)) state.lang = "en";
  if (!["simple", "standard", "detailed"].includes(state.level)) state.level = "simple";
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); storageOk = true; }
    catch { storageOk = false; }
  }

  // =====================================================================
  // Interface text (English / Spanish)
  // =====================================================================
  const T = {
    en: {
      skip: "Skip to main content",
      "nav.home": "Home", "nav.homeShort": "Home", "nav.library": "Library", "nav.congress": "Congress & Policy",
      "nav.congressShort": "Congress", "nav.my": "My Library", "nav.myShort": "Saved", "nav.search": "Search",
      "settings.title": "Reading settings", "settings.textSize": "Text size", "settings.smaller": "Smaller text",
      "settings.larger": "Larger text", "settings.level": "Reading level",
      "settings.levelHelp": "Simple, Standard, and Detailed are separately written versions, not just bigger or smaller text.",
      "settings.theme": "Appearance", "theme.system": "Automatic", "theme.light": "Light", "theme.dark": "Dark",
      "common.close": "Close",
      "footer.disclaimer": "NewsLens provides general educational information, not legal advice. Laws and policies change. Always check the official sources linked on each page, and talk to an immigration attorney or a DOJ-accredited representative about your own situation.",
      "footer.free": "Free and open: no account, no ads, no AI service. Your bookmarks stay in this browser.",
      "level.simple": "Simple", "level.standard": "Standard", "level.detailed": "Detailed",
      "level.simple.note": "Simple: short sentences and everyday words.",
      "level.standard.note": "Standard: more detail, still written for non-lawyers.",
      "level.detailed.note": "Detailed: legal terms, exceptions, and citations.",
      "greet.morning": "Good morning", "greet.afternoon": "Good afternoon", "greet.evening": "Good evening",
      "home.todaysReading": "Today's Reading", "home.startReading": "Start reading", "home.continue": "Continue",
      "home.minutes": "{n} min read", "home.updates": "Latest official updates",
      "home.updatesSub": "Downloaded from the Federal Register and Congress's official bill records. These are official documents, not news stories.",
      "home.continueReading": "Continue reading", "home.explore": "Explore topics",
      "home.noHistory": "Chapters you open will appear here so you can pick up where you left off.",
      "home.seeAll": "See all",
      "home.yourReading": "Your reading", "home.progressNone": "Start with today's reading. Each chapter takes only a few minutes.",
      "home.progressSome": "{a} of {b} chapters read · books started: {n}", "home.progressPct": "{n}% of the library read",
      "home.updatesTitle": "Immigration updates", "home.howChecked": "How these updates are checked",
      "home.tabNews": "News", "home.tabPolicy": "Policy", "home.tabBills": "Congress", "home.tabAgency": "USCIS",
      "home.moreNews": "See all news", "home.morePolicy": "See all policy updates", "home.moreBills": "See all bills", "home.moreAgency": "See all agency news",
      "home.shelf": "Browse the library", "home.updatesKinds": "Kinds of updates",
      "reader.lang": "Language", "reader.pctRead": "{n}% read", "reader.toolbar": "Reading tools",
      "theme.toggle": "Switch between light and dark appearance",
      "kind.legend.proposed": "Proposed legislation", "kind.legend.law": "Enacted law", "kind.legend.rule": "Agency regulation",
      "kind.legend.court": "Court decision", "kind.legend.exec": "Executive action", "kind.legend.agency": "Agency notice or news",
      "common.readMore": "Read more", "common.officialSource": "Official source", "common.save": "Save", "common.saved": "Saved",
      "common.remove": "Remove", "common.updated": "Updated {when}", "common.refresh": "Check for updates",
      "common.loading": "Loading…", "common.officialSummary": "Official summary (not simplified)",
      "common.englishOnly": "Official text, available in English only.", "common.newTab": "(opens in a new tab)",
      "common.unavailable": "Not available right now",
      "common.checking": "Checking the official sources… this can take up to a minute.",
      "common.neverFetched": "NewsLens hasn't downloaded this yet. It needs an internet connection the first time.",
      "common.lastError": "The last check failed ({when}). Showing the most recent saved copy.",
      "common.chapters": "{n} chapters", "common.chapter": "Chapter {n}",
      "common.of": "{a} of {b}", "common.allTopics": "All topics", "common.all": "All",
      "library.title": "Immigration Library",
      "library.sub": "Short, sourced readings in plain language. Pick a book and read one chapter at a time.",
      "library.progress": "{a} of {b} chapters read", "library.contentNote": "Library content written from official sources; each chapter shows its sources and the date it was last checked.",
      "book.chapters": "Chapters", "book.related": "Related bills in Congress", "book.relatedNone": "No bills on this topic are being followed yet.",
      "book.start": "Start chapter 1", "book.resume": "Resume",
      "reader.definitions": "Key terms", "reader.example": "Example", "reader.exampleNote": "This example is invented to explain the idea. It is not legal advice and not a real case.",
      "reader.why": "Why this matters", "reader.sources": "Sources", "reader.lastVerified": "Last checked {date}",
      "reader.timeSensitive": "Time-sensitive information",
      "reader.timeSensitiveDefault": "Parts of this topic can change through new laws, rules, or court decisions. Check the official sources below for the latest.",
      "reader.prev": "Previous", "reader.next": "Next", "reader.backToBook": "Back to the book",
      "reader.complete": "Chapter complete", "reader.bookDone": "You finished this book.",
      "reader.hlHelp": "Tip: select any words in the reading to highlight them.",
      "reader.published": "Page date: {date}", "reader.accessed": "Accessed {date}", "reader.supports": "Supports: {text}",
      "reader.notFound": "That chapter wasn't found.",
      "hl.add": "Highlight", "hl.remove": "Remove highlight", "hl.added": "Highlighted", "hl.removed": "Highlight removed",
      "bm.added": "Saved to My Library", "bm.removed": "Removed from My Library",
      "congress.title": "Congress & Policy",
      "congress.sub": "Follow immigration bills in Congress and official policy changes, each linked to the original record.",
      "congress.tabBills": "Bills in Congress", "congress.tabPolicy": "Policy updates", "congress.tabCourts": "Court decisions",
      "congress.kinds": "Congress writes bills. A bill becomes law only after both the House and the Senate pass it and the President signs it (or Congress overrides a veto). Executive actions and agency rules are separate, and courts can block or interpret all of them.",
      "congress.watchlist": "Showing the {n} immigration bills NewsLens follows. Status, dates, and sponsors come from the official record, not from NewsLens.",
      "congress.keyHint": "To also find other recently active immigration bills automatically, add a free Congress.gov API key (see the README).",
      "congress.discovered": "Includes immigration bills found automatically with your Congress.gov API key.",
      "congress.source": "Source: official bill records from GovInfo (U.S. Government Publishing Office / Library of Congress).",
      "filter.topic": "Topic", "filter.status": "Status", "filter.session": "Congress", "filter.search": "Search",
      "filter.category": "Type", "filter.state": "Status", "filter.searchBills": "Bill number or words…",
      "filter.none": "No bills match these filters.", "filter.noneDocs": "No documents match these filters.",
      "bill.introduced": "Introduced", "bill.sponsor": "Sponsor", "bill.cosponsors": "{n} cosponsors",
      "bill.lastAction": "Last action", "bill.explain": "Explain in simple terms", "bill.hideExplain": "Hide explanation",
      "bill.details": "Full details", "bill.congressGov": "Congress.gov", "bill.officialTitle": "Official title (English)",
      "bill.q1": "What is this bill trying to do?", "bill.q2": "Why was it introduced?", "bill.q3": "Who could be affected?",
      "bill.q4": "What would change if it became law?", "bill.q4law": "What changed when it became law?",
      "bill.q5": "Is this already a law?", "bill.q6": "What happens next?",
      "bill.noExplain": "NewsLens hasn't written a plain-language explanation for this bill yet. The official Congressional Research Service summary is below.",
      "bill.impacts": "Possible effects if enacted (as described in the official summary)", "bill.impactsLaw": "Effects described in the official summary",
      "bill.explainedFrom": "Explanation written from: {src}",
      "bill.crs": "Official summary by the Congressional Research Service", "bill.crsVersion": "Version: {v} ({date})",
      "bill.timeline": "Official actions", "bill.committees": "Committees", "bill.record": "Official record (XML)",
      "bill.notFound": "That bill isn't in NewsLens's list.", "bill.congressN": "{n} Congress ({years})",
      "bill.lawYes": "Yes. It became {law} on {date}.", "bill.lawYesNoDate": "Yes. It became {law}.",
      "bill.lawNo": "No. Its current stage is “{stage}.”", "bill.lawOneChamber": "Passing one chamber is not the same as becoming law.",
      "next.introduced": "The bill is waiting for action, usually in a committee. Committees can hold hearings, change the bill, and vote to send it to the full House or Senate. Many bills never move past this stage. If it isn't passed by both chambers and signed before this Congress ends on {end}, it dies and would have to be introduced again.",
      "next.passed_house": "The Senate would also have to pass the same text. Then it would go to the President. If that doesn't happen before this Congress ends on {end}, the bill dies.",
      "next.passed_senate": "The House would also have to pass the same text. Then it would go to the President. If that doesn't happen before this Congress ends on {end}, the bill dies.",
      "next.passed_both": "Both chambers have passed it. If they passed the same text, it goes to the President next; if not, they must first agree on one version.",
      "next.to_president": "The President can sign it into law or veto it. Under the Constitution, if the President does neither within 10 days (Sundays excepted) while Congress is in session, it becomes law without a signature.",
      "next.vetoed": "Congress can override a veto with a two-thirds vote in both the House and the Senate. Otherwise, it does not become law.",
      "next.law": "It is law now. Agencies may write rules to carry it out, and courts may be asked to review it. Check the official sources for how it is being put into practice.",
      "next.did_not_become_law": "That Congress has ended without this bill becoming law, so it died. A similar bill could be introduced in a new Congress.",
      "status.introduced": "Introduced", "status.in_committee": "In committee", "status.passed_house": "Passed House",
      "status.passed_senate": "Passed Senate", "status.passed_both": "Passed both chambers", "status.to_president": "Sent to President",
      "status.vetoed": "Vetoed", "status.became_law": "Became law", "status.signed_into_law": "Signed into law",
      "status.did_not_become_law": "Did not become law",
      "step.introduced": "Introduced", "step.in_committee": "Committee", "step.passed_house": "House",
      "step.passed_senate": "Senate", "step.to_president": "President", "step.law": "Law",
      "policy.sub": "Official documents from the Federal Register: presidential actions and rules and notices from USCIS, the immigration courts (EOIR), ICE, and CBP.",
      "policy.caveat": "Status comes only from each document's own dates. NewsLens does not track later changes, lawsuits, or court orders that may delay or block a policy. Always open the official document.",
      "cat.executive": "Executive action", "cat.agency_rule": "Agency rule", "cat.agency_notice": "Agency notice",
      "pstate.proposed": "Proposed — not in effect", "pstate.scheduled": "Scheduled to take effect {date}",
      "pstate.took_effect": "Federal Register effective date: {date}", "pstate.final_rule": "Final rule", "pstate.notice": "Notice",
      "pstate.presidential": "Presidential document", "pstate.commentsOpen": "Public comments open until {date}",
      "pstate.f.scheduled": "Scheduled to take effect", "pstate.f.took_effect": "Has an effective date",
      "policy.explain": "What does this mean?", "policy.hide": "Hide",
      "policy.q1": "What happened?", "policy.q2": "When did it happen?", "policy.q3": "What was the policy before?",
      "policy.q4": "What changed?", "policy.q5": "Who could be affected?", "policy.q6": "When does it take effect?",
      "policy.q7": "Is it in effect, proposed, delayed, or blocked?", "policy.q8": "Where can I read the official information?",
      "policy.a1": "{agency} published this {type} in the Federal Register.",
      "policy.a2pub": "Published on {date}.", "policy.a2sign": "Signed on {date}.",
      "policy.a3": "Federal Register documents usually explain the earlier rules in their “Background” or “Supplementary Information” section. NewsLens doesn't summarize that automatically, so please read that part of the official document.",
      "policy.a4": "Here is the official summary, word for word:", "policy.a4none": "This document has no official summary. Please read the document itself.",
      "policy.a5": "NewsLens can't determine this automatically. The official document's summary and “Supplementary Information” describe who is covered.",
      "policy.a6eff": "The document lists an effective date of {date}.", "policy.a6none": "No effective date is listed in the Federal Register's data.",
      "policy.a6dates": "The document's own “Dates” section says: {text}",
      "policy.a7": "Based on the document itself: {state}.", "policy.a7caveat": "Later actions or court orders could have changed this. NewsLens does not track them.",
      "policy.a8": "Read the full document on the Federal Register:",
      "policy.notFound": "That document isn't in the latest download.",
      "courts.title": "Court decisions",
      "courts.body": "Court decisions can interpret immigration laws or block policies. NewsLens doesn't track court cases automatically yet, because there is no free official data feed that covers them reliably. Use these official sources:",
      "courts.scotus": "Supreme Court opinions", "courts.scotusD": "Decisions of the U.S. Supreme Court.",
      "courts.bia": "Board of Immigration Appeals and Attorney General decisions", "courts.biaD": "Precedent decisions that immigration judges must follow (from the Department of Justice).",
      "courts.uscourts": "Federal courts", "courts.uscourtsD": "How the federal court system works, and links to every court.",
      "my.title": "My Library", "my.local": "Saved only in this browser on this device. It isn't sent anywhere and doesn't sync to your other devices. Clearing your browser data deletes it.",
      "my.storageOff": "This browser is blocking storage (for example in private browsing), so saved items will disappear when you close the page.",
      "my.tabSaved": "Saved", "my.tabHighlights": "Highlights", "my.tabProgress": "Progress & history",
      "my.noSaved": "Nothing saved yet. Use the Save button on any chapter, bill, or policy.",
      "my.noHl": "No highlights yet. Select words while reading a chapter, then tap “Highlight.”",
      "my.noHistory": "You haven't opened any chapters yet.",
      "my.chapters": "Chapters", "my.bills": "Bills", "my.policies": "Policy updates",
      "my.statRead": "Chapters finished", "my.statSaved": "Saved items", "my.statHl": "Highlights", "my.statBooks": "Books finished",
      "my.recent": "Recently opened", "my.clear": "Clear all my data", "my.clearConfirm": "Delete all bookmarks, highlights, and reading progress saved in this browser? This can't be undone.",
      "my.cleared": "Your saved data was deleted.", "my.hlIn": "{level} · {lang}",
      "search.title": "Search", "search.placeholder": "Search topics, chapters, bills…",
      "search.note": "Searches NewsLens's own library, bills, and policy documents on this device. It is a word search, not a lawyer or an AI assistant.",
      "search.try": "Try:", "search.none": "No results for “{q}”. Try fewer or simpler words.",
      "search.chapters": "Library chapters", "search.terms": "Key terms", "search.bills": "Bills", "search.policies": "Policy documents",
      "search.results": "{n} results",
      "topic.enforcement": "Enforcement", "topic.border": "Border", "topic.work": "Work", "topic.general": "Immigration policy",
      "kind.bill": "Bill in Congress",
      "toast.refreshing": "Checking the official sources…",
      "toast.staticRefresh": "Showing the newest copy published on this site. The public site re-checks the official sources automatically twice a day.",
      "notfound.title": "Page not found", "notfound.body": "That page doesn't exist.", "notfound.home": "Go home",
      "err.content": "The library couldn't be loaded. Is NewsLens still running in Terminal?",
      // Version 2.1 additions
      "dn.title": "Daily Immigration News",
      "dn.sub": "Up to five plain-language summaries of new immigration developments each day. Each one is written from official sources and checked by a second reviewer before it appears. News is not law: each story says what kind of development it is.",
      "dn.edition": "Edition of {date}",
      "dn.count": "{n} of {target} daily summaries published",
      "dn.noneToday": "No new edition has been published yet today ({date}). The latest edition is from {latest}.",
      "dn.empty": "No verified news summaries have been published yet.",
      "dn.notVerified": "{n} more summary(ies) for this day are still awaiting review and are not shown.",
      "dn.read": "Read the summary",
      "dn.previous": "Previous days",
      "dn.archive": "News archive",
      "dn.archiveSub": "Every edition of Daily Immigration News, newest first. Summaries are never re-dated or recycled.",
      "dn.source": "Source",
      "dn.published": "Published {date}",
      "dn.verifiedOn": "Verified {date}",
      "dn.verifiedBadge": "Verified summary",
      "dn.s1": "What happened?", "dn.s2": "Why does it matter?", "dn.s3": "Who may be affected?",
      "dn.s4": "Background", "dn.s5": "What kind of development is this?", "dn.s6": "Sources",
      "dn.kind.official": "Official source", "dn.kind.court": "Court record", "dn.kind.reporting": "News reporting (context only)",
      "dn.checked": "This summary was checked against these sources on {date}.",
      "dn.agencyUpdates": "New from official agencies",
      "dn.agencyUpdatesSub": "The newest USCIS announcements and alerts, in the agency's own words (not summarized or verified by NewsLens).",
      "dn.backArchive": "All news",
      "dn.notFound": "This news summary isn't available.",
      "dn.alert": "USCIS alert",
      "ek.proposal": "Proposal (not law)", "ek.regulation": "Regulation", "ek.enacted_law": "Enacted law",
      "ek.congressional_action": "Action in Congress", "ek.court_ruling": "Court ruling", "ek.executive_action": "Executive action",
      "ek.agency_announcement": "Agency announcement", "ek.other": "Other development",
      "cp.title": "Congress & Policy Updates",
      "cp.sub": "Official rules, proposed rules, and executive actions from the Federal Register, with their legal status. Checked explanations come first, newest first; each card shows the publication date and, separately, any effective date.",
      "cp.newest": "The newest immigration document in the Federal Register is from {date}.",
      "cp.awaitingMore": "{n} other recent document(s) are awaiting a checked explanation.",
      "brief.title": "Today's Immigration Brief",
      "brief.today": "{n} official update(s) published today, {date}.",
      "brief.noneToday": "No new official updates were published today ({date}). These are the most recent ones, with their real dates.",
      "brief.sub": "From the Federal Register and USCIS. NewsLens explains what kind of document each one is; the official text is linked.",
      "brief.lastChecked": "Last checked {when}",
      "brief.published": "Published {date}",
      "brief.inSimpleTerms": "In simple terms",
      "brief.agencyWords": "In the agency's own words",
      "brief.pressRelease": "Agency press release",
      "brief.pressNote": "This is the agency's own announcement, not independent news.",
      "home.featured": "Featured reading",
      "home.congress": "Bills in Congress",
      "home.congressSub": "Latest official actions on the immigration bills NewsLens follows.",
      "home.congressNone": "Congress data isn't available right now.",
      "fresh.stale": "Warning: this information is {hours} hours old because the last automatic check didn't finish. It may be out of date.",
      "fresh.lastVerified": "Last verified with the official source: {when}",
      "tab.bills": "Bills", "tab.laws": "Enacted laws", "tab.executive": "Executive actions", "tab.rules": "Agency rules & notices",
      "tab.courts": "Court rulings", "tab.news": "Agency news",
      "kinds.toggle": "How are bills, laws, rules, and court rulings different?",
      "laws.intro": "These bills passed both the House and the Senate and became law. NewsLens lists only the immigration bills it follows; other laws with immigration provisions (for example, broad budget laws) may not appear here. Laws can still be challenged in court.",
      "laws.none": "None of the bills NewsLens follows has become law yet.",
      "exec.intro": "Presidential documents, such as executive orders and proclamations, published in the Federal Register. They direct federal agencies; they are not laws passed by Congress, and courts can review them.",
      "rules.intro": "Rules, proposed rules, and notices from USCIS, the immigration courts (EOIR), ICE, and CBP, published in the Federal Register.",
      "news.intro": "Press releases from USCIS's official news feed. They are the agency's own announcements and point of view, not independent news. NewsLens shows them word for word and does not rewrite them.",
      "news.none": "No agency news is available right now.",
      "news.official": "Official text, available in English only.",
      "stage.label": "Stage {a} of {b}: {name}",
      "doctype.Rule": "Final rule", "doctype.Proposed Rule": "Proposed rule", "doctype.Notice": "Notice", "doctype.Presidential Document": "Presidential document",
      "fr.button": "Federal Register",
      "pq.q1": "What happened?", "pq.q2": "What does it mean in simple terms?", "pq.q3": "Who could be affected?",
      "pq.q4": "Is it a proposal or an active change?", "pq.q5": "When did it happen?", "pq.q6": "Where is the original source?",
      "simple.proposed": "{agency} has proposed a change to its rules. It is only a proposal: it is not in effect, and it can change after the public comments.",
      "simple.proposedComments": "Public comments are open until {date}.",
      "simple.scheduled": "{agency} published a final rule. It is scheduled to take effect on {date}.",
      "simple.tookEffect": "{agency} published a final rule. The effective date it gives is {date}.",
      "simple.finalRule": "{agency} published a final rule. The official document says when it takes effect.",
      "simple.notice": "{agency} published an official notice. Notices announce things such as fee updates, program designations, or procedures. Read the document to see exactly what it changes.",
      "simple.presidential": "The President issued this document (for example, an executive order or a proclamation). It tells federal agencies what to do or sets policy. It is not a law passed by Congress, and courts can review it.",
      "active.proposed": "A proposal. It is not in effect.",
      "active.scheduled": "A final rule that is scheduled to take effect on {date}.",
      "active.tookEffect": "A final rule with an effective date of {date}.",
      "active.finalRule": "A final rule. Check the official document for its effective date.",
      "active.notice": "An official notice. Check the document for any effective date.",
      "active.presidential": "A presidential action, effective as the document states.",
      "active.caveat": "NewsLens does not track later changes or court orders that may delay or block it.",
      "overview": "Overview",
      "ts.short": "Laws, rules, and court orders on this topic can change.",
      "ts.show": "Read the latest details",
      "reader.supportsEn": "(source notes in English)",
      // Version 2.2: explanation library
      "ex.read": "Read the explanation",
      "ex.awaiting": "Explanation awaiting fact check",
      "ex.awaitingBody": "A plain-language explanation has been written but its facts haven't been checked against the official sources yet, so it isn't shown. This page shows only the official facts. Read the official document for the details.",
      "ex.notWritten": "No plain-language explanation yet",
      "ex.notWrittenBody": "NewsLens hasn't written a plain-language explanation for this document yet. Everything below comes directly from the official record. Read the official document for the details.",
      "ex.unconfirmed": "Legal status unconfirmed",
      "ex.unconfirmedTitle": "We could not confirm whether this is in effect today",
      "ex.unconfirmedBody": "The explanation below describes what the official document says; that part was checked. Whether it can be enforced right now could not be confirmed, so NewsLens does not say whether it is in effect.",
      "ex.uncertain": "What is uncertain",
      "ex.needed": "What would confirm it",
      "ex.recordsThrough": "Records checked through {date} (checked on {checked}).",
      "ex.statusCheck": "Legal status: {summary}",
      "ex.statusChecked": "Legal status checked on {checked}, using records through {date}.",
      "ex.aiCheck": "How this was checked: an automated AI source check (Claude agents) compared this explanation with the official sources listed. It was not reviewed by a lawyer.",
      "ex.humanReview": "Reviewed by {who} ({qual}) on {date}.",
      "ex.s1": "What happened?", "ex.s2": "What does this mean in simple terms?", "ex.s3": "What was the rule before?",
      "ex.s4": "What would change?", "ex.s4done": "What changed?", "ex.s5": "Who could be affected?",
      "ex.s6": "Is this already law?", "ex.s7": "Why does this matter?", "ex.s8": "Where does this information come from?",
      "ex.whyIntroduced": "Why was it introduced?",
      "ex.beforeUnknown": "The official sources NewsLens reviewed don't describe the earlier rule, so it isn't summarized here.",
      "ex.checked": "The facts in this explanation were checked against these sources on {date}.",
      "ex.official": "Read the official summary (English)",
      "ex.liveStatus": "Latest official record",
      "ex.officialTitle": "Official title",
      "ex.prev": "Previous", "ex.next": "Next", "ex.backBills": "All bills", "ex.backPolicy": "All policy updates",
      "ex.explained": "Explained",
      "ex.disclaimer": "This explanation is general information to help you understand official documents. It is not legal advice and may not fit your situation. For advice about your case, talk to an immigration attorney or a DOJ-accredited representative.",
      "ex.explainedCount": "Checked plain-language explanations: {a} of {b} (legal status unconfirmed: {u}). No explanation yet: {n}. Awaiting a fact check: {w}.",
      "about.doc": "About this document",
      "lk.bill": "Bill in Congress · a proposal", "lk.enacted_law": "Law passed by Congress", "lk.proposed_rule": "Proposed rule · not in effect",
      "lk.final_rule": "Final rule · agency regulation", "lk.interim_final_rule": "Interim final rule · agency regulation",
      "lk.presidential_action": "Presidential action", "lk.notice": "Agency notice",
    },
    es: {
      skip: "Ir al contenido principal",
      "nav.home": "Inicio", "nav.homeShort": "Inicio", "nav.library": "Biblioteca", "nav.congress": "Congreso y políticas",
      "nav.congressShort": "Congreso", "nav.my": "Mi biblioteca", "nav.myShort": "Guardado", "nav.search": "Buscar",
      "settings.title": "Ajustes de lectura", "settings.textSize": "Tamaño del texto", "settings.smaller": "Texto más pequeño",
      "settings.larger": "Texto más grande", "settings.level": "Nivel de lectura",
      "settings.levelHelp": "Sencillo, Estándar y Detallado son versiones escritas por separado, no solo texto más grande o más pequeño.",
      "settings.theme": "Apariencia", "theme.system": "Automático", "theme.light": "Claro", "theme.dark": "Oscuro",
      "common.close": "Cerrar",
      "footer.disclaimer": "NewsLens ofrece información educativa general, no asesoría legal. Las leyes y políticas cambian. Consulte siempre las fuentes oficiales enlazadas en cada página y hable con un abogado de inmigración o un representante acreditado por el Departamento de Justicia sobre su situación.",
      "footer.free": "Gratis y abierto: sin cuenta, sin anuncios, sin servicios de IA. Lo que guarde se queda en este navegador.",
      "level.simple": "Sencillo", "level.standard": "Estándar", "level.detailed": "Detallado",
      "level.simple.note": "Sencillo: oraciones cortas y palabras cotidianas.",
      "level.standard.note": "Estándar: más detalle, escrito para personas que no son abogados.",
      "level.detailed.note": "Detallado: términos legales, excepciones y citas.",
      "greet.morning": "Buenos días", "greet.afternoon": "Buenas tardes", "greet.evening": "Buenas noches",
      "home.todaysReading": "Lectura de hoy", "home.startReading": "Empezar a leer", "home.continue": "Continuar",
      "home.minutes": "{n} min de lectura", "home.updates": "Últimas novedades oficiales",
      "home.updatesSub": "Descargadas del Registro Federal (Federal Register) y de los registros oficiales de proyectos de ley del Congreso. Son documentos oficiales, no noticias.",
      "home.continueReading": "Seguir leyendo", "home.explore": "Explorar temas",
      "home.noHistory": "Los capítulos que abra aparecerán aquí para que pueda continuar donde se quedó.",
      "home.seeAll": "Ver todo",
      "home.yourReading": "Tu lectura", "home.progressNone": "Empieza con la lectura de hoy. Cada capítulo toma solo unos minutos.",
      "home.progressSome": "{a} de {b} capítulos leídos · libros empezados: {n}", "home.progressPct": "{n}% de la biblioteca leído",
      "home.updatesTitle": "Novedades de inmigración", "home.howChecked": "Cómo se verifican estas novedades",
      "home.tabNews": "Noticias", "home.tabPolicy": "Políticas", "home.tabBills": "Congreso", "home.tabAgency": "USCIS",
      "home.moreNews": "Ver todas las noticias", "home.morePolicy": "Ver todas las actualizaciones de políticas", "home.moreBills": "Ver todos los proyectos de ley", "home.moreAgency": "Ver todas las noticias de agencias",
      "home.shelf": "Explora la biblioteca", "home.updatesKinds": "Tipos de novedades",
      "reader.lang": "Idioma", "reader.pctRead": "{n}% leído", "reader.toolbar": "Herramientas de lectura",
      "theme.toggle": "Cambiar entre apariencia clara y oscura",
      "kind.legend.proposed": "Legislación propuesta", "kind.legend.law": "Ley promulgada", "kind.legend.rule": "Regulación de una agencia",
      "kind.legend.court": "Decisión judicial", "kind.legend.exec": "Acción ejecutiva", "kind.legend.agency": "Aviso o noticia de una agencia",
      "common.readMore": "Leer más", "common.officialSource": "Fuente oficial", "common.save": "Guardar", "common.saved": "Guardado",
      "common.remove": "Quitar", "common.updated": "Actualizado {when}", "common.refresh": "Buscar actualizaciones",
      "common.loading": "Cargando…", "common.officialSummary": "Resumen oficial (sin simplificar)",
      "common.englishOnly": "Texto oficial, disponible solo en inglés.", "common.newTab": "(se abre en una pestaña nueva)",
      "common.unavailable": "No disponible en este momento",
      "common.checking": "Consultando las fuentes oficiales… puede tardar hasta un minuto.",
      "common.neverFetched": "NewsLens todavía no ha descargado esta información. La primera vez necesita conexión a internet.",
      "common.lastError": "La última consulta falló ({when}). Se muestra la copia guardada más reciente.",
      "common.chapters": "{n} capítulos", "common.chapter": "Capítulo {n}",
      "common.of": "{a} de {b}", "common.allTopics": "Todos los temas", "common.all": "Todos",
      "library.title": "Biblioteca de inmigración",
      "library.sub": "Lecturas breves, con fuentes y en lenguaje sencillo. Elija un libro y lea un capítulo a la vez.",
      "library.progress": "{a} de {b} capítulos leídos", "library.contentNote": "El contenido de la biblioteca se escribió a partir de fuentes oficiales; cada capítulo muestra sus fuentes y la fecha en que se revisó por última vez.",
      "book.chapters": "Capítulos", "book.related": "Proyectos de ley relacionados en el Congreso", "book.relatedNone": "Todavía no se sigue ningún proyecto de ley sobre este tema.",
      "book.start": "Empezar el capítulo 1", "book.resume": "Continuar",
      "reader.definitions": "Términos clave", "reader.example": "Ejemplo", "reader.exampleNote": "Este ejemplo es inventado para explicar la idea. No es asesoría legal ni un caso real.",
      "reader.why": "Por qué es importante", "reader.sources": "Fuentes", "reader.lastVerified": "Revisado por última vez el {date}",
      "reader.timeSensitive": "Información que puede cambiar",
      "reader.timeSensitiveDefault": "Partes de este tema pueden cambiar por nuevas leyes, reglas o decisiones judiciales. Consulte las fuentes oficiales de abajo para ver lo más reciente.",
      "reader.prev": "Anterior", "reader.next": "Siguiente", "reader.backToBook": "Volver al libro",
      "reader.complete": "Capítulo terminado", "reader.bookDone": "Terminó este libro.",
      "reader.hlHelp": "Consejo: seleccione cualquier palabra de la lectura para resaltarla.",
      "reader.published": "Fecha de la página: {date}", "reader.accessed": "Consultada el {date}", "reader.supports": "Respalda: {text}",
      "reader.notFound": "No se encontró ese capítulo.",
      "hl.add": "Resaltar", "hl.remove": "Quitar resaltado", "hl.added": "Resaltado", "hl.removed": "Resaltado eliminado",
      "bm.added": "Guardado en Mi biblioteca", "bm.removed": "Quitado de Mi biblioteca",
      "congress.title": "Congreso y políticas",
      "congress.sub": "Siga los proyectos de ley de inmigración en el Congreso y los cambios oficiales de políticas, cada uno enlazado al registro original.",
      "congress.tabBills": "Proyectos de ley", "congress.tabPolicy": "Cambios de políticas", "congress.tabCourts": "Decisiones judiciales",
      "congress.kinds": "El Congreso escribe proyectos de ley. Un proyecto se convierte en ley solo cuando lo aprueban la Cámara de Representantes y el Senado y el presidente lo firma (o el Congreso anula un veto). Las acciones ejecutivas y las reglas de las agencias son algo distinto, y los tribunales pueden bloquearlas o interpretarlas.",
      "congress.watchlist": "Se muestran los {n} proyectos de ley de inmigración que sigue NewsLens. El estado, las fechas y los patrocinadores vienen del registro oficial, no de NewsLens.",
      "congress.keyHint": "Para encontrar automáticamente otros proyectos de inmigración con actividad reciente, agregue una clave gratuita de la API de Congress.gov (vea el README).",
      "congress.discovered": "Incluye proyectos de inmigración encontrados automáticamente con su clave de la API de Congress.gov.",
      "congress.source": "Fuente: registros oficiales de GovInfo (Oficina de Publicaciones del Gobierno / Biblioteca del Congreso).",
      "filter.topic": "Tema", "filter.status": "Estado", "filter.session": "Congreso", "filter.search": "Buscar",
      "filter.category": "Tipo", "filter.state": "Estado", "filter.searchBills": "Número o palabras…",
      "filter.none": "Ningún proyecto coincide con estos filtros.", "filter.noneDocs": "Ningún documento coincide con estos filtros.",
      "bill.introduced": "Presentado", "bill.sponsor": "Patrocinador", "bill.cosponsors": "{n} copatrocinadores",
      "bill.lastAction": "Última acción", "bill.explain": "Explicar en palabras sencillas", "bill.hideExplain": "Ocultar explicación",
      "bill.details": "Todos los detalles", "bill.congressGov": "Congress.gov", "bill.officialTitle": "Título oficial (en inglés)",
      "bill.q1": "¿Qué busca hacer este proyecto de ley?", "bill.q2": "¿Por qué se presentó?", "bill.q3": "¿A quién podría afectar?",
      "bill.q4": "¿Qué cambiaría si se convirtiera en ley?", "bill.q4law": "¿Qué cambió al convertirse en ley?",
      "bill.q5": "¿Ya es ley?", "bill.q6": "¿Qué pasa después?",
      "bill.noExplain": "NewsLens todavía no ha escrito una explicación sencilla de este proyecto. Abajo está el resumen oficial del Servicio de Investigación del Congreso (en inglés).",
      "bill.impacts": "Posibles efectos si se aprueba (según el resumen oficial)", "bill.impactsLaw": "Efectos descritos en el resumen oficial",
      "bill.explainedFrom": "Explicación escrita a partir de: {src}",
      "bill.crs": "Resumen oficial del Servicio de Investigación del Congreso (CRS)", "bill.crsVersion": "Versión: {v} ({date})",
      "bill.timeline": "Acciones oficiales", "bill.committees": "Comités", "bill.record": "Registro oficial (XML)",
      "bill.notFound": "Ese proyecto de ley no está en la lista de NewsLens.", "bill.congressN": "{n} Congreso ({years})",
      "bill.lawYes": "Sí. Se convirtió en {law} el {date}.", "bill.lawYesNoDate": "Sí. Se convirtió en {law}.",
      "bill.lawNo": "No. Su etapa actual es “{stage}”.", "bill.lawOneChamber": "Ser aprobado por una sola cámara no es lo mismo que convertirse en ley.",
      "next.introduced": "El proyecto espera que se actúe sobre él, normalmente en un comité. Los comités pueden hacer audiencias, cambiar el proyecto y votar para enviarlo a la Cámara o al Senado en pleno. Muchos proyectos nunca pasan de esta etapa. Si no lo aprueban ambas cámaras y no se firma antes de que termine este Congreso el {end}, el proyecto muere y tendría que presentarse de nuevo.",
      "next.passed_house": "El Senado también tendría que aprobar el mismo texto. Después iría al presidente. Si eso no ocurre antes de que termine este Congreso el {end}, el proyecto muere.",
      "next.passed_senate": "La Cámara de Representantes también tendría que aprobar el mismo texto. Después iría al presidente. Si eso no ocurre antes de que termine este Congreso el {end}, el proyecto muere.",
      "next.passed_both": "Ambas cámaras lo aprobaron. Si aprobaron el mismo texto, ahora va al presidente; si no, primero deben ponerse de acuerdo en una sola versión.",
      "next.to_president": "El presidente puede firmarlo como ley o vetarlo. Según la Constitución, si el presidente no hace ninguna de las dos cosas en 10 días (sin contar los domingos) mientras el Congreso está en sesión, se convierte en ley sin su firma.",
      "next.vetoed": "El Congreso puede anular un veto con el voto de dos tercios en la Cámara y en el Senado. Si no, no se convierte en ley.",
      "next.law": "Ya es ley. Las agencias pueden escribir reglas para aplicarla y se puede pedir a los tribunales que la revisen. Consulte las fuentes oficiales para ver cómo se está aplicando.",
      "next.did_not_become_law": "Ese Congreso terminó sin que este proyecto se convirtiera en ley, así que murió. Se podría presentar un proyecto parecido en un nuevo Congreso.",
      "status.introduced": "Presentado", "status.in_committee": "En comité", "status.passed_house": "Aprobado por la Cámara",
      "status.passed_senate": "Aprobado por el Senado", "status.passed_both": "Aprobado por ambas cámaras", "status.to_president": "Enviado al presidente",
      "status.vetoed": "Vetado", "status.became_law": "Se convirtió en ley", "status.signed_into_law": "Firmado como ley",
      "status.did_not_become_law": "No se convirtió en ley",
      "step.introduced": "Presentado", "step.in_committee": "Comité", "step.passed_house": "Cámara",
      "step.passed_senate": "Senado", "step.to_president": "Presidente", "step.law": "Ley",
      "policy.sub": "Documentos oficiales del Registro Federal (Federal Register): acciones presidenciales y reglas y avisos de USCIS, las cortes de inmigración (EOIR), ICE y CBP.",
      "policy.caveat": "El estado se basa solo en las fechas de cada documento. NewsLens no sigue cambios posteriores, demandas ni órdenes judiciales que puedan retrasar o bloquear una política. Abra siempre el documento oficial.",
      "cat.executive": "Acción ejecutiva", "cat.agency_rule": "Regla de una agencia", "cat.agency_notice": "Aviso de una agencia",
      "pstate.proposed": "Propuesta: no está vigente", "pstate.scheduled": "Entrará en vigor el {date}",
      "pstate.took_effect": "Fecha de vigencia según el Registro Federal: {date}", "pstate.final_rule": "Regla final", "pstate.notice": "Aviso",
      "pstate.presidential": "Documento presidencial", "pstate.commentsOpen": "Comentarios del público abiertos hasta el {date}",
      "pstate.f.scheduled": "Entrará en vigor", "pstate.f.took_effect": "Tiene fecha de vigencia",
      "policy.explain": "¿Qué significa esto?", "policy.hide": "Ocultar",
      "policy.q1": "¿Qué pasó?", "policy.q2": "¿Cuándo pasó?", "policy.q3": "¿Cuál era la política antes?",
      "policy.q4": "¿Qué cambió?", "policy.q5": "¿A quién podría afectar?", "policy.q6": "¿Cuándo entra en vigor?",
      "policy.q7": "¿Está vigente, propuesta, retrasada o bloqueada?", "policy.q8": "¿Dónde puedo leer la información oficial?",
      "policy.a1": "{agency} publicó este documento ({type}) en el Registro Federal.",
      "policy.a2pub": "Se publicó el {date}.", "policy.a2sign": "Se firmó el {date}.",
      "policy.a3": "Los documentos del Registro Federal suelen explicar las reglas anteriores en la sección “Background” o “Supplementary Information”. NewsLens no lo resume automáticamente; lea esa parte del documento oficial (en inglés).",
      "policy.a4": "Este es el resumen oficial, palabra por palabra (en inglés):", "policy.a4none": "Este documento no tiene resumen oficial. Lea el documento completo.",
      "policy.a5": "NewsLens no puede determinarlo automáticamente. El resumen y la sección “Supplementary Information” del documento oficial describen a quién se aplica.",
      "policy.a6eff": "El documento indica una fecha de vigencia: {date}.", "policy.a6none": "Los datos del Registro Federal no indican una fecha de vigencia.",
      "policy.a6dates": "La sección “Dates” del documento dice (en inglés): {text}",
      "policy.a7": "Según el propio documento: {state}.", "policy.a7caveat": "Acciones posteriores u órdenes judiciales podrían haberlo cambiado. NewsLens no las sigue.",
      "policy.a8": "Lea el documento completo en el Registro Federal:",
      "policy.notFound": "Ese documento no está en la última descarga.",
      "courts.title": "Decisiones judiciales",
      "courts.body": "Las decisiones judiciales pueden interpretar las leyes de inmigración o bloquear políticas. NewsLens todavía no sigue casos judiciales automáticamente, porque no existe una fuente oficial gratuita de datos que los cubra de forma confiable. Use estas fuentes oficiales:",
      "courts.scotus": "Opiniones de la Corte Suprema", "courts.scotusD": "Decisiones de la Corte Suprema de EE. UU.",
      "courts.bia": "Decisiones de la Junta de Apelaciones de Inmigración (BIA) y del Fiscal General", "courts.biaD": "Decisiones precedentes que los jueces de inmigración deben seguir (del Departamento de Justicia).",
      "courts.uscourts": "Tribunales federales", "courts.uscourtsD": "Cómo funciona el sistema de tribunales federales y enlaces a cada tribunal.",
      "my.title": "Mi biblioteca", "my.local": "Se guarda solo en este navegador y en este dispositivo. No se envía a ningún lugar ni se sincroniza con sus otros dispositivos. Si borra los datos del navegador, se borra.",
      "my.storageOff": "Este navegador está bloqueando el almacenamiento (por ejemplo, en navegación privada), así que lo guardado desaparecerá al cerrar la página.",
      "my.tabSaved": "Guardado", "my.tabHighlights": "Resaltados", "my.tabProgress": "Progreso e historial",
      "my.noSaved": "Todavía no hay nada guardado. Use el botón Guardar en cualquier capítulo, proyecto de ley o política.",
      "my.noHl": "Todavía no hay resaltados. Seleccione palabras mientras lee un capítulo y toque “Resaltar”.",
      "my.noHistory": "Todavía no ha abierto ningún capítulo.",
      "my.chapters": "Capítulos", "my.bills": "Proyectos de ley", "my.policies": "Cambios de políticas",
      "my.statRead": "Capítulos terminados", "my.statSaved": "Elementos guardados", "my.statHl": "Resaltados", "my.statBooks": "Libros terminados",
      "my.recent": "Abiertos recientemente", "my.clear": "Borrar todos mis datos", "my.clearConfirm": "¿Borrar todos los elementos guardados, resaltados y el progreso de lectura de este navegador? No se puede deshacer.",
      "my.cleared": "Se borraron sus datos guardados.", "my.hlIn": "{level} · {lang}",
      "search.title": "Buscar", "search.placeholder": "Busque temas, capítulos, proyectos de ley…",
      "search.note": "Busca en la biblioteca, los proyectos de ley y los documentos de políticas de NewsLens en este dispositivo. Es una búsqueda de palabras, no un abogado ni un asistente de IA.",
      "search.try": "Pruebe:", "search.none": "No hay resultados para “{q}”. Pruebe con menos palabras o palabras más sencillas.",
      "search.chapters": "Capítulos de la biblioteca", "search.terms": "Términos clave", "search.bills": "Proyectos de ley", "search.policies": "Documentos de políticas",
      "search.results": "{n} resultados",
      "topic.enforcement": "Aplicación de la ley", "topic.border": "Frontera", "topic.work": "Trabajo", "topic.general": "Política de inmigración",
      "kind.bill": "Proyecto de ley",
      "toast.refreshing": "Consultando las fuentes oficiales…",
      "toast.staticRefresh": "Se muestra la copia más reciente publicada en este sitio. El sitio público vuelve a consultar las fuentes oficiales automáticamente dos veces al día.",
      "notfound.title": "Página no encontrada", "notfound.body": "Esa página no existe.", "notfound.home": "Ir al inicio",
      "err.content": "No se pudo cargar la biblioteca. ¿Sigue NewsLens abierto en la Terminal?",
      // Versión 2.1
      "dn.title": "Noticias migratorias del día",
      "dn.sub": "Hasta cinco resúmenes en lenguaje sencillo de novedades migratorias cada día. Cada uno se escribe con fuentes oficiales y lo revisa una segunda persona antes de publicarse. Una noticia no es una ley: cada resumen indica qué tipo de novedad es.",
      "dn.edition": "Edición del {date}",
      "dn.count": "{n} de {target} resúmenes diarios publicados",
      "dn.noneToday": "Todavía no se ha publicado una edición hoy ({date}). La edición más reciente es del {latest}.",
      "dn.empty": "Todavía no se han publicado resúmenes de noticias revisados.",
      "dn.notVerified": "{n} resumen(es) más de este día siguen pendientes de revisión y no se muestran.",
      "dn.read": "Leer el resumen",
      "dn.previous": "Días anteriores",
      "dn.archive": "Archivo de noticias",
      "dn.archiveSub": "Todas las ediciones de Noticias migratorias del día, de la más reciente a la más antigua. Los resúmenes nunca se cambian de fecha ni se reciclan.",
      "dn.source": "Fuente",
      "dn.published": "Publicado el {date}",
      "dn.verifiedOn": "Revisado el {date}",
      "dn.verifiedBadge": "Resumen revisado",
      "dn.s1": "¿Qué pasó?", "dn.s2": "¿Por qué es importante?", "dn.s3": "¿A quién podría afectar?",
      "dn.s4": "Contexto", "dn.s5": "¿Qué tipo de novedad es?", "dn.s6": "Fuentes",
      "dn.kind.official": "Fuente oficial", "dn.kind.court": "Documento judicial", "dn.kind.reporting": "Noticia de prensa (solo como contexto)",
      "dn.checked": "Este resumen se revisó con estas fuentes el {date}.",
      "dn.agencyUpdates": "Novedades de agencias oficiales",
      "dn.agencyUpdatesSub": "Los anuncios y alertas más recientes de USCIS, en palabras de la agencia (NewsLens no los resume ni los revisa).",
      "dn.backArchive": "Todas las noticias",
      "dn.notFound": "Este resumen de noticias no está disponible.",
      "dn.alert": "Alerta de USCIS",
      "ek.proposal": "Propuesta (no es ley)", "ek.regulation": "Reglamento", "ek.enacted_law": "Ley aprobada",
      "ek.congressional_action": "Acción en el Congreso", "ek.court_ruling": "Decisión judicial", "ek.executive_action": "Acción ejecutiva",
      "ek.agency_announcement": "Anuncio de una agencia", "ek.other": "Otra novedad",
      "cp.title": "Novedades del Congreso y de políticas",
      "cp.sub": "Reglas oficiales, propuestas de reglas y acciones ejecutivas del Registro Federal, con su situación legal. Primero aparecen las que tienen una explicación revisada, de la más reciente a la más antigua; cada tarjeta muestra la fecha de publicación y, por separado, la fecha de vigencia si la hay.",
      "cp.newest": "El documento migratorio más reciente del Registro Federal es del {date}.",
      "cp.awaitingMore": "Hay {n} documento(s) reciente(s) más pendientes de una explicación revisada.",
      "brief.title": "Resumen migratorio de hoy",
      "brief.today": "{n} novedad(es) oficial(es) publicada(s) hoy, {date}.",
      "brief.noneToday": "Hoy ({date}) no se publicaron novedades oficiales nuevas. Estas son las más recientes, con sus fechas reales.",
      "brief.sub": "Del Registro Federal (Federal Register) y de USCIS. NewsLens explica qué tipo de documento es cada uno; el texto oficial está enlazado.",
      "brief.lastChecked": "Revisado por última vez: {when}",
      "brief.published": "Publicado el {date}",
      "brief.inSimpleTerms": "En palabras sencillas",
      "brief.agencyWords": "En palabras de la agencia",
      "brief.pressRelease": "Comunicado de prensa de una agencia",
      "brief.pressNote": "Este es el anuncio de la propia agencia, no una noticia independiente.",
      "home.featured": "Lectura destacada",
      "home.congress": "Proyectos de ley en el Congreso",
      "home.congressSub": "Las acciones oficiales más recientes sobre los proyectos de ley de inmigración que sigue NewsLens.",
      "home.congressNone": "La información del Congreso no está disponible en este momento.",
      "fresh.stale": "Atención: esta información tiene {hours} horas porque la última consulta automática no terminó. Puede estar desactualizada.",
      "fresh.lastVerified": "Verificado por última vez con la fuente oficial: {when}",
      "tab.bills": "Proyectos de ley", "tab.laws": "Leyes aprobadas", "tab.executive": "Acciones ejecutivas", "tab.rules": "Reglas y avisos de agencias",
      "tab.courts": "Decisiones judiciales", "tab.news": "Noticias de agencias",
      "kinds.toggle": "¿En qué se diferencian los proyectos de ley, las leyes, las reglas y las decisiones judiciales?",
      "laws.intro": "Estos proyectos fueron aprobados por la Cámara de Representantes y el Senado y se convirtieron en ley. NewsLens muestra solo los proyectos de inmigración que sigue; otras leyes con disposiciones de inmigración (por ejemplo, leyes amplias de presupuesto) pueden no aparecer aquí. Las leyes todavía pueden impugnarse en los tribunales.",
      "laws.none": "Ninguno de los proyectos que sigue NewsLens se ha convertido en ley todavía.",
      "exec.intro": "Documentos presidenciales, como órdenes ejecutivas y proclamaciones, publicados en el Registro Federal. Dan instrucciones a las agencias federales; no son leyes aprobadas por el Congreso y los tribunales pueden revisarlos.",
      "rules.intro": "Reglas, propuestas de reglas y avisos de USCIS, las cortes de inmigración (EOIR), ICE y CBP, publicados en el Registro Federal.",
      "news.intro": "Comunicados de prensa del canal oficial de noticias de USCIS. Son anuncios y puntos de vista de la propia agencia, no noticias independientes. NewsLens los muestra tal como son y no los reescribe.",
      "news.none": "No hay noticias de agencias disponibles en este momento.",
      "news.official": "Texto oficial, disponible solo en inglés.",
      "stage.label": "Etapa {a} de {b}: {name}",
      "doctype.Rule": "Regla final", "doctype.Proposed Rule": "Propuesta de regla", "doctype.Notice": "Aviso", "doctype.Presidential Document": "Documento presidencial",
      "fr.button": "Registro Federal",
      "pq.q1": "¿Qué pasó?", "pq.q2": "¿Qué significa en palabras sencillas?", "pq.q3": "¿A quién podría afectar?",
      "pq.q4": "¿Es una propuesta o un cambio vigente?", "pq.q5": "¿Cuándo pasó?", "pq.q6": "¿Dónde está la fuente original?",
      "simple.proposed": "{agency} propuso un cambio a sus reglas. Es solo una propuesta: no está vigente y puede cambiar después de los comentarios del público.",
      "simple.proposedComments": "Los comentarios del público están abiertos hasta el {date}.",
      "simple.scheduled": "{agency} publicó una regla final. Está programada para entrar en vigor el {date}.",
      "simple.tookEffect": "{agency} publicó una regla final. La fecha de vigencia que indica es el {date}.",
      "simple.finalRule": "{agency} publicó una regla final. El documento oficial indica cuándo entra en vigor.",
      "simple.notice": "{agency} publicó un aviso oficial. Los avisos anuncian cosas como cambios de tarifas, designaciones de programas o procedimientos. Lea el documento para ver exactamente qué cambia.",
      "simple.presidential": "El presidente emitió este documento (por ejemplo, una orden ejecutiva o una proclamación). Indica a las agencias federales qué hacer o fija una política. No es una ley aprobada por el Congreso y los tribunales pueden revisarlo.",
      "active.proposed": "Una propuesta. No está vigente.",
      "active.scheduled": "Una regla final programada para entrar en vigor el {date}.",
      "active.tookEffect": "Una regla final con fecha de vigencia el {date}.",
      "active.finalRule": "Una regla final. Consulte el documento oficial para ver su fecha de vigencia.",
      "active.notice": "Un aviso oficial. Consulte el documento para ver si indica una fecha de vigencia.",
      "active.presidential": "Una acción presidencial, vigente según lo que indique el documento.",
      "active.caveat": "NewsLens no sigue cambios posteriores ni órdenes judiciales que puedan retrasarla o bloquearla.",
      "overview": "Resumen",
      "ts.short": "Las leyes, las reglas y las órdenes judiciales sobre este tema pueden cambiar.",
      "ts.show": "Leer los detalles más recientes",
      "reader.supportsEn": "(notas de la fuente en inglés)",
      // Versión 2.2: biblioteca de explicaciones
      "ex.read": "Leer la explicación",
      "ex.awaiting": "Explicación pendiente de verificación de datos",
      "ex.awaitingBody": "Se escribió una explicación en lenguaje sencillo, pero sus datos todavía no se han comparado con las fuentes oficiales, así que no se muestra. Esta página muestra solo los datos oficiales. Lea el documento oficial para conocer los detalles.",
      "ex.notWritten": "Todavía no hay explicación en lenguaje sencillo",
      "ex.notWrittenBody": "NewsLens todavía no ha escrito una explicación en lenguaje sencillo para este documento. Todo lo que aparece abajo viene directamente del registro oficial. Lea el documento oficial para conocer los detalles.",
      "ex.unconfirmed": "Situación legal sin confirmar",
      "ex.unconfirmedTitle": "No pudimos confirmar si esto está vigente hoy",
      "ex.unconfirmedBody": "La explicación de abajo describe lo que dice el documento oficial; esa parte se verificó. No se pudo confirmar si se puede aplicar en este momento, así que NewsLens no dice si está vigente.",
      "ex.uncertain": "Qué no se sabe",
      "ex.needed": "Qué haría falta para confirmarlo",
      "ex.recordsThrough": "Registros revisados hasta el {date} (revisión del {checked}).",
      "ex.statusCheck": "Situación legal: {summary}",
      "ex.statusChecked": "Situación legal revisada el {checked}, con registros hasta el {date}.",
      "ex.aiCheck": "Cómo se verificó: una revisión automática de fuentes con IA (agentes de Claude) comparó esta explicación con las fuentes oficiales indicadas. No la revisó un abogado.",
      "ex.humanReview": "Revisado por {who} ({qual}) el {date}.",
      "ex.s1": "¿Qué pasó?", "ex.s2": "¿Qué significa en palabras sencillas?", "ex.s3": "¿Cuál era la regla antes?",
      "ex.s4": "¿Qué cambiaría?", "ex.s4done": "¿Qué cambió?", "ex.s5": "¿A quién podría afectar?",
      "ex.s6": "¿Ya es ley?", "ex.s7": "¿Por qué es importante?", "ex.s8": "¿De dónde viene esta información?",
      "ex.whyIntroduced": "¿Por qué se presentó?",
      "ex.beforeUnknown": "Las fuentes oficiales que revisó NewsLens no describen la regla anterior, así que no se resume aquí.",
      "ex.checked": "Los datos de esta explicación se revisaron con estas fuentes el {date}.",
      "ex.official": "Leer el resumen oficial (en inglés)",
      "ex.liveStatus": "Registro oficial más reciente",
      "ex.officialTitle": "Título oficial",
      "ex.prev": "Anterior", "ex.next": "Siguiente", "ex.backBills": "Todos los proyectos de ley", "ex.backPolicy": "Todos los cambios de políticas",
      "ex.explained": "Explicado",
      "ex.disclaimer": "Esta explicación es información general para ayudarle a entender documentos oficiales. No es asesoría legal y puede no aplicarse a su situación. Para recibir consejo sobre su caso, hable con un abogado de inmigración o un representante acreditado por el Departamento de Justicia (DOJ).",
      "ex.explainedCount": "Explicaciones revisadas en lenguaje sencillo: {a} de {b} (situación legal sin confirmar: {u}). Todavía sin explicación: {n}. Pendientes de verificación de datos: {w}.",
      "about.doc": "Sobre este documento",
      "lk.bill": "Proyecto de ley · una propuesta", "lk.enacted_law": "Ley aprobada por el Congreso", "lk.proposed_rule": "Propuesta de regla · no está vigente",
      "lk.final_rule": "Regla final · reglamento de una agencia", "lk.interim_final_rule": "Regla final provisional · reglamento de una agencia",
      "lk.presidential_action": "Acción presidencial", "lk.notice": "Aviso de una agencia",
    },
  };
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
    `<svg class="${cls}" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name] || ""}</svg>`;

  // =====================================================================
  // Helpers
  // =====================================================================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const locale = () => (state.lang === "es" ? "es-US" : "en-US");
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
    if (state.lang === "es") return `${n}.º`;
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
    if (data[name].refreshing) startPolling(name);
    return data[name];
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
    html.lang = state.lang;
    const dark = state.theme === "dark" || (state.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    html.dataset.theme = dark ? "dark" : "light";
    $('meta[name="theme-color"]').content = dark ? "#0F151E" : "#203A5B";
    html.style.setProperty("--font-scale", String(state.fontScale));
    $("#font-value").textContent = `${Math.round(state.fontScale * 100)}%`;
    $$(".lang-toggle button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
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
    return { name: "notfound", params };
  }

  const navFor = { home: "home", library: "library", book: "library", read: "library", congress: "congress", bill: "congress", policy: "congress", my: "my", search: "search", news: "home", story: "home" };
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
    removeReadingProgress();
    const isNewPage = location.hash !== lastRouteKey;
    lastRouteKey = location.hash;
    const scrollY = window.scrollY;

    try {
      await loadContent();
    } catch {
      view.innerHTML = `<div class="empty"><h3>${esc(t("common.unavailable"))}</h3><p>${esc(t("err.content"))}</p></div>`;
      return;
    }
    if (myRender !== renderCount) return;
    if (isNewPage) { view.classList.remove("enter"); void view.offsetWidth; view.classList.add("enter"); }
    const renderers = { home: viewHome, library: viewLibrary, book: viewBook, read: viewReader, congress: viewCongress, bill: viewBill, policy: viewPolicy, news: viewNewsArchive, story: viewStory, my: viewMy, search: viewSearch, notfound: viewNotFound };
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
      <span class="urow-meta"><span>${esc(agencyName(n.source))}</span><time datetime="${esc(n.published)}">${esc(t("brief.published", { date: fmtDate(n.published) }))}</time><span class="sr-only"> ${esc(t("common.newTab"))}</span></span></a></li>`;
  }
  const staleLine = (d) => d && d.stale && !d.refreshing ? `<p class="stale-warning" role="status">${icon("alert")} ${esc(t("fresh.stale", { hours: Math.round(d.age_hours) }))}</p>` : "";
  const freshTiny = (d) => d && d.fetched_at ? `<p class="fresh-tiny">${icon("clock")} ${esc(t("fresh.lastVerified", { when: fmtDateTime(d.fetched_at) }))}</p>` : "";

  async function viewHome(view, route, alive) {
    const featured = data.chapters.length ? data.chapters[dayIndex() % data.chapters.length] : null;
    const continueItems = state.history
      .map((h) => findChapter(h.key)).filter(Boolean)
      .filter((c) => !chapterProgress(c._key).done).slice(0, 3);
    const lp = libraryProgress();
    const fp = featured ? Math.round(chapterProgress(featured._key).pct || 0) : 0;

    view.innerHTML = `
      <p class="greeting">${esc(greeting())}</p>
      ${featured ? `<section class="hero hero-feature cover-${esc(featured._book.id)}" aria-labelledby="featured-title">
        <div class="hero-text">
          <span class="eyebrow">${esc(t("home.featured"))} · ${esc(L(featured._book.title))}</span>
          <h1 id="featured-title">${esc(L(featured.title))}</h1>
          <p class="hero-sum">${esc(firstSentences(L(featured.summary), 1))}</p>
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
          ${state.lang === "es" ? `<p class="lang-note">${esc(t("news.official"))}</p>` : ""}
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
  const chapterHighlights = (key, level, lang) =>
    state.highlights.filter((h) => h.key === key && h.level === level && h.lang === lang);

  async function viewReader(view, route) {
    const ch = findChapter(route.key);
    if (!ch) return viewNotFound(view, t("reader.notFound"));
    const book = ch._book;
    const prev = book.chapters[ch._index - 1];
    const next = book.chapters[ch._index + 1];
    const paras = ch.levels[state.level][state.lang];
    const hls = chapterHighlights(ch._key, state.level, state.lang);
    const p = chapterProgress(ch._key);
    recordOpen(ch._key);

    const sources = (ch.sources || []).map((s) => `<li>
        <a href="${esc(safeUrl(s.url))}" target="_blank" rel="noopener noreferrer" lang="en">${esc(s.title)}<span class="sr-only"> ${esc(t("common.newTab"))}</span></a>
        <div class="muted small" lang="en">${esc(s.publisher || "")}</div>
        <div class="tiny muted">${[s.published ? t("reader.published", { date: fmtDate(s.published) }) : "", s.accessed ? t("reader.accessed", { date: fmtDate(s.accessed) }) : ""].filter(Boolean).map(esc).join(" · ")}</div>
        ${s.supports ? `<div class="tiny muted"><span>${esc(t("reader.supports", { text: "" }))}</span><span lang="en">${esc(s.supports)}</span>${state.lang === "es" ? ` <span>${esc(t("reader.supportsEn"))}</span>` : ""}</div>` : ""}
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
            <div class="lang-toggle mini" role="group" aria-label="${esc(t("reader.lang"))}">
              <button type="button" data-lang="en" aria-pressed="${state.lang === "en"}">EN</button><button type="button" data-lang="es" aria-pressed="${state.lang === "es"}">ES</button>
            </div>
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

        <div class="reading-body" lang="${state.lang}">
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
    pendingSelection = { key: reader.dataset.key, p: +startP.dataset.p, start: start + lead, end: end - trail, text: raw.trim() };
    $("#hl-pop").dataset.mark = "";
    showPop(range.getBoundingClientRect(), `<button type="button" data-action="hl-add">${icon("highlighter")} ${esc(t("hl.add"))}</button>`);
  }
  function addHighlight() {
    if (!pendingSelection) return;
    const s = pendingSelection;
    const overlaps = state.highlights.some((h) => h.key === s.key && h.level === state.level && h.lang === state.lang && h.p === s.p && h.start < s.end && s.start < h.end);
    if (!overlaps) {
      state.highlights.unshift({ id: `h${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, key: s.key, level: state.level, lang: state.lang, p: s.p, start: s.start, end: s.end, text: s.text, at: new Date().toISOString() });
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
    el.innerHTML = paragraphHtml(ch.levels[state.level][state.lang][i], chapterHighlights(key, state.level, state.lang).filter((h) => h.p === i));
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
      ${state.lang === "es" ? `<p class="lang-note">${esc(t("news.official"))}</p>` : ""}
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
      ${ex ? `<p class="official-title" lang="en">${esc(t("ex.officialTitle"))}: ${esc(b.title)}</p>` : (state.lang === "es" ? `<p class="lang-note">${esc(t("bill.officialTitle"))}</p>` : "")}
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
        <p class="tiny muted">${esc(t("bill.crsVersion", { v: crs.version, date: fmtDate(crs.date) }))}${state.lang === "es" ? " · " + esc(t("common.englishOnly")) : ""}</p>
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
          ${state.lang === "es" ? `<p class="lang-note">${esc(t("common.englishOnly"))}</p>` : ""}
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
        group("policy", t("my.policies"), (id) => `#/policy/${esc(id)}`);
      return;
    }
    if (tab === "highlights") {
      if (!state.highlights.length) { body.innerHTML = `<div class="empty"><p>${esc(t("my.noHl"))}</p></div>`; return; }
      body.innerHTML = `<div class="grid" style="gap:.6rem">${state.highlights.map((h) => {
        const ch = findChapter(h.key);
        return `<div class="card saved-item"><div style="flex:1">
          ${ch ? `<a href="#/read/${esc(h.key)}"><strong>${esc(L(ch.title))}</strong></a> <span class="tiny muted">· ${esc(L(ch._book.title))}</span>` : ""}
          <blockquote lang="${esc(h.lang)}">${esc(h.text)}</blockquote>
          <div class="tiny muted" style="margin-top:.4rem">${esc(t("my.hlIn", { level: t(`level.${h.level}`), lang: h.lang === "es" ? "Español" : "English" }))} · ${esc(fmtDateTime(h.at))}</div></div>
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
      const allText = ["simple", "standard", "detailed"].flatMap((lv) => ["en", "es"].flatMap((lg) => ch.levels[lv][lg])).join(" ");
      docs.push({ kind: "chapter", href: `#/read/${ch._key}`,
        title: () => L(ch.title), sub: () => L(ch._book.title),
        snippet: () => ch.levels.standard[state.lang].join(" "),
        tTitle: norm(`${ch.title.en} ${ch.title.es} ${ch._book.title.en} ${ch._book.title.es}`),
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
    for (const n of data.news?.items || []) {
      docs.push({ kind: "news", href: n.url, external: true, title: () => n.title, sub: () => `${agencyName(n.source)} · ${fmtDate(n.published)}`,
        snippet: () => n.summary, tTitle: norm(n.title), tBody: norm(`${n.summary} uscis news noticias`) });
    }
    return docs;
  }
  const stemOf = (w) => (w.length > 5 ? w.slice(0, w.length - 2) : w);
  function searchFor(query) {
    if (!searchIndex) searchIndex = buildIndex();
    const tokens = norm(query).split(/[^a-z0-9ñ-]+/).filter((w) => w.length > 1 && !STOP.has(w));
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
  const SUGGEST = {
    en: ["How does asylum work?", "What is DACA?", "How do I become a citizen?", "What is Congress doing about immigration?", "What happens in immigration court?"],
    es: ["¿Cómo funciona el asilo?", "¿Qué es DACA?", "¿Cómo me hago ciudadano?", "¿Qué está haciendo el Congreso sobre inmigración?", "¿Qué pasa en la corte de inmigración?"],
  };
  async function viewSearch(view, route, alive) {
    const q = route.params.get("q") || "";
    view.innerHTML = `
      <span class="eyebrow">${esc(t("search.title"))}</span>
      <h1>${esc(t("search.title"))}</h1>
      <form id="search-form" role="search" class="search-box">
        ${icon("search")}
        <label class="sr-only" for="search-input">${esc(t("search.title"))}</label>
        <input id="search-input" type="search" name="q" value="${esc(q)}" placeholder="${esc(t("search.placeholder"))}" autocomplete="off">
      </form>
      <p class="tiny muted" style="margin-top:.75rem">${esc(t("search.note"))}</p>
      <div class="suggestions"><span class="small muted">${esc(t("search.try"))}</span>${SUGGEST[state.lang].map((s) => `<button class="chip" type="button" data-action="suggest" data-q="${esc(s)}">${esc(s)}</button>`).join("")}</div>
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
    const kinds = [["chapter", "search.chapters"], ["term", "search.terms"], ["bill", "search.bills"], ["policy", "search.policies"], ["news", "tab.news"]];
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
    if (target.dataset.lang) {
      if (state.lang !== target.dataset.lang) { state.lang = target.dataset.lang; save(); searchIndex = null; applySettings(); render({ keepScroll: true }); }
      return;
    }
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
      case "suggest": location.hash = `#/search?q=${encodeURIComponent(target.dataset.q)}`; break;
      case "clear-all":
        if (confirm(t("my.clearConfirm"))) {
          state.bookmarks = []; state.highlights = []; state.progress = {}; state.history = [];
          save(); toast(t("my.cleared")); render();
        }
        break;
    }
  });

  document.addEventListener("mouseup", () => setTimeout(onSelectionEnd, 10));
  document.addEventListener("touchend", () => setTimeout(onSelectionEnd, 300));
  document.addEventListener("keyup", (e) => {
    if (e.shiftKey || e.key === "Shift") onSelectionEnd();
    if (e.key === "Escape") { hideHlPop(); closeSettings(); }
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("mark.hl")) { e.preventDefault(); e.target.click(); }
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
      filterTimer = setTimeout(() => {
        history.replaceState(null, "", `#/search${value ? "?q=" + encodeURIComponent(value) : ""}`);
        lastRouteKey = location.hash;
        renderResults(value);
      }, 200);
    }
  });
  document.addEventListener("submit", (e) => { if (e.target.id === "search-form") e.preventDefault(); });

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
  applySettings();
  render();
})();
