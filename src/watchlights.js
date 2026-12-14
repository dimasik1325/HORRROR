// Powered movement detectors sweep continuously in active game time. They
// only trigger on moving, non-crouching players in a visible cone. A smoke
// cloud or wall blocks the detector; the alarm is a separate audible source.
export const WATCHLIGHTS=[
 {id:'watch-yard',kind:'watchlight',floor:4,x:-6,z:-2,name:'Двор',offset:0},
 {id:'watch-tunnel',kind:'watchlight',floor:5,x:5,z:-11,name:'Старый ход',offset:4},
 {id:'watch-clinic',kind:'watchlight',floor:6,x:4,z:-6,name:'Лечебница',offset:8},
];
export const WATCH_PERIOD=12,WATCH_RANGE=5,WATCH_HALF_ANGLE=Math.PI/8,WATCH_COOLDOWN=20,WATCH_NOISE=6;
const ids=new Set(WATCHLIGHTS.map(x=>x.id));
export const newWatchlights=()=>({disabled:[],nextAlarm:0});
export function validWatchlights(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===2&&Array.isArray(s.disabled)&&new Set(s.disabled).size===s.disabled.length&&s.disabled.every(id=>ids.has(id))&&Number.isFinite(s.nextAlarm)&&s.nextAlarm>=0&&s.nextAlarm<=100000020;}
export function watchAngle(spec,seconds){return ((Number.isFinite(seconds)?Math.max(0,seconds):0)+spec.offset)*Math.PI*2/WATCH_PERIOD;}
export function watchSees(spec,{floor,position,seconds,powerOn,disabled,hidden,crouch,moving,visible}){
 if(!powerOn||floor!==spec.floor||disabled.includes(spec.id)||hidden||crouch||!moving||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||typeof visible!=='function')return false;
 const dx=position.x-spec.x,dz=position.z-spec.z,distance=Math.hypot(dx,dz);
 if(distance>WATCH_RANGE||distance<.01)return false;
 const diff=Math.atan2(Math.sin(Math.atan2(dx,dz)-watchAngle(spec,seconds)),Math.cos(Math.atan2(dx,dz)-watchAngle(spec,seconds)));
 return Math.abs(diff)<=WATCH_HALF_ANGLE&&visible(spec,position);
}
export function stepWatchlights(s,input){
 if(!Number.isFinite(input.seconds)||input.seconds<s.nextAlarm)return {state:s,alarm:null};
 const alarm=WATCHLIGHTS.find(spec=>watchSees(spec,{...input,disabled:s.disabled}));
 return alarm?{state:{...s,nextAlarm:Math.min(100000020,input.seconds+WATCH_COOLDOWN)},alarm}:{state:s,alarm:null};
}
export function disableWatchlight(s,id,{powerOn,monsterNear}){
 const spec=WATCHLIGHTS.find(c=>c.id===id);if(!spec)return {state:s,event:'invalid'};
 if(s.disabled.includes(id))return {state:s,event:'disabled'};
 if(!powerOn)return {state:s,event:'power'};
 if(monsterNear)return {state:s,event:'danger'};
 return {state:{...s,disabled:[...s.disabled,id]},event:'disabled-now'};
}
