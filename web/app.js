// Orbit Lagos — a spatial atlas of Lagos, Nigeria.
// Web build of the PICO Space Program entry (Android track).
// Runs in any modern browser with WebGL. No headset, no build step, no keys.
import * as THREE from 'three';

const $ = (id) => document.getElementById(id);
const MAX_PINNED = 3;
const state = {
  data: null,
  selected: null,
  pinned: [],          // landmark ids pinned as floating windows
  filter: 'All',
  tour: null,          // { index, phase }
  orbit: { theta: 0.6, phi: 1.15, radius: 11, target: new THREE.Vector3(0, 1.4, 0) },
  orbitGoal: { theta: 0.6, phi: 1.15, radius: 11 },
  dragging: false,
  apiKey: '',
  apiModel: 'gpt-4o-mini',
};

let renderer, scene, camera, raycaster, pointer;
let panelGroup, pinnedGroup, starField;
const panelMeshes = new Map();   // landmark id -> Mesh
const pinnedMeshes = new Map();  // landmark id -> Mesh
const clock = new THREE.Clock();

// ---------- boot ----------
async function boot() {
  try {
    const res = await fetch('data/landmarks.json');
    state.data = await res.json();
  } catch (e) {
    fail('Could not load data/landmarks.json — serve the web/ folder over HTTP (see README).');
    return;
  }
  try {
    initThree();
  } catch (e) {
    fail('WebGL failed to start: ' + e.message);
    return;
  }
  buildScene();
  bindUI();
  startClock();
  $('loading').classList.add('hidden');
  greetAda();
  animate();
}

function fail(msg) {
  $('loading').classList.add('hidden');
  const f = $('fatal');
  f.classList.remove('hidden');
  f.querySelector('p').textContent = msg;
}

// ---------- three.js scene ----------
function initThree() {
  const container = $('scene-container');
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  container.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x05070f);
  scene.fog = new THREE.Fog(0x05070f, 18, 42);

  camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);

  // Lights
  scene.add(new THREE.AmbientLight(0x8899ff, 0.7));
  const key = new THREE.DirectionalLight(0xffd9a0, 1.4);
  key.position.set(6, 12, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x4dd8ff, 0.6);
  rim.position.set(-8, 4, -6);
  scene.add(rim);

  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();

  panelGroup = new THREE.Group();
  pinnedGroup = new THREE.Group();
  scene.add(panelGroup, pinnedGroup);

  bindPointer(renderer.domElement);
  window.addEventListener('resize', onResize);
}

function buildScene() {
  // Starfield
  const starGeo = new THREE.BufferGeometry();
  const starCount = 900;
  const pos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 26 + Math.random() * 22;
    const t = Math.random() * Math.PI * 2;
    const p = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(p) * Math.cos(t);
    pos[i * 3 + 1] = Math.abs(r * Math.cos(p)) * 0.9 + 0.5;
    pos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  starField = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xcdd8ff, size: 0.09 }));
  scene.add(starField);

  // Ground: glowing grid disc (the "lagoon floor" of the space)
  const grid = new THREE.GridHelper(30, 30, 0x2a4d8f, 0x16233d);
  grid.position.y = -0.6;
  grid.material.transparent = true;
  grid.material.opacity = 0.55;
  scene.add(grid);
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(15, 48),
    new THREE.MeshBasicMaterial({ color: 0x0a1024, transparent: true, opacity: 0.85 })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = -0.61;
  scene.add(disc);

  // Central hub: a glowing ring + "LAGOS" beacon
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.6, 0.05, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0xffb347 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.1;
  ring.name = 'hub-ring';
  scene.add(ring);
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 3.4, 12),
    new THREE.MeshBasicMaterial({ color: 0x4dd8ff, transparent: true, opacity: 0.7 })
  );
  beacon.position.y = 1.7;
  scene.add(beacon);

  // Landmark panels arranged in a ring
  const n = state.data.landmarks.length;
  state.data.landmarks.forEach((lm, i) => {
    const angle = (i / n) * Math.PI * 2;
    const mesh = makePanel(lm);
    const R = 7.2;
    mesh.position.set(Math.cos(angle) * R, 1.9 + Math.sin(i * 2.3) * 0.5, Math.sin(angle) * R);
    mesh.userData = { id: lm.id, baseY: mesh.position.y, phase: i * 0.9, angle };
    mesh.lookAt(0, mesh.position.y, 0);
    panelGroup.add(mesh);
    panelMeshes.set(lm.id, mesh);
  });
}

