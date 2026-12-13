import {test} from 'node:test';
import assert from 'node:assert/strict';
import {canEnterHiding,tickHiding,HIDE_DURATION,HIDE_COOLDOWN} from '../src/hiding.js';
test('cannot hide from a nearby monster that is watching',()=>{
  const threat={cooldown:0,monsterActive:true,sameFloor:true,distance:5,visible:true};
  assert.equal(canEnterHiding(threat),'watched');
  assert.equal(canEnterHiding({...threat,visible:false}),null);
  assert.equal(canEnterHiding({...threat,sameFloor:false}),null);
  assert.equal(canEnterHiding({...threat,cooldown:2}),'cooldown');
});
test('breath drains only when hidden; exhaustion forces exit with cooldown',()=>{
  const a=tickHiding({hidden:true,breath:1,cooldown:0},1);
  assert.deepEqual(a,{hidden:false,breath:0,cooldown:HIDE_COOLDOWN,exhausted:true});
  const b=tickHiding(a,4);
  assert.equal(b.breath,8); assert.equal(b.cooldown,4);
  assert.equal(tickHiding(b,100).breath,HIDE_DURATION);
});

test('peeking exposes a hiding player only to a nearby visible active Guardian',async()=>{
 const {canSpotPeek,PEEK_SIGHT_RANGE}=await import('../src/hiding.js');
 const danger={hidden:true,peeking:true,monsterActive:true,sameFloor:true,distance:PEEK_SIGHT_RANGE-.01,visible:true};
 assert.equal(canSpotPeek(danger),true);
 assert.equal(canSpotPeek({...danger,graceTimer:0}),true);
 for(const change of [{hidden:false},{peeking:false},{monsterActive:false},{sameFloor:false},{visible:false},{distance:PEEK_SIGHT_RANGE},{distance:NaN},{distance:-1},{graceTimer:.001}])assert.equal(canSpotPeek({...danger,...change}),false);
});
