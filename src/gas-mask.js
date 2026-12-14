// A finite respirator protects against ward gas only while its filter lasts.
// The spare is optional, unique, and must be installed at the ward bench.
export const MASK_CAPACITY=45;
export const MASK_PARTS=[
 {id:'mask-shell',kind:'maskPart',floor:3,x:8,z:-7,name:'Корпус респиратора'},
 {id:'mask-filter',kind:'maskPart',floor:5,x:-8,z:-3,name:'Фильтр респиратора'},
];
export const MASK_SPARE={id:'mask-spare',kind:'maskSpare',floor:6,x:-8,z:-1,name:'Запасной фильтр'};
export const MASK_BENCH={id:'mask-bench',kind:'maskBench',floor:6,x:-4,z:-9,label:'Осмотреть стол респиратора'};
const ids=new Set(MASK_PARTS.map(p=>p.id));
export const newGasMask=()=>({parts:[],built:false,charge:0,active:false,spareFound:false,spareAvailable:false});
export function validGasMask(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===6&&Array.isArray(s.parts)&&new Set(s.parts).size===s.parts.length&&s.parts.every(id=>ids.has(id))&&typeof s.built==='boolean'&&Number.isFinite(s.charge)&&s.charge>=0&&s.charge<=MASK_CAPACITY&&typeof s.active==='boolean'&&typeof s.spareFound==='boolean'&&typeof s.spareAvailable==='boolean'&&(!s.built?s.charge===0&&!s.active:s.parts.length===ids.size)&&(!s.active||s.charge>0)&&(!s.spareAvailable||s.spareFound)&&(!s.spareFound||s.spareAvailable||s.built);}
export function collectMaskItem(s,id){
 if(id===MASK_SPARE.id)return s.spareFound?s:{...s,spareFound:true,spareAvailable:true};
 return ids.has(id)&&!s.parts.includes(id)?{...s,parts:[...s.parts,id]}:s;
}
export function useMaskBench(s,{monsterNear}){
 if(monsterNear)return {state:s,event:'danger'};
 if(!s.built){if(s.parts.length!==ids.size)return {state:s,event:'missing'};return {state:{...s,built:true,charge:MASK_CAPACITY},event:'built'};}
 if(s.charge>0)return {state:s,event:'ready'};
 if(!s.spareAvailable)return {state:s,event:'empty'};
 return {state:{...s,spareAvailable:false,charge:MASK_CAPACITY},event:'refilled'};
}
export function toggleGasMask(s,{hidden}){
 if(!s.built)return {state:s,event:'missing'};
 if(hidden)return {state:s,event:'hidden'};
 if(s.active)return {state:{...s,active:false},event:'off'};
 if(s.charge<=0)return {state:s,event:'empty'};
 return {state:{...s,active:true},event:'on'};
}
// Return the actual unprotected slice so filter expiry during a frame cannot
// make the remaining fraction of gas exposure disappear.
export function tickGasMask(s,inGas,dt){
 const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
 if(!inGas||!s.active||s.charge<=0)return {state:s,unprotected:inGas?elapsed:0,exhausted:false};
 const protectedTime=Math.min(elapsed,s.charge),charge=Math.max(0,s.charge-protectedTime),exhausted=charge===0;
 return {state:{...s,charge,active:!exhausted},unprotected:elapsed-protectedTime,exhausted};
}