// Draw a landmark card onto a canvas, use it as the panel texture.
function makePanel(lm) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 640;
  const g = c.getContext('2d');
  const hue = lm.hue;

  // Sky gradient
  const sky = g.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, `hsl(${hue}, 55%, 22%)`);
  sky.addColorStop(0.62, `hsl(${hue}, 60%, 38%)`);
  sky.addColorStop(1, `hsl(${hue}, 65%, 55%)`);
  g.fillStyle = sky;
  g.fillRect(0, 0, 512, 640);

  // Sun / moon
  g.fillStyle = 'rgba(255, 236, 180, 0.9)';
  g.beginPath(); g.arc(400, 110, 42, 0, Math.PI * 2); g.fill();

  // Skyline silhouette (deterministic per landmark from its id)
  let seed = 0;
  for (const ch of lm.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  g.fillStyle = `hsl(${hue}, 45%, 14%)`;
  let x = 0;
  while (x < 512) {
    const w = 34 + rnd() * 60;
    const h = 90 + rnd() * 190;
    g.fillRect(x, 470 - h, w, h + 170);
    // windows
    g.fillStyle = 'rgba(255, 220, 130, 0.75)';
    for (let wy = 470 - h + 14; wy < 440; wy += 26) {
      for (let wx = x + 8; wx < x + w - 10; wx += 20) {
        if (rnd() > 0.45) g.fillRect(wx, wy, 8, 11);
      }
    }
    g.fillStyle = `hsl(${hue}, 45%, 14%)`;
    x += w + 6;
  }
  // Lagoon band
  g.fillStyle = `hsl(${hue + 20}, 60%, 30%)`;
  g.fillRect(0, 470, 512, 170);

  // Text
  g.fillStyle = '#fff';
  g.font = '700 13px system-ui, sans-serif';
  g.fillText(lm.category.toUpperCase() + '  ·  ' + lm.area.toUpperCase(), 28, 520);
  g.font = '700 40px system-ui, sans-serif';
  wrapText(g, lm.name, 28, 566, 456, 44);
  g.font = '400 15px system-ui, sans-serif';
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.fillText('Tap to open', 28, 614);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.25), mat);
  mesh.name = 'panel:' + lm.id;
  return mesh;
}

function wrapText(g, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (g.measureText(test).width > maxWidth && line) {
      g.fillText(line, x, yy);
      line = word;
      yy += lineHeight;
    } else {
      line = test;
    }
  }
  g.fillText(line, x, yy);
}

// ---------- interaction: orbit, zoom, pick ----------
function bindPointer(el) {
  let lastX = 0, lastY = 0, moved = 0;
  let pinchD = 0;

  el.addEventListener('pointerdown', (e) => {
    state.dragging = true; moved = 0;
    lastX = e.clientX; lastY = e.clientY;
    el.setPointerCapture(e.pointerId);
    stopTour();
  });
  el.addEventListener('pointermove', (e) => {
    if (!state.dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    moved += Math.abs(dx) + Math.abs(dy);
    lastX = e.clientX; lastY = e.clientY;
    state.orbitGoal.theta -= dx * 0.005;
    state.orbitGoal.phi = clamp(state.orbitGoal.phi - dy * 0.004, 0.35, 1.45);
  });
  const end = (e) => {
    state.dragging = false;
    if (moved < 6) pickAt(e.clientX, e.clientY);
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', () => { state.dragging = false; });

  el.addEventListener('wheel', (e) => {
    e.preventDefault();
    state.orbitGoal.radius = clamp(state.orbitGoal.radius + e.deltaY * 0.01, 4.5, 18);
  }, { passive: false });

  el.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX,
                           e.touches[0].clientY - e.touches[1].clientY);
      if (pinchD) state.orbitGoal.radius = clamp(state.orbitGoal.radius - (d - pinchD) * 0.02, 4.5, 18);
      pinchD = d;
    }
  }, { passive: true });
  el.addEventListener('touchend', () => { pinchD = 0; });
}

