// The automatic checkpoint is separate from the three manual save slots.
export const AUTO_SAVE_KEY='horrror-autosave-v1';
export function autosaveSafe({playing,hidden,projectile,radio,monsterActive,sameFloor,monsterMode,distance}) {
  return Boolean(playing && !hidden && !projectile && !radio &&
    !(monsterActive && sameFloor && (monsterMode==='hunt' || distance<6)));
}
