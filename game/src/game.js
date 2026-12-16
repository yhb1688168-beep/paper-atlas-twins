// Paper Atlas Twins — game logic: clicking, scoring, hints, keyboard cursor,
// magnifier lens, synthesised sounds and the deterministic screenshot states.
'use strict';

const W = 600, H = 520;
const cvL = document.getElementById('cvL');
const cvR = document.getElementById('cvR');
const $ = (id) => document.getElementById(id);

// Pre-render both pictures of every scene once; frames only composite + mark.
const plates = SCENES.map((scene) => [false, true].map((alt) => {
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  PAINTERS[scene.id](cv.getContext('2d'), alt);
  return cv;
}));

const state = {
  scene: 0, found: new Set(), hintsLeft: 3, hintIdx: -1, hintUntil: 0,
  score: 0, streak: 0, misses: 0, startedAt: performance.now(),
  elapsed: 0, frozen: false, won: false, muted: false,
  mouse: null, cursor: { x: 300, y: 260, on: false },
  missMark: null, completed: new Set(),
};
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// ---- sound (WebAudio, no assets) -------------------------------------------
let audio = null;
function tone(freq, t0, dur, type, gain) {
  if (state.muted) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.16, audio.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + t0 + dur);
    o.connect(g).connect(audio.destination);
    o.start(audio.currentTime + t0); o.stop(audio.currentTime + t0 + dur);
  } catch (e) { /* sound is decoration; never break the game */ }
}
const sndFind = (n) => { const base = 523 * Math.pow(2, Math.min(n, 8) / 12); tone(base, 0, .22); tone(base * 1.5, .07, .26); };
const sndMiss = () => tone(130, 0, .2, 'triangle', .2);
const sndHint = () => { tone(880, 0, .15); tone(1174, .1, .2); };
const sndWin = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .13, .34));

// ---- core play ---------------------------------------------------------------
function scene() { return SCENES[state.scene]; }

function startScene(i, keepScore) {
  state.scene = i;
  state.found = new Set();
  state.hintsLeft = 3; state.hintIdx = -1; state.misses = 0; state.streak = 0;
  state.won = false; state.missMark = null;
  if (!keepScore) state.score = 0;
  state.startedAt = performance.now() - state.elapsed * 0;
  state.elapsed = 0;
  $('winCard').classList.remove('show');
  $('sceneName').textContent = scene().name + ' — ' + scene().blurb;
  buildControls();
  setMsg('Find all ' + scene().diffs.length + ' differences. Click either picture!');
  refreshHud();
}

function setMsg(t) { $('msg').textContent = t; }

function refreshHud() {
  const total = scene().diffs.length, found = state.found.size;
  $('foundN').textContent = found;
  $('totalN').textContent = total;
  $('togoN').textContent = total - found;
  $('score').textContent = state.score;
  $('streak').textContent = '×' + state.streak;
  const pips = $('pips');
  pips.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const s = document.createElement('span');
    s.textContent = '✓';
    if (i < found) s.className = 'on';
    pips.appendChild(s);
  }
  const hb = $('hintBtn');
  if (hb) { hb.textContent = 'Hint ×' + state.hintsLeft; hb.disabled = state.hintsLeft <= 0 || state.won; }
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return m + ':' + String(s).padStart(2, '0');
}

function clickAt(x, y) {
  if (state.won) return 'won';
  const diffs = scene().diffs;
  let best = -1, bestD = 1e9;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 8 && dist < bestD) { best = i; bestD = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.streak += 1;
    const gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    if (state.hintIdx === best) state.hintIdx = -1;
    sndFind(state.found.size);
    setMsg('✓ ' + diffs[best].label + '  (+' + gained + ')');
    refreshHud();
    if (state.found.size === diffs.length) winScene();
    return 'found:' + best;
  }
  state.misses += 1;
  state.streak = 0;
  state.score = Math.max(0, state.score - 30);
  state.missMark = { x, y, until: performance.now() + 650 };
  sndMiss();
  setMsg('✗ Nothing different there. (−30)');
  refreshHud();
  return 'miss';
}

function useHint() {
  if (state.hintsLeft <= 0 || state.won) return;
  const left = scene().diffs.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!left.length) return;
  state.hintIdx = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = performance.now() + 2600;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  sndHint();
  setMsg('Look inside the pulsing gold ring… (−50)');
  refreshHud();
}

function gradeFor(sec, par) {
  if (sec <= par * 0.75 && state.misses <= 2) return ['S', '★★★'];
  if (sec <= par) return ['A', '★★★'];
  if (sec <= par * 1.6) return ['B', '★★☆'];
  return ['C', '★☆☆'];
}

