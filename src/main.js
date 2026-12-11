// HORRROR — Дом на холме. Хоррор от первого лица.
// Управление: WASD + мышь, Shift — бег, C — красться, F — фонарь, E — действие, Esc — пауза.

import * as THREE from 'three';
import { buildWorld, updateTV } from './world.js';
import { HorrorAudio } from './audio.js';

const canvas = document.getElementById('game-canvas');
const $ = (id) => document.getElementById(id);

// ---------- состояние ----------
const GameState = { MENU: 'menu', PLAYING: 'playing', PAUSED: 'paused', DEAD: 'dead', WIN: 'win' };
let state = GameState.MENU;
let quality = 'high';
const defaults = { quality: 'high', brightness: 1.2, volume: .55, music: .35, sensitivity: .0022, fov: 72 };
let settings = { ...defaults };
try { settings = { ...settings, ...JSON.parse(localStorage.getItem('horrror-settings') || '{}') }; } catch { /* defaults */ }
let settingsReturn = 'menu';
let awakenTimer = -1;
const story = [
  'Запись 1. Мама заколотила окна северного крыла. Говорит, папа вернётся, когда дом забудет его голос.',
  'Запись 2. Ночью из ванной слышно, как кто-то считает шаги. Я закрыла дверь, но счёт продолжился внутри.',
  'Запись 3. Отец нашёл под домом старый архив. На фотографиях людей нет лиц — кроме его собственного.',
  'Запись 4. Существо не любит свет, но любит звук. Я оставила радио в гостиной и успела спрятаться.',
  'Запись 5. Ключа от парадной двери больше нет. Мама спрятала механизм: он узнаёт все страницы вместе.',
  'Запись 6. В библиотеке я нашла имя: Хранитель. Когда-то он охранял этот дом, теперь дом охраняет его.',
  'Запись 7. Архив сгорел не случайно. Отец запер Хранителя здесь, пожертвовав собственной тенью.',
  'Запись 8. Если ты читаешь это, я уже ушла через старый ход. Прости. Собери страницы и уходи до рассвета.'
];

const player = {
  pos: new THREE.Vector3(0, 0, 6.2),
  vel: new THREE.Vector3(),
  yaw: 0, // смотрим на север (в дом)
  pitch: 0,
  radius: 0.35,
  eyeH: 1.65,
  stamina: 100,
  sanity: 100,
  battery: 100,
  flashlightOn: true,
  crouch: false,
  moving: false,
  running: false,
  bobPhase: 0,
  stepTimer: 0,
};

const monster = {
  pos: new THREE.Vector3(8, 0, 6.5),
  speed: 0,
  mode: 'dormant', // dormant | patrol | hunt | stalk
  waypointIdx: 0,
  loseTimer: 0,
  stalkTimer: 0,
  active: false,
  enraged: false,
  sway: 0,
};

let pagesTaken = 0;
let doorUnlocked = false;
let elapsed = 0;
let whisperTimer = 0;
let heartbeatLevel = 0;

// ---------- three ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02030a);
scene.fog = new THREE.FogExp2(0x05060a, 0.055);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 120);
camera.rotation.order = 'YXZ';

const world = buildWorld(scene, quality);
const audio = new HorrorAudio();

// фонарь
const flashlight = new THREE.SpotLight(0xfff2d0, 60, 26, 0.42, 0.45, 1.6);
flashlight.castShadow = quality === 'high';
flashlight.shadow.mapSize.set(1024, 1024);
flashlight.shadow.bias = -0.0004;
scene.add(flashlight);
scene.add(flashlight.target);

// ---------- ввод ----------
const keys = {};
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'KeyJ' && state === GameState.PLAYING) { openJournal(); return; }
  if (e.code === 'KeyM' && state === GameState.PLAYING) { openMap(); return; }
  if (e.code === 'KeyF' && state === GameState.PLAYING) {
    player.flashlightOn = !player.flashlightOn;
    audio.creak();
  }
  if (e.code === 'KeyE' && state === GameState.PLAYING) tryInteract();
  if (e.code === 'KeyC' && state === GameState.PLAYING) player.crouch = !player.crouch;
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

