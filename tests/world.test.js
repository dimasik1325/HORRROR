import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';
import { buildWorld } from '../src/world.js';

// Canvas drawing is irrelevant to map navigation in this headless test.
const ctx = new Proxy({}, { get: (_, p) => p === 'createImageData' ? () => ({ data: new Uint8Array() }) : () => {}, set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
GLTFLoader.prototype.load = function () {};
FBXLoader.prototype.load = function () {};

function reachable(world, floor = 0, sx = 0, sz = 6.2) {
  const step = .25, width = 85, height = 93, minX = -10.5, minZ = -15.5;
  const id = (x, z) => z * width + x;
  const position = i => [minX + (i % width) * step, minZ + Math.floor(i / width) * step];
  const start = id(Math.round((sx-minX)/step), Math.round((sz-minZ)/step));
  const seen = new Set([start]), queue = [start];
  const blocked = (x,z) => world.colliders.some(c => !c.disabled && (c.floor || 0) === floor && x > c.minX-.35 && x < c.maxX+.35 && z > c.minZ-.35 && z < c.maxZ+.35);
  for(let i=0;i<queue.length;i++) {
    const current = queue[i], x=current%width, z=Math.floor(current/width);
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx=x+dx,nz=z+dz,n=id(nx,nz);
      if(nx<0||nx>=width||nz<0||nz>=height||seen.has(n)) continue;
      const [px,pz]=position(n); if(blocked(px,pz)) continue;
      seen.add(n); queue.push(n);
    }
  }
  return [...seen].map(position);
}

test('all diary pages are reachable after opening interior doors', () => {
  const world = buildWorld(new THREE.Scene());
  assert.equal(world.pages.length, 8);
  assert.equal(world.doors.length, 5);
  for (const door of world.doors) door.collider.disabled = true;
  const cells = reachable(world);
  for (const page of world.pages) {
    const distance = Math.min(...cells.map(([x,z]) => Math.hypot(x-page.pos.x,z-page.pos.z)));
    assert.ok(Math.hypot(distance, page.pos.y) < 2, `${page.room}: nearest ${distance}`);
  }
});

test('doors can be reached and opened in sequence from the entrance', () => {
  const world = buildWorld(new THREE.Scene());
  let changed = true;
  while (changed) {
    changed = false;
    const cells = reachable(world);
    for (const it of world.interactables.filter(i => i.id === 'door' && (i.floor || 0) === 0 && !i.door.collider.disabled)) {
      if (cells.some(([x,z]) => Math.hypot(x-it.pos.x,z-it.pos.z) < it.radius)) {
        it.door.collider.disabled = true; changed = true;
      }
    }
  }
  assert.ok(world.doors.filter(d => !d.floor).every(d => d.collider.disabled));
  const cells = reachable(world);
  for (const page of world.pages) assert.ok(cells.some(([x,z]) => Math.hypot(x-page.pos.x,z-page.pos.z,page.pos.y) < 2), page.room);
  const exit = world.interactables.find(i => i.id === 'frontdoor');
  assert.ok(cells.some(([x,z]) => Math.hypot(x-exit.pos.x,z-exit.pos.z,exit.pos.y) < exit.radius));
});


test('quest route spans both floors and both locks guard the intended areas', () => {
  const world = buildWorld(new THREE.Scene());
  const downstairs = reachable(world);
  const blueKey = world.questItems.find(i => i.id === 'blueKey');
  const fuse = world.questItems.find(i => i.id === 'fuse');
  const blueDoor = world.doors.find(d => d.lock === 'blue');
  assert.ok(downstairs.some(([x,z]) => Math.hypot(x-blueKey.pos.x,z-blueKey.pos.z) < blueKey.radius), 'blue key accessible');
  assert.ok(!downstairs.some(([x,z]) => Math.hypot(x-fuse.pos.x,z-fuse.pos.z) < fuse.radius), 'closed blue door protects fuse');
  for (const door of world.doors.filter(d => !d.floor)) door.collider.disabled = true;
  const openDown = reachable(world);
  assert.ok(openDown.some(([x,z]) => Math.hypot(x-fuse.pos.x,z-fuse.pos.z) < fuse.radius));
  for (const id of ['breaker','stairs']) {
    const it = world.interactables.find(i => i.id === id && !i.floor);
    assert.ok(openDown.some(([x,z]) => Math.hypot(x-it.pos.x,z-it.pos.z) < it.radius), id);
  }
  const redKey = world.questItems.find(i => i.id === 'redKey');
  const exitKey = world.questItems.find(i => i.id === 'exitKey');
  const upper = reachable(world,1,0,5.8);
  assert.ok(upper.some(([x,z]) => Math.hypot(x-redKey.pos.x,z-redKey.pos.z) < redKey.radius));
  assert.ok(!upper.some(([x,z]) => Math.hypot(x-exitKey.pos.x,z-exitKey.pos.z) < exitKey.radius));
  world.doors.find(d => d.lock === 'red').collider.disabled = true;
  assert.ok(reachable(world,1,0,5.8).some(([x,z]) => Math.hypot(x-exitKey.pos.x,z-exitKey.pos.z) < exitKey.radius));
  assert.ok(blueDoor);
});

test('monster spawns away from furniture and can travel in real floor layouts', async () => {
  const {NavigationGrid} = await import('../src/navigation.js');
  const world = buildWorld(new THREE.Scene());
  for (const door of world.doors) door.collider.disabled = true;
  for (const [floor, player] of [[0,{x:0,z:6.2}],[0,{x:9,z:-3}],[1,{x:0,z:1.1}]]) {
    const nav = new NavigationGrid(world.colliders, floor);
    const clearance = new NavigationGrid(world.colliders, floor, 1.2);
    const spawn = nav.spawnAwayFrom(player, 6, clearance);
    assert.ok(spawn, `floor ${floor}: no safe spawn`);
    assert.ok(Math.hypot(spawn.x-player.x,spawn.z-player.z)>=6);
    const [sx,sz] = clearance.toCell(spawn);
    assert.equal(clearance.cells[clearance.id(sx,sz)],0);
    const path = nav.search(spawn, player);
    assert.ok(path.reached && path.path.length>2, `floor ${floor}: no movement path`);
  }
});


test('stairs connect matching clear landings on both floors', () => {
  const world = buildWorld(new THREE.Scene());
  const lower = world.interactables.find(i => i.id === 'stairs' && !i.floor);
  const upper = world.interactables.find(i => i.id === 'stairs' && i.floor === 1);
  assert.equal(lower.pos.x, upper.pos.x);
  assert.ok(upper.pos.z < lower.pos.z);
  assert.ok(reachable(world,0,0,6.2).some(([x,z]) => Math.hypot(x-lower.pos.x,z-lower.pos.z) < lower.radius));
  assert.ok(reachable(world,1,1.1,1.1).some(([x,z]) => Math.hypot(x-upper.pos.x,z-upper.pos.z) < upper.radius));
});

test('monster gets a clear reachable spawn even with initially closed doors', async () => {
  const {NavigationGrid} = await import('../src/navigation.js');
  const world = buildWorld(new THREE.Scene());
  const player = {x:0,z:6.2};
  const grid = new NavigationGrid(world.colliders,0);
  const spawn = grid.spawnAwayFrom(player,6,new NavigationGrid(world.colliders,0,1.2));
  assert.ok(spawn);
  assert.ok(grid.search(spawn,player).reached);
});

test('hiding places are present and reachable on both floors', () => {
  const world = buildWorld(new THREE.Scene());
  world.doors.forEach(door => { door.collider.disabled = true; });
  for (const floor of [0,1]) {
    const spots = world.interactables.filter(i => i.id === 'hide' && (i.floor || 0) === floor);
    assert.ok(spots.length >= 2, `floor ${floor}`);
    const cells = reachable(world, floor, floor ? 1.1 : 0, floor ? 1.1 : 6.2);
    for (const spot of spots) {
      assert.ok(spot.collider && world.colliders.includes(spot.collider));
      assert.ok(cells.some(([x,z])=>Math.hypot(x-spot.pos.x,z-spot.pos.z)<spot.radius), `unreachable wardrobe on floor ${floor}`);
    }
  }
});

test('concealed monster spawn selection uses real house line of sight', async () => {
  const {NavigationGrid} = await import('../src/navigation.js');
  const {hasLineOfSight} = await import('../src/line-of-sight.js');
  const world=buildWorld(new THREE.Scene());
  world.doors.forEach(door => {door.collider.disabled=true;});
  const player={x:0,z:6.2}, grid=new NavigationGrid(world.colliders,0);
  const clearance=new NavigationGrid(world.colliders,0,1.2);
  for(let i=0;i<5;i++){
    const spawn=grid.spawnAwayFrom(player,6,clearance,p=>!hasLineOfSight(world.colliders,0,player,p));
    assert.ok(spawn && grid.search(player,spawn).reached);
    assert.equal(hasLineOfSight(world.colliders,0,player,spawn),false);
    const [x,z]=clearance.toCell(spawn);assert.equal(clearance.cells[clearance.id(x,z)],0);
  }
});
