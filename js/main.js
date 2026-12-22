// Renders every page from data/site.json, in English or Arabic.
// To add a project or a photo session, edit data/site.json only.

const LANG = document.documentElement.lang === "ar" ? "ar" : "en";
const PAGE = document.documentElement.dataset.page;
// The Arabic version (?lang=ar) is its own page for Google, so point its canonical link at itself.
if (new URLSearchParams(location.search).get("lang") === "ar") {
  const c = document.querySelector('link[rel="canonical"]');
  if (c) c.href = c.href.split("?")[0] + "?lang=ar";
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// A text value is either a plain string or { en, ar }.
const t = (v) => (v && typeof v === "object" ? v[LANG] ?? v.en : v ?? "");

let DATA, UI;
const ui = (k) => t(UI[k]);

function header() {
  const here = (p) => (PAGE === p ? ' aria-current="page"' : "");
  const other = LANG === "ar" ? "en" : "ar";
  document.getElementById("site-header").innerHTML = `
    <a class="brand" href="index.html" aria-label="Twenty Two Media House"><img src="images/logo-mark.png" alt="" width="50" height="46"><span class="brand-text">MEDIA<br>HOUSE</span></a>
    <div class="nav-right">
      <nav class="links" id="nav-links">
        <a href="work.html"${here("work")}>${esc(ui("work"))}</a>
        <a href="gallery.html"${here("gallery")}>${esc(ui("gallery"))}</a>
        <a href="index.html#services">${esc(ui("services"))}</a>
        <a href="index.html#about">${esc(ui("about"))}</a>
        <a href="index.html#contact" class="btn btn-small">${esc(ui("letsTalk"))}</a>
      </nav>
      <a class="lang" href="?lang=${other}" lang="${other}" title="${esc(ui("langSwitchLabel"))}" aria-label="${esc(ui("langSwitchLabel"))}">${esc(ui("langSwitch"))}</a>
      <button class="menu-btn" aria-label="${esc(ui("menu"))}" aria-expanded="false" aria-controls="nav-links">☰</button>
    </div>`;
  const btn = document.querySelector(".menu-btn");
  const links = document.getElementById("nav-links");
  btn.addEventListener("click", () => btn.setAttribute("aria-expanded", links.classList.toggle("open")));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) links.classList.remove("open"); });
}

function footer() {
  const c = DATA.company.contact;
  document.getElementById("site-footer").innerHTML =
    `<img class="foot-logo" src="images/logo.png" alt="Twenty Two Media House" width="70" height="91"><span>© ${new Date().getFullYear()} ${esc(ui("rights"))} · ${esc(t(DATA.company.city))} · <a href="mailto:${esc(c.email)}" dir="ltr">${esc(c.email)}</a></span>`;
  document.body.insertAdjacentHTML("beforeend", `
    <a class="wa-float" href="https://wa.me/${c.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">
      <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l2 .9c.3.1.5.2.5.3.1.2.1.7-.1 1.2Z"/></svg>
    </a>
    <dialog id="player">
      <button class="close" aria-label="${esc(ui("close"))}">×</button>
      <div class="ratio"><iframe id="player-frame" title="Video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><video id="player-video" controls playsinline preload="metadata"></video></div>
      <p id="player-title"></p>
    </dialog>
    <dialog id="lightbox">
      <button class="close" aria-label="${esc(ui("close"))}">×</button>
      <img id="lightbox-img" alt="">
      <button class="lb-nav lb-prev" aria-label="${esc(ui("prev"))}">‹</button>
      <button class="lb-nav lb-next" aria-label="${esc(ui("next"))}">›</button>
    </dialog>`);
}

function fillStatic() {
  const c = DATA.company;
  const fields = { tagline: t(c.tagline), description: t(c.description), story: t(c.story), why: t(c.why), frame: t(c.frame), whatsappDisplay: c.contact.whatsappDisplay };
  document.querySelectorAll("[data-field]").forEach((el) => (el.textContent = fields[el.dataset.field] ?? ""));
  document.querySelectorAll("[data-i18n]").forEach((el) => (el.textContent = ui(el.dataset.i18n)));
  document.querySelectorAll("[data-wa]").forEach((a) => { a.href = `https://wa.me/${c.contact.whatsapp}`; a.target = "_blank"; a.rel = "noopener"; });
  document.querySelectorAll("[data-mail]").forEach((a) => { a.href = `mailto:${c.contact.email}`; a.textContent = c.contact.email; });
  const h1 = document.querySelector("[data-hero-1]");
  if (h1) {
    h1.textContent = LANG === "ar" ? "تونتي تو" : "Twenty Two";
    document.querySelector("[data-hero-2]").textContent = LANG === "ar" ? "ميديا هاوس" : "Media House";
  }
  const soc = document.getElementById("socials");
  if (soc) soc.innerHTML = ["instagram", "facebook", "youtube"].map((k) =>
    `<a href="${esc(c.contact[k])}" target="_blank" rel="noopener">${k[0].toUpperCase() + k.slice(1)}</a>`).join("");
}

