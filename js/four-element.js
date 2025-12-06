import { clamp, randomRange, createParticles } from './utils.js';

const elements = {
  fire: {
    name: '火象 Fire',
    color: '#ff7a45',
    accent: '#ffb347',
    keywords: ['Passion', 'Adventure', 'Direct'],
    zodiacs: '\u2648 · \u264c · \u2650',
    adv: '爆发力、号召力，擅长点燃场域与开局。',
    fields: '领导启动、创意先锋、舞台表现、体育竞技',
    balance: '搭配 Air 的思考与 Earth 的稳固，避免冲动决策。',
    radar: { action: 90, passion: 85, adventure: 88, control: 60, patience: 40, empathy: 55 },
    bg: 'fire',
    halo: 'linear-gradient(135deg, #ff7a45, #ffd166)',
    sound: 480,
  },
  earth: {
    name: '土象 Earth',
    color: '#a8c376',
    accent: '#7fa15a',
    keywords: ['Stable', 'Craft', 'Patience'],
    zodiacs: '\u2649 · \u264d · \u2651',
    adv: '沉稳、耐力、筑底，擅长长期累积与落地执行。',
    fields: '金融风控、产品打磨、医药护理、建筑工程',
    balance: '吸纳 Fire 的启动能量与 Air 的灵动，避免过度保守。',
    radar: { action: 55, passion: 60, adventure: 40, control: 80, patience: 90, empathy: 70 },
    bg: 'earth',
    halo: 'linear-gradient(135deg, #a8c376, #d3e9a6)',
    sound: 220,
  },
  air: {
    name: '风象 Air',
    color: '#76b5c5',
    accent: '#9ae7ff',
    keywords: ['Ideas', 'Social', 'Curiosity'],
    zodiacs: '\u264a · \u264e · \u2652',
    adv: '多线思考、连接力、表达感，擅长沟通与创意协同。',
    fields: '传媒公关、科技创新、教育分享、社群策划',
    balance: '借助 Earth 的收敛和 Water 的情感连接，避免漂移分散。',
    radar: { action: 70, passion: 65, adventure: 68, control: 55, patience: 60, empathy: 72 },
    bg: 'air',
    halo: 'linear-gradient(135deg, #76b5c5, #b0f0ff)',
    sound: 360,
  },
  water: {
    name: '水象 Water',
    color: '#9d4edd',
    accent: '#7c6ad7',
    keywords: ['Empathy', 'Intuition', 'Flow'],
    zodiacs: '\u264b · \u264f · \u2653',
    adv: '情感洞察、疗愈力、包容性，擅长共情与深度连接。',
    fields: '心理咨询、艺术创作、公益疗愈、照护陪伴',
    balance: '引入 Fire 的果断与 Air 的理性表达，避免情绪内耗。',
    radar: { action: 58, passion: 62, adventure: 50, control: 52, patience: 68, empathy: 92 },
    bg: 'water',
    halo: 'linear-gradient(135deg, #9d4edd, #7cf2ff)',
    sound: 300,
  },
};

const radarDims = [
  { key: 'action', label: 'Action Ability' },
  { key: 'passion', label: 'Passion Level' },
  { key: 'adventure', label: 'Adventure Desire' },
  { key: 'control', label: 'Control Desire' },
  { key: 'patience', label: 'Patience' },
  { key: 'empathy', label: 'Empathy' },
];

const zodiacSigns = [
  { key: 'aries', name: '白羊 Aries', symbol: '\u2648', element: 'fire' },
  { key: 'taurus', name: '金牛 Taurus', symbol: '\u2649', element: 'earth' },
  { key: 'gemini', name: '双子 Gemini', symbol: '\u264a', element: 'air' },
  { key: 'cancer', name: '巨蟹 Cancer', symbol: '\u264b', element: 'water' },
  { key: 'leo', name: '狮子 Leo', symbol: '\u264c', element: 'fire' },
  { key: 'virgo', name: '处女 Virgo', symbol: '\u264d', element: 'earth' },
  { key: 'libra', name: '天秤 Libra', symbol: '\u264e', element: 'air' },
  { key: 'scorpio', name: '天蝎 Scorpio', symbol: '\u264f', element: 'water' },
  { key: 'sagittarius', name: '射手 Sagittarius', symbol: '\u2650', element: 'fire' },
  { key: 'capricorn', name: '摩羯 Capricorn', symbol: '\u2651', element: 'earth' },
  { key: 'aquarius', name: '水瓶 Aquarius', symbol: '\u2652', element: 'air' },
  { key: 'pisces', name: '双鱼 Pisces', symbol: '\u2653', element: 'water' },
];

