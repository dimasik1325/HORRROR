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
  return mode !== 'hunt' && mode !== 'search' && monsterFloor === noiseFloor && distance < 14;
}

// Pure trajectory and stereo math kept separate for deterministic testing.
export const FLIGHT_DURATION = .65;
export function projectilePosition(start, end, progress) {
  const t = Math.max(0, Math.min(1, progress));
  return {
    x:start.x+(end.x-start.x)*t,
    y:start.y+(end.y-start.y)*t + Math.sin(Math.PI*t)*.55,
    z:start.z+(end.z-start.z)*t,
  };
}
export function stereoPan(source, listener, yaw) {
  const dx=source.x-listener.x, dz=source.z-listener.z;
  const distance=Math.hypot(dx,dz);
  if (distance < .001) return 0;
  return Math.max(-1,Math.min(1,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/distance));
}
