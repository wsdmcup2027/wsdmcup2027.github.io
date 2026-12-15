/* ------------------------------------------------------------------
   Site configuration — edit these values as details are finalized.
   ------------------------------------------------------------------ */
const CONFIG = {
  contactEmail: "noteagents@googlegroups.com",

  // Add channels as they are set up. Each renders as a card above the contact note.
  // Example: { label: "Forum", href: "https://...", desc: "Discussion & help" }
  contact: [],

  // `x` is an X handle (links to x.com); `url` is a personal or academic site.
  // `img` is relative to the site root; omit it to show initials instead.
  organizers: [
    { name: "Brad Miller", org: "Community Notes, SpaceXSI", url: "https://bradmiller.github.io", img: "images/organizers/brad-miller.jpg" },
    { name: "Nikil Selvam", org: "Stanford University", url: "https://nikilrs.com", img: "images/organizers/nikil-selvam.png" },
    { name: "Jay Baxter", org: "Community Notes, SpaceXSI", x: "jaybaxter", img: "images/organizers/jay-baxter.jpg" },
    { name: "Jiansong Chao", org: "Community Notes, SpaceXSI" },
    { name: "Soham De", org: "University of Washington", url: "https://sohamde.in", img: "images/organizers/soham-de.jpg" },
    { name: "Sophie Hilgard", org: "Community Notes, SpaceXSI" },
    { name: "Haiwen Li", org: "MIT", url: "https://haiwenli.dev/", img: "images/organizers/haiwen-li.jpg" },
    { name: "Michiel Bakker", org: "MIT", url: "https://miba.dev", img: "images/organizers/michiel-bakker.jpg" },
    { name: "Keith Coleman", org: "Community Notes, SpaceXSI", x: "kcoleman", img: "images/organizers/keith-coleman.jpg" },
    { name: "Sanmi Koyejo", org: "Stanford University", url: "https://cs.stanford.edu/~sanmi/", img: "images/organizers/sanmi-koyejo.jpg" },
    { name: "Ellen Vitercik", org: "Stanford University", url: "https://vitercik.github.io", img: "images/organizers/ellen-vitercik.jpg" },
  ],
};

/* ------------------------------------------------------------------
   Site navigation — one entry per page, rendered as the sidebar tree and the
   mobile menu. `sections` lists [id, label] pairs matching the page's markup;
   they are shown expanded on that page and behind a chevron elsewhere. Pages
   without sections render as a plain row.
   ------------------------------------------------------------------ */
const NAV = [
  {
    file: "index.html", label: "Overview",
    sections: [
      ["overview", "Introduction"],
      ["task", "The task"],
      ["timeline", "Timeline"],
      ["evaluation", "Evaluation"],
      ["prizes", "Prizes & support"],
      ["participate", "Participation"],
      ["organizers", "Organizers"],
      ["contact", "Communication"],
    ],
  },
  {
    file: "leaderboard.html", label: "Leaderboard",
    sections: [
      ["standings", "Standings"],
      ["method", "How it works"],
    ],
  },
  {
    file: "announcements.html", label: "Announcements",
    sections: [
      ["honorary-mentions", "Honorable mentions"],
      ["scoring-begins", "Scoring begins"],
      ["leaderboard-launch", "Leaderboard launch"],
      ["prize-threshold", "Prize threshold"],
      ["oauth2-migration", "Switch to OAuth 2.0"],
      ["scoring-transition", "Official scoring round"],
      ["bonus-registration", "Bonus prize registration"],
      ["feed-quota-update", "Feed and quota updates"],
      ["harnyx-credits", "Harnyx awards"],
      ["sensitive-content", "Sensitive content"],
      ["parallel-credits", "Parallel awards"],
    ],
  },
  {
    file: "tips.html", label: "Tips",
    sections: [
      ["admission", "Earn admission fast"],
      ["quota", "Build writing quota"],
      ["latency", "Limit latency"],
      ["engagement", "Leverage engagement"],
      ["selective", "Be selective"],
      ["evaluate", "Use the evaluate endpoint"],
      ["data", "Use the data"],
    ],
  },
  {
    file: "faq.html", label: "FAQ",
    sections: [
      ["crnh-quota", "CRNH and quota"],
      ["daily-limit", "Daily limit error"],
      ["embeddings", "Embeddings"],
      ["source-reputation", "Source reputation"],
      ["non-x-data", "Non-X data"],
      ["human-involvement", "Human involvement"],
      ["modify-agent", "Modifying your agent"],
      ["bonus-apis", "Bonus prizes and APIs"],
      ["qwen4-35b", "Qwen4-35B-A3B"],
      ["closed-models-dev", "Closed models in development"],
      ["scoring-weeks", "Scoring weeks"],
    ],
  },
  {
    file: "resources.html", label: "Resources",
    sections: [
      ["docs", "Docs"],
      ["data", "Data"],
      ["code", "Code"],
      ["papers", "Papers"],
    ],
  },
];

