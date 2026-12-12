// HORRROR — мир: дом, мебель, монстр, страницы.
// Вся геометрия строится кодом (процедурные модели), а если в public/models/
// лежат GLB с Sketchfab — они автоматически заменяют процедурные аналоги.
// См. assets/models/README.md — список моделей и инструкции.

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { buildUpper } from './upper.js';

export const HOUSE = {
  minX: -11, maxX: 11,
  minZ: -8, maxZ: 8,
  wallH: 3.2,
  wallT: 0.3,
};

// ---------- canvas-текстуры ----------
function canvasTexture(w, h, draw, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function woodFloorTexture() {
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#3a2a1a'; g.fillRect(0, 0, w, h);
    const rows = 6;
    for (let i = 0; i < rows; i++) {
      const y = (h / rows) * i;
      const shade = 55 + Math.random() * 25;
      g.fillStyle = `rgb(${shade + 18},${shade - 4},${shade - 26})`;
      g.fillRect(0, y, w, h / rows - 3);
      g.fillStyle = 'rgba(0,0,0,.55)';
      g.fillRect(0, y + h / rows - 3, w, 3);
      // прожилки
      g.strokeStyle = 'rgba(0,0,0,.25)';
      for (let k = 0; k < 5; k++) {
        g.beginPath();
        const yy = y + Math.random() * (h / rows - 6);
        g.moveTo(0, yy);
        g.bezierCurveTo(w * .3, yy + 4, w * .6, yy - 4, w, yy + 2);
        g.stroke();
      }
      // стыки досок
      g.fillStyle = 'rgba(0,0,0,.5)';
      g.fillRect(Math.random() * w, y, 3, h / rows - 3);
    }
    // грязь
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.18})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  }, 6, 5);
}

function wallpaperTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#4a4238'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) {
      g.fillStyle = x % 64 === 0 ? '#544b3e' : '#443c32';
      g.fillRect(x, 0, 32, h);
      g.fillStyle = 'rgba(0,0,0,.3)';
      g.fillRect(x, 0, 2, h);
    }
    // потёки и пятна
    for (let i = 0; i < 40; i++) {
      g.fillStyle = `rgba(20,16,10,${0.05 + Math.random() * 0.12})`;
      const x = Math.random() * w, y = Math.random() * h;
      g.beginPath(); g.ellipse(x, y, 8 + Math.random() * 30, 12 + Math.random() * 60, 0, 0, Math.PI * 2); g.fill();
    }
    for (let i = 0; i < 300; i++) {
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.2})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  }, 4, 1);
}

function brickTexture() {
  return canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#2a2320'; g.fillRect(0, 0, w, h);
    const bh = 32, bw = 84;
    for (let row = 0; row < h / bh; row++) {
      const off = row % 2 ? bw / 2 : 0;
      for (let col = -1; col < w / bw + 1; col++) {
        const x = col * bw + off, y = row * bh;
        const s = 52 + Math.random() * 22;
        g.fillStyle = `rgb(${s + 8},${s - 6},${s - 14})`;
        g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
      }
    }
    for (let i = 0; i < 700; i++) {
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.25})`;
      g.fillRect(Math.random() * w, Math.random() * h, 3, 3);
    }
  }, 5, 2);
}

function ceilingTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#3d3a34'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) {
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.2})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    // пятно от протечки
    g.fillStyle = 'rgba(40,30,15,.5)';
    g.beginPath(); g.ellipse(w * .6, h * .4, 60, 40, 0, 0, Math.PI * 2); g.fill();
  }, 6, 5);
}

function pageTexture() {
  return canvasTexture(256, 340, (g, w, h) => {
    g.fillStyle = '#cfc4a4'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(120,100,60,.35)';
    for (let i = 0; i < 200; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    g.fillStyle = '#1a1512';
    g.font = 'bold 22px serif';
    g.fillText('ОН СМОТРИТ', 30, 60);
    g.font = '15px serif';
    const lines = ['не смотри в глаза', 'не беги — он слышит', 'фонарь — не защита', 'дверь откроется', 'когда страницы будут', 'у тебя. беги.'];
    lines.forEach((l, i) => g.fillText(l, 30, 100 + i * 28));
    // красное пятно
    g.fillStyle = 'rgba(120,10,10,.55)';
    g.beginPath(); g.ellipse(190, 270, 34, 22, .4, 0, Math.PI * 2); g.fill();
  });
}

function rugTexture() {
  return canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#4a1f24'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 8;
    g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#5a2a2e'; g.lineWidth = 4;
    g.strokeRect(34, 34, w - 68, h - 68);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = `rgba(0,0,0,${Math.random() * 0.3})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  });
}

