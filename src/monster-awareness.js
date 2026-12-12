// The monster only knows a player's position when it sees or hears them.
// The short pursuit grace and timed search give the player a fair chance to
// break line of sight instead of tracking them through walls indefinitely.
export const LOST_CONTACT_GRACE = 3;
export const SEARCH_DURATION = {easy:5,normal:8,hard:12};
export function awarenessStep(current,{perceived,playerPosition,dt,difficulty}) {
  const next={...current};
  let event=null;
  const elapsed=Math.max(0,Number.isFinite(dt) ? dt : 0);
  if(perceived) {
    if(current.mode!=='hunt') event='detected';
    next.mode='hunt'; next.lastKnown={x:playerPosition.x,z:playerPosition.z};
    next.loseTimer=0; next.searchTimer=0;
  } else if(current.mode==='hunt') {
    next.loseTimer=(current.loseTimer || 0)+elapsed;
    if(next.loseTimer>=LOST_CONTACT_GRACE) {
      next.mode=next.lastKnown ? 'search' : 'patrol';
      next.searchTimer=SEARCH_DURATION[difficulty] ?? SEARCH_DURATION.normal;
      event=next.mode==='search'?'searching':'lost';
    }
  } else if(current.mode==='search') {
    next.searchTimer=Math.max(0,(current.searchTimer || 0)-elapsed);
    if(next.searchTimer===0) { next.mode='patrol'; next.lastKnown=null; event='lost'; }
  }
  return {next,event};
}
export function resetAwareness(monster) {
  monster.lastKnown=null; monster.loseTimer=0; monster.searchTimer=0;
}
