// World north is negative Z; headings are relative to the player's view yaw.
const DIRECTIONS=['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ'];
export function compassDirection(yaw){
 if(!Number.isFinite(yaw))return '—';
 const degrees=(((-yaw*180/Math.PI)%360)+360)%360;
 return DIRECTIONS[Math.round(degrees/45)%8];
}
