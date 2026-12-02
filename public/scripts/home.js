function scaleScene() {
  const scene = document.getElementById('scene');
  const scale = Math.min(window.innerWidth / 1400, window.innerHeight / 875, 1.2);
  scene.style.transform = `scale(${scale})`;
}

scaleScene();
window.addEventListener('resize', scaleScene);

const tip = document.getElementById('tip');
const objects = document.querySelectorAll('.obj');

objects.forEach(el => {
  el.addEventListener('mouseenter', event => {
    tip.textContent = el.dataset.label;
    tip.classList.add('on');
    moveTip(event);
  });

  el.addEventListener('mousemove', moveTip);
  el.addEventListener('mouseleave', () => tip.classList.remove('on'));
  el.addEventListener('focus', () => {
    tip.textContent = el.dataset.label;
    tip.classList.add('on');
  });
  el.addEventListener('blur', () => tip.classList.remove('on'));

  el.addEventListener('click', () => {
    el.classList.remove('popping');
    void el.offsetWidth;
    el.classList.add('popping');
    el.addEventListener('animationend', () => el.classList.remove('popping'), { once: true });
  });
});

function moveTip(event) {
  tip.style.left = `${event.clientX + 14}px`;
  tip.style.top = `${event.clientY - 32}px`;
}

let ticking = false;
document.addEventListener('mousemove', event => {
  if (ticking) return;
  ticking = true;

  requestAnimationFrame(() => {
    const dx = (event.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
    const dy = (event.clientY - window.innerHeight / 2) / (window.innerHeight / 2);

    objects.forEach((el, index) => {
      const depth = 0.4 + (index % 5) * 0.3;
      el.style.translate = `${dx * depth * 6}px ${dy * depth * 4}px`;
    });

    ticking = false;
  });
});

// Touch screens have no hover, so two things stand in for it:
// - slide a finger across the objects and the one under it lights up, in colour, with its name;
// - while nobody is touching, the objects take turns lighting up.
// A plain tap still opens the page.
// This turns on when the device says it can't hover or is finger-operated, or, since some
// phones answer that wrongly, the moment a finger first touches the screen.
let touchMode = false;

function startTouchMode(firstTouch) {
  if (touchMode) return;
  touchMode = true;

  const list = Array.from(objects);
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lit = null;
  let turn = -1;
  let tour = 0;
  let resume = 0;

  const light = el => {
    if (el === lit) return;
    if (lit) lit.classList.remove('is-lit');
    lit = el;
    if (!el) {
      tip.classList.remove('on');
      return;
    }
    el.classList.add('is-lit');
    tip.textContent = el.dataset.label;
    const box = el.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    const x = Math.min(Math.max(box.left + box.width / 2, half + 6), window.innerWidth - half - 6);
    tip.style.left = `${x - half}px`;
    tip.style.top = `${Math.max(box.top - 22, 4)}px`;
    tip.classList.add('on');
  };

  const startTour = () => {
    clearInterval(tour);
    if (still) return;
    tour = setInterval(() => {
      if (lit) {
        light(null);
      } else {
        turn = (turn + 1) % list.length;
        light(list[turn]);
      }
    }, 1300);
  };

  const under = event => {
    const touch = event.touches && event.touches[0];
    const hit = touch && document.elementFromPoint(touch.clientX, touch.clientY);
    return hit && hit.closest ? hit.closest('.obj') : null;
  };

  const onTouch = event => {
    clearInterval(tour);
    clearTimeout(resume);
    light(under(event));
  };
  const onLift = () => {
    clearTimeout(resume);
    resume = setTimeout(() => {
      light(null);
      startTour();
    }, 500);
  };

  document.addEventListener('touchstart', onTouch, { passive: true });
  document.addEventListener('touchmove', onTouch, { passive: true });
  document.addEventListener('touchend', onLift, { passive: true });
  document.addEventListener('touchcancel', onLift, { passive: true });
  document.addEventListener('scroll', () => { if (lit) light(null); }, { passive: true });
  // coming back to the page with the back button
  window.addEventListener('pageshow', () => {
    light(null);
    startTour();
  });

  if (firstTouch) onTouch(firstTouch);
  else startTour();
}

if (window.matchMedia('(hover: none), (pointer: coarse)').matches) startTouchMode();
else document.addEventListener('touchstart', startTouchMode, { passive: true, once: true });
