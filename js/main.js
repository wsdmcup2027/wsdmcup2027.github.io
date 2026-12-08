/* ------------------------------------------------------------------
   Site configuration — edit these values as details are finalized.
   ------------------------------------------------------------------ */
const CONFIG = {
  registrationUrl: "https://docs.google.com/forms/d/e/1FAIpQLSc8bnyofe-M_1THRGfaNxCTEaXX5Qp74354H_FTJJ0-LSmKpg/viewform?usp=dialog",
  registrationOpens: "2026-11-11",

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
function initRegistration() {
  const live = Boolean(CONFIG.registrationUrl);
  document.querySelectorAll(".js-register").forEach((el) => {
    if (live) {
      el.href = CONFIG.registrationUrl;
      el.target = "_blank";
      el.rel = "noopener";
    }
  });

  const btn = document.getElementById("register-btn");
  if (!live && btn) {
    btn.textContent = `Opens ${fmt(CONFIG.registrationOpens)}`;
    btn.classList.add("btn--disabled");
    btn.setAttribute("aria-disabled", "true");
    btn.addEventListener("click", (e) => e.preventDefault());
  }
}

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

/* Leaderboard: renders data/leaderboard.json (written by scripts/leaderboard.py)
   into the full tables on leaderboard.html and the top-5 card on the homepage. */
const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const BONUS_LABEL = { active: "≤ 50B active parameters", total: "≤ 50B total parameters" };
// A model under 50B total parameters is also under 50B active, so "total" teams compete
// for both bonus prizes; "active" teams only for the active-parameter prize.
const COMPETES = { active: (r) => r.bonus === "active" || r.bonus === "total", total: (r) => r.bonus === "total" };

const TIE_MARK = "†";

const STATUS = (r) => r.status || "ranked"; // older data files have no status: every row was ranked
const hasStandings = (w) => w.rows.some((r) => STATUS(r) === "ranked");
const aliasUrl = (alias) => `https://x.com/i/communitynotes/u/${encodeURIComponent(alias)}`;

const TIE_NOTE = `<p class="lb__footnote"><sup class="lb__tie">${TIE_MARK}</sup> Ties will be broken by computing the median
  <a href="https://communitynotes.x.com/guide/en/under-the-hood/ranking-notes#matrix-factorization" target="_blank" rel="noopener">note intercept</a>
  from public <a href="https://x.com/i/communitynotes/download-data" target="_blank" rel="noopener">rating data</a>.</p>`;

/* Renders one standings table.
   limit      show at most this many rows (homepage card)
   highlight  colour the top three and the leader of each bonus category
   bonus      "active" | "total" to show only teams competing for that bonus prize
   Returns "" when the filter leaves nothing to show. */
function leaderboardTable(rows, { limit = rows.length, highlight = true, bonus = null } = {}) {
  // Ranked teams (with notes in the round) by the contest rules: most CRH, then fewer
  // total notes. (The next tie-breaker, median intercept, isn't in the public data.)
  // Teams equal on both share a rank (1, 2, 2, 4); tied ranks carry a marker that points
  // at the footnote below the table. Admitted teams without notes follow, sharing the
  // last rank; teams that did not qualify come last, unranked.
  const byName = (a, b) => a.name.localeCompare(b.name);
  const ranked = rows.filter((r) => STATUS(r) === "ranked")
    .sort((a, b) => b.crh - a.crh || a.total - b.total || byName(a, b));
  const admitted = rows.filter((r) => STATUS(r) === "admitted").sort(byName);
  const unadmitted = rows.filter((r) => STATUS(r) === "unadmitted").sort(byName);
  const all = [...ranked, ...admitted, ...unadmitted];

  // Ranks and ties are always computed over the whole round, so a filtered view keeps
  // each team's overall position.
  const tied = (a, b) => a.crh === b.crh && a.total === b.total;
  const rankOf = new Map();
  let rank = 0;
  ranked.forEach((r, i) => { if (i === 0 || !tied(r, ranked[i - 1])) rank = i + 1; rankOf.set(r, rank); });
  const isTied = (r) => {
    const i = ranked.indexOf(r);
    return (i > 0 && tied(r, ranked[i - 1])) || (i < ranked.length - 1 && tied(r, ranked[i + 1]));
  };

  // The best-placed team competing for each bonus prize, plus anyone tied with it.
  const leaders = new Set();
  if (highlight) {
    for (const b of Object.keys(BONUS_LABEL)) {
      const first = ranked.find(COMPETES[b]);
      if (first) ranked.filter((r) => COMPETES[b](r) && tied(r, first)).forEach((r) => leaders.add(r));
    }
  }

  const shown = (bonus ? all.filter(COMPETES[bonus]) : all).slice(0, limit);
  if (!shown.length) return "";

  const num = (v, dash) => (v === null || v === undefined ? (dash ? "–" : "") : v);
  let anyTie = false;

  const body = shown.map((r) => {
    const status = STATUS(r);
    let rankCell = "";
    if (status === "ranked") {
      const tie = isTied(r);
      anyTie ||= tie;
      rankCell = `${rankOf.get(r)}${tie ? `<sup class="lb__tie" aria-label="tied">${TIE_MARK}</sup>` : ""}`;
    } else if (status === "admitted") {
      rankCell = String(ranked.length + 1);
    }
    // The alias, under the name, links to the writer's Community Notes profile.
    const name = escHtml(r.name);
    // Teams that didn't qualify are shown without their alias.
    const alias = r.alias && status !== "unadmitted"
      ? `<a class="lb__alias" href="${aliasUrl(r.alias)}" target="_blank" rel="noopener" title="See this team's notes on Community Notes">${escHtml(r.alias)}</a>`
      : "";
    const tags =
      (BONUS_LABEL[r.bonus] ? ` <span class="lb__bonus lb__bonus--${r.bonus}" title="Competing for the ${BONUS_LABEL[r.bonus]} bonus prize">${BONUS_LABEL[r.bonus]}</span>` : "") +
      (status === "unadmitted" ? ` <span class="lb__tag" title="This team's writer hasn't earned admission yet">Not Yet Qualified</span>` : "");
    const classes = [
      highlight && status === "ranked" && rankOf.get(r) <= 3 && r.crh > 0 && "is-top",
      leaders.has(r) && "is-bonus-leader",
      status !== "ranked" && `is-${status}`,
    ].filter(Boolean);
    const dash = status === "admitted";
    return `
      <tr${classes.length ? ` class="${classes.join(" ")}"` : ""}>
        <td class="lb__rank">${rankCell}</td>
        <td class="lb__name">${name}${tags}${alias}</td>
        <td class="lb__num lb__num--crh">${num(r.crh, dash)}</td>
        <td class="lb__num">${num(r.crnh, dash)}</td>
        <td class="lb__num">${num(r.total, false)}</td>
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
    </table>${anyTie ? TIE_NOTE : ""}`;
}

async function initLeaderboard() {
  const tabs = document.getElementById("lb-tabs");
  const widget = document.getElementById("lb-widget");
  if (!tabs && !widget) return;

  // The public site's daily job keeps its data/leaderboard.json current. Other copies
  // of the site (staging, local previews) prefer that live copy and fall back to the
  // snapshot bundled with them.
  const load = async (url) => {
    const res = await fetch(url, { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    return res.json();
  };
  let data;
  try {
    data = /(^|\.)noteagents\.org$/.test(location.hostname)
      ? await load("data/leaderboard.json")
      : await load("https://noteagents.org/data/leaderboard.json").catch(() => load("data/leaderboard.json"));
  } catch {
    const box = document.getElementById("lb-table");
    if (box) box.innerHTML = `<p class="lb-empty">The leaderboard could not be loaded. Please try again later.</p>`;
    return; // the homepage card stays hidden
  }

  if (data.demo) {
    const banner = document.getElementById("lb-banner");
    if (banner) {
      banner.textContent = "Preview: team names are placeholders, and the teams shown are all AI writers admitted since November 1.";
      banner.hidden = false;
    }
  }

  // Homepage card: the latest round with standings, top 5.
  if (widget) {
    const w = [...data.windows].reverse().find(hasStandings);
    if (w) {
      widget.querySelector(".lb-widget__round").textContent = `${w.label} · Data through ${fmt(data.dataThrough || data.dataDate)}${data.demo ? " · Preview" : ""}`;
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

    // Rounds with a start date show their note window; the qualifying round (all notes
    // so far) shows only how recent the data is.
    const through = `Data through ${fmt(data.dataThrough || data.dataDate)}`;
    meta.textContent = w.start ? `Notes written ${fmt(w.start)} – ${fmt(w.end)} · ${through}` : through;

    if (!hasStandings(w)) {
      const begun = !w.start || new Date(w.start + "T00:00:00") <= today();
      box.innerHTML = `<p class="lb-empty">${begun
        ? "No notes from this round in the public data yet. Check back in a day or two."
        : `This round begins ${fmt(w.start)}. Standings appear here once its notes reach the public data.`}</p>`;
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

  // Open on the round named in the URL, else the latest round with standings, else the
  // round that is currently running.
  const latest = [...data.windows].reverse();
  show(byHash()
    || latest.find(hasStandings)
    || latest.find((w) => !w.start || new Date(w.start + "T00:00:00") <= today())
    || data.windows[0]);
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
  initRegistration();
  initOrganizers();
  initContact();
  initTimeline();
  initLeaderboard();
  initSidebar();
  initScrollSpy();
  initMobileNav();
  initHeader();
});
