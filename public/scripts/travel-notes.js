const deck = document.getElementById("travel-note-deck");
const shuffleButton = document.getElementById("travel-shuffle-button");

if (deck) {
  const cards = Array.from(deck.querySelectorAll(".travel-note-card"));
  const notePalettes = [
    { paper: "#fffdf2", edge: "#eadbb1", ink: "#1f2d4a" },
    { paper: "#eef6ff", edge: "#bfd5ef", ink: "#173455" },
    { paper: "#fff1f4", edge: "#f0c3cf", ink: "#4b1f33" },
    { paper: "#f3efe5", edge: "#d7cab0", ink: "#3d3224" },
    { paper: "#eef8f0", edge: "#bfd8c4", ink: "#233d2b" },
    { paper: "#fff4e8", edge: "#efcfac", ink: "#4b321d" }
  ];
  let order = [...cards];
  let locked = false;

  cards.forEach((card) => {
    const palette = notePalettes[Math.floor(Math.random() * notePalettes.length)];
    card.style.setProperty("--travel-paper", palette.paper);
    card.style.setProperty("--travel-edge", palette.edge);
    card.style.setProperty("--travel-ink", palette.ink);
  });

  const renderDeck = () => {
    order.forEach((card, index) => {
      card.style.setProperty("--stack-offset", String(index));
      card.style.zIndex = String(order.length - index);
      card.classList.toggle("is-active", index === 0);
    });
  };

  const shuffleDeck = () => {
    if (locked || order.length < 2) return;
    locked = true;

    const [topCard, ...rest] = order;
    topCard.classList.add("is-shuffling");

    window.setTimeout(() => {
      topCard.classList.remove("is-shuffling");
      order = [...rest, topCard];
      renderDeck();
      locked = false;
    }, 320);
  };

  if (shuffleButton) {
    shuffleButton.addEventListener("click", shuffleDeck);
  }
  deck.addEventListener("click", shuffleDeck);
  renderDeck();
}
