// Portable, single-use proximity alarms. They warn the player but do not stun;
// their ringing is also an independent sound the Guardian can investigate.
export const ALARM_COUNT=2,ALARM_RADIUS=1.1,ALARM_RECOVER_RANGE=1.3,ALARM_SECONDS=6;
export const newMotionAlarms=()=>({spare:ALARM_COUNT,armed:[],spent:0});
export function validMotionAlarms(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Number.isInteger(s.spare)&&s.spare>=0&&s.spare<=ALARM_COUNT&&Number.isInteger(s.spent)&&s.spent>=0&&s.spent<=ALARM_COUNT&&Array.isArray(s.armed)&&s.armed.length<=ALARM_COUNT&&s.spare+s.spent+s.armed.length===ALARM_COUNT&&
 s.armed.every(a=>a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===3&&Number.isInteger(a.floor)&&a.floor>=0&&a.floor<=5&&Number.isFinite(a.x)&&a.x>=-10.6&&a.x<=10.6&&Number.isFinite(a.z)&&a.z>=-15.6&&a.z<=7.6)&&
 s.armed.every((a,i)=>s.armed.every((b,j)=>i===j||a.floor!==b.floor||Math.hypot(a.x-b.x,a.z-b.z)>=ALARM_RECOVER_RANGE));
}
export function toggleMotionAlarm(s,{hidden,floor,x,z,monsterNear,visible=()=>true}){
 if(hidden)return {state:s,event:'hidden'};
 if(!Number.isInteger(floor)||floor<0||floor>5||!Number.isFinite(x)||x< -10.6||x>10.6||!Number.isFinite(z)||z< -15.6||z>7.6)return {state:s,event:'invalid'};
 if(monsterNear)return {state:s,event:'danger'};
 const index=s.armed.findIndex(a=>a.floor===floor&&Math.hypot(a.x-x,a.z-z)<ALARM_RECOVER_RANGE&&visible(a));
 if(index>=0)return {state:{...s,spare:s.spare+1,armed:s.armed.filter((_,i)=>i!==index)},event:'removed'};
 if(s.armed.some(a=>a.floor===floor&&Math.hypot(a.x-x,a.z-z)<ALARM_RECOVER_RANGE))return {state:s,event:'blocked'};
 if(!s.spare)return {state:s,event:'empty'};
 return {state:{...s,spare:s.spare-1,armed:[...s.armed,{floor,x,z}]},event:'placed'};
}
export function tripMotionAlarm(s,{floor,x,z}){
 const index=s.armed.findIndex(a=>a.floor===floor&&Math.hypot(a.x-x,a.z-z)<ALARM_RADIUS);
 if(index<0)return {state:s,alarm:null};
 const alarm=s.armed[index];return {state:{...s,spent:s.spent+1,armed:s.armed.filter((_,i)=>i!==index)},alarm};
}
