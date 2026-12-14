export const GOALS=['main','workshop','garage','attic','pump','personal','secret','flash','nursery','detector','locket','signal','clock','clinic','clinicGas','rescue','echo','medicalCase','serviceLift','circuits','quarantine','itinerary','gasMask','smokeDevice','watchlights','yardTrial'];
export function validGoal(value){return typeof value==='string'&&GOALS.includes(value);}
export function trackedGoalLabel(selected,optional,pin){
 if(!validGoal(selected)||selected==='main') return null;
 if(selected==='personal')return pin?'Личная отметка на этом этаже.':'На этом этаже нет личной отметки.';
 return optional?.label || null;
}
