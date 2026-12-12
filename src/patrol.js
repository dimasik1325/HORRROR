// Choose well-separated, reachable patrol points from the monster's current
// connected region. Rebuild after a door changes or the monster moves floors.
export function buildPatrolRoute(grid, origin, maxPoints=8) {
  const reachable=grid.search(origin,origin,true).cells;
  const candidates=reachable.filter(id=>{
    const x=id%grid.width,z=Math.floor(id/grid.width);
    return x%8===0 && z%8===0;
  }).map(id=>grid.toPosition(id));
  const chosen=[], anchors=[origin];
  while(chosen.length<maxPoints && candidates.length) {
    let best=-1,bestScore=0;
    for(let i=0;i<candidates.length;i++) {
      const p=candidates[i];
      const score=Math.min(...anchors.map(a=>(a.x-p.x)**2+(a.z-p.z)**2));
      if(score>bestScore) { bestScore=score; best=i; }
    }
    if(best<0 || bestScore<4) break;
    const [point]=candidates.splice(best,1); chosen.push(point); anchors.push(point);
  }
  return {points:chosen,reachable:new Set(reachable)};
}
export function patrolCacheValid(cache,grid,position) {
  if(!cache || cache.grid!==grid) return false;
  return cache.reachable.has(grid.nearest(position));
}
