// An optional, single-use obscurant. It does not stop sound, contact, an
// ongoing search, or a Guardian that already knows the player's last position.
export const SMOKE_DURATION=8,SMOKE_RADIUS=2.5;
export const SMOKE_PARTS=[
 {id:'smoke-canister',kind:'smokePart',floor:4,x:9,z:-9,name:'Пустой баллон'},
 {id:'smoke-powder',kind:'smokePart',floor:5,x:-3,z:-2,name:'Дымовой состав'},
 {id:'smoke-igniter',kind:'smokePart',floor:6,x:9,z:-1,name:'Запал'},
];
export const SMOKE_BENCH={id:'smoke-bench',kind:'smokeBench',floor:6,x:-9,z:-14,label:'Собрать дымовую завесу'};
const ids=new Set(SMOKE_PARTS.map(part=>part.id));
const within=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
export const newSmokeDevice=()=>({parts:[],crafted:false,used:false,cloud:null});
export function validSmokeDevice(s){
 if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).length!==4||!Array.isArray(s.parts)||new Set(s.parts).size!==s.parts.length||!s.parts.every(id=>ids.has(id))||typeof s.crafted!=='boolean'||typeof s.used!=='boolean')return false;
 if((s.crafted&&s.parts.length!==ids.size)||(s.used&&!s.crafted))return false;
 if(s.cloud===null)return true;
 const c=s.cloud;
 return s.used&&!!c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).length===4&&Number.isInteger(c.floor)&&within(c.floor,0,6)&&within(c.x,-10.6,10.6)&&within(c.z,-15.6,7.6)&&within(c.remaining,Number.MIN_VALUE,SMOKE_DURATION);
}
export function collectSmokePart(s,id){return ids.has(id)&&!s.parts.includes(id)?{...s,parts:[...s.parts,id]}:s;}
export function craftSmokeDevice(s,{monsterNear}){
 if(s.crafted)return {state:s,event:'already'};
 if(monsterNear)return {state:s,event:'danger'};
 if(s.parts.length!==ids.size)return {state:s,event:'missing'};
 return {state:{...s,crafted:true},event:'crafted'};
}
export function releaseSmoke(s,{hidden,floor,x,z}){
 if(!s.crafted)return {state:s,event:'missing'};
 if(s.used)return {state:s,event:'spent'};
 if(hidden)return {state:s,event:'hidden'};
 if(!Number.isInteger(floor)||!within(floor,0,6)||!within(x,-10.6,10.6)||!within(z,-15.6,7.6))return {state:s,event:'invalid'};
 return {state:{...s,used:true,cloud:{floor,x,z,remaining:SMOKE_DURATION}},event:'released'};
}
export function tickSmoke(s,dt){
 if(!s.cloud)return s;
 const elapsed=Number.isFinite(dt)?Math.max(0,dt):0,remaining=Math.max(0,s.cloud.remaining-elapsed);
 return {...s,cloud:remaining>0?{...s.cloud,remaining}:null};
}
// True only if the actual segment crosses the cloud on its floor. A cloud
// behind the observer or target cannot obscure an otherwise clear sight line.
export function smokeObscures(s,floor,from,to){
 const c=s.cloud;if(!c||c.floor!==floor||![from?.x,from?.z,to?.x,to?.z].every(Number.isFinite))return false;
 const dx=to.x-from.x,dz=to.z-from.z,len=dx*dx+dz*dz;
 const t=len===0?0:Math.max(0,Math.min(1,((c.x-from.x)*dx+(c.z-from.z)*dz)/len));
 return Math.hypot(from.x+t*dx-c.x,from.z+t*dz-c.z)<=SMOKE_RADIUS;
}
