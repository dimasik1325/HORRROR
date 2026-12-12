// Explains the player's own actions, not the Guardian's location or line of
// sight. Darkness and quiet do not guarantee safety at close range.
export function exposureHint({hidden,running,moving,flashlightOn,battery}){
 if(hidden)return 'Укрытие: следи за дыханием. Выход рядом с Хранителем опасен.';
 const sound=running&&moving?'Бег слышен Хранителю даже сквозь стены.':'Бег создаёт шум; обычные шаги не привлекают напрямую.';
 const light=flashlightOn&&battery>0?'Свет выдаёт тебя при прямой видимости.':'Без света Хранитель всё равно видит вблизи.';
 return `${sound} ${light}`;
}
