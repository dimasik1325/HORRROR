// Player-authored, ordered walking plans are local to each floor. Reaching a
// stop does not teleport, open doors or assert that the area is safe.
export const ITINERARY_FLOORS=7,ITINERARY_LIMIT=4,ITINERARY_RADIUS=.8;
export const newItinerary=()=>Array.from({length:ITINERARY_FLOORS},()=>[]);
const pointValid=p=>!!p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===2&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=-10.5&&p.x<=10.5&&p.z>=-15.5&&p.z<=7.5;
export function validItinerary(s){return Array.isArray(s)&&s.length===ITINERARY_FLOORS&&s.every(stops=>Array.isArray(stops)&&stops.length<=ITINERARY_LIMIT&&stops.every(pointValid)&&stops.every((p,i)=>stops.slice(0,i).every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=.5)));}
const floorValid=f=>Number.isInteger(f)&&f>=0&&f<ITINERARY_FLOORS;
export function addItineraryStop(state,floor,point){
 if(!validItinerary(state)||!floorValid(floor)||!pointValid(point))return {state,event:'invalid'};
 const stops=state[floor];if(stops.length>=ITINERARY_LIMIT)return {state,event:'full'};
 if(stops.some(p=>Math.hypot(p.x-point.x,p.z-point.z)<.5))return {state,event:'duplicate'};
 const next=state.map(row=>row.slice());next[floor].push({x:point.x,z:point.z});return {state:next,event:'added'};
}
export function removeItineraryStop(state,floor){
 if(!validItinerary(state)||!floorValid(floor)||!state[floor].length)return state;
 const next=state.map(row=>row.slice());next[floor].pop();return next;
}
export function reachItineraryStop(state,floor,position,visible=true){
 if(!validItinerary(state)||!floorValid(floor)||!pointValid(position)||!state[floor].length)return {state,event:null};
 const stop=state[floor][0];if(!visible||Math.hypot(stop.x-position.x,stop.z-position.z)>=ITINERARY_RADIUS)return {state,event:null};
 const next=state.map(row=>row.slice());next[floor].shift();return {state:next,event:'reached'};
}
// Do not draw or describe a later leg after a blocked one. Every leg starts at
// the previous actual path endpoint, not the unattainable target coordinates.
export function itineraryRoute(grid,start,stops){
 if(!grid||!pointValid(start)||!Array.isArray(stops)||!stops.every(pointValid))return [];
 let position=start;const legs=[];
 for(const stop of stops){const result=grid.search(position,stop);legs.push({target:stop,...result});if(!result.reached)break;position=result.path.at(-1)??grid.toPosition(result.start);}
 return legs;
}
