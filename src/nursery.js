// Three pages of a child's coded treasure hunt. Notes can be found in any order.
export const NURSERY_NOTES=[
 {id:'nursery-note-1',kind:'nurseryNote',floor:2,x:-10,z:-15,order:1,digit:3,area:'подвал',text:'Первая цифра — три. «Мы спрятали первый шаг там, где гудят трубы».'},
 {id:'nursery-note-2',kind:'nurseryNote',floor:3,x:0,z:-11,order:2,digit:1,area:'чердак',text:'Вторая цифра — один. «Следующий шаг под самой крышей, рядом со старыми вещами».'},
 {id:'nursery-note-3',kind:'nurseryNote',floor:4,x:-8,z:5,order:3,digit:4,area:'двор',text:'Третья цифра — четыре. «Последний шаг снаружи, где мы играли до темноты».'},
];
export const NURSERY_CHEST={id:'nursery-chest',kind:'nurseryChest',floor:0,x:6,z:-10,label:'Осмотреть сундук в детской'};
export const NURSERY_CODE=[3,1,4];
const ids=new Set(NURSERY_NOTES.map(n=>n.id));
export const newNursery=()=>({notes:[],opened:false});
export function validNursery(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Array.isArray(s.notes)&&new Set(s.notes).size===s.notes.length&&s.notes.every(id=>ids.has(id))&&typeof s.opened==='boolean'&&(!s.opened||s.notes.length===ids.size);}
export function readNurseryNote(s,id){return ids.has(id)&&!s.notes.includes(id)?{...s,notes:[...s.notes,id]}:s;}
export function unlockNursery(s,code){
 if(s.opened)return {state:s,event:'opened'};
 if(s.notes.length!==ids.size)return {state:s,event:'missing'};
 if(!Array.isArray(code)||code.length!==3||!code.every((n,i)=>n===NURSERY_CODE[i]))return {state:s,event:'wrong'};
 return {state:{...s,opened:true},event:'success'};
}
export const batteryCapacity=s=>s?.opened?4:3;