// ---------- projects ----------
const cats = () => Object.fromEntries(DATA.categories.map((x) => [x.id, t(x.name)]));
const visible = () => DATA.projects.filter((p) => p.published && (p.youtube || p.drive || p.video));
// where a video plays from: YouTube, Google Drive (shared "anyone with the link"), or a file in videos/
const srcAttr = (p) => p.youtube ? `data-video="${esc(p.youtube)}"` : p.drive ? `data-drive="${esc(p.drive)}"` : `data-file="${esc(p.video)}"`;
const driveEmbed = (id) => `https://drive.google.com/file/d/${encodeURIComponent(id)}/preview`;
const thumb = (p) => p.thumbnail || `https://img.youtube.com/vi/${p.youtube}/hqdefault.jpg`;

// "added" (YYYY-MM-DD) marks recent work: it gets a New badge for 90 days and goes first on the home page.
const NEW_DAYS = 90;
const isNew = (p) => p.added && (Date.now() - Date.parse(p.added)) / 864e5 < NEW_DAYS;

// Newest first; within the same date, alternate categories so the grid shows a mix.
function newestFirst(list) {
  const groups = new Map();
  [...list].sort((a, b) => (b.added || "").localeCompare(a.added || "")).forEach((p) => {
    const key = (p.added || "") + "|" + p.category;
    groups.has(key) || groups.set(key, []);
    groups.get(key).push(p);
  });
  const byDate = new Map();
  for (const [key, g] of groups) { const day = key.split("|")[0]; byDate.has(day) || byDate.set(day, []); byDate.get(day).push(g); }
  const out = [];
  for (const gs of byDate.values()) {
    for (let i = 0; gs.some((g) => g[i]); i++) gs.forEach((g) => g[i] && out.push(g[i]));
  }
  return out;
}

function card(p, withSummary) {
  return `
    <button class="card" ${srcAttr(p)}${p.vertical ? " data-vertical" : ""} data-title="${esc(t(p.title))}">
      <div class="thumb"><img src="${esc(thumb(p))}" alt="" loading="lazy"><span class="play" aria-hidden="true"></span>${isNew(p) ? `<span class="badge-new">${esc(ui("new"))}</span>` : ""}</div>
      <div class="card-body">
        <div class="card-cat">${esc(cats()[p.category])}</div>
        <div class="card-title">${esc(t(p.title))}</div>
        <div class="card-client">${esc(t(p.client))}</div>
        ${withSummary && p.summary ? `<p class="card-summary">${esc(t(p.summary))}</p>` : ""}
      </div>
    </button>`;
}

// ---------- moving film strips in the hero ----------
function film(ps) {
  const pick = (start) => ps.filter((_, i) => i % 2 === start).slice(0, 12);
  const frame = (p) => `<button class="frame" ${srcAttr(p)}${p.vertical ? " data-vertical" : ""} data-title="${esc(t(p.title))}" tabindex="-1"><img src="${esc(thumb(p))}" alt="" loading="lazy"></button>`;
  [["reel-a", pick(0)], ["reel-b", pick(1)]].forEach(([id, list]) => {
    const html = list.map(frame).join("");
    document.getElementById(id).innerHTML = html + html; // doubled so the loop is seamless
  });
}

