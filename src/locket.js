// A short optional story: two memories can be recovered in either order.
// Restoring the keepsake helps with sanity only; it never hides the player.
export const LOCKET_PIECES=[
 {id:'locket-photo',kind:'locketPiece',floor:2,x:3,z:5,name:'Снимок матери',text:'На обороте снимка: «Если дом снова заговорит моим голосом, помни — я не просила тебя оставаться».'},
 {id:'locket-frame',kind:'locketPiece',floor:3,x:9,z:-10,name:'Рамка медальона',text:'Под крышкой нацарапано рукой сестры: «Возьми фотографию и уходи. Я искала не путь в дом, а путь из него».'},
];
export const LOCKET_TABLE={id:'locket-table',kind:'locketTable',floor:4,x:9,z:5,label:'Восстановить медальон на садовом столике'};
export const LOCKET_DRAIN_MULTIPLIER=.75;
const ids=new Set(LOCKET_PIECES.map(p=>p.id));
export const newLocket=()=>({pieces:[],assembled:false});
export function validLocket(s){
 return !!s&&typeof s==='object'&&!Array.isArray(s)&&Array.isArray(s.pieces)&&new Set(s.pieces).size===s.pieces.length&&s.pieces.every(id=>ids.has(id))&&typeof s.assembled==='boolean'&&(!s.assembled||s.pieces.length===ids.size);
}
export function collectLocketPiece(s,id){return ids.has(id)&&!s.pieces.includes(id)?{...s,pieces:[...s.pieces,id]}:s;}
export function assembleLocket(s){
 if(s.assembled)return {state:s,event:'assembled'};
 if(s.pieces.length!==ids.size)return {state:s,event:'missing'};
 return {state:{...s,assembled:true},event:'restored'};
}
export function locketSanityDrain(drain,s){
 const value=Number.isFinite(drain)?Math.max(0,drain):0;
 return value*(s?.assembled?LOCKET_DRAIN_MULTIPLIER:1);
}