const resonanceCopy = {
  'fire+air': '火 + 风 = 创意爆发组合 · 行动力与灵感齐发，适合创业、演讲、设计冲刺。',
  'fire+earth': '火 + 土 = 稳健推进组合 · 热情落地执行，适合项目启动与长期运营。',
  'fire+water': '火 + 水 = 情感点燃组合 · 热情与共情并行，适合表演、直播、带动社群。',
  'earth+air': '土 + 风 = 结构化创新 · 条理与创意结合，适合产品设计与体系搭建。',
  'earth+water': '土 + 水 = 治愈守护 · 稳定与共情叠加，适合疗愈、陪伴、长期陪跑。',
  'air+water': '风 + 水 = 灵感共鸣 · 思维与直觉交织，适合写作、策展、创意咨询。',
};

const state = {
  rotation: -Math.PI / 2,
  scale: 1,
  selected: null,
  focused: false,
  overview: true,
  dragging: false,
  lastAngle: 0,
  mobile: window.innerWidth <= 768,
  resonance: [],
  energyMode: 'overview',
};

const refs = {};
let ctx;
let radarCtx;
let audioCtx;
let bgStars = [];
let dragStartAngle = 0;
let dragStartRotation = 0;
let corePulseId;

const getElementData = (key) => elements[key];

const initRefs = () => {
  refs.wrap = document.getElementById('astrolabe-wrap');
  refs.canvas = document.getElementById('astrolabe-canvas');
  refs.core = document.getElementById('energy-core');
  refs.coreMode = document.getElementById('core-mode');
  refs.bgCanvas = document.getElementById('bg-canvas');
  refs.bgSwitcher = document.getElementById('bg-switcher');
  refs.radarLayer = document.getElementById('radar-layer');
  refs.radarCanvas = document.getElementById('radar-canvas');
  refs.radarLabels = document.getElementById('radar-labels');
  refs.infoBar = document.getElementById('info-bar');
  refs.infoAdv = document.getElementById('info-adv');
  refs.infoFields = document.getElementById('info-fields');
  refs.infoBalance = document.getElementById('info-balance');
  refs.infoTags = document.getElementById('info-tags');
  refs.detailTitle = document.getElementById('detail-title');
  refs.detailDesc = document.getElementById('detail-desc');
  refs.trialBtn = document.getElementById('trial-btn');
  refs.detailPortraitBtn = document.getElementById('detail-portrait-btn');
  refs.soundToggle = document.getElementById('sound-toggle');
  refs.portraitBtn = document.getElementById('portrait-btn');
  refs.portraitModal = document.getElementById('portrait-modal');
  refs.portraitClose = document.getElementById('portrait-close');
  refs.portraitForm = document.getElementById('portrait-form');
  refs.birthDate = document.getElementById('birth-date');
  refs.portraitSign = document.getElementById('portrait-sign');
  refs.badgeCanvas = document.getElementById('badge-canvas');
  refs.badgeDownload = document.getElementById('badge-download');
  refs.badgeShare = document.getElementById('badge-share');
  refs.trialModal = document.getElementById('trial-modal');
  refs.trialClose = document.getElementById('trial-close');
  refs.trialArena = document.getElementById('trial-arena');
  refs.trialTimer = document.getElementById('trial-timer');
  refs.trialScore = document.getElementById('trial-score');
  refs.trialTarget = document.getElementById('trial-target');
  refs.trialTitle = document.getElementById('trial-title');
  refs.trialDesc = document.getElementById('trial-desc');
  refs.trialResult = document.getElementById('trial-result');
  refs.trialText = document.getElementById('trial-text');
  refs.trialRetry = document.getElementById('trial-retry');
  refs.traitPopup = document.getElementById('trait-card-popup');
  refs.traitLabel = document.getElementById('trait-label');
  refs.traitInterpret = document.getElementById('trait-interpret');
  refs.fusionBelt = document.getElementById('fusion-belt');
  refs.fusionBody = document.getElementById('fusion-body');
  refs.sectorGrid = document.getElementById('sector-grid');
};

