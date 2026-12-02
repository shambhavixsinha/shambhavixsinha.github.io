(() => {
  const gallery = document.querySelector("[data-film-gallery]");
  if (!gallery) return;

  const rollTriggers = Array.from(gallery.querySelectorAll("[data-film-roll-trigger]"));
  const rollPanels = Array.from(gallery.querySelectorAll("[data-film-roll-panel]"));
  const status = gallery.querySelector("[data-film-status]");
  const viewer = gallery.querySelector("[data-film-viewer]");
  const viewerImage = gallery.querySelector("[data-film-viewer-image]");
  const viewerTitle = gallery.querySelector("[data-film-viewer-title]");
  const viewerCaption = gallery.querySelector("[data-film-viewer-caption]");
  const viewerClose = gallery.querySelector("[data-film-viewer-close]");
  const viewerPrevious = gallery.querySelector("[data-film-viewer-prev]");
  const viewerNext = gallery.querySelector("[data-film-viewer-next]");
  const filmViewports = Array.from(gallery.querySelectorAll(".film-film-viewport"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const transitionDuration = reduceMotion ? 30 : 760;
  const pad2 = (value) => String(value).padStart(2, "0");
  const stripUpdaters = new Map();
  const activeRolls = new Set();
  const panelTimers = new Map();
  let returnFocus = null;
  let viewerFrames = [];
  let viewerFrameIndex = -1;
  let viewerPointerStart = null;

  const getAction = (trigger) => trigger.querySelector(".film-roll-action");

  const setFrameImageState = (button) => {
    const image = button.querySelector("img");
    if (!image) return;
    const markLoaded = () => {
      button.dataset.state = "success";
      button.removeAttribute("aria-disabled");
    };
    const markFailed = () => {
      button.dataset.state = "error";
      button.setAttribute("aria-disabled", "true");
    };

    if (image.complete) {
      if (image.naturalWidth > 0) markLoaded();
      else markFailed();
      return;
    }
    image.addEventListener("load", markLoaded, { once: true });
    image.addEventListener("error", markFailed, { once: true });
  };

  const setTriggerState = (index, selected) => {
    const trigger = rollTriggers[index];
    if (!trigger) return;
    trigger.setAttribute("aria-selected", String(selected));
    trigger.setAttribute("aria-label", `${selected ? "Close" : "Open"} ${trigger.dataset.rollTitle || "photo"} roll`);
    const action = getAction(trigger);
    if (action) action.textContent = selected ? "On the table" : "Unroll";
  };

  const updateStatus = () => {
    if (!status) return;
    if (activeRolls.size === 0) {
      status.textContent = "Choose a roll to unroll its photographs.";
      gallery.classList.remove("has-active-roll");
      return;
    }
    const titles = Array.from(activeRolls).map((index) => rollTriggers[index]?.dataset.rollTitle || "Photo");
    status.textContent = `${titles.join(", ")} ${titles.length === 1 ? "roll is" : "rolls are"} unrolled.`;
    gallery.classList.add("has-active-roll");
  };

  const cancelPanelTimer = (panel) => {
    const timer = panelTimers.get(panel);
    if (timer) window.clearTimeout(timer);
    panelTimers.delete(panel);
  };

  const hidePanel = (panel) => {
    cancelPanelTimer(panel);
    panel.hidden = true;
    panel.classList.remove("is-active", "is-unrolling", "is-retracting");
  };

  const retractPanel = (panel) => {
    cancelPanelTimer(panel);
    panel.classList.remove("is-unrolling");
    panel.classList.add("is-retracting");
    const timer = window.setTimeout(() => {
      hidePanel(panel);
      updateStatus();
    }, transitionDuration);
    panelTimers.set(panel, timer);
  };

  const revealPanel = (panel) => {
    cancelPanelTimer(panel);
    panel.hidden = false;
    panel.classList.remove("is-retracting");
    panel.classList.add("is-active");
    const viewport = panel.querySelector("[data-film-viewport]");
    if (viewport) viewport.scrollLeft = 0;
    window.requestAnimationFrame(() => {
      panel.classList.add("is-unrolling");
      stripUpdaters.get(panel)?.();
    });
  };

  let pendingReveal = null;

  // One roll on the table at a time: choosing another roll rewinds the open
  // one first, then unrolls the new one.
  const toggleRoll = (index, moveFocus = false, { scroll = true } = {}) => {
    const trigger = rollTriggers[index];
    const panel = rollPanels[index];
    if (!trigger || !panel) return;

    if (pendingReveal) {
      window.clearTimeout(pendingReveal);
      pendingReveal = null;
    }

    if (activeRolls.has(index)) {
      activeRolls.delete(index);
      setTriggerState(index, false);
      retractPanel(panel);
    } else {
      const others = Array.from(activeRolls);
      others.forEach((other) => {
        activeRolls.delete(other);
        setTriggerState(other, false);
        retractPanel(rollPanels[other]);
      });
      activeRolls.add(index);
      setTriggerState(index, true);
      const reveal = () => {
        pendingReveal = null;
        rollPanels.forEach((item) => { if (item !== panel && !item.hidden) hidePanel(item); });
        revealPanel(panel);
        if (scroll) {
          window.requestAnimationFrame(() => {
            const top = panel.getBoundingClientRect().top;
            if (top > window.innerHeight * 0.55 || top < 0) {
              panel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
            }
          });
        }
      };
      if (others.length) pendingReveal = window.setTimeout(reveal, transitionDuration);
      else reveal();
    }

    updateStatus();
    trigger.scrollIntoView({ block: "nearest", inline: "center" });
    if (moveFocus) trigger.focus({ preventScroll: true });
  };

  const getPanelFrames = (rollIndex) => {
    const panel = rollPanels[rollIndex];
    return panel ? Array.from(panel.querySelectorAll("[data-film-frame]")) : [];
  };

  const updateViewerNavigation = () => {
    if (viewerPrevious) viewerPrevious.disabled = viewerFrameIndex <= 0;
    if (viewerNext) viewerNext.disabled = viewerFrameIndex < 0 || viewerFrameIndex >= viewerFrames.length - 1;
  };

  const showViewerFrame = (button, index) => {
    if (!button || !viewerImage || !viewerTitle || !viewerCaption) return;
    viewerFrameIndex = index;
    viewerImage.src = button.getAttribute("data-image-src") || "";
    if (!reduceMotion) {
      viewerImage.classList.remove("is-developing");
      void viewerImage.offsetWidth;
      viewerImage.classList.add("is-developing");
    }
    viewerImage.alt = button.getAttribute("data-image-alt") || "Selected photograph";
    viewerTitle.textContent = `${button.getAttribute("data-album-title") || "Photograph"} · ${button.getAttribute("data-frame-label") || "Frame"}`;
    viewerCaption.textContent = button.getAttribute("data-album-note") || "";
    updateViewerNavigation();
  };

  // Frames open in the site-wide viewer (public/scripts/lightbox.js).
  const openViewer = (button) => {
    if (!window.siteLightbox || button.dataset.state === "error") return;
    const frames = getPanelFrames(Number(button.dataset.filmRollIndex)).filter((frame) => frame.dataset.state !== "error");
    const start = frames.indexOf(button);
    if (start < 0) return;
    window.siteLightbox.open(frames.map((frame) => ({
      src: frame.getAttribute("data-image-src") || "",
      alt: frame.getAttribute("data-image-alt") || "Photograph",
      title: frame.getAttribute("data-album-title") || "Photograph",
      meta: `frame ${frame.getAttribute("data-frame-label") || ""}`.trim(),
      note: frame.getAttribute("data-album-note") || "",
    })), start, button);
  };

  const stepViewer = (direction) => {
    const nextIndex = viewerFrameIndex + direction;
    if (nextIndex >= 0 && nextIndex < viewerFrames.length) showViewerFrame(viewerFrames[nextIndex], nextIndex);
  };

  rollTriggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => toggleRoll(index));
    trigger.addEventListener("keydown", (event) => {
      let nextIndex = rollTriggers.indexOf(trigger);
      if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (nextIndex + 1) % rollTriggers.length;
      else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (nextIndex - 1 + rollTriggers.length) % rollTriggers.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = rollTriggers.length - 1;
      else return;
      event.preventDefault();
      rollTriggers[nextIndex].focus({ preventScroll: true });
    });
  });

  gallery.querySelectorAll("[data-film-reroll]").forEach((canister) => {
    canister.addEventListener("click", () => {
      toggleRoll(Number(canister.getAttribute("data-film-reroll")), true);
    });
  });

  gallery.querySelectorAll("[data-film-frame]").forEach((button) => {
    setFrameImageState(button);
    button.addEventListener("click", () => openViewer(button));
  });

  // Drag to wind the film. Mouse/pen only: touch uses native scrolling.
  // Pointer capture starts only after real movement, so a plain click on a
  // frame still opens the viewer.
  filmViewports.forEach((viewport) => {
    let startX = 0;
    let scrollStart = 0;
    let pressed = false;
    let dragging = false;
    let suppressClick = false;

    viewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch") return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      startX = event.clientX;
      scrollStart = viewport.scrollLeft;
      pressed = true;
      dragging = false;
      suppressClick = false;
    });
    viewport.addEventListener("pointermove", (event) => {
      if (!pressed) return;
      const delta = event.clientX - startX;
      if (!dragging && Math.abs(delta) > 6) {
        dragging = true;
        suppressClick = true;
        viewport.classList.add("is-dragging");
        viewport.setPointerCapture?.(event.pointerId);
      }
      if (!dragging) return;
      event.preventDefault();
      viewport.scrollLeft = scrollStart - delta;
    });
    const endDrag = (event) => {
      if (!pressed) return;
      pressed = false;
      if (dragging) viewport.releasePointerCapture?.(event.pointerId);
      dragging = false;
      viewport.classList.remove("is-dragging");
      if (suppressClick) window.setTimeout(() => { suppressClick = false; }, 0);
    };
    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);
    viewport.addEventListener("dragstart", (event) => event.preventDefault());
    viewport.addEventListener("click", (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }, true);
  });

  // Counter, progress, arrows, and the coil that turns as the film moves.
  rollPanels.forEach((panel) => {
    const viewport = panel.querySelector("[data-film-viewport]");
    if (!viewport) return;
    const frames = Array.from(panel.querySelectorAll(".film-strip-horizontal li"));
    const counter = panel.querySelector("[data-film-counter]");
    const progress = panel.querySelector("[data-film-progress]");
    const previous = panel.querySelector('[data-film-step="-1"]');
    const next = panel.querySelector('[data-film-step="1"]');
    const stepSize = () => (frames.length > 1 ? frames[1].offsetLeft - frames[0].offsetLeft : viewport.clientWidth * 0.8);
    let queued = false;

    const update = () => {
      queued = false;
      const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      const x = viewport.scrollLeft;
      const ratio = max > 0 ? Math.min(1, x / max) : 0;
      const index = Math.round(ratio * (frames.length - 1));
      if (counter) counter.textContent = pad2(index + 1);
      progress?.style.setProperty("--film-progress", String(max > 0 ? ratio : 1));
      if (previous) previous.disabled = x <= 2;
      if (next) next.disabled = x >= max - 2;
      viewport.dataset.atEnd = String(x >= max - 2);
      panel.style.setProperty("--film-spin", `${(x * 0.6).toFixed(1)}deg`);
    };
    const queueUpdate = () => {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(update);
    };
    const step = (direction) => {
      viewport.scrollBy({ left: direction * stepSize(), behavior: reduceMotion ? "auto" : "smooth" });
    };

    viewport.addEventListener("scroll", queueUpdate, { passive: true });
    window.addEventListener("resize", queueUpdate);
    previous?.addEventListener("click", () => step(-1));
    next?.addEventListener("click", () => step(1));
    viewport.addEventListener("keydown", (event) => {
      if (event.target !== viewport) return;
      if (event.key === "ArrowRight") { event.preventDefault(); step(1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); step(-1); }
    });
    panel.querySelectorAll("img").forEach((image) => image.addEventListener("load", queueUpdate, { once: true }));
    stripUpdaters.set(panel, update);
  });

  if (viewer && viewerClose) {
    viewerClose.addEventListener("click", () => viewer.close());
    viewerPrevious?.addEventListener("click", () => stepViewer(-1));
    viewerNext?.addEventListener("click", () => stepViewer(1));
    viewer.addEventListener("click", (event) => { if (event.target === viewer) viewer.close(); });
    viewer.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") stepViewer(-1);
      if (event.key === "ArrowRight") stepViewer(1);
    });
    viewer.addEventListener("close", () => {
      if (returnFocus instanceof HTMLElement) returnFocus.focus({ preventScroll: true });
      returnFocus = null;
      viewerFrames = [];
      viewerFrameIndex = -1;
    });
    viewerImage?.addEventListener("pointerdown", (event) => { viewerPointerStart = { x: event.clientX, y: event.clientY }; });
    viewerImage?.addEventListener("pointerup", (event) => {
      if (!viewerPointerStart) return;
      const deltaX = event.clientX - viewerPointerStart.x;
      viewerPointerStart = null;
      if (Math.abs(deltaX) >= 48) stepViewer(deltaX < 0 ? 1 : -1);
    });
  }

  rollTriggers.forEach((_, index) => {
    setTriggerState(index, false);
    rollTriggers[index].tabIndex = 0;
  });
  rollPanels.forEach(hidePanel);
  updateStatus();
  // Open the first roll so the page shows photographs straight away.
  if (rollTriggers.length) toggleRoll(0, false, { scroll: false });
})();
