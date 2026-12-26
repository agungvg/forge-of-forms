'use strict';
const L = window.ForgeLogic;
const $ = id => document.getElementById(id);
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
let reduced = reducedMQ.matches;
let soundOn = false, audioCtx = null;

function beep(freq, dur = 0.12, type = 'sine', gain = 0.08) {
  if (!soundOn) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}
const sPop = () => beep(520, .07, 'triangle');
const sForge = () => { beep(196, .3, 'sawtooth', .05); setTimeout(() => beep(392, .25, 'triangle'), 140); };
const sWin = () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .22, 'triangle'), i * 110));
const sMiss = () => beep(220, .25, 'sine', .06);

let toastTimer;
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

/* ---------- Relic renderer (procedural Demo Forge, pseudo-3D canvas) ---------- */
function drawRelic(ctx, W, H, relic, t, opts = {}) {
  ctx.clearRect(0, 0, W, H);
  const cx = W / 2, cy = H / 2 - 8, R = Math.min(W, H) * 0.30;
  const mat = L.byId(L.MATERIALS, relic.material) || L.MATERIALS[0];
  const aura = L.byId(L.AURAS, relic.aura) || L.AURAS[0];
  const spin = reduced ? 0.6 : t * 0.0011;
  const squash = 0.72 + 0.28 * Math.abs(Math.cos(spin)); // fake rotation
  const bob = reduced ? 0 : Math.sin(t * 0.002) * 7;

  // backdrop glow + dotted ring
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, R * 2.1);
  glow.addColorStop(0, aura.color + '55'); glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = 'rgba(255,217,104,.35)'; ctx.setLineDash([3, 9]); ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, R * 1.55, 0, Math.PI * 2); ctx.stroke(); ctx.restore();

  if (opts.rays) { // perfect-forge rarity rays
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(reduced ? 0 : t * 0.0004);
    ctx.fillStyle = 'rgba(255,217,104,.16)';
    for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R * 2.2, -R * .18); ctx.lineTo(R * 2.2, R * .18); ctx.fill(); }
    ctx.restore();
  }

  // pedestal + shadow
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(cx, cy + R * 1.45, R * .95, R * .20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2347'; ctx.strokeStyle = '#e8a91c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(cx, cy + R * 1.38, R * .92, R * .22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.save(); ctx.translate(cx, cy + bob); ctx.scale(squash, 1);
  const grad = ctx.createRadialGradient(-R * .35, -R * .4, R * .1, 0, 0, R * 1.25);
  grad.addColorStop(0, mat.light); grad.addColorStop(.55, mat.color); grad.addColorStop(1, mat.dark);
  ctx.fillStyle = grad; ctx.strokeStyle = mat.dark; ctx.lineWidth = 4; ctx.lineJoin = 'round';

  if (relic.form === 'orb') {
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 0, R * .98, R * .34, -0.35, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = aura.color; ctx.beginPath(); ctx.arc(0, -R * .12, R * .20, 0, Math.PI * 2); ctx.fill();
  } else if (relic.form === 'spire') {
    ctx.beginPath(); ctx.moveTo(0, -R * 1.25); ctx.lineTo(R * .62, R * .75); ctx.lineTo(-R * .62, R * .75); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.beginPath(); ctx.moveTo(0, -R * 1.25); ctx.lineTo(R * .62, R * .75); ctx.lineTo(0, R * .75); ctx.closePath(); ctx.fill();
    ctx.fillStyle = aura.color; ctx.beginPath(); ctx.arc(0, -R * 1.25, R * .17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3;
    [-0.45, 0.05, 0.5].forEach(y => { ctx.beginPath(); ctx.moveTo(-R * .4, R * y); ctx.lineTo(R * .4, R * y); ctx.stroke(); });
  } else if (relic.form === 'bloom') {
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 4 + (reduced ? 0 : Math.sin(t * .001) * .08));
      ctx.beginPath(); ctx.ellipse(0, -R * .62, R * .34, R * .66, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle = aura.color; ctx.beginPath(); ctx.arc(0, 0, R * .34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(-R * .1, -R * .1, R * .11, 0, Math.PI * 2); ctx.fill();
  } else { // prism
    const s = R * .88;
    ctx.beginPath(); ctx.rect(-s, -s, s * 2, s * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s); ctx.stroke();
    ctx.fillStyle = aura.color;
    ctx.beginPath(); ctx.moveTo(0, -R * .42); ctx.lineTo(R * .42, 0); ctx.lineTo(0, R * .42); ctx.lineTo(-R * .42, 0); ctx.closePath(); ctx.fill();
  }
  // gloss sweep
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath(); ctx.ellipse(-R * .38, -R * .48, R * .30, R * .15, -0.6, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // aura particles orbiting
  const n = reduced ? 6 : 18;
  for (let i = 0; i < n; i++) {
    const a = spin * 1.7 + i * (Math.PI * 2 / n);
    const rr = R * (1.25 + 0.16 * Math.sin(t * .003 + i));
    const x = cx + Math.cos(a) * rr, y = cy + bob + Math.sin(a) * rr * .62;
    ctx.fillStyle = aura.color; ctx.globalAlpha = .55 + .45 * Math.sin(a * 2);
    ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/* ---------- Hero + free-forge canvases ---------- */
const heroRelics = [
  { form: 'orb', material: 'jade', aura: 'ember' }, { form: 'bloom', material: 'gold', aura: 'star' },
  { form: 'spire', material: 'obsidian', aura: 'storm' }, { form: 'prism', material: 'pearl', aura: 'tide' }
];
let heroIdx = 0, freeRelic = { form: 'bloom', material: 'gold', aura: 'star' };
let gameRelic = null, gameRays = false, burst = [];

function loop(t) {
  const hc = $('heroCanvas'); if (hc) drawRelic(hc.getContext('2d'), hc.width, hc.height, heroRelics[heroIdx], t, { rays: true });
  const fc = $('freeCanvas'); if (fc) drawRelic(fc.getContext('2d'), fc.width, fc.height, freeRelic, t, {});
  const gc = $('gameCanvas');
  if (gc) {
    const ctx = gc.getContext('2d');
    if (gameRelic) drawRelic(ctx, gc.width, gc.height, gameRelic, t, { rays: gameRays });
    else { ctx.clearRect(0, 0, gc.width, gc.height);
      ctx.fillStyle = '#8d7fb8'; ctx.font = '700 19px Trebuchet MS'; ctx.textAlign = 'center';
      ctx.fillText('⚒  the crucible awaits  ⚒', gc.width / 2, gc.height / 2); }
    burst = burst.filter(p => p.life > 0);
    burst.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .25; p.life--;
      ctx.globalAlpha = Math.max(0, p.life / 45); ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
setInterval(() => { heroIdx = (heroIdx + 1) % heroRelics.length; }, 4200);

function fireBurst(canvas) {
  if (reduced) return;
  const colors = ['#ffd968', '#ff7a2f', '#fff3c4', '#2fb7d8'];
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2, v = 2 + Math.random() * 6;
    burst.push({ x: canvas.width / 2, y: canvas.height / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2,
                 r: 2 + Math.random() * 4, life: 30 + Math.random() * 30, color: colors[i % colors.length] });
  }
  canvas.parentElement.classList.remove('shake'); void canvas.offsetWidth;
  canvas.parentElement.classList.add('shake');
}

/* ---------- Game state ---------- */
const todaySeed = (() => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); })();
$('seedLabel').textContent = String(todaySeed);
let shift = [], idx = 0, coins = 0, combo = 0, bestCombo = 0, perfects = 0, energy = 3;
let choice = {}, timer = null, secondsLeft = 0, lastScore = null, forged = false;

function hud() {
  $('hudCoins').textContent = coins;
  $('hudOrder').textContent = shift.length ? Math.min(idx + 1, 8) + '/8' : '–/8';
  $('hudCombo').textContent = '×' + combo;
  $('hudEnergy').textContent = '◆'.repeat(energy) + '◇'.repeat(3 - energy);
}
function show(screen) {
  ['screenStart', 'screenOrder', 'screenEnd'].forEach(s => $(s).classList.toggle('hidden', s !== screen));
}
function buildChips(elId, list, key) {
  const el = $(elId); el.innerHTML = '';
  list.forEach(item => {
    const b = document.createElement('button');
    b.className = 'chip'; b.type = 'button'; b.textContent = item.icon + ' ' + item.label;
    b.onclick = () => { choice[key] = item.id; sPop();
      [...el.children].forEach(c => c.classList.remove('sel')); b.classList.add('sel'); updatePrompt(); };
    el.appendChild(b);
  });
}
function updatePrompt() {
  const f = L.byId(L.FORMS, choice.form), m = L.byId(L.MATERIALS, choice.material), a = L.byId(L.AURAS, choice.aura);
  $('promptPreview').textContent =
    '“a ' + (m ? m.label.toLowerCase() : '…') + ' ' + (f ? f.label.toLowerCase() : '…') +
    ' with ' + (a ? a.label.toLowerCase() : '…') + ', game-ready 3D relic”';
  $('forgeBtn').disabled = !(f && m && a) || forged;
}
function startShift(seed) {
  shift = L.makeShift(seed); idx = 0; coins = 0; combo = 0; bestCombo = 0; perfects = 0; energy = 3;
  show('screenOrder'); nextOrder();
  $('play').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
}
function nextOrder() {
  const order = shift[idx];
  choice = {}; forged = false; lastScore = null; gameRelic = null; gameRays = false;
  $('custName').textContent = order.customer.name + (order.finale ? ' — the Chapter Zero commission' : '');
  $('custRole').textContent = order.customer.role;
  $('custAvatar').textContent = order.customer.name.replace('The ', '').charAt(0);
  $('custReward').textContent = order.reward + ' 🪙';
  const clues = L.cluesFor(order);
  $('riddle').textContent = '“Forge me something ' + clues[0] + ', ' + clues[1] + ', and ' + clues[2] + '.”';
  buildChips('chipsForm', L.FORMS, 'form');
  buildChips('chipsMaterial', L.MATERIALS, 'material');
  buildChips('chipsAura', L.AURAS, 'aura');
  $('resultBox').classList.add('hidden');
  $('forgeStatus').textContent = 'The crucible is cold. Choose a form, a material, an aura.';
  updatePrompt(); hud(); startTimer(order.seconds);
}
function startTimer(sec) {
  clearInterval(timer); secondsLeft = sec;
  const total = sec;
  const paint = () => {
    $('hudTimer').textContent = '🌙 ' + Math.max(0, Math.ceil(secondsLeft)) + 's';
    const fill = $('timerFill');
    fill.style.width = Math.max(0, secondsLeft / total * 100) + '%';
    fill.classList.toggle('low', secondsLeft <= 10);
  };
  paint();
  timer = setInterval(() => {
    secondsLeft -= 0.25; paint();
    if (secondsLeft <= 0) { clearInterval(timer); timeUp(); }
  }, 250);
}
function timeUp() {
  if (forged) return; // already forged: delivery still allowed, no time bonus
  combo = 0; toast('🌙 ' + shift[idx].customer.name + ' left into the night. No coins.');
  sMiss(); advance();
}
const FORGE_STEPS = ['Parsing your prompt…', 'Sculpting the mesh…', 'Painting PBR materials…', 'Polishing the aura…'];
function forge() {
  if (forged) return;
  forged = true; $('forgeBtn').disabled = true; sForge();
  const order = shift[idx];
  let step = 0;
  $('forgeStatus').textContent = 'Demo Forge: ' + FORGE_STEPS[0];
  const iv = setInterval(() => {
    step++;
    if (step < FORGE_STEPS.length) { $('forgeStatus').textContent = 'Demo Forge: ' + FORGE_STEPS[step]; return; }
    clearInterval(iv);
    gameRelic = { form: choice.form, material: choice.material, aura: choice.aura };
    lastScore = L.scoreForge(order, choice, secondsLeft, combo);
    gameRays = lastScore.perfect;
    fireBurst($('gameCanvas'));
    const tick = k => lastScore.detail[k] ? '✓' : '✗';
    $('forgeStatus').textContent = 'Demo Forge relic — procedural, generated in your browser.';
    $('resultText').innerHTML =
      '<strong>' + (lastScore.perfect ? '✦ PERFECT FORGE ✦' : lastScore.hits + ' of 3 traits match') + '</strong><br>' +
      'Form ' + tick('form') + ' · Material ' + tick('material') + ' · Aura ' + tick('aura') + '<br>' +
      'Deliver for <strong>' + lastScore.coins + ' 🪙</strong>' +
      (lastScore.perfect ? ' (incl. +' + lastScore.perfectBonus + ' perfect, +' + lastScore.timeBonus + ' time, +' + lastScore.comboBonus + ' combo)' : '');
    $('reforgeBtn').disabled = energy <= 0;
    $('reforgeBtn').textContent = 'Reforge ◆ (' + energy + ' left)';
    $('resultBox').classList.remove('hidden');
    if (lastScore.perfect) sWin(); else if (lastScore.hits === 0) sMiss();
  }, reduced ? 60 : 340);
}
function deliver() {
  if (!lastScore) return;
  clearInterval(timer);
  coins += lastScore.coins;
  if (lastScore.perfect) { perfects++; combo++; bestCombo = Math.max(bestCombo, combo); }
  else combo = 0;
  toast(lastScore.perfect ? '✦ Perfect! +' + lastScore.coins + ' 🪙' : 'Delivered. +' + lastScore.coins + ' 🪙');
  advance();
}
function advance() {
  idx++; hud();
  if (idx >= shift.length) endShift(); else nextOrder();
}
function endShift() {
  clearInterval(timer); show('screenEnd'); hud();
  const rank = L.rankFor(coins, perfects);
  $('endTitle').textContent = rank.title;
  $('endStars').textContent = '★'.repeat(rank.stars) + '☆'.repeat(3 - rank.stars);
  $('endCoins').textContent = coins;
  $('endPerfect').textContent = perfects + '/8';
  $('endBest').textContent = '×' + bestCombo;
  $('endLine').textContent = perfects === 8
    ? 'A flawless night. Chapter One is already knocking on the atelier door.'
    : 'The moon sets, the crucible cools. Tomorrow the riddles change — and so does the seed.';
  saveBoard(coins, perfects, rank.title);
  sWin();
}

/* ---------- Share card PNG ---------- */
function shareCard() {
  const c = $('shareCanvas'), ctx = c.getContext('2d');
  ctx.fillStyle = '#191426'; ctx.fillRect(0, 0, 1080, 1350);
  ctx.strokeStyle = '#e8a91c'; ctx.lineWidth = 10; ctx.strokeRect(36, 36, 1008, 1278);
  const rank = L.rankFor(coins, perfects);
  drawRelic(ctx, 1080, 760, gameRelic || heroRelics[0], 900, { rays: true });
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd968';
  ctx.font = '800 64px Trebuchet MS'; ctx.fillText('FORGE OF FORMS', 540, 150);
  ctx.fillStyle = '#f6efe3'; ctx.font = '700 44px Trebuchet MS';
  ctx.fillText(rank.title, 540, 860);
  ctx.font = '800 110px Trebuchet MS'; ctx.fillStyle = '#ffd968';
  ctx.fillText(coins + ' coins', 540, 990);
  ctx.font = '700 42px Trebuchet MS'; ctx.fillStyle = '#f6efe3';
  ctx.fillText(perfects + '/8 perfect forges · best combo ×' + bestCombo, 540, 1070);
  ctx.font = '400 34px Georgia'; ctx.fillStyle = '#b7aacd';
  ctx.fillText('Read the riddle. Forge the relic.', 540, 1180);
  ctx.fillText('Chapter Zero — Tripothon S1.5 Game Jam', 540, 1240);
  const a = document.createElement('a');
  a.download = 'forge-of-forms-share.png'; a.href = c.toDataURL('image/png'); a.click();
  toast('Share card saved as PNG ⬇');
}

/* ---------- Board + gallery (local only) ---------- */
function saveBoard(c, p, title) {
  try {
    const rows = JSON.parse(localStorage.getItem('fof-board') || '[]');
    rows.push({ coins: c, perfects: p, title, date: new Date().toISOString().slice(0, 10) });
    rows.sort((a, b) => b.coins - a.coins);
    localStorage.setItem('fof-board', JSON.stringify(rows.slice(0, 5)));
  } catch (e) {}
  renderBoard();
}
function renderBoard() {
  let rows = [];
  try { rows = JSON.parse(localStorage.getItem('fof-board') || '[]'); } catch (e) {}
  $('boardList').innerHTML = rows.length
    ? rows.map(r => '<li><strong>' + r.coins + ' 🪙</strong> — ' + r.title + ' · ' + r.perfects + '/8 perfect · ' + r.date + '</li>').join('')
    : '<li class="muted">No shifts yet. The board awaits its first dawn.</li>';
}
function renderGallery() {
  let items = [];
  try { items = JSON.parse(localStorage.getItem('fof-gallery') || '[]'); } catch (e) {}
  $('gallery').innerHTML = items.map(i => '<span>' + i.rarity + ' · ' + i.name + '</span>').join('');
}
function freeForge() {
  const prompt = $('freeInput').value;
  const relic = L.relicFromPrompt(prompt);
  if (!relic) { toast('Type a prompt first — even three words can hold a relic.'); return; }
  freeRelic = relic; sForge();
  const f = L.byId(L.FORMS, relic.form), m = L.byId(L.MATERIALS, relic.material), a = L.byId(L.AURAS, relic.aura);
  $('freeName').textContent = relic.rarity + ' — ' + relic.name;
  $('freeMeta').textContent = '“' + relic.prompt + '” → ' + m.label + ' ' + f.label + ' with ' + a.label +
    ' (Demo Forge, deterministic).';
  try {
    const items = JSON.parse(localStorage.getItem('fof-gallery') || '[]');
    if (!items.some(i => i.seed === relic.seed)) {
      items.unshift({ seed: relic.seed, name: relic.name, rarity: relic.rarity });
      localStorage.setItem('fof-gallery', JSON.stringify(items.slice(0, 12)));
    }
  } catch (e) {}
  renderGallery();
}

/* ---------- Page dressing: ticker, count-up, reveal, progress, magnetic ---------- */
(function dress() {
  const items = ['🌙 The Moon Atelier is open', '⚒ 64 relic combinations', '🪙 Perfect forge = reward + time + combo',
    '◆ 3 reforges per shift', '✦ Seed of the day: ' + todaySeed, '🎮 Guest play — no sign-up',
    '🏆 Tripothon S1.5 · Chapter Zero', '✿ Read the riddle, forge the relic'];
  const html = items.map(i => '<span>' + i + '</span>').join('');
  $('tickerTrack').innerHTML = html + html;

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    e.target.querySelectorAll('[data-count]').forEach(el => {
      const target = +el.dataset.count, t0 = performance.now();
      const step = now => { const p = Math.min(1, (now - t0) / 1100);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
        if (p < 1 && !reduced) requestAnimationFrame(step); else el.textContent = target; };
      requestAnimationFrame(step);
    });
    io.unobserve(e.target);
  }), { threshold: .25 });
  document.querySelectorAll('.reveal,.stats').forEach(el => io.observe(el));

  addEventListener('scroll', () => {
    const h = document.documentElement;
    $('progress').style.transform = 'scaleX(' + (h.scrollTop / (h.scrollHeight - h.clientHeight || 1)) + ')';
  }, { passive: true });

  if (!reduced && matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.magnetic').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = 'translate(' + (e.clientX - r.left - r.width / 2) * .12 + 'px,' +
          (e.clientY - r.top - r.height / 2) * .18 + 'px)';
      });
      btn.addEventListener('pointerleave', () => btn.style.transform = '');
    });
  }
})();