let pointerLocked = false;
canvas.addEventListener('click', () => {
  if (state === GameState.PLAYING && !pointerLocked) canvas.requestPointerLock();
});
document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === canvas;
  if (!pointerLocked && state === GameState.PLAYING) pauseGame();
});
document.addEventListener('mousemove', (e) => {
  if (!pointerLocked || state !== GameState.PLAYING) return;
  const sens = settings.sensitivity;
  player.yaw -= e.movementX * sens;
  player.pitch -= e.movementY * sens;
  player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch));
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- коллизии ----------
function collide(pos, radius) {
  for (const c of world.colliders) {
    if (c.disabled) continue;
    const nx = Math.max(c.minX, Math.min(pos.x, c.maxX));
    const nz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
    const dx = pos.x - nx, dz = pos.z - nz;
    const d2 = dx * dx + dz * dz;
    if (d2 < radius * radius) {
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2);
        pos.x = nx + (dx / d) * radius;
        pos.z = nz + (dz / d) * radius;
      } else {
        // внутри бокса — выталкиваем по минимальной оси
        const left = Math.abs(pos.x - c.minX), right = Math.abs(c.maxX - pos.x);
        const top = Math.abs(pos.z - c.minZ), bot = Math.abs(c.maxZ - pos.z);
        const m = Math.min(left, right, top, bot);
        if (m === left) pos.x = c.minX - radius;
        else if (m === right) pos.x = c.maxX + radius;
        else if (m === top) pos.z = c.minZ - radius;
        else pos.z = c.maxZ + radius;
      }
    }
  }
  // границы дома
  pos.x = Math.max(-10.6, Math.min(10.6, pos.x));
  pos.z = Math.max(-15.6, Math.min(7.6, pos.z));
}

// прямая видимость (2D, отрезок vs AABB)
function hasLOS(a, b) {
  for (const c of world.colliders) {
    if (!c.disabled && segmentHitsAABB(a, b, c)) return false;
  }
  return true;
}
function segmentHitsAABB(a, b, c) {
  // slab method
  const dx = b.x - a.x, dz = b.z - a.z;
  let tmin = 0, tmax = 1;
  if (Math.abs(dx) < 1e-8) {
    if (a.x < c.minX || a.x > c.maxX) return false;
  } else {
    let t1 = (c.minX - a.x) / dx, t2 = (c.maxX - a.x) / dx;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  if (Math.abs(dz) < 1e-8) {
    if (a.z < c.minZ || a.z > c.maxZ) return false;
  } else {
    let t1 = (c.minZ - a.z) / dz, t2 = (c.maxZ - a.z) / dz;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  return true;
}

// ---------- взаимодействие ----------
function nearestInteractable() {
  let best = null, bestD = Infinity;
  for (const it of world.interactables) {
    if (it.pageIndex !== undefined && world.pages[it.pageIndex].taken) continue;
    const d = player.pos.distanceTo(it.pos);
    if (d < it.radius && d < bestD) { best = it; bestD = d; }
  }
  return best;
}

function tryInteract() {
  const it = nearestInteractable();
  if (!it) return;
  if (it.id === 'door') {
    const door = it.door;
    if (door.open && Math.hypot(player.pos.x - it.pos.x, player.pos.z - it.pos.z) < .8) {
      showToast('Отойди от двери, чтобы закрыть её.'); return;
    }
    door.open = !door.open;
    door.collider.disabled = door.open;
    door.hinge.rotation.y = door.baseAngle + (door.open ? Math.PI / 2 : 0);
    audio.doorCreak();
    return;
  }
  if (it.pageIndex !== undefined) {
    world.pages[it.pageIndex].taken = true;
    world.pages[it.pageIndex].group.visible = false;
    pagesTaken++;
    audio.pickup();
    showToast(story[it.pageIndex] + '  [J — дневник]', 8500);
    updateObjective();
    if (pagesTaken === 1) {
      awakenTimer = 35;

    }
    if (pagesTaken >= world.pages.length) {
      doorUnlocked = true;
      monster.enraged = true;
      showToast('Все страницы собраны! Вернись к парадной двери.', 6000);
      audio.monsterGrowl();
      updateObjective();
    }
  } else if (it.id === 'frontdoor') {
    if (doorUnlocked) winGame();
    else {
      showToast('Заперто. Нужны все 8 страниц.');
      audio.doorCreak();
    }
  }
}

// ---------- UI ----------
function showToast(text, ms = 3200) {
  const t = $('toast');
  t.textContent = text;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), ms);
}

