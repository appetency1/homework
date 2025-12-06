import { clamp, createParticles, randomRange } from './utils.js';

const zodiacData = [
  { key: 'aries', name: '白羊座 Aries', symbol: '\u2648', dates: '3月21日 - 4月19日', element: 'fire', elementLabel: '火象 Fire', traits: '勇敢 · 直接 · 行动力', compat: '最佳：狮子、射手', keywords: ['brave', 'direct', 'action'], personality: '热情坦率，行动力强，喜欢挑战与冒险，偶尔会有点冲动。', extended: '幸运色：橙红色 | 幸运数字：7 | 守护星：火星', color: '#ff7a45' },
  { key: 'taurus', name: '金牛座 Taurus', symbol: '\u2649', dates: '4月20日 - 5月20日', element: 'earth', elementLabel: '土象 Earth', traits: '稳重 · 务实 · 耐力', compat: '最佳：处女、摩羯', keywords: ['steady', 'taste', 'patience'], personality: '沉稳踏实，追求安全感与稳定，热爱美好事物，偶尔有点固执。', extended: '幸运色：橄榄绿 | 幸运数字：6 | 守护星：金星', color: '#a8c376' },
  { key: 'gemini', name: '双子座 Gemini', symbol: '\u264a', dates: '5月21日 - 6月21日', element: 'air', elementLabel: '风象 Air', traits: '灵活 · 善辩 · 好奇', compat: '最佳：天秤、水瓶', keywords: ['curious', 'info', 'social'], personality: '思维敏捷，善于沟通表达，对新鲜事物充满好奇，偶尔显得不够专注。', extended: '幸运色：浅蓝色 | 幸运数字：5 | 守护星：水星', color: '#76b5c5' },
  { key: 'cancer', name: '巨蟹座 Cancer', symbol: '\u264b', dates: '6月22日 - 7月22日', element: 'water', elementLabel: '水象 Water', traits: '敏感 · 顾家 · 保护欲', compat: '最佳：双鱼、天蝎', keywords: ['gentle', 'home', 'empathy'], personality: '心思细腻敏感，重视家庭与亲情，富有同理心，但容易情绪化。', extended: '幸运色：浅紫色 | 幸运数字：2 | 守护星：月亮', color: '#9d4edd' },
  { key: 'leo', name: '狮子座 Leo', symbol: '\u264c', dates: '7月23日 - 8月22日', element: 'fire', elementLabel: '火象 Fire', traits: '自信 · 热情 · 领导力', compat: '最佳：白羊、射手', keywords: ['stage', 'glory', 'shine'], personality: '自信骄傲且热情大方，天生领导力，喜欢聚光灯，偶尔有点自负。', extended: '幸运色：金黄色 | 幸运数字：1 | 守护星：太阳', color: '#ffc107' },
  { key: 'virgo', name: '处女座 Virgo', symbol: '\u264d', dates: '8月23日 - 9月22日', element: 'earth', elementLabel: '土象 Earth', traits: '细致 · 完美 · 整洁', compat: '最佳：金牛、摩羯', keywords: ['order', 'analysis', 'efficiency'], personality: '追求极致完美，做事细心严谨，善于分析问题，偶尔会有些挑剔。', extended: '幸运色：嫩绿色 | 幸运数字：8 | 守护星：水星', color: '#4caf50' },
  { key: 'libra', name: '天秤座 Libra', symbol: '\u264e', dates: '9月23日 - 10月23日', element: 'air', elementLabel: '风象 Air', traits: '优雅 · 平衡 · 社交', compat: '最佳：双子、水瓶', keywords: ['harmony', 'fairness', 'grace'], personality: '性格优雅随和，追求公平与和谐，善于社交，偶尔有点犹豫。', extended: '幸运色：淡紫色 | 幸运数字：9 | 守护星：金星', color: '#9c27b0' },
  { key: 'scorpio', name: '天蝎座 Scorpio', symbol: '\u264f', dates: '10月24日 - 11月22日', element: 'water', elementLabel: '水象 Water', traits: '神秘 · 执着 · 洞察力', compat: '最佳：巨蟹、双鱼', keywords: ['rebirth', 'mystery', 'magnetism'], personality: '神秘内敛，洞察力敏锐，对感情执着，占有欲强且记仇。', extended: '幸运色：酒红色 | 幸运数字：0 | 守护星：冥王星', color: '#f44336' },
  { key: 'sagittarius', name: '射手座 Sagittarius', symbol: '\u2650', dates: '11月23日 - 12月21日', element: 'fire', elementLabel: '火象 Fire', traits: '自由 · 乐观 · 冒险', compat: '最佳：白羊、狮子', keywords: ['travel', 'philosophy', 'expansion'], personality: '热爱自由与旅行，性格乐观开朗，喜欢冒险探索，偶尔缺乏耐心。', extended: '幸运色：橙黄色 | 幸运数字：3 | 守护星：木星', color: '#ff9800' },
  { key: 'capricorn', name: '摩羯座 Capricorn', symbol: '\u2651', dates: '12月22日 - 1月19日', element: 'earth', elementLabel: '土象 Earth', traits: '沉稳 · 务实 · 野心', compat: '最佳：金牛、处女', keywords: ['resilient', 'responsible', 'structure'], personality: '成熟稳重且有野心，做事脚踏实地，忍耐力强，偶尔过于压抑自己。', extended: '幸运色：灰蓝色 | 幸运数字：4 | 守护星：土星', color: '#607d8b' },
  { key: 'aquarius', name: '水瓶座 Aquarius', symbol: '\u2652', dates: '1月20日 - 2月18日', element: 'air', elementLabel: '风象 Air', traits: '独特 · 创新 · 友情', compat: '最佳：双子、天秤', keywords: ['vision', 'ideas', 'humanity'], personality: '思维跳脱追求创新，特立独行，重视友情和人道主义，偶尔显得冷漠。', extended: '幸运色：天蓝色 | 幸运数字：11 | 守护星：天王星', color: '#03a9f4' },
  { key: 'pisces', name: '双鱼座 Pisces', symbol: '\u2653', dates: '2月19日 - 3月20日', element: 'water', elementLabel: '水象 Water', traits: '浪漫 · 感性 · 想象力', compat: '最佳：巨蟹、天蝎', keywords: ['dream', 'intuition', 'soft'], personality: '浪漫感性，富有想象力，心软善良且共情力强，偶尔会逃避现实。', extended: '幸运色：粉色 | 幸运数字：12 | 守护星：海王星', color: '#e91e63' },
];

