// Reconstruct the ward's lost patient file. The three dated fragments are
// distributed between different zones. The order is deduced from their text,
// not their discovery order; a mistake resets the reader and makes noise.
export const CASE_FRAGMENTS=[
 {id:'case-flood',kind:'caseFragment',floor:2,x:-3,z:1,name:'Запись о наводнении',text:'«В первую ночь затопило подвал. Отец запер дверь и увёл нас наверх».'},
 {id:'case-treatment',kind:'caseFragment',floor:3,x:0,z:0,name:'Запись о лечении',text:'«После наводнения меня отвезли в лечебницу. Там ещё работал свет».'},
 {id:'case-silence',kind:'caseFragment',floor:5,x:2,z:0,name:'Последняя запись',text:'«После лечебницы свет погас. Я ушла через старый ход, пока Хранитель звал меня голосом матери».'},
];
export const CASE_READER={id:'case-reader',kind:'caseReader',floor:6,x:-3,z:3,label:'Восстановить историю пациентки'};
export const CASE_ANSWER=CASE_FRAGMENTS.map(f=>f.id),CASE_NOISE=6,CASE_COUGH_BONUS=2;
const ids=new Set(CASE_ANSWER);
export const newMedicalCase=()=>({fragments:[],sequence:[],solved:false});
export function validMedicalCase(s){
 if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).length!==3||!Array.isArray(s.fragments)||!Array.isArray(s.sequence)||typeof s.solved!=='boolean')return false;
 if(new Set(s.fragments).size!==s.fragments.length||!s.fragments.every(id=>ids.has(id)))return false;
 if((s.sequence.length>0&&s.fragments.length!==CASE_ANSWER.length)||s.sequence.length>CASE_ANSWER.length||!s.sequence.every((id,i)=>id===CASE_ANSWER[i]&&s.fragments.includes(id)))return false;
 return s.solved===(s.sequence.length===CASE_ANSWER.length);
}
export function collectCaseFragment(s,id){return ids.has(id)&&!s.fragments.includes(id)?{...s,fragments:[...s.fragments,id]}:s;}
export function enterCaseReader(s,{monsterNear}){
 if(s.solved)return 'solved';
 if(monsterNear)return 'danger';
 if(s.fragments.length!==CASE_ANSWER.length)return 'missing';
 return 'open';
}
export function chooseCaseFragment(s,id){
 if(s.solved)return {state:s,event:'solved'};
 if(s.fragments.length!==CASE_ANSWER.length)return {state:s,event:'missing'};
 if(!ids.has(id))return {state:s,event:'invalid'};
 if(id!==CASE_ANSWER[s.sequence.length])return {state:{...s,sequence:[]},event:'wrong'};
 const sequence=[...s.sequence,id],solved=sequence.length===CASE_ANSWER.length;
 return {state:{...s,sequence,solved},event:solved?'solved':'correct'};
}
export const caseCoughDelay=(base,s)=>base+(s?.solved?CASE_COUGH_BONUS:0);
