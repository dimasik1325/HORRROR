import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hasLineOfSight,segmentHitsAABB} from '../src/line-of-sight.js';
const box={minX:-1,maxX:1,minZ:-1,maxZ:1,floor:0};
test('sight segments handle crossing, parallel, endpoint and tangent cases',()=>{
 assert.equal(segmentHitsAABB({x:-3,z:0},{x:3,z:0},box),true);
 assert.equal(segmentHitsAABB({x:2,z:-4},{x:2,z:4},box),false);
 assert.equal(segmentHitsAABB({x:1,z:-4},{x:1,z:4},box),true);
 assert.equal(segmentHitsAABB({x:-2,z:-2},{x:-1,z:-1},box),true);
 assert.equal(segmentHitsAABB({x:0,z:0},{x:0,z:0},box),true);
 assert.equal(segmentHitsAABB({x:2,z:2},{x:2,z:2},box),false);
});
test('only active colliders on the current floor block; target collider may be ignored',()=>{
 const a={x:-3,z:0},b={x:3,z:0}, upper={...box,floor:1}, open={...box,disabled:true};
 assert.equal(hasLineOfSight([box,upper,open],0,a,b),false);
 assert.equal(hasLineOfSight([box,upper,open],0,a,b,box),true);
 assert.equal(hasLineOfSight([box,upper],1,a,b),false);
 assert.equal(hasLineOfSight([box],1,a,b),true);
 assert.equal(hasLineOfSight([open],0,a,b),true);
});