const elementColors = {
  fire: 'linear-gradient(135deg, #ff7f50, #ffb347)',
  earth: 'linear-gradient(135deg, #6dd5ed, #2193b0)',
  air: 'linear-gradient(135deg, #a18cd1, #fbc2eb)',
  water: 'linear-gradient(135deg, #1e3c72, #2a5298)',
};

const elementLabels = { fire: 'FIRE', earth: 'EARTH', air: 'AIR', water: 'WATER' };

const baseScores = {
  aries: 4.2, taurus: 3.8, gemini: 4.0, cancer: 3.7, leo: 4.4, virgo: 3.9,
  libra: 4.0, scorpio: 4.1, sagittarius: 4.3, capricorn: 3.9, aquarius: 4.1, pisces: 3.8,
};

const accentColors = { fire: '#ff9364', earth: '#6dd5ed', air: '#a18cd1', water: '#7aa8ff' };
const accentSoft = {
  fire: 'rgba(255, 147, 100, 0.32)',
  earth: 'rgba(109, 213, 237, 0.26)',
  air: 'rgba(161, 140, 209, 0.28)',
  water: 'rgba(122, 168, 255, 0.28)',
};

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

const popupOverlay = document.getElementById('popup-overlay');
const popupCard = document.getElementById('popup-card');
const popupSymbol = document.getElementById('popup-symbol');
const popupTitle = document.getElementById('popup-title');
const popupDates = document.getElementById('popup-dates');
const popupElement = document.getElementById('popup-element');
const popupTraits = document.getElementById('popup-traits');
const popupCompat = document.getElementById('popup-compat');
const popupClose = document.getElementById('popup-close');
const fortuneRow = document.getElementById('fortune-row');
const fortuneCanvas = document.getElementById('fortune-canvas');
const fortuneDate = document.getElementById('fortune-date');
const fortunePrev = document.getElementById('fortune-prev');
const fortuneNext = document.getElementById('fortune-next');
let fortuneAutoTimer = null;
let fortuneResumeTimer = null;
let fortuneScrollFrame = null;
const compatForm = document.getElementById('compat-form');
const yourSelect = document.getElementById('your-sign');
const partnerSelect = document.getElementById('partner-sign');
const resultScore = document.getElementById('result-score');
const resultDetail = document.getElementById('result-detail');
const resultStars = document.getElementById('result-stars');
const resultTags = document.getElementById('result-tags');
const compatResult = document.getElementById('compat-result');
const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
const navToggle = document.getElementById('nav-toggle');
const navLinksContainer = document.getElementById('nav-links');
const navBar = document.getElementById('nav-bar');
const backTop = document.getElementById('back-top');
const homeMusic = document.getElementById('home-music');
const homeMusicToggle = document.getElementById('home-music-toggle');

