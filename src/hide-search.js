// The Guardian can search a hiding place only if it actually saw the player
// enter. The last position is a snapshot; no tracking through walls or floors.
export const HIDE_SEARCH_RANGE=2.2,HIDE_SEARCH_SECONDS=5,HIDE_SEARCH_TIMEOUT=30;
export function beginHideSearch({active,sameFloor,visible,perceived,graceTimer,floor,position}){
 if(!active||!sameFloor||!visible||!perceived||graceTimer>0||!Number.isInteger(floor)||floor<0||floor>6||!Number.isFinite(position?.x)||!Number.isFinite(position?.z))return null;
 return {floor,x:position.x,z:position.z,remaining:HIDE_SEARCH_SECONDS,lifetime:HIDE_SEARCH_TIMEOUT,inspecting:false};
}
export function tickHideSearch(search,{hidden,active,sameFloor,distance,visible,dt}){
 if(!search)return {search:null,event:null};
 if(!hidden||!active||!sameFloor)return {search:null,event:'cancel'};
 const elapsed=Number.isFinite(dt)?Math.max(0,dt):0,lifetime=Math.max(0,search.lifetime-elapsed);
 if(lifetime===0)return {search:null,event:'abandoned'};
 const close=Number.isFinite(distance)&&distance>=0&&distance<HIDE_SEARCH_RANGE&&visible;
 const remaining=close?Math.max(0,search.remaining-elapsed):HIDE_SEARCH_SECONDS;
 if(remaining===0)return {search:null,event:'found'};
 return {search:{...search,lifetime,remaining,inspecting:close},event:close&&!search.inspecting?'inspecting':null};
}
