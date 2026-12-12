import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newSecretState,readSecretClue,useSecretHatch,validSecretState} from '../src/secret-exit.js';
import {newPumpState} from '../src/pump-quest.js';
import {newAtticState} from '../src/attic-puzzle.js';
import {routeForOptional} from '../src/quest-routing.js';
test('old passage requires clue, drained basement, restored melody, then explicit exit',()=>{
 let secret=newSecretState(),pump=newPumpState(),attic=newAtticState();
 assert.equal(useSecretHatch(secret,{pump,attic}).event,'need-clue'); secret=readSecretClue(secret);
 assert.equal(useSecretHatch(secret,{pump,attic}).event,'need-drain'); pump={valve:true,drained:true};
 assert.equal(useSecretHatch(secret,{pump,attic}).event,'need-melody'); attic={clue:true,discs:[1,2,3],solved:true};
 const result=useSecretHatch(secret,{pump,attic}); assert.equal(result.event,'opened'); secret=result.state;
 assert.ok(validSecretState(secret)); assert.equal(useSecretHatch(secret,{pump,attic}).event,'escape');
 assert.equal(validSecretState({clue:false,open:true}),false);
});
test('secret route follows prerequisites without skipping power or floor transfers',()=>{
 let ctx={secret:newSecretState(),pump:newPumpState(),attic:newAtticState(),floor:0,powerOn:false,mainMarker:[-4,4.8]};
 assert.match(routeForOptional('secret',ctx).label,/двор|дверь/i);
 ctx.secret=readSecretClue(ctx.secret); ctx.floor=2; assert.match(routeForOptional('secret',ctx).label,/клапан/);
 ctx.pump={valve:true,drained:false}; assert.match(routeForOptional('secret',ctx).label,/питани/);
 ctx.pump.drained=true;ctx.powerOn=true;assert.match(routeForOptional('secret',ctx).label,/прихожую|письмо/);
 ctx.attic={clue:true,discs:[1,2,3],solved:true};assert.match(routeForOptional('secret',ctx).label,/люк/);
});

test('tunnel wheel requires the opened hatch and routes to the mechanical exit',async()=>{
 const {openTunnelGate}=await import('../src/secret-exit.js');let secret=newSecretState();
 assert.equal(openTunnelGate(secret).gate,undefined);
 secret={clue:true,open:true};const c={secret,floor:5,pump:{drained:true},attic:{solved:true},powerOn:true,mainMarker:[0,0]};
 assert.match(routeForOptional('secret',c).label,/колесо/i);
 c.secret=openTunnelGate(secret);assert.ok(validSecretState(c.secret));assert.match(routeForOptional('secret',c).label,/выйти/i);
 assert.equal(validSecretState({clue:true,open:false,gate:true}),false);
});
