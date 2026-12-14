// Three optional timed electrical hazards. Their phase is driven by active
// playtime, not the system clock; disabled circuits and shock cooldown save.
export const CIRCUITS=[
 {id:'circuit-cellar',kind:'circuit',floor:2,x:-3,z:-3,name:'Подвал',offset:0},
 {id:'circuit-attic',kind:'circuit',floor:3,x:4,z:0,name:'Чердак',offset:4},
 {id:'circuit-tunnel',kind:'circuit',floor:5,x:-3,z:3,name:'Старый ход',offset:8},
];
export const CIRCUIT_PERIOD=12,CIRCUIT_RADIUS=.9,CIRCUIT_NOISE=4,CIRCUIT_SHOCK_COOLDOWN=6,CIRCUIT_STAMINA=15;
const ids=new Set(CIRCUITS.map(c=>c.id));
export const newCircuits=()=>({disabled:[],nextShock:0});
export function validCircuits(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===2&&Array.isArray(s.disabled)&&new Set(s.disabled).size===s.disabled.length&&s.disabled.every(id=>ids.has(id))&&Number.isFinite(s.nextShock)&&s.nextShock>=0&&s.nextShock<=100000006;
}
export function circuitPhase(spec,seconds,powerOn,disabled){
 if(!powerOn||disabled.includes(spec.id))return {phase:'off',seconds:0};
 const t=((Number.isFinite(seconds)?Math.max(0,seconds):0)+spec.offset)%CIRCUIT_PERIOD;
 if(t<5)return {phase:'safe',seconds:5-t};
 if(t<7)return {phase:'warning',seconds:7-t};
 if(t<10)return {phase:'live',seconds:10-t};
 return {phase:'safe',seconds:CIRCUIT_PERIOD-t+5};
}
export function disableCircuit(s,id,{powerOn,seconds}){
 const spec=CIRCUITS.find(c=>c.id===id);if(!spec)return {state:s,event:'invalid'};
 if(s.disabled.includes(id))return {state:s,event:'disabled'};
 if(!powerOn)return {state:s,event:'power'};
 const phase=circuitPhase(spec,seconds,powerOn,s.disabled).phase;
 if(phase!=='safe')return {state:s,event:'danger'};
 return {state:{...s,disabled:[...s.disabled,id]},event:'disabled-now'};
}
export function circuitContact(s,{floor,position,powerOn}){
 if(!powerOn||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z))return null;
 return CIRCUITS.find(c=>c.floor===floor&&!s.disabled.includes(c.id)&&Math.hypot(c.x-position.x,c.z-position.z)<CIRCUIT_RADIUS)||null;
}
export function stepCircuits(s,{floor,position,seconds,powerOn,hidden}){
 if(!powerOn||hidden||!position||!Number.isFinite(seconds)||seconds<s.nextShock)return {state:s,hit:null};
 const contact=circuitContact(s,{floor,position,powerOn});
 const hit=contact&&circuitPhase(contact,seconds,true,s.disabled).phase==='live'?contact:null;
 return hit?{state:{...s,nextShock:Math.min(100000006,seconds+CIRCUIT_SHOCK_COOLDOWN)},hit}: {state:s,hit:null};
}
