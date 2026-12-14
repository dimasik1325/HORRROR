// Practice three distinct cabinets. A partial observation is transient: it
// only advances during active gameplay, while hidden without a nearby threat.
export const SHELTER_SITES=Object.freeze([
 {floor:2,name:'Подвал',x:-7,z:2},
 {floor:3,name:'Чердак',x:9,z:-5},
 {floor:4,name:'Двор',x:8,z:-2},
]);
export const SURVEY_TIME=3,SURVEY_BONUS=4;
export const newShelterSurvey=()=>[];
export function validShelterSurvey(value){return Array.isArray(value)&&value.length<=SHELTER_SITES.length&&new Set(value).size===value.length&&value.every(f=>SHELTER_SITES.some(site=>site.floor===f));}
export function advanceShelterSurvey(s,partial,{floor,hidden,peeking,unsafe,dt}){
 if(!validShelterSurvey(s)||!hidden||peeking||unsafe||!SHELTER_SITES.some(site=>site.floor===floor)||s.includes(floor))return {state:s,partial:null,event:null};
 const elapsed=(partial?.floor===floor&&Number.isFinite(partial.elapsed)&&partial.elapsed>=0?partial.elapsed:0)+(Number.isFinite(dt)?Math.max(0,dt):0);
 if(elapsed>=SURVEY_TIME)return {state:[...s,floor],partial:null,event:floor};
 return {state:s,partial:{floor,elapsed},event:null};
}
export const shelterBreathLimit=(base,survey)=>base+(validShelterSurvey(survey)&&survey.length===SHELTER_SITES.length?SURVEY_BONUS:0);
