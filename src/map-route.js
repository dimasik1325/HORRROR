// Openable normal doors are considered passable for route planning. Barricades
// are not: the player must remove the plank before a route can cross them.
export function mapRouteColliders(colliders,doors,inventory,barricades){
 const byCollider=new Map(doors.map((door,index)=>[door.collider,{door,index}]));
 const blocked=new Set(barricades.doors);
 return colliders.map(c=>{
  const entry=byCollider.get(c);
  if(!entry)return c;
  const {door,index}=entry;
  if(!blocked.has(index)&&(!door.lock||inventory.has(door.lock+'Key')))return {...c,disabled:true};
  return c;
 });
}
