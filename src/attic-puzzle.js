// Three rotating discs restore the sister's music box. Each disc cycles
// independently, so the player can experiment without losing progress.
export const ATTIC_SYMBOLS=['солнце','луна','птица','звезда'];
export const ATTIC_SOLUTION=[1,2,3];
export const ATTIC_CLUE='Письмо сестры: «Когда солнце погаснет, луна укажет путь. За ней полетит птица, а в конце зажжётся звезда». Настрой три диска: луна → птица → звезда.';
export const ATTIC_OBJECTS=[
  {id:'attic-clue',kind:'atticClue',floor:3,x:-8,z:1,label:'Прочитать письмо сестры'},
  {id:'attic-disc-1',kind:'atticDisc',floor:3,x:-5,z:-14,index:0},
  {id:'attic-disc-2',kind:'atticDisc',floor:3,x:0,z:-3,index:1},
  {id:'attic-disc-3',kind:'atticDisc',floor:3,x:4,z:4,index:2},
];
export function newAtticState(){return {clue:false,discs:[0,0,0],solved:false};}
export function validAtticState(s){
  return !!s && typeof s==='object' && !Array.isArray(s) && typeof s.clue==='boolean' && typeof s.solved==='boolean' &&
    Array.isArray(s.discs) && s.discs.length===3 && s.discs.every(n=>Number.isInteger(n)&&n>=0&&n<ATTIC_SYMBOLS.length) &&
    (!s.solved || (s.clue && s.discs.every((n,i)=>n===ATTIC_SOLUTION[i]))) &&
    (!(s.clue && s.discs.every((n,i)=>n===ATTIC_SOLUTION[i])) || s.solved);
}
export function readAtticClue(s){
  const solved=s.discs.every((n,i)=>n===ATTIC_SOLUTION[i]);
  return {...s,clue:true,solved};
}
export function turnAtticDisc(s,index){
  if(!Number.isInteger(index)||index<0||index>=3||s.solved) return s;
  const discs=[...s.discs]; discs[index]=(discs[index]+1)%ATTIC_SYMBOLS.length;
  return {...s,discs,solved:s.clue && discs.every((n,i)=>n===ATTIC_SOLUTION[i])};
}
export const atticBreathDuration=s=>s.solved?30:20;