function pickAt(x, y) {
  pointer.x = (x / window.innerWidth) * 2 - 1;
  pointer.y = -(y / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([...panelGroup.children, ...pinnedGroup.children], false);
  if (hits.length) {
    const id = hits[0].object.userData.id;
    openDetail(id);
  }
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- camera animation loop ----------
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // Ease orbit toward goal
  const o = state.orbit, g = state.orbitGoal;
  o.theta += (g.theta - o.theta) * Math.min(1, dt * 6);
  o.phi += (g.phi - o.phi) * Math.min(1, dt * 6);
  o.radius += (g.radius - o.radius) * Math.min(1, dt * 6);

  // Tour mode drives the goal
  if (state.tour) stepTour(dt);

  camera.position.set(
    o.target.x + o.radius * Math.sin(o.phi) * Math.sin(o.theta),
    o.target.y + o.radius * Math.cos(o.phi),
    o.target.z + o.radius * Math.sin(o.phi) * Math.cos(o.theta)
  );
  camera.lookAt(o.target);

  // Gentle bobbing + slow drift of panels
  for (const mesh of panelGroup.children) {
    mesh.position.y = mesh.userData.baseY + Math.sin(t * 0.8 + mesh.userData.phase) * 0.12;
    mesh.lookAt(camera.position.x, mesh.position.y, camera.position.z);
  }
  for (const mesh of pinnedGroup.children) {
    mesh.lookAt(camera.position.x, mesh.position.y, camera.position.z);
  }
  const hub = scene.getObjectByName('hub-ring');
  if (hub) hub.rotation.z = t * 0.25;
  if (starField) starField.rotation.y = t * 0.005;

  renderer.render(scene, camera);
}

// ---------- detail panel ----------
function openDetail(id) {
  const lm = state.data.landmarks.find((l) => l.id === id);
  if (!lm) return;
  state.selected = id;
  $('detail-cat').textContent = lm.category + ' · ' + lm.area;
  $('detail-name').textContent = lm.name;
  $('detail-meta').textContent = (lm.year !== '—' ? 'Est. ' + lm.year + '  ·  ' : '') + 'Lagos, Nigeria';
  $('detail-blurb').textContent = lm.blurb;
  $('detail-facts').innerHTML = lm.facts.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
  const pinBtn = $('btn-pin');
  pinBtn.disabled = state.pinned.includes(id) || state.pinned.length >= MAX_PINNED;
  pinBtn.textContent = state.pinned.includes(id) ? '✓ Pinned in space' : '📌 Pin as floating window';
  $('detail').classList.remove('hidden');
  focusPanel(id);
}

function closeDetail() {
  $('detail').classList.add('hidden');
  state.selected = null;
}

function focusPanel(id) {
  const mesh = panelMeshes.get(id);
  if (!mesh) return;
  const angle = mesh.userData.angle;
  // Move the camera to face this panel from outside the ring
  state.orbitGoal.theta = angle + Math.PI; // camera on the opposite side, looking in
  state.orbitGoal.radius = 9.5;
  state.orbitGoal.phi = 1.25;
}

// ---------- pinned floating windows (multi-window spatial layout) ----------
function pinSelected() {
  const id = state.selected;
  if (!id || state.pinned.includes(id) || state.pinned.length >= MAX_PINNED) return;
  const lm = state.data.landmarks.find((l) => l.id === id);
  const mesh = makePinnedWindow(lm);
  const slot = state.pinned.length;
  mesh.position.set(-3.4 + slot * 3.4, 3.6, -4.5);
  mesh.userData = { id, slot };
  pinnedGroup.add(mesh);
  pinnedMeshes.set(id, mesh);
  state.pinned.push(id);
  updatePinnedBar();
  openDetail(id); // refresh pin button state
}

function makePinnedWindow(lm) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 340;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(13, 18, 38, 0.96)';
  g.fillRect(0, 0, 512, 340);
  g.strokeStyle = `hsl(${lm.hue}, 80%, 60%)`;
  g.lineWidth = 6;
  g.strokeRect(3, 3, 506, 334);
  g.fillStyle = `hsl(${lm.hue}, 80%, 65%)`;
  g.font = '700 13px system-ui, sans-serif';
  g.fillText(lm.category.toUpperCase() + '  ·  PINNED WINDOW', 24, 40);
  g.fillStyle = '#fff';
  g.font = '700 30px system-ui, sans-serif';
  wrapText(g, lm.name, 24, 82, 464, 34);
  g.font = '400 16px system-ui, sans-serif';
  g.fillStyle = 'rgba(255,255,255,0.85)';
  wrapText(g, lm.facts[0], 24, 132, 464, 24);
  g.fillStyle = 'rgba(255,255,255,0.6)';
  g.font = '400 13px system-ui, sans-serif';
  g.fillText('Click the panel to open · Unpin all clears the space', 24, 312);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.9, 1.93),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, transparent: true })
  );
  mesh.name = 'pinned:' + lm.id;
  return mesh;
}

