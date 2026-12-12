import {test} from 'node:test';import assert from 'node:assert/strict';
import {OverwriteGuard} from '../src/overwrite-guard.js';
test('overwrite confirmation expires and is tied to the exact slot and prior contents',()=>{
 const g=new OverwriteGuard(10000);assert.equal(g.confirm(1,null,1),true);
 assert.equal(g.confirm(1,'old',100),false);assert.equal(g.confirm(2,'old',101),false);
 assert.equal(g.confirm(2,'changed',102),false);assert.equal(g.confirm(2,'changed',10103),false);
 assert.equal(g.confirm(2,'changed',10104),true);assert.equal(g.confirm(2,'changed',10105),false);
 g.reset();assert.equal(g.confirm(2,'changed',10106),false);
});
