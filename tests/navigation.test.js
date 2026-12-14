import {test} from 'node:test';
import assert from 'node:assert/strict';
import {NavigationGrid} from '../src/navigation.js';
test('safe spawn and paths do not intersect expanded furniture', () => {
  const colliders=[{minX:-2,maxX:2,minZ:-2,maxZ:2}, {minX:3,maxX:4,minZ:-8,maxZ:6}];
  const nav=new NavigationGrid(colliders,0);
  for(let i=0;i<30;i++) {
    const spawn=nav.spawnAwayFrom({x:0,z:5},5);
    assert.ok(spawn); assert.ok(Math.hypot(spawn.x,spawn.z-5)>=5);
    assert.ok(!colliders.some(c=>spawn.x>=c.minX-.34&&spawn.x<=c.maxX+.34&&spawn.z>=c.minZ-.34&&spawn.z<=c.maxZ+.34));
    const result=nav.search(spawn,{x:0,z:5}); assert.ok(result.path.length>0); assert.ok(result.reached);
  }
});
test('closed doors block navigation until opened',()=>{
  const barrier={minX:-11,maxX:11,minZ:-.15,maxZ:.15};
  const closed=new NavigationGrid([barrier],0);
  assert.equal(closed.search({x:0,z:3},{x:0,z:-3}).reached,false);
  barrier.disabled=true;
  const open=new NavigationGrid([barrier],0);
  assert.equal(open.search({x:0,z:3},{x:0,z:-3}).reached,true);
});

test('A-star finds paths as short as the reference traversal and preserves unreachable fallback',()=>{
  const grid=new NavigationGrid([{floor:0,minX:-2,maxX:2,minZ:-5,maxZ:-4},{floor:0,minX:4,maxX:5,minZ:-9,maxZ:3}],0);
  function reference(from,target){
    const start=grid.nearest(from),[tx,tz]=grid.toCell(target),previous=new Int32Array(grid.cells.length).fill(-1),queue=[start];
    previous[start]=start; let best=start,bestDistance=Infinity;
    for(let head=0;head<queue.length;head++){
      const id=queue[head],x=id%grid.width,z=Math.floor(id/grid.width),d=(x-tx)**2+(z-tz)**2;
      if(d<bestDistance){best=id;bestDistance=d;} if(d===0) break;
      for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx,nz=z+dz;if(nx<0||nx>=grid.width||nz<0||nz>=grid.height)continue;
        const next=grid.id(nx,nz);if(grid.cells[next]||previous[next]!==-1)continue;
        previous[next]=id;queue.push(next);
      }
    }
    const path=[]; for(let id=best;id!==start;id=previous[id])path.push(grid.toPosition(id));path.reverse();return path;
  }
  for(const [from,to] of [[{x:0,z:6},{x:0,z:-12}],[{x:-8,z:-14},{x:8,z:4}],[{x:0,z:-4.5},{x:4.5,z:-3}]])
    assert.equal(grid.search(from,to).path.length,reference(from,to).length);
});

test('reused search buffers preserve earlier results across repeated traversals',()=>{
 const grid=new NavigationGrid([{minX:-1,maxX:1,minZ:-2,maxZ:-1}],0);
 const first=grid.search({x:0,z:5},{x:0,z:-10},true),path=structuredClone(first.path),cells=first.cells.slice();
 for(let i=0;i<8;i++)grid.search({x:-8,z:5},{x:8,z:-14});
 assert.deepEqual(first.path,path);assert.deepEqual(first.cells,cells);
 const again=grid.search({x:0,z:5},{x:0,z:-10},true);assert.deepEqual(again.path,path);assert.deepEqual(again.cells,cells);
});

test('normal path searches do not materialize the full visited grid',()=>{
 const grid=new NavigationGrid([],0),from={x:-7,z:5},to={x:8,z:-12};
 const path=grid.search(from,to),full=grid.search(from,to,true);
 assert.deepEqual(path.cells,[]);assert.ok(path.reached);assert.ok(path.path.length);
 assert.ok(full.cells.length>path.path.length);assert.equal(path.path.length,full.path.length);
});

test('spawn prefers eligible concealed positions but falls back in open areas',()=>{
 const grid=new NavigationGrid([],0), player={x:0,z:0};
 for(let i=0;i<10;i++){
  const spawn=grid.spawnAwayFrom(player,6,null,p=>p.x<0);
  assert.ok(spawn && spawn.x<0);
  assert.ok(Math.hypot(spawn.x-player.x,spawn.z-player.z)>=6);
  assert.ok(grid.search(player,spawn).reached);
 }
 const fallback=grid.spawnAwayFrom(player,6,null,()=>false);
 assert.ok(fallback && Math.hypot(fallback.x,fallback.z)>=6);
 assert.equal(grid.spawnAwayFrom(player,100,null,()=>true),null);
});

test('A-star paths stay optimal and collision-free over varied obstacles',()=>{
 let seed=23719;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/0x100000000;};
 for(let trial=0;trial<20;trial++){
  const obstacles=Array.from({length:12},()=>{const x=-9+18*random(),z=-14+20*random();return {minX:x,maxX:x+.3+random()*2,minZ:z,maxZ:z+.3+random()*2};});
  const grid=new NavigationGrid(obstacles,0),from={x:-8+16*random(),z:-13+18*random()},to={x:-8+16*random(),z:-13+18*random()};
  const actual=grid.search(from,to),reference=grid.search(from,to,true);
  assert.equal(actual.reached,reference.reached);
  assert.equal(actual.path.length,reference.path.length);
  let previous=grid.toPosition(actual.start);
  for(const point of actual.path){
   const [x,z]=grid.toCell(point);assert.equal(grid.cells[grid.id(x,z)],0);
   assert.ok(Math.abs(Math.hypot(point.x-previous.x,point.z-previous.z)-grid.step)<1e-8);previous=point;
  }
 }
});

test('unreachable targets return the same fallback as exhaustive traversal',()=>{
 const barrier={minX:-11,maxX:11,minZ:-.15,maxZ:.15};const grid=new NavigationGrid([barrier],0);
 const from={x:4,z:4},target={x:-3,z:-3},actual=grid.search(from,target),reference=grid.search(from,target,true);
 assert.equal(actual.reached,false);assert.deepEqual(actual.path,reference.path);assert.equal(actual.best,reference.best);
});

test('cached components preserve door isolation and are rebuilt with a new grid',()=>{
 const door={minX:-11,maxX:11,minZ:-.15,maxZ:.15};const old=new NavigationGrid([door],0);
 const from={x:0,z:3},to={x:0,z:-3};
 const start=old.nearest(from),target=old.nearest(to);assert.equal(old.connected(start,target),false);
 assert.equal(old.search(from,to).reached,false);door.disabled=true;
 const opened=new NavigationGrid([door],0);assert.equal(opened.connected(opened.nearest(from),opened.nearest(to)),true);
 assert.equal(opened.search(from,to).reached,true);assert.equal(old.search(from,to).reached,false);
});