const formatStars = (value) => {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  let stars = '';
  for (let i = 0; i < 5; i += 1) {
    if (i < full) stars += '\u2605'; // ★
    else if (i === full && half) stars += '\u2729'; // ?
    else stars += '\u2606'; // ☆
  }
  return stars;
};

const limitDateRange = () => {
  const today = new Date();
  const min = new Date();
  min.setDate(today.getDate() - 6);
  const pad = (n) => String(n).padStart(2, '0');
  const toValue = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  fortuneDate.max = toValue(today);
  fortuneDate.min = toValue(min);
  fortuneDate.value = toValue(today);
};

const computeFortune = (sign, dateValue) => {
  const signKey = sign.key;
  const base = baseScores[signKey] ?? 3.8;
  const date = new Date(dateValue);
  const dayOffset = Math.floor(date.getTime() / 86400000);
  const drift = ((dayOffset + signKey.length) % 5 - 2) * 0.15;
  const noise = (signKey.charCodeAt(0) * 0.01) % 0.25;

  const overall = clamp(base + drift + noise, 2.6, 4.9);
  const love = clamp(base - 0.2 + ((dayOffset % 3) * 0.14), 2.3, 4.8);
  const career = clamp(base + 0.1 + (((dayOffset + 2) % 4) * 0.12), 2.4, 5);
  const wealth = clamp(base - 0.1 + (((dayOffset + 1) % 5) * 0.1), 2.2, 4.8);

  const vibe = sign.element === 'fire' ? '炽热而有冲劲的节奏'
    : sign.element === 'earth' ? '沉稳扎实的节奏'
      : sign.element === 'air' ? '轻盈灵动的风感'
        : '柔和流动的水意';

  const detail = `今天的${sign.name}正处在${vibe}里，保持专注与真实表达，会收获与运势相配的回应。`;
  const tip = sign.element === 'fire'
    ? '用行动点燃好运，先做后想。'
    : sign.element === 'earth'
      ? '保持稳定步伐，慢就是快。'
      : sign.element === 'air'
        ? '多沟通分享，灵感来自交流。'
        : '顺势而为，柔软能破局。';

  return { ...sign, overall, love, career, wealth, detail, tip };
};

