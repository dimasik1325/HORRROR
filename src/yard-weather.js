import * as THREE from 'three';
// A deterministic cycle based on saved active-play time: checkpoints do not
// reroll the weather. It changes only footstep hearing in the open yard.
export const WEATHER_CYCLE=120,RAIN_START=70,RAIN_HEARING_MULTIPLIER=.8,RAIN_PARTICLES=192;
export function weatherAt(seconds){const t=Number.isFinite(seconds)?Math.max(0,seconds):0;return t%WEATHER_CYCLE>=RAIN_START?'rain':'clear';}
export function openYard(floor,pos){return floor===4&&!!pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.z)&&!(pos.x>=0&&pos.z<=-7);}
export function yardHearingRange(base,{seconds,playerFloor,player,monsterFloor,monster}){
 const value=Number.isFinite(base)?Math.max(0,base):0;
 return weatherAt(seconds)==='rain'&&openYard(playerFloor,player)&&openYard(monsterFloor,monster)?value*RAIN_HEARING_MULTIPLIER:value;
}
// One geometry and material, no dynamic lights or shadows; animation is
// bounded and allocated once. Visuals can be disabled without changing rules.
export function createYardRain(group,count=RAIN_PARTICLES){
 const size=Math.max(0,Math.min(RAIN_PARTICLES,Number.isSafeInteger(count)?count:RAIN_PARTICLES));
 const data=new Float32Array(size*3),origin=new Float32Array(size),speed=new Float32Array(size);let seed=173;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<size;i++){data[3*i]=-10+20*random();data[3*i+2]=-15+22*random();origin[i]=random()*5;speed[i]=3+random()*2;}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.BufferAttribute(data,3).setUsage(THREE.DynamicDrawUsage));
 const material=new THREE.PointsMaterial({color:0xb6c9d1,size:.065,transparent:true,opacity:.65,depthWrite:false});
 const points=new THREE.Points(geometry,material);points.frustumCulled=false;points.visible=false;group.add(points);
 return {points,update(seconds,visible){
  points.visible=!!visible;if(!visible)return;
  const t=Number.isFinite(seconds)?Math.max(0,seconds):0;
  for(let i=0;i<size;i++)data[i*3+1]=.1+((origin[i]+5-(t*speed[i])%5)%5);
  geometry.attributes.position.needsUpdate=true;
 },dispose(){group.remove(points);geometry.dispose();material.dispose();}};
}