const fmt = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

/* Registration buttons */
/* Organizers */
function initOrganizers() {
  const list = document.getElementById("people");
  if (!list) return;
  const initials = (n) => n.split(" ").map((p) => p[0]).join("").slice(0, 2);
  list.innerHTML = CONFIG.organizers
    .map((p) => {
      const href = p.x ? `https://x.com/${p.x}` : p.url;
      const avatar = p.img
        ? `<img class="person__avatar" src="${p.img}" alt="" loading="lazy">`
        : `<span class="person__avatar" aria-hidden="true">${initials(p.name)}</span>`;
      const inner = `
        ${avatar}
        <span class="person__name">${p.name}</span>
        <span class="person__org">${p.org}</span>`;
      return href
        ? `<li><a class="person" href="${href}" target="_blank" rel="noopener">${inner}</a></li>`
        : `<li><div class="person">${inner}</div></li>`;
    })
    .join("");
}

/* Contact */
function initContact() {
  const box = document.getElementById("contact-links");
  if (!box) return;
  const links = CONFIG.contact
    .map((c) => {
      const external = /^https?:/.test(c.href);
      return `
      <a class="contact__item" href="${c.href}"${external ? ' target="_blank" rel="noopener"' : ""}>
        <span class="contact__label">${c.label}${external ? " ↗" : ""}</span>
        <span class="contact__desc">${c.desc}</span>
      </a>`;
    })
    .join("");
  box.innerHTML =
    links +
    `<p class="contact__note">You can reach the organizers at
     <a href="mailto:${CONFIG.contactEmail}">${CONFIG.contactEmail}</a>. After registration, you should receive an
     invite to the WSDM Cup Discord server within 24 hours. If you do not receive a Discord invite, please contact the
     organizers by email.</p>`;
}

/* Timeline status */
function initTimeline() {
  const now = today();
  const items = [...document.querySelectorAll("#timeline-list li")];
  let currentSet = false;
  items.forEach((li) => {
    const d = new Date(li.dataset.date + "T00:00:00");
    if (d < now) li.classList.add("is-past");
    else if (!currentSet) {
      li.classList.add("is-next");
      currentSet = true;
    }
  });
}

/* Leaderboard: assembled in the browser from two sources and rendered into the
   tables on leaderboard.html and the top-5 card on the homepage.

   1. The round files X publishes at LEADERBOARD_SOURCE: {round}_leaderboard.tsv,
      refreshed about hourly and already ranked (most CRH, then fewer total notes,
      then higher median note intercept). Columns: rank, participant_id, crh_notes,
      crnh_notes, total_notes, median_intercept, note_impressions, alias. The file
      also lists writers that aren't in the competition; only mapped teams are shown.
   2. data/teams.csv, the team mapping committed in this repo and edited by hand:
      participant_id,name,bonus,qualified (bonus: active | total | none; qualified:
      yes | no). Only qualified teams are ranked; teams that have not qualified are
      shown as "Did Not Qualify" without alias or counts, even if a round file
      lists notes for them. Aliases come only from the round files (any of them). */
const LEADERBOARD_SOURCE = "https://ton.twimg.com/birdwatch-public-data/wsdm2027"; // sends CORS headers; ton.x.com does not
const TEAMS_CSV = "data/teams.csv";
// listAll: the qualifying round lists every team in teams.csv (qualified teams without
// notes with zero counts, then the teams that have not qualified); the scoring round
// lists only qualified teams with a note in its file.
// Tabs appear in this order.
const ROUNDS = [
  { id: "scoring", label: "Scoring round", start: "2026-12-12", end: "2027-02-05", listAll: false },
  { id: "qualifying", label: "Qualifying round", start: null, end: "2026-12-11", listAll: true },
];
// The round leaderboard.html opens on (unless the URL hash names one) and the homepage card shows.
const DEFAULT_ROUND = "scoring";

