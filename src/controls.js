// WASD, arrows, Shift and Escape remain reserved for movement and pausing.
export const DEFAULT_BINDINGS={interact:'KeyE',flashlight:'KeyF',throw:'KeyR',crouch:'KeyC',battery:'KeyB',inventory:'KeyI',journal:'KeyJ',map:'KeyM',barricade:'KeyT'};
export const ACTION_LABELS={interact:'Действие',flashlight:'Фонарь',throw:'Бросок камня',crouch:'Красться',battery:'Батарейка',inventory:'Инвентарь',journal:'Дневник',map:'Карта',barricade:'Баррикада'};
export const ALLOWED_CODES=[...'BCEFGHIJKLMNOPQRTUVXYZ'.split('').map(c=>'Key'+c), ...'0123456789'.split('').map(c=>'Digit'+c)];
export function validBindings(value){
 return !!value && typeof value==='object' && !Array.isArray(value) && Object.keys(DEFAULT_BINDINGS).every(k=>ALLOWED_CODES.includes(value[k])) && new Set(Object.keys(DEFAULT_BINDINGS).map(k=>value[k])).size===Object.keys(DEFAULT_BINDINGS).length;
}
export function normalizeBindings(value){
 if(validBindings(value))return Object.fromEntries(Object.keys(DEFAULT_BINDINGS).map(k=>[k,value[k]]));
 // Migrate the previous eight-action binding set without discarding remaps.
 if(value && typeof value==='object' && !Array.isArray(value) && value.barricade===undefined){
  const actions=Object.keys(DEFAULT_BINDINGS).filter(k=>k!=='barricade'), codes=actions.map(k=>value[k]);
  if(codes.every(c=>ALLOWED_CODES.includes(c))&&new Set(codes).size===codes.length){
   const free=ALLOWED_CODES.find(c=>!codes.includes(c));
   return {...Object.fromEntries(actions.map(k=>[k,value[k]])),barricade:codes.includes(DEFAULT_BINDINGS.barricade)?free:DEFAULT_BINDINGS.barricade};
  }
 }
 return {...DEFAULT_BINDINGS};
}
export function bindAction(bindings,action,code){
 if(!Object.hasOwn(DEFAULT_BINDINGS,action)||!ALLOWED_CODES.includes(code)||!validBindings(bindings)) return {...bindings};
 const next={...bindings}, other=Object.keys(DEFAULT_BINDINGS).find(k=>k!==action&&next[k]===code);
 if(other) next[other]=next[action];
 next[action]=code; return next;
}
export function keyLabel(code){return code.startsWith('Key')?code.slice(3):code.startsWith('Digit')?code.slice(5):code;}