function winScene() {
  state.won = true;
  state.completed.add(state.scene);
  const sec = Math.round(state.elapsed);
  const bonus = Math.max(0, (scene().par - sec) * 2);
  state.score += bonus;
  const [grade, stars] = gradeFor(sec, scene().par);
  $('winTitle').textContent = scene().name.split('·')[1].trim() + ' complete!';
  $('winGrade').textContent = grade;
  $('winStars').textContent = stars;
  $('winText').textContent =
    'All ' + scene().diffs.length + ' differences in ' + fmtTime(sec) +
    ' (par ' + fmtTime(scene().par) + ') · ' + state.misses + ' misses · score ' + state.score +
    (bonus ? ' incl. +' + bonus + ' speed bonus' : '');
  $('nextBtn').textContent = state.scene < SCENES.length - 1 ? 'Next scene →' : 'Play again ↺';
  $('winCard').classList.add('show');
  sndWin();
  buildControls();
  refreshHud();
}

// ---- controls ------------------------------------------------------------------
function buildControls() {
  const bar = $('controls');
  bar.innerHTML = '';
  const shortNames = ['1 · Farm', '2 · Reef', '3 · Alpine', '4 · Oasis'];
  SCENES.forEach((s, i) => {
    const b = document.createElement('button');
    b.textContent = shortNames[i] + (state.completed.has(i) ? ' ✓' : '');
    b.title = s.name;
    if (i === state.scene) b.className = 'active';
    else if (state.completed.has(i)) b.className = 'done';
    b.onclick = () => startScene(i, true);
    bar.appendChild(b);
  });
  const hint = document.createElement('button');
  hint.id = 'hintBtn';
  hint.onclick = useHint;
  bar.appendChild(hint);
  const restart = document.createElement('button');
  restart.textContent = '↺ Restart';
  restart.onclick = () => startScene(state.scene, true);
  bar.appendChild(restart);
  const mute = document.createElement('button');
  mute.textContent = state.muted ? 'Sound: off' : 'Sound: on';
  mute.onclick = () => { state.muted = !state.muted; buildControls(); refreshHud(); };
  bar.appendChild(mute);
  const msg = document.createElement('div');
  msg.id = 'msg';
  bar.appendChild(msg);
  refreshHud();
}
$('nextBtn').onclick = () => startScene((state.scene + 1) % SCENES.length, true);

// ---- input ----------------------------------------------------------------------
function toSceneCoords(cv, ev) {
  const r = cv.getBoundingClientRect();
  return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height };
}
for (const cv of [cvL, cvR]) {
  cv.addEventListener('click', (ev) => { const p = toSceneCoords(cv, ev); clickAt(p.x, p.y); });
  cv.addEventListener('mousemove', (ev) => { state.mouse = toSceneCoords(cv, ev); });
  cv.addEventListener('mouseleave', () => { state.mouse = null; });
}
document.addEventListener('keydown', (ev) => {
  const step = ev.shiftKey ? 26 : 11;
  const k = ev.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) ev.preventDefault();
  if (k === 'arrowleft' || k === 'a') state.cursor.x -= step;
  else if (k === 'arrowright' || k === 'd') state.cursor.x += step;
  else if (k === 'arrowup' || k === 'w') state.cursor.y -= step;
  else if (k === 'arrowdown' || k === 's') state.cursor.y += step;
  else if (k === 'enter' || k === ' ') { clickAt(state.cursor.x, state.cursor.y); return; }
  else if (k === 'h') { useHint(); return; }
  else return;
  state.cursor.x = Math.max(6, Math.min(W - 6, state.cursor.x));
  state.cursor.y = Math.max(6, Math.min(H - 6, state.cursor.y));
  state.cursor.on = true;
});