const initBackgroundCanvas = () => {
  if (!refs.bgCanvas) return;
  const c = refs.bgCanvas;
  const resize = () => {
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    bgStars = Array.from({ length: 60 }, () => ({
      x: Math.random() * c.width,
      y: Math.random() * c.height,
      r: randomRange(0.5, 2.2),
      s: randomRange(0.1, 0.6),
    }));
  };
  resize();
  const draw = () => {
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = '#07081c';
    g.fillRect(0, 0, c.width, c.height);
    bgStars.forEach((star) => {
      star.y += star.s * 0.5;
      if (star.y > c.height) star.y = 0;
      g.globalAlpha = clamp(0.4 + Math.sin(performance.now() / 1000 + star.x) * 0.3, 0.2, 1);
      g.beginPath();
      g.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255,255,255,0.8)';
      g.fill();
    });
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
  window.addEventListener('resize', resize);
};

const initCanvas = () => {
  if (!refs.canvas) return;
  ctx = refs.canvas.getContext('2d');
  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    const rect = refs.wrap.getBoundingClientRect();
    refs.canvas.width = rect.width * dpr;
    refs.canvas.height = rect.height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawAstrolabe();
    drawRadar(state.selected || 'fire');
  };
  resize();
  window.addEventListener('resize', resize);
};

const elementOrder = ['fire', 'earth', 'air', 'water'];

const drawAstrolabe = () => {
  if (!ctx || !refs.canvas) return;
  const { width, height } = refs.canvas;
  const dpr = window.devicePixelRatio || 1;
  const size = Math.min(width, height) / dpr;
  const radius = size / 2 - 6;
  const center = { x: size / 2, y: size / 2 };
  ctx.clearRect(0, 0, size, size);
  ctx.translate(0, 0);
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.scale(state.scale, state.scale);
  ctx.rotate(state.rotation);

  // base plate
  const gradient = ctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius);
  gradient.addColorStop(0, 'rgba(255,255,255,0.08)');
  gradient.addColorStop(1, 'rgba(5,6,23,0.9)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  const sectorArc = (Math.PI * 2) / elementOrder.length;
  elementOrder.forEach((key, idx) => {
    const data = getElementData(key);
    const start = idx * sectorArc;
    const end = start + sectorArc;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, radius * 0.92, start, end);
    ctx.closePath();
    ctx.globalAlpha = state.selected && state.selected !== key ? 0.35 : 0.9;
    const segGrad = ctx.createLinearGradient(
      Math.cos(start) * radius,
      Math.sin(start) * radius,
      Math.cos(end) * radius,
      Math.sin(end) * radius,
    );
    segGrad.addColorStop(0, `${data.color}44`);
    segGrad.addColorStop(1, `${data.accent}aa`);
    ctx.fillStyle = segGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // star line
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(end) * radius, Math.sin(end) * radius);
    ctx.stroke();

    // mini markers on star lines
    const midAngle = start + sectorArc / 2;
    const mx = Math.cos(midAngle) * (radius * 0.68);
    const my = Math.sin(midAngle) * (radius * 0.68);
    ctx.beginPath();
    ctx.fillStyle = '#ffffff';
    ctx.arc(mx, my, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '12px Space Grotesk';
    ctx.textAlign = 'center';
    ctx.fillText(data.zodiacs, Math.cos(midAngle) * (radius * 0.45), Math.sin(midAngle) * (radius * 0.45));
  });

  // outer glow
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.98, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(124,242,255,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
};

