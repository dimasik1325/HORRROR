// The passage is an optional text ending, not a simulated tunnel level.
export const SECRET_CLUE={id:'secret-clue',kind:'secretClue',floor:4,x:-2,z:-14,label:'Прочитать схему старого хода'};
export const SECRET_HATCH={id:'secret-hatch',kind:'secretHatch',floor:2,x:-9,z:-8,label:'Осмотреть люк старого хода'};
export const SECRET_TEXT='Схема сестры: «Ход под подвалом затоплен. Осуши его и восстанови мелодию на чердаке: механизм узнает её и откроет люк у труб». Оставляю путь на случай, если машина не заведётся.';
export const newSecretState=()=>({clue:false,open:false});
export function validSecretState(s){return !!s && typeof s==='object'&&!Array.isArray(s)&&typeof s.clue==='boolean'&&typeof s.open==='boolean'&&(!s.open||s.clue);}
export function readSecretClue(s){return {...s,clue:true};}
export function useSecretHatch(s,{pump,attic}){
 if(!s.clue) return {state:s,event:'need-clue'};
 if(!pump.drained) return {state:s,event:'need-drain'};
 if(!attic.solved) return {state:s,event:'need-melody'};
 if(s.open) return {state:s,event:'escape'};
 return {state:{...s,open:true},event:'opened'};
}
