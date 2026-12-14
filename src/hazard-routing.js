import { WATCHLIGHTS, WATCH_RANGE } from './watchlights.js';
import { CIRCUITS, CIRCUIT_RADIUS } from './live-circuits.js';
import { CLINIC_VALVES, GAS_RADIUS } from './clinic.js';

// A conservative, static planning snapshot: a detector's entire sweep, all
// phases of live cables and gas regardless of walls. It does not model the
// Guardian, timing, stealth posture or changes after the map is closed.
export function hazardZones({floor,powerOn,watchlights,circuits,clinic,pump}){
 const zones=[];
 if(powerOn){
  for(const w of WATCHLIGHTS)if(w.floor===floor&&!watchlights.disabled.includes(w.id))zones.push({id:w.id,label:'Зона вращения датчика',type:'circle',x:w.x,z:w.z,r:WATCH_RANGE});
  for(const c of CIRCUITS)if(c.floor===floor&&!circuits.disabled.includes(c.id))zones.push({id:c.id,label:'Повреждённый кабель',type:'circle',x:c.x,z:c.z,r:CIRCUIT_RADIUS+.35});
 }
 if(floor===6)for(const v of CLINIC_VALVES)if(!clinic.closed.includes(v.id))zones.push({id:v.id,label:'Газ (без учёта стен)',type:'circle',x:v.x,z:v.z,r:GAS_RADIUS});
 if(floor===2&&!pump.drained)zones.push({id:'flood',label:'Затопленный участок',type:'rect',minX:-10.5,maxX:0,minZ:-15.5,maxZ:-4.5});
 return zones;
}
export function inHazard(zone,p){return zone.type==='circle'?Math.hypot(p.x-zone.x,p.z-zone.z)<zone.r:p.x>=zone.minX&&p.x<zone.maxX&&p.z>=zone.minZ&&p.z<zone.maxZ;}
// Every marked cell costs 8 ordinary steps extra, even where zones overlap.
// Finite penalty allows a route to start/end within danger or cross a chokepoint.
export function hazardPenaltyGrid(grid,zones){
 const costs=new Uint8Array(grid.cells.length);
 if(!zones.length)return costs;
 for(let id=0;id<costs.length;id++)if(!grid.cells[id]&&zones.some(zone=>inHazard(zone,grid.toPosition(id))))costs[id]=8;
 return costs;
}
export function hazardDistance(start,path,zones){
 let previous=start,distance=0;
 for(const p of path){if(zones.some(zone=>inHazard(zone,p)))distance+=Math.hypot(p.x-previous.x,p.z-previous.z);previous=p;}
 return distance;
}