function updateObjective() {
  $('pages-count').textContent = `Страницы: ${pagesTaken} / ${world.pages.length}`;
  $('objective-text').textContent = doorUnlocked
    ? 'Дверь открыта! Выбирайся через прихожую (юг).'
    : 'Найди 8 страниц дневника сестры';
}

function show(id) { $(id).classList.remove('hidden'); }
function hide(id) { $(id).classList.add('hidden'); }
function showOnly(id) {
  ['menu', 'help', 'settings', 'journal', 'map-screen', 'pause', 'death', 'win', 'loading'].forEach((x) => { if (x !== id) hide(x); });
  if (id) show(id);
}

function startGame() {
  audio.init();
  audio.resume();
  // сброс
  player.pos.set(0, 0, 6.2);
  player.yaw = 0; player.pitch = 0;
  player.stamina = 100; player.sanity = 100; player.battery = 100;
  player.flashlightOn = true; player.crouch = false;
  Object.keys(keys).forEach(k => { keys[k] = false; });
  awakenTimer = -1;
  world.doors.forEach(d => { d.open = false; d.collider.disabled = false; d.hinge.rotation.y = d.baseAngle; });
  pagesTaken = 0; doorUnlocked = false;
  monster.pos.set(8, 0, 6.5);
  monster.active = false; monster.mode = 'dormant'; monster.enraged = false;
  monster.waypointIdx = 0; monster.loseTimer = 0; monster.chaseTime = 0; monster.path = []; monster.pathTimer = 0;
  world.pages.forEach((p) => { p.taken = false; p.group.visible = true; });
  world.monster.visible = false;
  if (world.monster.userData.sketchfab) world.monster.userData.sketchfab.visible = false;
  state = GameState.PLAYING;
  showOnly(null);
  show('hud');
  updateObjective();
  canvas.requestPointerLock();
  showToast('Найди дневник сестры. Нажми J, чтобы перечитать записи.', 5000);
}

function pauseGame() {
  if (state !== GameState.PLAYING) return;
  state = GameState.PAUSED;
  show('pause');
  audio.stopHeartbeat();
}

function resumeGame() {
  state = GameState.PLAYING;
  hide('pause');
  canvas.requestPointerLock();
}

function die(reason) {
  if (state !== GameState.PLAYING) return;
  state = GameState.DEAD;
  document.exitPointerLock?.();
  audio.stopHeartbeat();
  $('death-text').textContent = reason;
  showOnly('death');
  hide('hud');
}

function winGame() {
  if (state !== GameState.PLAYING) return;
  state = GameState.WIN;
  document.exitPointerLock?.();
  audio.stopHeartbeat();
  audio.winSting();
  showOnly('win');
  hide('hud');
}

function jumpscare() {
  if (state !== GameState.PLAYING) return;
  state = GameState.DEAD;
  const j = $('jumpscare');
  j.style.opacity = '1';
  audio.jumpscare();
  $('damage-flash').style.opacity = '1';
  setTimeout(() => {
    j.style.opacity = '0';
    $('damage-flash').style.opacity = '0';
    state = GameState.PLAYING;
    die('Он был слишком близко. Его лицо — последнее, что ты увидел.');
  }, 900);
}

