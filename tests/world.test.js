import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { buildWorld } from '../src/world.js';

// Canvas drawing is irrelevant to map navigation in this headless test.
const ctx = new Proxy({}, { get: (_, p) => p === 'createImageData' ? () => ({ data: new Uint8Array() }) : () => {}, set: () => true });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
GLTFLoader.prototype.load = function () {};

function reachable(world) {
  const step = .25, width = 85, height = 93, minX = -10.5, minZ = -15.5;
  const id = (x, z) => z * width + x;
  const position = i => [minX + (i % width) * step, minZ + Math.floor(i / width) * step];
  const start = id(Math.round((0-minX)/step), Math.round((6.2-minZ)/step));
  const seen = new Set([start]), queue = [start];
  const blocked = (x,z) => world.colliders.some(c => !c.disabled && x > c.minX-.35 && x < c.maxX+.35 && z > c.minZ-.35 && z < c.maxZ+.35);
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
  assert.equal(world.doors.length, 4);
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
    for (const it of world.interactables.filter(i => i.id === 'door' && !i.door.collider.disabled)) {
      if (cells.some(([x,z]) => Math.hypot(x-it.pos.x,z-it.pos.z) < it.radius)) {
        it.door.collider.disabled = true; changed = true;
      }
    }
  }
  assert.ok(world.doors.every(d => d.collider.disabled));
  const cells = reachable(world);
  for (const page of world.pages) assert.ok(cells.some(([x,z]) => Math.hypot(x-page.pos.x,z-page.pos.z,page.pos.y) < 2), page.room);
  const exit = world.interactables.find(i => i.id === 'frontdoor');
  assert.ok(cells.some(([x,z]) => Math.hypot(x-exit.pos.x,z-exit.pos.z,exit.pos.y) < exit.radius));
});
