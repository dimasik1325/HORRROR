import {test} from 'node:test';import assert from 'node:assert/strict';
import * as THREE from 'three';import {readFileSync} from 'node:fs';
import {fitGarageModel} from '../src/garage-model.js';
test('garage car is centered, grounded and fits within existing collider',()=>{
 const group=new THREE.Group(),mesh=new THREE.Mesh(new THREE.BoxGeometry(20,12,40));mesh.position.set(100,8,-400);group.add(mesh);
 assert.equal(fitGarageModel(group),true);const b=new THREE.Box3().setFromObject(group),size=b.getSize(new THREE.Vector3());
 assert.ok(size.x<=2.5+1e-9&&size.y<=1.8+1e-9&&size.z<=3.6+1e-9);
 assert.ok(Math.abs((b.min.x+b.max.x)/2)<1e-8&&Math.abs((b.min.z+b.max.z)/2)<1e-8&&Math.abs(b.min.y)<1e-8);
 assert.equal(mesh.castShadow,true);assert.equal(fitGarageModel(new THREE.Group()),false);
});
test('bundled sedan is reduced from the credited Sketchfab asset and keeps attribution metadata',()=>{
 const file=readFileSync(new URL('../public/models/family-sedan.glb',import.meta.url));
 assert.equal(file.toString('utf8',0,4),'glTF');assert.ok(file.length<1024*1024);
 const n=file.readUInt32LE(12),meta=JSON.parse(file.subarray(20,20+n).toString('utf8'));
 assert.match(meta.asset.extras.source,/sketchfab\.com\/3d-models\/generic-passenger-car-pack/);
 assert.match(meta.asset.extras.author,/Comrade1280/);assert.match(meta.asset.extras.license,/CC-BY-4\.0/);
 assert.equal(meta.meshes.length,5);assert.equal(meta.images.length,5);
});
