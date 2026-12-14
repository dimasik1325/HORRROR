// WASD, arrows, Shift and Escape remain reserved for movement and pausing.
export const DEFAULT_BINDINGS={interact:'KeyE',flashlight:'KeyF',throw:'KeyR',crouch:'KeyC',battery:'KeyB',inventory:'KeyI',journal:'KeyJ',map:'KeyM',barricade:'KeyT',flash:'KeyG',detector:'KeyH',peek:'KeyV',chalk:'KeyX',chalkType:'KeyZ',clock:'KeyU',grounding:'KeyN',wedge:'KeyP',motionAlarm:'KeyO',listen:'KeyL',mask:'KeyY',smoke:'KeyK',aidCalm:'Digit1',aidStamina:'Digit2'};
export const ACTION_LABELS={interact:'Действие',flashlight:'Фонарь',throw:'Бросок камня',crouch:'Красться',battery:'Батарейка',inventory:'Инвентарь',journal:'Дневник',map:'Карта',barricade:'Баррикада',flash:'Защитная вспышка',detector:'Детектор Хранителя',peek:'Выглянуть из укрытия (удерживать)',chalk:'Поставить / убрать метку на полу',chalkType:'Изменить тип ближайшей метки',clock:'Поставить или забрать будильник',grounding:'Упражнение на спокойствие',wedge:'Поставить или убрать дверной клин',motionAlarm:'Поставить или забрать сигнальную метку',listen:'Прислушаться у двери (удерживать)',mask:'Надеть / снять респиратор',smoke:'Выпустить дымовую завесу',aidCalm:'Применить успокаивающую ампулу',aidStamina:'Применить стимулирующую ампулу'};
export const ALLOWED_CODES=[...'BCEFGHIJKLMNOPQRTUVXYZ'.split('').map(c=>'Key'+c), ...'0123456789'.split('').map(c=>'Digit'+c)];
export function validBindings(value){
 return !!value && typeof value==='object' && !Array.isArray(value) && Object.keys(DEFAULT_BINDINGS).every(k=>ALLOWED_CODES.includes(value[k])) && new Set(Object.keys(DEFAULT_BINDINGS).map(k=>value[k])).size===Object.keys(DEFAULT_BINDINGS).length;
}
export function normalizeBindings(value){
 if(validBindings(value))return Object.fromEntries(Object.keys(DEFAULT_BINDINGS).map(k=>[k,value[k]]));
 // Migrate old action sets without discarding valid remaps or introducing conflicts.
 if(value && typeof value==='object' && !Array.isArray(value)){
  const actions=Object.keys(DEFAULT_BINDINGS), original=actions.filter(k=>value[k]!==undefined), codes=original.map(k=>value[k]);
  // Only actions added in later versions may be absent.
  const old=actions.filter(k=>k!=='barricade'&&k!=='flash'&&k!=='detector'&&k!=='peek'&&k!=='chalk'&&k!=='chalkType'&&k!=='clock'&&k!=='grounding'&&k!=='wedge'&&k!=='motionAlarm'&&k!=='listen'&&k!=='mask'&&k!=='smoke'&&k!=='aidCalm'&&k!=='aidStamina');
  if(old.every(k=>value[k]!==undefined)&&codes.every(c=>ALLOWED_CODES.includes(c))&&new Set(codes).size===codes.length){
   const result=Object.fromEntries(original.map(k=>[k,value[k]]));
   for(const action of actions.filter(k=>value[k]===undefined)){
    const preferred=DEFAULT_BINDINGS[action];result[action]=codes.includes(preferred)?ALLOWED_CODES.find(c=>!codes.includes(c)):preferred;codes.push(result[action]);
   }
   return result;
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
