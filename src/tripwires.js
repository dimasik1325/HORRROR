// Visible, individually disarmable alarms. A triggered alarm is spent forever.
export const WIRES=[
 {id:'wire-entry',floor:5,x:0,z:2},
 {id:'wire-bend',floor:5,x:3,z:-6},
];
export const WIRE_DURATION=8;
const ids=new Set(WIRES.map(w=>w.id));
export const newWires=()=>({disabled:[],tripped:[]});
export function validWires(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Array.isArray(s.disabled)&&Array.isArray(s.tripped)&&new Set([...s.disabled,...s.tripped]).size===s.disabled.length+s.tripped.length&&[...s.disabled,...s.tripped].every(id=>ids.has(id));}
export function disarmWire(s,id){
 if(!ids.has(id)||s.disabled.includes(id)||s.tripped.includes(id))return s;
 return {...s,disabled:[...s.disabled,id]};
}
export function tripWire(s,{floor,position,moving}){
 if(!moving)return {state:s,wire:null};
 const wire=WIRES.find(w=>w.floor===floor&&!s.disabled.includes(w.id)&&!s.tripped.includes(w.id)&&Math.hypot(w.x-position.x,w.z-position.z)<.7);
 return wire?{state:{...s,tripped:[...s.tripped,wire.id]},wire}:{state:s,wire:null};
}
