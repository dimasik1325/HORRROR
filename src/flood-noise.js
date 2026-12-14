// Flood water changes stealth only in the already visible submerged cellar.
// Quiet crouching, standing still and drained water never create splash cues.
export const SPLASH_WALK_DELAY=1.5,SPLASH_RUN_DELAY=.55,SPLASH_NOISE=3;
export function inFlood(floor,position,pump){return floor===2&&!!position&&position.x<0&&position.z< -4.5&&!pump?.drained;}
export function stepFloodNoise(elapsed,{floor,position,pump,moving,running,crouch,hidden,dt}){
 if(!inFlood(floor,position,pump)||!moving||crouch||hidden)return {elapsed:0,splash:false};
 const time=(Number.isFinite(elapsed)?Math.max(0,elapsed):0)+(Number.isFinite(dt)?Math.max(0,dt):0),delay=running?SPLASH_RUN_DELAY:SPLASH_WALK_DELAY;
 return time>=delay?{elapsed:0,splash:true}:{elapsed:time,splash:false};
}
