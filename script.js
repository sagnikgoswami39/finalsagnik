/* Campus Connect — (Team NexDevs)
   Navbar, gallery filter, aur lightbox JS */

const CATEGORY_NAMES = { cultural: "Cultural", technical: "Technical", sports: "Sports" };

const byId = (id) => document.getElementById(id);
const labelFor = (id) => CATEGORY_NAMES[id] || id;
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

  let items = [];
  let index = 0;

  const show = (i) => {
    if (!items.length) return;
    index = (i + items.length) % items.length;
    const item = items[index];
    img.src = item.src;
    img.alt = item.alt;
    tag.textContent = labelFor(item.category);
    counter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    caption.textContent = item.title || labelFor(item.category);
  };

  const close = () => {
    box.classList.remove("open");
    box.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  const openWith = (list, startIndex) => {
    if (!list.length) return;
    items = list;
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

  document.addEventListener("keydown", (e) => {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(index - 1);
    else if (e.key === "ArrowRight") show(index + 1);
  });

  return { openWith };
}

/* ============ Gallery: HTML Photos Read & Filter ============ */
function initGallery(lightbox) {
  const grid = byId("galleryGrid");
  const chips = document.querySelectorAll(".chip");
  const resultCount = byId("resultCount");
  if (!grid || !resultCount) return;

  const photos = [...grid.querySelectorAll("img")].reduce((list, img) => {
    const src = img.getAttribute("src")?.trim();
    const category = (img.dataset.category || img.closest("[data-category]")?.dataset.category || "").trim().toLowerCase();
    if (!src || !CATEGORY_NAMES[category]) return list;

    const title = img.dataset.title?.trim() || "";
    const label = title || img.getAttribute("alt")?.trim() || `${labelFor(category)} photo`;

    const el = document.createElement("article");
    el.className = "album";
    el.innerHTML = `
      <button type="button" class="album-thumb-btn" aria-label="Open ${escapeHtml(label)} in photo viewer">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(label)}" loading="lazy">
        <span class="album-open-pill" aria-hidden="true">INSPECT &nearr;</span>
      </button>
      <div class="album-body">
        <div class="album-meta"><span class="tag">${escapeHtml(labelFor(category))}</span></div>
        ${title ? `<h3>${escapeHtml(title)}</h3>` : ""}
      </div>`;

    list.push({ el, src, alt: label, title, category });
    return list;
  }, []);

  const emptyBox = document.createElement("div");
  emptyBox.className = "empty";
  emptyBox.hidden = true;
  grid.replaceChildren(...photos.map((p) => p.el), emptyBox);

  const urlCat = new URLSearchParams(window.location.search).get("category")?.toLowerCase();
  let activeFilter = CATEGORY_NAMES[urlCat] ? urlCat : "all";
  let visible = [];

  const updateView = () => {
    visible = photos.filter((p) => activeFilter === "all" || p.category === activeFilter);
    photos.forEach((p) => {
      p.el.hidden = activeFilter !== "all" && p.category !== activeFilter;
    });

    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === activeFilter)));
    const scope = activeFilter === "all" ? "all categories" : labelFor(activeFilter);
    resultCount.textContent = `Showing ${visible.length} of ${photos.length} photos · ${scope}`;

    emptyBox.hidden = visible.length > 0;
    if (!visible.length) {
      const msg = activeFilter === "all"
        ? "No photos added yet. Add <img> tags inside Cultural, Technical, or Sports in gallery.html."
        : `No ${labelFor(activeFilter)} photos added yet.`;
      emptyBox.innerHTML = `<p>${escapeHtml(msg)}</p>${activeFilter === "all" ? "" : '<button type="button" class="chip" id="emptyResetBtn">Show all categories</button>'}`;
      byId("emptyResetBtn")?.addEventListener("click", () => setFilter("all"));
    }
  };

  const setFilter = (id) => {
    activeFilter = CATEGORY_NAMES[id] ? id : "all";
    updateView();
  };

  chips.forEach((c) => c.addEventListener("click", () => setFilter(c.dataset.filter)));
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