const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const BONUS_LABEL = { active: "≤ 50B active parameters", total: "≤ 50B total parameters" };
// A model under 50B total parameters is also under 50B active, so "total" teams compete
// for both bonus prizes; "active" teams only for the active-parameter prize.
const COMPETES = { active: (r) => r.bonus === "active" || r.bonus === "total", total: (r) => r.bonus === "total" };

// Row status: "ranked" (qualified, with notes in the round), "qualified" (qualified but
// no notes in this round yet) or "unqualified" (registered, has not qualified).
const STATUS = (r) => r.status;
const hasStandings = (w) => w.rows.some((r) => STATUS(r) === "ranked");
const aliasUrl = (alias) => `https://x.com/i/communitynotes/u/${encodeURIComponent(alias)}`;

// "Dec 9, 3:02 PM PST": when the round file was last refreshed, in the viewer's time zone.
const fmtUpdated = (iso) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
const updatedLine = (data, w) => `Updated ${fmtUpdated(w.updatedAt || data.updatedAt)}`;

/* Parses a delimited text file with a header row into objects. TSV cells are taken as
   is; CSV cells may be double-quoted (names can contain commas), with "" for a quote. */
function parseTable(text, sep) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  const endCell = () => { row.push(cell); cell = ""; };
  const endRow = () => { endCell(); if (row.some((c) => c !== "")) rows.push(row); row = []; };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && sep === "," && cell === "") quoted = true;
    else if (c === sep) endCell();
    else if (c === "\n") endRow();
    else if (c !== "\r") cell += c;
  }
  if (cell !== "" || row.length) endRow();
  const header = (rows.shift() || []).map((h) => h.trim());
  return rows.map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").trim()])));
}

const num = (v) => (v === "" || v === undefined ? 0 : Math.trunc(Number(v)) || 0);
const yes = (v) => /^(y|yes|true|1)$/i.test(v || "");

/* Joins one round's file with the team mapping into the rows the tables render. */
function buildRound(round, teams, src, modified, aliases) {
  const teamById = new Map(teams.filter((t) => t.id).map((t) => [t.id, t]));
  const fileById = new Map(src.map((r) => [r.participant_id.toUpperCase(), r]));
  const base = (t) => {
    const alias = t.qualified ? aliases.get(t.id) : ""; // never shown for unqualified teams
    return { name: t.name, ...(alias ? { alias } : {}), ...(t.bonus ? { bonus: t.bonus } : {}) };
  };

  // The file's order is the ranking; keep it, renumbered over qualified teams only.
  const rows = [], ranked = new Set();
  for (const r of [...src].sort((a, b) => (num(a.rank) || 1e9) - (num(b.rank) || 1e9))) {
    const t = teamById.get(r.participant_id.toUpperCase());
    if (t && t.qualified && num(r.total_notes) && !ranked.has(t)) {
      ranked.add(t);
      rows.push({ ...base(t), status: "ranked", rank: rows.length + 1,
                  crh: num(r.crh_notes), crnh: num(r.crnh_notes), total: num(r.total_notes) });
    }
  }
  for (const t of round.listAll ? teams : []) {
    if (ranked.has(t)) continue;
    rows.push(t.qualified
      ? { ...base(t), status: "qualified", crh: 0, crnh: 0, total: 0 } // no notes in this round (yet)
      : { ...base(t), status: "unqualified", crh: null, crnh: null, total: null });
  }

  // Round totals over the qualified teams the file lists, including those with no notes.
  const mine = [...teamById.values()].filter((t) => t.qualified && fileById.has(t.id)).map((t) => fileById.get(t.id));
  const totals = { crh: mine.reduce((s, r) => s + num(r.crh_notes), 0),
                   impressions: mine.reduce((s, r) => s + num(r.note_impressions), 0) };
  return { ...round, updatedAt: modified ? new Date(modified).toISOString() : null, totals, rows };
}

/* X's CDN (ton.twimg.com) keeps these files for days and ignores query strings and
   Cache-Control, but it keys its cache on the raw path and the origin decodes
   percent-encoded letters, so spelling the file name with a different encoding every
   few minutes reaches a fresh copy. Browsers send such encodings unchanged. The first
   letter is always encoded so the plain, possibly stale, URL is never requested. */
function freshUrl(file) {
  // A new spelling every minute: X republishes every 20 minutes or so, and a spelling
  // first fetched just before a republish serves the older file until it rotates.
  const bucket = Math.floor(Date.now() / 60000);
  const [name, ext] = file.split(".");
  let bit = 0, first = true;
  const spelled = [...name].map((c) => {
    if (!/[a-z]/.test(c)) return c;
    let encode = true;
    if (first) first = false;          // the first letter is always encoded
    else encode = (bucket >> bit++) & 1; // the rest follow the bucket's bits
    return encode ? "%" + c.charCodeAt(0).toString(16).toUpperCase() : c;
  }).join("");
  return `${LEADERBOARD_SOURCE}/${spelled}.${ext}`;
}

