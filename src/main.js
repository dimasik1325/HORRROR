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
  const sens = 0.0022;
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
  pos.z = Math.max(-7.6, Math.min(7.6, pos.z));
}

// прямая видимость (2D, отрезок vs AABB)
function hasLOS(a, b) {
  for (const c of world.colliders) {
    if (segmentHitsAABB(a, b, c)) return false;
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
  if (it.pageIndex !== undefined) {
    world.pages[it.pageIndex].taken = true;
    world.pages[it.pageIndex].group.visible = false;
    pagesTaken++;
    audio.pickup();
    showToast(`Страница ${pagesTaken} / 5 — ${world.pages[it.pageIndex].room}`);
    updateObjective();
    if (pagesTaken === 1) {
      monster.active = true;
      monster.mode = 'patrol';
      showToast('Где-то в доме скрипнула дверь… Он проснулся.');
      audio.monsterGrowl();
    }
    if (pagesTaken >= 5) {
      doorUnlocked = true;
      monster.enraged = true;
      showToast('Все страницы собраны! Беги к парадной двери!');
      audio.monsterGrowl();
      updateObjective();
    }
  } else if (it.id === 'frontdoor') {
    if (doorUnlocked) winGame();
    else {
      showToast('Заперто. Нужны все 5 страниц.');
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
  $('pages-count').textContent = `Страницы: ${pagesTaken} / 5`;
  $('objective-text').textContent = doorUnlocked
    ? 'Дверь открыта! Выбирайся через прихожую (юг).'
    : 'Найди 5 страниц из дневника';
}

function show(id) { $(id).classList.remove('hidden'); }
function hide(id) { $(id).classList.add('hidden'); }
function showOnly(id) {
  ['menu', 'help', 'pause', 'death', 'win', 'loading'].forEach((x) => { if (x !== id) hide(x); });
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
  pagesTaken = 0; doorUnlocked = false;
  monster.pos.set(8, 0, 6.5);
  monster.active = false; monster.mode = 'dormant'; monster.enraged = false;
  world.pages.forEach((p) => { p.taken = false; p.group.visible = true; });
  world.monster.visible = false;
  if (world.monster.userData.sketchfab) world.monster.userData.sketchfab.visible = false;
  state = GameState.PLAYING;
  showOnly(null);
  show('hud');
  updateObjective();
  canvas.requestPointerLock();
  showToast('Ты в доме. Найди 5 страниц.', 4000);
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
$('btn-quality').addEventListener('click', () => {
  quality = quality === 'high' ? 'low' : 'high';
  $('btn-quality').textContent = `Качество: ${quality === 'high' ? 'Высокое' : 'Низкое'}`;
  renderer.setPixelRatio(quality === 'high' ? Math.min(window.devicePixelRatio, 2) : 1);
  renderer.shadowMap.enabled = quality === 'high';
  flashlight.castShadow = quality === 'high';
  scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
});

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
  if (!player.flashlightOn) drain += 1.1;
  if (monster.active && distToMonster < 6) drain += (6 - distToMonster) * 1.6;
  if (monster.active && distToMonster < 14 && hasLOS(player.pos, monster.pos)) drain += 1.4;
  if (drain > 0) player.sanity = Math.max(0, player.sanity - drain * dt);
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

// ---------- обновление монстра ----------
function updateMonster(dt) {
  if (!monster.active) {
    world.monster.visible = false;
    if (world.monster.userData.sketchfab) world.monster.userData.sketchfab.visible = false;
    return;
  }
  world.monster.visible = true;
  if (world.monster.userData.sketchfab) world.monster.userData.sketchfab.visible = true;

  const toPlayer = new THREE.Vector3().subVectors(player.pos, monster.pos);
  const dist = toPlayer.length();
  const seesPlayer = dist < 15 && hasLOS(monster.pos, player.pos) && (player.flashlightOn || dist < 5.5);
  const hearsPlayer = player.running && player.moving && dist < 10;

  if (seesPlayer || hearsPlayer) {
    monster.mode = 'hunt';
    monster.loseTimer = 0;
  }

  if (monster.mode === 'hunt') {
    monster.speed = monster.enraged ? 3.9 : 3.3;
    monster.loseTimer += dt;
    if (!seesPlayer && !hearsPlayer) {
      if (monster.loseTimer > 4) {
        monster.mode = 'stalk';
        monster.stalkTimer = 0;
      }
    } else {
      monster.loseTimer = 0;
    }
    // движение к игроку
    const dir = toPlayer.clone().normalize();
    monster.pos.add(dir.multiplyScalar(monster.speed * dt));
    collide(monster.pos, 0.4);
    if (dist < 1.35) { jumpscare(); return; }
  } else if (monster.mode === 'stalk') {
    // телепорт в соседнюю комнату, когда игрок не смотрит
    monster.stalkTimer += dt;
    if (monster.stalkTimer > 2.5) {
      const wp = world.waypoints[Math.floor(Math.random() * world.waypoints.length)];
      // выбираем точку в 5-9м от игрока
      let tries = 0;
      let target = wp;
      while (tries < 10) {
        const cand = world.waypoints[Math.floor(Math.random() * world.waypoints.length)];
        const d = cand.distanceTo(player.pos);
        if (d > 5 && d < 10) { target = cand; break; }
        tries++;
      }
      monster.pos.copy(target);
      monster.mode = 'patrol';
      audio.whisper();
    }
  } else {
    // патруль
    monster.speed = 1.5;
    const target = world.waypoints[monster.waypointIdx];
    const to = new THREE.Vector3().subVectors(target, monster.pos);
    to.y = 0;
    if (to.length() < 0.6) {
      monster.waypointIdx = (monster.waypointIdx + 1) % world.waypoints.length;
    } else {
      monster.pos.add(to.normalize().multiplyScalar(monster.speed * dt));
      collide(monster.pos, 0.4);
    }
  }

  // поза и анимация
  monster.sway += dt * 2;
  world.monster.position.set(monster.pos.x, Math.sin(monster.sway) * 0.04, monster.pos.z);
  const lookTarget = monster.mode === 'hunt' ? player.pos : monster.pos.clone().add(toPlayer);
  world.monster.lookAt(lookTarget.x, 0, lookTarget.z);
  if (world.monster.userData.sketchfab) {
    world.monster.userData.sketchfab.position.copy(world.monster.position);
    world.monster.userData.sketchfab.rotation.copy(world.monster.rotation);
  }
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
    updateMonster(dt);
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
