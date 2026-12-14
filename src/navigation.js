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
    this.cost = new Int32Array(this.cells.length);
    this.heap = new Int32Array(this.cells.length);
    this.heapIndex = new Int32Array(this.cells.length);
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
  // Door changes replace the whole grid, so these labels remain valid until
  // the next replacement. Avoid running A* and then a full BFS for targets on
  // the other side of a locked door or a disconnected room.
  connected(start, target) {
    if(!this.components){
      const labels=new Int32Array(this.cells.length),queue=this.queue;let component=0;
      for(let root=0;root<labels.length;root++){
        if(this.cells[root]||labels[root])continue;
        component++;let head=0,tail=0;queue[tail++]=root;labels[root]=component;
        while(head<tail){
          const id=queue[head++],x=id%this.width,z=Math.floor(id/this.width);
          const visit=n=>{if(!this.cells[n]&&!labels[n]){labels[n]=component;queue[tail++]=n;}};
          if(x+1<this.width)visit(id+1);if(x>0)visit(id-1);
          if(z+1<this.height)visit(id+this.width);if(z>0)visit(id-this.width);
        }
      }
      this.components=labels;
    }
    return this.components[start]!==0 && this.components[start]===this.components[target];
  }
  // A* is used only when the target cell is free. If it is unreachable, the
  // exhaustive traversal below still returns the closest reachable cell.
  // The heap has one entry per cell, with decrease-key rather than duplicates.
  searchReachable(start, tx, tz, penalties = null) {
    const previous=this.previous, costs=this.cost, heap=this.heap, indices=this.heapIndex;
    previous.fill(-1); costs.fill(0x7fffffff); indices.fill(-1);
    const width=this.width, cells=this.cells;
    const distance=id=>Math.abs(id%width-tx)+Math.abs(Math.floor(id/width)-tz);
    const better=(a,b)=>{
      const fa=costs[a]+distance(a),fb=costs[b]+distance(b);
      return fa<fb || (fa===fb && (costs[a]>costs[b] || (costs[a]===costs[b] && a<b)));
    };
    let size=0;
    const swap=(i,j)=>{const a=heap[i],b=heap[j];heap[i]=b;heap[j]=a;indices[a]=j;indices[b]=i;};
    const rise=i=>{while(i>0){const parent=(i-1)>>1;if(!better(heap[i],heap[parent]))break;swap(i,parent);i=parent;}};
    const add=id=>{let i=indices[id];if(i<0){i=size++;heap[i]=id;indices[id]=i;}rise(i);};
    costs[start]=0;previous[start]=start;add(start);
    while(size){
      const id=heap[0];indices[id]=-2;size--;
      if(size){heap[0]=heap[size];indices[heap[0]]=0;let i=0;while(true){let child=i*2+1;if(child>=size)break;if(child+1<size&&better(heap[child+1],heap[child]))child++;if(!better(heap[child],heap[i]))break;swap(i,child);i=child;}}
      const x=id%width,z=Math.floor(id/width);
      if(x===tx && z===tz){const path=[];for(let n=id;n!==start;n=previous[n])path.push(this.toPosition(n));path.reverse();return {path,reached:true,cells:[],start,best:id};}
      const visit=n=>{if(cells[n]||indices[n]===-2)return;const cost=costs[id]+1+(penalties?.[n]??0);if(cost>=costs[n])return;costs[n]=cost;previous[n]=id;add(n);};
      if(x+1<this.width)visit(id+1);if(x>0)visit(id-1);if(z+1<this.height)visit(id+width);if(z>0)visit(id-width);
    }
    return null;
  }
  search(from, target, collectAll = false, penalties = null) {
    const start=this.nearest(from); if (start<0) return { path:[], reached:false, cells:[] };
    const [tx,tz]=this.toCell(target);
    if(!collectAll && !this.cells[this.id(tx,tz)] && this.connected(start,this.id(tx,tz))) {
      const result=this.searchReachable(start,tx,tz,penalties);if(result)return {...result,weighted:!!penalties};
    }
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
    return { path, reached:bestDistance<=2, cells:collectAll ? Array.from(queue.subarray(0,tail)) : [], start, best, weighted:false };
  }
  // Spawn on the player's connected component, away from them and clear of furniture.
  spawnAwayFrom(player, minimumDistance = 7, clearanceGrid = null, preferred = null) {
    const result=this.search(player, player, true);
    // Squared distances are computed once per candidate instead of repeatedly
    // running hypot while sorting thousands of cells. Keep both reachable and
    // concealed pools: failure to find concealment still has a safe fallback.
    const options=[],preferredOptions=[],minimumSquared=Math.max(0,minimumDistance)**2;
    for(const id of result.cells){
      if(clearanceGrid?.cells[id])continue;
      const point=this.toPosition(id),dx=point.x-player.x,dz=point.z-player.z;
      const distance=dx*dx+dz*dz;if(distance<minimumSquared)continue;
      const candidate={point,distance};options.push(candidate);
      if(preferred && preferred(point))preferredOptions.push(candidate);
    }
    if (!options.length) return null;
    const candidates = preferredOptions.length ? preferredOptions : options;
    candidates.sort((a,b)=>b.distance-a.distance);
    // Randomize among the farthest 15%, instead of always using one point.
    return candidates[Math.floor(Math.random()*Math.max(1,Math.ceil(candidates.length*.15)))].point;
  }
}