function unpinAll() {
  for (const mesh of [...pinnedGroup.children]) {
    pinnedGroup.remove(mesh);
    mesh.material.map?.dispose();
    mesh.material.dispose();
    mesh.geometry.dispose();
  }
  pinnedMeshes.clear();
  state.pinned = [];
  updatePinnedBar();
  if (state.selected) openDetail(state.selected);
}

function updatePinnedBar() {
  const bar = $('pinned-bar');
  if (state.pinned.length === 0) {
    bar.classList.add('hidden');
  } else {
    bar.classList.remove('hidden');
    $('pinned-count').textContent = `${state.pinned.length} pinned window${state.pinned.length > 1 ? 's' : ''} (max ${MAX_PINNED})`;
  }
}

// ---------- guided tour ----------
function startTour() {
  const visible = visibleLandmarks();
  if (!visible.length) return;
  state.tour = { list: visible.map((l) => l.id), index: 0, timer: 0 };
  $('btn-tour').textContent = '■ Stop tour';
  openDetail(visible[0].id);
}
function stopTour() {
  if (!state.tour) return;
  state.tour = null;
  $('btn-tour').textContent = '▶ Guided tour';
}
function stepTour(dt) {
  const tour = state.tour;
  tour.timer += dt;
  if (tour.timer < 5) return; // dwell 5s per stop
  tour.timer = 0;
  tour.index = (tour.index + 1) % tour.list.length;
  openDetail(tour.list[tour.index]);
}

// ---------- filters ----------
function visibleLandmarks() {
  return state.data.landmarks.filter((l) => state.filter === 'All' || l.category === state.filter);
}
function applyFilter(cat) {
  state.filter = cat;
  document.querySelectorAll('#filters button').forEach((b) =>
    b.classList.toggle('active', b.dataset.cat === cat));
  for (const lm of state.data.landmarks) {
    const mesh = panelMeshes.get(lm.id);
    const show = cat === 'All' || lm.category === cat;
    mesh.visible = show;
    if (!show && state.selected === lm.id) closeDetail();
  }
}

// ---------- Ada, the AI guide ----------
function greetAda() {
  addMsg('ada', `<b>Ada:</b> ${escapeHtml(state.data.guide.intro)}`);
}

