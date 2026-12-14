// Independent caches, never shared across areas; inventories are player-owned.
export const STASHES=[
 {id:'stash-basement',floor:2,x:9,z:5,name:'Подвал и мастерская'},
 {id:'stash-attic',floor:3,x:8,z:5,name:'Чердак'},
 {id:'stash-yard',floor:4,x:5,z:5,name:'Двор и гараж'},
];
export const STASH_CAPACITY={batteries:4,stones:6};
export const newStashes=()=>Object.fromEntries(STASHES.map(s=>[s.id,{batteries:0,stones:0}]));
export function validStashes(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==STASHES.length)return false;
 return STASHES.every(({id})=>{
  const item=value[id];return !!item&&typeof item==='object'&&!Array.isArray(item)&&Object.keys(item).length===2&&
   Object.entries(STASH_CAPACITY).every(([k,max])=>Number.isSafeInteger(item[k])&&item[k]>=0&&item[k]<=max);
 });
}
export function transferStash(stashes,id,resource,direction,carried,capacity){
 if(!validStashes(stashes)||!Object.hasOwn(stashes,id)||!Object.hasOwn(STASH_CAPACITY,resource)||!['deposit','withdraw'].includes(direction)||
  !Number.isSafeInteger(carried)||!Number.isSafeInteger(capacity)||capacity<0||carried<0||carried>capacity)
  return {stashes,carried,event:'invalid'};
 const count=stashes[id][resource],stashCapacity=STASH_CAPACITY[resource];
 if(direction==='deposit'&&carried===0)return {stashes,carried,event:'empty-player'};
 if(direction==='deposit'&&count>=stashCapacity)return {stashes,carried,event:'full-stash'};
 if(direction==='withdraw'&&count===0)return {stashes,carried,event:'empty-stash'};
 if(direction==='withdraw'&&carried>=capacity)return {stashes,carried,event:'full-player'};
 const delta=direction==='deposit'?1:-1;
 return {stashes:{...stashes,[id]:{...stashes[id],[resource]:count+delta}},carried:carried-delta,event:direction};
}
