// One optional local timed course, measured in active game seconds, not wall time.
export const YARD_TRIAL_SECONDS=90,YARD_TRIAL_BONUS=1.1;
export const YARD_START={id:'yard-trial-start',kind:'yardTrialStart',floor:4,x:-10,z:4,label:'Начать тренировку обхода двора'};
export const YARD_POINTS=Object.freeze([
 {id:'yard-trial-1',kind:'yardTrialPoint',floor:4,x:-10,z:-4,index:0,label:'Отметиться: точка 1'},
 {id:'yard-trial-2',kind:'yardTrialPoint',floor:4,x:-8,z:-12,index:1,label:'Отметиться: точка 2'},
 {id:'yard-trial-3',kind:'yardTrialPoint',floor:4,x:2,z:-12,index:2,label:'Отметиться: точка 3'},
]);
export const newYardTrial=()=>({status:'idle',stage:0,deadline:0});
export function validYardTrial(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===3&&['idle','active','complete'].includes(s.status)&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<=3&&Number.isFinite(s.deadline)&&s.deadline>=0&&s.deadline<=100000090&&(s.status==='active'?s.deadline>0:s.deadline===0)&&(s.status!=='idle'||s.stage===0)&&(s.status!=='complete'||s.stage===3);
}
export function updateYardTrial(s,{action,id,seconds,floor}){
 if(!validYardTrial(s)||!Number.isFinite(seconds)||seconds<0||seconds>100000000||!Number.isInteger(floor))return {state:s,event:'invalid'};
 if(s.status==='complete')return {state:s,event:'complete'};
 if(s.status==='active'&&(seconds>=s.deadline||floor!==4))return {state:newYardTrial(),event:floor!==4?'left':'expired'};
 if(action==='tick')return {state:s,event:null};
 if(floor!==4)return {state:s,event:'invalid'};
 if(action==='start'){
  if(s.status==='idle')return {state:{status:'active',stage:0,deadline:seconds+YARD_TRIAL_SECONDS},event:'started'};
  if(s.stage<YARD_POINTS.length)return {state:s,event:'unfinished'};
  return {state:{status:'complete',stage:3,deadline:0},event:'won'};
 }
 if(action==='point'&&s.status==='active'){
  if(YARD_POINTS[s.stage]?.id!==id)return {state:s,event:'wrong'};
  return {state:{...s,stage:s.stage+1},event:'point'};
 }
 return {state:s,event:'inactive'};
}
export const yardTrialRecovery=(rate,s)=>rate*(s?.status==='complete'?YARD_TRIAL_BONUS:1);
export function yardTrialGoal(s){
 if(s.status==='complete')return {complete:true,label:'Тренировка двора завершена.'};
 if(s.status==='idle')return YARD_START;
 return s.stage<3?YARD_POINTS[s.stage]:{...YARD_START,label:'Вернуться к старту и закончить тренировку'};
}