const renderFortuneCards = (dateValue) => {
  fortuneRow.innerHTML = '';
  zodiacData.forEach((sign) => {
    const fortune = computeFortune(sign, dateValue);
    const card = document.createElement('div');
    card.className = 'fortune-card';
    card.dataset.key = sign.key;
    card.dataset.element = sign.element;

    if (fortune.overall >= 4.4) card.classList.add('twinkle');

    const keywords = (fortune.keywords || []).slice(0, 3).join(' / ') || '保持节奏 · 保持真诚';
    const accent = accentColors[fortune.element] || '#9d4edd';
    const accentSoftValue = accentSoft[fortune.element] || 'rgba(157, 78, 221, 0.32)';
    card.style.setProperty('--accent', accent);
    card.style.setProperty('--accent-soft', accentSoftValue);

    card.innerHTML = `
      <div class="fortune-head">
        <div class="fortune-name">
          <span class="fortune-symbol">${fortune.symbol}</span>
          <div>
            <h4>${fortune.name}</h4>
            <p class="fortune-dates">${fortune.dates}</p>
          </div>
        </div>
        <div class="fortune-score">
          <span class="fortune-stars">${formatStars(fortune.overall)}</span>
          <span class="fortune-lucky">${fortune.overall >= 4.4 ? 'Lucky Day' : '今日提示'}</span>
        </div>
      </div>
      <div class="fortune-tags">
        <div class="fortune-tag"><span>Overall</span><span>${formatStars(fortune.overall)}</span></div>
        <div class="fortune-tag"><span>Love</span><span>${formatStars(fortune.love)}</span></div>
        <div class="fortune-tag"><span>Career</span><span>${formatStars(fortune.career)}</span></div>
        <div class="fortune-tag"><span>Wealth</span><span>${formatStars(fortune.wealth)}</span></div>
      </div>
      <div class="fortune-meta">
        <span class="pill-mini element">${elementLabels[fortune.element] || fortune.element.toUpperCase()}</span>
        <span class="pill-mini ghost keywords">${keywords}</span>
      </div>
      <p class="fortune-detail">${fortune.tip || fortune.detail}</p>
    `;
    card.addEventListener('click', () => card.classList.toggle('expanded'));
    fortuneRow.appendChild(card);
  });

  requestAnimationFrame(() => {
    markActiveFortune();
    startFortuneAuto();
  });
};

const markActiveFortune = () => {
  if (!fortuneCanvas) return;
  const cards = Array.from(fortuneRow.querySelectorAll('.fortune-card'));
  if (!cards.length) return;
  const canvasRect = fortuneCanvas.getBoundingClientRect();
  const center = canvasRect.left + canvasRect.width / 2;
  let closest = null;
  let minDist = Infinity;
  cards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    const c = rect.left + rect.width / 2;
    const dist = Math.abs(center - c);
    if (dist < minDist) {
      minDist = dist;
      closest = card;
    }
  });
  cards.forEach((card) => card.classList.toggle('active', card === closest));
};

const startFortuneAuto = () => {
  if (!fortuneCanvas || fortuneAutoTimer) return;
  fortuneAutoTimer = setInterval(() => {
    fortuneCanvas.scrollBy({ left: fortuneCanvas.clientWidth * 0.58, behavior: 'smooth' });
  }, 5200);
};

const stopFortuneAuto = () => {
  if (fortuneAutoTimer) {
    clearInterval(fortuneAutoTimer);
    fortuneAutoTimer = null;
  }
};

