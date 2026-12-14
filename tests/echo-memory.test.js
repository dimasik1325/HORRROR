import {test} from 'node:test';import assert from 'node:assert/strict';
import {newEcho,validEcho,useEchoPanel,tickEcho,pressEcho,ECHO_PATTERNS,ECHO_BEAT,echoHideCooldown} from '../src/echo-memory.js';
const context={monsterNear:false};
test('three rounds replay in order, accept input and award a bounded persistent benefit',()=>{
 let s=newEcho();assert.ok(validEcho(s));assert.equal(useEchoPanel(s,null,{monsterNear:true}).event,'danger');
 for(const pattern of ECHO_PATTERNS){
  let {active}=useEchoPanel(s,null,context);const heard=[];
  for(let i=0;i<pattern.length;i++){const t=tickEcho(s,active,i===0?0:ECHO_BEAT);active=t.active;heard.push(t.note);}
  assert.deepEqual(heard,pattern);active=tickEcho(s,active,ECHO_BEAT).active;assert.equal(active.phase,'input');
  for(const note of pattern){const r=pressEcho(s,active,note);s=r.state;active=r.active;}
  assert.ok(validEcho(s));
 }
 assert.equal(s.solved,true);assert.equal(echoHideCooldown(8,s),6);assert.equal(useEchoPanel(s,null,context).event,'solved');
});
test('mistakes replay the same pattern and cancel never grants progress',()=>{
 const s=newEcho();let active=useEchoPanel(s,null,context).active;
 assert.equal(pressEcho(s,active,1).event,'listen');active=tickEcho(s,active,ECHO_PATTERNS[0].length*ECHO_BEAT).active;
 let wrong=pressEcho(s,active,2);assert.equal(wrong.event,'wrong');assert.equal(wrong.state,s);assert.equal(wrong.active.phase,'demo');
 const canceled=useEchoPanel(s,wrong.active,context);assert.equal(canceled.event,'cancel');assert.equal(canceled.state,s);
});
test('rejects forged state and invalid inputs',()=>{
 const s=newEcho();for(const bad of [null,{round:0,solved:true},{round:3,solved:false},{round:-1,solved:false},{...s,extra:1}])assert.equal(validEcho(bad),false);
 assert.equal(pressEcho(s,null,0).event,'inactive');
});