// ---------- материалы ----------
function makeMaterials() {
  return {
    floor: new THREE.MeshStandardMaterial({ map: woodFloorTexture(), roughness: 0.9 }),
    wall: new THREE.MeshStandardMaterial({ map: wallpaperTexture(), roughness: 0.95 }),
    brick: new THREE.MeshStandardMaterial({ map: brickTexture(), roughness: 0.95 }),
    ceiling: new THREE.MeshStandardMaterial({ map: ceilingTexture(), roughness: 1 }),
    woodDark: new THREE.MeshStandardMaterial({ color: 0x4a3421, roughness: 0.85 }),
    woodLight: new THREE.MeshStandardMaterial({ color: 0x7a5c38, roughness: 0.85 }),
    fabricRed: new THREE.MeshStandardMaterial({ color: 0x5a1f24, roughness: 1 }),
    fabricGrey: new THREE.MeshStandardMaterial({ color: 0x3f3f45, roughness: 1 }),
    fabricBlue: new THREE.MeshStandardMaterial({ color: 0x2c3a4a, roughness: 1 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x6a6f75, roughness: 0.4, metalness: 0.7 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xb8b4a8, roughness: 0.3 }),
    black: new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 1 }),
    paper: new THREE.MeshStandardMaterial({ map: pageTexture(), roughness: 0.9, emissive: 0x332e1a, emissiveIntensity: 0.4 }),
    rug: new THREE.MeshStandardMaterial({ map: rugTexture(), roughness: 1 }),
    windowGlow: new THREE.MeshBasicMaterial({ color: 0x2a3a55 }),
    door: new THREE.MeshStandardMaterial({ color: 0x3a2818, roughness: 0.8 }),
  };
}

