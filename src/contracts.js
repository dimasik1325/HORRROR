// Optional run contracts. These change the objective, never the monster AI or
// damage. Every actual prohibited action is tracked in the checkpoint, so a
// normal reload cannot silently restore a failed attempt.
export const CONTRACTS=Object.freeze({
 none:{title:'Без испытания',description:'Обычное прохождение без дополнительных ограничений.'},
 noHiding:{title:'Без укрытий',description:'Выбраться любым путём, ни разу не войдя в шкаф.'},
 noStones:{title:'Без камней',description:'Выбраться любым путём, ни разу не бросив камень.'},
 noCells:{title:'Последний заряд',description:'Выбраться любым путём, не используя запасные батарейки.'},
 noLight:{title:'Без фонаря',description:'Фонарь изначально выключен. Выбраться, ни разу не включая его; рабочие лампы и вспышка разрешены.'},
 noSprint:{title:'Тихий шаг',description:'Выбраться, ни разу не пытаясь бежать с направлением движения. Обычная ходьба и крадущийся шаг разрешены.'},
 noAid:{title:'Без помощи',description:'Выбраться без применения ампул, семейных фотографий и завершённого упражнения на спокойствие. Пассивное восстановление разрешено.'},
});
const actions=Object.freeze({hide:'noHiding',stone:'noStones',cell:'noCells',light:'noLight',sprint:'noSprint',aid:'noAid'});
export const CONTRACT_ARCHIVE_KEY='horrror-contracts-v1';
export function newContract(id='none'){return {id:Object.hasOwn(CONTRACTS,id)?id:'none',violations:0};}
export function validContract(s){return !!s&&typeof s==='object'&&!Array.isArray(s)&&Object.keys(s).length===2&&Object.hasOwn(CONTRACTS,s.id)&&Number.isSafeInteger(s.violations)&&s.violations>=0&&s.violations<=10000000&&(s.id!=='none'||s.violations===0);}
export function contractAction(s,event){return validContract(s)&&actions[event]===s.id?{...s,violations:Math.min(10000000,s.violations+1)}:s;}
export function contractResult(s){if(!validContract(s)||s.id==='none')return 'none';return s.violations?'failed':'success';}
const ids=Object.keys(CONTRACTS).filter(id=>id!=='none'),endings=new Set(['front','garage','secret','rescue','quarantine']),difficulties=new Set(['easy','normal','hard']);
export function parseContractArchive(raw){
 try{
  const data=JSON.parse(raw);if(!data||data.version!==1||!Array.isArray(data.entries)||data.entries.length>ids.length)return [];
  const seen=new Set();for(const e of data.entries){
   if(!e||typeof e!=='object'||Array.isArray(e)||Object.keys(e).length!==4||!ids.includes(e.id)||seen.has(e.id)||!Number.isSafeInteger(e.seconds)||e.seconds<0||e.seconds>100000000||!endings.has(e.ending)||!difficulties.has(e.difficulty))return [];
   seen.add(e.id);
  }
  return ids.flatMap(id=>data.entries.filter(e=>e.id===id));
 }catch{return [];}
}
export function recordContract(storage,s,seconds,ending,difficulty){
 if(contractResult(s)!=='success'||!Number.isFinite(seconds)||seconds<0||seconds>100000000||!endings.has(ending)||!difficulties.has(difficulty))return {entries:[],persisted:false,recorded:false};
 try{
  const old=parseContractArchive(storage.getItem(CONTRACT_ARCHIVE_KEY)),entry={id:s.id,seconds:Math.floor(seconds),ending,difficulty};
  const existing=old.find(e=>e.id===s.id);
  // A record is a personal best, not a leaderboard or a fair comparison of difficulties.
  const best=existing&&existing.seconds<=entry.seconds?existing:entry;
  const entries=ids.flatMap(id=>id===s.id?[best]:old.filter(e=>e.id===id));
  storage.setItem(CONTRACT_ARCHIVE_KEY,JSON.stringify({version:1,entries}));return {entries,persisted:true,recorded:true};
 }catch{return {entries:[],persisted:false,recorded:true};}
}
// Only clear the exact archive the player reviewed; never touch game slots.
export function clearContractArchive(storage,expected){
 try{if(storage.getItem(CONTRACT_ARCHIVE_KEY)!==expected)return 'changed';storage.removeItem(CONTRACT_ARCHIVE_KEY);return 'cleared';}
 catch{return 'unavailable';}
}