const drawRadar = (elementKey, customValues) => {
  if (!refs.radarCanvas) return;
  radarCtx = refs.radarCanvas.getContext('2d');
  const size = refs.radarCanvas.width;
  const center = size / 2;
  radarCtx.clearRect(0, 0, size, size);

  const data = customValues || getElementData(elementKey)?.radar || elements.fire.radar;
  const color = getElementData(elementKey)?.color || elements.fire.color;
  const maxR = size * 0.36;
  const axes = radarDims.length;
  radarCtx.save();
  radarCtx.translate(center, center);

  // rings
  radarCtx.strokeStyle = 'rgba(255,255,255,0.12)';
  for (let i = 1; i <= 4; i += 1) {
    radarCtx.beginPath();
    radarCtx.arc(0, 0, (maxR / 4) * i, 0, Math.PI * 2);
    radarCtx.stroke();
  }

  // axes
  radarCtx.strokeStyle = 'rgba(255,255,255,0.25)';
  radarDims.forEach((dim, idx) => {
    const angle = (Math.PI * 2 * idx) / axes - Math.PI / 2;
    radarCtx.beginPath();
    radarCtx.moveTo(0, 0);
    radarCtx.lineTo(Math.cos(angle) * maxR, Math.sin(angle) * maxR);
    radarCtx.stroke();
  });

  // polygon
  radarCtx.beginPath();
  radarDims.forEach((dim, idx) => {
    const angle = (Math.PI * 2 * idx) / axes - Math.PI / 2;
    const val = clamp(data[dim.key] ?? 50, 0, 100) / 100;
    const r = val * maxR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (idx === 0) radarCtx.moveTo(x, y);
    else radarCtx.lineTo(x, y);
  });
  radarCtx.closePath();
  radarCtx.fillStyle = `${color}33`;
  radarCtx.strokeStyle = `${color}`;
  radarCtx.lineWidth = 2;
  radarCtx.fill();
  radarCtx.stroke();

  radarCtx.restore();

  refs.radarLabels.innerHTML = '';
  radarDims.forEach((dim, idx) => {
    const label = document.createElement('div');
    label.textContent = `${dim.label}: ${data[dim.key]}%`;
    label.style.opacity = '0.8';
    refs.radarLabels.appendChild(label);
  });
};

const vibratePattern = (elementKey) => {
  if (!('vibrate' in navigator)) return;
  const patterns = {
    fire: [60, 60, 60],
    earth: [120, 80],
    air: [40, 40, 40, 40, 40],
    water: [80, 80, 80, 80],
  };
  navigator.vibrate(patterns[elementKey] || [50]);
};

const playTone = (elementKey) => {
  if (!refs.soundToggle?.dataset?.muted && refs.soundToggle?.dataset?.muted !== 'false') {
    // default state playing
  }
  if (refs.soundToggle?.dataset?.muted === 'true') return;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  const freq = getElementData(elementKey)?.sound || 440;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = freq;
  osc.type = 'sine';
  gain.gain.value = 0.08;
  osc.connect(gain).connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + 0.18);
};

const shake = (el) => {
  if (!el) return;
  el.style.transition = 'transform 0.08s ease';
  el.style.transform = 'translate(1px, 1px)';
  setTimeout(() => { el.style.transform = 'translate(0, 0)'; }, 80);
};

const setBackground = (elementKey) => {
  const body = document.body;
  if (!elementKey) {
    body.removeAttribute('data-bg');
    return;
  }
  body.dataset.bg = getElementData(elementKey)?.bg || elementKey;
};

const expandInfo = (elementKey) => {
  const data = getElementData(elementKey);
  if (!data) return;
  refs.infoAdv.textContent = data.adv;
  refs.infoFields.textContent = data.fields;
  refs.infoBalance.textContent = data.balance;
  if (refs.detailTitle) refs.detailTitle.textContent = data.name;
  if (refs.detailDesc) refs.detailDesc.textContent = data.adv;
  if (refs.infoTags) {
    refs.infoTags.innerHTML = '';
    data.keywords.forEach((kw) => {
      const tag = document.createElement('span');
      tag.textContent = kw;
      refs.infoTags.appendChild(tag);
    });
  }
  refs.trialBtn.dataset.element = elementKey;
  refs.infoBar.style.setProperty('--info-color', data.color);
};

const collapseInfo = () => {
  // Side panel常驻，此处不再折叠
};

const showRadar = (elementKey) => {
  refs.radarLayer.classList.remove('hidden');
  drawRadar(elementKey);
};

const hideRadar = () => {
  refs.radarLayer.classList.add('hidden');
};