/* Fetches the mapping and the round files and returns
   { updatedAt, windows: [{ id, label, start, end, updatedAt, totals, rows }] }. */
async function loadLeaderboard() {
  const get = async (url, optional) => {
    const res = await fetch(url, { cache: "no-store" });
    if (optional && (res.status === 404 || res.status === 403)) return null; // round not published yet
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    return { text: await res.text(), modified: res.headers.get("Last-Modified") };
  };
  const [mapping, ...files] = await Promise.all([
    get(TEAMS_CSV),
    ...ROUNDS.map((r) => get(freshUrl(`${r.id}_leaderboard.tsv`), true)),
  ]);
  const teams = parseTable(mapping.text, ",")
    .filter((r) => r.name)
    .map((r) => ({ id: (r.participant_id || "").toUpperCase(), name: r.name,
                   bonus: ["active", "total"].includes(r.bonus) ? r.bonus : "", qualified: yes(r.qualified) }));
  const parsed = files.map((f) => (f ? parseTable(f.text, "\t") : []));
  // A writer's alias is the same in every round file, so take it from whichever file has it.
  const aliases = new Map();
  for (const r of parsed.flat()) if (r.alias) aliases.set(r.participant_id.toUpperCase(), r.alias);
  const windows = ROUNDS.map((r, i) => buildRound(r, teams, parsed[i], files[i]?.modified, aliases));
  const dates = windows.map((w) => w.updatedAt).filter(Boolean).sort();
  return { updatedAt: dates[dates.length - 1] || null, windows };
}


/* Renders one standings table.
   limit      show at most this many rows (homepage card)
   highlight  colour the top three and the leader of each bonus category
   bonus      "active" | "total" to show only teams competing for that bonus prize
   Returns "" when the filter leaves nothing to show. */
function leaderboardTable(rows, { limit = rows.length, highlight = true, bonus = null } = {}) {
  // Ranked teams (qualified, with notes in the round) come with their rank from the
  // round's leaderboard file (most CRH, then fewer total notes, then median note
  // intercept). Qualified teams without notes follow with zero counts, then the teams
  // that have not qualified, without counts; the numbering continues through both.
  const byName = (a, b) => a.name.localeCompare(b.name);
  const ranked = rows.filter((r) => STATUS(r) === "ranked")
    .sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0) || b.crh - a.crh || a.total - b.total || byName(a, b));
  const qualified = rows.filter((r) => STATUS(r) === "qualified").sort(byName);
  const unqualified = rows.filter((r) => STATUS(r) === "unqualified").sort(byName);
  const all = [...ranked, ...qualified, ...unqualified];

  // Positions are over the whole round, so a filtered view keeps each team's number.
  const rankOf = new Map(all.map((r, i) => [r, i + 1]));

  // The best-placed team competing for each bonus prize.
  const leaders = new Set();
  if (highlight) {
    for (const b of Object.keys(BONUS_LABEL)) {
      const first = ranked.find(COMPETES[b]);
      if (first) leaders.add(first);
    }
  }

  const shown = (bonus ? all.filter(COMPETES[bonus]) : all).slice(0, limit);
  if (!shown.length) return "";

  const cell = (v) => (v === null || v === undefined ? "" : v); // unqualified teams show no counts

  const body = shown.map((r) => {
    const status = STATUS(r);
    // The alias, under the name, links to the writer's Community Notes profile.
    const name = escHtml(r.name);
    const alias = r.alias
      ? `<a class="lb__alias" href="${aliasUrl(r.alias)}" target="_blank" rel="noopener" title="See this team's notes on Community Notes">${escHtml(r.alias)}</a>`
      : "";
    const tags =
      (BONUS_LABEL[r.bonus] ? ` <span class="lb__bonus lb__bonus--${r.bonus}" title="Competing for the ${BONUS_LABEL[r.bonus]} bonus prize">${BONUS_LABEL[r.bonus]}</span>` : "") +
      (status === "unqualified" ? ` <span class="lb__tag" title="This team did not qualify for the scoring round">Did Not Qualify</span>` : "");
    const classes = [
      highlight && status === "ranked" && rankOf.get(r) <= 3 && r.crh > 0 && "is-top",
      leaders.has(r) && "is-bonus-leader",
      status !== "ranked" && `is-${status}`,
    ].filter(Boolean);
    return `
      <tr${classes.length ? ` class="${classes.join(" ")}"` : ""}>
        <td class="lb__rank">${rankOf.get(r)}</td>
        <td class="lb__name">${name}${tags}${alias}</td>
        <td class="lb__num lb__num--crh">${cell(r.crh)}</td>
        <td class="lb__num">${cell(r.crnh)}</td>
        <td class="lb__num">${cell(r.total)}</td>
      </tr>`;
  }).join("");
  return `
    <table class="lb__table">
      <thead>
        <tr>
          <th class="lb__rank" scope="col">#</th>
          <th scope="col">Team</th>
          <th class="lb__num" scope="col"><abbr title="Currently Rated Helpful">CRH</abbr></th>
          <th class="lb__num" scope="col"><abbr title="Currently Rated Not Helpful">CRNH</abbr></th>
          <th class="lb__num" scope="col">Total</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>`;
}

