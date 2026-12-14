// Read-only index over existing quests. It never advances an objective and
// delegates navigation to the same routing engine used by the map.
export const QUEST_CATALOG=Object.freeze([
 {id:'main',title:'Путь через дом',group:'escape'},
 {id:'garage',title:'Побег через гараж',group:'escape'},
 {id:'secret',title:'Старый ход',group:'escape'},
 {id:'rescue',title:'Аварийный сигнал',group:'escape'},
 {id:'quarantine',title:'Карантин лечебницы',group:'escape'},
 {id:'workshop',title:'Тайник мастерской',group:'equipment'},
 {id:'flash',title:'Защитная вспышка',group:'equipment'},
 {id:'detector',title:'Детектор Хранителя',group:'equipment'},
 {id:'gasMask',title:'Респиратор лечебницы',group:'equipment'},
 {id:'smokeDevice',title:'Дымовая завеса',group:'equipment'},
 {id:'clock',title:'Механический будильник',group:'equipment'},
 {id:'locket',title:'Медальон семьи',group:'story'},
 {id:'attic',title:'Мелодия сестры',group:'story'},
 {id:'nursery',title:'Сундук детской',group:'story'},
 {id:'signal',title:'Сигнал сестры',group:'story'},
 {id:'clinic',title:'Архив лечебницы',group:'story'},
 {id:'medicalCase',title:'История пациентки',group:'story'},
 {id:'echo',title:'Музыкальный код',group:'story'},
 {id:'pump',title:'Осушение подвала',group:'environment'},
 {id:'clinicGas',title:'Утечки лечебницы',group:'environment'},
 {id:'serviceLift',title:'Служебный подъёмник',group:'environment'},
 {id:'circuits',title:'Повреждённые кабели',group:'environment'},
 {id:'watchlights',title:'Датчики движения',group:'environment'},
 {id:'yardTrial',title:'Тренировка обхода двора',group:'environment'},
]);
const groups=new Set(['all','escape','equipment','story','environment']),states=new Set(['all','open','done']);
export function buildQuestBoard({selected='main',resolve,query='',group='all',state='all'}){
 const wanted=String(query).slice(0,100).trim().toLocaleLowerCase('ru');
 const filterGroup=groups.has(group)?group:'all',filterState=states.has(state)?state:'all';
 return QUEST_CATALOG.map((entry,index)=>{
  const route=resolve(entry.id),done=!!route?.complete,available=!!route,active=selected===entry.id;
  return {...entry,index,done,available,active,next:route?.label??'Маршрут пока недоступен.'};
 }).filter(c=>(filterGroup==='all'||c.group===filterGroup)&&(filterState==='all'||(filterState==='done'?c.done:!c.done))&&(!wanted||`${c.title} ${c.next}`.toLocaleLowerCase('ru').includes(wanted)))
 .sort((a,b)=>Number(b.active)-Number(a.active)||Number(a.done)-Number(b.done)||a.index-b.index);
}
