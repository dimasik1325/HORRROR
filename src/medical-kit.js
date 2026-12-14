// Finite portable aid: calm restores composure; stimulant restores stamina.
// Administering it is a deliberate timed action, not an instant escape button.
export const MEDICAL_SUPPLIES=[
 {id:'aid-calm-cellar',kind:'medicalSupply',floor:2,x:-3,z:-11,type:'calm',name:'Успокаивающая ампула'},
 {id:'aid-stamina-attic',kind:'medicalSupply',floor:3,x:-2,z:-6,type:'stamina',name:'Стимулирующая ампула'},
 {id:'aid-calm-tunnel',kind:'medicalSupply',floor:5,x:-3,z:-7,type:'calm',name:'Успокаивающая ампула'},
 {id:'aid-stamina-clinic',kind:'medicalSupply',floor:6,x:9,z:-8,type:'stamina',name:'Стимулирующая ампула'},
];
export const AID_DURATION=3,AID_COOLDOWN=45,AID_NOISE=5,AID_GAIN={calm:25,stamina:40};
const ids=new Set(MEDICAL_SUPPLIES.map(x=>x.id)),types=Object.keys(AID_GAIN);
export const newMedicalKit=()=>({collected:[],calm:0,stamina:0,nextUse:0});
export function validMedicalKit(s){
 if(!s||typeof s!=='object'||Array.isArray(s)||Object.keys(s).length!==4||!Array.isArray(s.collected)||new Set(s.collected).size!==s.collected.length||!s.collected.every(id=>ids.has(id))||!Number.isFinite(s.nextUse)||s.nextUse<0||s.nextUse>100000045)return false;
 return types.every(type=>Number.isSafeInteger(s[type])&&s[type]>=0&&s[type]<=s.collected.filter(id=>MEDICAL_SUPPLIES.some(item=>item.id===id&&item.type===type)).length);
}
export function collectMedicalSupply(s,id){
 const item=MEDICAL_SUPPLIES.find(x=>x.id===id);if(!item||s.collected.includes(id))return s;
 return {...s,collected:[...s.collected,id],[item.type]:s[item.type]+1};
}
function unsafe({hidden,moving,monsterActive,sameFloor,distance,monsterMode}){return hidden||moving||(monsterActive&&sameFloor&&(distance<6||monsterMode==='hunt'||monsterMode==='search'));}
export function startMedicalUse(s,active,{type,seconds,floor,sanity,stamina,...context}){
 if(!types.includes(type)||!Number.isFinite(seconds)||!Number.isInteger(floor)||floor<0||floor>6)return {state:s,active,event:'invalid'};
 if(active)return {state:s,active,event:'active'};
 if(unsafe(context))return {state:s,active:null,event:'danger'};
 if(seconds<s.nextUse)return {state:s,active:null,event:'cooldown'};
 if(!s[type])return {state:s,active:null,event:'empty'};
 if((type==='calm'?sanity:stamina)>=100)return {state:s,active:null,event:'full'};
 return {state:s,active:{type,floor,remaining:AID_DURATION},event:'start'};
}
export function tickMedicalUse(s,active,dt,{floor,seconds,sanity,stamina,...context}){
 if(!active)return {state:s,active:null,sanity,stamina,event:null};
 if(floor!==active.floor||unsafe(context))return {state:s,active:null,sanity,stamina,event:'cancel'};
 const remaining=Math.max(0,active.remaining-(Number.isFinite(dt)?Math.max(0,dt):0));
 if(remaining>0)return {state:s,active:{...active,remaining},sanity,stamina,event:null};
 const type=active.type;if((type==='calm'?sanity:stamina)>=100)return {state:s,active:null,sanity,stamina,event:'full'};
 const state={...s,[type]:s[type]-1,nextUse:Math.min(100000045,seconds+AID_COOLDOWN)};
 return {state,active:null,sanity:type==='calm'?Math.min(100,sanity+AID_GAIN.calm):sanity,stamina:type==='stamina'?Math.min(100,stamina+AID_GAIN.stamina):stamina,event:'complete'};
}
