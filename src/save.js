// One explicit checkpoint, stored locally. Invalid or incompatible data is
// rejected before it can mutate the live world.
export const SAVE_KEY = 'horrror-checkpoint-v1';
import { MAX_DISTRACTIONS } from './distraction.js';
import { INVENTORY_CAPACITY, DIFFICULTIES } from './gameplay.js';
import { MEMENTOS } from './mementos.js';
import { SUPPLIES } from './supplies.js';
import { RECORDINGS, BATTERIES } from './extra-areas.js';
const items = new Set(['blueKey','fuse','redKey','exitKey']);
const scares = new Set(['shadow','static','face','upstairs']);
const finiteRange = (n, min, max) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
const bools = (v, n) => Array.isArray(v) && v.length === n && v.every(x => typeof x === 'boolean');
const position = p => p && Number.isInteger(p.floor) && p.floor >= 0 && p.floor <= 4 && finiteRange(p.x,-10.6,10.6) && finiteRange(p.z,-15.6,7.6);
const list = (value, allowed) => Array.isArray(value) && new Set(value).size === value.length && value.every(v => allowed.has(v));

export function parseCheckpoint(raw, doorCount, pageCount) {
  try {
    const data = JSON.parse(raw);
    if (!data || data.version !== 1 || !position(data.player) || !position(data.monster)) return null;
    const p = data.player, m = data.monster;
    if (!finiteRange(p.yaw,-100000,100000) || !finiteRange(p.pitch,-Math.PI/2,Math.PI/2) ||
        !['stamina','battery','sanity'].every(k=>finiteRange(p[k],0,100)) ||
        typeof p.flashlightOn !== 'boolean' || typeof p.crouch !== 'boolean' ||
        typeof m.active !== 'boolean' || typeof m.enraged !== 'boolean' ||
        !finiteRange(data.awakenTimer,-1,600) || !finiteRange(data.upperTimer,-1,600) ||
        !bools(data.doors,doorCount) || !bools(data.pages,pageCount) ||
        !list(data.inventory,items) || !list(data.scared,scares) || typeof data.powerOn !== 'boolean') return null;
    if (data.distractions !== undefined && (!Number.isInteger(data.distractions) || data.distractions < 0 || data.distractions > MAX_DISTRACTIONS)) return null;
    if (data.backDoorOpen !== undefined && typeof data.backDoorOpen !== 'boolean') return null;
    if (data.batteries !== undefined && (!Number.isInteger(data.batteries) || data.batteries < 0 || data.batteries > INVENTORY_CAPACITY)) return null;
    if (data.collectedExtras !== undefined && !list(data.collectedExtras,new Set([...RECORDINGS,...BATTERIES,...SUPPLIES].map(v=>v.id)))) return null;
    if (data.seenMemories !== undefined && !list(data.seenMemories,new Set(MEMENTOS.map(v=>v.id)))) return null;
    if (data.difficulty !== undefined && !Object.hasOwn(DIFFICULTIES,data.difficulty)) return null;
    if ((data.powerOn && !data.inventory.includes('fuse')) ||
        (data.inventory.includes('exitKey') && !data.inventory.includes('redKey'))) return null;
    return data;
  } catch { return null; }
}
