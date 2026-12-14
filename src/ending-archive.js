// Profile-level achievements are separate from the three game save slots.
// Unseen entries deliberately reveal neither their route nor their ending text.
export const ENDING_ARCHIVE_KEY='horrror-ending-archive-v1';
export const ENDING_ARCHIVE=[
 {id:'front',title:'Парадная дверь',summary:'Ключ открыл путь из дома, но последняя страница осталась с тобой.'},
 {id:'garage',title:'Гараж',summary:'Машина увезла тебя от дома; на сиденье оказалась кассета сестры.'},
 {id:'secret',title:'Старый ход',summary:'За оградой обнаружились следы сестры и ещё чьи-то следы.'},
 {id:'rescue',title:'Аварийный сигнал',summary:'Сигнал вывел помощь к лечебнице, но ответил на него не только человек.'},
 {id:'quarantine',title:'Карантин',summary:'Лечебница запечатана, а записи пациентки вынесены из дома.'},
];
const ids=new Set(ENDING_ARCHIVE.map(e=>e.id));
export function parseEndingArchive(raw){
 try{
  const data=JSON.parse(raw);
  if(!data||data.version!==1||!Array.isArray(data.unlocked)||new Set(data.unlocked).size!==data.unlocked.length||!data.unlocked.every(id=>ids.has(id)))return [];
  return ENDING_ARCHIVE.filter(e=>data.unlocked.includes(e.id)).map(e=>e.id);
 }catch{return [];}
}
export function recordEnding(storage,existing,id){
 if(!ids.has(id))return {unlocked:existing,persisted:false};
 let fromStorage=[];
 try{fromStorage=parseEndingArchive(storage.getItem(ENDING_ARCHIVE_KEY));}catch{/* keep in-memory unlocks */}
 const unlocked=ENDING_ARCHIVE.filter(e=>e.id===id||existing.includes(e.id)||fromStorage.includes(e.id)).map(e=>e.id);
 try{storage.setItem(ENDING_ARCHIVE_KEY,JSON.stringify({version:1,unlocked}));return {unlocked,persisted:true};}
 catch{return {unlocked,persisted:false};}
}
// Reset is conditional on the exact data that was shown at confirmation time.
export function clearEndingArchive(storage,expected){
 try{
  if(storage.getItem(ENDING_ARCHIVE_KEY)!==expected)return 'changed';
  storage.removeItem(ENDING_ARCHIVE_KEY);return 'cleared';
 }catch{return 'unavailable';}
}
