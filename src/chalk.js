// Reusable directional marks, scoped to a playthrough and collision layer.
// They cost no inventory items but their number is bounded for readability.
export const MAX_CHALK_MARKS=12;
export const CHALK_PICKUP_RADIUS=1;
export const CHALK_TYPES=['route','danger','checked'];
export const CHALK_LABELS={route:'путь',danger:'опасность',checked:'проверено'};
export const newChalkMarks=()=>[];
export function validChalkMarks(value){
 return Array.isArray(value)&&value.length<=MAX_CHALK_MARKS&&value.every(m=>m&&typeof m==='object'&&!Array.isArray(m)&&
  Number.isInteger(m.floor)&&m.floor>=0&&m.floor<=6&&Number.isFinite(m.x)&&m.x>=-10.6&&m.x<=10.6&&
  Number.isFinite(m.z)&&m.z>=-15.6&&m.z<=7.6&&Number.isFinite(m.yaw)&&m.yaw>=-Math.PI&&m.yaw<=Math.PI&&
  (m.type===undefined||CHALK_TYPES.includes(m.type)));
}
export function toggleChalkMark(marks,{floor,x,z,yaw,hidden=false}){
 if(!validChalkMarks(marks)||hidden||!Number.isInteger(floor)||floor<0||floor>6||!Number.isFinite(x)||x< -10.6||x>10.6||!Number.isFinite(z)||z< -15.6||z>7.6||!Number.isFinite(yaw))return {marks,event:hidden?'hidden':'invalid'};
 let nearest=-1,nearestDistance=CHALK_PICKUP_RADIUS;
 for(let i=0;i<marks.length;i++){
  const m=marks[i];if(m.floor!==floor)continue;const distance=Math.hypot(m.x-x,m.z-z);
  if(distance<nearestDistance){nearest=i;nearestDistance=distance;}
 }
 if(nearest>=0)return {marks:marks.filter((_,i)=>i!==nearest),event:'removed'};
 if(marks.length>=MAX_CHALK_MARKS)return {marks,event:'full'};
 const angle=Math.atan2(Math.sin(yaw),Math.cos(yaw));
 return {marks:[...marks,{floor,x,z,yaw:angle,type:'route'}],event:'placed'};
}

// Type changes are deliberate, and never imply that a checked area is safe.
export function cycleChalkMark(marks,{floor,x,z,hidden=false}){
 if(hidden)return {marks,event:'hidden'};
 if(!validChalkMarks(marks)||!Number.isInteger(floor)||floor<0||floor>6||!Number.isFinite(x)||!Number.isFinite(z))return {marks,event:'invalid'};
 let nearest=-1,closest=CHALK_PICKUP_RADIUS;
 for(let i=0;i<marks.length;i++){
  const m=marks[i];if(m.floor!==floor)continue;const d=Math.hypot(m.x-x,m.z-z);
  if(d<closest){closest=d;nearest=i;}
 }
 if(nearest<0)return {marks,event:'missing'};
 const result=marks.slice(),current=marks[nearest],index=CHALK_TYPES.indexOf(current.type??'route');
 const type=CHALK_TYPES[(index+1)%CHALK_TYPES.length];result[nearest]={...current,type};
 return {marks:result,event:'changed',type};
}

// Removal is scoped to one collision layer; other floors are untouched.
export function clearChalkFloor(marks,floor){
 if(!validChalkMarks(marks)||!Number.isInteger(floor)||floor<0||floor>6)return marks;
 return marks.filter(mark=>mark.floor!==floor);
}
