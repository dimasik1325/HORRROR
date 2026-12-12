// The workshop is optional. State is intentionally small so old checkpoints
// can default to a fresh puzzle without changing the main escape route.
export const WORKSHOP_ORDER = ['amber', 'blue', 'red'];
export const WORKSHOP_CLUE = 'Записка отца: «Сначала рассвет, потом вода, затем огонь». Жёлтый → синий → красный.';
export const WORKSHOP_OBJECTS = [
  {id:'workshop-clue',kind:'workshopClue',x:7,z:-14,label:'Прочитать записку отца'},
  {id:'workshop-amber',kind:'workshopSwitch',color:'amber',x:9,z:-12,label:'Жёлтый рычаг'},
  {id:'workshop-blue',kind:'workshopSwitch',color:'blue',x:9,z:-8,label:'Синий рычаг'},
  {id:'workshop-red',kind:'workshopSwitch',color:'red',x:7,z:-6,label:'Красный рычаг'},
  {id:'workshop-cache',kind:'workshopCache',x:5,z:0,label:'Открыть тайник мастерской'},
];
export function newWorkshopState() { return {clue:false,progress:0,claimed:false}; }
export function validWorkshopState(value) {
  return value && typeof value === 'object' && !Array.isArray(value) &&
    typeof value.clue === 'boolean' && Number.isInteger(value.progress) && value.progress>=0 && value.progress<=3 &&
    typeof value.claimed === 'boolean' && (!value.progress || value.clue) && (!value.claimed || value.progress===3);
}
export function readWorkshopClue(state) { return {...state,clue:true}; }
export function pullWorkshopSwitch(state,color) {
  if (!WORKSHOP_ORDER.includes(color)) return {state,event:'invalid'};
  if (!state.clue) return {state,event:'need-clue'};
  if (state.progress===WORKSHOP_ORDER.length) return {state,event:'solved'};
  if (WORKSHOP_ORDER[state.progress]!==color) return {state:{...state,progress:0},event:'wrong'};
  const next={...state,progress:state.progress+1};
  return {state:next,event:next.progress===WORKSHOP_ORDER.length?'unlocked':'correct'};
}
export function claimWorkshopReward(state) {
  if (state.claimed) return {state,event:'claimed'};
  if (state.progress!==WORKSHOP_ORDER.length) return {state,event:'locked'};
  return {state:{...state,claimed:true},event:'reward'};
}
export const WORKSHOP_BATTERY_MULTIPLIER = .7;
export function flashlightDrainRate(workshop) { return 3.2 * (workshop.claimed ? WORKSHOP_BATTERY_MULTIPLIER : 1); }
