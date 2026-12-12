import {test} from 'node:test';
import assert from 'node:assert/strict';
import {newWorkshopState,validWorkshopState,readWorkshopClue,pullWorkshopSwitch,claimWorkshopReward,flashlightDrainRate} from '../src/workshop-puzzle.js';

test('workshop requires clue, resets incorrect order and yields a permanent one-time upgrade',()=>{
  let state=newWorkshopState();
  assert.equal(pullWorkshopSwitch(state,'amber').event,'need-clue');
  assert.equal(claimWorkshopReward(state).event,'locked');
  state=readWorkshopClue(state);
  let result=pullWorkshopSwitch(state,'blue'); assert.equal(result.event,'wrong'); assert.equal(result.state.progress,0);
  result=pullWorkshopSwitch(result.state,'amber'); assert.equal(result.event,'correct');
  result=pullWorkshopSwitch(result.state,'red'); assert.equal(result.event,'wrong'); assert.equal(result.state.progress,0);
  for(const color of ['amber','blue','red']) result=pullWorkshopSwitch(result.state,color);
  assert.equal(result.event,'unlocked'); assert.equal(result.state.progress,3);
  assert.equal(pullWorkshopSwitch(result.state,'red').event,'solved');
  const reward=claimWorkshopReward(result.state); assert.equal(reward.event,'reward');
  assert.equal(claimWorkshopReward(reward.state).event,'claimed');
  assert.equal(flashlightDrainRate(state),3.2);
  assert.ok(Math.abs(flashlightDrainRate(reward.state)-2.24)<1e-10);
  assert.ok(validWorkshopState(reward.state));
});
test('inconsistent or forged workshop states are invalid',()=>{
  for(const invalid of [null,{}, {clue:false,progress:1,claimed:false},{clue:true,progress:4,claimed:false}, {clue:true,progress:2,claimed:true}, {clue:true,progress:3,claimed:'yes'}]) assert.ok(!validWorkshopState(invalid));
});
