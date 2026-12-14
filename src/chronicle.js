// Only predefined milestones are stored: no free text or real-world timestamps.
// Old saves simply start a new chronicle when they are loaded.
import {formatDuration} from './run-stats.js';
export const CHRONICLE_LIMIT=64;
export const CHRONICLE_EVENTS=Object.freeze({
 floor1:{category:'places',text:'Впервые поднялся на второй этаж'},
 floor2:{category:'places',text:'Впервые вошёл в подвал и мастерскую'},
 floor3:{category:'places',text:'Впервые оказался на чердаке'},
 floor4:{category:'places',text:'Впервые вышел во двор и к гаражу'},
 floor5:{category:'places',text:'Впервые спустился в старый ход'},
 floor6:{category:'places',text:'Впервые вошёл в забытую лечебницу'},
 blueKey:{category:'story',text:'Нашёл синий ключ'},
 fuse:{category:'story',text:'Нашёл предохранитель'},
 power:{category:'story',text:'Восстановил питание дома'},
 redKey:{category:'story',text:'Нашёл красный ключ'},
 exitKey:{category:'story',text:'Нашёл ключ от выхода'},
 pump:{category:'quests',text:'Осушил подвал'},
 attic:{category:'quests',text:'Восстановил мелодию сестры'},
 garage:{category:'quests',text:'Подготовил машину в гараже'},
 workshop:{category:'quests',text:'Нашёл регулятор фонаря в мастерской'},
 detector:{category:'quests',text:'Собрал детектор Хранителя'},
 flash:{category:'quests',text:'Собрал защитную вспышку'},
 signal:{category:'quests',text:'Восстановил сигнал сестры'},
 locket:{category:'quests',text:'Восстановил семейный медальон'},
 clock:{category:'quests',text:'Собрал механический будильник'},
 clinic:{category:'quests',text:'Открыл архив лечебницы'},
 rescue:{category:'quests',text:'Передал аварийный сигнал'},
 echo:{category:'quests',text:'Повторил музыкальный код лечебницы'},
 medicalCase:{category:'quests',text:'Восстановил историю пациентки'},
 serviceLift:{category:'quests',text:'Восстановил служебный подъёмник'},
 circuits:{category:'quests',text:'Обезопасил повреждённые кабели'},
 watchlights:{category:'quests',text:'Отключил все датчики движения'},
 smokeDevice:{category:'quests',text:'Собрал дымовую завесу'},
 gasMask:{category:'quests',text:'Собрал респиратор лечебницы'},
 yardTrial:{category:'quests',text:'Завершил тренировку обхода двора'},
 shelterSurvey:{category:'quests',text:'Изучил три убежища'},
 guardianStudy:{category:'quests',text:'Завершил полевые наблюдения за Хранителем'},
 nursery:{category:'quests',text:'Открыл сундук детской игры'},
 tunnelGate:{category:'quests',text:'Поднял решётку старого хода'},
});
export const newChronicle=()=>[];
export function validChronicle(entries){
 if(!Array.isArray(entries)||entries.length>CHRONICLE_LIMIT)return false;
 const ids=new Set();let last=-1;
 return entries.every(e=>{
  if(!e||typeof e!=='object'||Array.isArray(e)||Object.keys(e).length!==3||!Object.hasOwn(CHRONICLE_EVENTS,e.id)||ids.has(e.id)||
    !Number.isSafeInteger(e.time)||e.time<0||e.time<last||e.time>100000000||!Number.isInteger(e.floor)||e.floor<0||e.floor>6)return false;
  ids.add(e.id);last=e.time;return true;
 });
}
export function recordMilestone(entries,id,seconds,floor){
 if(!Object.hasOwn(CHRONICLE_EVENTS,id)||entries.some(e=>e.id===id)||!Number.isFinite(seconds)||seconds<0||seconds>100000000||!Number.isInteger(floor)||floor<0||floor>6)return entries;
 const time=Math.max(entries.at(-1)?.time??0,Math.floor(seconds));
 return [...entries,{id,time,floor}].slice(-CHRONICLE_LIMIT);
}
export function filterChronicle(entries,category='all'){
 return entries.filter(e=>category==='all'||CHRONICLE_EVENTS[e.id].category===category).slice().reverse();
}
export const chronicleText=e=>`${formatDuration(e.time)} · ${CHRONICLE_EVENTS[e.id].text}`;
