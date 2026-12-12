// Fixed, one-use diversions. They do not interrupt an active chase.
export const RADIO_DURATION = 12;
export const RADIOS = [
  {id:'radio-basement',floor:2,x:-3,z:-6,name:'Радио в подвале'},
  {id:'radio-attic',floor:3,x:-1,z:-8,name:'Радио на чердаке'},
  {id:'radio-yard',floor:4,x:-5,z:-8,name:'Радио во дворе'},
];
export function validUsedRadios(value) {
  const ids=new Set(RADIOS.map(r=>r.id));
  return Array.isArray(value) && new Set(value).size===value.length && value.every(id=>ids.has(id));
}
export function activateRadio(used,id) {
  const radio=RADIOS.find(item=>item.id===id);
  if(!radio || used.has(id)) return null;
  return {id:radio.id,x:radio.x,z:radio.z,floor:radio.floor,kind:'radio',life:RADIO_DURATION,pulse:0};
}