const setupZodiacRing = () => {
  const container = document.querySelector('.zodiac-quick-check');
  if (!container) return;
  const orbit = container.querySelector('.zodiac-ring-circle');
  const itemsWrap = container.querySelector('#zodiac-ring-items');
  const placeholder = container.querySelector('#zodiac-ring-placeholder');
  const detail = container.querySelector('#zodiac-ring-detail');
  const badgeEl = container.querySelector('#zodiac-ring-symbol-badge');
  const nameEl = container.querySelector('#zodiac-ring-name');
  const infoEl = container.querySelector('#zodiac-ring-info');
  const personalityEl = container.querySelector('#zodiac-ring-personality');
  const extendedEl = container.querySelector('#zodiac-ring-extended');
  const visualEl = container.querySelector('#zodiac-ring-visual');

  if (!orbit || !itemsWrap || !placeholder || !detail || !badgeEl || !nameEl || !infoEl || !personalityEl || !extendedEl || !visualEl) return;

  const ringColors = { fire: '#ff7a45', earth: '#a8c376', air: '#76b5c5', water: '#9d4edd' };
  const ringVisuals = {
    fire: 'radial-gradient(circle at 24% 32%, rgba(255,122,69,0.45), transparent 45%), radial-gradient(circle at 72% 68%, rgba(255,166,120,0.35), transparent 48%)',
    earth: 'radial-gradient(circle at 26% 30%, rgba(168,195,118,0.42), transparent 45%), radial-gradient(circle at 70% 70%, rgba(109,213,237,0.32), transparent 48%)',
    air: 'radial-gradient(circle at 28% 36%, rgba(118,181,197,0.42), transparent 46%), radial-gradient(circle at 68% 66%, rgba(198,225,240,0.32), transparent 50%)',
    water: 'radial-gradient(circle at 30% 30%, rgba(157,78,221,0.42), transparent 46%), radial-gradient(circle at 68% 70%, rgba(90,138,255,0.32), transparent 50%)',
  };

  const setDetail = (sign) => {
    placeholder.classList.add('hidden');
    detail.classList.add('show');
    badgeEl.textContent = sign.symbol;
    badgeEl.style.borderColor = sign.color;
    nameEl.textContent = sign.name;
    infoEl.textContent = `${sign.dates} · ${sign.elementLabel}`;
    personalityEl.textContent = sign.personality;
    extendedEl.textContent = sign.extended;
    visualEl.style.background = ringVisuals[sign.element] || ringVisuals.fire;
    visualEl.style.opacity = '0.9';
    visualEl.style.transform = 'scale(1.04)';
  };

  const positionItems = () => {
    const rect = orbit.getBoundingClientRect();
    const radius = Math.max(140, Math.min(rect.width, rect.height) * 0.46);
    const items = Array.from(itemsWrap.children);
    items.forEach((btn, idx) => {
      const angle = (idx / items.length) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      btn.style.setProperty('--pos-x', `${x}px`);
      btn.style.setProperty('--pos-y', `${y}px`);
    });
  };

  itemsWrap.innerHTML = '';
  zodiacData.forEach((sign) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'zodiac-ring-item';
    btn.dataset.key = sign.key;
    btn.dataset.element = sign.element;
    const dotColor = ringColors[sign.element] || '#9d4edd';
    btn.style.setProperty('--dot-color', dotColor);
    btn.innerHTML = `<span class="zodiac-ring-icon">${sign.symbol}</span><span class="zodiac-ring-dot"></span>`;
    btn.addEventListener('click', () => {
      itemsWrap.querySelectorAll('.zodiac-ring-item').forEach((item) => item.classList.remove('active'));
      btn.classList.add('active');
      setDetail(sign);
      if (window.gsap) {
        gsap.from(detail, { opacity: 0.15, y: 10, duration: 0.45, ease: 'power2.out' });
      }
    });
    itemsWrap.appendChild(btn);
  });

  positionItems();
  if (zodiacData[0]) {
    setDetail(zodiacData[0]);
  }

  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(() => positionItems());
    observer.observe(orbit);
  }
};

const populateSelect = (select) => {
  zodiacData.forEach((sign) => {
    const option = document.createElement('option');
    option.value = sign.key;
    option.textContent = `${sign.symbol} ${sign.name}`;
    select.appendChild(option);
  });
};

const elementAffinity = {
  fire: { fire: 86, earth: 72, air: 78, water: 64 },
  earth: { fire: 72, earth: 88, air: 70, water: 82 },
  air: { fire: 78, earth: 70, air: 86, water: 76 },
  water: { fire: 64, earth: 82, air: 76, water: 88 },
};

const computeMatch = (a, b) => {
  const base = elementAffinity[a.element]?.[b.element] ?? 75;
  const nuance = ((a.key.charCodeAt(0) + b.key.charCodeAt(0)) % 7) * 1.2;
  const swing = randomRange(-1.5, 1.5);
  return Math.round(clamp(base + nuance + swing, 55, 98));
};

