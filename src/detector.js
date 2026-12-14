// A short-range, battery-powered warning tool, not a live map of the monster.
export const DETECTOR_PARTS=[
 {id:'detector-coil',kind:'detectorPart',name:'Приёмная катушка',floor:3,x:-6,z:4},
 {id:'detector-meter',kind:'detectorPart',name:'Измеритель',floor:4,x:2,z:4},
];
export const DETECTOR_COST=8, DETECTOR_DURATION=6, DETECTOR_COOLDOWN=20, DETECTOR_STUDIED_COOLDOWN=15, DETECTOR_RANGE=16;
const ids=new Set(DETECTOR_PARTS.map(p=>p.id));
export const newDetector=()=>({parts:[],built:false,remaining:0,cooldown:0});
const bounded=(n,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=max;
export function validDetector(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Array.isArray(s.parts)&&new Set(s.parts).size===s.parts.length&&s.parts.every(id=>ids.has(id))&&typeof s.built==='boolean'&&bounded(s.remaining,DETECTOR_DURATION)&&bounded(s.cooldown,DETECTOR_COOLDOWN)&&(!s.built||s.parts.length===ids.size)&&(!s.remaining||s.built)&&(!s.cooldown||s.built)&&s.remaining<=s.cooldown;}
export function collectDetectorPart(s,id){return ids.has(id)&&!s.parts.includes(id)?{...s,parts:[...s.parts,id]}:s;}
export function assembleDetector(s,workshopClaimed){
 if(s.built)return {state:s,event:'built'};
 if(s.parts.length<ids.size)return {state:s,event:'missing'};
 if(!workshopClaimed)return {state:s,event:'workshop'};
 return {state:{...s,built:true},event:'assembled'};
}
export function activateDetector(s,{battery,hidden,studied=false}){
 if(!s.built)return {state:s,battery,event:'missing'};
 if(hidden)return {state:s,battery,event:'hidden'};
 if(s.cooldown>0)return {state:s,battery,event:'cooldown'};
 if(battery<DETECTOR_COST)return {state:s,battery,event:'battery'};
 return {state:{...s,remaining:DETECTOR_DURATION,cooldown:studied?DETECTOR_STUDIED_COOLDOWN:DETECTOR_COOLDOWN},battery:battery-DETECTOR_COST,event:'started'};
}
export function tickDetector(s,dt){const d=Number.isFinite(dt)?Math.max(0,dt):0;return {...s,remaining:Math.max(0,s.remaining-d),cooldown:Math.max(0,s.cooldown-d)};}
export function detectorReading({active,sameFloor,distance}){
 if(!active||!sameFloor||!Number.isFinite(distance)||distance>DETECTOR_RANGE)return 'Сигнал не найден в радиусе 16 м. Это не гарантия безопасности.';
 if(distance<5)return 'ОПАСНО: сигнал ближе 5 м.';
 if(distance<10)return 'Сигнал в пределах 5–10 м.';
 return 'Сигнал в пределах 10–16 м.';
}
