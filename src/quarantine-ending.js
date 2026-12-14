// An irreversible narrative choice unlocked by completing independent ward
// investigations. Confirmation is transient and uses active-play time only.
export const QUARANTINE_CONSOLE={id:'quarantine-console',kind:'quarantine',floor:6,x:0,z:1,label:'Осмотреть пульт карантина'};
export const QUARANTINE_CONFIRM_SECONDS=12;
export function quarantineMissing({powerOn,clinic,medicalCase,serviceLift}){
 if(!powerOn)return 'power';
 if(!clinic?.solved)return 'archive';
 if(!medicalCase?.solved)return 'history';
 if(!Array.isArray(clinic.closed)||clinic.closed.length<3)return 'gas';
 if(!serviceLift?.yard||!serviceLift?.clinic)return 'lift';
 return null;
}
export function useQuarantine(armed,{seconds,monsterNear,...context}){
 if(monsterNear)return {armed:null,event:'danger'};
 const missing=quarantineMissing(context);if(missing)return {armed:null,event:missing};
 if(!Number.isFinite(seconds)||seconds<0)return {armed:null,event:'invalid'};
 if(armed&&Number.isFinite(armed.expires)&&seconds<=armed.expires)return {armed:null,event:'confirm'};
 return {armed:{expires:seconds+QUARANTINE_CONFIRM_SECONDS},event:'armed'};
}
export function tickQuarantine(armed,{seconds,floor,distance}){
 if(!armed)return null;
 return floor===6&&Number.isFinite(seconds)&&seconds<=armed.expires&&Number.isFinite(distance)&&distance<2?armed:null;
}
