// Saved coordinates from older builds or imported files can be inside newer
// furniture. Relocation is local and only performed if the grid says blocked.
export function repairPoint(grid,position){
 const [x,z]=grid.toCell(position), id=grid.id(x,z);
 if(!grid.cells[id]) return {position:{x:position.x,z:position.z},moved:false};
 const nearest=grid.nearest(position);
 return nearest<0?{position:{x:position.x,z:position.z},moved:false,unresolved:true}:{position:grid.toPosition(nearest),moved:true};
}
export function safeRestoreMonster({grid,clearanceGrid,monster,player,sameFloor,active}){
 const repaired=repairPoint(grid,monster);
 if(active && sameFloor && Math.hypot(repaired.position.x-player.x,repaired.position.z-player.z)<4){
  const spawn=grid.spawnAwayFrom(player,6,clearanceGrid);
  if(spawn) return {position:spawn,moved:true,grace:3};
  return {...repaired,grace:6};
 }
 return {...repaired,grace:3};
}
