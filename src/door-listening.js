// Listening is a short stationary action at a closed door. It detects only a
// currently moving creature on the other side, never a live location or an
// assurance of safety. The cooldown survives normal checkpoints.
export const LISTEN_SECONDS=3,LISTEN_COOLDOWN=20,LISTEN_RANGE=8,LISTEN_DOOR_RANGE=1.6;
export const newListening=()=>({cooldown:0});
export function validListening(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===1&&Number.isFinite(s.cooldown)&&s.cooldown>=0&&s.cooldown<=LISTEN_COOLDOWN;}
export function startListening(s,active,{hidden,moving,doorIndex,floor,closed,distance,visible}){
 if(active)return {state:s,active,event:'active'};
 if(hidden||moving)return {state:s,active:null,event:'still'};
 if(s.cooldown>0)return {state:s,active:null,event:'cooldown'};
 if(!Number.isInteger(doorIndex)||doorIndex<0||!Number.isInteger(floor)||floor<0||floor>6||!closed||!visible||!Number.isFinite(distance)||distance>=LISTEN_DOOR_RANGE)return {state:s,active:null,event:'door'};
 return {state:s,active:{doorIndex,floor,remaining:LISTEN_SECONDS},event:'start'};
}
export function oppositeDoorSides(collider,player,monster){
 if(!collider||!player||!monster)return false;
 const {minX,maxX,minZ,maxZ}=collider;if(![minX,maxX,minZ,maxZ,player.x,player.z,monster.x,monster.z].every(Number.isFinite))return false;
 return maxX-minX<maxZ-minZ?(player.x-(minX+maxX)/2)*(monster.x-(minX+maxX)/2)<0:(player.z-(minZ+maxZ)/2)*(monster.z-(minZ+maxZ)/2)<0;
}
export function tickListening(s,active,dt,{held,moving,hidden,floor,closed,distance,visible,monsterActive,sameFloor,monsterMoving,monsterDistance,opposite,clearPath}){
 const elapsed=Number.isFinite(dt)?Math.max(0,dt):0,state={cooldown:Math.max(0,s.cooldown-elapsed)};
 if(!active)return {state,active:null,event:null};
 if(!held||moving||hidden||floor!==active.floor||!closed||!visible||!Number.isFinite(distance)||distance>=LISTEN_DOOR_RANGE)return {state,active:null,event:'cancel'};
 const remaining=Math.max(0,active.remaining-elapsed);if(remaining>0)return {state,active:{...active,remaining},event:null};
 const audible=!!monsterActive&&!!sameFloor&&!!monsterMoving&&!!opposite&&!!clearPath&&Number.isFinite(monsterDistance)&&monsterDistance<LISTEN_RANGE;
 return {state:{cooldown:LISTEN_COOLDOWN},active:null,event:audible?'heard':'quiet'};
}