async function initLeaderboard() {
  const tabs = document.getElementById("lb-tabs");
  const widget = document.getElementById("lb-widget");
  if (!tabs && !widget) return;

  // Every copy of the site (public, staging, local) reads the live round files, so
  // they all show the same standings. Loading fails from file:// (fetch needs http).
  let data;
  try {
    data = await loadLeaderboard();
  } catch (err) {
    console.error("Leaderboard:", err);
    const box = document.getElementById("lb-table");
    if (box) box.innerHTML = `<p class="lb-empty">The leaderboard could not be loaded. Please try again later.</p>`;
    return; // the homepage card stays hidden
  }

  // Homepage facts: CRH notes and note impressions across all rounds (qualified teams).
  const sum = (key) => data.windows.reduce((s, w) => s + w.totals[key], 0);
  const fact = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = sum(key).toLocaleString("en-US"); };
  fact("fact-crh", "crh");
  fact("fact-views", "impressions");

  // Homepage card: the default round's top 5 (another round with standings if it has none yet).
  if (widget) {
    const w = [data.windows.find((r) => r.id === DEFAULT_ROUND), ...data.windows].find((r) => r && hasStandings(r));
    if (w) {
      widget.querySelector(".lb-widget__round").textContent = `${w.label} · ${updatedLine(data, w)}`;
      widget.querySelector(".lb-widget__table").innerHTML = leaderboardTable(w.rows.filter((r) => STATUS(r) === "ranked"), { limit: 5 });
      widget.hidden = false;
    }
  }

  // Leaderboard page: one table, with a tab per round above it.
  if (!tabs) return;
  const meta = document.getElementById("lb-meta");
  const box = document.getElementById("lb-table");
  const filters = document.getElementById("lb-filters");
  const byHash = () => data.windows.find((w) => `#${w.id}` === location.hash);
  let current = null;        // the round on screen
  let bonusFilter = null;    // null = all teams, else "active" | "total"

  const show = (w) => {
    current = w;
    tabs.querySelectorAll(".lb-tab").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.window === w.id)));

    meta.textContent = updatedLine(data, w);

    if (!hasStandings(w)) {
      const begun = !w.start || new Date(w.start + "T00:00:00") <= today();
      box.innerHTML = `<p class="lb-empty">${begun
        ? "No notes from this round yet. Check back soon."
        : `This round begins ${fmt(w.start)}. Standings appear here once its first notes are scored.`}</p>`;
      return;
    }
    box.innerHTML = leaderboardTable(w.rows, { bonus: bonusFilter })
      || `<p class="lb-empty">No teams competing for the ${BONUS_LABEL[bonusFilter]} bonus prize in this round yet.</p>`;
  };

  // Filter: all teams, or only those competing for one of the bonus prizes.
  if (filters) {
    filters.addEventListener("click", (e) => {
      const btn = e.target.closest(".lb-filter");
      if (!btn) return;
      bonusFilter = btn.dataset.bonus || null;
      filters.querySelectorAll(".lb-filter").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (current) show(current);
    });
  }

  tabs.innerHTML = data.windows
    .map((w) => `<button class="lb-tab" type="button" role="tab" data-window="${w.id}" aria-selected="false">${escHtml(w.label)}</button>`)
    .join("");
  tabs.addEventListener("click", (e) => {
    const btn = e.target.closest(".lb-tab");
    if (!btn) return;
    history.replaceState(null, "", `#${btn.dataset.window}`);
    show(data.windows.find((w) => w.id === btn.dataset.window));
  });
  window.addEventListener("hashchange", () => { const w = byHash(); if (w) show(w); });

  // Open on the round named in the URL, else the default round.
  show(byHash() || data.windows.find((w) => w.id === DEFAULT_ROUND) || data.windows[0]);
}

