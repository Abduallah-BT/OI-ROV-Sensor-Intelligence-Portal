/* ---------- SENSOR DATA ---------- */
const sensorData = [
  { name: 'Gyroscope (MPU6050)',       accuracy: 88, waterproof: 'Integrated',  relevance: 'High',    reliability: 85 },
  { name: 'IMU (BNO055)',              accuracy: 92, waterproof: 'Integrated',  relevance: 'Critical', reliability: 91 },
  { name: 'Leakage Sensor',            accuracy: 99, waterproof: 'N/A (Internal)', relevance: 'Critical', reliability: 99 },
  { name: 'Pressure (MS5837-30BA)',    accuracy: 95, waterproof: 'Integrated',  relevance: 'High',    reliability: 94 },
  { name: 'Depth (Bar30)',             accuracy: 97, waterproof: 'Integrated',  relevance: 'Critical', reliability: 97 },
  { name: 'Ultrasonic (HC-SR04)',      accuracy: 72, waterproof: 'Requires Mod', relevance: 'Medium',  reliability: 70 },
  { name: 'Optical Flow (PMW3901)',    accuracy: 84, waterproof: 'Integrated',  relevance: 'High',    reliability: 82 },
];

let currentSort = 'name';
let sortDir = 1; // 1 = asc, -1 = desc

function getRelevanceColor(r) {
  if (r === 'Critical') return '<span style="color:var(--cyan)">● Critical</span>';
  if (r === 'High')     return '<span style="color:var(--aqua)">● High</span>';
  return '<span class="tag-note">● Medium</span>';
}
function getWaterproofIcon(w) {
  if (w === 'Integrated')      return '<span class="tag-yes">✓ ' + w + '</span>';
  if (w === 'Requires Mod')    return '<span class="tag-partial">⚙ ' + w + '</span>';
  return '<span class="tag-note">' + w + '</span>';
}

function buildTable() {
  const sorted = [...sensorData].sort((a, b) => {
    if (currentSort === 'name')        return sortDir * a.name.localeCompare(b.name);
    if (currentSort === 'accuracy')    return sortDir * (b.accuracy - a.accuracy);
    if (currentSort === 'reliability') return sortDir * (b.reliability - a.reliability);
    return 0;
  });

  const tbody = document.getElementById('table-body');
  tbody.innerHTML = '';
  sorted.forEach((s, i) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${s.name}</td>
      <td class="bar-cell">
        <span class="bar-label">${s.accuracy}%</span>
        <div class="bar-wrap"><div class="bar-fill" data-width="${s.accuracy}"></div></div>
      </td>
      <td>${getWaterproofIcon(s.waterproof)}</td>
      <td>${getRelevanceColor(s.relevance)}</td>
      <td class="bar-cell">
        <span class="bar-label">${s.reliability}%</span>
        <div class="bar-wrap"><div class="bar-fill" data-width="${s.reliability}"></div></div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  /* Animate bars after a brief delay */
  requestAnimationFrame(() => {
    document.querySelectorAll('.bar-fill').forEach(b => {
      setTimeout(() => { b.style.width = b.dataset.width + '%'; }, 100);
    });
  });
}

function sortTable(col) {
  if (currentSort === col) sortDir *= -1;
  else { currentSort = col; sortDir = 1; }
  document.querySelectorAll('.sort-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent.toLowerCase().includes(col));
  });
  buildTable();
}

/* ---------- CANVAS BACKGROUND: particles + bubbles ---------- */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

/* Particles */
const particles = [];
for (let i = 0; i < 90; i++) {
  particles.push({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.5 + 0.3,
    vx: (Math.random() - 0.5) * 0.3,
    vy: (Math.random() - 0.5) * 0.3,
    alpha: Math.random() * 0.5 + 0.1,
  });
}

/* Bubbles */
const bubbles = [];
function spawnBubble() {
  bubbles.push({
    x: Math.random() * window.innerWidth,
    y: window.innerHeight + 20,
    r: Math.random() * 4 + 2,
    speed: Math.random() * 0.8 + 0.4,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: Math.random() * 0.04 + 0.01,
    alpha: Math.random() * 0.25 + 0.05,
  });
}
setInterval(spawnBubble, 600);

let scrollY = 0;
window.addEventListener('scroll', () => { scrollY = window.scrollY; });

function drawFrame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  /* Deep gradient */
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#020c18');
  grad.addColorStop(1, '#010a14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  /* Particles */
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < 0) p.x = canvas.width;
    if (p.x > canvas.width) p.x = 0;
    if (p.y < 0) p.y = canvas.height;
    if (p.y > canvas.height) p.y = 0;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 229, 255, ${p.alpha})`;
    ctx.fill();
  });

  /* Bubbles */
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    b.y -= b.speed;
    b.wobble += b.wobbleSpeed;
    b.x += Math.sin(b.wobble) * 0.5;
    if (b.y < -20) { bubbles.splice(i, 1); continue; }
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0, 229, 255, ${b.alpha})`;
    ctx.lineWidth = 0.8;
    ctx.stroke();
  }

  /* Parallax glow blobs */
  const t = Date.now() * 0.0004;
  const blobData = [
    { cx: canvas.width * 0.2, cy: canvas.height * 0.3, r: 220, c: '0,102,255' },
    { cx: canvas.width * 0.8, cy: canvas.height * 0.6, r: 180, c: '0,196,184' },
  ];
  blobData.forEach(b => {
    const grd = ctx.createRadialGradient(
      b.cx + Math.sin(t) * 30, b.cy + scrollY * 0.05 + Math.cos(t) * 20, 0,
      b.cx, b.cy + scrollY * 0.05, b.r
    );
    grd.addColorStop(0, `rgba(${b.c}, 0.04)`);
    grd.addColorStop(1, `rgba(${b.c}, 0)`);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  });

  requestAnimationFrame(drawFrame);
}
drawFrame();

/* ---------- SCROLL PROGRESS ---------- */
window.addEventListener('scroll', () => {
  const pct = window.scrollY / (document.body.scrollHeight - window.innerHeight) * 100;
  document.getElementById('progress-bar').style.width = pct + '%';
});

/* ---------- SCROLL REVEAL ---------- */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      /* Bar animation re-trigger */
      entry.target.querySelectorAll('.bar-fill').forEach(b => {
        b.style.width = b.dataset.width + '%';
      });
    }
  });
}, { threshold: 0.12 });

function initReveal() {
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
}

/* ---------- COUNTER ANIMATION ---------- */
function animateCounters() {
  document.querySelectorAll('[data-target]').forEach(el => {
    const target = +el.dataset.target;
    let current = 0;
    const step = Math.max(1, Math.round(target / 50));
    const interval = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current + (el.dataset.suffix || '');
      if (current >= target) clearInterval(interval);
    }, 35);
  });
  document.querySelectorAll('[data-text]').forEach(el => {
    setTimeout(() => { el.textContent = el.dataset.text; }, 400);
  });
}

/* Stats observer */
const statsEl = document.querySelector('.stats-grid');
if (statsEl) {
  const statsObserver = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) { animateCounters(); statsObserver.disconnect(); }
  }, { threshold: 0.3 });
  statsObserver.observe(statsEl);
}

/* ---------- LOADER ---------- */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hidden');
    initReveal();
    buildTable();
  }, 2200);
});

/* ---------- NAV BURGER ---------- */
function toggleNav() {
  document.getElementById('nav-links').classList.toggle('open');
}