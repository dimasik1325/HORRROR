// Hiding is time-limited and cannot be used while a nearby monster watches.
export const HIDE_DURATION = 20;
export const HIDE_COOLDOWN = 8;
export function canEnterHiding({cooldown, monsterActive, sameFloor, distance, visible}) {
  if (cooldown > 0) return 'cooldown';
  if (monsterActive && sameFloor && distance < 6 && visible) return 'watched';
  return null;
}
export function tickHiding({hidden, breath, cooldown}, dt, maxBreath=HIDE_DURATION) {
  const safeDt = Math.max(0, dt);
  const next = {hidden, breath, cooldown:Math.max(0,cooldown-safeDt), exhausted:false};
  if (hidden) {
    next.breath = Math.max(0,breath-safeDt);
    if (next.breath === 0) { next.hidden = false; next.cooldown = HIDE_COOLDOWN; next.exhausted = true; }
  } else {
    next.breath = Math.min(maxBreath,breath+safeDt*2);
  }
  return next;
}

// Peeking is voluntary: only a nearby active Guardian with an unobstructed
// line of sight on the same floor can spot the player through the opening.
export const PEEK_SIGHT_RANGE=5;
export function canSpotPeek({hidden,peeking,monsterActive,sameFloor,distance,visible,graceTimer=0}){
 return graceTimer<=0 && !!hidden && !!peeking && !!monsterActive && !!sameFloor && !!visible && Number.isFinite(distance) && distance>=0 && distance<PEEK_SIGHT_RANGE;
}
