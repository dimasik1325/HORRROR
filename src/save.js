import { validYardTrial, YARD_TRIAL_SECONDS } from './yard-trial.js';
import { validShelterSurvey } from './shelter-survey.js';
import { validPersonalTasks } from './personal-tasks.js';
import { validResourceSeed } from './resource-shuffle.js';
import { validMedicalKit } from './medical-kit.js';
import { validWatchlights } from './watchlights.js';
import { validSmokeDevice } from './smoke-device.js';
import { validGasMask } from './gas-mask.js';
import { validItinerary } from './itinerary.js';
import { validGuardianStudy } from './guardian-study.js';
import { validListening } from './door-listening.js';
import { validCircuits } from './live-circuits.js';
import { validServiceLift } from './service-lift.js';
import { validContract } from './contracts.js';
import { validMedicalCase } from './medical-case.js';
import { validEcho } from './echo-memory.js';
import { validRescue } from './rescue-call.js';
import { validClinic } from './clinic.js';
// One explicit checkpoint, stored locally. Invalid or incompatible data is
// rejected before it can mutate the live world.
export const SAVE_KEY = 'horrror-checkpoint-v1';
export const SLOT_COUNT = 3;
// Slot one deliberately keeps the original key so existing games continue to work.
export function slotKey(slot) {
  if (!Number.isInteger(slot) || slot < 1 || slot > SLOT_COUNT) throw new RangeError('Invalid save slot');
  return slot === 1 ? SAVE_KEY : `${SAVE_KEY}-slot-${slot}`;
}
import { MAX_DISTRACTIONS } from './distraction.js';
import { DIFFICULTIES } from './gameplay.js';
import { MEMENTOS } from './mementos.js';
import { SUPPLIES } from './supplies.js';
import { validWorkshopState } from './workshop-puzzle.js';
import { validLocket } from './locket.js';
import { validSignalPuzzle } from './signal-puzzle.js';
import { validPlayerNotes } from './player-notes.js';
import { validChalkMarks } from './chalk.js';
import { validDynamos } from './dynamos.js';
import { validWorkLights } from './work-lights.js';
import { validClockDecoy } from './clock-decoy.js';
import { validStashes } from './supply-stashes.js';
import { validGrounding } from './grounding.js';
import { validDetector } from './detector.js';
import { validWires } from './tripwires.js';
import { validTunnelNotes } from './tunnel-notes.js';
import { validNursery, batteryCapacity } from './nursery.js';
import { validFlashDevice } from './flash-device.js';
import { validBarricades } from './barricades.js';
import { validWedges } from './door-wedges.js';
import { validMotionAlarms } from './motion-alarms.js';
import { validRecharger } from './battery-recharger.js';
import { validExploration } from './exploration.js';
import { validGoal } from './goal-tracker.js';
import { validSecretState } from './secret-exit.js';
import { validTrapState } from './traps.js';
import { validMapPins } from './map-pins.js';
import { validRunStats } from './run-stats.js';
import { validChronicle } from './chronicle.js';
import { validPumpState } from './pump-quest.js';
import { validAtticState } from './attic-puzzle.js';
import { validGarageState } from './garage-quest.js';
import { validUsedRadios } from './radios.js';
import { RECORDINGS, BATTERIES } from './extra-areas.js';
const items = new Set(['blueKey','fuse','redKey','exitKey']);
const scares = new Set(['shadow','static','face','upstairs']);
const finiteRange = (n, min, max) => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max;
const bools = (v, n) => Array.isArray(v) && v.length === n && v.every(x => typeof x === 'boolean');
const position = p => p && Number.isInteger(p.floor) && p.floor >= 0 && p.floor <= 6 && finiteRange(p.x,-10.6,10.6) && finiteRange(p.z,-15.6,7.6);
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
    if (data.savedAt !== undefined && (!Number.isSafeInteger(data.savedAt) || data.savedAt < 0 || data.savedAt > 8640000000000000)) return null;
    if (data.distractions !== undefined && (!Number.isInteger(data.distractions) || data.distractions < 0 || data.distractions > MAX_DISTRACTIONS)) return null;
    if (data.backDoorOpen !== undefined && typeof data.backDoorOpen !== 'boolean') return null;
    if (data.batteries !== undefined && (!Number.isInteger(data.batteries) || data.batteries < 0 || data.batteries > batteryCapacity(data.nursery))) return null;
    if (data.collectedExtras !== undefined && !list(data.collectedExtras,new Set([...RECORDINGS,...BATTERIES,...SUPPLIES].map(v=>v.id)))) return null;
    if (data.usedRadios !== undefined && !validUsedRadios(data.usedRadios)) return null;
    if (data.locket !== undefined && !validLocket(data.locket)) return null;
    if (data.signalPuzzle !== undefined && !validSignalPuzzle(data.signalPuzzle)) return null;
    if (data.resourceSeed !== undefined && !validResourceSeed(data.resourceSeed)) return null;
    if (data.medicalKit !== undefined && (!validMedicalKit(data.medicalKit) || ((data.medicalKit.collected.includes('aid-calm-tunnel') || data.medicalKit.collected.includes('aid-stamina-clinic')) && !data.secret?.open))) return null;
    if (data.watchlights !== undefined && (!validWatchlights(data.watchlights) || (data.watchlights.disabled.length && !data.powerOn) || ((data.watchlights.disabled.includes('watch-tunnel') || data.watchlights.disabled.includes('watch-clinic')) && !data.secret?.open))) return null;
    if (data.smokeDevice !== undefined && (!validSmokeDevice(data.smokeDevice) || ((data.smokeDevice.parts.includes('smoke-powder') || data.smokeDevice.parts.includes('smoke-igniter') || data.smokeDevice.crafted || data.smokeDevice.cloud?.floor >= 5) && !data.secret?.open))) return null;
    if (data.gasMask !== undefined && (!validGasMask(data.gasMask) || ((data.gasMask.parts.includes('mask-filter') || data.gasMask.spareFound || data.gasMask.built) && !data.secret?.open))) return null;
    if (data.itinerary !== undefined && !validItinerary(data.itinerary)) return null;
    if (data.guardianStudy !== undefined && (!validGuardianStudy(data.guardianStudy) || (data.guardianStudy.includes('depths') && !data.secret?.open))) return null;
    if (data.listening !== undefined && !validListening(data.listening)) return null;
    if (data.circuits !== undefined && (!validCircuits(data.circuits) || (data.circuits.disabled.length && !data.powerOn) || (data.circuits.disabled.includes('circuit-tunnel') && !data.secret?.open))) return null;
    if (data.serviceLift !== undefined && (!validServiceLift(data.serviceLift) || ((data.serviceLift.yard || data.serviceLift.clinic) && !data.powerOn) || (data.serviceLift.clinic && !data.secret?.open))) return null;
    if (data.contract !== undefined && (!validContract(data.contract) || (data.stats && data.contract.id==='noHiding' && data.contract.violations!==data.stats.hides) || (data.stats && data.contract.id==='noStones' && data.contract.violations!==data.stats.throws) || (data.contract.id==='noLight' && data.contract.violations===0 && p.flashlightOn))) return null;
    if (data.medicalCase !== undefined && (!validMedicalCase(data.medicalCase) || ((data.medicalCase.fragments.includes('case-silence') || data.medicalCase.sequence.length) && !data.secret?.open))) return null;
    if (data.echo !== undefined && (!validEcho(data.echo) || (data.echo.round>0 && !data.secret?.open))) return null;
    if (data.rescue !== undefined && (!validRescue(data.rescue) || (data.rescue.parts.includes('rescue-mic') && !data.secret?.open) || (data.rescue.called && (!data.powerOn || !data.clinic?.solved)))) return null;
    if (data.clinic !== undefined && (!validClinic(data.clinic) || ((data.clinic.notes.length || data.clinic.closed.length || data.clinic.dials.some(Boolean)) && !data.secret?.open))) return null;
    if (data.yardTrial !== undefined && (!validYardTrial(data.yardTrial) || (data.yardTrial.status==='active' && (!data.stats || data.yardTrial.deadline<=data.stats.seconds || data.yardTrial.deadline>data.stats.seconds+YARD_TRIAL_SECONDS)))) return null;
    if (data.shelterSurvey !== undefined && !validShelterSurvey(data.shelterSurvey)) return null;
    if (data.personalTasks !== undefined && !validPersonalTasks(data.personalTasks)) return null;
    if (data.playerNotes !== undefined && !validPlayerNotes(data.playerNotes)) return null;
    if (data.dynamos !== undefined && !validDynamos(data.dynamos)) return null;
    if (data.workLights !== undefined && (!validWorkLights(data.workLights) || (data.workLights.length && !data.powerOn))) return null;
    if (data.clockDecoy !== undefined && !validClockDecoy(data.clockDecoy)) return null;
    if (data.stashes !== undefined && !validStashes(data.stashes)) return null;
    if (data.grounding !== undefined && !validGrounding(data.grounding)) return null;
    if (data.detector !== undefined && (!validDetector(data.detector) || (data.detector.built && !data.workshop?.claimed))) return null;
    if (data.wires !== undefined && (!validWires(data.wires) || ((data.wires.disabled.length || data.wires.tripped.length) && !data.secret?.open))) return null;
    if (data.tunnelNotes !== undefined && (!validTunnelNotes(data.tunnelNotes) || (data.tunnelNotes.length && !data.secret?.open))) return null;
    if (data.nursery !== undefined && !validNursery(data.nursery)) return null;
    if (data.flashDevice !== undefined && !validFlashDevice(data.flashDevice)) return null;
    if (data.barricades !== undefined && (!validBarricades(data.barricades) || data.barricades.doors.some(i=>data.doors[i]))) return null;
    if (data.wedges !== undefined && (!validWedges(data.wedges) || data.wedges.doors.some(i=>!data.doors[i]))) return null;
    if (data.motionAlarms !== undefined && (!validMotionAlarms(data.motionAlarms) || (data.motionAlarms.armed.some(a=>a.floor>=5) && !data.secret?.open))) return null;
    if (data.recharger !== undefined && (!validRecharger(data.recharger) || (data.recharger.cycles>0 && !data.powerOn))) return null;
    if (data.exploration !== undefined && !validExploration(data.exploration)) return null;
    if (data.mapGoal !== undefined && !validGoal(data.mapGoal)) return null;
    if (data.secret !== undefined && !validSecretState(data.secret)) return null;
    if (data.secret?.open && (!data.pump?.drained || !data.attic?.solved)) return null;
    if ((data.player.floor>=5 || data.monster.floor>=5) && !data.secret?.open) return null;
    if (data.traps !== undefined && !validTrapState(data.traps)) return null;
    if (data.mapPins !== undefined && !validMapPins(data.mapPins)) return null;
    if (data.chalkMarks !== undefined && (!validChalkMarks(data.chalkMarks) || (data.chalkMarks.some(m=>m.floor>=5) && !data.secret?.open))) return null;
    if (data.stats !== undefined && !validRunStats(data.stats)) return null;
    if (data.chronicle !== undefined && !validChronicle(data.chronicle)) return null;
    if (data.pump !== undefined && !validPumpState(data.pump)) return null;
    if (data.attic !== undefined && !validAtticState(data.attic)) return null;
    if (data.garage !== undefined && !validGarageState(data.garage)) return null;
    if (data.workshop !== undefined && !validWorkshopState(data.workshop)) return null;
    if (data.seenMemories !== undefined && !list(data.seenMemories,new Set(MEMENTOS.map(v=>v.id)))) return null;
    if (data.difficulty !== undefined && !Object.hasOwn(DIFFICULTIES,data.difficulty)) return null;
    if (data.pump?.drained && !data.powerOn) return null;
    if ((data.powerOn && !data.inventory.includes('fuse')) ||
        (data.inventory.includes('exitKey') && !data.inventory.includes('redKey'))) return null;
    return data;
  } catch { return null; }
}

// Keep the previous valid checkpoint separately. Never promote corrupt data
// into the backup, and validate the replacement before touching storage.
export function backupKey(slot) { return `${slotKey(slot)}-previous`; }
export function writeWithBackup(storage,slot,raw,validate) {
  if (!validate(raw)) throw new Error('invalid checkpoint');
  const key=slotKey(slot), previous=storage.getItem(key);
  if (previous && validate(previous)) storage.setItem(backupKey(slot),previous);
  storage.setItem(key,raw);
}
export function restoreBackup(storage,slot,validate) {
  const previous=storage.getItem(backupKey(slot));
  if (!previous || !validate(previous)) return false;
  storage.setItem(slotKey(slot),previous);
  return true;
}
