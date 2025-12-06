// Utility helpers shared across Stellar Vibe.

// Return a random number within [min, max).
export function randomRange(min, max) {
  return Math.random() * (max - min) + min;
}

// Return a random percentage within [min, max).
export function randomPercent(min = 0, max = 100) {
  return randomRange(min, max);
}

// Clamp a value between min and max.
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// Linear interpolation between a and b by factor t.
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Create and append an SVG line to the given SVG element.
export function createSvgLine(svg) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  svg.appendChild(line);
  return line;
}

let particleStyleInjected = false;

// Injects particle animation CSS once per page (no separate stylesheet needed).
function ensureParticleStyle() {
  if (particleStyleInjected) return;
  const style = document.createElement('style');
  style.textContent = `
    @keyframes particle-float {
      0% { transform: translate(-50%, -50%) translateY(0); opacity: 0.9; }
      60% { opacity: 1; }
      100% { transform: translate(-50%, -50%) translateY(-20px); opacity: 0; }
    }
    .js-particle {
      position: fixed;
      pointer-events: none;
      border-radius: 50%;
      animation: particle-float 1s ease-out forwards;
    }
  `;
  document.head.appendChild(style);
  particleStyleInjected = true;
}

/**
 * Spawn small floating particles at a viewport position.
 * @param {number} x - viewport x coordinate in pixels
 * @param {number} y - viewport y coordinate in pixels
 * @param {string} color - particle color
 * @param {number} count - number of particles
 * @returns {HTMLElement[]} created particle elements
 */
export function createParticles(x, y, color = '#9d4edd', count = 5) {
  ensureParticleStyle();
  const created = [];
  for (let i = 0; i < count; i += 1) {
    const size = randomRange(2, 4);
    const dot = document.createElement('span');
    dot.className = 'js-particle';
    dot.style.left = `${x}px`;
    dot.style.top = `${y}px`;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.background = color;
    dot.style.opacity = '0.9';
    dot.style.filter = `drop-shadow(0 0 6px ${color})`;
    document.body.appendChild(dot);
    created.push(dot);
    setTimeout(() => dot.remove(), 1000);
  }
  return created;
}