const selectElement = (elementKey, { focus = false, fromResonance = false } = {}) => {
  state.selected = elementKey;
  state.overview = false;
  state.focused = focus;
  refs.fusionBelt.classList.add('hidden');
  setBackground(elementKey);
  expandInfo(elementKey);
  showRadar(elementKey);
  refs.coreMode.textContent = 'Single Mode';
  vibratePattern(elementKey);
  playTone(elementKey);
  shake(refs.wrap);
  updateSectors();
  if (!fromResonance) state.resonance = [elementKey];
};

const setOverview = () => {
  state.selected = null;
  state.overview = true;
  state.focused = false;
  state.resonance = [];
  refs.fusionBelt.classList.add('hidden');
  setBackground(null);
  expandInfo('fire');
  hideRadar();
  refs.coreMode.textContent = 'Overview';
  updateSectors();
};

const updateSectors = () => {
  const sectors = Array.from(refs.sectorGrid.querySelectorAll('.sector'));
  sectors.forEach((sec) => {
    const key = sec.dataset.element;
    sec.classList.remove('inactive', 'focused');
    if (!state.overview && state.selected && state.selected !== key) {
      sec.classList.add('inactive');
    }
    if (state.focused && state.selected === key) {
      sec.classList.add('focused');
    }
    sec.style.setProperty('--accent', getElementData(key)?.color || '#7cf2ff');
  });
};

const energyFlows = [];

const spawnFlowParticles = (container, elementKey) => {
  const data = getElementData(elementKey);
  if (!data) return;
  container.innerHTML = '';
  data.keywords.forEach((kw) => {
    const cluster = document.createElement('span');
    cluster.className = 'flow-cluster';
    cluster.dataset.element = elementKey;
    cluster.textContent = kw;
    cluster.style.setProperty('--accent', data.color);
    cluster.style.left = `${randomRange(20, 80)}%`;
    cluster.style.top = `${randomRange(20, 80)}%`;
    cluster.addEventListener('click', (e) => {
      e.stopPropagation();
      showTraitCard(kw, elementKey);
      createExplosion(cluster, data.color);
      playTone(elementKey);
    });
    container.appendChild(cluster);
    energyFlows.push(cluster);
  });
};

const createExplosion = (el, color) => {
  const rect = el.getBoundingClientRect();
  createParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, color, 10);
};

const showTraitCard = (label, elementKey) => {
  const data = getElementData(elementKey);
  refs.traitPopup.classList.remove('hidden');
  refs.traitLabel.textContent = `${data?.name || 'Element'} · ${label}`;
  refs.traitInterpret.textContent = `${label} 能量：将其转化为正向驱动力，保持 ${data?.balance || '平衡呼吸与节奏'}`;
  setTimeout(() => {
    refs.traitPopup.classList.add('hidden');
  }, 3000);
};

const initFlows = () => {
  const containers = Array.from(document.querySelectorAll('.energy-flow'));
  containers.forEach((c) => spawnFlowParticles(c, c.dataset.element));
};

const setupCore = () => {
  if (!refs.core) return;
  refs.core.addEventListener('click', () => {
    if (state.overview) {
      selectElement('fire', { focus: false });
    } else {
      setOverview();
    }
  });
  refs.core.addEventListener('pointerenter', () => {
    if (corePulseId) cancelAnimationFrame(corePulseId);
    refs.core.querySelector('.core-halo').style.transform = 'scale(1.3)';
  });
  refs.core.addEventListener('pointerleave', () => {
    refs.core.querySelector('.core-halo').style.transform = 'scale(1)';
  });
};

const handleSectorEvents = () => {
  const sectors = Array.from(refs.sectorGrid.querySelectorAll('.sector'));
  sectors.forEach((sec) => {
    const key = sec.dataset.element;
    let pressTimeout;
    sec.addEventListener('mouseenter', () => {
      if (!state.overview && state.selected && state.selected !== key) {
        sec.classList.add('inactive');
      }
    });
    sec.addEventListener('mouseleave', () => {
      sec.classList.remove('inactive');
      clearTimeout(pressTimeout);
    });
    sec.addEventListener('pointerdown', () => {
      pressTimeout = setTimeout(() => {
        state.resonance = [key];
        refs.fusionBelt.classList.remove('hidden');
        refs.fusionBody.textContent = '已锁定第一个元素，点击第二个元素形成共振。';
      }, 500);
    });
    sec.addEventListener('pointerup', () => clearTimeout(pressTimeout));
    sec.addEventListener('click', (e) => {
      const shift = e.shiftKey;
      if ((shift || state.resonance.length === 1) && state.resonance.length === 1 && state.resonance[0] !== key) {
        state.resonance.push(key);
        triggerResonance();
        return;
      }
      selectElement(key);
    });
    sec.addEventListener('dblclick', () => {
      selectElement(key, { focus: true });
    });
  });
};

