// Optional replay mode: permute only renewable-inventory pickup locations on
// the SAME floor. Story keys, quest parts, clues, exits and hazards never move.
export const RESOURCE_SEED_MAX=2147483647;
export const RESOURCE_GROUPS=Object.freeze([
 ['battery-basement','stone-basement','photo-basement'],
 ['battery-attic','stone-attic','photo-attic'],
 ['battery-garage','stone-yard','photo-yard'],
]);
export const validResourceSeed=value=>Number.isSafeInteger(value)&&value>=0&&value<=RESOURCE_SEED_MAX;
// A fixed integer generator is used only for layout generation, not security.
function generator(seed){let state=seed>>>0;return ()=>{state=(state+0x6d2b79f5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
export function createResourceShuffler(pickups){
 const groups=RESOURCE_GROUPS.map(ids=>ids.map(id=>{
  const item=pickups.find(p=>p.id===id);if(!item||!item.pos||!item.group)throw Error(`Missing resource ${id}`);
  return {item,x:item.pos.x,z:item.pos.z,floor:item.floor};
 }));
 if(groups.some(group=>new Set(group.map(x=>x.floor)).size!==1))throw Error('Resource group crosses floors');
 return seed=>{
  if(!validResourceSeed(seed))throw Error('Invalid resource seed');
  const random=generator(seed);
  for(const group of groups){
   const locations=group.map(({x,z})=>({x,z}));
   if(seed!==0)for(let i=locations.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[locations[i],locations[j]]=[locations[j],locations[i]];}
   group.forEach(({item},i)=>{const p=locations[i];item.pos.x=p.x;item.pos.z=p.z;item.group.position.x=p.x;item.group.position.z=p.z;});
  }
 };
}
