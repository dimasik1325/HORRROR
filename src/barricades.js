export const MAX_BOARDS=2;
export const BREAK_SECONDS=6;
export const BARRICADE_SUPPLIES=[
 {id:'board-basement',floor:2,x:-5,z:-1},
 {id:'board-attic',floor:3,x:-3,z:-4},
 {id:'board-yard',floor:4,x:3,z:-6},
];
// World door order is stable: blue lock, library, nursery, hallway, red lock.
const ids=new Set(BARRICADE_SUPPLIES.map(x=>x.id)), usable=new Set([1,2,3]);
export const newBarricades=()=>({boards:0,collected:[],doors:[]});
export function validBarricades(s){
 return !!s && typeof s==='object'&&!Array.isArray(s)&&Number.isInteger(s.boards)&&s.boards>=0&&s.boards<=MAX_BOARDS &&
  Array.isArray(s.collected)&&new Set(s.collected).size===s.collected.length&&s.collected.every(id=>ids.has(id)) &&
  Array.isArray(s.doors)&&new Set(s.doors).size===s.doors.length&&s.doors.every(id=>usable.has(id)) && s.boards+s.doors.length<=s.collected.length;
}
export function collectBoard(s,id){
 if(!ids.has(id)||s.collected.includes(id))return {state:s,event:'invalid'};
 if(s.boards>=MAX_BOARDS)return {state:s,event:'full'};
 return {state:{...s,boards:s.boards+1,collected:[...s.collected,id]},event:'collected'};
}
export function toggleBarricade(s,index,{open,monsterNear}){
 if(!usable.has(index))return {state:s,event:'locked'};
 if(open)return {state:s,event:'open'};
 if(monsterNear)return {state:s,event:'danger'};
 if(s.doors.includes(index)){
  if(s.boards>=MAX_BOARDS)return {state:s,event:'full'};
  return {state:{...s,boards:s.boards+1,doors:s.doors.filter(v=>v!==index)},event:'removed'};
 }
 if(!s.boards)return {state:s,event:'empty'};
 return {state:{...s,boards:s.boards-1,doors:[...s.doors,index]},event:'placed'};
}
export function breakBarricade(s,index){return s.doors.includes(index)?{...s,doors:s.doors.filter(v=>v!==index)}:s;}
