// Optional single-use defensive flash: components are unique per playthrough.
export const FLASH_PARTS=[
 {id:'flash-lens',kind:'flashPart',name:'Линза',floor:3,x:-2,z:-14},
 {id:'flash-coil',kind:'flashPart',name:'Катушка',floor:4,x:4,z:-14},
 {id:'flash-cell',kind:'flashPart',name:'Конденсатор',floor:2,x:2,z:2},
];
export const FLASH_BENCH={id:'flash-bench',kind:'flashBench',floor:2,x:-4,z:4,label:'Собрать защитную вспышку'};
export const FLASH_DURATION=4;
const ids=new Set(FLASH_PARTS.map(p=>p.id));
export const newFlashDevice=()=>({parts:[],crafted:false,used:false});
export function validFlashDevice(s){
 return !!s && typeof s==='object'&&!Array.isArray(s)&&Array.isArray(s.parts)&&new Set(s.parts).size===s.parts.length&&s.parts.every(p=>ids.has(p))&&typeof s.crafted==='boolean'&&typeof s.used==='boolean'&&(!s.crafted||s.parts.length===ids.size)&&(!s.used||s.crafted);
}
export function collectFlashPart(s,id){return ids.has(id)&&!s.parts.includes(id)?{...s,parts:[...s.parts,id]}:s;}
export function craftFlash(s){
 if(s.crafted)return {state:s,event:s.used?'spent':'ready'};
 if(s.parts.length!==ids.size)return {state:s,event:'missing'};
 return {state:{...s,crafted:true},event:'crafted'};
}
// Refuse to waste the only charge unless the monster is visible and in range.
export function useFlash(s,{hidden,active,sameFloor,distance,visible}){
 if(!s.crafted||s.used)return {state:s,event:'empty'};
 if(hidden)return {state:s,event:'hidden'};
 if(!active||!sameFloor||distance>5||!visible)return {state:s,event:'no-target'};
 return {state:{...s,used:true},event:'flashed'};
}
