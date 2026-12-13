import {test} from 'node:test';import assert from 'node:assert/strict';
import {WORK_LIGHTS,WORK_LIGHT_RADIUS,newWorkLights,validWorkLights,toggleWorkLight,playerInWorkLight} from '../src/work-lights.js';

test('lights require power, toggle individually and do not duplicate',()=>{
 const initial=newWorkLights(),id=WORK_LIGHTS[0].id;
 assert.equal(toggleWorkLight(initial,id,{powerOn:false}).event,'no-power');
 assert.equal(toggleWorkLight(initial,id,{powerOn:true,noiseBusy:true}).event,'busy');
 const on=toggleWorkLight(initial,id,{powerOn:true});assert.equal(on.event,'on');assert.deepEqual(initial,[]);
 assert.ok(validWorkLights(on.active));assert.equal(toggleWorkLight(on.active,id,{powerOn:true}).event,'off');
 assert.equal(validWorkLights([id,id]),false);assert.equal(validWorkLights(['bogus']),false);
});
test('light only helps in range on same floor without obstacles or hiding',()=>{
 const l=WORK_LIGHTS[0],active=[l.id],player={floor:l.floor,position:{x:l.x,z:l.z},visible:()=>true};
 assert.equal(playerInWorkLight(active,player),true);
 assert.equal(playerInWorkLight([],player),false);
 assert.equal(playerInWorkLight(active,{...player,floor:3}),false);
 assert.equal(playerInWorkLight(active,{...player,hidden:true}),false);
 assert.equal(playerInWorkLight(active,{...player,visible:()=>false}),false);
 assert.equal(playerInWorkLight(active,{...player,position:{x:l.x+WORK_LIGHT_RADIUS+.01,z:l.z}}),false);
});
