import { CONTRACTS } from './contracts.js';
import { validResourceSeed } from './resource-shuffle.js';
// An offline, bounded record of completed runs. It is not a leaderboard and
// never mutates a save, a contract record, or an ending archive.
export const RUN_HISTORY_KEY='horrror-run-history-v1',RUN_HISTORY_LIMIT=20;
const endings=new Set(['front','garage','secret','rescue','quarantine']),difficulties=new Set(['easy','normal','hard']),contracts=new Set(Object.keys(CONTRACTS)),outcomes=new Set(['none','success','failed']);
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
export function validHistoryEntry(e){return !!e&&typeof e==='object'&&!Array.isArray(e)&&(Object.keys(e).length===9||(Object.keys(e).length===10&&Object.hasOwn(e,'resourceSeed')&&validResourceSeed(e.resourceSeed)))&&endings.has(e.ending)&&difficulties.has(e.difficulty)&&integer(e.seconds,100000000)&&integer(e.distance,100000000)&&integer(e.visited,7)&&e.visited>=1&&integer(e.hides,10000000)&&integer(e.throws,10000000)&&contracts.has(e.contract)&&outcomes.has(e.outcome)&&(e.contract==='none'?e.outcome==='none':e.outcome!=='none');}
export function parseRunHistory(raw){try{const data=JSON.parse(raw);return data&&data.version===1&&Array.isArray(data.entries)&&data.entries.length<=RUN_HISTORY_LIMIT&&data.entries.every(validHistoryEntry)?data.entries:[];}catch{return [];}}
export function makeHistoryEntry({ending,difficulty,stats,contract,outcome,resourceSeed}){
 const e={ending,difficulty,seconds:Math.floor(stats?.seconds),distance:Math.round(stats?.distance),visited:stats?.visited?.length,hides:stats?.hides,throws:stats?.throws,contract:contract?.id,outcome};
 if(resourceSeed!==undefined)e.resourceSeed=resourceSeed;
 return validHistoryEntry(e)?e:null;
}
export function recordRunHistory(storage,existing,entry,pending=[]){
 if(!validHistoryEntry(entry))return {entries:existing,pending,persisted:false};
 // Pending entries are exactly the runs earned while writes were unavailable;
 // preserve them when storage recovers, without deduplicating identical runs.
 try{
  const stored=parseRunHistory(storage.getItem(RUN_HISTORY_KEY));
  const entries=[entry,...pending,...stored].slice(0,RUN_HISTORY_LIMIT);
  storage.setItem(RUN_HISTORY_KEY,JSON.stringify({version:1,entries}));return {entries,pending:[],persisted:true};
 }catch{
  return {entries:[entry,...existing].slice(0,RUN_HISTORY_LIMIT),pending:[entry,...pending].slice(0,RUN_HISTORY_LIMIT),persisted:false};
 }
}
export function filterRunHistory(entries,{ending='all',difficulty='all',resources='all'}={}){
 return entries.filter(e=>(ending==='all'||e.ending===ending)&&(difficulty==='all'||e.difficulty===difficulty)&&(resources==='all'||(resources==='legacy'&&e.resourceSeed===undefined)||(resources==='normal'&&e.resourceSeed===0)||(resources==='shuffled'&&e.resourceSeed>0)));
}
export function clearRunHistory(storage,expected){try{if(storage.getItem(RUN_HISTORY_KEY)!==expected)return 'changed';storage.removeItem(RUN_HISTORY_KEY);return 'cleared';}catch{return 'unavailable';}}
