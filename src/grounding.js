// A deliberate, repeatable pause in movement. Progress is transient; only
// the cooldown survives checkpoints, so reloading cannot bypass the cost.
export const GROUNDING_DURATION=8,GROUNDING_COOLDOWN=90,GROUNDING_GAIN=18,GROUNDING_RANGE=8;
export const newGrounding=()=>({cooldown:0});
export function validGrounding(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===1&&Number.isFinite(s.cooldown)&&s.cooldown>=0&&s.cooldown<=GROUNDING_COOLDOWN;}
export function startGrounding(s,active,{hidden,flashlightOn,moving,sanity,floor,monsterActive,sameFloor,monsterMode,distance}){
 if(active)return {state:s,active,event:'active'};
 if(hidden)return {state:s,active:null,event:'hidden'};
 if(flashlightOn)return {state:s,active:null,event:'light'};
 if(moving)return {state:s,active:null,event:'moving'};
 if(s.cooldown>0)return {state:s,active:null,event:'cooldown'};
 if(sanity>100-GROUNDING_GAIN)return {state:s,active:null,event:'calm'};
 if(monsterActive&&sameFloor&&(distance<GROUNDING_RANGE||monsterMode==='hunt'||monsterMode==='search'))return {state:s,active:null,event:'danger'};
 if(!Number.isInteger(floor)||floor<0||floor>5)return {state:s,active:null,event:'invalid'};
 return {state:s,active:{floor,remaining:GROUNDING_DURATION},event:'start'};
}
export function tickGrounding(s,active,dt,{hidden,flashlightOn,moving,floor,monsterActive,sameFloor,monsterMode,distance,sanity}){
 const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
 const state=s.cooldown>0?{cooldown:Math.max(0,s.cooldown-elapsed)}:s;
 if(!active)return {state,active:null,sanity,event:null};
 if(hidden||flashlightOn||moving||floor!==active.floor|| (monsterActive&&sameFloor&&(distance<GROUNDING_RANGE||monsterMode==='hunt'||monsterMode==='search')))
  return {state,active:null,sanity,event:'cancel'};
 const remaining=Math.max(0,active.remaining-elapsed);
 if(remaining>0)return {state,active:{...active,remaining},sanity,event:null};
 return {state:{cooldown:GROUNDING_COOLDOWN},active:null,sanity:Math.min(100,sanity+GROUNDING_GAIN),event:'complete'};
}