// ---------- camera iris that closes and opens in the contact section ----------
function iris() {
  const svg = document.getElementById("iris"); if (!svg) return;
  const N = 8, R = 100, NS = "http://www.w3.org/2000/svg";
  svg.innerHTML = `<defs><clipPath id="iris-clip"><circle r="${R}"/></clipPath>
    <radialGradient id="blade" cx="0" cy="0" r="1"><stop offset="0" stop-color="#2b2b2b"/><stop offset="1" stop-color="#101010"/></radialGradient></defs>
    <g clip-path="url(#iris-clip)" id="blades"></g>
    <circle r="${R}" fill="none" stroke="#3a3a3a" stroke-width="6"/>
    <circle r="${R + 6}" fill="none" stroke="var(--accent)" stroke-width="1.5" opacity=".6"/>`;
  const g = svg.querySelector("#blades");
  const blades = Array.from({ length: N }, () => g.appendChild(document.createElementNS(NS, "polygon")));
  blades.forEach((b) => { b.setAttribute("fill", "url(#blade)"); b.setAttribute("stroke", "#4a4a4a"); b.setAttribute("stroke-width", "1"); });
  // d = distance of each blade edge from the centre: 0 closed, R*0.62 open
  const draw = (d, spin) => {
    const pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
    const step = (2 * Math.PI) / N, half = step / 2, far = R * 3;
    const vr = d / Math.cos(half); // centre to a corner of the opening
    blades.forEach((b, i) => {
      const a = i * step + spin;
      const [vx, vy] = pt(a - half, vr); // corner where this blade starts
      const dx = -Math.sin(a), dy = Math.cos(a); // along the blade edge
      const nx = Math.cos(a), ny = Math.sin(a); // outward
      const P = [[vx, vy], [vx + dx * far, vy + dy * far], [vx + dx * far + nx * far, vy + dy * far + ny * far], [vx + nx * far, vy + ny * far]];
      b.setAttribute("points", P.map((p) => p.map((n) => n.toFixed(2)).join(",")).join(" "));
    });
  };
  const OPEN = R * 0.74;
  const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  draw(reduce ? OPEN : 0, 0);
  if (reduce) return;
  // one "shot": closed -> open on entering view, then a shutter click every few seconds
  const animate = (from, to, ms) => new Promise((res) => {
    const t0 = performance.now();
    const f = (now) => { const k = Math.min(1, (now - t0) / ms), e = ease(k), d = from + (to - from) * e;
      draw(d, (1 - d / OPEN) * 0.9); k < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  let running = false, visibleNow = false;
  const loop = async () => {
    if (running) return; running = true;
    await animate(0, OPEN, 1400);
    while (visibleNow) { await wait(3200); if (!visibleNow) break; await animate(OPEN, 0, 380); await wait(120); await animate(0, OPEN, 700); }
    await animate(OPEN, 0, 10); running = false;
  };
  new IntersectionObserver(([e]) => { visibleNow = e.isIntersecting; if (visibleNow) loop(); }, { threshold: 0.35 }).observe(svg);
}

// Festival laurel wreath: two leafy branches curving up around the festival name.
function laurel() {
  const cx = 100, cy = 84, r = 66, leaves = [];
  for (let i = 0; i < 11; i++) {
    const deg = 108 + i * 13.5, a = (deg * Math.PI) / 180;
    const side = i % 2 ? 7 : -5; // alternate outer and inner leaves
    const x = cx + (r + side) * Math.cos(a), y = cy + (r + side) * Math.sin(a);
    const rot = deg + 90 + (i % 2 ? -28 : 28);
    const s = 1 - i * 0.035;
    leaves.push(`<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${(10 * s).toFixed(1)}" ry="${(3.8 * s).toFixed(1)}" transform="rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`);
  }
  const a0 = (104 * Math.PI) / 180, a1 = (252 * Math.PI) / 180;
  const stem = `<path d="M${(cx + r * Math.cos(a0)).toFixed(1)} ${(cy + r * Math.sin(a0)).toFixed(1)} A${r} ${r} 0 0 1 ${(cx + r * Math.cos(a1)).toFixed(1)} ${(cy + r * Math.sin(a1)).toFixed(1)}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  const branch = `${stem}<g fill="currentColor">${leaves.join("")}</g>`;
  return `<svg class="wreath" viewBox="0 0 200 168" aria-hidden="true"><g>${branch}</g><g transform="translate(200 0) scale(-1 1)">${branch}</g></svg>`;
}

function home() {
  const ps = visible();
  film(ps);
  iris();
  const star = ps.find((p) => p.spotlight);
  const spot = document.getElementById("spotlight");
  if (star && spot) {
    spot.hidden = false;
    const media = star.drive || star.youtube
      ? `<img src="${esc(thumb(star))}" alt="">`
      : `<video id="spot-video" src="${esc(star.video)}" poster="${esc(star.thumbnail)}" controls playsinline preload="none"></video>`;
    spot.innerHTML = `
      <div class="wrap spot-inner">
        <div class="spot-text">
          <p class="eyebrow">${esc(ui("spotlight"))} · ${esc(t(star.client))}</p>
          <h2 class="spot-title">${esc(t(star.title))}</h2>
          ${star.summary ? `<p class="lead">${esc(t(star.summary))}</p>` : ""}
        </div>
        <div class="spot-video">${media}
          <button class="spot-play" aria-label="${esc(ui("play"))}"><span>▶</span></button>
        </div>
      </div>`;
    const box = spot.querySelector(".spot-video"), b = spot.querySelector(".spot-play"), v = box.querySelector("video");
    b.addEventListener("click", () => {
      b.hidden = true;
      if (v) return v.play();
      const src = star.drive ? driveEmbed(star.drive) : `https://www.youtube-nocookie.com/embed/${star.youtube}?autoplay=1&rel=0`;
      box.querySelector("img").outerHTML = `<iframe src="${src}" title="${esc(t(star.title))}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    });
    if (v) v.addEventListener("play", () => (b.hidden = true));
  }
  document.getElementById("featured-list").innerHTML = ps.filter((p) => p.featured && !p.spotlight).map((p) => card(p, true)).join("");
  // newest work first, then one project from each remaining category so the range of work still shows
  const fresh = newestFirst(ps.filter((p) => p.added && !p.featured && !p.spotlight));
  const rest = DATA.categories.map((c) => ps.find((p) => !p.added && !p.featured && p.category === c.id)).filter(Boolean);
  // at most 2 from one category, so one big campaign doesn't fill the grid
  const count = {};
  const mixed = fresh.filter((p) => (count[p.category] = (count[p.category] || 0) + 1) <= 2);
  const latest = [...mixed, ...rest, ...fresh.filter((p) => !mixed.includes(p))].slice(0, 8);
  document.getElementById("latest-grid").innerHTML = latest.map((p) => card(p)).join("");

  document.getElementById("services-list").innerHTML = DATA.services.map((s) => `<li>${esc(t(s))}</li>`).join("");
  document.getElementById("sessions-teaser").innerHTML = DATA.galleries.slice(0, 4).map(sessionCover).join("");
  const wreath = laurel();
  document.getElementById("awards-list").innerHTML = DATA.awards.map((a) => `
    <div class="award">
      <div class="laurel-badge">${wreath}<div class="fest" lang="en" dir="ltr">${esc(t(a.short || a.festival))}</div></div>
      <div class="result">${esc(t(a.result))}</div>
      ${a.short ? `<div class="fest-full" lang="en" dir="ltr">${esc(t(a.festival))}</div>` : ""}
      <div class="meta">${esc(t(a.date))} · ${esc(t(a.country))}</div>
    </div>`).join("");
  document.getElementById("quotes").innerHTML = DATA.testimonials.map((q) => `
    <figure class="quote"><blockquote>“${esc(t(q.quote))}”</blockquote>
    <figcaption><strong>${esc(t(q.name))}</strong><span>${esc(t(q.role))}</span></figcaption></figure>`).join("");
}

function work() {
  const ps = visible();
  const names = cats();
  const used = DATA.categories.filter((c) => ps.some((p) => p.category === c.id));
  const filters = document.getElementById("filters");
  const grid = document.getElementById("work-grid");
  const start = new URLSearchParams(location.search).get("cat") || "all";
  filters.innerHTML = [["all", ui("all")], ...used.map((c) => [c.id, names[c.id]])]
    .map(([id, n]) => `<button role="tab" data-cat="${id}" aria-selected="${id === start}">${esc(n)}</button>`).join("");
  const render = (cat) => {
    const list = cat === "all" ? ps : ps.filter((p) => p.category === cat);
    grid.innerHTML = list.map((p) => card(p)).join("");
  };
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b));
    const u = new URL(location.href);
    b.dataset.cat === "all" ? u.searchParams.delete("cat") : u.searchParams.set("cat", b.dataset.cat);
    history.replaceState(null, "", u);
    render(b.dataset.cat);
  });
  render(used.some((c) => c.id === start) ? start : "all");
  scroller(filters);
}

// Horizontal chip bar on phones: arrows and edge fades show where more chips are hidden.
function scroller(bar) {
  const wrap = document.createElement("div");
  wrap.className = "filters-wrap";
  bar.before(wrap);
  wrap.innerHTML = `<button class="filters-arrow left" type="button" dir="ltr" aria-label="Scroll left">‹</button><button class="filters-arrow right" type="button" dir="ltr" aria-label="Scroll right">›</button>`;
  wrap.insertBefore(bar, wrap.lastChild);
  const update = () => {
    const max = bar.scrollWidth - bar.clientWidth;
    const pos = Math.abs(bar.scrollLeft); // RTL scrollLeft is negative
    const rtl = getComputedStyle(bar).direction === "rtl";
    const atStart = pos <= 2, atEnd = pos >= max - 2;
    const scrolls = max > 2;
    wrap.classList.toggle("more-left", scrolls && (rtl ? !atEnd : !atStart));
    wrap.classList.toggle("more-right", scrolls && (rtl ? !atStart : !atEnd));
  };
  wrap.addEventListener("click", (e) => {
    const a = e.target.closest(".filters-arrow"); if (!a) return;
    bar.scrollBy({ left: (a.classList.contains("left") ? -1 : 1) * bar.clientWidth * 0.7, behavior: "smooth" });
  });
  bar.addEventListener("scroll", update, { passive: true });
  addEventListener("resize", update);
  const sel = bar.querySelector('[aria-selected="true"]');
  if (sel) { const r = sel.getBoundingClientRect(), b = bar.getBoundingClientRect(); bar.scrollLeft += r.left - b.left - (b.width - r.width) / 2; }
  update();
}

// ---------- galleries ----------
const photoUrl = (g, f) => (/^(https?:)?\/\/|^images\//.test(f) ? f : `${DATA.galleryBase}${g.path}/_assets/media/${f}`);

function sessionCover(g) {
  return `
    <a class="session" href="gallery.html#${esc(g.id)}">
      <img src="${esc(photoUrl(g, g.photos[0]))}" alt="" loading="lazy">
      <span class="session-name">${esc(t(g.title))}<small>${g.photos.length} ${esc(ui("photos"))}</small></span>
    </a>`;
}

function gallery() {
  document.getElementById("gallery-list").innerHTML = DATA.galleries.map((g) => `
    <section class="gallery-block" id="${esc(g.id)}">
      <h2>${esc(t(g.title))} <small>${g.photos.length} ${esc(ui("photos"))}</small></h2>
      <div class="photos">
        ${g.photos.map((f, i) => `<button class="photo" data-gallery="${esc(g.id)}" data-index="${i}"><img src="${esc(photoUrl(g, f))}" alt="${esc(t(g.title))} ${i + 1}" loading="lazy"></button>`).join("")}
      </div>
    </section>`).join("");

  const lb = document.getElementById("lightbox");
  const img = document.getElementById("lightbox-img");
  let cur = null, idx = 0;
  const show = () => { img.src = photoUrl(cur, cur.photos[idx]); img.alt = `${t(cur.title)} ${idx + 1}`; };
  const step = (d) => { idx = (idx + d + cur.photos.length) % cur.photos.length; show(); };
  document.getElementById("gallery-list").addEventListener("click", (e) => {
    const b = e.target.closest(".photo"); if (!b) return;
    cur = DATA.galleries.find((g) => g.id === b.dataset.gallery); idx = +b.dataset.index; show(); lb.showModal();
  });
  lb.querySelector(".lb-prev").addEventListener("click", () => step(-1));
  lb.querySelector(".lb-next").addEventListener("click", () => step(1));
  // arrow keys follow reading direction: in Arabic the left arrow moves forward
  const fwd = LANG === "ar" ? "ArrowLeft" : "ArrowRight";
  lb.addEventListener("keydown", (e) => { if (e.key === fwd) step(1); else if (e.key.startsWith("Arrow") && /Left|Right/.test(e.key)) step(-1); });
  lb.querySelector(".close").addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

// ---------- video player (all pages): YouTube, Google Drive or a local file ----------
function player() {
  const dlg = document.getElementById("player");
  const frame = document.getElementById("player-frame");
  const vid = document.getElementById("player-video");
  document.body.addEventListener("click", (e) => {
    const b = e.target.closest("[data-video],[data-drive],[data-file]"); if (!b) return;
    const yt = b.dataset.video, drv = b.dataset.drive;
    dlg.classList.toggle("is-file", !yt && !drv);
    dlg.classList.toggle("is-vertical", b.hasAttribute("data-vertical"));
    if (yt) frame.src = `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`;
    else if (drv) frame.src = driveEmbed(drv);
    else { vid.src = b.dataset.file; vid.play().catch(() => {}); }
    document.getElementById("player-title").textContent = b.dataset.title;
    dlg.showModal();
  });
  dlg.querySelector(".close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener("close", () => { frame.src = ""; vid.pause(); vid.removeAttribute("src"); vid.load(); });
}

async function init() {
  DATA = await (await fetch("data/site.json")).json();
  UI = DATA.ui;
  if (LANG === "ar") document.title = document.title
    .replace("Twenty Two Media House | Video Production in Egypt", "تونتي تو ميديا هاوس | إنتاج فيديو في مصر")
    .replace("Our Work |", "أعمالنا |").replace("Gallery |", "الصور |").replace("| Twenty Two Media House", "| تونتي تو ميديا هاوس");
  header(); footer(); fillStatic(); player();
  ({ home, work, gallery })[PAGE]?.();
}

init().catch((err) => {
  console.error(err);
  document.body.insertAdjacentHTML("afterbegin", `<p style="padding:20px;color:#f66">Could not load data/site.json — open the site through a local server.</p>`);
});
