// Explains the player's own actions, not the Guardian's location or line of
// sight. Darkness and quiet do not guarantee safety at close range.
export function exposureHint({hidden,running,moving,flashlightOn,battery},areaLit=false){
 if(hidden)return 'Укрытие: следи за дыханием. Выход рядом с Хранителем опасен.';
 const sound=running&&moving?'Бег слышен Хранителю даже сквозь стены.':'Бег создаёт шум; обычные шаги не привлекают напрямую.';
 const light=flashlightOn&&battery>0?'Свет выдаёт тебя при прямой видимости.':areaLit?'Рабочая лампа выдаёт тебя при прямой видимости.':'Без света Хранитель всё равно видит вблизи.';
 return `${sound} ${light}`;
}

// A lamp exposes an unhidden player only under the same line-of-sight and
// difficulty sight range rules as the flashlight. Close-range vision remains.
export function guardianSeesPlayer({hidden,distance,sightRange,visible,flashlightOn,battery,areaLit}){
 return !hidden && visible && distance<sightRange && ((flashlightOn && battery>0)||areaLit||distance<4.5);
}
export function darknessSanityDrain({flashlightOn,battery,areaLit}){
 return (!flashlightOn || battery<=0) && !areaLit ? .35 : 0;
}
