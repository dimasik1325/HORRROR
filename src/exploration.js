// Coarse 2m map cells. Discovery is optional, and does not gate movement.
export const MAP_COLS=11, MAP_ROWS=12, MAP_FLOORS=6;
export const newExploration=()=>Array.from({length:MAP_FLOORS},()=>[]);
export function validExploration(e){
 return Array.isArray(e)&&(e.length===MAP_FLOORS||e.length===MAP_FLOORS-1)&&e.every(f=>Array.isArray(f)&&f.length<=MAP_COLS*MAP_ROWS&&new Set(f).size===f.length&&f.every(i=>Number.isInteger(i)&&i>=0&&i<MAP_COLS*MAP_ROWS));
}
export function normalizeExploration(e){return validExploration(e)?[...e.map(layer=>layer.slice()),...Array.from({length:MAP_FLOORS-e.length},()=>[])]:newExploration();}
export function explorationCell(point){
 if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.z))return null;
 const x=Math.floor((point.x+11)/2),z=Math.floor((point.z+16)/2);
 return x>=0&&x<MAP_COLS&&z>=0&&z<MAP_ROWS?{x,z}:null;
}
export function revealArea(explored,floor,point){
 const cell=explorationCell(point);
 if(!validExploration(explored)||!Number.isInteger(floor)||floor<0||floor>=explored.length||!cell)return false;
 let changed=false; const layer=explored[floor],seen=new Set(layer);
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
  const x=cell.x+dx,z=cell.z+dz;
  if(x<0||x>=MAP_COLS||z<0||z>=MAP_ROWS)continue;
  const id=z*MAP_COLS+x;if(!seen.has(id)){layer.push(id);changed=true;}
 }
 return changed;
}
