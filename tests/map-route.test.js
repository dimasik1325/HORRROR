import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mapRouteColliders} from '../src/map-route.js';
test('routes respect barricades and keys without modifying world collisions',()=>{
 const plain={disabled:false},locked={disabled:false},wall={disabled:false};
 const doors=[{collider:plain},{collider:locked,lock:'blue'}],colliders=[plain,locked,wall];
 let result=mapRouteColliders(colliders,doors,new Set(),{doors:[0]});
 assert.equal(result[0].disabled,false);assert.equal(result[1].disabled,false);assert.equal(result[2],wall);
 result=mapRouteColliders(colliders,doors,new Set(['blueKey']),{doors:[]});
 assert.equal(result[0].disabled,true);assert.equal(result[1].disabled,true);assert.equal(plain.disabled,false);assert.equal(locked.disabled,false);
});
