export const INVENTORY_CAPACITY = 3;
export const DIFFICULTIES = {
  easy:{awaken:90, speed:.8, sight:7, hearing:3.5, follow:50},
  normal:{awaken:55, speed:1, sight:9, hearing:5, follow:35},
  hard:{awaken:30, speed:1.2, sight:11, hearing:7, follow:22},
};
export function difficultyConfig(name) { return DIFFICULTIES[name] || DIFFICULTIES.normal; }
export function addBattery(count,capacity=INVENTORY_CAPACITY) { return count < capacity ? count+1 : count; }
export function useBattery(count, charge) {
  if(count <= 0 || charge >= 95) return {count,charge,used:false};
  return {count:count-1,charge:Math.min(100,charge+50),used:true};
}
