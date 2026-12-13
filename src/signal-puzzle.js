// Optional radio relay puzzle: discover three fragments, tune three relays and
// verify them at the receiver. The clues can be collected in any order.
export const SIGNAL_SYMBOLS=['круг','волна','звезда'];
export const SIGNAL_ANSWER=[2,0,1];
export const SIGNAL_CLUES=[
 {id:'signal-basement',kind:'signalClue',floor:2,x:-9,z:-11,name:'Подвал',text:'Первая станция: звезда. «Я оставила свет там, где отец слышал шаги за стеной».'},
 {id:'signal-attic',kind:'signalClue',floor:3,x:9,z:-2,name:'Чердак',text:'Вторая станция: круг. «Мама говорила: мы вернёмся к началу, если запомним дорогу».'},
 {id:'signal-yard',kind:'signalClue',floor:4,x:-1,z:1,name:'Двор',text:'Третья станция: волна. «Это не его голос. Найди мой сигнал и уходи».'},
];
export const SIGNAL_RELAYS=[
 {id:'signal-relay-1',kind:'signalRelay',floor:2,x:-6,z:5,index:0,label:'Настроить реле 1'},
 {id:'signal-relay-2',kind:'signalRelay',floor:3,x:-9,z:5,index:1,label:'Настроить реле 2'},
 {id:'signal-relay-3',kind:'signalRelay',floor:4,x:-4,z:5,index:2,label:'Настроить реле 3'},
];
export const SIGNAL_RECEIVER={id:'signal-receiver',kind:'signalReceiver',floor:2,x:-9,z:5,label:'Проверить приёмник сестры'};
const ids=new Set(SIGNAL_CLUES.map(c=>c.id));
export const newSignalPuzzle=()=>({clues:[],relays:[0,0,0],solved:false});
export function validSignalPuzzle(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Array.isArray(s.clues)&&new Set(s.clues).size===s.clues.length&&s.clues.every(id=>ids.has(id))&&Array.isArray(s.relays)&&s.relays.length===3&&s.relays.every(n=>Number.isInteger(n)&&n>=0&&n<SIGNAL_SYMBOLS.length)&&typeof s.solved==='boolean'&&(!s.solved||(s.clues.length===3&&s.relays.every((n,i)=>n===SIGNAL_ANSWER[i])));
}
export function collectSignalClue(s,id){return ids.has(id)&&!s.clues.includes(id)?{...s,clues:[...s.clues,id]}:s;}
export function tuneSignalRelay(s,index){
 if(s.solved||!Number.isInteger(index)||index<0||index>=3)return s;
 const relays=s.relays.slice();relays[index]=(relays[index]+1)%SIGNAL_SYMBOLS.length;return {...s,relays};
}
export function checkSignalPuzzle(s){
 if(s.solved)return {state:s,event:'solved'};
 if(s.clues.length<3)return {state:s,event:'clues'};
 if(!s.relays.every((n,i)=>n===SIGNAL_ANSWER[i]))return {state:s,event:'wrong'};
 return {state:{...s,solved:true},event:'restored'};
}
export const SIGNAL_RECOVERY_MULTIPLIER=1.15;
export function signalStaminaRecovery(rate,s){return rate*(s.solved?SIGNAL_RECOVERY_MULTIPLIER:1);}
