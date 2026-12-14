// Explicit labels accompany colours, making the opt-in overlays readable
// without relying on colour vision or requiring the player to memorise them.
const MARKERS={
  yardTrialStart:{color:'#b7dfa6',symbol:'ТД',label:'старт тренировки двора'},
  yardTrialPoint:{color:'#b7dfa6',symbol:'ТД',label:'точки тренировки двора'},
  medicalSupply:{color:'#a9ddc9',symbol:'АП',label:'медицинские ампулы'},
  watchlight:{color:'#efc180',symbol:'ДВ',label:'датчики движения'},
  smokePart:{color:'#c7c7b9',symbol:'ДЧ',label:'детали дымовой завесы'},
  smokeBench:{color:'#c7c7b9',symbol:'ДС',label:'стол дымовой завесы'},
  maskPart:{color:'#9ad8d4',symbol:'РП',label:'детали респиратора'},
  maskSpare:{color:'#9ad8d4',symbol:'РФ',label:'запасной фильтр'},
  maskBench:{color:'#9ad8d4',symbol:'РС',label:'стол респиратора'},
  quarantine:{color:'#e0b5a2',symbol:'КР',label:'пульт карантина'},
  circuit:{color:'#f2b76d',symbol:'Э',label:'повреждённые кабели'},
  lift:{color:'#a9d8ca',symbol:'ПД',label:'служебный подъёмник'},
  caseFragment:{color:'#e0c7ab',symbol:'ИП',label:'история пациентки'},
  caseReader:{color:'#e0c7ab',symbol:'ДП',label:'дело пациентки'},
  echoPanel:{color:'#d8bfb0',symbol:'МК',label:'музыкальный код'},
  rescuePart:{color:'#a7d5d1',symbol:'АС',label:'детали аварийного передатчика'},
  rescueConsole:{color:'#a7d5d1',symbol:'АП',label:'аварийный передатчик'},
  rescueDoor:{color:'#a7d5d1',symbol:'АВ',label:'аварийный выход'},
  clinicValve:{color:'#b9d295',symbol:'У',label:'вентили газа'},
  clinicNote:{color:'#e3d1a5',symbol:'ЗЛ',label:'записи лечебницы'},
  recharger:{color:'#93cbb8',symbol:'ЗР',label:'зарядная станция'},
  motionAlarm:{color:'#efa057',symbol:'СМ',label:'твои сигнальные метки'},
  wedgeSupply:{color:'#d9bd8e',symbol:'КЛ',label:'дверные клинья'},
  stash:{color:'#d6b078',symbol:'Т',label:'личные тайники'},
  workLight:{color:'#f2d38a',symbol:'Л',label:'рабочие лампы'},
  dynamo:{color:'#9be0a1',symbol:'Г',label:'генераторы'},
  tripwire:{color:'#ed664d',symbol:'Р',label:'растяжки'},
  board:{color:'#c29b72',symbol:'Д',label:'доски'},
  battery:{color:'#75bded',symbol:'Б',label:'батарейки'},
  stoneSupply:{color:'#c9c9c9',symbol:'К',label:'камни'},
  calmSupply:{color:'#f6b6db',symbol:'Ф',label:'фотографии'},
  radio:{color:'#f7ac63',symbol:'РД',label:'радио'},
  memory:{color:'#d5a9ef',symbol:'Н',label:'находки'},
  recording:{color:'#f2df83',symbol:'З',label:'записи'},
  tunnelNote:{color:'#f2df83',symbol:'З',label:'записи'},
};
export function mapMarkers(items,{floor,category,seenMemories,usedRadios}) {
  if(category==='none') return [];
  const result=[];
  for(const item of items) {
    if((item.floor||0)!==floor || item.taken) continue;
    const isResource=['yardTrialStart','yardTrialPoint','medicalSupply','watchlight','smokePart','smokeBench','maskPart','maskSpare','maskBench','quarantine','circuit','lift','caseReader','echoPanel','rescuePart','rescueConsole','rescueDoor','clinicValve','recharger','motionAlarm','wedgeSupply','stash','workLight','dynamo','tripwire','board','battery','stoneSupply','calmSupply'].includes(item.kind) || (item.kind==='radio'&&!usedRadios.has(item.id));
    const isStory=item.kind==='caseFragment' || item.kind==='clinicNote' || (item.kind==='memory'&&!seenMemories.has(item.id)) || item.kind==='recording' || item.kind==='tunnelNote';
    if(!(category==='resources'&&isResource || category==='story'&&isStory))continue;
    const mark=MARKERS[item.kind];
    result.push({x:item.pos.x,z:item.pos.z,...mark,id:item.id});
  }
  return result;
}
export function mapMarkerLegend(markers){
  const counts=new Map();
  for(const {symbol,label} of markers){
    if(!symbol||!label)continue;
    const key=`${symbol} — ${label}`;counts.set(key,(counts.get(key)||0)+1);
  }
  return [...counts].map(([name,count])=>`${name}: ${count}`).join(' · ');
}
