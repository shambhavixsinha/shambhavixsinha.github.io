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
