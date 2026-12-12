// Optional renewable-inventory supplies: each world pickup is finite and saved.
export const SUPPLIES = [
  {id:'stone-basement',kind:'stoneSupply',floor:2,x:3,z:-10},
  {id:'photo-basement',kind:'calmSupply',floor:2,x:5,z:-4},
  {id:'stone-attic',kind:'stoneSupply',floor:3,x:9,z:-14},
  {id:'photo-attic',kind:'calmSupply',floor:3,x:-5,z:-6},
  {id:'stone-yard',kind:'stoneSupply',floor:4,x:-3,z:-10},
  {id:'photo-yard',kind:'calmSupply',floor:4,x:-7,z:-4},
];
export const CALM_GAIN=25;
export function applySupply(kind,{stones,sanity},maxStones) {
  if(kind==='stoneSupply' && stones<maxStones) return {stones:stones+1,sanity,used:true};
  if(kind==='calmSupply' && sanity<=85) return {stones,sanity:Math.min(100,sanity+CALM_GAIN),used:true};
  return {stones,sanity,used:false};
}