$('btn-play').addEventListener('click', startGame);
$('btn-help').addEventListener('click', () => { showOnly('help'); });
$('btn-help-back').addEventListener('click', () => { showOnly('menu'); });
$('btn-resume').addEventListener('click', resumeGame);
$('btn-restart').addEventListener('click', startGame);
$('btn-quit').addEventListener('click', () => { state = GameState.MENU; showOnly('menu'); hide('hud'); });
$('btn-retry').addEventListener('click', startGame);
$('btn-death-menu').addEventListener('click', () => { state = GameState.MENU; showOnly('menu'); });
$('btn-again').addEventListener('click', startGame);
$('btn-win-menu').addEventListener('click', () => { state = GameState.MENU; showOnly('menu'); });
function applySettings() {
  quality = settings.quality;
  renderer.setPixelRatio(quality === 'high' ? Math.min(window.devicePixelRatio, 2) : quality === 'medium' ? Math.min(window.devicePixelRatio, 1.25) : 0.8);
  renderer.shadowMap.enabled = quality === 'high';
  flashlight.castShadow = quality === 'high';
  renderer.toneMappingExposure = Number(settings.brightness);
  camera.fov = Number(settings.fov); camera.updateProjectionMatrix();
  audio.setVolume(Number(settings.volume)); audio.setMusicVolume(Number(settings.music));
  scene.traverse(o => { if (o.material) { const mats = Array.isArray(o.material) ? o.material : [o.material]; mats.forEach(m => m.needsUpdate = true); } });
  try { localStorage.setItem('horrror-settings', JSON.stringify(settings)); } catch { /* optional */ }
}
for (const key of Object.keys(defaults)) {
  const input = $('setting-' + key);
  input.value = settings[key];
  input.addEventListener('input', () => { settings[key] = key === 'quality' ? input.value : Number(input.value); applySettings(); });
}
applySettings();
function openSettings(from) { settingsReturn = from; audio.init(); audio.resume(); applySettings(); showOnly('settings'); }
$('btn-settings').addEventListener('click', () => openSettings('menu'));
$('btn-pause-settings').addEventListener('click', () => openSettings('pause'));
$('btn-settings-back').addEventListener('click', () => showOnly(settingsReturn));
$('btn-exit').addEventListener('click', () => {
  if (window.gameApp) window.gameApp.quit();
  else { $('btn-exit').textContent = 'Закройте вкладку браузера'; }
});
function openJournal() {
  state = GameState.PAUSED;
  document.exitPointerLock?.();
  audio.stopHeartbeat();
  const list = $('journal-list'); list.replaceChildren();
  world.pages.forEach((p, i) => {
    if (!p.taken) return;
    const entry = document.createElement('p'); entry.textContent = story[i]; list.appendChild(entry);
  });
  if (!pagesTaken) list.textContent = 'Пока не найдено ни одной записи.';
  showOnly('journal');
}
$('btn-journal-back').addEventListener('click', () => { hide('journal'); resumeGame(); });
function openMap() {
  state = GameState.PAUSED; document.exitPointerLock?.(); audio.stopHeartbeat();
  const c = $('map-canvas'), g = c.getContext('2d');
  const x = v => 25 + (v + 11) * 25, z = v => 25 + (v + 16) * 25;
  g.fillStyle = '#171512'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#999080';
  for (const wall of world.colliders) {
    if (wall.disabled) continue;
    g.fillRect(x(wall.minX), z(wall.minZ), Math.max(3, (wall.maxX-wall.minX)*25), Math.max(3, (wall.maxZ-wall.minZ)*25));
  }
  g.fillStyle = '#bb5555';
  for (const door of world.doors) if (!door.open) {
    const wall = door.collider;
    g.fillRect(x(wall.minX), z(wall.minZ), Math.max(4, (wall.maxX-wall.minX)*25), Math.max(4, (wall.maxZ-wall.minZ)*25));
  }
  g.font = '15px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#dfd2bb';
  for (const [label, px, pz] of [['Библиотека',-7,-9.3],['Архив',0,-9.3],['Детская',7,-9.3],['Спальня',-7,-2.2],['Ванная',0,-2.2],['Кухня',7,-2.2],['Гостиная',-8,1],['Прихожая',0,2],['Кабинет',8,1]]) g.fillText(label, x(px), z(pz));
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x(player.pos.x), z(player.pos.z), 7, 0, Math.PI*2); g.fill();
  g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x(player.pos.x), z(player.pos.z)); g.lineTo(x(player.pos.x-Math.sin(player.yaw)*.65), z(player.pos.z-Math.cos(player.yaw)*.65)); g.stroke();
  showOnly('map-screen');
}
$('btn-map-back').addEventListener('click', () => { hide('map-screen'); resumeGame(); });


