// The automatic checkpoint is separate from the three manual save slots.
export const AUTO_SAVE_KEY='horrror-autosave-v1';
export function autoSaveKey(slot) {
  if(!Number.isInteger(slot)||slot<1||slot>3) throw new RangeError('Invalid save slot');
  return slot===1?AUTO_SAVE_KEY:`${AUTO_SAVE_KEY}-slot-${slot}`;
}
export function autosaveSafe({playing,hidden,projectile,radio,monsterActive,sameFloor,monsterMode,distance}) {
  return Boolean(playing && !hidden && !projectile && !radio &&
    !(monsterActive && sameFloor && (monsterMode==='hunt' || distance<6)));
}

// Counts only active game time. Milestone and timed saves share one pending
// checkpoint, so danger or temporary actions never cause repeated writes.
export function tickAutosaveInterval(elapsed,dt,interval,pending) {
  if (!Number.isFinite(interval) || interval <= 0) return {elapsed:0,due:false};
  const time=Math.min(interval,Math.max(0,Number.isFinite(elapsed)?elapsed:0)+Math.max(0,Number.isFinite(dt)?dt:0));
  return {elapsed:time,due:time>=interval && !pending};
}
