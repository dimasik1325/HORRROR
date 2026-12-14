import {test} from 'node:test';import assert from 'node:assert/strict';
import {ACHIEVEMENTS,ACHIEVEMENTS_KEY,parseAchievements,recordAchievement,filterAchievements,clearAchievements} from '../src/achievements.js';
function storage(){const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
test('real events unlock once; multiple tabs are merged, unrelated data survives',()=>{
 const s=storage();s.setItem('checkpoint','keep');let r=recordAchievement(s,[],'blueKey');assert.deepEqual(r.added,['firstKey']);assert.ok(r.persisted);
 r=recordAchievement(s,r.unlocked,'blueKey');assert.deepEqual(r.added,[]);
 const fromOther=recordAchievement(s,[],'power');assert.deepEqual(fromOther.unlocked,['firstKey','power']);assert.equal(s.getItem('checkpoint'),'keep');
 assert.deepEqual(parseAchievements(s.getItem(ACHIEVEMENTS_KEY)),fromOther.unlocked);
});
test('corrupt archives, unknown events and disabled storage are safe',()=>{
 for(const value of ['bad','{}',JSON.stringify({version:1,unlocked:['firstKey','firstKey']}),JSON.stringify({version:1,unlocked:['fake']})])assert.deepEqual(parseAchievements(value),[]);
 assert.deepEqual(recordAchievement(null,[],'blueKey'),{unlocked:['firstKey'],added:['firstKey'],persisted:false});
 assert.equal(recordAchievement(null,['power'],'not-real').unlocked[0],'power');
 assert.equal(new Set(ACHIEVEMENTS.map(a=>a.id)).size,ACHIEVEMENTS.length);
});
test('filters combine and cleanup requires the exact reviewed archive',()=>{
 const s=storage();recordAchievement(s,[],'blueKey');const raw=s.getItem(ACHIEVEMENTS_KEY);
 assert.equal(filterAchievements(['firstKey'],{query:'ключ'})[0].id,'firstKey');assert.ok(filterAchievements(['firstKey'],{category:'escape',onlyLocked:true}).every(a=>a.category==='escape'&&!a.unlocked));
 recordAchievement(s,['firstKey'],'power');assert.equal(clearAchievements(s,raw),'changed');assert.equal(clearAchievements(s,s.getItem(ACHIEVEMENTS_KEY)),'cleared');assert.equal(clearAchievements(null,null),'unavailable');
});

test('every milestone badge references an existing gameplay chronicle event',async()=>{
 const {CHRONICLE_EVENTS}=await import('../src/chronicle.js');
 for(const badge of ACHIEVEMENTS)assert.ok(['ending','contract'].includes(badge.event)||Object.hasOwn(CHRONICLE_EVENTS,badge.event),badge.id);
});
