// Wooden wedges hold ordinary open doors open; they never stop the Guardian.
export const MAX_WEDGES=2;
export const WEDGE_SUPPLIES=[
 {id:'wedge-basement',floor:2,x:5,z:-13},
 {id:'wedge-attic',floor:3,x:-7,z:-13},
 {id:'wedge-yard',floor:4,x:-6,z:-14},
];
const ids=new Set(WEDGE_SUPPLIES.map(s=>s.id)),usable=new Set([1,2,3]);
export const newWedges=()=>({carried:0,collected:[],doors:[]});
export function validWedges(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Number.isInteger(s.carried)&&s.carried>=0&&s.carried<=MAX_WEDGES&&
 Array.isArray(s.collected)&&new Set(s.collected).size===s.collected.length&&s.collected.every(x=>ids.has(x))&&
 Array.isArray(s.doors)&&new Set(s.doors).size===s.doors.length&&s.doors.every(x=>usable.has(x))&&s.carried+s.doors.length===s.collected.length;
}
export function collectWedge(s,id){
 if(!ids.has(id)||s.collected.includes(id))return {state:s,event:'invalid'};
 if(s.carried>=MAX_WEDGES)return {state:s,event:'full'};
 return {state:{...s,carried:s.carried+1,collected:[...s.collected,id]},event:'collected'};
}
export function toggleWedge(s,index,{open,monsterNear,visible}){
 if(!usable.has(index))return {state:s,event:'locked'};
 if(!open)return {state:s,event:'closed'};
 if(!visible)return {state:s,event:'blocked'};
 if(monsterNear)return {state:s,event:'danger'};
 if(s.doors.includes(index)){
  if(s.carried>=MAX_WEDGES)return {state:s,event:'full'};
  return {state:{...s,carried:s.carried+1,doors:s.doors.filter(x=>x!==index)},event:'removed'};
 }
 if(!s.carried)return {state:s,event:'empty'};
 return {state:{...s,carried:s.carried-1,doors:[...s.doors,index]},event:'placed'};
}
