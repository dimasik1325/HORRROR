// Multiple independent sounds may coexist. A thrown stone must not silence
// a radio, generator or alarm and make an unsafe save appear safe.
const PRIORITY={medical:3,watch:3,wire:4,electric:3,splash:2,lift:3,case:3,gas:3,rescue:3,echo:3,dynamo:3,signal:3,clock:3,charger:3,lamp:2,radio:2,stone:1};
export class NoiseField {
 constructor(){this.sources=[];this.nextId=0;}
 clear(){this.sources.length=0;this.nextId=0;}
 add(source){
  if(!source||!Object.hasOwn(PRIORITY,source.kind)||!Number.isFinite(source.life)||source.life<=0||!Number.isFinite(source.x)||!Number.isFinite(source.z)||!Number.isInteger(source.floor))return null;
  const cue={...source,sequence:this.nextId++};this.sources.push(cue);return cue;
 }
 tick(dt){
  const delta=Number.isFinite(dt)?Math.max(0,dt):0, expired=[];
  for(let i=this.sources.length-1;i>=0;i--){
   const cue=this.sources[i];cue.life-=delta;
   if(cue.life<=0){expired.push(cue);this.sources.splice(i,1);}
  }
  return expired;
 }
 has(...kinds){return this.sources.some(s=>kinds.includes(s.kind));}
 onFloor(kind,floor){return this.sources.some(s=>s.kind===kind&&s.floor===floor);}
 choose(eligible){
  let best=null;
  for(const cue of this.sources){
   if(!eligible(cue))continue;
   if(!best||PRIORITY[cue.kind]>PRIORITY[best.kind]||(PRIORITY[cue.kind]===PRIORITY[best.kind]&&cue.sequence>best.sequence))best=cue;
  }
  return best;
 }
 remove(cue){const i=this.sources.indexOf(cue);if(i>=0)this.sources.splice(i,1);}
}

// Footstep memories are copied each frame; compare stable target fields rather
// than references so pathfinding is refreshed only when the source changes.
export function sameNoiseTarget(a,b){
 if(!a||!b)return a===b;
 return a.kind===b.kind&&a.floor===b.floor&&a.x===b.x&&a.z===b.z&&a.sequence===b.sequence;
}