// ---- rendering --------------------------------------------------------------------
function drawPanel(cv, alt, now) {
  const c = cv.getContext('2d');
  const shake = state.missMark && now < state.missMark.until
    ? Math.sin(now / 28) * 3 : 0;
  c.save();
  c.translate(shake, 0);
  c.drawImage(plates[state.scene][alt ? 1 : 0], 0, 0);
  const diffs = scene().diffs;
  // found rings, numbered, on both pictures
  let n = 0;
  diffs.forEach((d, i) => {
    if (!state.found.has(i)) return;
    n += 1;
    c.strokeStyle = '#17c964'; c.lineWidth = 5;
    c.beginPath(); c.arc(d.x, d.y, d.r, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2;
    c.beginPath(); c.arc(d.x, d.y, d.r + 4, 0, 7); c.stroke();
    const bx = d.x + d.r * 0.72, by = d.y - d.r * 0.72;
    c.fillStyle = '#17c964'; c.beginPath(); c.arc(bx, by, 13, 0, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.beginPath(); c.arc(bx, by, 13, 0, 7); c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 15px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(n), bx, by + 1);
  });
  // hint ring
  if (state.hintIdx >= 0 && (state.frozen || now < state.hintUntil)) {
    const d = diffs[state.hintIdx];
    const pulse = 1 + Math.sin(now / 160) * 0.14;
    c.strokeStyle = '#ffd23f'; c.lineWidth = 6;
    c.setLineDash([12, 8]);
    c.beginPath(); c.arc(d.x, d.y, (d.r + 16) * pulse, 0, 7); c.stroke();
    c.setLineDash([]);
    c.fillStyle = '#ffd23f'; c.font = 'bold 26px Georgia, serif';
    c.textAlign = 'center'; c.fillText('?', d.x, d.y - (d.r + 30) * pulse);
  }
  // miss X
  if (state.missMark && now < state.missMark.until) {
    const { x, y } = state.missMark;
    c.strokeStyle = '#e63946'; c.lineWidth = 7; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - 16, y - 16); c.lineTo(x + 16, y + 16);
    c.moveTo(x + 16, y - 16); c.lineTo(x - 16, y + 16);
    c.stroke();
  }
  // keyboard cursor, mirrored on both pictures
  if (state.cursor.on) {
    const { x, y } = state.cursor;
    c.strokeStyle = '#2e2a4f'; c.lineWidth = 3.5;
    c.beginPath(); c.arc(x, y, 17, 0, 7); c.stroke();
    c.strokeStyle = '#ffd23f'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, 20, 0, 7); c.stroke();
    c.fillStyle = '#e63946'; c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill();
  }
  // magnifier lens follows the mouse, mirrored on both pictures
  if (state.mouse && !state.won) {
    const { x, y } = state.mouse, R = 62, zoom = 1.9;
    c.save();
    c.beginPath(); c.arc(x, y, R, 0, 7); c.clip();
    c.drawImage(plates[state.scene][alt ? 1 : 0],
      x - R / zoom, y - R / zoom, 2 * R / zoom, 2 * R / zoom,
      x - R, y - R, 2 * R, 2 * R);
    c.restore();
    c.strokeStyle = '#2e2a4f'; c.lineWidth = 5;
    c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke();
    c.strokeStyle = '#ffd23f'; c.lineWidth = 2;
    c.beginPath(); c.arc(x, y, R + 4, 0, 7); c.stroke();
    c.strokeStyle = 'rgba(230,57,70,.85)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x - 10, y); c.lineTo(x + 10, y);
    c.moveTo(x, y - 10); c.lineTo(x, y + 10);
    c.stroke();
  }
  c.restore();
}

function frame(now) {
  if (!state.frozen && !state.won) state.elapsed = (now - state.startedAt) / 1000;
  $('clock').textContent = fmtTime(state.elapsed) + ' / ' + fmtTime(scene().par);
  drawPanel(cvL, false, now);
  drawPanel(cvR, true, now);
  requestAnimationFrame(frame);
}

// ---- deterministic screenshot states ---------------------------------------------
function applyShot(name) {
  state.frozen = true;
  const setup = {
    cover:  { scene: 0, found: [0, 2, 4, 7], hint: 8, score: 475, streak: 4, elapsed: 47, hints: 2,
              msg: '✓ the tallest sunflower is gone  (+175)' },
    reef:   { scene: 1, found: [0, 4, 5], hint: -1, score: 350, streak: 3, elapsed: 63, hints: 3,
              mouse: { x: 318, y: 318 }, msg: 'The lens follows your mouse on both pictures.' },
    alpine: { scene: 2, found: [0, 2, 3, 5, 6, 8], hint: 1, score: 825, streak: 6, elapsed: 88, hints: 1,
              msg: '✓ the moon came out  (+225)' },
    win:    { scene: 3, found: [0, 1, 2, 3, 4, 5, 6, 7, 8], hint: -1, score: 0, streak: 9,
              elapsed: 96, hints: 2, msg: 'Every difference found!' },
  }[name];
  if (!setup) return;
  startScene(setup.scene, false);
  state.frozen = true;
  setup.found.forEach((i) => state.found.add(i));
  state.hintIdx = setup.hint;
  state.hintsLeft = setup.hints;
  state.score = setup.score;
  state.streak = setup.streak;
  state.elapsed = setup.elapsed;
  if (setup.mouse) state.mouse = setup.mouse;
  setMsg(setup.msg);
  refreshHud();
  if (name === 'win') {
    state.score = 1150;
    winScene();
    setMsg(setup.msg);
  }
}

startScene(0, false);
if (shot) applyShot(shot);
requestAnimationFrame(frame);

// Verification handle for headless tests.
window.__spot = {
  scenes: SCENES.map((s) => ({ id: s.id, name: s.name, diffs: s.diffs })),
  state, clickAt, startScene, useHint,
};