// ---------- помощники ----------
function box(w, h, d, mat, x, y, z, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

function cyl(rt, rb, h, mat, x, y, z, parent, seg = 12) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// ---------- главный строитель ----------
export function buildWorld(scene, quality = 'high') {
  const M = makeMaterials();
  const colliders = []; // {minX,maxX,minZ,maxZ}
  const flickerLights = [];
  const pages = [];
  const interactables = [];
  const waypoints = [];

  const addCollider = (cx, cz, w, d) => {
    const c = { minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 };
    colliders.push(c);
    return c;
  };

  const world = new THREE.Group();
  scene.add(world);

  // ----- пол и потолок -----
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HOUSE.maxX - HOUSE.minX, HOUSE.maxZ - HOUSE.minZ), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  world.add(floor);

  // Opening above the staircase: the old full ceiling hid the top of the stairs.
  function ceilingPanel(w, d, x, z) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M.ceiling);
    panel.rotation.x = Math.PI / 2; panel.position.set(x, HOUSE.wallH, z); world.add(panel);
  }
  ceilingPanel(11.4, 16, -5.3, 0);
  ceilingPanel(9.2, 16, 6.4, 0);
  ceilingPanel(1.4, 9.4, 1.1, -3.3);
  ceilingPanel(1.4, 1.7, 1.1, 7.15);
  // Новое северное крыло: библиотека, архив и детская.
  const wingFloor = new THREE.Mesh(new THREE.PlaneGeometry(22, 8), M.floor);
  wingFloor.rotation.x = -Math.PI / 2; wingFloor.position.set(0, 0, -12); wingFloor.receiveShadow = true; world.add(wingFloor);
  const wingCeil = new THREE.Mesh(new THREE.PlaneGeometry(22, 8), M.ceiling);
  wingCeil.rotation.x = Math.PI / 2; wingCeil.position.set(0, HOUSE.wallH, -12); world.add(wingCeil);

  // ----- стены -----
  // Стена: от (x1,z1) до (x2,z2) с проёмами [{at, w}] — at = координата вдоль стены.
  function wall(x1, z1, x2, z2, gaps = [], mat = M.wall, exterior = false) {
    const horiz = Math.abs(z2 - z1) < 0.01;
    const len = horiz ? Math.abs(x2 - x1) : Math.abs(z2 - z1);
    const start = horiz ? Math.min(x1, x2) : Math.min(z1, z2);
    // сортируем проёмы
    const sorted = [...gaps].sort((a, b) => a.at - b.at);
    let cursor = start;
    const segments = [];
    for (const g of sorted) {
      const gs = g.at - g.w / 2, ge = g.at + g.w / 2;
      if (gs > cursor) segments.push([cursor, gs]);
      cursor = Math.max(cursor, ge);
    }
    if (cursor < start + len) segments.push([cursor, start + len]);

    for (const [s, e] of segments) {
      const segLen = e - s;
      if (segLen <= 0.01) continue;
      const mid = (s + e) / 2;
      const w = horiz ? segLen : HOUSE.wallT;
      const d = horiz ? HOUSE.wallT : segLen;
      const cx = horiz ? mid : x1;
      const cz = horiz ? z1 : mid;
      const m = box(w, HOUSE.wallH, d, mat, cx, HOUSE.wallH / 2, cz, world);
      m.castShadow = false;
      addCollider(cx, cz, w, d);
    }
    // перемычки над проёмами + пороги
    for (const g of sorted) {
      const cx = horiz ? g.at : x1;
      const cz = horiz ? z1 : g.at;
      const w = horiz ? g.w : HOUSE.wallT;
      const d = horiz ? HOUSE.wallT : g.w;
      const top = box(w, HOUSE.wallH - 2.15, d, mat, cx, 2.15 + (HOUSE.wallH - 2.15) / 2, cz, world);
      top.castShadow = false;
    }
    return { horiz, len, start };
  }

  // внешние стены (кирпич)
  wall(HOUSE.minX, HOUSE.minZ, HOUSE.maxX, HOUSE.minZ, [{ at: 0, w: 1.5 }], M.brick, true); // север
  wall(HOUSE.minX, HOUSE.maxZ, HOUSE.maxX, HOUSE.maxZ, [{ at: 0, w: 1.4 }], M.brick, true); // юг + парадная дверь
  wall(HOUSE.minX, HOUSE.minZ, HOUSE.minX, HOUSE.maxZ, [{ at: -4, w: 1.1 }], M.brick, true); // запад (окно)
  wall(HOUSE.maxX, HOUSE.minZ, HOUSE.maxX, HOUSE.maxZ, [{ at: 4, w: 1.1 }], M.brick, true); // восток (окно)

  // внутренние стены
  wall(HOUSE.minX, -1, HOUSE.maxX, -1, [{ at: -7, w: 1.1 }, { at: 0, w: 1.1 }, { at: 7, w: 1.1 }]); // горизонталь
  wall(-3, HOUSE.minZ, -3, -1, [{ at: -4.5, w: 1.0 }]); // спальня | ванная
  wall(3, HOUSE.minZ, 3, -1, [{ at: -4.5, w: 1.0 }]); // ванная | кухня
  wall(-5, -1, -5, HOUSE.maxZ, [{ at: 3.5, w: 1.1 }]); // гостиная | прихожая
  wall(5, -1, 5, HOUSE.maxZ, [{ at: 3.5, w: 1.1 }]); // прихожая | кабинет

  wall(-11, -16, 11, -16, [], M.brick);
  wall(-11, -16, -11, -8, [], M.brick);
  wall(11, -16, 11, -8, [], M.brick);
  wall(-3.5, -16, -3.5, -8, [{at: -11.5, w: 1.5}]);
  wall(3.5, -16, 3.5, -8, [{at: -11.5, w: 1.5}]);

  // Рабочие двери: коллайдер отключается при открытии, у каждой своя петля.
  const doors = [];
  function interiorDoor(x, z, alongZ = false) {
    const hinge = new THREE.Group();
    const width = 1.3;
    hinge.position.set(x - (alongZ ? 0 : width / 2), 0, z - (alongZ ? width / 2 : 0));
    if (alongZ) hinge.rotation.y = -Math.PI / 2;
    const baseAngle = hinge.rotation.y;
    const isBlue = x === 0 && z === -8;
    const slabMat = isBlue ? new THREE.MeshStandardMaterial({color:0x284c5b, roughness:.8}) : M.door;
    box(width, 2.05, 0.08, slabMat, width / 2, 1.025, 0, hinge);
    if (isBlue) box(.18,.18,.10,new THREE.MeshBasicMaterial({color:0x54bdea}),width-.25,1.5,.06,hinge);
    box(0.07, 0.07, 0.09, M.metal, width - .14, 1, .06, hinge);
    world.add(hinge);
    const collider = addCollider(x, z, alongZ ? .16 : width, alongZ ? width : .16);
    const door = { hinge, baseAngle, collider, open: false, lock: (x === 0 && z === -8) ? 'blue' : null, floor: 0 };
    doors.push(door);
    interactables.push({ id: 'door', door, pos: new THREE.Vector3(x, 0, z), label: isBlue ? 'Синяя дверь в северное крыло' : 'Открыть / закрыть дверь', radius: 1.7 });
  }
  interiorDoor(0, -8);
  interiorDoor(-3.5, -11.5, true);
  interiorDoor(3.5, -11.5, true);
  interiorDoor(0, -1);

  // ----- окна (светящиеся плоскости + рамы) -----
  function window_(x, z, rotY) {
    const g = new THREE.Group();
    g.position.set(x, 1.7, z);
    g.rotation.y = rotY;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.2), M.windowGlow);
    g.add(glass);
    const frameMat = M.woodDark;
    box(1.1, 0.08, 0.06, frameMat, 0, 0.64, 0, g);
    box(1.1, 0.08, 0.06, frameMat, 0, -0.64, 0, g);
    box(0.08, 1.36, 0.06, frameMat, -0.54, 0, 0, g);
    box(0.08, 1.36, 0.06, frameMat, 0.54, 0, 0, g);
    box(0.05, 1.2, 0.04, frameMat, 0, 0, 0, g);
    world.add(g);
  }
  window_(HOUSE.minX + 0.16, -4, Math.PI / 2);
  window_(HOUSE.maxX - 0.16, 4, -Math.PI / 2);
  // Window openings are not walkable exits.
  addCollider(HOUSE.minX, -4, HOUSE.wallT, 1.1);
  addCollider(HOUSE.maxX, 4, HOUSE.wallT, 1.1);
  window_(-7, HOUSE.minZ + 0.16, 0);
  window_(7, HOUSE.minZ + 0.16, 0);

  // ----- парадная дверь -----
  const frontDoor = new THREE.Group();
  frontDoor.position.set(0, 0, HOUSE.maxZ - 0.05);
  const doorMesh = box(1.3, 2.15, 0.08, M.door, 0, 1.075, 0, frontDoor);
  box(0.5, 0.5, 0.02, M.metal, 0, 1.5, 0.06, frontDoor); // табличка
  cyl(0.03, 0.03, 0.12, M.metal, 0.5, 1.05, 0.08, frontDoor).rotation.x = Math.PI / 2;
  world.add(frontDoor);
  addCollider(0, HOUSE.maxZ - 0.05, 1.3, 0.2);
  interactables.push({
    id: 'frontdoor', pos: new THREE.Vector3(0, 1.2, HOUSE.maxZ - 0.8),
    label: 'Парадная дверь (заперта)', radius: 2.0,
  });

  // ----- мебель: строители -----
  function table(x, z, w = 1.6, d = 0.9, rotY = 0, name = '') {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    box(w, 0.06, d, M.woodDark, 0, 0.72, 0, g);
    [[-w/2+0.08,-d/2+0.08],[w/2-0.08,-d/2+0.08],[-w/2+0.08,d/2-0.08],[w/2-0.08,d/2-0.08]]
      .forEach(([lx, lz]) => box(0.07, 0.72, 0.07, M.woodDark, lx, 0.36, lz, g));
    world.add(g);
    addCollider(x, z, w, d);
    g.userData.kind = 'table'; g.userData.name = name;
    return g;
  }

  function chair(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    g.userData.kind = 'chair';
    box(0.45, 0.05, 0.45, M.woodLight, 0, 0.45, 0, g);
    box(0.45, 0.5, 0.05, M.woodLight, 0, 0.72, -0.2, g);
    [[-0.18,-0.18],[0.18,-0.18],[-0.18,0.18],[0.18,0.18]]
      .forEach(([lx, lz]) => box(0.05, 0.45, 0.05, M.woodLight, lx, 0.22, lz, g));
    world.add(g);
    addCollider(x, z, 0.45, 0.45);
    return g;
  }

  function sofa(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    g.userData.kind = 'sofa';
    box(2.2, 0.45, 0.9, M.fabricRed, 0, 0.35, 0, g);
    box(2.2, 0.55, 0.22, M.fabricRed, 0, 0.75, -0.34, g);
    box(0.22, 0.35, 0.9, M.fabricRed, -1.0, 0.6, 0, g);
    box(0.22, 0.35, 0.9, M.fabricRed, 1.0, 0.6, 0, g);
    box(0.9, 0.12, 0.7, M.fabricGrey, -0.5, 0.62, 0.05, g);
    box(0.9, 0.12, 0.7, M.fabricGrey, 0.5, 0.62, 0.05, g);
    world.add(g);
    addCollider(x, z, Math.abs(Math.sin(rotY)) > .7 ? 0.9 : 2.2, Math.abs(Math.sin(rotY)) > .7 ? 2.2 : 0.9);
    return g;
  }

  function bed(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    g.userData.kind = 'bed';
    box(1.6, 0.3, 2.1, M.woodDark, 0, 0.25, 0, g);
    box(1.5, 0.18, 2.0, M.fabricBlue, 0, 0.48, 0, g);
    box(1.5, 0.12, 0.5, M.ceramic, 0, 0.6, -0.7, g); // подушка
    box(1.6, 0.9, 0.08, M.woodDark, 0, 0.55, -1.05, g); // изголовье
    world.add(g);
    addCollider(x, z, Math.abs(Math.sin(rotY)) > .7 ? 2.1 : 1.6, Math.abs(Math.sin(rotY)) > .7 ? 1.6 : 2.1);
    return g;
  }

  function bookshelf(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    box(1.2, 2.0, 0.3, M.woodDark, 0, 1.0, 0, g);
    // One instanced draw instead of 21 separate book meshes and materials.
    const books = new THREE.InstancedMesh(new THREE.BoxGeometry(.08,.28,.2),
      new THREE.MeshStandardMaterial({color:0xffffff,roughness:1}), 21);
    const dummy = new THREE.Object3D();
    const colors = [0x5a1f24, 0x2c3a4a, 0x4a3a1a, 0x3a4a2a, 0x555555];
    for (let row=0; row<3; row++) for (let b=0; b<7; b++) {
      const index=row*7+b;
      dummy.position.set(-.48+b*.14,.45+row*.55,.08);
      dummy.rotation.z=(Math.random()-.5)*.12;
      dummy.updateMatrix(); books.setMatrixAt(index,dummy.matrix);
      books.setColorAt(index,new THREE.Color(colors[index%colors.length]));
    }
    books.instanceMatrix.needsUpdate = true;
    g.add(books);
    world.add(g);
    addCollider(x, z, Math.abs(Math.sin(rotY)) > .7 ? .3 : 1.2, Math.abs(Math.sin(rotY)) > .7 ? 1.2 : .3);
    return g;
  }

  function wardrobe(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    box(1.4, 2.1, 0.6, M.woodDark, 0, 1.05, 0, g);
    box(0.02, 1.8, 0.02, M.metal, 0, 1.05, 0.31, g);
    world.add(g);
    const collider = addCollider(x, z, Math.abs(Math.sin(rotY)) > .7 ? .6 : 1.4, Math.abs(Math.sin(rotY)) > .7 ? 1.4 : .6);
    interactables.push({ id:'hide', label:'Спрятаться в шкафу', pos:new THREE.Vector3(x,0,z), radius:1.7, collider });
    return g;
  }

  function tv(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    g.userData.kind = 'tv';
    box(0.9, 0.5, 0.7, M.woodDark, 0, 0.45, 0, g); // тумба
    box(0.85, 0.6, 0.5, M.black, 0, 1.0, 0, g); // корпус
    // экран со статикой
    const c = document.createElement('canvas');
    c.width = 128; c.height = 96;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.48),
      new THREE.MeshBasicMaterial({ map: tex }));
    screen.position.set(0, 1.0, 0.26);
    g.add(screen);
    g.userData.screenCanvas = c;
    g.userData.screenTex = tex;
    world.add(g);
    addCollider(x, z, 0.9, 0.7);
    return g;
  }

  function fridge(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    box(0.8, 1.9, 0.7, M.ceramic, 0, 0.95, 0, g);
    box(0.02, 0.5, 0.03, M.metal, 0.3, 1.3, 0.36, g);
    world.add(g);
    addCollider(x, z, 0.8, 0.7);
    return g;
  }

  function stove(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    box(0.7, 0.9, 0.65, M.metal, 0, 0.45, 0, g);
    cyl(0.14, 0.14, 0.02, M.black, -0.15, 0.91, 0, g);
    cyl(0.11, 0.11, 0.02, M.black, 0.15, 0.91, 0, g);
    world.add(g);
    addCollider(x, z, 0.7, 0.65);
    return g;
  }

  function tub(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    box(1.7, 0.55, 0.8, M.ceramic, 0, 0.28, 0, g);
    box(1.5, 0.05, 0.6, new THREE.MeshStandardMaterial({ color: 0x1a2a2a, roughness: 0.2 }), 0, 0.5, 0, g);
    cyl(0.03, 0.03, 0.3, M.metal, -0.7, 0.7, 0, g);
    world.add(g);
    addCollider(x, z, 1.7, 0.8);
    return g;
  }

  function sink(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    box(0.6, 0.85, 0.5, M.ceramic, 0, 0.42, 0, g);
    box(0.5, 0.06, 0.4, M.metal, 0, 0.86, 0, g);
    world.add(g);
    addCollider(x, z, 0.6, 0.5);
    return g;
  }

  function doll(x, z, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(x, 0, z); g.rotation.y = rotY;
    g.userData.kind = 'doll';
    // жуткая кукла: тело, голова, глаза
    cyl(0.09, 0.14, 0.5, M.ceramic, 0, 0.25, 0, g);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), M.ceramic);
    head.position.set(0, 0.62, 0);
    head.castShadow = true;
    g.add(head);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
    [-0.05, 0.05].forEach((ex) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), eyeMat);
      e.position.set(ex, 0.65, 0.11);
      g.add(e);
    });
    // трещина на голове
    box(0.01, 0.12, 0.01, M.black, 0.04, 0.7, 0.1, g);
    world.add(g);
    addCollider(x, z, 0.3, 0.3);
    return g;
  }

  function rug(x, z, w, d) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), M.rug);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.02, z);
    m.receiveShadow = true;
    world.add(m);
  }

  function ceilingLamp(x, z, flicker = false) {
    const g = new THREE.Group();
    g.position.set(x, HOUSE.wallH, z);
    cyl(0.02, 0.02, 0.25, M.metal, 0, -0.12, 0, g);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe8b0 }));
    bulb.position.y = -0.3;
    g.add(bulb);
    // Lamp glow is visual only; dozens of global point lights made every
    // fragment pay for lights from rooms and floors it cannot see.
    const light = { intensity: 6 };
    world.add(g);
    if (flicker) flickerLights.push({ light, bulb, base: 6, seed: Math.random() * 100 });
    return g;
  }

  // ----- расстановка по комнатам -----
  // Спальня (x -11..-3, z -8..-1)
  bed(-8.5, -5.5, Math.PI / 2);
  wardrobe(-10.2, -2.0, Math.PI / 2);
  table(-6, -7.0, 1.0, 0.6);
  chair(-6, -6.2, Math.PI);
  doll(-9.5, -3.2, 0.6);
  rug(-7, -4.5, 2.4, 2.0);
  ceilingLamp(-7, -4.5, true);

  // Ванная (x -3..3, z -8..-1)
  tub(1.8, -7.0, 0);
  sink(-2.0, -7.3, 0);
  // зеркало
  const mirror = box(0.8, 1.0, 0.04, new THREE.MeshStandardMaterial({ color: 0x8a9aaa, roughness: 0.1, metalness: 0.9 }), -2.0, 1.6, -7.55, world);
  mirror.castShadow = false;
  ceilingLamp(0, -4.5, false);

  // Кухня (x 3..11, z -8..-1)
  table(7, -4.5, 1.8, 1.0);
  chair(6.2, -3.6, Math.PI); chair(7.8, -3.6, Math.PI); chair(7, -5.4, 0);
  fridge(10.2, -7.2, -Math.PI / 2);
  stove(10.2, -5.8, -Math.PI / 2);
  bookshelf(3.6, -7.5, Math.PI / 2); // шкафчик
  ceilingLamp(7, -4.5, true);

  // Гостиная (x -11..-5, z -1..8)
  sofa(-7.6, 6.2, 0);
  tv(-10.3, 4.5, Math.PI / 2);
  table(-8, 4.5, 1.1, 0.6);
  bookshelf(-10.5, 0.5, Math.PI / 2);
  rug(-8, 4.5, 3.0, 2.4);
  ceilingLamp(-8, 4.5, true);

  // Прихожая (x -5..5, z -1..8)
  rug(0, 4.0, 2.0, 3.0);
  wardrobe(-4.2, 6.5, Math.PI / 2);
  table(4.2, 6.5, 0.9, 0.5);
  ceilingLamp(0, 3.5, false);

  // Кабинет (x 5..11, z -1..8)
  table(8, 1.5, 1.6, 0.8);
  chair(8, 2.4, Math.PI);
  bookshelf(10.5, 4.0, -Math.PI / 2);
  sofa(7, 6.5, 0);
  rug(8, 4.0, 2.6, 2.2);
  ceilingLamp(8, 4.0, false);

  // Мебель и свет северного крыла.
  bookshelf(-10, -15.4); bookshelf(-8.5, -15.4); bookshelf(-7, -15.4);
  table(-7, -12, 1.5, .8); chair(-7, -10.9, Math.PI);
  rug(-7, -12, 3, 2.4); ceilingLamp(-7, -11.5, true);
  table(0, -14.8, 1.6, .8); chair(1.2, -13.5, Math.PI);
  bookshelf(-2.4, -15.4); ceilingLamp(0, -12, false);
  bed(7.5, -14.1); doll(9, -10.5); wardrobe(10, -15.4);
  rug(7.5, -11.5, 3, 2.2); ceilingLamp(7, -12, true);
  // Nursery-only details, kept non-solid so the door, page and hiding place remain accessible.
  const nurseryArt=new THREE.Group();nurseryArt.position.set(10.8,1.8,-12.25);nurseryArt.rotation.y=-Math.PI/2;world.add(nurseryArt);
  const artPaper=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.8),new THREE.MeshBasicMaterial({color:0xb8a795}));nurseryArt.add(artPaper);
  for(const [x,y,color] of [[-.32,.12,0xc9a050],[0,-.08,0x638aa0],[.33,.16,0xab6860]]){
    const shape=new THREE.Mesh(new THREE.CircleGeometry(.12,5),new THREE.MeshBasicMaterial({color}));shape.position.set(x,y,.01);nurseryArt.add(shape);
  }
  const mobile=new THREE.Group();mobile.position.set(6.2,2.7,-13);world.add(mobile);
  for(const [x,color] of [[-.32,0x9e7c65],[0,0xb2a480],[.32,0x697b82]]){
    box(.025,.38,.025,M.metal,x,-.15,0,mobile);
    const star=new THREE.Mesh(new THREE.OctahedronGeometry(.12),new THREE.MeshStandardMaterial({color,roughness:.9}));star.position.set(x,-.39,0);mobile.add(star);
  }


  // ----- страницы -----
  const pageSpots = [
    { x: -6, z: -7.0, room: 'спальня' },
    { x: -2.0, z: -7.3, room: 'ванная' },
    { x: 7, z: -4.5, room: 'кухня' },
    { x: -8, z: 4.5, room: 'гостиная' },
    { x: 8, z: 1.5, room: 'кабинет' },
    { x: -7, z: -12, room: 'библиотека' },
    { x: 0, z: -14.8, room: 'архив' },
    { x: 7.5, z: -14.1, room: 'детская' },
  ];
  pageSpots.forEach((s, i) => {
    const g = new THREE.Group();
    g.position.set(s.x, 0.85, s.z);
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.38), M.paper);
    paper.rotation.x = -0.4;
    g.add(paper);
    const glow = { intensity: 1.2 }; // compatibility state, no extra GPU light
    world.add(g);
    pages.push({ group: g, paper, glow, pos: new THREE.Vector3(s.x, 0.85, s.z), taken: false, room: s.room, index: i });
    interactables.push({
      id: `page-${i}`, pos: new THREE.Vector3(s.x, 0.85, s.z),
      label: `Подобрать страницу (${s.room})`, radius: 2.0, pageIndex: i,
    });
  });

  // Progression props: a blue key, a fuse, and a breaker in the foyer.
  const questItems = [];
  function questItem(id, label, x, z, color, kind = 'key') {
    const group = new THREE.Group(); group.position.set(x,.85,z);
    if (kind === 'key') {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.12,.035,8,16),new THREE.MeshStandardMaterial({color,metalness:.65,roughness:.35})); ring.rotation.x=Math.PI/2; group.add(ring);
      box(.3,.05,.07,M.metal,.23,0,0,group);
    } else box(.3,.12,.14,new THREE.MeshStandardMaterial({color}),0,0,0,group);
    world.add(group);
    const item = {id,label,pos:new THREE.Vector3(x,0,z),radius:1.8,group,floor:0};
    questItems.push(item); interactables.push(item);
  }
  questItem('blueKey','Взять синий ключ',7,-4.5,0x4ca5df);
  questItem('fuse','Взять предохранитель',-7,-12,0xffcc55,'fuse');
  box(.55,.7,.16,M.metal,-4.5,1.3,4.8,world);
  interactables.push({id:'breaker',label:'Электрощит: вставить предохранитель',pos:new THREE.Vector3(-4,0,4.8),radius:1.5,floor:0});
  // Aligned full-height staircase below a matching opening. E transitions
  // between landings; it deliberately does not pretend to have slope physics.
  for (let i=0; i<17; i++) {
    const h = (i + 1) * .2;
    box(1.2, h, .27, M.woodDark, 1.1, h/2, 6.1 - i*.28, world);
  }
  for (const x of [.42,1.78]) {
    for (let i=0;i<5;i++) {
      const z=6.1-i*1.12, y=.4+i*.8;
      box(.08,.85,.08,M.woodDark,x,y,z,world);
    }
    const rail=box(.08,.08,5.0,M.woodLight,x,2.1,3.86,world);
    rail.rotation.x = -.62;
  }
  interactables.push({id:'stairs', label:'Подняться по лестнице на 2-й этаж',pos:new THREE.Vector3(1.1,0,6.1),radius:1.5,floor:0});
  interactables.push({id:'stairs', label:'Спуститься по лестнице на 1-й этаж',pos:new THREE.Vector3(1.1,0,1.3),radius:1.5,floor:1});
  const upper = buildUpper(world,colliders,interactables,doors);
  questItems.push(...upper.items);
  // Cull the entire unused storey; neither its furniture nor lamps should be rendered.
  const lower = new THREE.Group();
  for (const child of [...world.children]) if (child !== upper.group) lower.add(child);
  world.add(lower); upper.group.visible = false;

  // ----- точки патруля монстра -----
  const wp = [
    [-8, 4.5], [0, 3.5], [8, 4.0], [7, -4.5], [-7, -4.5], [0, -4.5],
    [-8, 4.5], [0, 6.5], [8, 1.5], [-2, -7.3], [8, 6.5], [0, -4.5],
  ];
  wp.forEach(([x, z]) => waypoints.push(new THREE.Vector3(x, 0, z)));

  // ----- монстр -----
  const monster = new THREE.Group();
  monster.userData.kind = 'monster';
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x62616b, emissive: 0x22202a, emissiveIntensity: 0.8, roughness: 1 });
  const body = cyl(0.28, 0.42, 1.9, bodyMat, 0, 1.15, 0, monster, 10);
  body.scale.z = 0.7;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), bodyMat);
  head.position.set(0, 2.35, 0);
  head.scale.set(0.85, 1.25, 0.9);
  head.castShadow = true;
  monster.add(head);
  const face = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), new THREE.MeshStandardMaterial({color: 0xc4b8aa, emissive: 0x4e2222, roughness: 1}));
  face.position.set(0, 2.37, .13); face.scale.set(.85, 1.2, .6); monster.add(face);
  // длинные руки
  const armL = cyl(0.05, 0.04, 1.5, bodyMat, -0.42, 1.1, 0, monster, 8);
  armL.rotation.z = 0.12;
  const armR = cyl(0.05, 0.04, 1.5, bodyMat, 0.42, 1.1, 0, monster, 8);
  armR.rotation.z = -0.12;
  const legL = cyl(.09, .08, 1.05, bodyMat, -.18, .52, 0, monster, 8);
  const legR = cyl(.09, .08, 1.05, bodyMat, .18, .52, 0, monster, 8);
  monster.userData.limbs = [armL, armR, legL, legR];
  // светящиеся глаза
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-0.09, 0.09].forEach((ex) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
    e.position.set(ex, 2.42, 0.255);
    monster.add(e);
  });
  // рот — чёрная щель
  box(0.16, 0.05, 0.02, new THREE.MeshBasicMaterial({ color: 0x000000 }), 0, 2.28, 0.255, monster);
  monster.position.set(8, 0, 6.5);
  monster.visible = false;
  world.add(monster);

  // ----- экстерьер: земля, деревья, луна -----
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120),
    new THREE.MeshStandardMaterial({ color: 0x0d140d, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  world.add(ground);

  const treeMat = new THREE.MeshStandardMaterial({ color: 0x0a1a0a, roughness: 1 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x1a120a, roughness: 1 });
  const treeSpots = [[-16, -6], [16, -10], [-15, 10], [15, 12], [-20, 2], [20, -2], [0, -14], [-8, 14], [10, 14]];
  treeSpots.forEach(([x, z]) => {
    const t = new THREE.Group();
    t.position.set(x, 0, z);
    cyl(0.12, 0.18, 2.2, trunkMat, 0, 1.1, 0, t, 7);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.6, 4.2, 8), treeMat);
    cone.position.y = 3.8;
    cone.castShadow = true;
    t.add(cone);
    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(1.1, 3.0, 8), treeMat);
    cone2.position.y = 5.6;
    t.add(cone2);
    t.rotation.y = Math.random() * Math.PI;
    world.add(t);
  });

  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 16),
    new THREE.MeshBasicMaterial({ color: 0xd8dce8 }));
  moon.position.set(-30, 26, -45);
  world.add(moon);

  // ----- свет -----
  scene.add(new THREE.AmbientLight(0x8490a0, 0.85));
  const moonLight = new THREE.DirectionalLight(0x4a5a8a, 0.35);
  moonLight.position.set(-20, 30, -25);
  moonLight.castShadow = false;
  moonLight.shadow.mapSize.set(1024, 1024);
  moonLight.shadow.camera.left = -20; moonLight.shadow.camera.right = 20;
  moonLight.shadow.camera.top = 20; moonLight.shadow.camera.bottom = -20;
  scene.add(moonLight);

  // Real Sketchfab character: ReShi / Gwyn, CC BY 4.0. Keep fallback until loaded.
  const manager = new THREE.LoadingManager();
  manager.setURLModifier(url => /\.(png|jpg|jpeg)$/i.test(url) ? `${import.meta.env?.BASE_URL || './'}models/monster-color.png` : url);
  const modelReady = new Promise(resolve => new FBXLoader(manager).load(`${import.meta.env?.BASE_URL || './'}models/monster-sepulchre.fbx`, model => {
    const bounds = new THREE.Box3().setFromObject(model);
    const height = bounds.getSize(new THREE.Vector3()).y;
    if (!height || !Number.isFinite(height)) { resolve(); return; }
    const texture = new THREE.TextureLoader().load(`${import.meta.env?.BASE_URL || './'}models/monster-color.png`);
    texture.colorSpace = THREE.SRGBColorSpace;
    model.scale.setScalar(2.35 / height);
    const normalized = new THREE.Box3().setFromObject(model);
    const center = normalized.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -normalized.min.y, -center.z);
    for (const child of monster.children) if (!child.isLight) child.visible = false;
    model.traverse(child => { if (child.isMesh) { child.frustumCulled = false; child.castShadow = true; child.material = new THREE.MeshStandardMaterial({map: texture, color: 0xffffff, roughness: .85, emissive: 0x120808}); } });
    monster.add(model);
    if (model.animations.length) {
      const mixer = new THREE.AnimationMixer(model);
      const clip = model.animations.find(a => /walk/i.test(a.name)) || model.animations[0];
      mixer.clipAction(clip).play(); monster.userData.mixer = mixer;
    }
    resolve();
  }, undefined, error => { console.warn('Monster model: ', error); resolve(); }));

  // ----- Sketchfab GLB (опционально) -----
  // Если пользователь положил .glb в public/models/ — подгружаем и заменяем процедурные.
  const sketchfabSlots = [
    { file: 'doll.glb', kind: 'doll', scale: 1 },
    { file: 'sofa.glb', kind: 'sofa', scale: 1 },
    { file: 'tv.glb', kind: 'tv', scale: 1 },
    { file: 'monster.glb', kind: 'monster', scale: 1 },
    { file: 'bed.glb', kind: 'bed', scale: 1 },
    { file: 'chair.glb', kind: 'chair', scale: 1 },
  ];
  const loader = new GLTFLoader();
  const base = import.meta.env?.BASE_URL || './';
  // CC0 Sketchfab beetle, adapted from the Objaverse mirror.
  loader.load(`${base}models/beetle.glb`, ({ scene: model }) => {
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const scale = 0.38 / Math.max(size.x, size.y, size.z);
    for (const [x, z, angle] of [[-6.3, -6.95, 0.7], [6.8, -4.4, 2.3], [8.25, 1.55, -1]]) {
      const wrapper = new THREE.Group();
      const bug = model.clone(true);
      bug.scale.setScalar(scale);
      const adjusted = new THREE.Box3().setFromObject(bug);
      const center = adjusted.getCenter(new THREE.Vector3());
      bug.position.set(-center.x, -adjusted.min.y, -center.z);
      wrapper.position.set(x, 0.76, z);
      wrapper.rotation.y = angle;
      wrapper.add(bug);
      world.add(wrapper);
    }
  }, undefined, (error) => console.warn('Beetle model failed to load', error));

  sketchfabSlots.forEach((slot) => {
    loader.load(`${base}models/${slot.file}`, (gltf) => {
      const model = gltf.scene;
      model.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      // Заменяем каждый экземпляр отдельно и приводим модель к размеру оригинала.
      const targets = [];
      world.traverse((o) => { if (o.isGroup && o.userData.kind === slot.kind) targets.push(o); });
      for (const target of targets) {
        const clone = model.clone(true);
        const bounds = new THREE.Box3().setFromObject(clone);
        const size = bounds.getSize(new THREE.Vector3());
        const height = { monster: 2.6, doll: 0.75, sofa: 1.1, tv: 1.3, bed: 1, chair: 1 }[slot.kind];
        if (size.y > 0) clone.scale.multiplyScalar(height / size.y);
        const scaledBounds = new THREE.Box3().setFromObject(clone);
        const center = scaledBounds.getCenter(new THREE.Vector3());
        clone.position.set(-center.x, -scaledBounds.min.y, -center.z);
        // Сохраняем контейнер, чтобы анимация монстра не отключила модель.
        for (const child of target.children) child.visible = false;
        target.add(clone);
      }
      console.log(`[Sketchfab] загружена модель: ${slot.file}`);
    }, undefined, () => {
      // файла нет — остаётся процедурная модель, это нормально
    });
  });

  return { colliders, flickerLights, pages, interactables, waypoints, monster, world, frontDoor, doors, questItems, upper, lower, modelReady };
}

// анимация статики ТВ
export function updateTV(world, t) {
  world.traverse((o) => {
    if (o.userData && o.userData.screenCanvas) {
      const c = o.userData.screenCanvas;
      const g = c.getContext('2d');
      const img = g.createImageData(c.width, c.height);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
      // иногда — лицо
      if (Math.random() < 0.02) {
        g.fillStyle = '#000';
        g.fillRect(40, 20, 48, 56);
        g.fillStyle = '#fff';
        g.fillRect(52, 36, 8, 8);
        g.fillRect(68, 36, 8, 8);
      }
      o.userData.screenTex.needsUpdate = true;
    }
  });
}
