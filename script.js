/* 
   Campus Connect — Minimal Interactive Logic (Team NexDevs)
   Upload aur login hatane ke baad sirf navbar, gallery filter/sort, aur lightbox JS hai
   */

const CATEGORY_NAMES = { cultural: "Cultural", technical: "Technical", sports: "Sports" };

// Chhote helper functions: DOM lookup, date format, aur HTML escape
const byId = (id) => document.getElementById(id);
const labelFor = (id) => CATEGORY_NAMES[id] || id;
const padTwo = (n) => String(n).padStart(2, "0");

const parseDate = (raw) => {
  if (!raw) return null;
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(raw) ? `${raw}T00:00:00` : raw);
  return Number.isNaN(date.getTime()) ? null : date;
};

const formatDate = (raw) => {
  const date = parseDate(raw);
  return date ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : raw || "";
};

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

/* ============ Mobile Navbar Toggle ============ */
function initNavbar() {
  const toggle = byId("menuToggle");
  const menu = byId("mobileMenu");
  if (!toggle || !menu) return;

  const setOpen = (open) => {
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
  };

  toggle.addEventListener("click", () => setOpen(menu.hidden));
  menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !menu.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* ============ Photo Lightbox Viewer ============ */
function createLightbox() {
  const box = byId("lightbox");
  const img = byId("lbImg");
  const caption = byId("lbCaption");
  const tag = byId("lbTag");
  const counter = byId("lbCounter");
  const closeBtn = byId("lbClose");
  const prevBtn = byId("lbPrev");
  const nextBtn = byId("lbNext");

  if (!box || !img || !caption || !tag || !counter || !closeBtn || !prevBtn || !nextBtn) {
    return { openWith: () => {} };
  }

  const buttons = [closeBtn, prevBtn, nextBtn];
  let items = [];
  let index = 0;
  let lastFocus = null;

  // Current photo ke hisaab se image, tag, counter aur caption update karo
  const show = (i) => {
    if (!items.length) return;
    index = (i + items.length) % items.length;
    const item = items[index];
    const title = item.title || labelFor(item.category);
    img.src = item.src;
    img.alt = item.alt;
    tag.textContent = labelFor(item.category);
    counter.textContent = `${padTwo(index + 1)} / ${padTwo(items.length)}`;
    caption.textContent = item.date ? `${title} · ${formatDate(item.date)}` : title;
  };

  const close = () => {
    box.classList.remove("open");
    box.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lastFocus?.focus();
  };

  const openWith = (list, startIndex) => {
    if (!list.length) return;
    items = list;
    lastFocus = document.activeElement;
    show(startIndex);
    box.classList.add("open");
    box.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  };

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", () => show(index - 1));
  nextBtn.addEventListener("click", () => show(index + 1));
  box.addEventListener("click", (e) => e.target === box && close());

  // Keyboard support: Escape se band, arrows se prev/next, Tab se focus trap
  document.addEventListener("keydown", (e) => {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(index - 1);
    else if (e.key === "ArrowRight") show(index + 1);
    else if (e.key === "Tab") {
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  return { openWith };
}

/* ============ Gallery: HTML Photos Read, Filter & Time Sort ============ */
function initGallery(lightbox) {
  const grid = byId("galleryGrid");
  const chips = document.querySelectorAll(".chip");
  const sortSelect = byId("sortTime");
  const resultCount = byId("resultCount");
  if (!grid || !resultCount) return;

  // gallery.html ke <div data-category="..."> blocks se saare <img> tags read karte hain
  const photos = [...grid.querySelectorAll("img")].reduce((list, img, order) => {
    const src = img.getAttribute("src")?.trim();
    const category = (img.dataset.category || img.closest("[data-category]")?.dataset.category || "").trim().toLowerCase();
    if (!src || !CATEGORY_NAMES[category]) return list;

    const alt = img.getAttribute("alt")?.trim() || "";
    const title = img.dataset.title?.trim() || "";
    const date = img.dataset.date?.trim() || "";
    const time = parseDate(date)?.getTime() ?? null;
    const label = title || alt || `${labelFor(category)} photo`;

    // Har photo ka card ek hi baar banta hai taaki filter switch karne pe image flicker na ho
    const el = document.createElement("article");
    el.className = "album";
    el.innerHTML = `
      <button type="button" class="album-thumb-btn" aria-label="Open ${escapeHtml(label)} in photo viewer">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(label)}" loading="lazy">
        <span class="album-open-pill" aria-hidden="true">INSPECT &nearr;</span>
      </button>
      <div class="album-body">
        <div class="album-meta">
          <span class="tag">${escapeHtml(labelFor(category))}</span>
          ${date ? `<time datetime="${escapeHtml(date)}">${escapeHtml(formatDate(date))}</time>` : ""}
        </div>
        ${title ? `<h3>${escapeHtml(title)}</h3>` : ""}
      </div>`;

    list.push({ el, src, alt: label, title, category, date, time, order });
    return list;
  }, []);

  // Empty-state message jab selected category mein koi photo na ho
  const emptyBox = document.createElement("div");
  emptyBox.className = "empty";
  emptyBox.hidden = true;
  grid.replaceChildren(...photos.map((p) => p.el), emptyBox);

  const allowed = new Set(["all", ...Object.keys(CATEGORY_NAMES)]);
  const urlCat = new URLSearchParams(window.location.search).get("category")?.toLowerCase();
  let activeFilter = allowed.has(urlCat) ? urlCat : "all";
  let sortOrder = sortSelect?.value || "newest";
  let visible = [];

  const compare = (a, b) => {
    if (a.time !== null && b.time !== null && a.time !== b.time) {
      return sortOrder === "oldest" ? a.time - b.time : b.time - a.time;
    }
    if (a.time !== null && b.time === null) return -1;
    if (a.time === null && b.time !== null) return 1;
    return a.order - b.order;
  };

  // Cards ko delete kiye bina sirf hide/show aur sort order update karte hain
  const updateView = () => {
    const sorted = [...photos].sort(compare);
    visible = sorted.filter((p) => activeFilter === "all" || p.category === activeFilter);
    sorted.forEach((p) => {
      p.el.hidden = activeFilter !== "all" && p.category !== activeFilter;
    });
    grid.append(...sorted.map((p) => p.el), emptyBox);

    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === activeFilter)));
    const scope = activeFilter === "all" ? "all categories" : labelFor(activeFilter);
    resultCount.textContent = `Showing ${visible.length} of ${photos.length} photos · ${scope}`;

    emptyBox.hidden = visible.length > 0;
    if (!visible.length) {
      const msg = activeFilter === "all"
        ? "No photos added yet. Add <img> tags inside Cultural, Technical, or Sports in gallery.html."
        : `No ${labelFor(activeFilter)} photos added yet.`;
      emptyBox.innerHTML = `<p>${escapeHtml(msg)}</p>${activeFilter === "all" ? "" : '<button type="button" class="chip" id="emptyResetBtn">Show all categories</button>'}`;
      byId("emptyResetBtn")?.addEventListener("click", () => {
        if (sortSelect) sortSelect.value = sortOrder = "newest";
        setFilter("all");
      });
    }
  };

  const setFilter = (id) => {
    activeFilter = allowed.has(id) ? id : "all";
    try {
      const url = new URL(window.location.href);
      if (activeFilter === "all") url.searchParams.delete("category");
      else url.searchParams.set("category", activeFilter);
      window.history.replaceState(null, "", url);
    } catch {
      // file:// mode mein history restrictions ignore karein
    }
    updateView();
  };

  chips.forEach((c) => c.addEventListener("click", () => setFilter(c.dataset.filter)));
  sortSelect?.addEventListener("change", () => {
    sortOrder = sortSelect.value;
    updateView();
  });
  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".album-thumb-btn")?.closest(".album");
    const idx = card ? visible.findIndex((p) => p.el === card) : -1;
    if (idx !== -1) lightbox.openWith(visible, idx);
  });

  updateView();
}

/* ============ Page Initialization ============ */
initNavbar();
initGallery(createLightbox());

const yearEl = byId("year");
if (yearEl) yearEl.textContent = String(new Date().getFullYear());
