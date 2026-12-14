// Optional two-sided mechanical shortcut. It cannot be used until both ends
// have been visited and enabled; a load checkpoint cannot create an unlocked
// route before the tunnel has been opened.
export const LIFT_ENDPOINTS=[
 {id:'lift-yard',kind:'lift',floor:4,x:2,z:1,name:'двор',destination:6,label:'Осмотреть подъёмник во дворе'},
 {id:'lift-clinic',kind:'lift',floor:6,x:3,z:3,name:'лечебница',destination:4,label:'Осмотреть подъёмник лечебницы'},
];
export const LIFT_NOISE=5;
export const newServiceLift=()=>({yard:false,clinic:false});
export function validServiceLift(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===2&&typeof s.yard==='boolean'&&typeof s.clinic==='boolean';}
export const liftReady=s=>!!s?.yard&&!!s?.clinic;
export function useServiceLift(s,floor,{powerOn,monsterNear}){
 const endpoint=LIFT_ENDPOINTS.find(p=>p.floor===floor);
 if(!endpoint)return {state:s,event:'invalid'};
 if(monsterNear)return {state:s,event:'danger'};
 if(!powerOn)return {state:s,event:'power'};
 const key=floor===4?'yard':'clinic';
 if(!s[key])return {state:{...s,[key]:true},event:'enabled'};
 if(!liftReady(s))return {state:s,event:'other'};
 const target=LIFT_ENDPOINTS.find(p=>p.floor===endpoint.destination);
 return {state:s,event:'travel',destination:{floor:target.floor,x:target.x,z:target.z}};
}
export function liftTransitions(s){
 if(!liftReady(s))return [];
 return LIFT_ENDPOINTS.map(e=>({from:e.floor,to:e.destination,x:e.x,z:e.z,label:`Подъёмник: ${e.floor===4?'в лечебницу':'во двор'}`}));
}
