// Music page.
//   1. "play here" swaps in Spotify's player for the record in the "on repeat"
//      banner. The player only loads when asked, so the page stays light and
//      nothing from Spotify loads for visitors who don't press play.
//   2. Clicking a record or mix on the shelves moves it up into the banner; the
//      one that was there goes back to its place on the shelf.
//   3. While the pointer is over a record (shelf or banner), it leans toward the cursor.
(() => {
  const feature = document.querySelector("[data-mx-feature]");
  if (!feature) return;
  const art = feature.querySelector("[data-mx-feature-art]");
  const title = feature.querySelector("[data-mx-feature-title]");
  const meta = feature.querySelector("[data-mx-feature-meta]");
  const note = feature.querySelector("[data-mx-feature-note]");
  const button = feature.querySelector("[data-mx-play]");
  const player = feature.querySelector("[data-mx-player]");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---- 1. the player ----
  const closePlayer = () => {
    if (!player || player.hidden) return;
    player.replaceChildren();
    player.hidden = true;
    feature.classList.remove("is-playing");
    button.innerHTML = '<span aria-hidden="true">▶︎</span> play here';
    button.setAttribute("aria-expanded", "false");
  };
  button?.addEventListener("click", () => {
    if (!player.hidden) return closePlayer();
    const frame = document.createElement("iframe");
    frame.src = button.dataset.mxPlay;
    frame.title = `Spotify player: ${title?.textContent || "music"}`;
    frame.loading = "lazy";
    frame.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
    player.replaceChildren(frame);
    player.hidden = false;
    feature.classList.add("is-playing");
    button.innerHTML = '<span aria-hidden="true">■</span> close player';
    button.setAttribute("aria-expanded", "true");
  });

  // ---- 2. shelf → banner ----
  const cards = [...document.querySelectorAll("[data-mx-card]")];
  const wrapOf = (el) => el.querySelector(".music-card-art-wrap");
  let current = cards.find((card) => card.parentElement.hidden) || null;   // the card of the record in the banner

  const tally = () => {
    document.querySelectorAll("[data-mx-shelf]").forEach((shelf) => {
      const shown = [...shelf.querySelectorAll("[data-mx-card]")].filter((card) => !card.parentElement.hidden).length;
      const count = shelf.querySelector("[data-mx-count]");
      if (count) count.textContent = `${shown} ${shown === 1 ? count.dataset.one : count.dataset.many}`;
      shelf.hidden = shown === 0;
    });
  };

  // Put a card's record in the banner; its own card leaves the shelf and the
  // previous one comes back.
  const show = (card) => {
    closePlayer();
    const isMix = card.dataset.mxCard === "playlist";
    const disc = wrapOf(card).cloneNode(true);
    disc.removeAttribute("aria-hidden");
    disc.querySelectorAll("img").forEach((img) => img.removeAttribute("loading"));
    disc.querySelectorAll("[style]").forEach((el) => el.removeAttribute("style"));
    art.replaceChildren(disc);
    art.href = card.href;
    art.classList.toggle("music-card--playlist", isMix);
    art.style.setProperty("--album-label-image", `url('${card.dataset.mxImage}')`);
    art.setAttribute("aria-label", `Open ${card.dataset.mxTitle} on Spotify (opens in a new tab)`);
    feature.classList.toggle("mx-feature--cd", isMix);
    feature.classList.toggle("mx-feature--vinyl", !isMix);
    title.textContent = card.dataset.mxTitle;
    meta.textContent = card.dataset.mxMeta;
    note.textContent = card.dataset.mxNote;
    note.hidden = !card.dataset.mxNote;
    button.dataset.mxPlay = card.dataset.mxEmbed;
    button.hidden = !card.dataset.mxEmbed;

    if (current) current.parentElement.hidden = false;
    card.parentElement.hidden = true;
    current = card;
    tally();
  };

  const intoView = (smooth) => {
    const box = feature.getBoundingClientRect();
    if (box.top >= 0 && box.bottom <= window.innerHeight) return;
    window.scrollTo({ top: Math.max(0, window.scrollY + box.top - 24), behavior: smooth ? "smooth" : "instant" });
  };

  const promote = (card) => {
    const returning = current;
    const finish = () => title.focus({ preventScroll: true });
    // Where the browser can, the record flies up to the banner and the old one
    // flies back down; otherwise the banner just changes.
    if (still || !document.startViewTransition) {
      show(card);
      intoView(!still);
      return finish();
    }
    wrapOf(card).style.viewTransitionName = "mx-rising";
    wrapOf(art).style.viewTransitionName = "mx-returning";
    const transition = document.startViewTransition(() => {
      wrapOf(card).style.viewTransitionName = "";
      show(card);
      intoView(false);
      wrapOf(art).style.viewTransitionName = "mx-rising";
      if (returning) wrapOf(returning).style.viewTransitionName = "mx-returning";
    });
    transition.finished.finally(() => {
      wrapOf(art).style.viewTransitionName = "";
      if (returning) wrapOf(returning).style.viewTransitionName = "";
      finish();
    });
  };

  cards.forEach((card) => {
    const hint = card.querySelector("[data-mx-hint]");
    if (hint) hint.textContent = " (moves to on repeat)";
    card.addEventListener("click", (event) => {
      // ctrl / cmd / shift / middle click still open Spotify in a new tab
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      promote(card);
    });
  });

  // ---- 3. records lean toward the cursor ----
  // The same for a record on the shelf and the one in the banner. The banner's
  // record is replaced whenever another is moved up, so it's looked up each time.
  if (still) return;
  const lean = (zone) => {
    const record = () => zone.querySelector(".music-record");
    zone.addEventListener("pointermove", (event) => {
      const disc = record();
      if (!disc || event.pointerType !== "mouse") return;
      const box = zone.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;    // -0.5 … 0.5 across the zone
      const y = (event.clientY - box.top) / box.height - 0.5;
      disc.style.setProperty("--tilt-y", `${(x * 16).toFixed(1)}deg`);
      disc.style.setProperty("--tilt-x", `${(-y * 14).toFixed(1)}deg`);
    });
    zone.addEventListener("pointerleave", () => {
      record()?.style.removeProperty("--tilt-x");
      record()?.style.removeProperty("--tilt-y");
    });
  };
  document.querySelectorAll(".mx-shelf--albums .mx-card").forEach(lean);
  lean(art);

  // ---- 4. touch screens: records tip as the page scrolls ----
  // There's no cursor to lean toward, so a record that is out of its sleeve (the row in
  // the middle of the screen, see touch-focus.js) tips back and forth with its place on
  // the screen: forward as it comes up from the bottom, back as it leaves at the top.
  let tipping = false;
  const tip = () => {
    tipping = false;
    if (!document.documentElement.classList.contains("is-touch")) return;
    const mid = window.innerHeight / 2;
    document.querySelectorAll(".mx-shelf--albums .mx-card, [data-mx-feature-art]").forEach((zone) => {
      const disc = zone.querySelector(".music-record");
      if (!disc) return;
      const box = zone.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const y = Math.max(-1, Math.min(1, (box.top + box.height / 2 - mid) / mid));   // -1 top of screen … 1 bottom
      disc.style.setProperty("--tilt-x", `${(-y * 26).toFixed(1)}deg`);
      disc.style.setProperty("--tilt-y", `${(y * 14).toFixed(1)}deg`);
    });
  };
  document.addEventListener("scroll", () => {
    if (tipping) return;
    tipping = true;
    requestAnimationFrame(tip);
  }, { passive: true });
})();