const triggerResonance = () => {
  if (state.resonance.length < 2) return;
  const [a, b] = state.resonance;
  const sorted = [a, b].sort();
  const key = `${sorted[0]}+${sorted[1]}`;
  refs.fusionBelt.classList.remove('hidden');
  refs.fusionBody.textContent = resonanceCopy[key] || '双元素共振，能量互补与叠加。';
  playTone(sorted[0]);
  playTone(sorted[1]);
  vibratePattern(sorted[0]);
  vibratePattern(sorted[1]);
  createParticles(window.innerWidth / 2, window.innerHeight / 2, getElementData(sorted[0]).color, 12);
  setTimeout(() => {
    refs.fusionBelt.classList.add('hidden');
    state.resonance = [];
  }, 3000);
};

const setupDragRotate = () => {
  const target = refs.wrap;
  if (!target || state.mobile) return;
  target.addEventListener('pointerdown', (e) => {
    state.dragging = true;
    dragStartAngle = Math.atan2(e.clientY - target.offsetTop - target.clientHeight / 2, e.clientX - target.offsetLeft - target.clientWidth / 2);
    dragStartRotation = state.rotation;
  });
  window.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const rect = target.getBoundingClientRect();
    const angle = Math.atan2(e.clientY - rect.top - rect.height / 2, e.clientX - rect.left - rect.width / 2);
    const delta = angle - dragStartAngle;
    state.rotation = dragStartRotation + delta;
    drawAstrolabe();
  });
  window.addEventListener('pointerup', () => { state.dragging = false; });
};

const setupScrollZoom = () => {
  refs.wrap?.addEventListener('wheel', (e) => {
    e.preventDefault();
    state.scale = clamp(state.scale + (e.deltaY > 0 ? -0.05 : 0.05), 0.6, 1.5);
    drawAstrolabe();
  }, { passive: false });
};

const setupInfoBar = () => {
  // Side panel is always visible; no collapse interaction needed.
};

const fillPortraitSelect = () => {
  if (!refs.portraitSign) return;
  refs.portraitSign.innerHTML = '<option value="">选择星座</option>';
  zodiacSigns.forEach((z) => {
    const opt = document.createElement('option');
    opt.value = z.key;
    opt.textContent = `${z.symbol} ${z.name}`;
    refs.portraitSign.appendChild(opt);
  });
};

const openModal = (modal) => {
  modal?.classList.remove('hidden');
};
const closeModal = (modal) => {
  modal?.classList.add('hidden');
};

const drawBadge = (elementKey, ratios) => {
  const c = refs.badgeCanvas;
  if (!c) return;
  const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = '#06071c';
  g.fillRect(0, 0, c.width, c.height);
  const center = c.width / 2;
  const radius = c.width * 0.36;
  const ringWidths = {
    fire: ratios.fire || 0,
    earth: ratios.earth || 0,
    air: ratios.air || 0,
    water: ratios.water || 0,
  };
  let start = -Math.PI / 2;
  elementOrder.forEach((key) => {
    const val = ringWidths[key] / 100;
    const end = start + Math.PI * 2 * val;
    g.beginPath();
    g.arc(center, center, radius, start, end);
    g.strokeStyle = getElementData(key).color;
    g.lineWidth = 18;
    g.lineCap = 'round';
    g.stroke();
    start = end;
  });
  g.fillStyle = '#fff';
  g.font = 'bold 22px Space Grotesk';
  g.textAlign = 'center';
  g.fillText(getElementData(elementKey)?.name || 'ENERGY', center, center + 6);
};

const computeRatios = (elementKey) => {
  const base = { fire: 25, earth: 25, air: 25, water: 25 };
  if (!elementKey) return base;
  const dominant = elementKey;
  base[dominant] = 80;
  const remain = 20;
  const others = elementOrder.filter((k) => k !== dominant);
  others.forEach((k, i) => { base[k] = remain / others.length + (i === 0 ? 5 : 0); });
  return base;
};

