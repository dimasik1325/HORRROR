// Hand-cranked emergency dynamos are finite, optional resources. Their noise
// can draw the Guardian, so charging is a choice rather than a free refill.
export const DYNAMOS=[
  {id:'dynamo-basement',floor:2,x:-9,z:0,name:'Подвал'},
  {id:'dynamo-attic',floor:3,x:6,z:-13,name:'Чердак'},
  {id:'dynamo-yard',floor:4,x:0,z:-11,name:'Двор'},
];
export const DYNAMO_CHARGE=35;
export const DYNAMO_NOISE_SECONDS=8;
const ids=new Set(DYNAMOS.map(d=>d.id));
export const newDynamos=()=>[];
export function validDynamos(state){
  return Array.isArray(state)&&new Set(state).size===state.length&&state.every(id=>ids.has(id));
}
export function useDynamo(used,id,battery,busy=false){
  if(!ids.has(id)) return {used,battery,event:'invalid'};
  if(used.includes(id)) return {used,battery,event:'spent'};
  if(busy) return {used,battery,event:'busy'};
  if(!Number.isFinite(battery)||battery<0||battery>100) return {used,battery,event:'invalid'};
  if(battery>100-DYNAMO_CHARGE) return {used,battery,event:'full'};
  return {used:[...used,id],battery:battery+DYNAMO_CHARGE,event:'charged'};
}
