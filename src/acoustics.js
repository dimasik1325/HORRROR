import { stereoPan } from './distraction.js';
export const MONSTER_STEP_RANGE=14;
export function monsterStepAcoustics(source,listener,yaw,occluded=false) {
  const dx=source.x-listener.x,dz=source.z-listener.z;
  const distance=Math.hypot(dx,dz);
  const pan=stereoPan(source,listener,yaw);
  const forward=(-Math.sin(yaw)*dx-Math.cos(yaw)*dz);
  const gain=Math.max(0,1-distance/MONSTER_STEP_RANGE)*(occluded ? .45 : 1);
  let direction;
  if(Math.abs(pan)>.5) direction=pan<0?'слева':'справа';
  else direction=forward>=0?'впереди':'сзади';
  const proximity=distance<5?'рядом':distance<10?'невдалеке':'далеко';
  return {pan,gain,direction,proximity,occluded:!!occluded};
}

// The clock is audible from farther away than footsteps, but walls muffle it.
export const CLOCK_SOUND_RANGE=18;
export function clockAcoustics(source,listener,yaw,occluded=false){
 const distance=Math.hypot(source.x-listener.x,source.z-listener.z);
 return {pan:stereoPan(source,listener,yaw),gain:Math.max(0,1-distance/CLOCK_SOUND_RANGE)*(occluded?.45:1)};
}
