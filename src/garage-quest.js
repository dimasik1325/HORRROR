// Alternative escape: parts are optional and separate from the main quest keys.
export const GARAGE_PARTS = [
  {id:'garage-spark',name:'Свеча зажигания',hint:'в подвале',floor:2,x:-5,z:-4},
  {id:'garage-key',name:'Ключ от машины',hint:'на чердаке',floor:3,x:3,z:-8},
  {id:'garage-fuel',name:'Канистра топлива',hint:'во дворе',floor:4,x:-9,z:-8},
];
export const GARAGE_PANEL = {floor:4,x:5,z:-4};
const ids=new Set(GARAGE_PARTS.map(part=>part.id));
export function newGarageState() { return {parts:[],inspected:false,repaired:false}; }
export function validGarageState(state) {
  return !!state && typeof state==='object' && !Array.isArray(state) &&
    typeof state.inspected==='boolean' && typeof state.repaired==='boolean' &&
    Array.isArray(state.parts) && new Set(state.parts).size===state.parts.length &&
    state.parts.every(id=>ids.has(id)) && (!state.repaired || (state.inspected && state.parts.length===GARAGE_PARTS.length));
}
export function collectGaragePart(state,id) {
  if (!ids.has(id) || state.parts.includes(id)) return state;
  return {...state,parts:[...state.parts,id]};
}
export function missingGarageParts(state) { return GARAGE_PARTS.filter(part=>!state.parts.includes(part.id)); }
export function inspectGarage(state) {
  if (state.repaired) return {state,event:'escape'};
  const next={...state,inspected:true};
  if (missingGarageParts(next).length) return {state:next,event:'missing'};
  return {state:{...next,repaired:true},event:'repaired'};
}
