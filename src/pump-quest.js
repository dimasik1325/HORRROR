// Optional drainage: locate the valve before using the powered pump.
export const PUMP_VALVE={id:'pump-valve',kind:'pumpValve',floor:2,x:-4,z:-13,label:'Перекрыть впускной клапан'};
export const PUMP_PANEL={id:'pump-control',kind:'pumpControl',floor:2,x:6,z:3,label:'Осмотреть насос'};
export function newPumpState(){return {valve:false,drained:false};}
export function validPumpState(s){return !!s && typeof s==='object' && !Array.isArray(s) && typeof s.valve==='boolean' && typeof s.drained==='boolean' && (!s.drained||s.valve);}
export function closePumpValve(s){return s.valve?s:{...s,valve:true};}
export function operatePump(s,powerOn){
 if(s.drained) return {state:s,event:'drained'};
 if(!powerOn) return {state:s,event:'no-power'};
 if(!s.valve) return {state:s,event:'open-valve'};
 return {state:{...s,drained:true},event:'success'};
}
export function movementWaterMultiplier(floor,position,pump){return floor===2 && position.x<0 && position.z< -4.5 && !pump.drained?.75:1;}
