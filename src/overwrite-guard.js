// Confirmation is bound to both the slot and the exact data observed; a
// different save or an expired confirmation always requires a fresh consent.
export class OverwriteGuard {
 constructor(ttl=10000){this.ttl=ttl;this.reset();}
 reset(){this.pending=null;}
 confirm(slot,raw,now=Date.now()){
  if(!raw){this.reset();return true;}
  const p=this.pending;
  if(p&&p.slot===slot&&p.raw===raw&&now>=p.time&&now-p.time<=this.ttl){this.reset();return true;}
  this.pending={slot,raw,time:now};return false;
 }
}
