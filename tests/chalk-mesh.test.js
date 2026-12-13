import {test} from 'node:test';import assert from 'node:assert/strict';
import * as THREE from 'three';
import {createChalkMeshes,updateChalkMeshes} from '../src/chalk-mesh.js';
import {MAX_CHALK_MARKS} from '../src/chalk.js';
test('arrows are pooled, point in the view direction, and show only on their floor',()=>{
 const scene=new THREE.Scene(),pool=createChalkMeshes(scene);
 assert.equal(pool.length,MAX_CHALK_MARKS);assert.equal(scene.children.length,MAX_CHALK_MARKS);
 assert.ok(pool.every(m=>!m.visible));assert.equal(pool[0].children[0].geometry,pool[1].children[0].geometry);
 const marks=[{floor:0,x:2,z:-3,yaw:Math.PI/2},{floor:3,x:-4,z:5,yaw:0}];
 updateChalkMeshes(pool,marks,0);assert.equal(pool[0].visible,true);assert.equal(pool[1].visible,false);
 assert.equal(pool[0].position.y,.045);assert.equal(pool[0].rotation.y,Math.PI/2);
 const direction=new THREE.Vector3(0,0,-1).applyEuler(pool[0].rotation);assert.ok(direction.x<-.999);
 updateChalkMeshes(pool,marks,3);assert.equal(pool[0].visible,false);assert.equal(pool[1].visible,true);
 assert.ok(Math.abs(pool[1].position.y-(3*3.4+.045))<1e-10);
 updateChalkMeshes(pool,[],3);assert.ok(pool.every(m=>!m.visible));
});
