// Device-local milestones, independent of all save slots and ending archives.
// They are earned by real gameplay events, never reconstructed from old saves.
export const ACHIEVEMENTS_KEY='horrror-achievements-v1';
export const ACHIEVEMENTS=Object.freeze([
 {id:'firstKey',event:'blueKey',title:'Первый замок',description:'Найти синий ключ.',category:'story'},
 {id:'power',event:'power',title:'Да будет свет',description:'Восстановить питание дома.',category:'story'},
 {id:'workshop',event:'workshop',title:'Мастерская отца',description:'Открыть тайник мастерской.',category:'exploration'},
 {id:'pump',event:'pump',title:'Сухие ступени',description:'Осушить подвал.',category:'exploration'},
 {id:'attic',event:'attic',title:'Мелодия сестры',description:'Восстановить мелодию на чердаке.',category:'exploration'},
 {id:'nursery',event:'nursery',title:'Детская игра',description:'Открыть сундук в детской.',category:'exploration'},
 {id:'signal',event:'signal',title:'Сквозь помехи',description:'Восстановить сигнал сестры.',category:'exploration'},
 {id:'clock',event:'clock',title:'Звонок',description:'Собрать механический будильник.',category:'exploration'},
 {id:'clinic',event:'clinic',title:'Старый архив',description:'Открыть архив лечебницы.',category:'exploration'},
 {id:'echo',event:'echo',title:'Три мотива',description:'Восстановить музыкальный код.',category:'exploration'},
 {id:'medicalCase',event:'medicalCase',title:'Чужая история',description:'Восстановить историю пациентки.',category:'exploration'},
 {id:'serviceLift',event:'serviceLift',title:'Две стороны',description:'Включить обе стороны подъёмника.',category:'exploration'},
 {id:'circuits',event:'circuits',title:'Тихий ток',description:'Отключить повреждённые кабели.',category:'exploration'},
 {id:'guardianStudy',event:'guardianStudy',title:'Наблюдатель',description:'Завершить полевые наблюдения.',category:'exploration'},
 {id:'escape',event:'ending',title:'Наружу',description:'Выбраться любым путём.',category:'escape'},
 {id:'contract',event:'contract',title:'На своих условиях',description:'Успешно завершить испытание.',category:'escape'},
]);
const ids=new Set(ACHIEVEMENTS.map(a=>a.id)),categories=new Set(['all','story','exploration','escape']);
export function parseAchievements(raw){
 try{const d=JSON.parse(raw);if(!d||d.version!==1||!Array.isArray(d.unlocked)||new Set(d.unlocked).size!==d.unlocked.length||!d.unlocked.every(id=>ids.has(id)))return [];
  return ACHIEVEMENTS.filter(a=>d.unlocked.includes(a.id)).map(a=>a.id);
 }catch{return [];}
}
export function recordAchievement(storage,existing,event){
 const matching=ACHIEVEMENTS.filter(a=>a.event===event);if(!matching.length)return {unlocked:existing,added:[],persisted:false};
 let persistedEntries=[];try{persistedEntries=parseAchievements(storage.getItem(ACHIEVEMENTS_KEY));}catch{/* retain current in-memory entries */}
 const unlocked=ACHIEVEMENTS.filter(a=>existing.includes(a.id)||persistedEntries.includes(a.id)||a.event===event).map(a=>a.id);
 const added=unlocked.filter(id=>!existing.includes(id)&&!persistedEntries.includes(id));
 try{storage.setItem(ACHIEVEMENTS_KEY,JSON.stringify({version:1,unlocked}));return {unlocked,added,persisted:true};}
 catch{return {unlocked,added,persisted:false};}
}
export function filterAchievements(unlocked,{category='all',onlyLocked=false,query=''}={}){
 const filter=categories.has(category)?category:'all',needle=String(query).slice(0,100).trim().toLocaleLowerCase('ru');
 return ACHIEVEMENTS.filter(a=>(filter==='all'||a.category===filter)&&(!onlyLocked||!unlocked.includes(a.id))&&(!needle||`${a.title} ${a.description}`.toLocaleLowerCase('ru').includes(needle)))
  .map(a=>({...a,unlocked:unlocked.includes(a.id)}));
}
export function clearAchievements(storage,expected){try{if(storage.getItem(ACHIEVEMENTS_KEY)!==expected)return 'changed';storage.removeItem(ACHIEVEMENTS_KEY);return 'cleared';}catch{return 'unavailable';}}
