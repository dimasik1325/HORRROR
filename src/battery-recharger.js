// Recycle finite spent cells at the powered basement station. A running cycle
// is transient and saving is suspended until it finishes, avoiding duplication.
export const RECHARGER={id:'battery-recharger',kind:'recharger',floor:2,x:2,z:-12,label:'Зарядить пустой элемент'};
export const MAX_EMPTY_CELLS=3,MAX_RECHARGE_CYCLES=3,RECHARGE_SECONDS=15;
export const newRecharger=()=>({empty:0,cycles:0,ready:false});
export function validRecharger(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===3&&Number.isInteger(s.empty)&&s.empty>=0&&s.empty<=MAX_EMPTY_CELLS&&Number.isInteger(s.cycles)&&s.cycles>=0&&s.cycles<=MAX_RECHARGE_CYCLES&&typeof s.ready==='boolean'&&(!s.ready||s.cycles>0);}
export function retainEmptyCell(s){return s.empty<MAX_EMPTY_CELLS?{...s,empty:s.empty+1}:s;}
export function useRecharger(s,active,{powerOn,monsterNear,batteries,capacity}){
 if(active)return {state:s,active,batteries,event:'busy'};
 if(monsterNear)return {state:s,active:null,batteries,event:'danger'};
 if(s.ready){
  if(batteries>=capacity)return {state:s,active:null,batteries,event:'full'};
  return {state:{...s,ready:false},active:null,batteries:batteries+1,event:'collected'};
 }
 if(!powerOn)return {state:s,active:null,batteries,event:'power'};
 if(s.cycles>=MAX_RECHARGE_CYCLES)return {state:s,active:null,batteries,event:'spent'};
 if(!s.empty)return {state:s,active:null,batteries,event:'empty'};
 return {state:{...s,empty:s.empty-1,cycles:s.cycles+1},active:{remaining:RECHARGE_SECONDS,pulse:0},batteries,event:'start'};
}
export function tickRecharger(s,active,dt){
 if(!active)return {state:s,active:null,event:null};
 const elapsed=Number.isFinite(dt)?Math.max(0,dt):0,remaining=Math.max(0,active.remaining-elapsed);
 if(remaining>0)return {state:s,active:{...active,remaining},event:null};
 return {state:{...s,ready:true},active:null,event:'ready'};
}