function addMsg(who, html) {
  const log = $('guide-log');
  const div = document.createElement('div');
  div.className = 'msg ' + who;
  div.innerHTML = html;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

async function askAda(q) {
  const question = q.trim();
  if (!question) return;
  addMsg('user', escapeHtml(question));
  addMsg('ada', '<b>Ada:</b> thinking…');
  const log = $('guide-log');
  const thinking = log.lastElementChild;

  let answer;
  if (state.apiKey) {
    answer = await askFrontier(question);
  } else {
    answer = answerLocal(question);
  }
  thinking.innerHTML = '<b>Ada:</b> ' + answer;
  log.scrollTop = log.scrollHeight;
}

function answerLocal(q) {
  const s = q.toLowerCase();
  const g = state.data.guide;
  if (g.greeting.some((w) => s.startsWith(w) || s === w)) return g.intro;
  if (/best|recommend|must.see|top|favourite|favorite/.test(s)) return escapeHtml(g.best);
  if (/food|eat|jollof|suya|restaurant|amala/.test(s)) return escapeHtml(g.food);
  if (/get around|transport|traffic|danfo|taxi|bus|move/.test(s)) return escapeHtml(g.gettingAround);
  if (/lagos|nigeria|city/.test(s) && s.length < 40)
    return 'Lagos is Nigeria’s largest city and Africa’s biggest — over 20 million people, built around a lagoon, and the beating heart of Nigerian music, film and tech. Pick a floating panel to start exploring.';
  for (const lm of state.data.landmarks) {
    if (lm.ask.some((k) => s.includes(k)) || s.includes(lm.name.toLowerCase())) {
      return `<b>${escapeHtml(lm.name)}</b> — ${escapeHtml(lm.blurb)}<br><br>• ${escapeHtml(lm.facts[0])}<br>• ${escapeHtml(lm.facts[1])}`;
    }
  }
  return escapeHtml(g.fallback);
}

async function askFrontier(q) {
  // OpenAI-compatible chat completions. Key is held in memory only, never stored.
  const context = state.data.landmarks.map(
    (l) => `${l.name} (${l.category}, ${l.area}): ${l.blurb} ${l.facts.join(' ')}`
  ).join('\n');
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + state.apiKey,
      },
      body: JSON.stringify({
        model: state.apiModel || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are Ada, a friendly tour guide inside Orbit Lagos, a spatial atlas app. Answer briefly (under 90 words) using only this atlas:\n' + context },
          { role: 'user', content: q },
        ],
        max_tokens: 220,
      }),
    });
    if (!res.ok) return 'The frontier model call failed (' + res.status + ') — check the key in Settings, or clear it to use my built-in answers.';
    const json = await res.json();
    return escapeHtml(json.choices?.[0]?.message?.content?.trim() || 'No answer came back.');
  } catch (e) {
    return 'Could not reach the model (' + escapeHtml(e.message) + '). I can still answer from the atlas if you clear the key.';
  }
}

// ---------- Lagos clock ----------
function startClock() {
  const tick = () => {
    try {
      const now = new Date().toLocaleTimeString('en-GB', {
        timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit',
      });
      $('clock').textContent = 'Lagos — ' + now + ' WAT';
    } catch { /* timezone unsupported */ }
  };
  tick();
  setInterval(tick, 20000);
}

// ---------- UI wiring ----------
function bindUI() {
  document.querySelectorAll('#filters button').forEach((b) =>
    b.addEventListener('click', () => applyFilter(b.dataset.cat)));

  $('btn-tour').addEventListener('click', () => (state.tour ? stopTour() : startTour()));
  $('btn-reset').addEventListener('click', () => {
    stopTour();
    Object.assign(state.orbitGoal, { theta: 0.6, phi: 1.15, radius: 11 });
    closeDetail();
  });
  $('btn-help').addEventListener('click', () => $('help').classList.remove('hidden'));
  $('help-close').addEventListener('click', () => $('help').classList.add('hidden'));
  $('help').addEventListener('click', (e) => { if (e.target.id === 'help') $('help').classList.add('hidden'); });

  $('detail-close').addEventListener('click', closeDetail);
  $('btn-pin').addEventListener('click', pinSelected);
  $('btn-ask').addEventListener('click', () => {
    const lm = state.data.landmarks.find((l) => l.id === state.selected);
    if (!lm) return;
    toggleGuide(true);
    askAda('Tell me about ' + lm.name);
  });
  $('btn-unpin-all').addEventListener('click', unpinAll);

  $('guide-toggle').addEventListener('click', () => toggleGuide());
  $('guide-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('guide-input');
    askAda(input.value);
    input.value = '';
  });
  $('api-key').addEventListener('input', (e) => { state.apiKey = e.target.value.trim(); });
  $('api-model').addEventListener('input', (e) => { state.apiModel = e.target.value.trim(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeDetail(); $('help').classList.add('hidden'); }
  });
}

function toggleGuide(forceOpen) {
  const body = $('guide-body');
  const open = forceOpen === true ? true : body.classList.contains('hidden');
  body.classList.toggle('hidden', !open);
  $('guide-toggle').setAttribute('aria-expanded', String(open));
  $('guide-chevron').textContent = open ? '▼' : '▲';
  if (open) $('guide-input').focus();
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

boot();