const ranges = [
  { key: 'capricorn', start: [12, 22], end: [1, 19] },
  { key: 'aquarius', start: [1, 20], end: [2, 18] },
  { key: 'pisces', start: [2, 19], end: [3, 20] },
  { key: 'aries', start: [3, 21], end: [4, 19] },
  { key: 'taurus', start: [4, 20], end: [5, 20] },
  { key: 'gemini', start: [5, 21], end: [6, 21] },
  { key: 'cancer', start: [6, 22], end: [7, 22] },
  { key: 'leo', start: [7, 23], end: [8, 22] },
  { key: 'virgo', start: [8, 23], end: [9, 22] },
  { key: 'libra', start: [9, 23], end: [10, 23] },
  { key: 'scorpio', start: [10, 24], end: [11, 22] },
  { key: 'sagittarius', start: [11, 23], end: [12, 21] },
];

const findSignByDate = (month, day) => {
  if (!month || !day) return zodiacData[0];
  const m = Number(month);
  const d = Number(day);
  let signKey = 'capricorn';
  ranges.forEach((r) => {
    const [sm, sd] = r.start;
    const [em, ed] = r.end;
    const inRange = (m === sm && d >= sd) || (m === em && d <= ed)
      || (sm < em && m > sm && m < em)
      || (sm > em && (m > sm || m < em));
    if (inRange) signKey = r.key;
  });
  return zodiacData.find((z) => z.key === signKey) || zodiacData[0];
};

const setupMonthCheck = () => {
  const monthSelect = document.getElementById('mc-month');
  const dayInput = document.getElementById('mc-day');
  const symbolEl = document.getElementById('mc-symbol');
  const nameEl = document.getElementById('mc-name');
  const datesEl = document.getElementById('mc-dates');
  const traitsEl = document.getElementById('mc-traits');
  const tipEl = document.getElementById('mc-tip');
  const elementEl = document.getElementById('mc-element');
  const keywordsEl = document.getElementById('mc-keywords');
  const cuspEl = document.getElementById('mc-cusp');
  if (!monthSelect || !dayInput || !symbolEl || !nameEl || !datesEl || !traitsEl || !tipEl || !elementEl || !keywordsEl || !cuspEl) return;

  const update = () => {
    const sign = findSignByDate(monthSelect.value, dayInput.value);
    const idx = zodiacData.findIndex((z) => z.key === sign.key);
    const prev = zodiacData[(idx + zodiacData.length - 1) % zodiacData.length];
    const next = zodiacData[(idx + 1) % zodiacData.length];
    symbolEl.textContent = sign.symbol;
    nameEl.textContent = sign.name;
    datesEl.textContent = `${sign.dates} · ${sign.elementLabel}`;
    traitsEl.textContent = sign.traits;
    tipEl.textContent = `今日建议：${sign.personality}`;
    elementEl.textContent = (elementLabels[sign.element] || sign.element).toUpperCase();
    elementEl.style.background = elementColors[sign.element] || elementColors.fire;
    keywordsEl.textContent = sign.keywords.slice(0, 3).join(' / ');
    cuspEl.textContent = `前后星座：${prev.name} · ${next.name}`;
  };

  const now = new Date();
  monthSelect.value = now.getMonth() + 1;
  dayInput.value = now.getDate();
  monthSelect.addEventListener('change', update);
  dayInput.addEventListener('input', update);
  update();
};

