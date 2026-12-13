// A reusable delayed distraction. Its transient clock is never written into a
// checkpoint: saving waits until it has stopped, while cooldown is persisted.
export const CLOCK_PARTS=[
 {id:'clock-spring',kind:'clockPart',name:'Пружина',floor:2,x:-2,z:-14},
 {id:'clock-bell',kind:'clockPart',name:'Колокольчик',floor:3,x:4,z:-14},
 {id:'clock-gears',kind:'clockPart',name:'Шестерни',floor:4,x:7,z:-14},
];
export const CLOCK_BENCH={id:'clock-bench',kind:'clockBench',floor:2,x:4,z:-8,label:'Собрать механический будильник'};
export const CLOCK_DELAY=5,CLOCK_RING=12,CLOCK_COOLDOWN=30,CLOCK_RETRIEVE_RANGE=1.5;
const ids=new Set(CLOCK_PARTS.map(p=>p.id));
export const newClockDecoy=()=>({parts:[],crafted:false,cooldown:0});
export function validClockDecoy(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Array.isArray(s.parts)&&new Set(s.parts).size===s.parts.length&&s.parts.every(id=>ids.has(id))&&
  typeof s.crafted==='boolean'&&Number.isFinite(s.cooldown)&&s.cooldown>=0&&s.cooldown<=CLOCK_COOLDOWN&&
  (!s.crafted||s.parts.length===ids.size)&&(!s.cooldown||s.crafted);
}
export function collectClockPart(s,id){return ids.has(id)&&!s.parts.includes(id)?{...s,parts:[...s.parts,id]}:s;}
export function craftClock(s){
 if(s.crafted)return {state:s,event:'ready'};
 if(s.parts.length!==ids.size)return {state:s,event:'missing'};
 return {state:{...s,crafted:true},event:'crafted'};
}
export function useClock(s,active,{hidden,floor,x,z,visible=true}){
 if(!s.crafted)return {state:s,active,event:'missing'};
 if(hidden)return {state:s,active,event:'hidden'};
 if(!Number.isInteger(floor)||floor<0||floor>5||!Number.isFinite(x)||!Number.isFinite(z))return {state:s,active,event:'invalid'};
 if(active){
  if(active.phase==='waiting'&&visible&&active.floor===floor&&Math.hypot(active.x-x,active.z-z)<CLOCK_RETRIEVE_RANGE)
   return {state:{...s,cooldown:0},active:null,event:'cancelled'};
  return {state:s,active,event:'busy'};
 }
 if(s.cooldown>0)return {state:s,active,event:'cooldown'};
 return {state:{...s,cooldown:CLOCK_COOLDOWN},active:{phase:'waiting',remaining:CLOCK_DELAY,floor,x,z,pulse:0},event:'placed'};
}
export function tickClock(s,active,dt){
 const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
 const state=s.cooldown>0?{...s,cooldown:Math.max(0,s.cooldown-elapsed)}:s;
 if(!active)return {state,active:null,event:null};
 const remaining=Math.max(0,active.remaining-elapsed);
 if(remaining>0)return {state,active:{...active,remaining},event:null};
 if(active.phase==='waiting')return {state,active:{...active,phase:'ringing',remaining:CLOCK_RING},event:'ring'};
 return {state,active:null,event:'finished'};
}
