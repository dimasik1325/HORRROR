import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import * as THREE from 'three';
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js';

test('Sketchfab monster includes real mesh and walk animation', () => {
  const b = readFileSync('public/models/monster-sepulchre.fbx');
  globalThis.document ||= { createElementNS: () => ({ addEventListener(){}, removeEventListener(){}, set src(v){} }) };
  const model = new FBXLoader().parse(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  let meshes=0; model.traverse(o => { if(o.isSkinnedMesh) meshes++; });
  assert.ok(meshes > 0);
  assert.ok(model.animations.some(a => /walk/i.test(a.name)));
  const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3());
  assert.ok(Number.isFinite(size.y) && size.y > 0);
});

test('flashlight model and texture are included', () => {
  const dae = readFileSync('public/models/torch/model.dae', 'utf8');
  assert.match(dae, /<COLLADA/); assert.match(dae, /<geometry/);
  assert.ok(statSync('public/models/torch/textures/DefaultMaterial_albedo.jpg').size > 1000);
});
