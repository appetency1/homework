import { randomRange } from './utils.js';

const overlay = document.getElementById('opening-overlay');
const symbolContainer = document.getElementById('symbol-container');
const title = document.getElementById('opening-title');
const enterButton = document.getElementById('enter-button');
const pulsarLock = document.getElementById('pulsar-lock');
const starfield = document.getElementById('starfield');
const symbols = Array.from(document.querySelectorAll('.zodiac-symbol'));
const musicAudio = document.getElementById('opening-music');
const HOLD_DURATION = 800;
let holdTimer = null;
let hasTriggered = false;

const buildStars = () => {
  if (!starfield) return;
  starfield.innerHTML = '';
  for (let i = 0; i < 100; i += 1) {
    const star = document.createElement('span');
    star.className = 'bg-star';
    const size = randomRange(1, 3);
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.animationDuration = `${randomRange(2, 5)}s, ${randomRange(10, 16)}s`;
    starfield.appendChild(star);
  }
};

const setTitleLetters = () => {
  if (!title) return;
  const letters = title.querySelectorAll('.letter');
  letters.forEach((letter, idx) => {
    gsap.set(letter, { opacity: 0, x: 0, y: 0 });
    gsap.to(letter, {
      duration: 0.8,
      opacity: 1,
      delay: 3 + idx * 0.1,
      ease: 'power3.out',
      force3D: true,
    });
  });
};

const orbitAnimation = () => {
  if (!symbolContainer) return;
  gsap.to(symbolContainer, {
    duration: 10,
    rotation: 360,
    transformOrigin: '50% 50%',
    repeat: -1,
    ease: 'linear',
    force3D: true,
  });
};

const prepareSymbols = () => {
  symbols.forEach((s, i) => {
    const startY = (i - (symbols.length - 1) / 2) * 40;
    gsap.set(s, {
      x: -window.innerWidth * 0.55,
      y: startY,
      scale: 0.9,
      opacity: 1,
      force3D: true,
      transformOrigin: '50% 50%',
    });
  });
};

const animatePhases = () => {
  if (!symbols.length) return;

  const orbitRadius = Math.min(window.innerWidth, window.innerHeight) * 0.35;
  const angleStep = (Math.PI * 2) / symbols.length;
  const tl = gsap.timeline({ defaults: { ease: 'power2.out', force3D: true } });

  tl.to(symbols, {
    duration: 2,
    x: 0,
    y: 0,
    scale: 1.6,
    stagger: 0.08,
  }).to(symbols, {
    duration: 2,
    x: (i) => orbitRadius * Math.cos(i * angleStep),
    y: (i) => orbitRadius * Math.sin(i * angleStep),
    scale: 1,
    stagger: 0.08,
  });

  setTitleLetters();
};

const triggerTransition = (sourceEl) => {
  if (hasTriggered) return;
  hasTriggered = true;
  const transition = document.getElementById('page-transition');
  const ring = transition?.querySelector('.transition-ring');
  if (!transition || !ring) {
    window.location.href = './home.html';
    return;
  }
  const rect = sourceEl?.getBoundingClientRect();
  const centerY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const centerX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  ring.style.top = `${centerY}px`;
  ring.style.left = `${centerX}px`;
  transition.classList.add('active');
  setTimeout(() => {
    window.location.href = './home.html';
  }, 900);
};

const stopHold = () => {
  if (holdTimer) {
    clearTimeout(holdTimer);
    holdTimer = null;
  }
  pulsarLock?.classList.remove('holding');
};

const startHold = (e) => {
  if (!pulsarLock || hasTriggered) return;
  e.preventDefault();
  stopHold();
  pulsarLock.classList.add('holding');
  holdTimer = setTimeout(() => {
    stopHold();
    triggerTransition(pulsarLock);
  }, HOLD_DURATION);
};

const bindPulsar = () => {
  if (!pulsarLock) return;
  ['pointerdown', 'touchstart'].forEach((evt) => {
    pulsarLock.addEventListener(evt, startHold, { passive: false });
  });
  ['pointerup', 'pointerleave', 'pointercancel', 'touchend', 'touchcancel'].forEach((evt) => {
    pulsarLock.addEventListener(evt, stopHold);
  });
};

const bindMusic = () => {
  if (!musicAudio) return;
  const tryPlay = async () => {
    try {
      await musicAudio.play();
    } catch (err) {
      /* ignore autoplay block */
    }
  };
  const toggleByKey = async (e) => {
    if (e.code !== 'Space' && e.key !== ' ') return;
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return;
    e.preventDefault();
    if (musicAudio.paused) {
      await tryPlay();
    } else {
      musicAudio.pause();
    }
  };

  // Attempt autoplay shortly after load
  setTimeout(() => { tryPlay(); }, 300);
  window.addEventListener('keydown', toggleByKey);
};

const setupCursorTrail = () => {
  const cursor = document.createElement('div');
  cursor.className = 'stellar-cursor';
  document.body.appendChild(cursor);

  const spawnTrail = (x, y) => {
    const dot = document.createElement('div');
    dot.className = 'stellar-trail';
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    document.body.appendChild(dot);
    setTimeout(() => dot.remove(), 500);
  };

  const move = (e) => {
    const { clientX: x, clientY: y } = e;
    cursor.style.left = `${x}px`;
    cursor.style.top = `${y}px`;
    spawnTrail(x, y);
  };

  window.addEventListener('mousemove', move);
};

const init = () => {
  if (!overlay) return;
  prepareSymbols();
  animatePhases();
  orbitAnimation();

  setTimeout(() => {
    document.querySelectorAll('.lazy-hide').forEach((el) => el.classList.remove('lazy-hide'));
    buildStars();
  }, 500);

  bindPulsar();
  bindMusic();
  setupCursorTrail();

  if (enterButton) {
    enterButton.addEventListener('click', (e) => {
      e.preventDefault();
      triggerTransition(enterButton);
    });
  }
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