const generatePortrait = (elementKey) => {
  const ratios = computeRatios(elementKey);
  drawBadge(elementKey, ratios);
  drawRadar(elementKey, {
    ...elements[elementKey].radar,
    action: clamp(elements[elementKey].radar.action + 5, 0, 100),
  });
};

const setupPortrait = () => {
  fillPortraitSelect();
  refs.portraitBtn?.addEventListener('click', () => openModal(refs.portraitModal));
  refs.detailPortraitBtn?.addEventListener('click', () => openModal(refs.portraitModal));
  refs.portraitClose?.addEventListener('click', () => closeModal(refs.portraitModal));
  refs.badgeDownload?.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'energy-badge.png';
    link.href = refs.badgeCanvas.toDataURL('image/png');
    link.click();
  });
  refs.badgeShare?.addEventListener('click', () => {
    navigator.clipboard?.writeText('https://stellar-vibe/energy-badge').catch(() => {});
    refs.badgeShare.textContent = 'Link Copied';
    setTimeout(() => { refs.badgeShare.textContent = 'Share Link'; }, 2000);
  });
  refs.portraitForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const signKey = refs.portraitSign.value;
    const sign = zodiacSigns.find((z) => z.key === signKey);
    if (sign) {
      generatePortrait(sign.element);
      selectElement(sign.element);
    }
  });
};

let trialTimerId;
let trialRemaining = 0;
let trialScore = 0;
let trialTargetVal = 0;

const trialConfigs = {
  fire: { duration: 30, target: 100, mode: 'collect', desc: '30s 内点击“火焰粒子”收集能量，达成 100 分解锁高级解读。' },
  earth: { duration: 40, target: 5, mode: 'stack', desc: '40s 内堆叠“星尘石”，叠到 5 层解锁高级解读。' },
  air: { duration: 35, target: 3, mode: 'drag', desc: '35s 内拖拽“气流粒子”到指定轨迹，完成 3 次解锁高级解读。' },
  water: { duration: 45, target: 4, mode: 'ripple', desc: '45s 内点击“水涡粒子”形成完整漩涡，完成 4 次解锁高级解读。' },
};

const endTrial = (win) => {
  clearInterval(trialTimerId);
  refs.trialResult.classList.remove('hidden');
  refs.trialText.textContent = win ? '能量试炼完成！高级解读解锁。' : '时间用尽，未达成目标，可重试。';
};

const updateTrialTimer = () => {
  trialRemaining -= 1;
  refs.trialTimer.textContent = `00:${String(trialRemaining).padStart(2, '0')}`;
  if (trialRemaining <= 0) {
    endTrial(false);
  }
};