// ---------- обновление игрока ----------
function updatePlayer(dt) {
  const speedBase = player.crouch ? 1.6 : 3.4;
  const wantRun = keys['ShiftLeft'] || keys['ShiftRight'];
  player.running = wantRun && player.stamina > 1 && !player.crouch;
  let speed = speedBase;
  if (player.running) {
    speed = 5.6;
    player.stamina = Math.max(0, player.stamina - 22 * dt);
  } else {
    player.stamina = Math.min(100, player.stamina + 14 * dt);
  }

  const fwd = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const move = new THREE.Vector3();
  if (keys['KeyW'] || keys['ArrowUp']) move.add(fwd);
  if (keys['KeyS'] || keys['ArrowDown']) move.sub(fwd);
  if (keys['KeyD'] || keys['ArrowRight']) move.add(right);
  if (keys['KeyA'] || keys['ArrowLeft']) move.sub(right);

  player.moving = move.lengthSq() > 0;
  if (player.moving) {
    move.normalize().multiplyScalar(speed * dt);
    player.pos.add(move);
    collide(player.pos, player.radius);
    // шаги
    player.bobPhase += dt * (player.running ? 11 : 7);
    player.stepTimer -= dt;
    if (player.stepTimer <= 0) {
      audio.footstep(player.running);
      player.stepTimer = player.running ? 0.32 : 0.5;
    }
  }

  const bobY = player.moving ? Math.sin(player.bobPhase) * 0.035 : 0;
  const eyeH = player.crouch ? 1.15 : player.eyeH;
  camera.position.set(player.pos.x, eyeH + bobY, player.pos.z);
  camera.rotation.set(player.pitch, player.yaw, player.moving ? Math.sin(player.bobPhase * 0.5) * 0.006 : 0);

  // фонарь
  flashlight.position.copy(camera.position);
  const dir = new THREE.Vector3(0, 0, -1).applyEuler(camera.rotation);
  flashlight.target.position.copy(camera.position).add(dir.multiplyScalar(10));
  if (player.flashlightOn) {
    player.battery = Math.max(0, player.battery - 3.2 * dt);
    let intensity = 60;
    if (player.battery < 20) intensity = 60 * (0.55 + Math.random() * 0.45); // мерцание
    if (player.battery <= 0) intensity = 0;
    flashlight.intensity = intensity;
  } else {
    flashlight.intensity = 0;
    player.battery = Math.min(100, player.battery + 7 * dt);
  }

  // рассудок
  const distToMonster = player.pos.distanceTo(monster.pos);
  let drain = 0;
  if (!player.flashlightOn || player.battery <= 0) drain += 0.35;
  if (monster.active && distToMonster < 6) drain += (6 - distToMonster) * 1.6;
  if (monster.active && distToMonster < 14 && hasLOS(player.pos, monster.pos)) drain += 1.4;
  if (drain > 0) player.sanity = Math.max(15, player.sanity - drain * dt);
  else player.sanity = Math.min(100, player.sanity + 2.5 * dt);
  if (player.sanity <= 0) {
    die('Рассудок не выдержал. Ты сел в углу и стал смеяться вместе с Ним.');
    return;
  }

  // сердцебиение
  const danger = monster.active ? Math.max(0, 1 - distToMonster / 12) : 0;
  heartbeatLevel = danger;
  if (danger > 0.25) audio.heartbeat(danger);
  else audio.stopHeartbeat();

  // шёпот
  whisperTimer -= dt;
  if (whisperTimer <= 0) {
    whisperTimer = 9 + Math.random() * 14;
    if (monster.active) audio.whisper();
  }

  // HUD
  $('sanity-fill').style.width = `${player.sanity}%`;
  $('battery-fill').style.width = `${player.battery}%`;
  $('stamina-fill').style.width = `${player.stamina}%`;

  // подсказка взаимодействия
  const it = nearestInteractable();
  if (it) {
    const prompt = $('prompt');
    prompt.textContent = `[E] ${it.label}`;
    prompt.classList.remove('hidden');
  } else {
    $('prompt').classList.add('hidden');
  }
}

