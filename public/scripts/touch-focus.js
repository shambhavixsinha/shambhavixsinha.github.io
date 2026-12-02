// Touch screens have no hover. On them, whatever is in the middle of the screen
// gets the hover treatment instead: scroll, and things come alive as they pass.
//
// The rules:
// - Only on touch screens: devices that say they can't hover or are finger-operated, or,
//   since some phones answer that wrongly, from the moment a finger first touches the screen.
//   From then on <html> carries the class .is-touch, and the stylesheets stop answering to
//   :hover for these things (a tap leaves :hover stuck on whatever was tapped).
// - "Rows" are things you scroll past down the page. The row nearest the middle of the
//   screen is lit (everything in that row): the one covering the middle, or else the
//   nearest one whose edge is within the middle 60%.
// - "Runs" are things in a sideways scroller. While the scroller is on screen, the one
//   nearest the middle of the screen, left to right, is lit.
// - Tapping one of these things lights that one instead, and it stays lit until the
//   page (or its scroller) has been scrolled a little further.
// - Only one row, and one thing in a run, is ever lit at a time.
// - Lit things carry the class .is-lit, which the stylesheets treat exactly like :hover.
(function () {
  const ROWS = '.words-log-link, .typed-sheet, .mx-card, .mx-feature, .rc-item, .pp-mount, .salon-item, .salon-frame, .note-card, .note-postcard';
  const RUNS = '.reading-spine';
  const SLACK = 28;                      // px of scrolling before a tapped thing gives way

  let on = false;
  const start = () => {
    if (on) return;
    on = true;
    document.documentElement.classList.add('is-touch');

    let lit = [];
    let pinned = null;                   // { el, y, scroller, x }: the thing last tapped

    const show = next => {
      lit.forEach(el => { if (!next.includes(el)) el.classList.remove('is-lit'); });
      next.forEach(el => {
        if (el.classList.contains('is-lit')) return;
        el.classList.add('is-lit');
        el.dispatchEvent(new Event('pointerenter'));   // lets a page place a label, as it does for a mouse
      });
      lit = next;
    };

    const boxes = selector => Array.from(document.querySelectorAll(selector))
      .map(el => ({ el, box: el.getBoundingClientRect() }))
      .filter(({ box }) => box.width > 0 && box.height > 0);

    const scrollerOf = el => {
      for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
        if (node.scrollWidth > node.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(node).overflowX)) return node;
      }
      return null;
    };

    const pick = () => {
      const midX = window.innerWidth / 2;
      const midY = window.innerHeight / 2;
      const next = [];

      if (pinned) {
        const moved = Math.abs(window.scrollY - pinned.y) + (pinned.scroller ? Math.abs(pinned.scroller.scrollLeft - pinned.x) : 0);
        if (moved > SLACK || !pinned.el.isConnected) pinned = null;
      }
      const pinnedRow = pinned && pinned.el.matches(ROWS);
      const pinnedRun = pinned && pinned.el.matches(RUNS);

      if (pinnedRow) {
        next.push(pinned.el);
      } else {
        // how far a thing is from the middle of the screen: nothing if it covers the middle
        const away = box => (box.top <= midY && box.bottom >= midY ? 0 : Math.min(Math.abs(box.top - midY), Math.abs(box.bottom - midY)));
        const rows = boxes(ROWS).map(item => ({ ...item, d: away(item.box) }));
        if (rows.length) {
          const nearest = rows.reduce((a, b) => (b.d < a.d ? b : a));
          if (nearest.d < window.innerHeight * 0.3) {
            rows.filter(item => Math.abs(item.box.top - nearest.box.top) < 4).forEach(item => next.push(item.el));
          }
        }
      }

      if (pinnedRun) {
        next.push(pinned.el);
      } else {
        const runs = boxes(RUNS).filter(({ box }) => box.top < midY + window.innerHeight * 0.3 && box.bottom > midY - window.innerHeight * 0.3 && box.right > 0 && box.left < window.innerWidth);
        if (runs.length) {
          const x = item => item.box.left + item.box.width / 2;
          next.push(runs.reduce((a, b) => (Math.abs(x(b) - midX) < Math.abs(x(a) - midX) ? b : a)).el);
        }
      }

      show(next);
    };

    let waiting = false;
    const later = () => {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => { waiting = false; pick(); });
    };

    // capture: sideways scrollers don't pass their scroll events up the page
    document.addEventListener('scroll', later, { passive: true, capture: true });
    window.addEventListener('resize', later);
    window.addEventListener('load', later);
    document.addEventListener('click', event => {
      const el = event.target.closest ? event.target.closest(`${ROWS}, ${RUNS}`) : null;
      if (el) {
        const scroller = scrollerOf(el);
        pinned = { el, y: window.scrollY, scroller, x: scroller ? scroller.scrollLeft : 0 };
        pick();
      }
      // the page may also change what it shows (filters, shelf/rolodex switch, a record moving to the banner)
      setTimeout(pick, 400);
    });
    pick();
  };

  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) start();
  else document.addEventListener('touchstart', start, { passive: true, once: true });
})();
