// Short-lived traces are created only while the player can directly observe the
// moving Guardian within the flashlight cone. They are not a live radar.
export const TRACK_LIMIT=12,TRACK_LIFETIME=20,TRACK_SPACING=.9,TRACK_RANGE=8;
export function canObserveGuardian({sameFloor,active,moving,hidden,peeking,flashlightOn,battery,visible,player,monster,yaw,pitch}){
 if(!sameFloor||!active||!moving||(hidden&&!peeking)||!flashlightOn||battery<=0||!visible||Math.abs(pitch)>.35)return false;
 const dx=monster.x-player.x,dz=monster.z-player.z,distance=Math.hypot(dx,dz);
 if(distance<.01||distance>TRACK_RANGE)return false;
 return (-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/distance>=Math.cos(.32);
}
export class GuardianTracks {
 constructor(){this.marks=[];this.last=null;}
 clear(){this.marks.length=0;this.last=null;}
 tick(dt){
  const elapsed=Number.isFinite(dt)?Math.max(0,dt):0;
  for(const mark of this.marks)mark.remaining-=elapsed;
  this.marks=this.marks.filter(mark=>mark.remaining>0);
 }
 sample({observed,floor,x,z,yaw}){
  if(!observed){this.last=null;return false;}
  if(!Number.isInteger(floor)||floor<0||floor>6||![x,z,yaw].every(Number.isFinite))return false;
  if(this.last&&this.last.floor===floor&&Math.hypot(x-this.last.x,z-this.last.z)<TRACK_SPACING)return false;
  const mark={floor,x,z,yaw,remaining:TRACK_LIFETIME};this.marks.push(mark);this.last={floor,x,z};
  if(this.marks.length>TRACK_LIMIT)this.marks.shift();return true;
 }
}
