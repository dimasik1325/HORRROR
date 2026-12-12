// The hatch opens a playable tunnel; the final exit is beyond a mechanical gate.
export const SECRET_CLUE={id:'secret-clue',kind:'secretClue',floor:4,x:-2,z:-14,label:'Прочитать схему старого хода'};
export const SECRET_HATCH={id:'secret-hatch',kind:'secretHatch',floor:2,x:-9,z:-8,label:'Осмотреть люк старого хода'};
export const TUNNEL_ENTRY={floor:5,x:0,z:5.5};
export const TUNNEL_WHEEL={id:'tunnel-wheel',kind:'tunnelWheel',floor:5,x:-7,z:-10.5,label:'Повернуть колесо решётки'};
export const TUNNEL_EXIT={id:'tunnel-exit',kind:'tunnelExit',floor:5,x:0,z:-14.5,label:'Выйти из старого хода'};
export const SECRET_TEXT='Схема сестры: «Ход под подвалом затоплен. Осуши его и восстанови мелодию на чердаке: механизм узнает её и откроет люк у труб». Оставляю путь на случай, если машина не заведётся.';
export const newSecretState=()=>({clue:false,open:false});
export function validSecretState(s){return !!s && typeof s==='object'&&!Array.isArray(s)&&typeof s.clue==='boolean'&&typeof s.open==='boolean'&&(!s.open||s.clue)&&(s.gate===undefined||typeof s.gate==='boolean')&&(!s.gate||s.open);}
export function readSecretClue(s){return {...s,clue:true};}
export function useSecretHatch(s,{pump,attic}){
 if(!s.clue) return {state:s,event:'need-clue'};
 if(!pump.drained) return {state:s,event:'need-drain'};
 if(!attic.solved) return {state:s,event:'need-melody'};
 if(s.open) return {state:s,event:'escape'};
 return {state:{...s,open:true},event:'opened'};
}

export function openTunnelGate(s){return s.open?{...s,gate:true}:s;}
