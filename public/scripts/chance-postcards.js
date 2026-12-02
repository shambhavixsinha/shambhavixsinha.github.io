const postcardStorageKey = "shambhavi-postcards";
const legacyPostcardStorageKey = "shambhavi-chance-postcards";

const seededPostcards = [
  {
    author: "Mia",
    country: "Berlin",
    websiteUrl: "",
    body: "I like that this page feels a little uncertain in the best way. Leaving a note here feels like pinning a thought to the wall before it disappears.",
    date: "2026-04-12",
    paperColor: "#f9f8f4",
    penColor: "#0a3161",
    stampPalette: ["#feacee", "#9467c6"]
  },
  {
    author: "Asha",
    country: "Delhi",
    websiteUrl: "https://example.com",
    body: "A postcard from the site: today's lucky object was a receipt tucked into a library book, and somehow it felt like a prompt.",
    date: "2026-04-22",
    paperColor: "#f8f6f2",
    penColor: "#3b2f2f",
    stampPalette: ["#fcbf49", "#f77f00"]
  },
  {
    author: "Noah",
    country: "World Wide Web",
    websiteUrl: "",
    body: "Stopped by, stayed for the collage, and wanted to leave proof that the internet can still feel handwritten.",
    date: "2026-05-01",
    paperColor: "#fcfaf7",
    penColor: "#1f3a3d",
    stampPalette: ["#48cae4", "#0077b6"]
  }
];

const paperColors = ["#faf8f2", "#f8f6f2", "#fdf7ef", "#f6f0e8", "#fcfaf7"];
const penColors = ["#1f3a3d", "#0a3161", "#3b2f2f", "#55286f", "#7a2e2e"];
const stampPalettes = [
  ["#feacee", "#9467c6"],
  ["#fcbf49", "#f77f00"],
  ["#48cae4", "#0077b6"],
  ["#ecf0f1", "#3498db"],
  ["#ffd6a5", "#e76f51"],
  ["#d8f3dc", "#40916c"]
];

const form = document.getElementById("postcard-form");
const board = document.getElementById("postcards-board");
const feedback = document.getElementById("postcard-feedback");
const shuffleButton = document.getElementById("shuffle-postcards");
const previousButton = document.getElementById("postcards-prev");
const nextButton = document.getElementById("postcards-next");

