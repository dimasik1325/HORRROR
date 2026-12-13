// A compact, testable navigation grid. Static walls and furniture are rasterized
// only after a door changes; searching never scans every collider per node.
export class NavigationGrid {
  constructor(colliders, floor, radius = .34, step = .25) {
    this.minX = -10.5; this.minZ = -15.5; this.step = step;
    this.width = 85; this.height = 93; this.floor = floor;
    this.cells = new Uint8Array(this.width * this.height);
    // A grid is searched synchronously; reuse working buffers across searches.
    this.previous = new Int32Array(this.cells.length);
    this.queue = new Int32Array(this.cells.length);
    for (const c of colliders) {
      if (c.disabled || (c.floor || 0) !== floor) continue;
      const x0 = Math.max(0, Math.ceil((c.minX-radius-this.minX)/step));
      const x1 = Math.min(this.width-1, Math.floor((c.maxX+radius-this.minX)/step));
      const z0 = Math.max(0, Math.ceil((c.minZ-radius-this.minZ)/step));
      const z1 = Math.min(this.height-1, Math.floor((c.maxZ+radius-this.minZ)/step));
      for (let z=z0; z<=z1; z++) for (let x=x0; x<=x1; x++) this.cells[this.id(x,z)] = 1;
    }
  }
  id(x,z) { return z*this.width+x; }
  toCell(p) { return [Math.max(0,Math.min(this.width-1,Math.round((p.x-this.minX)/this.step))), Math.max(0,Math.min(this.height-1,Math.round((p.z-this.minZ)/this.step)))]; }
  toPosition(id) { return { x:this.minX+(id%this.width)*this.step, z:this.minZ+Math.floor(id/this.width)*this.step }; }
  nearest(p) {
    const [cx,cz]=this.toCell(p);
    if (!this.cells[this.id(cx,cz)]) return this.id(cx,cz);
    for (let r=1; r<Math.max(this.width,this.height); r++) {
      let best=-1, bestD=Infinity;
      for (let z=Math.max(0,cz-r); z<=Math.min(this.height-1,cz+r); z++) for (let x=Math.max(0,cx-r); x<=Math.min(this.width-1,cx+r); x++) {
        if (Math.abs(x-cx)!==r && Math.abs(z-cz)!==r) continue;
        const id=this.id(x,z); if (this.cells[id]) continue;
        const d=(x-cx)**2+(z-cz)**2; if (d<bestD) { best=id; bestD=d; }
      }
      if (best>=0) return best;
    }
    return -1;
  }
  search(from, target, collectAll = false) {
    const start=this.nearest(from); if (start<0) return { path:[], reached:false, cells:[] };
    const [tx,tz]=this.toCell(target);
    const previous=this.previous, queue=this.queue; previous.fill(-1);
    let head=0,tail=0,best=start,bestDistance=Infinity; queue[tail++]=start; previous[start]=start;
    while(head<tail) {
      const id=queue[head++],x=id%this.width,z=Math.floor(id/this.width);
      const d=(x-tx)**2+(z-tz)**2; if(d<bestDistance) {best=id;bestDistance=d;}
      if (d === 0 && !collectAll) break;
      // Avoid allocating four direction arrays for every expanded node.
      // Preserve the old right, left, down, up ordering for stable paths.
      let n;
      if(x+1<this.width) { n=id+1; if(!this.cells[n] && previous[n]===-1) { previous[n]=id; queue[tail++]=n; } }
      if(x>0) { n=id-1; if(!this.cells[n] && previous[n]===-1) { previous[n]=id; queue[tail++]=n; } }
      if(z+1<this.height) { n=id+this.width; if(!this.cells[n] && previous[n]===-1) { previous[n]=id; queue[tail++]=n; } }
      if(z>0) { n=id-this.width; if(!this.cells[n] && previous[n]===-1) { previous[n]=id; queue[tail++]=n; } }
    }
    const path=[];
    for(let id=best;id!==start;id=previous[id]) path.push(this.toPosition(id));
    path.reverse();
    return { path, reached:bestDistance<=2, cells:collectAll ? Array.from(queue.subarray(0,tail)) : [], start, best };
  }
  // Spawn on the player's connected component, away from them and clear of furniture.
  spawnAwayFrom(player, minimumDistance = 7, clearanceGrid = null, preferred = null) {
    const result=this.search(player, player, true);
    const options=result.cells.filter(id => !clearanceGrid || !clearanceGrid.cells[id]).map(id=>this.toPosition(id)).filter(p=>Math.hypot(p.x-player.x,p.z-player.z)>=minimumDistance);
    if (!options.length) return null;
    // Prefer unseen reachable locations when available, but do not prevent a
    // spawn forever in open rooms. Clearance and reachability apply to both.
    const preferredOptions = preferred ? options.filter(preferred) : [];
    const candidates = preferredOptions.length ? preferredOptions : options;
    candidates.sort((a,b)=>Math.hypot(b.x-player.x,b.z-player.z)-Math.hypot(a.x-player.x,a.z-player.z));
    // Randomize among the farthest 15%, instead of always using one point.
    return candidates[Math.floor(Math.random()*Math.max(1,Math.ceil(candidates.length*.15)))];
  }
}
