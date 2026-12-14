import {test} from 'node:test';import assert from 'node:assert/strict';
import {mapDirections,formatMapDirection} from '../src/map-directions.js';
test('route instructions group cardinal segments and report grid distance',()=>{
 const route=mapDirections({x:0,z:0},[{x:.25,z:0},{x:.5,z:0},{x:.5,z:-.25},{x:.5,z:-.5},{x:.25,z:-.5}],true);
 assert.deepEqual(route.segments.map(s=>s.direction),['восток','север','запад']);assert.equal(route.distance,1.25);
 assert.equal(formatMapDirection(route.segments[0]),'восток · примерно 0.5 м');assert.equal(route.reached,true);
});
test('empty, blocked and very long routes have explicit honest summaries',()=>{
 assert.deepEqual(mapDirections({x:0,z:0},[],false),{distance:0,reached:false,segments:[],omitted:0});
 const route=mapDirections({x:0,z:0},[{x:0,z:1},{x:1,z:1},{x:1,z:2}],false,2);
 assert.deepEqual(route.segments.map(s=>s.direction),['юг','восток']);assert.equal(route.omitted,1);assert.equal(route.distance,3);
});