const showCompatibility = (aKey, bKey) => {
  const a = zodiacData.find((z) => z.key === aKey);
  const b = zodiacData.find((z) => z.key === bKey);
  if (!a || !b) return;
  const score = computeMatch(a, b);
  resultScore.textContent = `${score}%`;
  const tips = score > 85
    ? '配合度高，容易共振，记得保持彼此的独立空间。'
    : score > 75
      ? '默契在提升，多倾听对方感受，找到共同节奏。'
      : '差异明显，多些包容与耐心，先建立信任再谈深入。';
  resultDetail.textContent = `${a.name} × ${b.name}：${tips}`;

  const starCount = Math.round(score / 20);
  resultStars.textContent = '★'.repeat(starCount) + '☆'.repeat(5 - starCount);

  resultTags.innerHTML = '';
  const tags = [
    `${a.element.toUpperCase()} & ${b.element.toUpperCase()}`,
    score > 80 ? '高频共振' : '互补协同',
    score > 70 ? '沟通加分' : '稳步磨合',
  ];
  tags.forEach((t) => {
    const tag = document.createElement('span');
    tag.textContent = t;
    resultTags.appendChild(tag);
  });

  compatResult.classList.remove('burst');
  void compatResult.offsetWidth;
  compatResult.classList.add('burst');
  if (score >= 85) {
    const rect = compatResult.getBoundingClientRect();
    createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, '#ff8fb1', 10);
  }
};

const showPopup = (signKey) => {
  const info = zodiacData.find((z) => z.key === signKey);
  if (!info || !popupOverlay || !popupCard) return;
  popupSymbol.textContent = info.symbol;
  popupTitle.textContent = info.name;
  popupDates.textContent = info.dates;
  popupElement.textContent = elementLabels[info.element] || info.element.toUpperCase();
  popupElement.style.background = elementColors[info.element] || elementColors.fire;
  popupTraits.textContent = info.traits;
  popupCompat.textContent = info.compat;
  const gradient = elementColors[info.element] || elementColors.fire;
  popupCard.style.borderImage = `${gradient} 1`;
  popupCard.classList.remove('closing');
  popupOverlay.classList.add('show');
  requestAnimationFrame(() => popupCard.classList.add('enter'));
};

const hidePopup = () => {
  if (!popupOverlay || !popupCard) return;
  popupCard.classList.remove('enter');
  popupCard.classList.add('closing');
  setTimeout(() => {
    popupOverlay.classList.remove('show');
    popupCard.classList.remove('closing');
  }, 300);
};

const smoothScrollTo = (id) => {
  const target = document.getElementById(id);
  if (!target) return;
  const start = window.scrollY;
  const end = target.getBoundingClientRect().top + window.scrollY - 70;
  const duration = 300;
  const startTime = performance.now();

  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t);

  const step = (now) => {
    const progress = clamp((now - startTime) / duration, 0, 1);
    const eased = easeInOut(progress);
    window.scrollTo(0, start + (end - start) * eased);
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};

const setupNav = () => {
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = link.dataset.target;
      if (!target) return;
      e.preventDefault();
      smoothScrollTo(target);
      navLinksContainer.classList.remove('open');
      navToggle.classList.remove('open');
    });
  });

  navToggle?.addEventListener('click', () => {
    navToggle.classList.toggle('open');
    navLinksContainer.classList.toggle('open');
  });

  const extraAnchors = Array.from(document.querySelectorAll('a[data-target]:not(.nav-links a)'));
  extraAnchors.forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      smoothScrollTo(anchor.dataset.target);
    });
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.dataset.target === entry.target.id);
        });
      }
    });
  }, { threshold: 0.35 });

  ['quick-check', 'fortune', 'compatibility'].forEach((id) => {
    const sec = document.getElementById(id);
    if (sec) observer.observe(sec);
  });

  window.addEventListener('scroll', () => {
    navBar.classList.toggle('scrolled', window.scrollY > 20);
  });
};