function readUserPostcards() {
  try {
    const raw = localStorage.getItem(postcardStorageKey) || localStorage.getItem(legacyPostcardStorageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUserPostcards(postcards) {
  localStorage.setItem(postcardStorageKey, JSON.stringify(postcards.slice(0, 12)));
}

function randomFrom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function buildGeneratedPostcard(values) {
  return {
    author: values.author.trim(),
    country: values.country.trim() || "World Wide Web",
    websiteUrl: values.websiteUrl.trim(),
    body: values.body.trim(),
    date: new Date().toISOString().slice(0, 10),
    paperColor: randomFrom(paperColors),
    penColor: randomFrom(penColors),
    stampPalette: randomFrom(stampPalettes)
  };
}

function sanitizeColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(value || "") ? value : fallback;
}

function sanitizePalette(value) {
  if (!Array.isArray(value) || value.length < 2) {
    return randomFrom(stampPalettes);
  }

  return [
    sanitizeColor(value[0], "#feacee"),
    sanitizeColor(value[1], "#9467c6")
  ];
}

function normalizePostcard(postcard) {
  return {
    author: String(postcard.author || "Anonymous").slice(0, 40),
    country: String(postcard.country || "World Wide Web").slice(0, 40),
    websiteUrl: String(postcard.websiteUrl || ""),
    body: String(postcard.body || "").slice(0, 280),
    date: String(postcard.date || new Date().toISOString().slice(0, 10)),
    paperColor: sanitizeColor(postcard.paperColor, "#fcfaf7"),
    penColor: sanitizeColor(postcard.penColor, "#1f3a3d"),
    stampPalette: sanitizePalette(postcard.stampPalette)
  };
}

function safeUrl(url) {
  if (!url) return "";
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

function formatStampDate(dateString) {
  const date = new Date(dateString);
  return {
    day: date.toLocaleDateString("en-GB", { day: "2-digit" }),
    month: date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
    year: date.toLocaleDateString("en-GB", { year: "numeric" })
  };
}

function buildStampSvg(colors) {
  const [a, b] = colors;
  return `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill="${a}"></rect>
      <circle cx="30" cy="30" r="24" fill="${b}" opacity="0.95"></circle>
      <path d="M100 50C80 52 63 63 50 100H100Z" fill="${b}"></path>
    </svg>
  `;
}

function buildPostmarkSvg(country, dateString, id) {
  const { day, month, year } = formatStampDate(dateString);
  const label = escapeHtml((country || "World Wide Web").toUpperCase());
  return `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <path id="${id}" d="M 12,58 A 38,38 0 1 1 88,58" fill="none"></path>
      </defs>
      <circle cx="50" cy="50" r="47" stroke="#4a4a4a" stroke-width="2.5" fill="none"></circle>
      <circle cx="50" cy="50" r="42" stroke="#6c6c6c" stroke-width="1.5" fill="none"></circle>
      <text font-family="Arial, sans-serif" font-size="10" letter-spacing="0.5" fill="#333" font-weight="600">
        <textPath href="#${id}" startOffset="50%" text-anchor="middle">${label}</textPath>
      </text>
      <text x="50" y="45" font-family="Courier New, monospace" font-weight="700" font-size="12" text-anchor="middle" fill="#333">${day}</text>
      <text x="50" y="58" font-family="Courier New, monospace" font-weight="700" font-size="12" text-anchor="middle" fill="#333">${month}</text>
      <text x="50" y="71" font-family="Courier New, monospace" font-weight="700" font-size="12" text-anchor="middle" fill="#333">${year}</text>
    </svg>
  `;
}

function buildWavySvg() {
  return `
    <svg viewBox="0 0 50 40" aria-hidden="true">
      <g stroke="#333" stroke-width="1.8" fill="none" stroke-linecap="round">
        <path d="M 2 6 Q 10 2, 18 6 T 34 6 T 50 6"></path>
        <path d="M 2 12 Q 10 8, 18 12 T 34 12 T 50 12"></path>
        <path d="M 2 18 Q 10 14, 18 18 T 34 18 T 50 18"></path>
        <path d="M 2 24 Q 10 20, 18 24 T 34 24 T 50 24"></path>
        <path d="M 2 30 Q 10 26, 18 30 T 34 30 T 50 30"></path>
      </g>
    </svg>
  `;
}

function getMessageSize(body) {
  const bodyLength = body.length;
  const lineBreaks = body.split("\n").length - 1;

  if (bodyLength > 240 || lineBreaks > 5) return "15px";
  if (bodyLength > 190 || lineBreaks > 4) return "16px";
  if (bodyLength > 140 || lineBreaks > 3) return "17px";
  if (bodyLength > 90 || lineBreaks > 2) return "18px";
  if (bodyLength > 45 || lineBreaks > 0) return "19px";
  return "20px";
}

function renderBoard() {
  const userPostcards = readUserPostcards();
  const postcards = [...userPostcards, ...seededPostcards].map(normalizePostcard);

  if (!postcards.length) {
    board.innerHTML = `<div class="postcard-empty">No postcards yet. Write the first one.</div>`;
    return;
  }

  board.innerHTML = "";

  postcards.forEach((postcard, index) => {
    const card = document.createElement("article");
    const rotation = Math.floor(Math.random() * 5) - 2;
    const hoverRotation = rotation > 0 ? rotation + 1 : rotation - 1;
    const messageSize = getMessageSize(postcard.body);
    const stampId = `postmark-${index}-${postcard.author.replace(/[^a-z0-9]/gi, "").toLowerCase()}`;
    const websiteUrl = safeUrl(postcard.websiteUrl);

    card.className = "postcard-card";
    card.style.backgroundColor = postcard.paperColor;
    card.style.transform = `rotate(${rotation}deg) translateY(${Math.floor(Math.random() * 5)}px)`;
    card.style.setProperty("--hover-rotate", `${hoverRotation}deg`);
    card.style.setProperty("--postcard-ink", postcard.penColor);
    card.style.setProperty("--message-size", messageSize);

    const authorMarkup = websiteUrl
      ? `<a href="${websiteUrl}" target="_blank" rel="noopener noreferrer">${escapeHtml(postcard.author)} ↗︎</a>`
      : `<span>${escapeHtml(postcard.author)}</span>`;

    card.innerHTML = `
      <div class="postcard-card-inner">
        <div class="postcard-message">
          <p>${escapeHtml(postcard.body)}</p>
        </div>
        <div class="postcard-divider"></div>
        <div class="postcard-address">
          <div class="postcard-stamp-wrap">
            <div class="postcard-stamp">
              <div class="postcard-stamp-art">${buildStampSvg(postcard.stampPalette)}</div>
            </div>
          </div>
          <div class="postmark" style="top:${-8 + Math.floor(Math.random() * 24)}px; right:${8 + Math.floor(Math.random() * 30)}px; transform:rotate(${Math.floor(Math.random() * 21) - 10}deg);">
            ${buildPostmarkSvg(postcard.country, postcard.date, stampId)}
          </div>
          <div class="wavy-mark" style="top:${16 + Math.floor(Math.random() * 44)}px; right:${58 + Math.floor(Math.random() * 30)}px; transform:rotate(${Math.floor(Math.random() * 21) - 10}deg);">
            ${buildWavySvg()}
          </div>
          <div class="postcard-meta">
            <div class="postcard-line">
              <small>From</small>
              <div class="postcard-rule" style="--rule-rotate:${Math.floor(Math.random() * 7) - 3}deg;">${authorMarkup}</div>
            </div>
            <div class="postcard-line">
              <small>Date</small>
              <div class="postcard-rule" style="--rule-rotate:${Math.floor(Math.random() * 7) - 3}deg;"><span>${escapeHtml(formatDate(postcard.date))}</span></div>
            </div>
          </div>
        </div>
      </div>
    `;

    board.appendChild(card);
  });

  board.scrollTo({ left: 0, behavior: "smooth" });
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const formData = new FormData(form);
  const author = String(formData.get("author") || "");
  const country = String(formData.get("country") || "");
  const websiteUrl = String(formData.get("websiteUrl") || "");
  const body = String(formData.get("body") || "");

  const postcard = buildGeneratedPostcard({ author, country, websiteUrl, body });
  const nextPostcards = [postcard, ...readUserPostcards()];
  writeUserPostcards(nextPostcards);
  renderBoard();
  form.reset();
  feedback.textContent = "Postcard added to this browser's stack.";
});

shuffleButton.addEventListener("click", () => {
  renderBoard();
  feedback.textContent = "Postcards reshuffled.";
});

function slideBoard(direction) {
  const card = board.querySelector(".postcard-card");
  const amount = card ? card.getBoundingClientRect().width + 26 : board.clientWidth * 0.85;
  board.scrollBy({ left: amount * direction, behavior: "smooth" });
}

if (previousButton) {
  previousButton.addEventListener("click", () => slideBoard(-1));
}

if (nextButton) {
  nextButton.addEventListener("click", () => slideBoard(1));
}

renderBoard();
