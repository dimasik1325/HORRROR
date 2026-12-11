export const MAX_DISTRACTIONS = 3;
export const DISTRACTION_DURATION = 12;
export const DISTRACTION_COOLDOWN = 2;
// Walk the throwing ray in small increments: the sound cannot appear behind a
// solid wall or furniture. A blocked throw still lands at the last clear point.
export function distractionTarget(origin, yaw, blocked, range = 4) {
  let x=origin.x, z=origin.z;
  for (let d=.2; d<=range+1e-9; d+=.2) {
    const nx=origin.x-Math.sin(yaw)*d, nz=origin.z-Math.cos(yaw)*d;
    if (blocked(nx,nz)) break;
    x=nx; z=nz;
  }
  return {x,z};
}
export function canInvestigateNoise({mode, monsterFloor, noiseFloor, distance}) {
  return mode !== 'hunt' && monsterFloor === noiseFloor && distance < 14;
}