// A* на сетке: монстр не проходит через стены и закрытые двери.
function findPath(from, to) {
  const step = .5, minX = -10.5, minZ = -15.5, width = 43, height = 47;
  const index = (x, z) => z * width + x;
  const coord = (p) => [Math.max(0, Math.min(width - 1, Math.round((p.x - minX) / step))), Math.max(0, Math.min(height - 1, Math.round((p.z - minZ) / step)))];
  const position = (x, z) => new THREE.Vector3(minX + x * step, 0, minZ + z * step);
  const blocked = (x, z) => {
    const px = minX + x * step, pz = minZ + z * step;
    return world.colliders.some(c => !c.disabled && px > c.minX - .28 && px < c.maxX + .28 && pz > c.minZ - .28 && pz < c.maxZ + .28);
  };
  const [sx, sz] = coord(from), [tx, tz] = coord(to);
  const start = index(sx, sz), goal = index(tx, tz);
  const queue = [start], prev = new Int32Array(width * height).fill(-1);
  prev[start] = start;
  let best = start, bestDistance = Infinity;
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head], x = current % width, z = Math.floor(current / width);
    const distance = Math.abs(x - tx) + Math.abs(z - tz);
    if (distance < bestDistance) { best = current; bestDistance = distance; }
    if (current === goal) break;
    for (const [dx, dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, nz = z + dz;
      if (nx < 0 || nz < 0 || nx >= width || nz >= height || blocked(nx, nz)) continue;
      const next = index(nx, nz); if (prev[next] !== -1) continue;
      prev[next] = current; queue.push(next);
    }
  }
  const path = [];
  for (let current = best; current !== start && current !== -1; current = prev[current]) path.push(position(current % width, Math.floor(current / width)));
  return path.reverse();
}

