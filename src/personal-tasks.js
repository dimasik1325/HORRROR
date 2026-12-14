// A player-authored checklist, scoped to the current save. Tasks never infer
// quest completion and the optional location is only the player's own pin.
export const TASK_LIMIT=12, TASK_TITLE_LIMIT=80;
const MAX_ID=2147483647;
export const newPersonalTasks=()=>({nextId:1,tracked:null,items:[]});
const cleanTitle=text=>typeof text==='string'?text.replace(/[\u0000-\u001f\u007f-\u009f]/g,' ').replace(/\s+/g,' ').trim():'';
const validPoint=p=>p===null || (!!p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===2&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=-10.5&&p.x<=10.5&&p.z>=-15.5&&p.z<=7.5);
export function validPersonalTasks(s){
 if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).length!==3||!Number.isSafeInteger(s.nextId)||s.nextId<1||s.nextId>MAX_ID||!Array.isArray(s.items)||s.items.length>TASK_LIMIT)return false;
 const ids=new Set();
 for(const t of s.items){
  if(!t||typeof t!=='object'||Array.isArray(t)||Object.keys(t).length!==5||!Number.isSafeInteger(t.id)||t.id<1||t.id>=s.nextId||ids.has(t.id)||typeof t.title!=='string'||t.title!==cleanTitle(t.title)||!t.title||t.title.length>TASK_TITLE_LIMIT||!Number.isInteger(t.floor)||t.floor<0||t.floor>6||!validPoint(t.point)||typeof t.done!=='boolean')return false;
  ids.add(t.id);
 }
 return s.tracked===null||s.items.some(t=>t.id===s.tracked&&!t.done);
}
export function addPersonalTask(s,title,floor,point=null){
 const text=cleanTitle(title);
 if(!validPersonalTasks(s)||!text||text.length>TASK_TITLE_LIMIT||!Number.isInteger(floor)||floor<0||floor>6||!validPoint(point))return {state:s,event:'invalid'};
 if(s.items.length>=TASK_LIMIT||s.nextId>=MAX_ID)return {state:s,event:'full'};
 return {state:{...s,nextId:s.nextId+1,items:[...s.items,{id:s.nextId,title:text,floor,point:point&&{...point},done:false}]},event:'added'};
}
export function updatePersonalTask(s,id,action,value){
 if(!validPersonalTasks(s)||!Number.isSafeInteger(id)||!s.items.some(t=>t.id===id))return {state:s,event:'invalid'};
 const item=s.items.find(t=>t.id===id);
 if(action==='remove')return {state:{...s,tracked:s.tracked===id?null:s.tracked,items:s.items.filter(t=>t.id!==id)},event:'removed'};
 if(action==='track')return item.done?{state:s,event:'invalid'}:{state:{...s,tracked:s.tracked===id?null:id},event:'tracked'};
 if(action==='toggle')return {state:{...s,tracked:s.tracked===id?null:s.tracked,items:s.items.map(t=>t.id===id?{...t,done:!t.done}:t)},event:'updated'};
 if(action==='rename'){
  const title=cleanTitle(value);if(!title||title.length>TASK_TITLE_LIMIT)return {state:s,event:'invalid'};
  return {state:{...s,items:s.items.map(t=>t.id===id?{...t,title}:t)},event:'updated'};
 }
 return {state:s,event:'invalid'};
}
export function filterPersonalTasks(s,{status='all',floor='all',query=''}={}){
 if(!validPersonalTasks(s))return [];
 const q=String(query).trim().toLocaleLowerCase('ru');
 return s.items.filter(t=>(status==='all'||(status==='done'?t.done:status==='open'&&!t.done))&&(floor==='all'||String(t.floor)===String(floor))&&(!q||t.title.toLocaleLowerCase('ru').includes(q)));
}
