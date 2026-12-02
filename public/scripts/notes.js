// Guestbook on /pages/contact.
// New notes go to the Google Apps Script in notes-backend/ and wait for approval.
// Approved notes are read back from the same script and pinned to the wall.
(() => {
  const root = document.querySelector("[data-notes]");
  if (!root) return;

  const endpoint = (root.dataset.endpoint || "").trim();
  const isLocal = ["localhost", "127.0.0.1", ""].includes(location.hostname);
  const demo = !endpoint && isLocal; // preview the page before the sheet is connected

  const form = root.querySelector("[data-note-form]");
  const status = root.querySelector("[data-note-status]");
  const send = root.querySelector("[data-note-send]");
  const count = root.querySelector("[data-note-count]");
  const sent = root.querySelector("[data-note-sent]");
  const sentName = root.querySelector("[data-note-sent-name]");
  const again = root.querySelector("[data-note-again]");
  const grid = root.querySelector("[data-notes-grid]");
  const empty = root.querySelector("[data-notes-empty]");
  const more = root.querySelector("[data-notes-more]");
  const total = root.querySelector("[data-notes-total]");

  const PAGE = 9;
  const CACHE_KEY = "guestbook-approved";
  const PENDING_KEY = "guestbook-pending";
  const defaultStatus = status.textContent;
  let approved = [];
  let shown = PAGE;

  const sample = [
    { name: "Mia", from: "Berlin", message: "I like that this page feels a little uncertain in the best way. Leaving a note here feels like pinning a thought to the wall before it disappears.", date: "2026-04-12", reply: "" },
    { name: "Asha", from: "Delhi", website: "https://example.com", message: "Today's lucky object was a receipt tucked into a library book, and somehow it felt like a prompt.", date: "2026-04-22", reply: "" },
    { name: "Noah", from: "the internet", message: "Stopped by, stayed for the collage, and wanted to leave proof that the internet can still feel handwritten.", date: "2026-05-01", reply: "" },
  ];

  const store = {
    get(key) { try { return JSON.parse(localStorage.getItem(key) || "null"); } catch { return null; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} },
  };

  const key = (note) => `${(note.name || "").trim().toLowerCase()}|${(note.message || "").trim()}`;

  const formatDate = (value) => {
    const date = value ? new Date(value) : null;
    if (!date || Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toLowerCase();
  };

  const safeUrl = (value) => {
    if (!value) return "";
    try {
      const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
      return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
    } catch { return ""; }
  };

  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  // Each note is a postcard: message on the left, stamp, postmark and
  // "to / from" lines on the right, like the back of a real one.
  const stamps = ["dove", "cherry", "star", "miffy", "cat", "headphones", "camera", "8ball"];

  const card = (note, index, pending = false) => {
    const item = make("li", `note-card${pending ? " is-pending" : ""}`);
    item.style.setProperty("--tilt", `${[-0.8, 0.6, -0.3, 0.9, -0.6, 0.4][index % 6]}deg`);

    const date = formatDate(note.date);
    const left = make("div", "note-card-left");
    if (pending) left.append(make("p", "note-card-pending", "only you can see this until i've read it"));
    left.append(make("p", "note-card-message", note.message));
    if (note.reply) {
      const reply = make("div", "note-card-reply");
      reply.append(make("span", "note-card-reply-label", "reply"), make("p", "", note.reply));
      left.append(reply);
    }

    const right = make("div", "note-card-right");

    // a stamp picked from the homepage objects, the same one for the same note
    let hash = 2166136261;
    for (const char of `${note.name}|${note.message}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
    hash = (hash ^ (hash >>> 15)) >>> 0;
    const stamp = make("span", "note-card-stamp");
    stamp.setAttribute("aria-hidden", "true");
    const stampImg = document.createElement("img");
    stampImg.src = `/layers/${stamps[hash % stamps.length]}.png`;
    stampImg.alt = "";
    stampImg.loading = "lazy";
    stamp.append(stampImg);
    right.append(stamp);

    if (date) {
      const mark = make("span", "note-card-mark");
      mark.setAttribute("aria-hidden", "true");
      mark.append(make("span", "", date.replace(/,? \d{4}$/, "")), make("span", "", date.slice(-4)));
      right.append(mark);
    }

    const lines = make("div", "note-card-lines");
    const to = make("p", "note-card-line");
    to.append(make("span", "note-card-line-label", "to"), make("span", "note-card-hand", "shambhavi"));
    const from = make("p", "note-card-line");
    from.append(make("span", "note-card-line-label", "from"));
    const href = safeUrl(note.website);
    if (href) {
      const link = make("a", "note-card-name note-card-hand", note.name);
      link.href = href;
      link.target = "_blank";
      link.rel = "nofollow ugc noopener noreferrer";
      from.append(link);
    } else {
      from.append(make("span", "note-card-name note-card-hand", note.name));
    }
    lines.append(to, from);
    if (note.from) {
      const where = make("p", "note-card-line");
      where.append(make("span", "note-card-line-label", "in"), make("span", "note-card-hand", note.from));
      lines.append(where);
    }
    right.append(lines);

    item.append(left, right);
    return item;
  };


  const pendingNotes = () => {
    const list = store.get(PENDING_KEY) || [];
    const live = new Set(approved.map(key));
    const stillWaiting = list.filter((note) => !live.has(key(note)));
    if (stillWaiting.length !== list.length) store.set(PENDING_KEY, stillWaiting);
    return stillWaiting;
  };

  const render = () => {
    grid.removeAttribute("aria-busy");
    const pending = pendingNotes();
    const visible = approved.slice(0, shown);
    grid.replaceChildren(
      ...pending.map((note, i) => card(note, i, true)),
      ...visible.map((note, i) => card(note, i + pending.length)),
    );
    empty.hidden = approved.length + pending.length > 0;
    more.hidden = approved.length <= shown;
    total.textContent = approved.length ? `${approved.length} ${approved.length === 1 ? "note" : "notes"}` : "";
  };

  const skeleton = () => {
    grid.setAttribute("aria-busy", "true");
    grid.replaceChildren(...[0, 1, 2].map(() => {
      const li = make("li", "note-card is-skeleton");
      li.setAttribute("aria-hidden", "true");
      li.append(make("span"), make("span"), make("span"));
      return li;
    }));
  };

  const load = async () => {
    if (demo) { approved = sample; render(); return; }
    if (!endpoint) { approved = []; render(); return; }

    const cached = store.get(CACHE_KEY);
    if (Array.isArray(cached) && cached.length) { approved = cached; render(); } else skeleton();

    try {
      const response = await fetch(endpoint, { cache: "no-store" });
      const data = await response.json();
      if (!data.ok || !Array.isArray(data.notes)) throw new Error("bad response");
      approved = data.notes.filter((note) => note && note.name && note.message);
      store.set(CACHE_KEY, approved);
      render();
    } catch {
      if (!approved.length) {
        grid.replaceChildren();
        grid.removeAttribute("aria-busy");
        empty.hidden = false;
        empty.textContent = "The notes couldn't load just now. Try again in a little while.";
      }
    }
  };

  // ---------- writing a note ----------

  const message = form.elements.message;
  const updateCount = () => {
    count.textContent = String(message.value.length);
    count.parentElement.classList.toggle("is-near", message.value.length > 250);
  };
  message.addEventListener("input", updateCount);

  const setStatus = (text, tone = "") => {
    status.textContent = text;
    status.dataset.tone = tone;
  };

  form.addEventListener("input", (event) => {
    event.target.removeAttribute("aria-invalid");
    if (status.dataset.tone === "error") setStatus(defaultStatus);
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const note = {
      name: form.elements.name.value.trim(),
      from: form.elements.from.value.trim(),
      website: form.elements.website.value.trim(),
      message: message.value.trim(),
      company: form.elements.company.value,
    };

    const missing = [!note.message && message, !note.name && form.elements.name].filter(Boolean);
    if (missing.length) {
      missing.forEach((field) => field.setAttribute("aria-invalid", "true"));
      setStatus(!note.message && !note.name ? "add a message and your name." : !note.message ? "add a message first." : "add your name so i know who it's from.", "error");
      missing[0].focus();
      return;
    }
    if (note.website && !safeUrl(note.website)) {
      form.elements.website.setAttribute("aria-invalid", "true");
      setStatus("that website doesn't look quite right.", "error");
      form.elements.website.focus();
      return;
    }
    if (!endpoint && !demo) {
      setStatus("the guestbook isn't open yet. try email for now.", "error");
      return;
    }

    send.disabled = true;
    form.setAttribute("aria-busy", "true");
    setStatus("sending…");

    try {
      if (demo) {
        await new Promise((resolve) => setTimeout(resolve, 700));
      } else {
        // Plain-text body keeps this a "simple" request, so the browser skips the CORS preflight.
        const response = await fetch(endpoint, { method: "POST", body: JSON.stringify(note) });
        const data = await response.json();
        if (!data.ok) throw new Error(data.error || "failed");
      }

      if (!note.company) {
        const pending = store.get(PENDING_KEY) || [];
        pending.unshift({ name: note.name, from: note.from, website: note.website, message: note.message, date: new Date().toISOString() });
        store.set(PENDING_KEY, pending.slice(0, 5));
      }

      form.classList.add("is-sending");
      const finish = () => {
        form.hidden = true;
        form.classList.remove("is-sending");
        sentName.textContent = note.name ? `, ${note.name}` : "";
        sent.hidden = false;
        sent.focus({ preventScroll: true });
        render();
      };
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
      else setTimeout(finish, 650);
    } catch (error) {
      setStatus(error.message === "busy" ? "lots of notes at once. try again in a few minutes." : "that didn't send. check your connection and try again.", "error");
    } finally {
      send.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });

  again.addEventListener("click", () => {
    form.reset();
    updateCount();
    setStatus(defaultStatus);
    sent.hidden = true;
    form.hidden = false;
    message.focus();
  });

  more.addEventListener("click", () => {
    const first = shown;
    shown += PAGE;
    render();
    grid.children[first + pendingNotes().length]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  updateCount();
  load();
})();