const startTrial = (elementKey) => {
  const config = trialConfigs[elementKey];
  if (!config) return;
  refs.trialArena.innerHTML = '';
  refs.trialResult.classList.add('hidden');
  refs.trialTitle.textContent = `${getElementData(elementKey).name} · Energy Trial`;
  refs.trialDesc.textContent = config.desc;
  trialRemaining = config.duration;
  trialScore = 0;
  trialTargetVal = config.target;
  refs.trialScore.textContent = `Score: ${trialScore}`;
  refs.trialTarget.textContent = `Target: ${config.target}`;
  clearInterval(trialTimerId);
  trialTimerId = setInterval(updateTrialTimer, 1000);
  updateTrialTimer();
  openModal(refs.trialModal);

  if (config.mode === 'collect') {
    const spawn = () => {
      if (refs.trialResult.classList.contains('hidden') && trialRemaining > 0) {
        const dot = document.createElement('div');
        dot.className = 'trial-dot';
        dot.style.left = `${randomRange(5, 90)}%`;
        dot.style.top = `${randomRange(5, 90)}%`;
        dot.style.background = getElementData(elementKey).color;
        dot.addEventListener('click', () => {
          trialScore += 10;
          refs.trialScore.textContent = `Score: ${trialScore}`;
          dot.remove();
          if (trialScore >= config.target) endTrial(true);
        });
        refs.trialArena.appendChild(dot);
        setTimeout(() => dot.remove(), 1200);
      }
      if (trialRemaining > 0 && refs.trialModal && !refs.trialModal.classList.contains('hidden')) {
        setTimeout(spawn, 600);
      }
    };
    spawn();
  }

  if (config.mode === 'stack') {
    const stack = document.createElement('div');
    stack.className = 'trial-stack';
    refs.trialArena.appendChild(stack);
    const addRock = () => {
      const rock = document.createElement('div');
      rock.className = 'trial-rock';
      rock.style.background = getElementData(elementKey).color;
      rock.addEventListener('click', () => {
        rock.classList.add('placed');
        trialScore += 1;
        refs.trialScore.textContent = `Score: ${trialScore}`;
        if (trialScore >= config.target) endTrial(true);
        else addRock();
      }, { once: true });
      stack.appendChild(rock);
    };
    addRock();
  }

  if (config.mode === 'drag') {
    const target = document.createElement('div');
    target.className = 'trial-target';
    refs.trialArena.appendChild(target);
    const spawn = () => {
      const p = document.createElement('div');
      p.className = 'trial-drag';
      p.textContent = '⇢';
      p.style.background = getElementData(elementKey).color;
      p.style.left = `${randomRange(10, 80)}%`;
      p.style.top = `${randomRange(10, 80)}%`;
      refs.trialArena.appendChild(p);
      let dragging = false;
      p.addEventListener('pointerdown', () => { dragging = true; });
      window.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const rect = refs.trialArena.getBoundingClientRect();
        const x = clamp(e.clientX - rect.left, 0, rect.width);
        const y = clamp(e.clientY - rect.top, 0, rect.height);
        p.style.left = `${(x / rect.width) * 100}%`;
        p.style.top = `${(y / rect.height) * 100}%`;
        const tRect = target.getBoundingClientRect();
        if (x + rect.left > tRect.left && x + rect.left < tRect.right && y + rect.top > tRect.top && y + rect.top < tRect.bottom) {
          dragging = false;
          p.remove();
          trialScore += 1;
          refs.trialScore.textContent = `Score: ${trialScore}`;
          if (trialScore >= config.target) endTrial(true);
          else spawn();
        }
      });
      window.addEventListener('pointerup', () => { dragging = false; });
    };
    spawn();
  }

  if (config.mode === 'ripple') {
    const spawn = () => {
      const r = document.createElement('div');
      r.className = 'trial-ripple';
      r.style.borderColor = getElementData(elementKey).color;
      r.style.left = `${randomRange(15, 80)}%`;
      r.style.top = `${randomRange(15, 80)}%`;
      r.addEventListener('click', () => {
        r.classList.add('active');
        trialScore += 1;
        refs.trialScore.textContent = `Score: ${trialScore}`;
        if (trialScore >= config.target) endTrial(true);
        else spawn();
      });
      refs.trialArena.appendChild(r);
      setTimeout(() => r.remove(), 3000);
    };
    spawn();
  }
};

const setupTrial = () => {
  refs.trialBtn?.addEventListener('click', () => {
    const element = refs.trialBtn.dataset.element || 'fire';
    startTrial(element);
  });
  refs.trialClose?.addEventListener('click', () => closeModal(refs.trialModal));
  refs.trialRetry?.addEventListener('click', () => {
    closeModal(refs.trialModal);
    startTrial(refs.trialBtn.dataset.element || 'fire');
  });
};

const setupSoundToggle = () => {
  refs.soundToggle?.addEventListener('click', () => {
    const muted = refs.soundToggle.dataset.muted === 'true';
    refs.soundToggle.dataset.muted = (!muted).toString();
    refs.soundToggle.textContent = muted ? '🔊 Sound On' : '🔇 Sound Off';
  });
};

const animate = () => {
  state.rotation += 0.0009; // slow rotation
  drawAstrolabe();
  requestAnimationFrame(animate);
};

const init = () => {
  initRefs();
  initBackgroundCanvas();
  initCanvas();
  setupCore();
  handleSectorEvents();
  setupDragRotate();
  setupScrollZoom();
  setupInfoBar();
  setupPortrait();
  setupTrial();
  setupSoundToggle();
  initFlows();
  setOverview();
  animate();
};

init();
