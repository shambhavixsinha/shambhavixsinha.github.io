// One image viewer for the whole site.
//
// Declarative use: give any clickable element
//   data-lightbox="group-name"   (items in the same group page together, in DOM order)
//   data-lb-src, data-lb-alt, data-lb-title, data-lb-meta, data-lb-note, data-lb-detail
//   data-lb-link, data-lb-link-label   (an optional link under the caption)
//   data-lb-kind="paper" + data-lb-paper-venue / -by / -year   (shows a typeset title page instead of an image)
// Script use: window.siteLightbox.open(items, index, opener)
//   items = [{ src, alt, title, meta, note, detail, link, linkLabel, paper }]
(() => {
  if (window.siteLightbox) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let dialog, img, stage, page, titleEl, metaEl, noteEl, detailEl, linkEl, countEl, prevBtn, nextBtn, closeBtn, controls;
  let items = [];
  let index = 0;
  let opener = null;
  let touchStart = null;

  const el = (tag, className, attrs = {}) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  };

  const build = () => {
    dialog = el("dialog", "lightbox", { "aria-label": "Image viewer" });
    closeBtn = el("button", "lightbox-close", { type: "button", "aria-label": "Close viewer" });
    closeBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';

    const figure = el("figure", "lightbox-figure");
    stage = el("div", "lightbox-stage");
    img = el("img", "lightbox-image", { alt: "", decoding: "async" });
    const error = el("p", "lightbox-error");
    error.textContent = "this image couldn't load.";
    page = el("div", "lightbox-page");
    page.hidden = true;
    stage.append(img, page, error);

    const caption = el("figcaption", "lightbox-caption");
    titleEl = el("p", "lightbox-title");
    metaEl = el("p", "lightbox-meta");
    noteEl = el("p", "lightbox-note");
    detailEl = el("p", "lightbox-detail");
    linkEl = el("a", "lightbox-link", { target: "_blank", rel: "noreferrer" });
    caption.append(titleEl, metaEl, noteEl, detailEl, linkEl);
    figure.append(stage, caption);

    controls = el("div", "lightbox-controls");
    prevBtn = el("button", "lightbox-round", { type: "button", "aria-label": "Previous image" });
    prevBtn.textContent = "←";
    nextBtn = el("button", "lightbox-round", { type: "button", "aria-label": "Next image" });
    nextBtn.textContent = "→";
    countEl = el("p", "lightbox-count", { "aria-live": "polite" });
    controls.append(prevBtn, countEl, nextBtn);

    dialog.append(closeBtn, figure, controls);
    document.body.append(dialog);

    closeBtn.addEventListener("click", () => dialog.close());
    prevBtn.addEventListener("click", () => step(-1));
    nextBtn.addEventListener("click", () => step(1));

    // Clicking the paper around the picture closes; clicking the picture does not.
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog || event.target === figure || event.target === stage) dialog.close();
    });

    dialog.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
    });

    stage.addEventListener("touchstart", (event) => {
      touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }, { passive: true });
    stage.addEventListener("touchend", (event) => {
      if (!touchStart) return;
      const dx = event.changedTouches[0].clientX - touchStart.x;
      const dy = event.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
      else if (dy > 90 && Math.abs(dy) > Math.abs(dx)) dialog.close();
    });

    img.addEventListener("load", () => stage.classList.remove("is-loading", "is-error"));
    img.addEventListener("error", () => {
      stage.classList.remove("is-loading");
      stage.classList.add("is-error");
    });

    dialog.addEventListener("close", () => {
      document.documentElement.classList.remove("lightbox-open");
      dialog.classList.remove("is-open");
      if (opener instanceof HTMLElement && document.contains(opener)) opener.focus({ preventScroll: true });
      opener = null;
    });
  };

  const setText = (node, value) => {
    node.textContent = value || "";
    node.hidden = !value;
  };

  // Give the picture whatever height the caption and controls leave free.
  const fit = () => {
    if (!dialog?.open) return;
    const cs = getComputedStyle(dialog);
    const figure = stage.parentElement;
    const fs = getComputedStyle(figure);
    const caption = figure.querySelector(".lightbox-caption");
    const gap = parseFloat(fs.rowGap) || 0;
    const controlsHeight = controls.hidden ? 0 : controls.offsetHeight + (parseFloat(cs.rowGap) || 0);
    const free = dialog.clientHeight
      - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)
      - parseFloat(fs.paddingTop)
      - caption.offsetHeight - gap
      - controlsHeight;
    stage.style.setProperty("--lb-max", `${Math.max(160, Math.floor(free))}px`);
  };

  const preload = (i) => {
    const item = items[i];
    if (item?.src && !item.paper) { const p = new Image(); p.src = item.src; }
  };

  const show = (i, direction = 0) => {
    index = i;
    const item = items[index];
    stage.classList.remove("is-error");
    stage.classList.add("is-loading");
    stage.dataset.direction = direction > 0 ? "next" : direction < 0 ? "prev" : "none";
    if (!reduceMotion.matches) {
      stage.classList.remove("is-entering");
      void stage.offsetWidth;
      stage.classList.add("is-entering");
    }
    if (item.paper) {
      // a paper: a typeset title page drawn from its details (no image to load)
      img.hidden = true;
      img.removeAttribute("src");
      page.hidden = false;
      const line = (tag, cls, text) => { const n = el(tag, cls); n.textContent = text; return n; };
      const lines = el("div", "lightbox-page-lines");
      lines.setAttribute("aria-hidden", "true");
      for (let i = 0; i < 9; i++) lines.append(el("span"));
      page.replaceChildren(
        line("p", "lightbox-page-venue", [item.paper.venue, item.paper.year].filter(Boolean).join(" · ")),
        line("p", "lightbox-page-title", item.title || ""),
        line("p", "lightbox-page-by", item.paper.by || ""),
        el("hr"),
        line("p", "lightbox-page-abstract", "abstract"),
        lines
      );
      stage.classList.remove("is-loading");
    } else {
      page.hidden = true;
      img.hidden = false;
      img.src = item.src;
      img.alt = item.alt || item.title || "";
      if (img.complete && img.naturalWidth) stage.classList.remove("is-loading");
    }

    setText(titleEl, item.title);
    setText(metaEl, item.meta);
    setText(noteEl, item.note);
    setText(detailEl, item.detail);
    if (item.link) {
      linkEl.href = item.link;
      linkEl.textContent = `${item.linkLabel || "open"} ↗︎`;
      linkEl.hidden = false;
    } else {
      linkEl.hidden = true;
      linkEl.removeAttribute("href");
    }

    const many = items.length > 1;
    controls.hidden = !many;
    countEl.textContent = `${String(index + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === items.length - 1;
    preload(index + 1);
    preload(index - 1);
    fit();
  };

  const step = (direction) => {
    const target = index + direction;
    if (target >= 0 && target < items.length) show(target, direction);
  };

  const open = (list, start = 0, from = null) => {
    if (!list?.length) return;
    if (!dialog) build();
    items = list;
    opener = from || document.activeElement;
    show(Math.max(0, Math.min(start, items.length - 1)));
    document.documentElement.classList.add("lightbox-open");
    if (!dialog.open) dialog.showModal();
    fit();
    requestAnimationFrame(() => dialog.classList.add("is-open"));
    closeBtn.focus({ preventScroll: true });
  };

  const fromElement = (node) => ({
    paper: node.dataset.lbKind === "paper" ? { venue: node.dataset.lbPaperVenue, by: node.dataset.lbPaperBy, year: node.dataset.lbPaperYear } : undefined,
    link: node.dataset.lbLink,
    linkLabel: node.dataset.lbLinkLabel,
    src: node.dataset.lbSrc,
    alt: node.dataset.lbAlt,
    title: node.dataset.lbTitle,
    meta: node.dataset.lbMeta,
    note: node.dataset.lbNote,
    detail: node.dataset.lbDetail,
  });

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest?.("[data-lightbox][data-lb-src], [data-lightbox][data-lb-kind]");
    if (!trigger || event.defaultPrevented) return;
    const group = trigger.dataset.lightbox;
    const members = [...document.querySelectorAll(`[data-lightbox="${CSS.escape(group)}"]`)].filter((node) => (node.dataset.lbSrc || node.dataset.lbKind) && !node.closest("[hidden]"));
    event.preventDefault();
    open(members.map(fromElement), Math.max(0, members.indexOf(trigger)), trigger);
  });

  window.addEventListener("resize", () => fit());

  window.siteLightbox = { open, close: () => dialog?.close() };
})();