/* Navigation tree (sidebar and mobile menu), rendered from NAV */
function currentPage() {
  // Hosts may serve pages without the .html extension (e.g. Netlify's pretty
  // URLs turn tips.html into /tips), so match on the name alone. The site root
  // and anything unrecognized are the overview.
  const name = decodeURIComponent(location.pathname)
    .replace(/\/+$/, "")
    .split("/")
    .pop()
    .replace(/\.html$/, "");
  const page = NAV.find((p) => p.file.replace(/\.html$/, "") === name);
  return page ? page.file : "index.html";
}

function renderNavTree(container, idPrefix) {
  if (!container) return;
  const here = currentPage();
  container.innerHTML =
    `<ol class="navtree">` +
    NAV.map((p) => {
      const current = p.file === here;
      const row = `<a class="navtree__page" href="${current ? "#top" : p.file}"${current ? ' aria-current="page"' : ""}>${p.label}</a>`;
      if (!p.sections || !p.sections.length) {
        return `
        <li class="navtree__item${current ? " is-current" : ""}">
          <div class="navtree__row">${row}</div>
        </li>`;
      }
      const listId = `${idPrefix}-${p.file.replace(/\W/g, "")}`;
      const sections = p.sections
        .map(([id, label]) => `<li><a href="${current ? "" : p.file}#${id}">${label}</a></li>`)
        .join("");
      return `
        <li class="navtree__item${current ? " is-current is-open" : ""}">
          <div class="navtree__row">
            ${row}
            <button class="navtree__toggle" type="button" aria-expanded="${current}" aria-controls="${listId}" aria-label="${p.label} sections"></button>
          </div>
          <ol class="navtree__sections" id="${listId}">${sections}</ol>
        </li>`;
    }).join("") +
    `</ol>`;

  container.querySelectorAll(".navtree__toggle").forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.closest(".navtree__item").classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(open));
    });
  });
}

function initSidebar() {
  renderNavTree(document.querySelector(".toc"), "toc");
}

/* Scroll-spy for the current page's sections in the sidebar */
function initScrollSpy() {
  const links = [...document.querySelectorAll('.toc .navtree__sections a[href^="#"]')];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (!("IntersectionObserver" in window) || !sections.length) return;

  const setActive = (id) =>
    links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${id}`));

  // Nothing intersects while the hero is on screen, so start on the first section.
  setActive(sections[0].id);

  const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

  const observer = new IntersectionObserver(
    (entries) => {
      if (atBottom()) return;
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (visible.length) setActive(visible[0].target.id);
    },
    { rootMargin: "-20% 0px -65% 0px" }
  );
  sections.forEach((s) => observer.observe(s));

  // A short final section may never reach the observed band, so at the end of
  // the page mark the last section active.
  window.addEventListener("scroll", () => { if (atBottom()) setActive(sections[sections.length - 1].id); }, { passive: true });
}

/* Mobile menu */
function initMobileNav() {
  const toggle = document.querySelector(".menu-toggle");
  const panel = document.getElementById("mobile-nav");
  if (!toggle || !panel) return;

  // Same tree as the sidebar, followed by any external links in the top bar
  // (e.g. the conference site).
  renderNavTree(panel, "mnav");
  const externalLinks = [...document.querySelectorAll(".topnav .topnav__ext")]
    .map((a) => `<a class="mobile-nav__ext" href="${a.href}" target="_blank" rel="noopener">${a.textContent}</a>`);
  panel.insertAdjacentHTML("beforeend", externalLinks.join(""));

  const close = () => {
    toggle.setAttribute("aria-expanded", "false");
    panel.hidden = true;
    document.body.classList.remove("nav-open");
  };
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    panel.hidden = open;
    document.body.classList.toggle("nav-open", !open);
  });
  panel.addEventListener("click", (e) => e.target.closest("a") && close());
}

/* Header shadow on scroll */
function initHeader() {
  const bar = document.querySelector(".topbar");
  const onScroll = () => bar.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

document.addEventListener("DOMContentLoaded", () => {
  initOrganizers();
  initContact();
  initTimeline();
  initLeaderboard();
  initSidebar();
  initScrollSpy();
  initMobileNav();
  initHeader();
});
