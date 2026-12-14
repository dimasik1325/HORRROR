// Brief, skippable in-engine vignettes, not playable travel or video files.
// Use elapsed wall time so low rendering FPS cannot trap the player in a scene.
export const ENDING_DURATION=6;
const captions={
 front:['Замок поддаётся.','За дверью темно, но воздух уже другой.'],
 garage:['Двигатель отвечает после долгой тишины.','Машина направляется к воротам.'],
 secret:['Решётка позади.','За последней дверью слышен ветер.'],
 rescue:['Сигнал ушёл в эфир.','За аварийной дверью раздаются шаги.'],
 quarantine:['Замки лечебницы закрываются один за другим.','Подъёмник уносит тебя вместе с записями пациентки.'],
};
const lerp=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
export function endingFrame(ending,seconds){
 const type=Object.hasOwn(captions,ending)?ending:'front';
 const t=Math.max(0,Math.min(1,(Number.isFinite(seconds)?seconds:0)/ENDING_DURATION));
 const p=smooth(t),open=smooth(Math.min(1,t*2));
 let camera,target,door=0,car=null;
 if(type==='front'){
  camera=[0,1.65,lerp(5.5,6.85,p)];target=[0,1.35,8.15];door=-Math.PI/2*open;
 }else if(type==='secret'){
  camera=[0,18.65,lerp(-13,-14,p)];target=[0,18.35,-15.6];door=Math.PI/2*open;
 }else if(type==='rescue'){
  camera=[8,22.05,lerp(-12.8,-13.5,p)];target=[8,21.75,-15.4];door=Math.PI/2*open;
 }else if(type==='quarantine'){
  camera=[0,22.05,lerp(3.0,2.0,p)];target=[0,21.75,0.8];door=-Math.PI/2*open;
 }else{
  car=[lerp(7,6,open),lerp(-11.5,-5.7,p)];
  camera=[4.0,15.45,-3.1];target=[car[0],14.25,car[1]];
 }
 return {type,done:t>=1,camera,target,door,car,caption:captions[type][t<.5?0:1]};
}
