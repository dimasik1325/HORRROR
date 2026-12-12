// Fixed reusable-to-arm, single-trigger sound snares. Only the monster can
// trigger them; they never damage the player and never block navigation.
export const TRAPS=[
 {id:'snare-basement',floor:2,x:2,z:-1},
 {id:'snare-attic',floor:3,x:2,z:1},
 {id:'snare-yard',floor:4,x:-3,z:-1},
];
export const SNARE_RADIUS=1.2;
export const SNARE_STUN_SECONDS=3.5;
const ids=new Set(TRAPS.map(t=>t.id));
export const newTrapState=()=>({armed:[],spent:[]});
export function validTrapState(s){
 return !!s && typeof s==='object' && !Array.isArray(s) && ['armed','spent'].every(k=>Array.isArray(s[k])&&new Set(s[k]).size===s[k].length&&s[k].every(id=>ids.has(id))) && !s.armed.some(id=>s.spent.includes(id));
}
export function armTrap(s,id,{monsterActive,sameFloor,distance}){
 if(!ids.has(id)) return {state:s,event:'invalid'};
 if(s.spent.includes(id)) return {state:s,event:'spent'};
 if(s.armed.includes(id)) return {state:s,event:'armed'};
 if(monsterActive && sameFloor && distance<3) return {state:s,event:'danger'};
 return {state:{...s,armed:[...s.armed,id]},event:'ready'};
}
export function tripTrap(s,{floor,x,z}){
 const trap=TRAPS.find(t=>t.floor===floor && s.armed.includes(t.id) && Math.hypot(t.x-x,t.z-z)<SNARE_RADIUS);
 if(!trap) return {state:s,trap:null};
 return {state:{armed:s.armed.filter(id=>id!==trap.id),spent:[...s.spent,trap.id]},trap};
}