function updateMonster(dt) {
  if (!monster.active) {
    world.monster.visible = false;
    if (awakenTimer >= 0) {
      awakenTimer -= dt;
      if (awakenTimer < 0) {
        const candidates = [[0,-12],[-8,-10],[8,-10],[-8,2],[8,2]];
        candidates.sort((a,b) => Math.hypot(b[0]-player.pos.x,b[1]-player.pos.z) - Math.hypot(a[0]-player.pos.x,a[1]-player.pos.z));
        monster.pos.set(candidates[0][0], 0, candidates[0][1]);
        collide(monster.pos, .35);
        monster.active = true; monster.mode = 'patrol'; monster.pathTimer = 0;
        audio.monsterGrowl(); showToast('В глубине дома раздался рёв. Кто-то проснулся.', 5500);
      }
    }
    return;
  }
  world.monster.visible = true;
  const toPlayer = new THREE.Vector3().subVectors(player.pos, monster.pos);
  const dist = toPlayer.length();
  const seesPlayer = dist < 9 && hasLOS(monster.pos, player.pos) && (player.flashlightOn && player.battery > 0 || dist < 4.5);
  const hearsPlayer = player.running && player.moving && dist < 5 && hasLOS(monster.pos, player.pos);
  if (seesPlayer || hearsPlayer) {
    if (monster.mode !== 'hunt') { monster.chaseTime = 0; audio.monsterGrowl(); showToast('Он заметил тебя! Прячься за дверью.', 3000); }
    monster.mode = 'hunt'; monster.loseTimer = 0;
  } else if (monster.mode === 'hunt') {
    monster.loseTimer += dt;
    if (monster.loseTimer > 3) { monster.mode = 'patrol'; monster.pathTimer = 0; }
  }
  if (monster.mode === 'hunt') monster.chaseTime += dt;
  if (monster.mode === 'hunt' && monster.chaseTime > 2 && dist < 1.05 && hasLOS(monster.pos, player.pos)) { jumpscare(); return; }
  const patrol = [[0,-12],[-7,-11], [0,-4.5], [0,3.5], [7,3.5], [7,-4.5], [0,-4.5],[-7,-4.5],[-7,3.5]];
  const target = monster.mode === 'hunt' ? player.pos : new THREE.Vector3(patrol[monster.waypointIdx % patrol.length][0], 0, patrol[monster.waypointIdx % patrol.length][1]);
  if (monster.mode !== 'hunt' && monster.pos.distanceTo(target) < .9) { monster.waypointIdx++; monster.pathTimer = 0; }
  monster.pathTimer = (monster.pathTimer || 0) - dt;
  if (monster.pathTimer <= 0) { monster.path = findPath(monster.pos, target); monster.pathTimer = monster.mode === 'hunt' ? 1 : 3; }
  const next = monster.path?.[0];
  if (next) {
    const direction = next.clone().sub(monster.pos); direction.y = 0;
    const distance = direction.length();
    if (distance < .14) monster.path.shift();
    else {
      direction.normalize();
      const speed = monster.mode === 'hunt' ? (monster.enraged ? 2.6 : 2.15) : 1.05;
      monster.pos.addScaledVector(direction, Math.min(distance, speed * dt));
      collide(monster.pos, .27);
      world.monster.rotation.y = Math.atan2(direction.x, direction.z);
    }
  }
  if (monster.mode === 'hunt') world.monster.lookAt(player.pos.x, 0, player.pos.z);
  monster.sway += dt * (monster.mode === 'hunt' ? 6 : 3);
  world.monster.position.set(monster.pos.x, Math.sin(monster.sway) * .025, monster.pos.z);
  const limbs = world.monster.userData.limbs;
  if (limbs) limbs.forEach((limb, i) => { limb.rotation.x = Math.sin(monster.sway + (i % 2 ? Math.PI : 0)) * .28; });
}

// ---------- мерцание ламп ----------
function updateFlicker(t) {
  for (const f of world.flickerLights) {
    const n = Math.sin(t * 13 + f.seed) * Math.sin(t * 7.3 + f.seed * 2);
    if (n > 0.92) f.light.intensity = 0.5;
    else if (n > 0.75) f.light.intensity = f.base * 0.4;
    else f.light.intensity = f.base;
    f.bulb.material.color.setHex(f.light.intensity < 1 ? 0x332211 : 0xffe8b0);
  }
}

// ---------- цикл ----------
const clock = new THREE.Clock();
let tvTimer = 0;

function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  if (state === GameState.PLAYING) {
    updatePlayer(dt);
    if (state === GameState.PLAYING) updateMonster(dt);
  } else if (state === GameState.MENU) {
    // медленный обход камеры в меню — дом виден за меню
    const t = elapsed * 0.08;
    camera.position.set(Math.sin(t) * 6, 1.7, Math.cos(t) * 3 + 3);
    camera.lookAt(0, 1.2, 0);
    flashlight.intensity = 0;
  }

  updateFlicker(elapsed);
  tvTimer -= dt;
  if (tvTimer <= 0) { updateTV(world.world, elapsed); tvTimer = 0.12; }

  // покачивание страниц
  for (const p of world.pages) {
    if (!p.taken) {
      p.group.rotation.y = Math.sin(elapsed * 1.5 + p.index) * 0.25;
      p.group.position.y = 0.85 + Math.sin(elapsed * 2 + p.index * 2) * 0.03;
    }
  }

  renderer.render(scene, camera);
}

// старт
showOnly('loading');
loop();
// меню после короткой загрузки
setTimeout(() => { showOnly('menu'); }, 600);
