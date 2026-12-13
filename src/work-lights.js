// Three optional powered lamps. A lamp helps only within its own unobstructed
// local area; it does not make a hiding player visible or affect other floors.
export const WORK_LIGHTS=[
 {id:'light-basement',floor:2,x:-4,z:-8,name:'Подвал'},
 {id:'light-attic',floor:3,x:2,z:-10,name:'Чердак'},
 {id:'light-yard',floor:4,x:-1,z:-9,name:'Двор'},
];
export const WORK_LIGHT_RADIUS=4;
export const WORK_LIGHT_NOISE=4;
const ids=new Set(WORK_LIGHTS.map(l=>l.id));
export const newWorkLights=()=>[];
export function validWorkLights(value){return Array.isArray(value)&&new Set(value).size===value.length&&value.every(id=>ids.has(id));}
export function toggleWorkLight(active,id,{powerOn,noiseBusy=false}){
 if(!validWorkLights(active)||!ids.has(id))return {active,event:'invalid'};
 if(!powerOn)return {active,event:'no-power'};
 if(noiseBusy)return {active,event:'busy'};
 const enabled=!active.includes(id);
 return {active:enabled?[...active,id]:active.filter(item=>item!==id),event:enabled?'on':'off'};
}
export function playerInWorkLight(active,{floor,position,hidden=false,visible}){
 if(hidden||!Array.isArray(active)||!active.length||!position||typeof visible!=='function')return false;
 return WORK_LIGHTS.some(l=>active.includes(l.id)&&l.floor===floor&&Math.hypot(l.x-position.x,l.z-position.z)<=WORK_LIGHT_RADIUS&&visible(l,position));
}
