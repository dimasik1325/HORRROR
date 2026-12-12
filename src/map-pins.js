export const FLOOR_COUNT=6;
export const newMapPins=()=>Array(FLOOR_COUNT).fill(null);
export function validMapPins(pins){
 return Array.isArray(pins) && (pins.length===FLOOR_COUNT||pins.length===FLOOR_COUNT-1) && pins.every(p=>p===null ||
  (typeof p==='object'&&!Array.isArray(p)&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.x>=-10.5&&p.x<=10.5&&p.z>=-15.5&&p.z<=7.5));
}
export function normalizeMapPins(pins){return validMapPins(pins)?[...pins,...Array(FLOOR_COUNT-pins.length).fill(null)]:newMapPins();}
export function mapPixelToWorld(px,py){
 const x=(px-25)/25-11,z=(py-25)/25-16;
 return x>=-10.5&&x<=10.5&&z>=-15.5&&z<=7.5?{x,z}:null;
}
export function setMapPin(pins,floor,point,grid){
 if(!validMapPins(pins)||!Number.isInteger(floor)||floor<0||floor>=FLOOR_COUNT||!point || !Number.isFinite(point.x)||!Number.isFinite(point.z)||point.x< -10.5||point.x>10.5||point.z< -15.5||point.z>7.5) return null;
 const nearest=grid.nearest(point); if(nearest<0)return null;
 const result=normalizeMapPins(pins); result[floor]=grid.toPosition(nearest); return result;
}
