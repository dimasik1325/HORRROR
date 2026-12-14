// An optional late-game wing. None of these mechanisms blocks a main ending.
// Gas drains composure, not health; all sources have a visible accessible valve.
export const CLINIC_NOTES=[
 {id:'clinic-note-1',kind:'clinicNote',floor:6,x:-7,z:3,label:'Прочитать запись приёмной',text:'Запись врача: «Сначала он отвечал на свет. Первый символ — солнце. Не позволяйте детям смотреть на него».'},
 {id:'clinic-note-2',kind:'clinicNote',floor:6,x:7,z:-4,label:'Прочитать запись палаты',text:'Запись сестры: «Я слышала воду за стеной. Второй символ — волна. Отец не удерживал Хранителя, он удерживал дверь».'},
 {id:'clinic-note-3',kind:'clinicNote',floor:6,x:-7,z:-11,label:'Прочитать запись кабинета',text:'Последняя запись: «Третий символ — ключ. Если он позовёт моим голосом, не отвечай. Открой архив только после перекрытия газа».'},
];
export const CLINIC_VALVES=[
 {id:'clinic-valve-1',kind:'clinicValve',floor:6,x:6,z:3,label:'Перекрыть вентиль приёмной'},
 {id:'clinic-valve-2',kind:'clinicValve',floor:6,x:-6,z:-4,label:'Перекрыть вентиль палаты'},
 {id:'clinic-valve-3',kind:'clinicValve',floor:6,x:6,z:-11,label:'Перекрыть вентиль кабинета'},
];
export const CLINIC_DIALS=[
 {id:'clinic-dial-1',kind:'clinicDial',floor:6,x:-3,z:-14,index:0},
 {id:'clinic-dial-2',kind:'clinicDial',floor:6,x:0,z:-14,index:1},
 {id:'clinic-dial-3',kind:'clinicDial',floor:6,x:3,z:-14,index:2},
];
export const CLINIC_ARCHIVE={id:'clinic-archive',kind:'clinicArchive',floor:6,x:0,z:-10,label:'Открыть архив лечебницы'};
export const CLINIC_SYMBOLS=['круг','солнце','волна','ключ'];
export const CLINIC_ANSWER=[1,2,3];
export const GAS_RADIUS=2.4,GAS_DRAIN=3;
const noteIds=new Set(CLINIC_NOTES.map(n=>n.id)),valveIds=new Set(CLINIC_VALVES.map(v=>v.id));
export const newClinic=()=>({notes:[],closed:[],dials:[0,0,0],solved:false});
const uniqueIds=(values,ids)=>Array.isArray(values)&&new Set(values).size===values.length&&values.every(id=>ids.has(id));
export function validClinic(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===4&&uniqueIds(s.notes,noteIds)&&uniqueIds(s.closed,valveIds)&&
  Array.isArray(s.dials)&&s.dials.length===3&&s.dials.every(d=>Number.isInteger(d)&&d>=0&&d<CLINIC_SYMBOLS.length)&&typeof s.solved==='boolean'&&
  (!s.solved||(s.notes.length===3&&s.closed.length===3&&s.dials.every((d,i)=>d===CLINIC_ANSWER[i])));
}
export function readClinicNote(s,id){return noteIds.has(id)&&!s.notes.includes(id)?{...s,notes:[...s.notes,id]}:s;}
export function closeClinicValve(s,id){return valveIds.has(id)&&!s.closed.includes(id)?{...s,closed:[...s.closed,id]}:s;}
export function tuneClinicDial(s,index){
 if(s.solved||!Number.isInteger(index)||index<0||index>=3)return s;
 const dials=s.dials.slice();dials[index]=(dials[index]+1)%CLINIC_SYMBOLS.length;return {...s,dials};
}
export function openClinicArchive(s){
 if(s.solved)return {state:s,event:'solved'};
 if(s.closed.length<3)return {state:s,event:'gas'};
 if(s.notes.length<3)return {state:s,event:'notes'};
 if(!s.dials.every((d,i)=>d===CLINIC_ANSWER[i]))return {state:s,event:'wrong'};
 return {state:{...s,solved:true},event:'opened'};
}
export function clinicGasAt(s,{floor,position,visible}){
 return floor===6&&!!position&&typeof visible==='function'&&CLINIC_VALVES.some(v=>!s.closed.includes(v.id)&&Math.hypot(position.x-v.x,position.z-v.z)<GAS_RADIUS&&visible(position,v));
}
// Archive reward limits only the monster's running-footstep hearing. Sight,
// other noises and detection of an already visible player are unchanged.
export const clinicHearingRange=(range,s)=>s.solved?range*.8:range;

// Exposure only accumulates during active play while inside a visible leak.
// Leaving clears it; repeated coughs use a fixed delay and a sound snapshot.
export const GAS_COUGH_DELAY=4,GAS_COUGH_NOISE=4;
export function advanceGasExposure(elapsed,inGas,dt){
 if(!inGas)return {elapsed:0,cough:false};
 const current=Number.isFinite(elapsed)?Math.max(0,elapsed):0,delta=Number.isFinite(dt)?Math.max(0,dt):0;
 const total=current+delta;
 return total>=GAS_COUGH_DELAY?{elapsed:0,cough:true}:{elapsed:total,cough:false};
}
