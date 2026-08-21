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
    if (action) action.textContent = selected ? "Unrolled" : "Unroll";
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
    const strip = panel.querySelector(".film-strip-horizontal");
    strip?.scrollTo({ left: 0, behavior: "auto" });
    window.requestAnimationFrame(() => panel.classList.add("is-unrolling"));
  };

  const toggleRoll = (index, moveFocus = false) => {
    const trigger = rollTriggers[index];
    const panel = rollPanels[index];
    if (!trigger || !panel) return;

    if (activeRolls.has(index)) {
      activeRolls.delete(index);
      setTriggerState(index, false);
      retractPanel(panel);
    } else {
      activeRolls.add(index);
      setTriggerState(index, true);
      revealPanel(panel);
    }

    rollTriggers.forEach((item) => {
      item.tabIndex = 0;
    });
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
    viewerImage.alt = button.getAttribute("data-image-alt") || "Selected photograph";
    viewerTitle.textContent = `${button.getAttribute("data-album-title") || "Photograph"} · ${button.getAttribute("data-frame-label") || "Frame"}`;
    viewerCaption.textContent = button.getAttribute("data-album-note") || "";
    updateViewerNavigation();
  };

  const openViewer = (button) => {
    if (!viewer || !viewerImage || !viewerTitle || !viewerCaption || button.dataset.state === "error") return;
    viewerFrames = getPanelFrames(Number(button.dataset.filmRollIndex));
    viewerFrameIndex = viewerFrames.indexOf(button);
    if (viewerFrameIndex < 0) return;
    returnFocus = button;
    showViewerFrame(button, viewerFrameIndex);
    if (!viewer.open) viewer.showModal();
    window.requestAnimationFrame(() => viewerClose?.focus({ preventScroll: true }));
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

  filmViewports.forEach((viewport) => {
    let dragStartX = 0;
    let scrollStart = 0;
    let dragging = false;
    let suppressClick = false;

    viewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      // A photo is an explicit viewer control. Reserve its press for the button
      // so a pointer capture on the draggable film never prevents that click.
      if (event.target.closest("[data-film-frame]")) return;
      dragStartX = event.clientX;
      scrollStart = viewport.scrollLeft;
      dragging = true;
      suppressClick = false;
      viewport.classList.add("is-dragging");
      viewport.setPointerCapture?.(event.pointerId);
    });
    viewport.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const delta = event.clientX - dragStartX;
      if (Math.abs(delta) > 5) suppressClick = true;
      viewport.scrollLeft = scrollStart - delta;
      if (suppressClick) event.preventDefault();
    });
    viewport.addEventListener("pointerup", (event) => {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove("is-dragging");
      viewport.releasePointerCapture?.(event.pointerId);
      if (suppressClick) window.setTimeout(() => { suppressClick = false; }, 0);
    });
    viewport.addEventListener("pointercancel", (event) => {
      dragging = false;
      viewport.classList.remove("is-dragging");
      viewport.releasePointerCapture?.(event.pointerId);
    });
    viewport.addEventListener("click", (event) => {
      if (!suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    }, true);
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
})();