const setupFortune = () => {
  const scheduleAuto = () => {
    if (fortuneResumeTimer) clearTimeout(fortuneResumeTimer);
    fortuneResumeTimer = setTimeout(() => startFortuneAuto(), 1400);
  };

  limitDateRange();
  renderFortuneCards(fortuneDate.value);
  fortuneDate.addEventListener('change', (e) => {
    renderFortuneCards(e.target.value);
    stopFortuneAuto();
    scheduleAuto();
  });
  fortunePrev.addEventListener('click', () => {
    fortuneCanvas.scrollBy({ left: -fortuneCanvas.clientWidth * 0.6, behavior: 'smooth' });
    stopFortuneAuto();
    scheduleAuto();
  });
  fortuneNext.addEventListener('click', () => {
    fortuneCanvas.scrollBy({ left: fortuneCanvas.clientWidth * 0.6, behavior: 'smooth' });
    stopFortuneAuto();
    scheduleAuto();
  });
  fortuneCanvas.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      fortuneCanvas.scrollLeft += e.deltaY;
    }
    stopFortuneAuto();
    scheduleAuto();
  }, { passive: false });

  fortuneCanvas.addEventListener('scroll', () => {
    if (fortuneScrollFrame) cancelAnimationFrame(fortuneScrollFrame);
    fortuneScrollFrame = requestAnimationFrame(() => markActiveFortune());
  });

  fortuneCanvas.addEventListener('mouseenter', stopFortuneAuto);
  fortuneCanvas.addEventListener('mouseleave', scheduleAuto);
  fortuneCanvas.addEventListener('touchstart', stopFortuneAuto);
  fortuneCanvas.addEventListener('touchend', scheduleAuto);

  window.addEventListener('resize', () => markActiveFortune());
};

const setupCompat = () => {
  populateSelect(yourSelect);
  populateSelect(partnerSelect);
  yourSelect.value = 'aries';
  partnerSelect.value = 'libra';
  showCompatibility(yourSelect.value, partnerSelect.value);

  compatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    showCompatibility(yourSelect.value, partnerSelect.value);
  });
};

const setupPopup = () => {
  popupClose?.addEventListener('click', hidePopup);
  popupOverlay?.addEventListener('click', (e) => {
    if (e.target === popupOverlay) hidePopup();
  });
};

const setupBackTop = () => {
  backTop?.addEventListener('click', () => {
    const rect = backTop.getBoundingClientRect();
    createParticles(rect.left + rect.width / 2, rect.top, '#9d4edd', 8);
    smoothScrollTo('top');
  });
};

const setupParallax = () => {
  if (!window.gsap || !window.ScrollTrigger) return;
  const items = Array.from(document.querySelectorAll('[data-parallax]'));
  items.forEach((el) => {
    const speed = Number(el.dataset.parallax) || 0.1;
    gsap.to(el, {
      y: () => -ScrollTrigger.maxScroll(window) * speed,
      ease: 'none',
      scrollTrigger: {
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
      },
    });
  });
};

const setupScrollAnimations = () => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero-inner', { opacity: 0, y: 20, duration: 1, ease: 'power2.out' });
  gsap.from('.scroll-indicator', { opacity: 0, y: 10, delay: 0.2, duration: 0.8 });

  gsap.utils.toArray('.module').forEach((section) => {
    const targets = section.querySelectorAll('.module-title, .zodiac-quick-check, .fortune-track, .compat-grid');
    gsap.from(targets, {
      opacity: 0,
      y: 10,
      duration: 0.9,
      ease: 'power2.out',
      stagger: 0.06,
      scrollTrigger: {
        trigger: section,
        start: 'top 75%',
      },
    });
  });
};

const setupMusic = () => {
  if (!homeMusic || !homeMusicToggle) return;
  const tryPlay = async () => {
    try {
      await homeMusic.play();
    } catch (err) {
      /* autoplay may be blocked; user can click the button */
    }
  };

  const setState = (playing) => {
    homeMusicToggle.classList.toggle('playing', playing);
  };

  const togglePlay = async () => {
    if (homeMusic.paused) {
      await tryPlay();
      setState(!homeMusic.paused);
    } else {
      homeMusic.pause();
      setState(false);
    }
  };

  homeMusicToggle.addEventListener('click', togglePlay);

  // Attempt autoplay shortly after进入页面
  setTimeout(() => { tryPlay(); }, 300);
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
  setupZodiacRing();
  setupFortune();
  setupCompat();
  setupPopup();
  setupMonthCheck();
  setupNav();
  setupBackTop();
  setupParallax();
  setupScrollAnimations();
  setupMusic();
  setupCursorTrail();
};

init();




