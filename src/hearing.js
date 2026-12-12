// Footsteps behind a wall are audible at reduced range. A sound is a snapshot,
// not a live position: when the player stops the monster searches that point.
export const OCCLUDED_HEARING_FACTOR=.55;
export const FOOTSTEP_MEMORY_SECONDS=4;
export const FOOTSTEP_SAMPLE_SECONDS=1.2;
export function hearsRunning({active,sameFloor,hidden,running,moving,distance,range,occluded}){
 return !!active && !!sameFloor && !hidden && !!running && !!moving && Number.isFinite(distance) && distance < range*(occluded?OCCLUDED_HEARING_FACTOR:1);
}
export function stepFootstepMemory(memory,{audible,position,floor,dt}){
 const delta=Math.max(0,Number.isFinite(dt)?dt:0);
 let cue=memory.cue?{...memory.cue,life:memory.cue.life-delta}:null;
 if(cue?.life<=0) cue=null;
 let cooldown=Math.max(0,(memory.cooldown||0)-delta), sampled=false;
 if(audible && cooldown<=0){ cue={x:position.x,z:position.z,floor,life:FOOTSTEP_MEMORY_SECONDS,kind:'footsteps'}; cooldown=FOOTSTEP_SAMPLE_SECONDS; sampled=true; }
 return {cue,cooldown,sampled};
}
