// A fourth ending reached by assembling a rescue transmitter. Its timed call
// is transient; checkpoints wait for the call and its noise to finish.
export const RESCUE_PARTS=[
 {id:'rescue-coil',kind:'rescuePart',name:'Катушка передатчика',floor:4,x:-9,z:2},
 {id:'rescue-mic',kind:'rescuePart',name:'Микрофон',floor:5,x:-7,z:3},
];
export const RESCUE_CONSOLE={id:'rescue-console',kind:'rescueConsole',floor:6,x:3,z:-4,label:'Осмотреть аварийный передатчик'};
export const RESCUE_DOOR={id:'rescue-door',kind:'rescueDoor',floor:6,x:8,z:-14,label:'Открыть аварийный выход'};
export const RESCUE_SECONDS=12;
const ids=new Set(RESCUE_PARTS.map(p=>p.id));
export const newRescue=()=>({parts:[],called:false});
export function validRescue(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===2&&Array.isArray(s.parts)&&new Set(s.parts).size===s.parts.length&&s.parts.every(id=>ids.has(id))&&typeof s.called==='boolean'&&(!s.called||s.parts.length===ids.size);
}
export function collectRescuePart(s,id){return ids.has(id)&&!s.parts.includes(id)?{...s,parts:[...s.parts,id]}:s;}
export function startRescueCall(s,active,{powerOn,archiveSolved,monsterNear}){
 if(active)return {state:s,active,event:'busy'};
 if(s.called)return {state:s,active:null,event:'called'};
 if(monsterNear)return {state:s,active:null,event:'danger'};
 if(!powerOn)return {state:s,active:null,event:'power'};
 if(!archiveSolved)return {state:s,active:null,event:'archive'};
 if(s.parts.length!==ids.size)return {state:s,active:null,event:'parts'};
 return {state:s,active:{remaining:RESCUE_SECONDS,pulse:0},event:'started'};
}
export function tickRescueCall(s,active,dt){
 if(!active)return {state:s,active:null,event:null};
 const elapsed=Number.isFinite(dt)?Math.max(0,dt):0,remaining=Math.max(0,active.remaining-elapsed);
 if(remaining>0)return {state:s,active:{...active,remaining},event:null};
 return {state:{...s,called:true},active:null,event:'called'};
}