/* ---------- Tripo manifest (honest asset list) ---------- */
fetch('assets/tripo/manifest.json').then(r => r.json()).then(manifest => {
  const assets = manifest.assets || [];
  $('tripoAssets').innerHTML = assets.length
    ? assets.map(a => '<li><strong>' + a.name + '</strong> — ' + a.file +
        (a.task_id ? ' · Tripo task <code>' + a.task_id + '</code>' : '') + '</li>').join('')
    : '<li class="muted">None yet — Demo Forge procedural relics only. ' +
      'Generate the six relics in <code>TRIPO-ASSETS.md</code> and they will be listed here automatically.</li>';
}).catch(() => { $('tripoAssets').innerHTML = '<li class="muted">Manifest not loaded (offline file mode). Demo Forge only.</li>'; });

/* ---------- Wire up ---------- */
$('playBtn').onclick = () => startShift(todaySeed);
$('startBtn').onclick = () => startShift(todaySeed);
$('againBtn').onclick = () => startShift(todaySeed + Math.floor(Math.random() * 90000) + 1);
$('forgeBtn').onclick = forge;
$('deliverBtn').onclick = deliver;
$('reforgeBtn').onclick = () => {
  if (energy <= 0) return;
  energy--; forged = false; lastScore = null; gameRelic = null; gameRays = false;
  $('resultBox').classList.add('hidden');
  $('forgeStatus').textContent = 'Reforge spent. ' + energy + ' left. Choose again — the riddle has not changed.';
  updatePrompt(); hud(); sPop();
};
$('shareBtn').onclick = shareCard;
$('freeBtn').onclick = freeForge;
$('freeInput').addEventListener('keydown', e => { if (e.key === 'Enter') freeForge(); });
$('soundBtn').onclick = () => { soundOn = !soundOn; $('soundBtn').setAttribute('aria-pressed', soundOn); if (soundOn) sPop(); };
$('motionBtn').onclick = () => {
  reduced = !reduced; document.body.classList.toggle('reduced', reduced);
  $('motionBtn').setAttribute('aria-pressed', reduced);
};
if (reduced) { document.body.classList.add('reduced'); $('motionBtn').setAttribute('aria-pressed', 'true'); }
hud(); renderBoard(); renderGallery();
