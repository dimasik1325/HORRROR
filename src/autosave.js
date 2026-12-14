// The automatic checkpoint is separate from the three manual save slots.
export const AUTO_SAVE_KEY='horrror-autosave-v1';
export function autoSaveKey(slot) {
  if(!Number.isInteger(slot)||slot<1||slot>3) throw new RangeError('Invalid save slot');
  return slot===1?AUTO_SAVE_KEY:`${AUTO_SAVE_KEY}-slot-${slot}`;
}
// Loading resets the Guardian to patrol, so checkpoints must never be created
// while a nearby Guardian is dangerous or is actively tracking the player.
export function monsterSaveDanger({monsterActive,sameFloor,monsterMode,distance}) {
  return Boolean(monsterActive && sameFloor && (monsterMode==='hunt' || monsterMode==='search' || distance<6));
}
export function autosaveSafe({playing,hidden,projectile,radio,monsterActive,sameFloor,monsterMode,distance}) {
  return Boolean(playing && !hidden && !projectile && !radio &&
    !monsterSaveDanger({monsterActive,sameFloor,monsterMode,distance}));
}

// Counts only active game time. Milestone and timed saves share one pending
// checkpoint, so danger or temporary actions never cause repeated writes.
export function tickAutosaveInterval(elapsed,dt,interval,pending) {
  if (!Number.isFinite(interval) || interval <= 0) return {elapsed:0,due:false};
  const time=Math.min(interval,Math.max(0,Number.isFinite(elapsed)?elapsed:0)+Math.max(0,Number.isFinite(dt)?dt:0));
  return {elapsed:time,due:time>=interval && !pending};
}
