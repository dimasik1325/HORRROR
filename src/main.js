import { hazardZones, hazardPenaltyGrid, hazardDistance } from './hazard-routing.js';
import { YARD_TRIAL_SECONDS, newYardTrial, updateYardTrial, yardTrialRecovery } from './yard-trial.js';
import { SHELTER_SITES, SURVEY_TIME, newShelterSurvey, advanceShelterSurvey, shelterBreathLimit } from './shelter-survey.js';
import { TASK_LIMIT, newPersonalTasks, addPersonalTask, updatePersonalTask, filterPersonalTasks } from './personal-tasks.js';
import { RESOURCE_GROUPS, validResourceSeed } from './resource-shuffle.js';
import { MEDICAL_SUPPLIES, AID_DURATION, AID_COOLDOWN, AID_NOISE, AID_GAIN, newMedicalKit, collectMedicalSupply, startMedicalUse, tickMedicalUse } from './medical-kit.js';
import { WATCHLIGHTS, WATCH_RANGE, WATCH_NOISE, newWatchlights, stepWatchlights, disableWatchlight } from './watchlights.js';
import { SMOKE_PARTS, SMOKE_DURATION, SMOKE_RADIUS, newSmokeDevice, collectSmokePart, craftSmokeDevice, releaseSmoke, tickSmoke, smokeObscures } from './smoke-device.js';
import { MASK_PARTS, MASK_CAPACITY, newGasMask, collectMaskItem, useMaskBench, toggleGasMask, tickGasMask } from './gas-mask.js';
import { RUN_HISTORY_KEY, RUN_HISTORY_LIMIT, parseRunHistory, makeHistoryEntry, recordRunHistory, filterRunHistory, clearRunHistory } from './run-history.js';
import { ACHIEVEMENTS, ACHIEVEMENTS_KEY, parseAchievements, recordAchievement, filterAchievements, clearAchievements } from './achievements.js';
import { ITINERARY_LIMIT, ITINERARY_RADIUS, newItinerary, addItineraryStop, removeItineraryStop, reachItineraryStop, itineraryRoute } from './itinerary.js';
import { STUDY_SECONDS, STUDY_REGIONS, studyRegion, newGuardianStudy, advanceGuardianStudy } from './guardian-study.js';
import { LISTEN_SECONDS, newListening, startListening, tickListening, oppositeDoorSides } from './door-listening.js';
import { inFlood, stepFloodNoise, SPLASH_NOISE } from './flood-noise.js';
import { QUARANTINE_CONSOLE, QUARANTINE_CONFIRM_SECONDS, quarantineMissing, useQuarantine, tickQuarantine } from './quarantine-ending.js';
import { buildQuestBoard } from './quest-board.js';
import { CIRCUITS, CIRCUIT_NOISE, CIRCUIT_STAMINA, newCircuits, circuitPhase, circuitContact, disableCircuit, stepCircuits } from './live-circuits.js';
import { LIFT_ENDPOINTS, LIFT_NOISE, newServiceLift, liftReady, useServiceLift, liftTransitions } from './service-lift.js';
import { weatherAt, openYard, yardHearingRange, createYardRain } from './yard-weather.js';
import { formatDuration as formatContractDuration } from './run-stats.js';
import { CONTRACTS, CONTRACT_ARCHIVE_KEY, newContract, contractAction, contractResult, parseContractArchive, recordContract, clearContractArchive } from './contracts.js';
import { CASE_FRAGMENTS, CASE_READER, CASE_NOISE, newMedicalCase, collectCaseFragment, enterCaseReader, chooseCaseFragment, caseCoughDelay } from './medical-case.js';
import { ECHO_BUTTONS, ECHO_PATTERNS, ECHO_NOISE, newEcho, useEchoPanel, tickEcho, pressEcho, echoHideCooldown } from './echo-memory.js';
import { beginHideSearch, tickHideSearch } from './hide-search.js';
import { RESCUE_PARTS, RESCUE_CONSOLE, RESCUE_SECONDS, newRescue, collectRescuePart, startRescueCall, tickRescueCall } from './rescue-call.js';
import { CLINIC_NOTES, CLINIC_SYMBOLS, GAS_DRAIN, GAS_COUGH_DELAY, GAS_COUGH_NOISE, advanceGasExposure, newClinic, readClinicNote, closeClinicValve, tuneClinicDial, openClinicArchive, clinicGasAt, clinicHearingRange } from './clinic.js';
import { hasLineOfSight } from './line-of-sight.js';
// HORRROR — Дом на холме. Хоррор от первого лица.
// Управление: WASD + мышь, Shift — бег, C — красться, F — фонарь, E — действие, Esc — пауза.

import * as THREE from 'three';
import { buildWorld } from './world.js';
import { updateTV } from './tv-static.js';
import { HorrorAudio } from './audio.js';
import { NavigationGrid } from './navigation.js';
import { sprintRequested, toggleSprint } from './sprint.js';
import { OverwriteGuard } from './overwrite-guard.js';
import { checkpointOverview } from './checkpoint-overview.js';
import { compassDirection } from './compass.js';
import { DEFAULT_SETTINGS, normalizeSettings } from './settings.js';
import { mapRouteColliders, doorMapMark } from './map-route.js';
import { mapDirections, formatMapDirection } from './map-directions.js';
import { AdaptiveScale } from './adaptive-scale.js';
import { ENDING_ARCHIVE, ENDING_ARCHIVE_KEY, parseEndingArchive, recordEnding, clearEndingArchive } from './ending-archive.js';
import { endingFrame } from './ending-scene.js';
import { PerformanceTrial, formatPerformanceTrial, formatPerformanceComparison } from './performance-trial.js';
import { FramePacer } from './frame-pacer.js';
import { slotKey, backupKey, writeWithBackup, restoreBackup, parseCheckpoint } from './save.js';
import { HIDE_DURATION, HIDE_COOLDOWN, canEnterHiding, tickHiding, canSpotPeek } from './hiding.js';
import { MAX_DISTRACTIONS, DISTRACTION_DURATION, DISTRACTION_COOLDOWN, distractionTarget, canInvestigateNoise, FLIGHT_DURATION, projectilePosition } from './distraction.js';
import { AREA_NAMES, PORTALS, RECORDINGS, buildExtraAreas } from './extra-areas.js';
import { MEMENTOS } from './mementos.js';
import { applySupply } from './supplies.js';
import { routeForOptional } from './quest-routing.js';
import { awarenessStep, resetAwareness } from './monster-awareness.js';
import { repairPoint, safeRestoreMonster } from './restore-safety.js';
import { NoiseField, sameNoiseTarget } from './noise-field.js';
import { hearsRunning, stepFootstepMemory } from './hearing.js';
import { monsterStepAcoustics, environmentAcoustics } from './acoustics.js';
import { buildPatrolRoute, patrolCacheValid } from './patrol.js';
import { autoSaveKey, autosaveSafe, monsterSaveDanger, tickAutosaveInterval } from './autosave.js';
import { encodeTransfer, decodeTransfer, TRANSFER_MAX_BYTES } from './save-transfer.js';
import { DEFAULT_BINDINGS, ACTION_LABELS, ALLOWED_CODES, normalizeBindings, bindAction, keyLabel } from './controls.js';
import { DETECTOR_PARTS, DETECTOR_COST, newDetector, collectDetectorPart, assembleDetector, activateDetector, tickDetector, detectorReading } from './detector.js';
import { LOCKET_PIECES, newLocket, collectLocketPiece, assembleLocket, locketSanityDrain } from './locket.js';
import { newPlayerNotes, normalizePlayerNotes, setPlayerNote, NOTE_LIMIT } from './player-notes.js';
import { SIGNAL_CLUES, SIGNAL_SYMBOLS, newSignalPuzzle, collectSignalClue, tuneSignalRelay, checkSignalPuzzle, signalStaminaRecovery } from './signal-puzzle.js';
import { DYNAMO_NOISE_SECONDS, newDynamos, useDynamo } from './dynamos.js';
import { WORK_LIGHT_NOISE, newWorkLights, toggleWorkLight, playerInWorkLight } from './work-lights.js';
import { CLOCK_PARTS, CLOCK_RING, newClockDecoy, collectClockPart, craftClock, useClock, tickClock } from './clock-decoy.js';
import { STASHES, STASH_CAPACITY, newStashes, transferStash } from './supply-stashes.js';
import { GROUNDING_DURATION, GROUNDING_GAIN, newGrounding, startGrounding, tickGrounding } from './grounding.js';
import { GuardianTracks, canObserveGuardian, TRACK_LIMIT, TRACK_RANGE } from './guardian-tracks.js';
import { newWires, disarmWire, tripWire, WIRE_DURATION } from './tripwires.js';
import { TUNNEL_NOTES, collectTunnelNote } from './tunnel-notes.js';
import { NURSERY_NOTES, newNursery, readNurseryNote, unlockNursery, batteryCapacity } from './nursery.js';
import { FLASH_PARTS, FLASH_DURATION, newFlashDevice, collectFlashPart, craftFlash, useFlash } from './flash-device.js';
import { newBarricades, collectBoard, toggleBarricade, breakBarricade, BREAK_SECONDS, MAX_BOARDS } from './barricades.js';
import { newWedges, collectWedge, toggleWedge, MAX_WEDGES } from './door-wedges.js';
import { newMotionAlarms, toggleMotionAlarm, tripMotionAlarm, ALARM_COUNT, ALARM_SECONDS } from './motion-alarms.js';
import { RECHARGER, MAX_EMPTY_CELLS, MAX_RECHARGE_CYCLES, RECHARGE_SECONDS, newRecharger, retainEmptyCell, useRecharger, tickRecharger } from './battery-recharger.js';
import { exposureHint, guardianSeesPlayer, darknessSanityDrain } from './exposure.js';
import { staminaRecoveryRate, stressMessage } from './stress.js';
import { newExploration, normalizeExploration, explorationCell, revealArea, MAP_COLS, MAP_ROWS } from './exploration.js';
import { trackedGoalLabel } from './goal-tracker.js';
import { SECRET_TEXT, TUNNEL_ENTRY, newSecretState, readSecretClue, useSecretHatch, openTunnelGate } from './secret-exit.js';
import { newTrapState, armTrap, tripTrap, SNARE_STUN_SECONDS } from './traps.js';
import { newMapPins, normalizeMapPins, mapPixelToWorld, setMapPin } from './map-pins.js';
import { MAX_CHALK_MARKS, CHALK_LABELS, newChalkMarks, toggleChalkMark, cycleChalkMark, clearChalkFloor } from './chalk.js';
import { createChalkMeshes, updateChalkMeshes } from './chalk-mesh.js';
import { mapMarkers, mapMarkerLegend } from './map-markers.js';
import { newRunStats, visitFloor, formatRunStats } from './run-stats.js';
import { newChronicle, recordMilestone, filterChronicle, chronicleText } from './chronicle.js';
import { newPumpState, closePumpValve, operatePump, movementWaterMultiplier } from './pump-quest.js';
import { ATTIC_CLUE, ATTIC_SYMBOLS, newAtticState, readAtticClue, turnAtticDisc, atticBreathDuration } from './attic-puzzle.js';
import { ambientLampIntensity } from './lighting.js';
import { activateRadio } from './radios.js';
import { newGarageState, collectGaragePart, missingGarageParts, inspectGarage } from './garage-quest.js';
import { WORKSHOP_CLUE, newWorkshopState, readWorkshopClue, pullWorkshopSwitch, claimWorkshopReward, flashlightDrainRate } from './workshop-puzzle.js';
import { difficultyConfig, addBattery, useBattery } from './gameplay.js';
import { ColladaLoader } from 'three/examples/jsm/loaders/ColladaLoader.js';

const canvas = document.getElementById('game-canvas');
const $ = (id) => document.getElementById(id);
let unlockedEndings=[];
try { unlockedEndings=parseEndingArchive(localStorage.getItem(ENDING_ARCHIVE_KEY)); } catch { /* in-memory archive */ }
let unlockedAchievements=[];try{unlockedAchievements=parseAchievements(localStorage.getItem(ACHIEVEMENTS_KEY));}catch{/* in-memory only */}
let runHistory=[],pendingRuns=[];try{runHistory=parseRunHistory(localStorage.getItem(RUN_HISTORY_KEY));}catch{/* in-memory only */}
let achievementNoticeTimer=null;
function awardAchievement(event){
 if(!ACHIEVEMENTS.some(a=>a.event===event&&!unlockedAchievements.includes(a.id)))return;
 let result;try{result=recordAchievement(localStorage,unlockedAchievements,event);}catch{result=recordAchievement(null,unlockedAchievements,event);}
 unlockedAchievements=result.unlocked;
 if(result.added.length){const item=ACHIEVEMENTS.find(a=>a.id===result.added[0]),el=$('achievement-notice');el.textContent=`ДОСТИЖЕНИЕ: ${item.title}${result.persisted?'':' · только до закрытия игры'}`;el.classList.remove('hidden');clearTimeout(achievementNoticeTimer);achievementNoticeTimer=setTimeout(()=>el.classList.add('hidden'),5000);}
}

// ---------- состояние ----------
const GameState = { MENU: 'menu', PLAYING: 'playing', PAUSED: 'paused', DEAD: 'dead', WIN: 'win', ENDING: 'ending' };
let state = GameState.MENU;
let quality = 'high';
const defaults = DEFAULT_SETTINGS;
let settings = {...defaults};
try { settings=normalizeSettings(JSON.parse(localStorage.getItem('horrror-settings') || '{}')); } catch { /* defaults */ }
let settingsReturn = 'menu';
let bindings={...DEFAULT_BINDINGS};
try { bindings=normalizeBindings(JSON.parse(localStorage.getItem('horrror-controls') || 'null')); } catch { /* defaults */ }
let awakenTimer = -1;
let inventory = new Set();
let powerOn = false;
let batteries = 0;
let resourceSeed=0;
let backDoorOpen = false;
let collectedExtras = new Set();
let seenMemories = new Set();
let workshop = newWorkshopState();
let attic = newAtticState();
let pump = newPumpState();
let stats = newRunStats(), chronicle = newChronicle();
let contract=newContract();
let serviceLift=newServiceLift();
let circuits=newCircuits();
let armedQuarantine=null;
let floodNoiseElapsed=0;
let listening=newListening(),activeListening=null;
let guardianStudy=newGuardianStudy(),studyPartial=null;
let shelterSurvey=newShelterSurvey(),shelterPartial=null;
let yardTrial=newYardTrial();
const maxHideBreath=()=>shelterBreathLimit(atticBreathDuration(attic),shelterSurvey);
let gasMask=newGasMask();
let smokeDevice=newSmokeDevice();
let watchlights=newWatchlights();
let medicalKit=newMedicalKit(),activeMedical=null;
let itinerary=newItinerary();
function milestone(id){chronicle=recordMilestone(chronicle,id,stats.seconds,player.floor);awardAchievement(id);}
function visitArea(floor){if(!stats.visited.includes(floor))milestone(`floor${floor}`);visitFloor(stats,floor);}
let mapPins = newMapPins();
let chalkMarks = newChalkMarks();
let traps = newTrapState();
let secret = newSecretState();
let tunnelNotes=[];
let wires=newWires();
let detector=newDetector();
let dynamos=newDynamos();
let workLights=newWorkLights(),areaLit=false;
let clockDecoy=newClockDecoy(),activeClock=null;
let stashes=newStashes(),currentStash=null;
let wedges=newWedges(),motionAlarms=newMotionAlarms();
let recharger=newRecharger(),activeRecharge=null;
let clinic=newClinic(),gasExposure=0;
let rescue=newRescue(),activeRescue=null;
let hideSearch=null;
let echo=newEcho(),activeEcho=null;
let medicalCase=newMedicalCase();
let grounding=newGrounding(),activeGrounding=null;
let locket=newLocket();
let playerNotes=newPlayerNotes(),personalTasks=newPersonalTasks();
let signalPuzzle=newSignalPuzzle();
let exploration = newExploration();
let lastExplorationCell = '';
let trackerTimer=0;
let barricades=newBarricades();
let flashDevice=newFlashDevice();
let nursery=newNursery();
let doorAttack=null;
let garage = newGarageState();
let usedRadios = new Set();
let autosavePending=0, autosaveElapsed=0;
let upperTimer = -1;
let distractions = MAX_DISTRACTIONS, distractionCooldown = 0, projectile = null;
const noiseField=new NoiseField();
let footsteps={cue:null,cooldown:0}, investigatedSignal=null;
const triggeredScares = new Set();
const story = [
  'Запись 1. Мама заколотила окна северного крыла. Говорит, папа вернётся, когда дом забудет его голос.',
  'Запись 2. Ночью из ванной слышно, как кто-то считает шаги. Я закрыла дверь, но счёт продолжился внутри.',
  'Запись 3. Отец нашёл под домом старый архив. На фотографиях людей нет лиц — кроме его собственного.',
  'Запись 4. Существо не любит свет, но любит звук. Я оставила радио в гостиной и успела спрятаться.',
  'Запись 5. Мама спрятала ключ от выхода в кабинете наверху. Ключ от кабинета она положила в западной комнате.',
  'Запись 6. В библиотеке я нашла имя: Хранитель. Когда-то он охранял этот дом, теперь дом охраняет его.',
  'Запись 7. Архив сгорел не случайно. Отец запер Хранителя здесь, пожертвовав собственной тенью.',
  'Запись 8. Если ты читаешь это, я уже ушла через старый ход. Прости. Найди ключ от выхода и уходи до рассвета.'
];

const player = {
  pos: new THREE.Vector3(0, 0, 6.2),
  floor: 0,
  vel: new THREE.Vector3(),
  yaw: 0, // смотрим на север (в дом)
  pitch: 0,
  radius: 0.35,
  eyeH: 1.65,
  stamina: 100,
  sanity: 100,
  battery: 100,
  flashlightOn: true,
  hidden: false, peeking:false, breath: HIDE_DURATION, hideCooldown: 0, previousFlashlight: true,
  crouch: false,
  moving: false,
  running: false,
  bobPhase: 0,
  stepTimer: 0,
};

const monster = {
  pos: new THREE.Vector3(8, 0, 6.5),
  floor: 0,
  speed: 0,
  mode: 'dormant', // dormant | patrol | hunt | search | investigate
  waypointIdx: 0,
  loseTimer: 0,
  stalkTimer: 0,
  active: false,
  enraged: false,
  sway: 0,
};

let pagesTaken = 0;
let doorUnlocked = false;
let elapsed = 0;
let whisperTimer = 0;
let tunnelDripTimer = 2;
let heartbeatLevel = 0;
let endingScene=null;
const performanceTrial=new PerformanceTrial(20);
let benchmarkDisplay='';
let lastBenchmark=null,referenceBenchmark=null;

// ---------- three ----------
const adaptiveScale=new AdaptiveScale();
const startupAntialias=Boolean(settings.antialias);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: startupAntialias, powerPreference: 'high-performance' });
renderer.setPixelRatio(1);
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x02030a);
scene.fog = new THREE.Fog(0x05060a, 20, 38);

const camera = new THREE.PerspectiveCamera(72, window.innerWidth / window.innerHeight, 0.05, 120);
camera.rotation.order = 'YXZ';

scene.add(camera);
const world = buildWorld(scene, quality);
const extras = buildExtraAreas(scene, world);
const yardRain=createYardRain(extras.groups.get(4));
const audio = new HorrorAudio();
const smokeMesh=new THREE.Group();scene.add(smokeMesh);
const smokeMaterial=new THREE.MeshBasicMaterial({color:0xa8aaa3,transparent:true,opacity:.23,depthWrite:false});
for(const [x,y,z,r] of [[0,1,0,1.6],[1,1.1,.2,1.3],[-1,1.05,.2,1.3],[.2,1.4,-.8,1.2]]){
 const puff=new THREE.Mesh(new THREE.SphereGeometry(r,10,7),smokeMaterial);puff.position.set(x,y,z);smokeMesh.add(puff);
}
smokeMesh.visible=false;

// Reuse one mesh rather than allocating an object for each throw.
const stone = new THREE.Mesh(new THREE.IcosahedronGeometry(.10, 1), new THREE.MeshStandardMaterial({color:0x827d73,roughness:1}));
stone.scale.set(1,.7,.8); stone.visible=false; scene.add(stone);

// Fixed mesh pool: placing/removing marks does not allocate during play.
const chalkMeshes=createChalkMeshes(scene);
function updateChalkMarks(){
  updateChalkMeshes(chalkMeshes,chalkMarks,player.floor);
  $('chalk-count').textContent=String(MAX_CHALK_MARKS-chalkMarks.length);
}
function togglePlayerChalk(){
  const result=toggleChalkMark(chalkMarks,{floor:player.floor,x:player.pos.x,z:player.pos.z,yaw:player.yaw,hidden:player.hidden});
  chalkMarks=result.marks;updateChalkMarks();
  const key=keyLabel(bindings.chalk);
  const messages={placed:`Метка «путь» поставлена по направлению взгляда. ${key} рядом — убрать, ${keyLabel(bindings.chalkType)} — изменить тип. Осталось: ${MAX_CHALK_MARKS-chalkMarks.length}. Сохрани игру, чтобы не потерять изменения.`,removed:`Метка убрана. Доступно: ${MAX_CHALK_MARKS-chalkMarks.length}.`,full:'Все метки использованы. Подойди к старой метке и убери её.',hidden:'В укрытии нельзя ставить метки.',invalid:'Здесь нельзя поставить метку.'};
  showToast(messages[result.event],4000);
}

function cyclePlayerChalk(){
  const result=cycleChalkMark(chalkMarks,{floor:player.floor,x:player.pos.x,z:player.pos.z,hidden:player.hidden});
  chalkMarks=result.marks;updateChalkMarks();
  const messages={changed:`Метка: ${CHALK_LABELS[result.type]}. «Проверено» не означает, что место безопасно. Сохрани игру.`,missing:'Рядом нет метки. Подойди ближе, чтобы изменить её тип.',hidden:'В укрытии нельзя менять метки.',invalid:'Метка недоступна.'};
  showToast(messages[result.event],4000);
}

// A single pooled world object follows the planted decoy and never casts a shadow.
const decoyMesh=new THREE.Group();
const decoyBody=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,.12,16),new THREE.MeshStandardMaterial({color:0x94866d,metalness:.35,roughness:.7}));
decoyBody.rotation.x=Math.PI/2;decoyMesh.add(decoyBody);
const decoyFace=new THREE.Mesh(new THREE.CircleGeometry(.16,16),new THREE.MeshBasicMaterial({color:0xe1ce9a}));decoyFace.position.z=.065;decoyMesh.add(decoyFace);
decoyMesh.visible=false;scene.add(decoyMesh);
function updateClockStatus(){
  const element=$('clock-status'),key=keyLabel(bindings.clock);
  element.classList.toggle('hidden',!clockDecoy.crafted);
  if(!clockDecoy.crafted){decoyMesh.visible=false;return;}
  let text;
  if(activeClock){
    const stage=activeClock.phase==='waiting'?'звонок через':'звонит ещё';
    text=`БУДИЛЬНИК [${key}]: ${stage} ${Math.ceil(activeClock.remaining)} с${activeClock.floor!==player.floor?' (на другом этаже)':''}`;
    decoyMesh.position.set(activeClock.x,activeClock.floor*3.4+.28,activeClock.z);decoyMesh.visible=activeClock.floor===player.floor;
  } else {decoyMesh.visible=false;text=clockDecoy.cooldown>0?`БУДИЛЬНИК [${key}]: подготовка ${Math.ceil(clockDecoy.cooldown)} с`:`БУДИЛЬНИК [${key}]: готов`;}
  if(element.textContent!==text)element.textContent=text;
}
function triggerClockDecoy(){
  const result=useClock(clockDecoy,activeClock,{hidden:player.hidden,floor:player.floor,x:player.pos.x,z:player.pos.z,visible:!activeClock || (activeClock.floor===player.floor && hasLOS(player.pos,activeClock))});
  clockDecoy=result.state;activeClock=result.active;updateClockStatus();
  const messages={missing:'Будильник не собран. Ищи детали в подвале, на чердаке и во дворе.',hidden:'В укрытии нельзя ставить будильник.',invalid:'Здесь нельзя поставить будильник.',busy:'Будильник уже установлен или звонит. До звонка его можно забрать рядом на том же этаже при прямой видимости.',cooldown:`Будильник готовится ещё ${Math.ceil(clockDecoy.cooldown)} с.`,placed:'Будильник поставлен: звонок через 5 игровых секунд. Отойди; пока он не зазвонил, можно забрать рядом той же клавишей.',cancelled:'Будильник забран до звонка.'};
  showToast(messages[result.event],5500);
}

// Fixed pool: no shadows, per-frame geometry creation, or live tracking behind walls.
const guardianTracks=new GuardianTracks(),trackGeometry=new THREE.CircleGeometry(.12,10);
const trackMeshes=Array.from({length:TRACK_LIMIT},()=>{
  const material=new THREE.MeshBasicMaterial({color:0x7b4b38,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide});
  const group=new THREE.Group();
  for(const x of [-.12,.12]){const mark=new THREE.Mesh(trackGeometry,material);mark.rotation.x=-Math.PI/2;mark.scale.set(.7,1.5,1);mark.position.set(x,.02,x<0?.1:-.1);group.add(mark);}
  group.visible=false;scene.add(group);return {group,material};
});
function renderGuardianTracks(){
  for(let i=0;i<trackMeshes.length;i++){
    const {group,material}=trackMeshes[i],mark=guardianTracks.marks[i];
    group.visible=!!mark&&settings.guardianTracks&&mark.floor===player.floor;
    if(group.visible){group.position.set(mark.x,mark.floor*3.4,mark.z);group.rotation.y=mark.yaw;material.opacity=.42*Math.min(1,mark.remaining/4);}
  }
}
// фонарь
const flashlight = new THREE.SpotLight(0xfff2d0, 60, 26, 0.42, 0.45, 1.6);
flashlight.castShadow = false;
flashlight.shadow.mapSize.set(1024, 1024);
flashlight.shadow.bias = -0.0004;
scene.add(flashlight);
scene.add(flashlight.target);
// Sketchfab flashlight model held in view; light remains independent of geometry.
const viewTorch = new THREE.Group(); viewTorch.position.set(.34, -.28, -.65); camera.add(viewTorch);
const torchReady = new Promise(resolve => new ColladaLoader().load(`${import.meta.env.BASE_URL}models/torch/model.dae`, result => {
  const model = result.scene;
  const bounds = new THREE.Box3().setFromObject(model);
  const size = bounds.getSize(new THREE.Vector3());
  const max = Math.max(size.x,size.y,size.z); if (!max) { resolve(); return; }
  model.scale.multiplyScalar(.48 / max);
  const adjusted = new THREE.Box3().setFromObject(model), center = adjusted.getCenter(new THREE.Vector3());
  model.position.sub(center);
  model.rotation.y = Math.PI / 2;
  const texture = new THREE.TextureLoader().load(`${import.meta.env.BASE_URL}models/torch/textures/DefaultMaterial_albedo.jpg`);
  texture.colorSpace = THREE.SRGBColorSpace;
  model.traverse(o => { if (o.isMesh) o.material = new THREE.MeshStandardMaterial({map:texture, roughness:.65, metalness:.35}); });
  viewTorch.add(model); resolve();
}, undefined, error => { console.warn('Flashlight model:', error); resolve(); }));


const barricadeMeshes=world.doors.map(door=>{
  const board=new THREE.Mesh(new THREE.BoxGeometry(.95,.16,.12),new THREE.MeshStandardMaterial({color:0x70523a,roughness:.95}));
  board.position.set(.65,1.08,.12); board.rotation.z=.09; board.visible=false; door.hinge.add(board); return board;
});
function updateBarricades(){
  barricadeMeshes.forEach((mesh,index)=>{mesh.visible=barricades.doors.includes(index);});
  extras.updateBoards(barricades); $('board-count').textContent=String(barricades.boards);
}
const wedgeMeshes=world.doors.map(door=>{
  const mesh=new THREE.Mesh(new THREE.ConeGeometry(.18,.35,4),new THREE.MeshStandardMaterial({color:0xb58957,roughness:1}));
  mesh.rotation.z=Math.PI/2;mesh.position.set((door.collider.minX+door.collider.maxX)/2,.1,(door.collider.minZ+door.collider.maxZ)/2);
  mesh.visible=false;door.hinge.parent.add(mesh);return mesh;
});
function updateWedges(){wedgeMeshes.forEach((mesh,i)=>mesh.visible=wedges.doors.includes(i));extras.updateWedgeSupplies(wedges);$('wedge-count').textContent=String(wedges.carried);}
function interactWedge(){
 if(player.hidden){showToast('Сначала выйди из укрытия.');return;}
 const item=nearestInteractable();if(!item||item.id!=='door'){showToast('Подойди к открытой обычной двери, чтобы поставить или забрать клин.');return;}
 const index=world.doors.indexOf(item.door);
 const result=toggleWedge(wedges,index,{open:item.door.open,monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<3,visible:hasLOS(player.pos,item.pos,item.door.collider)});
 wedges=result.state;updateWedges();
 const messages={locked:'Эту дверь нельзя зафиксировать клином.',closed:'Сначала открой дверь.',blocked:'Клин нельзя использовать через стену.',danger:'Хранитель слишком близко.',full:'Нет места для снятого клина.',empty:'Нет клиньев. Ищи их в подвале, на чердаке и во дворе.',removed:'Клин забран; дверь снова можно закрыть.',placed:'Дверь зафиксирована открытой. Хранителю она тоже не мешает.'};
 showToast(messages[result.event],5000);if(result.event==='placed'||result.event==='removed'){audio.doorCreak();queueAutosave();}
}
const motionMeshes=Array.from({length:ALARM_COUNT},()=>{
 const group=new THREE.Group(),material=new THREE.MeshBasicMaterial({color:0xe4aa66});
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.24,.035,6,16),material);ring.rotation.x=-Math.PI/2;ring.position.y=.06;group.add(ring);
 const center=new THREE.Mesh(new THREE.BoxGeometry(.17,.08,.17),material);center.position.y=.05;group.add(center);group.visible=false;scene.add(group);return group;
});
function updateMotionAlarms(){
  motionMeshes.forEach((group,i)=>{const item=motionAlarms.armed[i];group.visible=!!item&&item.floor===player.floor;if(group.visible)group.position.set(item.x,item.floor*3.4,item.z);});
  $('motion-alarm-count').textContent=String(motionAlarms.spare);
}
function interactMotionAlarm(){
 const result=toggleMotionAlarm(motionAlarms,{hidden:player.hidden,floor:player.floor,x:player.pos.x,z:player.pos.z,monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<3,visible:a=>hasLOS(player.pos,a)});
 motionAlarms=result.state;updateMotionAlarms();
 const messages={hidden:'В укрытии нельзя устанавливать метку.',invalid:'Здесь нельзя установить метку.',danger:'Хранитель слишком близко.',blocked:'Нельзя забрать метку через препятствие.',empty:'Свободных сигнальных меток нет; использованные не восстанавливаются.',removed:'Сигнальная метка забрана.',placed:'Сигнальная метка установлена. Она однократно сообщит о Хранителе рядом, но не задержит его; звонок слышен и ему.'};
 showToast(messages[result.event],5500);if(result.event==='placed'||result.event==='removed'){audio.pickup();queueAutosave();}
}
function updateEchoStatus(){
 const el=$('echo-status');el.classList.toggle('hidden',!activeEcho);if(!activeEcho)return;
 const pattern=ECHO_PATTERNS[echo.round],names=ECHO_BUTTONS.map(n=>n.name.toUpperCase());
 const text=activeEcho.phase==='demo'?`РАУНД ${echo.round+1}/3 · СЛУШАЙ: ${activeEcho.step<0?'…':names[pattern[activeEcho.step]]}`:`ПОВТОРИ НОТЫ: ${activeEcho.input}/${pattern.length} · пульт — отменить`;
 if(el.textContent!==text)el.textContent=text;
}
function updateRescueStatus(){
 const el=$('rescue-status');el.classList.toggle('hidden',!activeRescue);
 if(activeRescue){const text=`АВАРИЙНЫЙ СИГНАЛ: шумит ещё ${Math.ceil(activeRescue.remaining)} с`;if(el.textContent!==text)el.textContent=text;}
}
function updateRechargerStatus(){
 const el=$('recharger-status');el.classList.toggle('hidden',!activeRecharge&&!recharger.ready);
 const text=activeRecharge?`ЗАРЯДНАЯ СТАНЦИЯ: шумит ещё ${Math.ceil(activeRecharge.remaining)} с${player.floor!==RECHARGER.floor?' (в подвале)':''}`:'ЗАРЯДНАЯ СТАНЦИЯ: батарейка готова в подвале';
 if(el.textContent!==text)el.textContent=text;
}
function interactRecharger(){
 const result=useRecharger(recharger,activeRecharge,{powerOn,monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<3,batteries,capacity:batteryCapacity(nursery)});
 recharger=result.state;activeRecharge=result.active;batteries=result.batteries;$('battery-count').textContent=String(batteries);updateRechargerStatus();
 if(result.event==='start'){
  noiseField.add({kind:'charger',floor:RECHARGER.floor,x:RECHARGER.x,z:RECHARGER.z,life:RECHARGE_SECONDS});monster.pathTimer=0;audio.pump();
 }
 if(result.event==='collected'){audio.pickup();queueAutosave();}
 const messages={busy:`Станция работает ещё ${Math.ceil(activeRecharge?.remaining||0)} игровых секунд.`,danger:'Хранитель слишком близко.',full:'Инвентарь полон; готовая батарейка останется в станции.',collected:'Заряженная батарейка забрана.',power:'Нужно восстановить питание дома.',spent:'Все три цикла станции использованы.',empty:'Нет пустых элементов. Они остаются после использования запасных батареек.',start:`Станция шумит ${RECHARGE_SECONDS} игровых секунд. Можно уйти; шум может привлечь Хранителя.`};
 showToast(messages[result.event],6000);
}
function updateFlashDevice(){extras.updateFlash(flashDevice);$('flash-count').textContent=flashDevice.crafted&&!flashDevice.used?'1':'0';}
function triggerDefensiveFlash(){
  const sameFloor=monster.floor===player.floor;
  const result=useFlash(flashDevice,{hidden:player.hidden,active:monster.active,sameFloor,distance:player.pos.distanceTo(monster.pos),visible:sameFloor&&hasLOS(player.pos,monster.pos)});
  if(result.event!=='flashed') {showToast({empty:'Защитной вспышки нет. Собери устройство в подвале.',hidden:'В укрытии нельзя использовать вспышку.','no-target':'Вспышка сработает только при видимом Хранителе ближе пяти метров.'}[result.event]);return;}
  flashDevice=result.state; updateFlashDevice(); monster.stunTimer=Math.max(monster.stunTimer,FLASH_DURATION); monster.pathTimer=0;
  doorAttack=null; $('barricade-status').classList.add('hidden'); $('snare-status').textContent='Вспышка задерживает Хранителя'; $('snare-status').classList.remove('hidden');
  audio.snare(); showToast('Вспышка задержала Хранителя на 4 секунды. Устройство израсходовано.',5000);
}
function triggerDetector(){
  const result=activateDetector(detector,{battery:player.battery,hidden:player.hidden,studied:guardianStudy.length===3});detector=result.state;player.battery=result.battery;
  if(result.event==='started'){audio.pickup();showToast('Детектор включён на 6 секунд. Он не показывает точное положение.',4000);}
  else showToast({missing:'Детектор не собран. Ищи детали на чердаке и во дворе.',hidden:'В укрытии нельзя включить детектор.',cooldown:`Детектор восстанавливается: ${Math.ceil(detector.cooldown)} с.`,battery:`Для детектора нужно ${DETECTOR_COST}% заряда фонаря.`}[result.event],4000);
}
function updateDetectorStatus(){
  const el=$('detector-status');el.classList.toggle('hidden',!detector.built);
  if(!detector.built)return;
  const key=keyLabel(bindings.detector);let message;
  if(detector.remaining>0)message=`ДЕТЕКТОР (${Math.ceil(detector.remaining)} с): `+detectorReading({active:monster.active,sameFloor:monster.floor===player.floor,distance:player.pos.distanceTo(monster.pos)});
  else if(detector.cooldown>0)message=`ДЕТЕКТОР [${key}]: восстановление ${Math.ceil(detector.cooldown)} с`;
  else message=`ДЕТЕКТОР [${key}]: готов · заряд −${DETECTOR_COST}%`;
  if(el.textContent!==message)el.textContent=message;
}
function groundingContext(moving=false){return {hidden:player.hidden,flashlightOn:player.flashlightOn,moving,sanity:player.sanity,floor:player.floor,monsterActive:monster.active,sameFloor:monster.floor===player.floor,monsterMode:monster.mode,distance:player.pos.distanceTo(monster.pos)};}
function movementPressed(){return ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(key=>Boolean(keys[key]));}
function updateGroundingStatus(){
  const el=$('grounding-status');el.classList.toggle('hidden',!activeGrounding&&grounding.cooldown<=0);
  const text=activeGrounding?`СПОКОЙСТВИЕ: стой с выключенным фонарём ещё ${Math.ceil(activeGrounding.remaining)} с`:`СПОКОЙСТВИЕ: отдых ${Math.ceil(grounding.cooldown)} с`;
  if(el.textContent!==text)el.textContent=text;
}
function triggerGrounding(){
  const result=startGrounding(grounding,activeGrounding,groundingContext(movementPressed()||!!activeListening||!!activeMedical));grounding=result.state;activeGrounding=result.active;updateGroundingStatus();
  const messages={active:'Упражнение уже идёт. Движение или включение фонаря его прервёт.',hidden:'В укрытии упражнение выполнять нельзя.',light:'Выключи фонарь перед упражнением.',moving:'Остановись перед упражнением.',cooldown:`Отдыхай ещё ${Math.ceil(grounding.cooldown)} с.`,calm:'Ты достаточно спокоен; упражнение доступно при рассудке 82% или ниже.',danger:'Сначала оторвись от Хранителя.',invalid:'Упражнение сейчас недоступно.',start:`Стой неподвижно с выключенным фонарём ${GROUNDING_DURATION} игровых секунд. Движение, фонарь и приближение Хранителя прервут упражнение.`};
  showToast(messages[result.event],5500);
}
function medicalContext(){return {seconds:stats.seconds,floor:player.floor,sanity:player.sanity,stamina:player.stamina,hidden:player.hidden,moving:movementPressed()||!!activeGrounding||!!activeListening,monsterActive:monster.active,sameFloor:monster.floor===player.floor,monsterMode:monster.mode,distance:player.pos.distanceTo(monster.pos)};}
function updateMedicalKitStatus(){
 const el=$('aid-status'),shown=medicalKit.collected.length>0||!!activeMedical;el.classList.toggle('hidden',!shown);if(!shown)return;
 const suffix=activeMedical?` · используй неподвижно ${Math.ceil(activeMedical.remaining)} с`:noiseField.onFloor('medical',player.floor)?' · упаковка шумит':medicalKit.nextUse>stats.seconds?` · отдых ${Math.ceil(medicalKit.nextUse-stats.seconds)} с`:'';
 const text=`АПТЕЧКА [${keyLabel(bindings.aidCalm)}]: ${medicalKit.calm} спокойствие · [${keyLabel(bindings.aidStamina)}]: ${medicalKit.stamina} выносливость${suffix}`;if(el.textContent!==text)el.textContent=text;
}
function triggerMedical(type){
 const result=startMedicalUse(medicalKit,activeMedical,{...medicalContext(),type});medicalKit=result.state;activeMedical=result.active;updateMedicalKitStatus();
 showToast({invalid:'Ампула недоступна.',active:'Применение уже идёт.',danger:'Остановись, выйди из укрытия и оторвись от Хранителя.',cooldown:`Перед применением отдохни ещё ${Math.ceil(medicalKit.nextUse-stats.seconds)} с.`,empty:'Таких ампул больше нет.',full:'Этот показатель уже полный.',start:`Стой неподвижно ${AID_DURATION} игровые секунды. Движение или приближение Хранителя прервёт применение; упаковка затем шумит.`}[result.event],5000);
}
function updateSmokeStatus(){
 const el=$('smoke-status'),cloud=smokeDevice.cloud;
 smokeMesh.visible=!!cloud&&cloud.floor===player.floor;
 if(cloud){smokeMesh.position.set(cloud.x,cloud.floor*3.4,cloud.z);smokeMaterial.opacity=.23*Math.min(1,cloud.remaining);}
 el.classList.toggle('hidden',!smokeDevice.crafted);
 if(smokeDevice.crafted){const text=cloud?`ДЫМОВАЯ ЗАВЕСА: ${Math.ceil(cloud.remaining)} с · не скрывает звуки`:`ДЫМОВАЯ ЗАВЕСА [${keyLabel(bindings.smoke)}]: ${smokeDevice.used?'израсходована':'готова'}`;if(el.textContent!==text)el.textContent=text;}
}
function triggerSmoke(){
 const result=releaseSmoke(smokeDevice,{hidden:player.hidden,floor:player.floor,x:player.pos.x,z:player.pos.z});smokeDevice=result.state;updateSmokeStatus();
 if(result.event==='released'){audio.snare();queueAutosave();}
 showToast({missing:'Дымовая завеса ещё не собрана.',spent:'Дымовая завеса уже израсходована.',hidden:'Нельзя выпустить дым в укрытии.',invalid:'Здесь нельзя выпустить дым.',released:`Дым мешает Хранителю видеть через облако ${SMOKE_DURATION} игровых секунд. Звуки, поиск и прикосновение остаются опасными.`}[result.event],5500);
}
function updateGasMaskStatus(){
 const el=$('mask-status');el.classList.toggle('hidden',!gasMask.built);
 if(!gasMask.built)return;
 const text=`РЕСПИРАТОР [${keyLabel(bindings.mask)}]: ${gasMask.active?'надет':'снят'} · фильтр ${Math.ceil(gasMask.charge)} с${gasMask.spareAvailable?' · запасной есть':''}`;
 if(el.textContent!==text)el.textContent=text;
}
function triggerGasMask(){
 const result=toggleGasMask(gasMask,{hidden:player.hidden});gasMask=result.state;updateGasMaskStatus();
 showToast({missing:'Респиратор не собран. Найди детали на чердаке и в старом ходе, затем стол лечебницы.',hidden:'В укрытии нельзя менять респиратор.',empty:'Фильтр пуст. Запасной можно установить на столе лечебницы.',on:'Респиратор надет: фильтр расходуется только в газу.',off:'Респиратор снят.'}[result.event],4500);
}
function updateListeningStatus(){
 const el=$('listen-status');el.classList.toggle('hidden',!activeListening&&listening.cooldown<=0);
 const text=activeListening?`ПРИСЛУШИВАНИЕ: держи ${keyLabel(bindings.listen)}, стой у двери · ${Math.ceil(activeListening.remaining)} с`:`ПРИСЛУШИВАНИЕ: отдых ${Math.ceil(listening.cooldown)} с`;
 if(el.textContent!==text)el.textContent=text;
}
function triggerListening(){
 const it=nearestInteractable(),door=it?.id==='door'?it.door:null,index=door?world.doors.indexOf(door):-1;
 const result=startListening(listening,activeListening,{hidden:player.hidden,moving:movementPressed()||!!activeGrounding||!!activeMedical,doorIndex:index,floor:player.floor,closed:!!door&&!door.open,distance:it&&door?player.pos.distanceTo(it.pos):Infinity,visible:!!door&&hasLOS(player.pos,it.pos,door.collider)});
 listening=result.state;activeListening=result.active;updateListeningStatus();
 showToast({active:'Уже прислушиваешься.',still:'Выйди из укрытия и остановись.',cooldown:`Отдых ещё ${Math.ceil(listening.cooldown)} с.`,door:'Подойди вплотную к закрытой двери и удерживай клавишу.',start:`Удерживай ${keyLabel(bindings.listen)} у закрытой двери ${LISTEN_SECONDS} игровых секунды. Движение, открытие двери или отпускание отменяют действие.`}[result.event],5000);
}
// ---------- ввод ----------
const keys = {};
let sprintLatched=false;
window.addEventListener('keydown', (e) => {
  if(state===GameState.ENDING && e.code==='Escape'){e.preventDefault();finishEnding();return;}
  if (state !== GameState.PLAYING) return;
  keys[e.code] = true;
  if (e.repeat) return;
  if(settings.toggleSprint && (e.code==='ShiftLeft'||e.code==='ShiftRight')) {
    if(player.hidden)return;
    sprintLatched=toggleSprint(sprintLatched); $('sprint-status').classList.toggle('hidden',!sprintLatched); return;
  }
  if (e.code === bindings.inventory && state === GameState.PLAYING) { openInventory(); return; }
  if (e.code === bindings.battery && state === GameState.PLAYING) { consumeBattery(); return; }
  if (e.code === bindings.journal && state === GameState.PLAYING) { openJournal(); return; }
  if (e.code === bindings.map && state === GameState.PLAYING) { openMap(); return; }
  if (e.code === bindings.flashlight && state === GameState.PLAYING) {
    if (player.hidden) { showToast('В укрытии фонарь выключен.'); return; }
    player.flashlightOn = !player.flashlightOn;
    if(player.flashlightOn&&contract.id==='noLight'){contract=contractAction(contract,'light');updateContractStatus();queueAutosave();}
    audio.creak();
  }
  if (e.code === bindings.interact && state === GameState.PLAYING) tryInteract();
  if (e.code === bindings.throw && state === GameState.PLAYING) throwDistraction();
  if (e.code === bindings.barricade && state === GameState.PLAYING) interactBarricade();
  if (e.code === bindings.flash && state === GameState.PLAYING) triggerDefensiveFlash();
  if (e.code === bindings.detector && state === GameState.PLAYING) triggerDetector();
  if (e.code === bindings.chalk && state === GameState.PLAYING) togglePlayerChalk();
  if (e.code === bindings.chalkType && state === GameState.PLAYING) cyclePlayerChalk();
  if (e.code === bindings.clock && state === GameState.PLAYING) triggerClockDecoy();
  if (e.code === bindings.grounding && state === GameState.PLAYING) triggerGrounding();
  if (e.code === bindings.listen && state === GameState.PLAYING) triggerListening();
  if (e.code === bindings.mask && state === GameState.PLAYING) triggerGasMask();
  if (e.code === bindings.smoke && state === GameState.PLAYING) triggerSmoke();
  if (e.code === bindings.aidCalm && state === GameState.PLAYING) triggerMedical('calm');
  if (e.code === bindings.aidStamina && state === GameState.PLAYING) triggerMedical('stamina');
  if (e.code === bindings.wedge && state === GameState.PLAYING) interactWedge();
  if (e.code === bindings.motionAlarm && state === GameState.PLAYING) interactMotionAlarm();
  if (e.code === bindings.crouch && state === GameState.PLAYING && !player.hidden) player.crouch = !player.crouch;
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
function pauseForFocusLoss(){
  Object.keys(keys).forEach(k=>{keys[k]=false;});sprintLatched=false;$('sprint-status').classList.add('hidden');
  if(state===GameState.PLAYING){pauseGame();if(document.pointerLockElement===canvas)document.exitPointerLock?.();}
}
window.addEventListener('blur',pauseForFocusLoss);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseForFocusLoss();});

let pointerLocked = false,lookRequestId=0;
function requestLook(){
  // Pointer lock can be denied (browser permissions, lost activation, or rate
  // limiting). Never leave a running game with controls disabled or an
  // unhandled promise rejection: pause and let the player retry explicitly.
  const requestId=++lookRequestId;
  const denied=()=>{if(requestId===lookRequestId&&state===GameState.PLAYING&&!pointerLocked){pauseGame();$('save-status').textContent='Не удалось захватить указатель. Нажми «Продолжить», чтобы попробовать снова.';}};
  try { const result=canvas.requestPointerLock();if(result&&typeof result.catch==='function')result.catch(denied); }
  catch { denied(); }
}
canvas.addEventListener('click', () => {
  if (state === GameState.PLAYING && !pointerLocked) requestLook();
});
document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === canvas;
  if(!pointerLocked)performanceTrial.suspend();
  if (!pointerLocked && state === GameState.PLAYING) pauseGame();
});
document.addEventListener('mousemove', (e) => {
  if (!pointerLocked || state !== GameState.PLAYING) return;
  const sens = settings.sensitivity;
  player.yaw -= e.movementX * sens;
  player.pitch += e.movementY * sens * (settings.invertY ? 1 : -1);
  player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch));
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- коллизии ----------
function collide(pos, radius, floor = player.floor) {
  for (const c of world.colliders) {
    if (c.disabled || (c.floor || 0) !== floor) continue;
    const nx = Math.max(c.minX, Math.min(pos.x, c.maxX));
    const nz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
    const dx = pos.x - nx, dz = pos.z - nz;
    const d2 = dx * dx + dz * dz;
    if (d2 < radius * radius) {
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2);
        pos.x = nx + (dx / d) * radius;
        pos.z = nz + (dz / d) * radius;
      } else {
        // внутри бокса — выталкиваем по минимальной оси
        const left = Math.abs(pos.x - c.minX), right = Math.abs(c.maxX - pos.x);
        const top = Math.abs(pos.z - c.minZ), bot = Math.abs(c.maxZ - pos.z);
        const m = Math.min(left, right, top, bot);
        if (m === left) pos.x = c.minX - radius;
        else if (m === right) pos.x = c.maxX + radius;
        else if (m === top) pos.z = c.minZ - radius;
        else pos.z = c.maxZ + radius;
      }
    }
  }
  // границы дома
  pos.x = Math.max(-10.6, Math.min(10.6, pos.x));
  pos.z = Math.max(-15.6, Math.min(7.6, pos.z));
}

// Visibility, interactions and concealed spawns use the same collision rules.
function hasLOS(a, b, ignoredCollider = null) {
  return hasLineOfSight(world.colliders, player.floor, a, b, ignoredCollider);
}

// ---------- distractions ----------
function throwDistraction() {
  if (player.hidden) { showToast('Сначала выйди из укрытия.'); return; }
  if (distractions <= 0) { showToast('Камней больше нет.'); return; }
  if (distractionCooldown > 0) return;
  const target = distractionTarget(player.pos, player.yaw, (x,z) =>
    x < -10.6 || x > 10.6 || z < -15.6 || z > 7.6 ||
    world.colliders.some(c => !c.disabled && (c.floor || 0) === player.floor &&
      x >= c.minX-.08 && x <= c.maxX+.08 && z >= c.minZ-.08 && z <= c.maxZ+.08));
  if (Math.hypot(target.x-player.pos.x,target.z-player.pos.z) < .5) {
    showToast('Слишком близко к препятствию — некуда бросить.'); return;
  }
  distractions--; stats.throws++; contract=contractAction(contract,'stone');updateContractStatus(); distractionCooldown = DISTRACTION_COOLDOWN;
  const floor=player.floor;
  const start={x:player.pos.x, y:floor*3.4+(player.crouch?1.0:1.35), z:player.pos.z};
  const end={x:target.x,y:floor*3.4+.1,z:target.z};
  projectile={start,end,floor,time:0};
  stone.position.set(start.x,start.y,start.z); stone.visible=true;
  $('distraction-count').textContent = `${distractions}`;
  showToast('Бросок...',1000);
}

// ---------- взаимодействие ----------
function nearestInteractable() {
  let best = null, bestD2 = Infinity;
  for (const it of world.interactables) {
    if ((it.floor || 0) !== player.floor || (it.group && it.taken)) continue;
    if (it.pageIndex !== undefined && world.pages[it.pageIndex].taken) continue;
    const d2=player.pos.distanceToSquared(it.pos);
    if(d2>=it.radius*it.radius || d2>=bestD2) continue;
    if(it.id==='hide' && !hasLOS(player.pos,it.pos,it.collider)) continue;
    best=it; bestD2=d2;
  }
  return best;
}

function setHiding(hidden, exhausted = false) {
  if (hidden) {
    const sameFloor=monster.floor===player.floor,distance=player.pos.distanceTo(monster.pos);
    const visible=sameFloor&&hasLOS(monster.pos,player.pos)&&!smokeObscures(smokeDevice,player.floor,monster.pos,player.pos),difficulty=difficultyConfig(settings.difficulty);
    const perceived=guardianSeesPlayer({hidden:false,distance,sightRange:difficulty.sight,visible,flashlightOn:player.flashlightOn,battery:player.battery,areaLit});
    hideSearch=beginHideSearch({active:monster.active&&monster.stunTimer<=0,sameFloor,visible,perceived,graceTimer:monster.graceTimer,floor:player.floor,position:player.pos});
    if(hideSearch){monster.mode='search';monster.lastKnown={x:hideSearch.x,z:hideSearch.z};monster.searchTimer=hideSearch.lifetime+1;monster.pathTimer=0;}
    $('hide-search-status').classList.toggle('hidden',!hideSearch);
    $('hide-search-status').textContent=hideSearch?'Хранитель видел, куда ты спрятался. Можно выйти заранее.':'';
    sprintLatched=false; $('sprint-status').classList.add('hidden');
    stats.hides++; contract=contractAction(contract,'hide');updateContractStatus(); player.hidden = true; player.previousFlashlight = player.flashlightOn; player.flashlightOn = false;
    player.moving = false; player.running = false;
    Object.keys(keys).forEach(k => { keys[k] = false; });
    showToast(hideSearch?'Он видел, как ты спрятался! У тебя есть время выйти.':'Ты в укрытии. Следи за дыханием; E — выйти.', 4500);
  } else if (player.hidden) {
    shelterPartial=null;$('shelter-survey-status').classList.add('hidden');
    hideSearch=null;$('hide-search-status').classList.add('hidden');
    player.hidden = false; player.flashlightOn = player.previousFlashlight;
    player.hideCooldown = echoHideCooldown(HIDE_COOLDOWN,echo);
    if (exhausted) {
      showToast('Дыхание закончилось — ты шумно вышел из шкафа!', 4000);
      if (monster.active && monster.floor === player.floor && player.pos.distanceTo(monster.pos) < 7) {
        monster.mode = 'hunt'; monster.lastKnown={x:player.pos.x,z:player.pos.z}; monster.chaseTime = 0; monster.loseTimer = 0; monster.pathTimer = 0;
        audio.monsterGrowl();
      }
    } else showToast('Ты вышел из укрытия.', 2000);
  }
  player.peeking=false;keys[bindings.peek]=false;
  $('hiding-mask').classList.remove('peeking');
  $('hiding-mask').classList.toggle('hidden', !player.hidden);
  $('hiding-status').classList.toggle('hidden', !player.hidden);
  $('crosshair').classList.toggle('hidden', player.hidden);
  if (state === GameState.PLAYING) audio.doorCreak();
}
function interactBarricade() {
  if(player.hidden){showToast('Сначала выйди из укрытия.');return;}
  const item=nearestInteractable();
  if(!item || item.id!=='door'){showToast('Подойди к закрытой обычной двери, чтобы поставить или снять баррикаду.');return;}
  const index=world.doors.indexOf(item.door);
  const result=toggleBarricade(barricades,index,{open:item.door.open,monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<3});
  barricades=result.state; updateBarricades();
  const messages={locked:'Замковую дверь нельзя забаррикадировать.',open:'Сначала закрой дверь.',danger:'Хранитель слишком близко.',full:'Нет места для снятой доски.',empty:'Нет досок. Ищи их в дополнительных локациях.',removed:'Баррикада снята, доска возвращена.',placed:'Дверь забаррикадирована. Хранителю понадобится время, чтобы её сломать.'};
  showToast(messages[result.event],4500);if(result.event==='placed'||result.event==='removed')audio.doorCreak();
}
function refreshYardTrialStatus(){
 const el=$('yard-trial-status');el.classList.toggle('hidden',yardTrial.status!=='active');
 if(yardTrial.status==='active'){const target=yardTrial.stage<3?`точка ${yardTrial.stage+1}/3`:'вернись к старту';const text=`ОБХОД ДВОРА: ${target} · ${Math.max(0,Math.ceil(yardTrial.deadline-stats.seconds))} с`;if(el.textContent!==text)el.textContent=text;}
}
function yardTrialAction(action,id){
 const result=updateYardTrial(yardTrial,{action,id,seconds:stats.seconds,floor:player.floor});yardTrial=result.state;
 if(result.event){extras.updateYardTrialObjects(yardTrial);refreshYardTrialStatus();updateTrackedGoal();}
 const messages={started:`Обойди три точки по порядку и вернись сюда за ${YARD_TRIAL_SECONDS} игровых секунд. Бег может привлечь Хранителя.`,point:yardTrial.stage===3?'Все точки отмечены. Вернись к старту до конца времени.':`Точка ${yardTrial.stage}/3 отмечена.`,wrong:'Сначала найди следующую точку по порядку.',unfinished:'Тренировка продолжается: сначала отметь все точки.',inactive:'Сначала начни тренировку у стартового столба.',expired:'Время вышло. Начни заново у стартового столба.',left:'Обход прерван: ты покинул двор. Можно начать заново.',won:'Обход завершён: восстановление выносливости увеличено на 10%.',complete:'Тренировка двора уже завершена.'};
 if(messages[result.event])showToast(messages[result.event],5000);
 if(['started','point','expired','left','won'].includes(result.event)){if(result.event==='won')milestone('yardTrial');queueAutosave();}
}
function tryInteract() {
  if (player.hidden) { setHiding(false); return; }
  const it = nearestInteractable();
  if (!it) return;
  if(it.kind==='yardTrialStart'||it.kind==='yardTrialPoint'){yardTrialAction(it.kind==='yardTrialStart'?'start':'point',it.id);return;}
  if (it.kind === 'radio') {
    if(noiseField.has('radio','dynamo','wire','signal')) { showToast('Дождись, пока другой источник шума затихнет.'); return; }
    const signal=activateRadio(usedRadios,it.id);
    if(!signal) { showToast('Батарея этого радио разряжена.'); return; }
    usedRadios.add(it.id); extras.updateRadios(usedRadios); noiseField.add(signal); monster.pathTimer=0;
    showToast('Радио шумит до 12 секунд. Оно отвлечёт монстра, если он не преследует тебя.',5000); return;
  }
  if(it.kind==='dynamo') {
    const result=useDynamo(dynamos,it.id,player.battery,!!projectile || noiseField.has('radio','wire','dynamo','signal','lamp'));
    if(result.event==='charged'){
      dynamos=result.used;player.battery=result.battery;extras.updateDynamos(dynamos);
      noiseField.add({kind:'dynamo',x:it.pos.x,z:it.pos.z,floor:player.floor,life:DYNAMO_NOISE_SECONDS});
      monster.pathTimer=0;audio.pump();queueAutosave();
      showToast('Генератор дал 35% заряда, но шум может привлечь Хранителя.',6000);
    } else showToast({spent:'Этот генератор разряжен.',full:'В фонаре достаточно заряда: генератор полезен при 65% или меньше.',busy:'Дождись, пока утихнет другой шум или упадёт камень.',invalid:'Генератор недоступен.'}[result.event],4500);
    return;
  }
  if(it.kind==='recharger'){interactRecharger();return;}
  if(it.kind==='stash'){
    if(monsterSaveDanger({monsterActive:monster.active,sameFloor:monster.floor===player.floor,monsterMode:monster.mode,distance:player.pos.distanceTo(monster.pos)})){
      showToast('Сначала оторвись от Хранителя: сейчас пользоваться тайником опасно.',4500);return;
    }
    currentStash=it.id;$('stash-status').textContent='';state=GameState.PAUSED;document.exitPointerLock?.();audio.stopHeartbeat();renderStash();showOnly('stash-screen');return;
  }
  if(it.kind==='clockPart'){
    clockDecoy=collectClockPart(clockDecoy,it.id);extras.updateClockDecoy(clockDecoy);audio.pickup();queueAutosave();
    showToast(`Деталь будильника: ${it.name}. Найдено ${clockDecoy.parts.length}/3; сборка в подвале.`,5500);return;
  }
  if(it.kind==='clockBench'){
    const result=craftClock(clockDecoy);clockDecoy=result.state;extras.updateClockDecoy(clockDecoy);updateClockStatus();
    if(result.event==='crafted'){milestone('clock');audio.pickup();queueAutosave();}
    const missing=CLOCK_PARTS.filter(p=>!clockDecoy.parts.includes(p.id)).map(p=>p.name).join(', ');
    showToast({missing:`Для будильника нужны детали: ${missing}. Ищи в подвале, на чердаке и во дворе.`,crafted:`Будильник собран. ${keyLabel(bindings.clock)} — поставить; через 5 секунд он отвлечёт Хранителя на этом этаже, если тот не преследует тебя.`,ready:'Будильник уже собран; его можно использовать повторно после подготовки.'}[result.event],6500);return;
  }
  if(it.kind==='workLight'){
    const result=toggleWorkLight(workLights,it.id,{powerOn,noiseBusy:noiseField.has('lamp')});
    workLights=result.active;extras.updateWorkLights(workLights);
    if(result.event==='on'||result.event==='off'){
      noiseField.add({kind:'lamp',x:it.pos.x,z:it.pos.z,floor:it.floor,life:WORK_LIGHT_NOISE});
      monster.pathTimer=0;audio.creak();queueAutosave();
    }
    showToast({on:'Лампа включена. В освещённой зоне темнота не снижает рассудок, но Хранитель видит тебя лучше. Реле шумит.',off:'Лампа выключена. Реле ненадолго шумит.', 'no-power':'Рабочие лампы требуют питания. Найди предохранитель и включи щит в доме.',busy:'Дождись, пока реле лампы затихнет.',invalid:'Лампа недоступна.'}[result.event],6500);return;
  }
  if(it.kind==='signalClue'){
    signalPuzzle=collectSignalClue(signalPuzzle,it.id);extras.updateSignal(signalPuzzle);audio.pickup();queueAutosave();
    showToast(`${it.text} Записано в дневник.`,7000);return;
  }
  if(it.kind==='signalRelay'){
    if(signalPuzzle.solved){showToast('Реле настроены, сигнал восстановлен.');return;}
    signalPuzzle=tuneSignalRelay(signalPuzzle,it.index);extras.updateSignal(signalPuzzle);audio.creak();queueAutosave();
    showToast(`Реле ${it.index+1}: ${SIGNAL_SYMBOLS[signalPuzzle.relays[it.index]]}. Подсказки — в дневнике.`,4000);return;
  }
  if(it.kind==='signalReceiver'){
    const result=checkSignalPuzzle(signalPuzzle);signalPuzzle=result.state;extras.updateSignal(signalPuzzle);
    if(result.event==='restored'){milestone('signal');audio.pickup();queueAutosave();}
    if(result.event==='wrong'){
      noiseField.add({kind:'signal',x:it.pos.x,z:it.pos.z,floor:it.floor,life:8});monster.pathTimer=0;audio.snare();
    }
    showToast({clues:`Найди три фрагмента сигнала: подвал, чердак и двор (${signalPuzzle.clues.length}/3).`,wrong:'Неверная настройка! Помехи шумят и могут привлечь Хранителя на этом этаже.',restored:'Сигнал сестры восстановлен. Это помогает отдышаться: восстановление выносливости +15%.',solved:'Приёмник работает. Восстановление выносливости увеличено на 15%.'}[result.event],6500);return;
  }
  if(it.kind==='locketPiece'){
    locket=collectLocketPiece(locket,it.id);extras.updateLocket(locket);audio.pickup();queueAutosave();
    showToast(`${it.name}: ${it.text} Записано в дневник.`,8000);return;
  }
  if(it.kind==='locketTable'){
    const result=assembleLocket(locket);locket=result.state;extras.updateLocket(locket);
    if(result.event==='restored'){milestone('locket');audio.pickup();queueAutosave();}
    showToast({missing:'Найди снимок матери в подвале и рамку на чердаке, затем вернись сюда.',restored:'Медальон восстановлен: потеря рассудка снижена на 25%. Он не прячет от Хранителя.',assembled:'Медальон уже восстановлен и помогает сохранять рассудок.'}[result.event],7000);return;
  }
  if(it.kind==='nurseryNote') {
    nursery=readNurseryNote(nursery,it.id);extras.updateNursery(nursery);audio.pickup();queueAutosave();
    showToast(`Записка ${it.order}/3: ${it.text} Подсказка сохранена в дневнике.`,7500);return;
  }
  if(it.kind==='nurseryChest') {
    if(nursery.opened){showToast('Сундук открыт. Дополнительная ячейка для батареек уже установлена.');return;}
    if(nursery.notes.length<3){showToast(`Сундук заперт трёхзначным кодом. Найди три записки детской игры (${nursery.notes.length}/3): подвал, чердак и двор.`,7000);return;}
    state=GameState.PAUSED;document.exitPointerLock?.();audio.stopHeartbeat();
    $('nursery-code-status').textContent='Записки сохранены в дневнике. Введи три цифры по порядку.';
    for(let i=1;i<=3;i++) $('nursery-digit-'+i).value='0';showOnly('nursery-screen');return;
  }
  if(it.kind==='detectorPart'){
    detector=collectDetectorPart(detector,it.id);extras.updateDetector(detector);audio.pickup();queueAutosave();
    showToast(`Деталь детектора: ${it.name}. Найдено ${detector.parts.length}/2; сборка в тайнике мастерской.`,5500);return;
  }
  if (it.kind === 'flashPart') {
    flashDevice=collectFlashPart(flashDevice,it.id); updateFlashDevice(); audio.pickup(); queueAutosave();
    showToast(`Деталь вспышки: ${it.name}. Найдено ${flashDevice.parts.length} / ${FLASH_PARTS.length}; устройство собирается в подвале.`,5500); return;
  }
  if (it.kind === 'flashBench') {
    const result=craftFlash(flashDevice); flashDevice=result.state; updateFlashDevice();
    const missing=FLASH_PARTS.filter(p=>!flashDevice.parts.includes(p.id)).map(p=>p.name).join(', ');
    if(result.event==='crafted') {milestone('flash');audio.pickup();queueAutosave();}
    showToast({missing:`Для вспышки нужны: ${missing}. Детали в подвале, на чердаке и во дворе.`,crafted:`Вспышка готова. ${keyLabel(bindings.flash)} — задержать видимого Хранителя рядом.`,ready:'Вспышка уже собрана.',spent:'Одноразовая вспышка уже израсходована.'}[result.event],6500);return;
  }
  if(it.kind==='wedgeSupply'){
    const result=collectWedge(wedges,it.id);wedges=result.state;updateWedges();
    if(result.event==='collected'){audio.pickup();queueAutosave();showToast(`Клин найден: ${wedges.carried}/${MAX_WEDGES}. Открой обычную дверь и нажми ${keyLabel(bindings.wedge)}.`,5500);}
    else if(result.event==='full')showToast('Можно нести не больше двух клиньев; оставь этот здесь.');return;
  }
  if (it.kind === 'board') {
    const result=collectBoard(barricades,it.id); barricades=result.state; updateBarricades();
    if(result.event==='full'){showToast('Можно нести не больше двух досок.');return;}
    if(result.event==='collected'){audio.pickup();showToast(`Доска найдена: ${barricades.boards} / ${MAX_BOARDS}. У закрытой обычной двери используй ${keyLabel(bindings.barricade)}.`,5500);}
    return;
  }
  if (it.kind === 'secretClue') {
    secret=readSecretClue(secret); showToast(SECRET_TEXT,8500); return;
  }
  if (it.kind === 'secretHatch') {
    const result=useSecretHatch(secret,{pump,attic}); secret=result.state; extras.updateSecret(secret);
    if(result.event==='escape') {
      player.floor=TUNNEL_ENTRY.floor;player.pos.set(TUNNEL_ENTRY.x,0,TUNNEL_ENTRY.z);player.yaw=0;
      doorAttack=null;$('barricade-status').classList.add('hidden');visitArea(player.floor);updateFloorVisibility();
      upperTimer=monster.floor!==player.floor?Math.max(60,difficultyConfig(settings.difficulty).follow):-1;
      $('map-goal').value='secret';updateObjective();updateTrackedGoal();audio.doorCreak();
      showToast('Старый ход: у пола видны растяжки — обезвредь их. Найди колесо решётки; можно вернуться к люку.',6500);return;
    }
    const messages={'need-clue':'Люк закрыт неизвестным механизмом. Ищи схему старого хода во дворе.', 'need-drain':'Люк затоплен. Закрой клапан и запусти насос в подвале.', 'need-melody':'Вода ушла, но замок не отвечает. Восстанови мелодию сестры на чердаке.', 'opened':'Механизм узнал мелодию. Люк открыт; нажми ещё раз, чтобы спуститься.'};
    if(result.event==='opened') { audio.doorCreak(); queueAutosave(); } else audio.doorCreak();
    showToast(messages[result.event],6500); return;
  }
  if(it.kind==='tripwire') {
    wires=disarmWire(wires,it.id);extras.updateWires(wires);audio.doorCreak();queueAutosave();
    showToast('Растяжка обезврежена: звонок не сработает.',4000);return;
  }
  if(it.kind==='tunnelNote') {
    tunnelNotes=collectTunnelNote(tunnelNotes,it.id);extras.updateTunnelNotes(tunnelNotes);audio.pickup();
    showToast(`${it.title}: ${it.text} Запись сохранена в дневнике.`,7500);return;
  }
  if(it.kind==='tunnelWheel') {
    if(secret.gate){showToast('Решётка уже поднята. Иди к выходу.');return;}
    secret=openTunnelGate(secret);milestone('tunnelGate');extras.updateSecret(secret);navigationVersion++;monster.pathTimer=0;audio.doorCreak();queueAutosave();
    showToast('Решётка старого хода поднялась. Дверь наружу впереди.',5500);return;
  }
  if(it.kind==='tunnelExit'){if(!secret.gate){showToast('Путь перекрыт решёткой. Найди колесо.');return;}winGame('secret');return;}
  if (it.kind === 'snare') {
    const result=armTrap(traps,it.id,{monsterActive:monster.active,sameFloor:monster.floor===player.floor,distance:player.pos.distanceTo(monster.pos)});
    traps=result.state; extras.updateTraps(traps);
    const messages={invalid:'Ловушка неисправна.',spent:'Ловушка уже сработала и больше не действует.',armed:'Ловушка уже взведена.',danger:'Хранитель слишком близко: нельзя подготовить ловушку.',ready:'Ловушка взведена. Если Хранитель подойдёт, она задержит его на несколько секунд.'};
    if(result.event==='ready') audio.doorCreak(); showToast(messages[result.event],5000); return;
  }
  if (it.kind === 'pumpValve') {
    if(pump.valve) { showToast('Впускной клапан уже закрыт.'); return; }
    pump=closePumpValve(pump); extras.updatePump(pump); audio.doorCreak();
    showToast('Впускной клапан закрыт. Для насоса восстанови питание и вернись к пульту в мастерской.',6000); return;
  }
  if (it.kind === 'pumpControl') {
    const result=operatePump(pump,powerOn); pump=result.state; extras.updatePump(pump);
    const messages={'drained':'Насос уже осушил подвал.', 'no-power':'Насосу нужно электричество. Найди предохранитель и включи щит в прихожей.', 'open-valve':'Сначала перекрой впускной клапан в затопленной части подвала.', 'success':'Насос осушил подвал. По сухому полу снова можно передвигаться без замедления.'};
    if(result.event==='success') { milestone('pump');audio.pump(); queueAutosave(); } else audio.doorCreak();
    showToast(messages[result.event],6500); return;
  }
  if (it.kind === 'atticClue') {
    const solved=attic.solved; attic=readAtticClue(attic); extras.updateAttic(attic);
    if(attic.solved&&!solved) { player.breath=maxHideBreath(); milestone('attic');audio.musicBox(); queueAutosave(); }
    showToast(ATTIC_CLUE+(attic.solved&&!solved?' Мелодия восстановлена: дыхание в укрытии увеличено до 30 секунд; награда за исследование укрытий добавляется отдельно.':''),8000); return;
  }
  if (it.kind === 'atticDisc') {
    const wasSolved=attic.solved; attic=turnAtticDisc(attic,it.index); extras.updateAttic(attic);
    if(attic.solved&&!wasSolved) { player.breath=maxHideBreath(); milestone('attic');audio.musicBox(); queueAutosave(); showToast('Музыкальная шкатулка заиграла. Дыхание в укрытии увеличено до 30 секунд; награда за исследование укрытий добавляется отдельно.',7000); }
    else if(attic.solved) showToast('Диск настроен. Мелодия сестры восстановлена.');
    else { audio.doorCreak(); showToast(`Диск ${it.index+1}: ${ATTIC_SYMBOLS[attic.discs[it.index]]}. Письмо сестры подскажет порядок.`,4000); }
    return;
  }
  if (it.kind === 'garagePart') {
    garage=collectGaragePart(garage,it.id); extras.updateGarage(garage); audio.pickup(); queueAutosave();
    showToast(`${it.name} найден: детали для машины ${garage.parts.length} / 3. Проверь гараж; сведения — в дневнике J.`,5500); return;
  }
  if (it.kind === 'garageControl') {
    const result=inspectGarage(garage); garage=result.state; extras.updateGarage(garage);
    if(result.event==='escape') { winGame('garage'); return; }
    if(result.event==='repaired') { milestone('garage');audio.pickup(); queueAutosave(); showToast('Машина подготовлена. Нажми E ещё раз, чтобы уехать.',6000); return; }
    const missing=missingGarageParts(garage).map(part=>`${part.name} (${part.hint})`).join(', ');
    showToast(`Для побега через гараж нужны: ${missing}. Подсказки записаны в дневник.`,7000); return;
  }
  if (it.kind === 'workshopClue') {
    workshop=readWorkshopClue(workshop); showToast(WORKSHOP_CLUE+' Подсказка сохранена в дневнике.',7000); return;
  }
  if (it.kind === 'workshopSwitch') {
    const result=pullWorkshopSwitch(workshop,it.color); workshop=result.state; extras.updateWorkshop(workshop);
    const messages={'need-clue':'Найди записку отца в мастерской, чтобы понять порядок.',wrong:'Неверный порядок. Механизм сброшен: начни с первого рычага.',correct:`Рычаг зафиксирован. Включено: ${workshop.progress} / 3.`,unlocked:'Механизм щёлкнул. Тайник мастерской открыт!',solved:'Все рычаги включены. Проверь тайник.',invalid:'Этот рычаг неисправен.'};
    audio.doorCreak(); showToast(messages[result.event],4500); return;
  }
  if (it.kind === 'workshopCache') {
    if(workshop.claimed && !detector.built && detector.parts.length===DETECTOR_PARTS.length){
      const built=assembleDetector(detector,true);detector=built.state;milestone('detector');audio.pickup();queueAutosave();updateDetectorStatus();
      showToast(`Детектор собран. ${keyLabel(bindings.detector)} — проверить сигнал на этом этаже за ${DETECTOR_COST}% заряда фонаря.`,7000);return;
    }
    const result=claimWorkshopReward(workshop); workshop=result.state; extras.updateWorkshop(workshop);
    const messages={locked:'Тайник заперт. Найди записку отца и включи три рычага.',claimed:'Тайник пуст. Улучшение фонаря уже установлено.',reward:'Найден регулятор фонаря: теперь заряд расходуется на 30% медленнее.'};
    if(result.event==='reward') { milestone('workshop');audio.pickup(); queueAutosave(); } else audio.doorCreak();
    showToast(messages[result.event],5500); return;
  }
  if(it.kind==='medicalSupply'){
    medicalKit=collectMedicalSupply(medicalKit,it.id);extras.updateMedicalSupplies(medicalKit);updateMedicalKitStatus();audio.pickup();queueAutosave();
    showToast(`Найдено: ${it.name}. ${it.type==='calm'?keyLabel(bindings.aidCalm):keyLabel(bindings.aidStamina)} — применить неподвижно.`,4500);return;
  }
  if(it.kind==='watchlight'){
    const result=disableWatchlight(watchlights,it.id,{powerOn,monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<6});watchlights=result.state;extras.updateWatchlights(watchlights,powerOn,stats.seconds);
    if(result.event==='disabled-now'){audio.pickup();queueAutosave();if(watchlights.disabled.length===WATCHLIGHTS.length)milestone('watchlights');}
    showToast({invalid:'Датчик недоступен.',disabled:'Датчик уже отключён.',power:'Для отключения датчика сначала восстанови питание.',danger:'Хранитель слишком близко, сначала оторвись.', 'disabled-now':`Датчик отключён: ${watchlights.disabled.length}/${WATCHLIGHTS.length}.`}[result.event],4500);return;
  }
  if(it.kind==='smokePart'){
    smokeDevice=collectSmokePart(smokeDevice,it.id);extras.updateSmokeParts(smokeDevice);audio.pickup();queueAutosave();
    showToast(`Найдено: ${it.name}. Деталей ${smokeDevice.parts.length}/${SMOKE_PARTS.length}; стол в лечебнице.`,5000);return;
  }
  if(it.kind==='smokeBench'){
    const result=craftSmokeDevice(smokeDevice,{monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<6});smokeDevice=result.state;updateSmokeStatus();
    if(result.event==='crafted'){milestone('smokeDevice');audio.pickup();queueAutosave();}
    showToast({already:'Дымовая завеса уже собрана.',danger:'Хранитель слишком близко, сначала оторвись.',missing:`Найдено деталей ${smokeDevice.parts.length}/${SMOKE_PARTS.length}.`,crafted:`Дымовая завеса собрана. ${keyLabel(bindings.smoke)} — выпустить один раз. Дым не заглушает звуки.`}[result.event],5500);return;
  }
  if(it.kind==='maskPart'||it.kind==='maskSpare'){
    gasMask=collectMaskItem(gasMask,it.id);extras.updateGasMask(gasMask);audio.pickup();queueAutosave();
    showToast(it.kind==='maskSpare'?'Запасной фильтр найден. Его можно установить на столе лечебницы после исчерпания первого.':`Найдено: ${it.name}. Деталей ${gasMask.parts.length}/${MASK_PARTS.length}; стол в лечебнице.`,5500);return;
  }
  if(it.kind==='maskBench'){
    const result=useMaskBench(gasMask,{monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<6});gasMask=result.state;updateGasMaskStatus();
    if(result.event==='built'){milestone('gasMask');audio.pickup();queueAutosave();}else if(result.event==='refilled'){audio.pickup();queueAutosave();}
    showToast({danger:'Хранитель слишком близко, сначала оторвись.',missing:`Нужны корпус и фильтр: найдено ${gasMask.parts.length}/${MASK_PARTS.length}.`,built:`Респиратор собран. ${keyLabel(bindings.mask)} — надеть или снять. Фильтр работает ${MASK_CAPACITY} игровых секунд в газу.`,ready:`Фильтр ещё работает: ${Math.ceil(gasMask.charge)} с.`,empty:'Фильтр пуст. Запасной находится в лечебнице.',refilled:`Запасной фильтр установлен: ${MASK_CAPACITY} игровых секунд в газу.`}[result.event],6000);return;
  }
  if(it.kind==='quarantine'){
    const result=useQuarantine(armedQuarantine,{seconds:stats.seconds,powerOn,clinic,medicalCase,serviceLift,monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<6});armedQuarantine=result.armed;
    if(result.event==='confirm'){audio.doorCreak();winGame('quarantine');return;}
    const messages={danger:'Хранитель слишком близко: пульт опасно использовать.',power:'Для карантина необходимо восстановить питание.',archive:'Сначала открой архив лечебницы.',history:'Сначала восстанови историю пациентки.',gas:'Сначала перекрой все три утечки лечебницы.',lift:'Сначала включи обе стороны служебного подъёмника.',invalid:'Пульт недоступен.',armed:`Это отдельная концовка: лечебница будет запечатана. Нажми ${keyLabel(bindings.interact)} ещё раз в течение ${QUARANTINE_CONFIRM_SECONDS} игровых секунд или отойди, чтобы отменить.`};
    showToast(messages[result.event],7500);return;
  }
  if(it.kind==='circuit'){
    const result=disableCircuit(circuits,it.id,{powerOn,seconds:stats.seconds});circuits=result.state;extras.updateCircuits(circuits,powerOn,stats.seconds);
    if(result.event==='disabled-now'){audio.doorCreak();queueAutosave();if(circuits.disabled.length===CIRCUITS.length)milestone('circuits');}
    showToast({invalid:'Кабель недоступен.',disabled:'Этот кабель уже отключён.',power:'Линия пока обесточена; вернись после восстановления питания.',danger:'Кабель трещит: дождись зелёного безопасного интервала.', 'disabled-now':`Кабель отключён: ${circuits.disabled.length}/${CIRCUITS.length}.`}[result.event],5500);return;
  }
  if(it.kind==='lift'){
    const wasReady=liftReady(serviceLift),result=useServiceLift(serviceLift,player.floor,{powerOn,monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<3});
    serviceLift=result.state;extras.updateServiceLift(serviceLift);
    if(result.event==='enabled'){
      noiseField.add({kind:'lift',floor:player.floor,x:it.pos.x,z:it.pos.z,life:LIFT_NOISE});monster.pathTimer=0;audio.pump();queueAutosave();
      if(!wasReady&&liftReady(serviceLift))milestone('serviceLift');
    }
    if(result.event==='travel'){
      player.floor=result.destination.floor;player.pos.set(result.destination.x,0,result.destination.z);player.yaw=0;
      doorAttack=null;$('barricade-status').classList.add('hidden');visitArea(player.floor);updateFloorVisibility();
      upperTimer=monster.floor!==player.floor?difficultyConfig(settings.difficulty).follow:-1;
      audio.doorCreak();updateObjective();updateTrackedGoal();showToast('Служебный подъёмник: '+AREA_NAMES[player.floor]+'. Хранитель может последовать позже.',5500);return;
    }
    showToast({invalid:'Подъёмник недоступен.',danger:'Хранитель слишком близко к подъёмнику.',power:'Для подъёмника нужно питание дома.',other:'Эта сторона включена. Найди и включи вторую сторону в лечебнице или во дворе.',enabled:liftReady(serviceLift)?'Обе стороны включены. Подъёмник готов: нажми ещё раз, чтобы ехать. Шум может привлечь Хранителя.':'Сторона подъёмника включена. Вторая сторона находится в лечебнице или во дворе; механизм шумит.'}[result.event],6500);return;
  }
  if(it.kind==='caseFragment'){
    medicalCase=collectCaseFragment(medicalCase,it.id);extras.updateMedicalCase(medicalCase);audio.pickup();queueAutosave();
    showToast(`${it.name}: ${it.text} Записано в дневник.`,8000);return;
  }
  if(it.kind==='caseReader'){
    const event=enterCaseReader(medicalCase,{monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<6});
    if(event!=='open'){showToast({solved:'История пациентки уже восстановлена.',danger:'Хранитель слишком близко: сначала оторвись.',missing:`Найди три записи: подвал, чердак и старый ход (${medicalCase.fragments.length}/3).`}[event],6000);return;}
    state=GameState.PAUSED;document.exitPointerLock?.();audio.stopHeartbeat();renderMedicalCase();showOnly('medical-case-screen');return;
  }
  if(it.kind==='echoPanel'){
    const result=useEchoPanel(echo,activeEcho,{monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<3});
    echo=result.state;activeEcho=result.active;updateEchoStatus();
    showToast({cancel:'Музыкальный раунд отменён. Пройденные раунды сохранены.',solved:'Музыкальный код уже восстановлен.',danger:'Хранитель слишком близко.',start:`Раунд ${echo.round+1}/3: слушай и смотри на названия нот, затем повтори их на трёх кнопках. Ошибка шумит.`}[result.event],6500);return;
  }
  if(it.kind==='echoButton'){
    const result=pressEcho(echo,activeEcho,it.index);echo=result.state;activeEcho=result.active;
    if(result.event==='correct'||result.event==='round'||result.event==='solved'||result.event==='wrong')audio.echoTone(it.index);
    if(result.event==='wrong'){
      noiseField.add({kind:'echo',floor:player.floor,x:player.pos.x,z:player.pos.z,life:ECHO_NOISE});monster.pathTimer=0;
    }
    if(result.event==='round'||result.event==='solved'){queueAutosave();if(result.event==='solved')milestone('echo');}
    updateEchoStatus();
    showToast({inactive:'Сначала запусти музыкальный код на пульте.',listen:'Дождись окончания последовательности.',invalid:'Нота недоступна.',correct:'Нота верна.',wrong:'Неверная нота шумит и может привлечь Хранителя. Последовательность повторится.',round:`Раунд пройден (${echo.round}/3). Вернись к пульту для следующего.`,solved:'Музыкальный код восстановлен: отдых перед следующим укрытием короче на 25%.'}[result.event],5000);return;
  }
  if(it.kind==='rescuePart'){
    rescue=collectRescuePart(rescue,it.id);extras.updateRescue(rescue);audio.pickup();queueAutosave();
    showToast(`${it.name}: найдено ${rescue.parts.length}/${RESCUE_PARTS.length}. Аварийный передатчик в лечебнице.`,6000);return;
  }
  if(it.kind==='rescueConsole'){
    const result=startRescueCall(rescue,activeRescue,{powerOn,archiveSolved:clinic.solved,monsterNear:monster.active&&monster.floor===player.floor&&player.pos.distanceTo(monster.pos)<3});
    rescue=result.state;activeRescue=result.active;
    if(result.event==='started'){
      noiseField.add({kind:'rescue',floor:RESCUE_CONSOLE.floor,x:RESCUE_CONSOLE.x,z:RESCUE_CONSOLE.z,life:RESCUE_SECONDS});
      monster.pathTimer=0;audio.pump();updateRescueStatus();
    }
    showToast({busy:'Передатчик ещё работает.',called:'Сигнал передан. Аварийный выход в дальней палате.',danger:'Хранитель слишком близко.',power:'Передатчику нужно питание дома.',archive:'Сначала открой архив лечебницы: в нём частота передатчика.',parts:'Найди катушку во дворе и микрофон в старом ходе.',started:`Сигнал передаётся ${RESCUE_SECONDS} игровых секунд. Можно уйти, но шум привлечёт Хранителя.`}[result.event],6500);return;
  }
  if(it.kind==='rescueDoor'){
    if(!rescue.called){showToast('Аварийный выход откроют снаружи после передачи сигнала. Найди передатчик.',6000);return;}
    winGame('rescue');return;
  }
  if(it.kind==='clinicNote'){
    clinic=readClinicNote(clinic,it.id);extras.updateClinic(clinic);audio.pickup();queueAutosave();
    showToast(`${it.text} Записано в дневник.`,9000);return;
  }
  if(it.kind==='clinicValve'){
    const before=clinic.closed.length;clinic=closeClinicValve(clinic,it.id);extras.updateClinic(clinic);
    if(clinic.closed.length>before){audio.doorCreak();queueAutosave();showToast(`Вентиль перекрыт. Утечек устранено: ${clinic.closed.length}/3.`,5000);}
    else showToast('Этот вентиль уже перекрыт.');return;
  }
  if(it.kind==='clinicDial'){
    if(clinic.solved){showToast('Архив открыт, диски больше не нужны.');return;}
    clinic=tuneClinicDial(clinic,it.index);extras.updateClinic(clinic);audio.creak();queueAutosave();
    showToast(`Диск ${it.index+1}: ${CLINIC_SYMBOLS[clinic.dials[it.index]]}. Подсказки — в найденных записях.`,4500);return;
  }
  if(it.kind==='clinicArchive'){
    const result=openClinicArchive(clinic);clinic=result.state;extras.updateClinic(clinic);
    if(result.event==='opened'){milestone('clinic');audio.pickup();queueAutosave();}
    showToast({notes:'Найди три врачебные записи: подсказки к дискам сохранены в дневнике.',wrong:'Диски настроены неверно. Перечитай записи.',opened:'Архив открыт: отец защищал семью, а не Хранителя. Его заметки помогают двигаться тише: дальность слышимости бега снижена на 20%.',solved:'Архив открыт. История и действие находки записаны в дневнике.'}[result.event],8000);return;
  }
  if (it.kind === 'memory') {
    seenMemories.add(it.id); extras.markMemories(seenMemories);
    showToast(`${it.spec.title}: ${it.spec.text} (${seenMemories.size}/${MEMENTOS.length})`,6500); return;
  }
  if (it.kind === 'stoneSupply' || it.kind === 'calmSupply') {
    const result=applySupply(it.kind,{stones:distractions,sanity:player.sanity},MAX_DISTRACTIONS);
    if (!result.used) { showToast(it.kind==='stoneSupply'?'Камней достаточно; оставь этот на потом.':'Сейчас ты достаточно спокоен. Фото останется здесь.'); return; }
    distractions=result.stones; player.sanity=result.sanity; collectedExtras.add(it.id);
    if(it.kind==='calmSupply'&&contract.id==='noAid'){contract=contractAction(contract,'aid');updateContractStatus();queueAutosave();}
    it.taken=true; it.group.visible=false; $('distraction-count').textContent=String(distractions);
    audio.pickup(); showToast(it.kind==='stoneSupply'?'Камень подобран. R — бросить.':'Семейное фото помогло собраться: рассудок +25.'); return;
  }
  if (it.kind === 'battery') {
    if (batteries >= batteryCapacity(nursery)) { showToast('Инвентарь полон. Используй батарейку клавишей B.'); return; }
    batteries=addBattery(batteries,batteryCapacity(nursery)); collectedExtras.add(it.id); it.taken=true; it.group.visible=false;
    $('battery-count').textContent=String(batteries); audio.pickup(); showToast('Батарейка найдена. B — использовать.'); return;
  }
  if (it.kind === 'recording') {
    collectedExtras.add(it.id); it.taken=true; it.group.visible=false; audio.pickup();
    showToast('Запись сестры найдена. Открой дневник клавишей J.',5000); return;
  }
  if (it.id === 'portal') {
    const p=it.portal;
    if (p.requiresOpen && !backDoorOpen) {
      backDoorOpen=true; it.label='Выйти во двор'; it.sign.rotation.y=Math.PI/2;
      audio.doorCreak(); showToast('Задняя дверь открыта. Нажми E ещё раз, чтобы выйти во двор.',4500); return;
    }
    player.floor=p.to; doorAttack=null; $('barricade-status').classList.add('hidden'); visitArea(player.floor); player.pos.set(p.destX,0,p.destZ); player.yaw=0;
    updateFloorVisibility(); upperTimer=monster.floor !== player.floor ? difficultyConfig(settings.difficulty).follow : -1;
    audio.doorCreak(); updateObjective();
    showToast(AREA_NAMES[player.floor] + '. Найди записи и батарейки; возвращайся через отмеченный выход.',5000);
    return;
  }
  if (it.id === 'hide') {
    const sameFloor = monster.floor === player.floor;
    const reason = canEnterHiding({cooldown:player.hideCooldown, monsterActive:monster.active, sameFloor,
      distance:player.pos.distanceTo(monster.pos), visible:sameFloor && hasLOS(player.pos,monster.pos)});
    if (reason === 'cooldown') { showToast('Перед новым укрытием отдышись.'); return; }
    if (reason === 'watched') { showToast('Он видит тебя! Сначала скройся за стеной.'); return; }
    setHiding(true); return;
  }
  if (it.id === 'door') {
    const door = it.door;
    if (wedges.doors.includes(world.doors.indexOf(door))) { showToast(`Дверь зафиксирована открытой. ${keyLabel(bindings.wedge)} — забрать клин.`); return; }
    if (barricades.doors.includes(world.doors.indexOf(door))) { showToast(`Дверь забаррикадирована. ${keyLabel(bindings.barricade)} — снять доску.`); return; }
    if (door.lock && !inventory.has(door.lock + 'Key')) { showToast(door.lock === 'blue' ? 'Синий замок. Ключ лежит на кухне.' : 'Красный замок. Ищи ключ в комнате напротив.', 4500); audio.doorCreak(); return; }
    if (door.open && (Math.hypot(player.pos.x - it.pos.x, player.pos.z - it.pos.z) < .8 || (monster.active && monster.floor === player.floor && Math.hypot(monster.pos.x - it.pos.x, monster.pos.z - it.pos.z) < .8))) {
      showToast('Отойди от двери, чтобы закрыть её.'); return;
    }
    door.open = !door.open;
    door.collider.disabled = door.open;
    navigationVersion++; monster.pathTimer = 0;
    updateObjective();
    door.hinge.rotation.y = door.baseAngle + (door.open ? Math.PI / 2 : 0);
    audio.doorCreak();
    return;
  }
  if (['blueKey','redKey','fuse','exitKey'].includes(it.id)) {
    it.taken = true; it.group.visible = false; inventory.add(it.id); milestone(it.id);audio.pickup();
    if (it.id === 'blueKey') { showToast('Синий ключ найден. Открой дверь в северное крыло.', 5500); scare('shadow'); }
    if (it.id === 'fuse') { showToast('Предохранитель найден. Вернись к щиту в прихожей.', 5500); scare('static'); }
    if (it.id === 'redKey') showToast('Красный ключ найден. Открой северный кабинет на этом этаже.', 5500);
    if (it.id === 'exitKey') { doorUnlocked = true; monster.enraged = true; showToast('Ключ от выхода найден! Вернись вниз к входной двери.', 5500); scare('face'); }
    updateObjective(); queueAutosave(); return;
  }
  if (it.id === 'breaker') {
    if (powerOn) { showToast('Электричество уже восстановлено. Иди к лестнице.'); return; }
    if (!inventory.has('fuse')) { showToast('Щиту нужен предохранитель. Он в библиотеке северного крыла.', 5000); return; }
    powerOn = true; milestone('power');audio.pickup(); showToast('Питание восстановлено. Поднимись по лестнице в прихожей.', 5500); scare('static'); updateObjective(); queueAutosave(); return;
  }
  if (it.id === 'stairs') {
    if (player.floor === 0 && !powerOn) { showToast('Лестница перекрыта решёткой. Восстанови питание в щите.', 5000); return; }
    player.floor = 1 - player.floor;
    visitArea(player.floor);updateFloorVisibility();
    player.pos.set(1.1, 0, player.floor ? 1.1 : 6.1);
    player.yaw = player.floor ? 0 : Math.PI;
    // The creature follows after a delay, in either direction. Returning
    // downstairs must not strand it upstairs for the remainder of the game.
    upperTimer = monster.floor !== player.floor ? difficultyConfig(settings.difficulty).follow : -1;
    if (player.floor === 1 && !triggeredScares.has('upstairs')) { triggeredScares.add('upstairs'); scare('shadow'); }
    audio.doorCreak(); updateObjective();
    showToast(player.floor ? 'Второй этаж. Сначала найди красный ключ в комнате слева.' : 'Первый этаж. Выход — в прихожей.', 5000); return;
  }
  if (it.pageIndex !== undefined) {
    world.pages[it.pageIndex].taken = true;
    // Keep the point light present (intensity 0) to avoid recompiling every shader on pickup.
    world.pages[it.pageIndex].paper.visible = false;
    world.pages[it.pageIndex].glow.intensity = 0;
    pagesTaken++;
    audio.pickup();
    showToast(story[it.pageIndex] + '  [J — дневник]', 8500);
    updateObjective();
  } else if (it.id === 'frontdoor') {
    if (doorUnlocked) winGame();
    else {
      showToast('Заперто. Ключ от выхода находится в кабинете на втором этаже.');
      audio.doorCreak();
    }
  }
}

// ---------- UI ----------
function showToast(text, ms = 3200) {
  const t = $('toast');
  t.textContent = text.replace(/\b([EFRCBIJM])(?=\s*[—\]])/g, (_,letter)=>keyLabel(bindings[Object.keys(DEFAULT_BINDINGS).find(k=>DEFAULT_BINDINGS[k]==='Key'+letter)]));
  t.textContent = t.textContent.replace(/клавишей ([BJ])/g, (_,letter)=>'клавишей '+keyLabel(bindings[letter==='B'?'battery':'journal']))
    .replace(/Нажми E/g,'Нажми '+keyLabel(bindings.interact)).replace(/дневнике J/g,'дневнике '+keyLabel(bindings.journal));
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), ms);
}

function showSoundCaption(text) {
  const el=$('sound-caption'); el.textContent=text; el.classList.remove('hidden');
  clearTimeout(el._timer); el._timer=setTimeout(()=>el.classList.add('hidden'),1700);
}
// Environment captions have their own channel so they cannot overwrite a
// potentially life-saving Guardian footstep caption. Concurrent sources coexist.
const ambientCaptions=new Map();
function clearAmbientCaptions(){
  for(const value of ambientCaptions.values())clearTimeout(value.timer);
  ambientCaptions.clear();$('environment-caption').textContent='';$('environment-caption').classList.add('hidden');
}
function showAmbientCaption(kind,text){
  if(!settings.soundCaptions)return;
  const old=ambientCaptions.get(kind);if(old)clearTimeout(old.timer);
  const redraw=()=>{const el=$('environment-caption');el.textContent=[...ambientCaptions.values()].map(x=>x.text).join('\n');el.classList.toggle('hidden',ambientCaptions.size===0);};
  const timer=setTimeout(()=>{ambientCaptions.delete(kind);redraw();},2000);
  ambientCaptions.set(kind,{text,timer});redraw();
}
function environmentSound(kind,source){
  const sound=environmentAcoustics(kind,source,player.pos,player.yaw,!hasLOS(source,player.pos));
  if(sound?.gain>0)showAmbientCaption(kind,sound.text);
  return sound;
}
function isPlayerInClinicGas(){return clinicGasAt(clinic,{floor:player.floor,position:player.pos,visible:hasLOS});}
function updateObjective() {
  let objective;
  if (!inventory.has('blueKey')) objective = '1. Найди синий ключ на кухонном столе.';
  else if (!inventory.has('fuse') && !world.doors.find(d => d.lock === 'blue').open) objective = `2. Иди в ванную через проход из кухни. Открой синюю дверь на дальней стене (${keyLabel(bindings.interact)}).`;
  else if (!inventory.has('fuse')) objective = '3. Иди прямо через синюю дверь, затем налево в библиотеку. Возьми предохранитель.';
  else if (!powerOn) objective = '3. Вернись в прихожую и вставь предохранитель в щит.';
  else if (!inventory.has('redKey')) objective = '4. Поднимись на второй этаж и найди красный ключ слева.';
  else if (!doorUnlocked) objective = '5. Открой северный кабинет красным ключом и возьми ключ от выхода.';
  else objective = '6. Вернись на первый этаж и открой входную дверь.';
  $('pages-count').textContent = `${AREA_NAMES[player.floor]}  ·  Записи: ${pagesTaken} / ${world.pages.length} (необязательно)`;
  $('objective-text').textContent = objective;
}
function scare(type) {
  if (triggeredScares.has(type)) return;
  triggeredScares.add(type);
  if (settings.scareLevel === 'off') return;
  const el = $('event-scare');
  el.textContent = type === 'shadow' ? 'ОН УЖЕ ЗДЕСЬ' : type === 'static' ? 'НЕ ОБОРАЧИВАЙСЯ' : 'Я ВИЖУ ТЕБЯ';
  el.dataset.kind = type; el.classList.remove('hidden'); audio.whisper();
  setTimeout(() => el.classList.add('hidden'), settings.scareLevel === 'high' ? 1300 : (type === 'face' ? 900 : 600));
}

function updateContractStatus(){
 const el=$('contract-status'),spec=CONTRACTS[contract.id];
 el.classList.toggle('hidden',contract.id==='none');
 el.textContent=contract.id==='none'?'':`ИСПЫТАНИЕ: ${spec.title} · ${contract.violations?'нарушено':'активно'}`;
}
function renderContracts(){
 let entries=[];try{entries=parseContractArchive(localStorage.getItem(CONTRACT_ARCHIVE_KEY));}catch{/* optional local storage */}
 const endings={front:'парадная дверь',garage:'гараж',secret:'старый ход',rescue:'аварийный выход',quarantine:'карантин'},difficulties={easy:'лёгкая',normal:'обычная',hard:'сложная'};
 $('contract-description').textContent=CONTRACTS[$('contract-choice').value]?.description||CONTRACTS.none.description;
 $('contract-records').textContent=entries.length?entries.map(e=>`${CONTRACTS[e.id].title}: ${formatContractDuration(e.seconds)} · ${endings[e.ending]} · ${difficulties[e.difficulty]}`).join(' | '):'Завершённых испытаний пока нет.';
}
$('contract-choice').addEventListener('change',renderContracts);
let contractClearExpected=null,contractClearArmed=false;
function cancelContractClear(){contractClearExpected=null;contractClearArmed=false;$('contract-clear-confirm').classList.add('hidden');$('contract-clear-cancel').classList.add('hidden');}
$('contract-clear').addEventListener('click',()=>{
 try{contractClearExpected=localStorage.getItem(CONTRACT_ARCHIVE_KEY);contractClearArmed=true;$('contract-clear-confirm').classList.remove('hidden');$('contract-clear-cancel').classList.remove('hidden');$('contract-clear-status').textContent='Удалить только локальные результаты испытаний? Сохранения и архив концовок не изменятся.';}
 catch{$('contract-clear-status').textContent='Хранилище недоступно.';}
});
$('contract-clear-cancel').addEventListener('click',()=>{cancelContractClear();$('contract-clear-status').textContent='Очистка отменена.';});
$('contract-clear-confirm').addEventListener('click',()=>{
 if(!contractClearArmed)return;
 const result=clearContractArchive(localStorage,contractClearExpected);cancelContractClear();renderContracts();
 $('contract-clear-status').textContent={cleared:'Результаты испытаний очищены; игровые сохранения не затронуты.',changed:'Данные изменились в другой вкладке. Проверь результаты и подтверди заново.',unavailable:'Хранилище недоступно.'}[result];
});

function show(id) { $(id).classList.remove('hidden'); }
function hide(id) { $(id).classList.add('hidden'); }
function showOnly(id) {
  ['menu', 'help', 'settings', 'journal', 'inventory-screen', 'map-screen', 'nursery-screen', 'stash-screen', 'medical-case-screen', 'credits', 'pause', 'death', 'win', 'ending-scene', 'ending-archive', 'achievement-screen', 'history-screen', 'loading'].forEach((x) => { if (x !== id) hide(x); });
  if (id) show(id);
}

function cancelActiveBenchmark(reason){
  if(!performanceTrial.running)return;
  performanceTrial.cancel();$('btn-benchmark-cancel').classList.add('hidden');$('benchmark-live').classList.add('hidden');
  $('benchmark-result').textContent=reason;
}
function startGame(seedOverride=null) {
  const selected=seedOverride===null?($('shuffle-enabled').checked?Number($('shuffle-seed').value):0):seedOverride;
  if(!validResourceSeed(selected)||(seedOverride===null&&$('shuffle-enabled').checked&&selected===0)){$('shuffle-status').textContent='Введи целый код от 1 до 2147483647.';return false;}
  resourceSeed=selected;extras.shuffleResources(resourceSeed);$('shuffle-status').textContent='';
  const mode=$('resource-mode');mode.classList.toggle('hidden',resourceSeed===0);mode.textContent=resourceSeed?`РЕСУРСЫ: раскладка ${resourceSeed} · три локации`:'';
  cancelActiveBenchmark('Измерение отменено: начато другое прохождение.');
  cancelContractClear();contract=newContract($('contract-choice').value);updateContractStatus();
  guardianTracks.clear();renderGuardianTracks();hideSearch=null;$('hide-search-status').classList.add('hidden');
  shelterSurvey=newShelterSurvey();shelterPartial=null;$('shelter-survey-status').classList.add('hidden');
  yardTrial=newYardTrial();extras.updateYardTrialObjects(yardTrial);refreshYardTrialStatus();
  guardianStudy=newGuardianStudy();studyPartial=null;$('guardian-study-status').classList.add('hidden');
  listening=newListening();activeListening=null;updateListeningStatus();
  armedQuarantine=null;floodNoiseElapsed=0;$('quarantine-status').classList.add('hidden');$('flood-status').classList.add('hidden');$('splash-status').classList.add('hidden');
  endingScene=null;world.frontDoor.rotation.y=0;extras.tunnelExit.group.rotation.y=0;extras.rescueDoor.group.rotation.y=0;extras.quarantineDoor.group.rotation.y=0;extras.garageCar.position.set(7,0,-11.5);
  sprintLatched=false; $('sprint-status').classList.add('hidden'); saveGuard.reset();
  playerNotes=newPlayerNotes();personalTasks=newPersonalTasks();updatePersonalTaskHud();signalPuzzle=newSignalPuzzle();extras.updateSignal(signalPuzzle);
  grounding=newGrounding();activeGrounding=null;updateGroundingStatus();
  clinic=newClinic();gasExposure=0;extras.updateClinic(clinic);
  circuits=newCircuits();extras.updateCircuits(circuits,false,0);$('circuit-status').classList.add('hidden');$('electric-noise').classList.add('hidden');
  serviceLift=newServiceLift();extras.updateServiceLift(serviceLift);$('lift-noise').classList.add('hidden');
  medicalKit=newMedicalKit();activeMedical=null;extras.updateMedicalSupplies(medicalKit);updateMedicalKitStatus();
  watchlights=newWatchlights();extras.updateWatchlights(watchlights,false,0);$('watch-status').classList.add('hidden');
  smokeDevice=newSmokeDevice();extras.updateSmokeParts(smokeDevice);updateSmokeStatus();
  gasMask=newGasMask();extras.updateGasMask(gasMask);updateGasMaskStatus();
  medicalCase=newMedicalCase();extras.updateMedicalCase(medicalCase);$('medical-case-noise').classList.add('hidden');
  echo=newEcho();activeEcho=null;updateEchoStatus();
  rescue=newRescue();activeRescue=null;extras.updateRescue(rescue);updateRescueStatus();
  recharger=newRecharger();activeRecharge=null;updateRechargerStatus();
  motionAlarms=newMotionAlarms();updateMotionAlarms();wedges=newWedges();updateWedges();
  stashes=newStashes();currentStash=null;
  clockDecoy=newClockDecoy();activeClock=null;extras.updateClockDecoy(clockDecoy);updateClockStatus();
  workLights=newWorkLights();areaLit=false;extras.updateWorkLights(workLights);$('work-light-status').classList.add('hidden');$('lamp-noise-status').classList.add('hidden');
  chalkMarks=newChalkMarks();
  detector=newDetector();extras.updateDetector(detector);updateDetectorStatus();dynamos=newDynamos();extras.updateDynamos(dynamos);locket=newLocket();extras.updateLocket(locket);
  tunnelDripTimer=2; tunnelNotes=[];extras.updateTunnelNotes(tunnelNotes); wires=newWires();extras.updateWires(wires);$('alarm-status').classList.add('hidden');$('dynamo-status').classList.add('hidden');
  nursery=newNursery();extras.updateNursery(nursery);$('battery-capacity').textContent=String(batteryCapacity(nursery));
  flashDevice=newFlashDevice(); updateFlashDevice(); autosavePending=0; autosaveElapsed=0; stats=newRunStats();chronicle=newChronicle(); mapPins=newMapPins(); itinerary=newItinerary(); barricades=newBarricades(); doorAttack=null; updateBarricades(); exploration=newExploration(); lastExplorationCell=''; $('map-goal').value='main'; traps=newTrapState(); extras.updateTraps(traps); secret=newSecretState(); extras.updateSecret(secret); $('autosave-status').textContent='';
  restoreArmed=false; clearTimeout(restoreTimer); $('restore-status').textContent=''; refreshContinueButton();
  audio.init();
  audio.resume();
  // сброс
  player.pos.set(0, 0, 6.2); player.floor = 0; updateFloorVisibility();
  player.yaw = 0; player.pitch = 0;
  player.stamina = 100; player.sanity = 100; player.battery = 100;
  player.flashlightOn = contract.id!=='noLight'; player.crouch = false; player.hidden = false; player.peeking=false; $('hiding-mask').classList.remove('peeking'); player.breath = HIDE_DURATION; player.hideCooldown = 0;
  $('snare-status').classList.add('hidden'); $('barricade-status').classList.add('hidden');
  $('hiding-mask').classList.add('hidden'); $('hiding-status').classList.add('hidden'); $('crosshair').classList.remove('hidden');
  Object.keys(keys).forEach(k => { keys[k] = false; });
  awakenTimer = difficultyConfig(settings.difficulty).awaken; upperTimer = -1; backDoorOpen=false; resetBackDoor(); batteries=0; collectedExtras=new Set(); workshop=newWorkshopState(); extras.updateWorkshop(workshop); attic=newAtticState(); extras.updateAttic(attic); pump=newPumpState(); extras.updatePump(pump); garage=newGarageState(); extras.updateGarage(garage); usedRadios=new Set(); extras.updateRadios(usedRadios); seenMemories=new Set(); extras.markMemories(seenMemories); $('battery-count').textContent='0'; extras.pickups.forEach(item=>{item.taken=false;item.group.visible=true;}); distractions = MAX_DISTRACTIONS; distractionCooldown = 0; noiseField.clear(); projectile = null; footsteps={cue:null,cooldown:0}; investigatedSignal=null; stone.visible = false; $('distraction-count').textContent = String(distractions); inventory = new Set(); powerOn = false; triggeredScares.clear();
  world.questItems.forEach(item => { item.taken = false; item.group.visible = true; });
  world.doors.forEach(d => { d.open = false; d.collider.disabled = false; d.hinge.rotation.y = d.baseAngle; });
  pagesTaken = 0; doorUnlocked = false;
  monster.pos.set(8, 0, 6.5);
  monster.active = false; monster.floor = 0; monster.mode = 'dormant'; monster.enraged = false;
  resetAwareness(monster); monster.waypointIdx = 0; monster.loseTimer = 0; monster.chaseTime = 0; monster.graceTimer = 0; monster.stunTimer=0; monster.path = []; monster.pathTimer = 0;
  navigationVersion++;
  world.pages.forEach((p) => { p.taken = false; p.paper.visible = true; p.glow.intensity = 1.2; });
  world.monster.visible = false;
  if (world.monster.userData.sketchfab) world.monster.userData.sketchfab.visible = false;
  state = GameState.PLAYING;
  showOnly(null);
  show('hud');
  updateObjective(); updateTrackedGoal();
  requestLook();
  showToast('Найди синий ключ на кухне. M — план, J — дневник.', 6000);
}

function pauseGame() {
  if (state !== GameState.PLAYING) return;
  performanceTrial.suspend();
  player.peeking=false;$('hiding-mask').classList.remove('peeking');
  sprintLatched=false; $('sprint-status').classList.add('hidden');
  state = GameState.PAUSED;
  Object.keys(keys).forEach(k => { keys[k] = false; });
  $('save-status').textContent = '';
  show('pause');
  audio.stopHeartbeat();
}

function resumeGame() {
  studyPartial=null;$('guardian-study-status').classList.add('hidden');
  sprintLatched=false; $('sprint-status').classList.add('hidden'); saveGuard.reset();
  Object.keys(keys).forEach(k => { keys[k] = false; });
  state = GameState.PLAYING;
  hide('pause');
  requestLook();
}

function die(reason) {
  if (state !== GameState.PLAYING) return;
  cancelActiveBenchmark('Измерение прервано завершением прохождения.');
  state = GameState.DEAD;
  document.exitPointerLock?.();
  audio.stopHeartbeat();
  $('death-text').textContent = reason;
  const manual=getCheckpoint(), automatic=getAutosave();
  $('btn-death-save').classList.toggle('hidden',!manual); $('btn-death-auto').classList.toggle('hidden',!automatic);
  const describe=(name,snapshot)=>snapshot?`${name}: ${AREA_NAMES[snapshot.player.floor]}${snapshot.savedAt?' · '+new Date(snapshot.savedAt).toLocaleString('ru-RU'):''}`:null;
  $('death-save-summary').textContent=[describe('Авто',automatic),describe('Ручное',manual)].filter(Boolean).join(' | ') || 'В выбранном слоте пока нет сохранений.';
  showOnly('death');
  hide('hud');
}

function finishEnding(){
  if(state!==GameState.ENDING)return;
  endingScene=null;state=GameState.WIN;audio.winSting();showOnly('win');
}
function applyEndingFrame(frame){
  camera.position.set(...frame.camera);camera.lookAt(...frame.target);
  if(frame.type==='front')world.frontDoor.rotation.y=frame.door;
  if(frame.type==='secret')extras.tunnelExit.group.rotation.y=frame.door;
  if(frame.type==='rescue')extras.rescueDoor.group.rotation.y=frame.door;
  if(frame.type==='quarantine')extras.quarantineDoor.group.rotation.y=frame.door;
  if(frame.car)extras.garageCar.position.set(frame.car[0],0,frame.car[1]);
  if($('ending-caption').textContent!==frame.caption)$('ending-caption').textContent=frame.caption;
}
function winGame(ending='front') {
  if (state !== GameState.PLAYING) return;
  cancelActiveBenchmark('Измерение прервано завершением прохождения.');
  state = GameState.ENDING;
  awardAchievement('ending');
  let archiveResult;
  try { archiveResult=recordEnding(localStorage,unlockedEndings,ending); } catch { archiveResult=recordEnding(null,unlockedEndings,ending); }
  unlockedEndings=archiveResult.unlocked;
  $('win-archive-status').textContent=archiveResult.persisted?'Концовка добавлена в архив на этом устройстве.':'Архив недоступен: концовка сохранена только до закрытия игры.';
  document.exitPointerLock?.();audio.stopHeartbeat();
  $('win-stats').textContent=formatRunStats(stats);
  const contractOutcome=contractResult(contract);
  const historyEntry=makeHistoryEntry({ending,difficulty:settings.difficulty,stats,contract,outcome:contractOutcome,resourceSeed});
  let historyResult;try{historyResult=recordRunHistory(localStorage,runHistory,historyEntry,pendingRuns);}catch{historyResult=recordRunHistory(null,runHistory,historyEntry,pendingRuns);}
  runHistory=historyResult.entries;pendingRuns=historyResult.pending;$('win-history-status').textContent=!historyEntry?'Результат не добавлен в историю: данные статистики некорректны.':historyResult.persisted?'Результат добавлен в локальную историю прохождений.':'История недоступна в хранилище: результат остаётся только в этом сеансе.';
  if(contractOutcome==='success'){
    awardAchievement('contract');
    let result;try{result=recordContract(localStorage,contract,stats.seconds,ending,settings.difficulty);}catch{result=recordContract(null,contract,stats.seconds,ending,settings.difficulty);}
    $('win-contract').textContent=`Испытание «${CONTRACTS[contract.id].title}» выполнено. `+(result.persisted?'Результат записан на этом устройстве.':'Локальное хранилище недоступно.');
  }else $('win-contract').textContent=contractOutcome==='failed'?`Испытание «${CONTRACTS[contract.id].title}» не выполнено; нарушений: ${contract.violations}.`:'';
  renderContracts();
  $('win-text').textContent=ending==='quarantine' ? 'Ты запечатал лечебницу и поднялся на подъёмнике с записями пациентки. Дом больше не зовёт тебя, но на последней странице сестра предупреждает: тишина не означает, что Хранитель исчез.' : ending==='rescue' ? 'Ты открыл аварийную дверь. За ней услышали сигнал и ждали помощи, но в приёмнике ещё звучит голос сестры: «Это не я ответила тебе».' : ending==='garage' ? 'Двигатель ожил. Ты выехал через гараж и оставил дом позади. На пассажирском сиденье лежит кассета сестры — ты не помнишь, чтобы клал её туда.' : ending==='secret' ? 'Ты пролез через старый ход и выбрался за оградой. В мокрой земле видны следы сестры — они уходят к лесу, но рядом с ними тянется ещё одна цепочка следов.' : 'Рассвет. Дом остался позади. Но в кармане — последняя страница, которой там быть не должно…';
  hide('hud');world.monster.visible=false;viewTorch.visible=false;flashlight.intensity=0;
  if(!settings.endingScenes || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){finishEnding();return;}
  endingScene={ending,start:performance.now()};applyEndingFrame(endingFrame(ending,0));
  showOnly('ending-scene');$('btn-skip-ending').focus({preventScroll:true});audio.doorCreak();
}
$('btn-skip-ending').addEventListener('click',finishEnding);

function jumpscare() {
  if (state !== GameState.PLAYING) return;
  if (settings.scareLevel === 'off') { die('Он нашёл тебя.'); return; }
  state = GameState.DEAD;
  const j = $('jumpscare');
  j.style.opacity = '1';
  audio.jumpscare();
  $('damage-flash').style.opacity = '1';
  setTimeout(() => {
    j.style.opacity = '0';
    $('damage-flash').style.opacity = '0';
    state = GameState.PLAYING;
    die('Он был слишком близко. Его лицо — последнее, что ты увидел.');
  }, settings.scareLevel === 'high' ? 1300 : 900);
}

let activeSlot = 1, restoreArmed = false, restoreTimer = null;
const saveGuard=new OverwriteGuard(), restoreGuard=new OverwriteGuard();
try { const slot=Number(localStorage.getItem('horrror-active-slot')); if (Number.isInteger(slot) && slot>=1 && slot<=3) activeSlot=slot; } catch { /* storage optional */ }
function getCheckpoint(slot=activeSlot) {
  try { return parseCheckpoint(localStorage.getItem(slotKey(slot)), world.doors.length, world.pages.length); }
  catch { return null; }
}
function getAutosave() {
  try { return parseCheckpoint(localStorage.getItem(autoSaveKey(activeSlot)),world.doors.length,world.pages.length); } catch { return null; }
}
function getBackup() {
  try { return parseCheckpoint(localStorage.getItem(backupKey(activeSlot)),world.doors.length,world.pages.length); } catch { return null; }
}
function refreshContinueButton() {
  const saved=getCheckpoint();
  for(const [id,key] of [['overview-manual',slotKey(activeSlot)],['overview-auto',autoSaveKey(activeSlot)],['overview-backup',backupKey(activeSlot)]]){
    try {$(id).textContent=checkpointOverview(localStorage.getItem(key),raw=>parseCheckpoint(raw,world.doors.length,world.pages.length),AREA_NAMES);}
    catch {$(id).textContent='Локальное хранилище недоступно';}
  }
  const restore=$('btn-restore-backup'); restore.classList.toggle('hidden',!getBackup());
  restore.textContent=restoreArmed?'Подтвердить восстановление':'Восстановить предыдущую версию';
  $('btn-continue').classList.toggle('hidden', !saved);
  $('btn-export-save').classList.toggle('hidden',!saved);
  $('btn-autosave').classList.toggle('hidden',!getAutosave());
  const detail=saved ? `${AREA_NAMES[saved.player.floor]} · ${saved.pages.filter(Boolean).length} страниц` + (saved.savedAt ? ` · ${new Date(saved.savedAt).toLocaleString('ru-RU')}` : '') : 'Нет доступного сохранения';
  $('slot-summary').textContent=detail;
  $('pause-slot-summary').textContent=saved ? `В слоте уже есть сохранение: ${detail}. Кнопка «Сохранить» перезапишет его.` : 'Слот пуст. Сохранение будет создано здесь.';
  for (const id of ['menu-slot','pause-slot']) $(id).value=String(activeSlot);
}
function setSlot(slot) {
  if (!Number.isInteger(slot) || slot<1 || slot>3) return;
  clearTransfer(); saveGuard.reset(); activeSlot=slot; restoreArmed=false; clearTimeout(restoreTimer); $('restore-status').textContent='';
  try { localStorage.setItem('horrror-active-slot',String(slot)); } catch { /* storage optional */ }
  $('save-status').textContent=''; refreshContinueButton();
}
for (const id of ['menu-slot','pause-slot']) $(id).addEventListener('change',e=>setSlot(Number(e.target.value)));
let transfer=null, transferToken=0;
function clearTransfer() {
  transfer=null; transferToken++; $('import-save-file').value=''; $('btn-import-save').disabled=true;
  $('btn-import-save').textContent='Импортировать'; $('transfer-status').textContent='';
}
const validateTransfer=raw=>parseCheckpoint(raw,world.doors.length,world.pages.length);
$('btn-export-save').addEventListener('click',()=>{
  try {
    const snapshot=getCheckpoint(); if(!snapshot) throw new Error('missing');
    const blob=new Blob([encodeTransfer(snapshot,validateTransfer)],{type:'application/json'});
    const url=URL.createObjectURL(blob), link=document.createElement('a'); link.href=url; link.download=`HORRROR-slot-${activeSlot}.json`;
    document.body.append(link); link.click(); link.remove(); setTimeout(()=>URL.revokeObjectURL(url),1000);
    $('transfer-status').textContent=`Слот ${activeSlot} экспортирован. Автосохранения и настройки не включены.`;
  } catch { $('transfer-status').textContent='Не удалось экспортировать сохранение.'; }
});
$('import-save-file').addEventListener('change',async e=>{
  const file=e.target.files?.[0], token=++transferToken, slot=activeSlot;
  transfer=null; $('btn-import-save').disabled=true; $('btn-import-save').textContent='Импортировать';
  if(!file) { $('transfer-status').textContent=''; return; }
  if(file.size>TRANSFER_MAX_BYTES){$('transfer-status').textContent='Файл слишком большой.'; return;}
  try {
    const raw=decodeTransfer(await file.text(),validateTransfer);
    if(token!==transferToken || activeSlot!==slot) return;
    if(!raw) { $('transfer-status').textContent='Файл повреждён или несовместим.'; return; }
    const data=JSON.parse(raw);
    transfer={raw,slot,confirmed:false,prior:null}; $('btn-import-save').disabled=false;
    $('transfer-status').textContent=`Готово к импорту в слот ${slot}: ${AREA_NAMES[data.player.floor]}, страниц ${data.pages.filter(Boolean).length}.`;
  } catch { if(token===transferToken) $('transfer-status').textContent='Не удалось прочитать файл.'; }
});
$('btn-import-save').addEventListener('click',()=>{
  if(!transfer || transfer.slot!==activeSlot) { clearTransfer(); return; }
  try {
    const prior=localStorage.getItem(slotKey(activeSlot));
    if(prior && (!transfer.confirmed || transfer.prior!==prior)) {
      transfer.confirmed=true; transfer.prior=prior; $('btn-import-save').textContent='Подтвердить замену';
      $('transfer-status').textContent=`Слот ${activeSlot} будет заменён. Нажми ещё раз для подтверждения.`; return;
    }
    writeWithBackup(localStorage,activeSlot,transfer.raw,validateTransfer);
    const slot=activeSlot; clearTransfer(); refreshContinueButton();
    $('transfer-status').textContent=`Сохранение импортировано в слот ${slot}.`;
  } catch { $('transfer-status').textContent='Не удалось импортировать сохранение; проверь доступность хранилища.'; }
});
function createCheckpoint() {
  return {
    version:1, savedAt:Date.now(),
    player:{x:player.pos.x,z:player.pos.z,floor:player.floor,yaw:player.yaw,pitch:player.pitch,
      stamina:player.stamina,sanity:player.sanity,battery:player.battery,flashlightOn:player.flashlightOn,crouch:player.crouch},
    monster:{x:monster.pos.x,z:monster.pos.z,floor:monster.floor,active:monster.active,enraged:monster.enraged},
    inventory:[...inventory], powerOn, doors:world.doors.map(d=>d.open), pages:world.pages.map(p=>p.taken),
    scared:[...triggeredScares], distractions, batteries, resourceSeed, backDoorOpen, contract, listening, guardianStudy, shelterSurvey, yardTrial, gasMask, smokeDevice, watchlights, medicalKit, circuits, serviceLift, clinic, rescue, echo, medicalCase, workshop, attic, pump, garage, stats, chronicle, mapPins, itinerary, chalkMarks, traps, secret, tunnelNotes, wires, barricades, wedges, motionAlarms, recharger, flashDevice, nursery, detector, dynamos, workLights, clockDecoy, stashes, grounding, locket, signalPuzzle, playerNotes, personalTasks, exploration, mapGoal:$('map-goal').value, usedRadios:[...usedRadios], seenMemories:[...seenMemories], collectedExtras:[...collectedExtras], difficulty:settings.difficulty, awakenTimer:Math.max(-1,awakenTimer), upperTimer:Math.max(-1,upperTimer),
  };
}
function queueAutosave() { autosavePending=activeSlot; $('autosave-status').textContent='Автосохранение ожидает безопасного момента…'; }
function attemptAutosave() {
  if(!autosavePending || activeMedical || activeListening || activeEcho || activeRescue || activeRecharge || activeGrounding || activeClock || doorAttack || monster.stunTimer>0 || !autosaveSafe({playing:state===GameState.PLAYING,hidden:player.hidden,projectile:!!projectile,
    radio:isPlayerInClinicGas() || circuitContact(circuits,{floor:player.floor,position:player.pos,powerOn}) || noiseField.has('medical','watch','splash','electric','lift','case','echo','rescue','gas','radio','wire','dynamo','signal','lamp','clock','charger'),monsterActive:monster.active,sameFloor:monster.floor===player.floor,
    monsterMode:monster.mode,distance:player.pos.distanceTo(monster.pos)})) return;
  const slot=autosavePending; autosavePending=0; autosaveElapsed=0;
  try {
    const raw=JSON.stringify(createCheckpoint());
    if(!parseCheckpoint(raw,world.doors.length,world.pages.length)) throw Error('invalid');
    localStorage.setItem(autoSaveKey(slot),raw);
    $('autosave-status').textContent=`Автосохранение выполнено: слот ${slot}`; refreshContinueButton();
  } catch { $('autosave-status').textContent='Автосохранение недоступно'; }
}
function saveCheckpoint() {
  if (state !== GameState.PAUSED) return;
  if (player.hidden) { $('save-status').textContent = 'Перед сохранением выйди из укрытия.'; return; }
  if (activeMedical || noiseField.has('medical')) { $('save-status').textContent='Закончи или прерви применение ампулы и дождись тишины.'; return; }
  if (activeListening) { $('save-status').textContent='Закончи или прерви прислушивание перед сохранением.'; return; }
  if (projectile) { $('save-status').textContent = 'Подожди, пока камень упадёт.'; return; }
  if (activeEcho || noiseField.has('echo')) { $('save-status').textContent='Закончи или отмени музыкальный раунд и дождись тишины.'; return; }
  if (activeRescue || noiseField.has('rescue')) { $('save-status').textContent='Дождись окончания аварийного сигнала.'; return; }
  if (isPlayerInClinicGas() || noiseField.has('gas')) { $('save-status').textContent='Сначала отойди от утечки и дождись, пока затихнет кашель.'; return; }
  if (activeRecharge || noiseField.has('charger')) { $('save-status').textContent='Дождись окончания зарядки и шума зарядной станции.'; return; }
  if (activeGrounding) { $('save-status').textContent='Дождись окончания упражнения или прерви его движением.'; return; }
  if (activeClock || noiseField.has('clock')) { $('save-status').textContent = 'Подожди, пока будильник не закончит звонить, или забери его до звонка.'; return; }
  if (doorAttack) { $('save-status').textContent = 'Подожди, пока Хранитель закончит ломать баррикаду.'; return; }
  if (monster.stunTimer>0) { $('save-status').textContent = 'Подожди, пока ловушка перестанет действовать.'; return; }
  if (noiseField.has('radio')) { $('save-status').textContent = 'Подожди, пока радио перестанет звучать.'; return; }
  if (noiseField.has('wire')) { $('save-status').textContent = 'Подожди, пока звонок растяжки не затихнет.'; return; }
  if (noiseField.has('dynamo')) { $('save-status').textContent = 'Подожди, пока генератор не затихнет.'; return; }
  if (circuitContact(circuits,{floor:player.floor,position:player.pos,powerOn})) { $('save-status').textContent = 'Отойди от повреждённого кабеля перед сохранением.'; return; }
  if (noiseField.has('watch')) { $('save-status').textContent = 'Подожди, пока сигнал датчика не затихнет.'; return; }
  if (noiseField.has('splash')) { $('save-status').textContent = 'Подожди, пока плеск воды не затихнет.'; return; }
  if (noiseField.has('electric')) { $('save-status').textContent = 'Подожди, пока электрический разряд не затихнет.'; return; }
  if (noiseField.has('lift')) { $('save-status').textContent = 'Подожди, пока механизм подъёмника не затихнет.'; return; }
  if (noiseField.has('case')) { $('save-status').textContent = 'Подожди, пока аппарат истории пациентки не затихнет.'; return; }
  if (noiseField.has('signal')) { $('save-status').textContent = 'Подожди, пока помехи приёмника не затихнут.'; return; }
  if (noiseField.has('lamp')) { $('save-status').textContent = 'Подожди, пока реле лампы не затихнет.'; return; }
  if (monsterSaveDanger({monsterActive:monster.active,sameFloor:monster.floor===player.floor,monsterMode:monster.mode,distance:player.pos.distanceTo(monster.pos)})) { $('save-status').textContent='Хранитель слишком близко или ищет тебя. Оторвись от него и дождись безопасного момента для сохранения.'; return; }
  const snapshot=createCheckpoint();
  try {
    if(settings.confirmSave && !saveGuard.confirm(activeSlot,localStorage.getItem(slotKey(activeSlot)))) {
      $('save-status').textContent=`Слот ${activeSlot} будет перезаписан. Нажми «Сохранить» ещё раз в течение 10 секунд.`; return;
    }
    if (!parseCheckpoint(JSON.stringify(snapshot),world.doors.length,world.pages.length)) throw new Error('invalid checkpoint');
    writeWithBackup(localStorage,activeSlot,JSON.stringify(snapshot), raw=>parseCheckpoint(raw,world.doors.length,world.pages.length));
    restoreArmed=false; saveGuard.reset();
    $('save-status').textContent = 'Игра сохранена на этом устройстве.';
    refreshContinueButton();
  } catch { $('save-status').textContent = 'Не удалось сохранить: локальное хранилище недоступно.'; }
}
function continueCheckpoint(saved) {
  if (!saved) { refreshContinueButton(); return; }
  startGame(saved.resourceSeed ?? 0);
  const p=saved.player, m=saved.monster;
  guardianTracks.clear();renderGuardianTracks();
  player.pos.set(p.x,0,p.z); player.floor=p.floor; player.yaw=p.yaw; player.pitch=p.pitch;
  player.stamina=p.stamina; player.sanity=p.sanity; player.battery=p.battery;
  player.flashlightOn=p.flashlightOn; player.crouch=p.crouch;
  inventory=new Set(saved.inventory); powerOn=saved.powerOn;
  backDoorOpen=saved.backDoorOpen ?? false; resetBackDoor();
  usedRadios=new Set(saved.usedRadios ?? []); extras.updateRadios(usedRadios);
  garage=saved.garage ?? newGarageState(); extras.updateGarage(garage);
  workshop=saved.workshop ?? newWorkshopState(); extras.updateWorkshop(workshop);
  barricades=saved.barricades ?? newBarricades(); doorAttack=null; updateBarricades();
  flashDevice=saved.flashDevice ?? newFlashDevice(); updateFlashDevice();
  detector=saved.detector ?? newDetector();extras.updateDetector(detector);updateDetectorStatus();
  locket=saved.locket ?? newLocket();extras.updateLocket(locket);
  playerNotes=normalizePlayerNotes(saved.playerNotes);personalTasks=saved.personalTasks ?? newPersonalTasks();updatePersonalTaskHud();
  chalkMarks=saved.chalkMarks ?? newChalkMarks();
  signalPuzzle=saved.signalPuzzle ?? newSignalPuzzle();extras.updateSignal(signalPuzzle);
  grounding=saved.grounding ?? newGrounding();activeGrounding=null;updateGroundingStatus();
  stashes=saved.stashes ?? newStashes();currentStash=null;
  clockDecoy=saved.clockDecoy ?? newClockDecoy();activeClock=null;extras.updateClockDecoy(clockDecoy);updateClockStatus();
  workLights=saved.workLights ?? newWorkLights();areaLit=false;extras.updateWorkLights(workLights);$('work-light-status').classList.add('hidden');$('lamp-noise-status').classList.add('hidden');
  dynamos=saved.dynamos ?? newDynamos();extras.updateDynamos(dynamos);$('dynamo-status').classList.add('hidden');
  nursery=saved.nursery ?? newNursery(); extras.updateNursery(nursery); $('battery-capacity').textContent=String(batteryCapacity(nursery));
  exploration=normalizeExploration(saved.exploration); lastExplorationCell='';
  $('map-goal').value=saved.mapGoal ?? 'main';
  secret=saved.secret ?? newSecretState(); extras.updateSecret(secret);
  tunnelNotes=saved.tunnelNotes ?? []; extras.updateTunnelNotes(tunnelNotes);
  wires=saved.wires ?? newWires();extras.updateWires(wires);$('alarm-status').classList.add('hidden');
  traps=saved.traps ?? newTrapState(); extras.updateTraps(traps);
  mapPins=normalizeMapPins(saved.mapPins);itinerary=saved.itinerary ?? newItinerary();
  stats=saved.stats ?? newRunStats(); chronicle=saved.chronicle ?? newChronicle(); contract=saved.contract ?? newContract();updateContractStatus(); visitFloor(stats,p.floor);
  yardTrial=saved.yardTrial ?? newYardTrial();extras.updateYardTrialObjects(yardTrial);refreshYardTrialStatus();
  pump=saved.pump ?? newPumpState(); extras.updatePump(pump);
  attic=saved.attic ?? newAtticState(); extras.updateAttic(attic); player.breath=maxHideBreath();
  seenMemories=new Set(saved.seenMemories ?? []); extras.markMemories(seenMemories);
  batteries=saved.batteries ?? 0; collectedExtras=new Set(saved.collectedExtras ?? []);
  extras.pickups.forEach(item=>{item.taken=collectedExtras.has(item.id); item.group.visible=!item.taken;});
  $('battery-count').textContent=String(batteries);
  if (saved.difficulty) { settings.difficulty=saved.difficulty; applySettings(); }
  distractions=saved.distractions ?? MAX_DISTRACTIONS; distractionCooldown=0; noiseField.clear(); projectile=null; footsteps={cue:null,cooldown:0}; investigatedSignal=null; stone.visible=false; $('distraction-count').textContent=String(distractions);
  doorUnlocked=inventory.has('exitKey');
  awakenTimer=saved.awakenTimer; upperTimer=saved.upperTimer;
  triggeredScares.clear(); saved.scared.forEach(type=>triggeredScares.add(type));
  clinic=saved.clinic ?? newClinic();gasExposure=0;extras.updateClinic(clinic);
  shelterSurvey=saved.shelterSurvey ?? newShelterSurvey();shelterPartial=null;player.breath=maxHideBreath();$('shelter-survey-status').classList.add('hidden');
  guardianStudy=saved.guardianStudy ?? newGuardianStudy();studyPartial=null;$('guardian-study-status').classList.add('hidden');
  listening=saved.listening ?? newListening();activeListening=null;updateListeningStatus();
  floodNoiseElapsed=0;$('flood-status').classList.add('hidden');$('splash-status').classList.add('hidden');
  circuits=saved.circuits ?? newCircuits();extras.updateCircuits(circuits,powerOn,stats.seconds);$('circuit-status').classList.add('hidden');$('electric-noise').classList.add('hidden');
  serviceLift=saved.serviceLift ?? newServiceLift();extras.updateServiceLift(serviceLift);$('lift-noise').classList.add('hidden');
  medicalKit=saved.medicalKit ?? newMedicalKit();activeMedical=null;extras.updateMedicalSupplies(medicalKit);updateMedicalKitStatus();
  watchlights=saved.watchlights ?? newWatchlights();extras.updateWatchlights(watchlights,powerOn,stats.seconds);$('watch-status').classList.add('hidden');
  smokeDevice=saved.smokeDevice ?? newSmokeDevice();extras.updateSmokeParts(smokeDevice);updateSmokeStatus();
  gasMask=saved.gasMask ?? newGasMask();extras.updateGasMask(gasMask);updateGasMaskStatus();
  medicalCase=saved.medicalCase ?? newMedicalCase();extras.updateMedicalCase(medicalCase);$('medical-case-noise').classList.add('hidden');
  echo=saved.echo ?? newEcho();activeEcho=null;updateEchoStatus();
  rescue=saved.rescue ?? newRescue();activeRescue=null;extras.updateRescue(rescue);updateRescueStatus();
  recharger=saved.recharger ?? newRecharger();activeRecharge=null;updateRechargerStatus();
  motionAlarms=saved.motionAlarms ?? newMotionAlarms();updateMotionAlarms();
  wedges=saved.wedges ?? newWedges();updateWedges();
  world.doors.forEach((d,i)=> { d.open=saved.doors[i]; d.collider.disabled=d.open; d.hinge.rotation.y=d.baseAngle+(d.open?Math.PI/2:0); });
  world.questItems.forEach(item=> { item.taken=inventory.has(item.id); item.group.visible=!item.taken; });
  world.pages.forEach((page,i)=> { page.taken=saved.pages[i]; page.paper.visible=!page.taken; page.glow.intensity=page.taken?0:1.2; });
  pagesTaken=saved.pages.filter(Boolean).length;
  // Rebuild grids after restoring door states, then repair impossible coordinates
  // and avoid loading directly into an unavoidable attack.
  navigationVersion++;
  const playerRepair=repairPoint(navigationFor(p.floor),player.pos);
  player.pos.set(playerRepair.position.x,0,playerRepair.position.z);
  const monsterGrid=navigationFor(m.floor), clearanceGrid=new NavigationGrid(world.colliders,m.floor,1.2);
  const safeMonster=safeRestoreMonster({grid:monsterGrid,clearanceGrid,monster:m,player:player.pos,sameFloor:m.floor===p.floor,active:m.active});
  monster.pos.set(safeMonster.position.x,0,safeMonster.position.z); monster.floor=m.floor; monster.active=m.active; monster.enraged=m.enraged;
  monster.mode=m.active?'patrol':'dormant'; resetAwareness(monster); monster.chaseTime=0; monster.graceTimer=safeMonster.grace; monster.stunTimer=0; monster.path=[]; monster.pathTimer=0;
  world.monster.position.set(monster.pos.x,m.floor*3.4,monster.pos.z); world.monster.visible=m.active && m.floor===p.floor;
  updateFloorVisibility(); updateObjective(); updateTrackedGoal();
  showToast(playerRepair.moved?'Сохранение загружено: персонаж перемещён из препятствия. M — план, J — дневник.':'Сохранение загружено. M — план, J — дневник.',4000);
}
$('btn-restore-backup').addEventListener('click',()=>{
  try {
    const previous=localStorage.getItem(backupKey(activeSlot));
    const current=localStorage.getItem(slotKey(activeSlot));
    if(!previous || !parseCheckpoint(previous,world.doors.length,world.pages.length)){
      restoreArmed=false;restoreGuard.reset();$('restore-status').textContent='Предыдущая версия недоступна.';refreshContinueButton();return;
    }
    if(!restoreArmed)restoreGuard.reset();
    if(!restoreGuard.confirm(activeSlot,JSON.stringify([current,previous]))){
      const changed=restoreArmed;restoreArmed=true;
      $('restore-status').textContent=changed?'Сохранение изменилось. Проверь сравнение и нажми ещё раз для подтверждения.':'Текущее сохранение будет заменено предыдущим. Нажми ещё раз для подтверждения.';
      clearTimeout(restoreTimer);restoreTimer=setTimeout(()=>{restoreArmed=false;restoreGuard.reset();$('restore-status').textContent='Подтверждение отменено.';refreshContinueButton();},10000);
      refreshContinueButton();return;
    }
    clearTimeout(restoreTimer);
    const restored=restoreBackup(localStorage,activeSlot,raw=>parseCheckpoint(raw,world.doors.length,world.pages.length));
    $('restore-status').textContent=restored?'Предыдущая версия восстановлена.':'Предыдущая версия недоступна.';
  } catch { $('restore-status').textContent='Не удалось восстановить сохранение.'; }
  restoreArmed=false;restoreGuard.reset();refreshContinueButton();
});
$('btn-save').addEventListener('click', saveCheckpoint);
$('btn-continue').addEventListener('click', ()=>continueCheckpoint(getCheckpoint()));
$('btn-autosave').addEventListener('click',()=>continueCheckpoint(getAutosave()));
refreshContinueButton();
renderContracts();
$('btn-play').addEventListener('click', ()=>startGame());
$('btn-help').addEventListener('click', () => { showOnly('help'); });
let archiveClearExpected=null,archiveClearArmed=false;
function cancelArchiveClear(){archiveClearArmed=false;archiveClearExpected=null;$('btn-confirm-clear-archive').classList.add('hidden');$('btn-cancel-clear-archive').classList.add('hidden');}
function renderEndingArchive(){
  $('ending-archive-count').textContent=`Открыто: ${unlockedEndings.length} / ${ENDING_ARCHIVE.length}`;
  const list=$('ending-archive-list');list.replaceChildren();
  for(const [i,entry] of ENDING_ARCHIVE.entries()){
    const unlocked=unlockedEndings.includes(entry.id),article=document.createElement('article');
    const title=document.createElement('strong'),description=document.createElement('p');
    title.textContent=unlocked?entry.title:`Концовка ${i+1} — не открыта`;
    description.textContent=unlocked?entry.summary:'Заверши другой путь, чтобы открыть эту запись.';
    article.append(title,description);list.append(article);
  }
}
let historyClearExpected=null,historyClearArmed=false;
function cancelHistoryClear(){historyClearExpected=null;historyClearArmed=false;$('history-confirm-clear').classList.add('hidden');$('history-cancel-clear').classList.add('hidden');}
function renderRunHistory(){
 const entries=filterRunHistory(runHistory,{ending:$('history-ending').value,difficulty:$('history-difficulty').value,resources:$('history-resources').value});
 $('history-count').textContent=`Показано ${entries.length} из ${runHistory.length}; хранятся последние ${RUN_HISTORY_LIMIT} завершённых прохождений.`;
 const list=$('history-list');list.replaceChildren();
 const endings={front:'Парадная дверь',garage:'Гараж',secret:'Старый ход',rescue:'Аварийный сигнал',quarantine:'Карантин'},difficulties={easy:'лёгкая',normal:'обычная',hard:'сложная'};
 for(const e of entries){const article=document.createElement('article'),title=document.createElement('strong'),description=document.createElement('p');
  title.textContent=`${endings[e.ending]} · ${formatContractDuration(e.seconds)} · ${difficulties[e.difficulty]}`;
  description.textContent=`Расстояние: ${e.distance} м · локации: ${e.visited}/7 · укрытия: ${e.hides} · камни: ${e.throws} · `+(e.resourceSeed===undefined?'ресурсы: старая запись без отметки':e.resourceSeed?`ресурсы: код ${e.resourceSeed}`:'ресурсы: обычная раскладка')+(e.contract==='none'?'':` · испытание «${CONTRACTS[e.contract].title}»: ${e.outcome==='success'?'выполнено':'нарушено'}`);
  article.append(title,description);list.appendChild(article);}
 if(!entries.length)list.textContent='По этому фильтру завершённых прохождений нет.';
}
for(const id of ['history-ending','history-difficulty','history-resources'])$(id).addEventListener('change',renderRunHistory);
$('btn-run-history').addEventListener('click',()=>{cancelHistoryClear();$('history-status').textContent='';renderRunHistory();showOnly('history-screen');});
$('history-back').addEventListener('click',()=>{cancelHistoryClear();showOnly('menu');});
$('history-clear').addEventListener('click',()=>{try{historyClearExpected=localStorage.getItem(RUN_HISTORY_KEY);historyClearArmed=true;$('history-confirm-clear').classList.remove('hidden');$('history-cancel-clear').classList.remove('hidden');$('history-status').textContent='Удалить только историю прохождений? Сохранения и другие архивы не изменятся.';}catch{$('history-status').textContent='Хранилище недоступно.';}});
$('history-cancel-clear').addEventListener('click',()=>{cancelHistoryClear();$('history-status').textContent='Очистка отменена.';});
$('history-confirm-clear').addEventListener('click',()=>{
 if(!historyClearArmed)return;let result;try{result=clearRunHistory(localStorage,historyClearExpected);}catch{result='unavailable';}cancelHistoryClear();
 if(result==='cleared'){runHistory=[];pendingRuns=[];}else if(result==='changed'){try{runHistory=[...pendingRuns,...parseRunHistory(localStorage.getItem(RUN_HISTORY_KEY))].slice(0,RUN_HISTORY_LIMIT);}catch{/* retain in-memory history */}}
 renderRunHistory();$('history-status').textContent={cleared:'История очищена; сохранения и другие архивы не затронуты.',changed:'Данные изменились в другой вкладке. Проверь и подтверди заново.',unavailable:'Хранилище недоступно.'}[result];
});
window.addEventListener('storage',event=>{if(event.key===RUN_HISTORY_KEY||event.key===null){runHistory=[...pendingRuns,...parseRunHistory(event.newValue)].slice(0,RUN_HISTORY_LIMIT);if(!$('history-screen').classList.contains('hidden'))renderRunHistory();}});
let achievementClearExpected=null,achievementClearArmed=false;
function cancelAchievementClear(){achievementClearExpected=null;achievementClearArmed=false;$('achievement-confirm-clear').classList.add('hidden');$('achievement-cancel-clear').classList.add('hidden');}
function renderAchievements(){
 const cards=filterAchievements(unlockedAchievements,{category:$('achievement-category').value,onlyLocked:$('achievement-locked').checked,query:$('achievement-search').value});
 $('achievement-count').textContent=`Открыто: ${unlockedAchievements.length} / ${ACHIEVEMENTS.length} · показано: ${cards.length}`;
 const list=$('achievement-list');list.replaceChildren();
 for(const card of cards){const article=document.createElement('article'),title=document.createElement('strong'),description=document.createElement('p');
  title.textContent=(card.unlocked?'✓ ':'○ ')+card.title;description.textContent=card.description+(card.unlocked?' · открыто':' · не открыто');article.append(title,description);list.appendChild(article);}
 if(!cards.length)list.textContent='По этому фильтру достижений нет.';
}
for(const id of ['achievement-category','achievement-locked','achievement-search'])$(id).addEventListener(id==='achievement-search'?'input':'change',renderAchievements);
$('btn-achievements').addEventListener('click',()=>{cancelAchievementClear();$('achievement-status').textContent='';renderAchievements();showOnly('achievement-screen');});
$('achievement-back').addEventListener('click',()=>{cancelAchievementClear();showOnly('menu');});
$('achievement-clear').addEventListener('click',()=>{try{achievementClearExpected=localStorage.getItem(ACHIEVEMENTS_KEY);achievementClearArmed=true;$('achievement-confirm-clear').classList.remove('hidden');$('achievement-cancel-clear').classList.remove('hidden');$('achievement-status').textContent='Удалить только достижения на этом устройстве? Сохранения, концовки и испытания не изменятся.';}catch{$('achievement-status').textContent='Хранилище недоступно.';}});
$('achievement-cancel-clear').addEventListener('click',()=>{cancelAchievementClear();$('achievement-status').textContent='Очистка отменена.';});
$('achievement-confirm-clear').addEventListener('click',()=>{
 if(!achievementClearArmed)return;let result;try{result=clearAchievements(localStorage,achievementClearExpected);}catch{result='unavailable';}cancelAchievementClear();
 if(result==='cleared')unlockedAchievements=[];
 else if(result==='changed'){try{unlockedAchievements=parseAchievements(localStorage.getItem(ACHIEVEMENTS_KEY));}catch{/* retain in-memory state */}}
 renderAchievements();$('achievement-status').textContent={cleared:'Достижения очищены; игровые сохранения и другие архивы не затронуты.',changed:'Данные изменились в другой вкладке. Проверь и подтверди заново.',unavailable:'Хранилище недоступно.'}[result];
});
window.addEventListener('storage',event=>{if(event.key===ACHIEVEMENTS_KEY||event.key===null){unlockedAchievements=parseAchievements(event.newValue);if(!$('achievement-screen').classList.contains('hidden'))renderAchievements();}});
$('btn-ending-archive').addEventListener('click',()=>{cancelArchiveClear();$('ending-archive-status').textContent='';renderEndingArchive();showOnly('ending-archive');});
$('btn-archive-back').addEventListener('click',()=>{cancelArchiveClear();showOnly('menu');});
$('btn-clear-archive').addEventListener('click',()=>{
  try{archiveClearExpected=localStorage.getItem(ENDING_ARCHIVE_KEY);archiveClearArmed=true;
    $('ending-archive-status').textContent='Очистить только архив концовок? Игровые сохранения не изменятся.';
    $('btn-confirm-clear-archive').classList.remove('hidden');$('btn-cancel-clear-archive').classList.remove('hidden');
  }catch{$('ending-archive-status').textContent='Хранилище недоступно: архив не очищен.';}
});
$('btn-cancel-clear-archive').addEventListener('click',()=>{cancelArchiveClear();$('ending-archive-status').textContent='Очистка отменена.';});
$('btn-confirm-clear-archive').addEventListener('click',()=>{
  if(!archiveClearArmed)return;
  const result=clearEndingArchive(localStorage,archiveClearExpected);cancelArchiveClear();
  if(result==='cleared'){unlockedEndings=[];renderEndingArchive();$('ending-archive-status').textContent='Архив очищен; игровые сохранения сохранены.';}
  else {
    if(result==='changed'){try{unlockedEndings=parseEndingArchive(localStorage.getItem(ENDING_ARCHIVE_KEY));renderEndingArchive();}catch{/* leave in-memory state */}}
    $('ending-archive-status').textContent=result==='changed'?'Архив изменился в другой вкладке. Проверь его и подтверди очистку заново.':'Хранилище недоступно: архив не очищен.';
  }
});
$('btn-credits').addEventListener('click', () => showOnly('credits'));
$('btn-credits-back').addEventListener('click', () => showOnly('menu'));
$('btn-help-back').addEventListener('click', () => { showOnly('menu'); });
$('btn-resume').addEventListener('click', resumeGame);
function describeBenchmark(sample){
  const floors=sample.result.floors.length?sample.result.floors.map(f=>AREA_NAMES[f]).join(', '):'неизвестны';
  const scales=sample.result.scaleRange.length?sample.result.scaleRange.map(v=>`${Math.round(v*100)}%`).join('–'):'неизвестен';
  return `${floors}; при завершении: лимит ${sample.context.fpsCap||'выкл.'}, буфер ${sample.context.width}×${sample.context.height}, тени ${sample.context.shadows}, сглаживание ${sample.context.antialias?'вкл.':'выкл.'}; масштаб ${scales}${sample.context.adaptive?' (адаптивный)':''}`;
}
function renderBenchmarkComparison(){
  $('btn-benchmark-reference').disabled=!lastBenchmark;
  $('btn-benchmark-clear-reference').disabled=!referenceBenchmark;
  if(!referenceBenchmark){$('benchmark-comparison').textContent='Эталон не выбран. Результаты хранятся только до закрытия игры.';return;}
  const description=`Эталон: ${describeBenchmark(referenceBenchmark)}. `;
  $('benchmark-comparison').textContent=lastBenchmark===referenceBenchmark?description+'Запусти ещё одно измерение для сравнения.':
    description+`Последний замер: ${describeBenchmark(lastBenchmark)}. `+formatPerformanceComparison(lastBenchmark.result,referenceBenchmark.result);
}
$('btn-benchmark-reference').addEventListener('click',()=>{if(lastBenchmark){referenceBenchmark=lastBenchmark;renderBenchmarkComparison();}});
$('btn-benchmark-clear-reference').addEventListener('click',()=>{referenceBenchmark=null;renderBenchmarkComparison();});
$('btn-benchmark').addEventListener('click',()=>{
  if(state!==GameState.PAUSED)return;
  performanceTrial.start();benchmarkDisplay='';$('benchmark-result').textContent='Идёт измерение: 20 секунд активной игры. Пауза и сворачивание не учитываются.';
  $('btn-benchmark-cancel').classList.remove('hidden');$('benchmark-live').classList.remove('hidden');
  resumeGame();showToast('Измерение FPS началось. Игра продолжается, Хранитель активен.',5000);
});
$('btn-benchmark-cancel').addEventListener('click',()=>{
  performanceTrial.cancel();$('btn-benchmark-cancel').classList.add('hidden');$('benchmark-live').classList.add('hidden');$('benchmark-result').textContent='Измерение отменено.';
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)performanceTrial.suspend();});
window.addEventListener('blur',()=>performanceTrial.suspend());
$('btn-restart').addEventListener('click', startGame);
$('btn-quit').addEventListener('click', () => { cancelActiveBenchmark('Измерение отменено при выходе в меню.'); state = GameState.MENU; showOnly('menu'); hide('hud'); });
$('btn-retry').addEventListener('click', startGame);
$('btn-death-save').addEventListener('click',()=>continueCheckpoint(getCheckpoint()));
$('btn-death-auto').addEventListener('click',()=>continueCheckpoint(getAutosave()));
$('btn-death-menu').addEventListener('click', () => { state = GameState.MENU; showOnly('menu'); });
$('btn-again').addEventListener('click', startGame);
$('btn-win-menu').addEventListener('click', () => { state = GameState.MENU; showOnly('menu'); });
function resetBackDoor() {
  const entry=world.interactables.find(i=>i.id==='portal' && i.portal.requiresOpen);
  entry.label=backDoorOpen ? 'Выйти во двор' : 'Открыть заднюю дверь';
  entry.sign.rotation.y=backDoorOpen ? Math.PI/2 : 0;
}
function updateFloorVisibility() {
  clearAmbientCaptions();
  world.lower.visible = player.floor === 0;
  world.upper.group.visible = player.floor === 1;
  for (const [floor,group] of extras.groups) group.visible = player.floor === floor;
  updateChalkMarks();updateMotionAlarms();
}
function applySettings() {
  quality = settings.quality;
  const scale = adaptiveScale.configure(settings.renderScale,settings.adaptiveScale,settings.fpsCap);
  if (Math.abs(renderer.getPixelRatio() - scale) > .001) renderer.setPixelRatio(scale);
  const shadowsEnabled = settings.shadows !== 'off';
  const shadowsChanged = renderer.shadowMap.enabled !== shadowsEnabled;
  renderer.shadowMap.enabled = shadowsEnabled;
  flashlight.castShadow = shadowsEnabled;
  const shadowSize = settings.shadows === 'high' ? 1024 : 512;
  if (flashlight.shadow.mapSize.x !== shadowSize) {
    flashlight.shadow.mapSize.set(shadowSize, shadowSize);
    flashlight.shadow.map?.dispose(); flashlight.shadow.map = null;
  }
  if (shadowsChanged) scene.traverse(o => {
    if (!o.material) return;
    for (const mat of (Array.isArray(o.material) ? o.material : [o.material])) mat.needsUpdate = true;
  });
  renderer.toneMappingExposure = Number(settings.brightness);
  scene.fog.far = Number(settings.distance); scene.fog.near = scene.fog.far * .55;
  camera.fov = Number(settings.fov); camera.updateProjectionMatrix();
  audio.setVolume(Number(settings.volume)); audio.setEffectsVolume(Number(settings.effects)); audio.setMusicVolume(Number(settings.music));
  document.documentElement.style.setProperty('--hud-text-scale',String(settings.hudTextScale));
  $('grain').style.display = settings.grain ? '' : 'none';
  $('fps-counter').style.display = settings.showFPS ? '' : 'none';
  $('compass').classList.toggle('hidden',!settings.compass);
  $('exposure-status').classList.toggle('hidden',!settings.exposureHints);
  $('antialias-status').textContent=settings.antialias===startupAntialias?'':'Изменение сглаживания применится после перезапуска игры. Перед выходом сохрани прогресс.';
  $('map-discovery').checked=Boolean(settings.mapFog);
  if(!settings.guardianTracks){guardianTracks.clear();renderGuardianTracks();}
  if(!settings.soundCaptions) { $('sound-caption').classList.add('hidden');clearAmbientCaptions(); }
  if(settings.scareLevel==='off') $('event-scare').classList.add('hidden');
  for (const key of Object.keys(defaults)) {
    const input = $('setting-' + key);
    if (input.type === 'checkbox') input.checked = Boolean(settings[key]); else input.value = settings[key];
  }
  for (const key of ['renderScale','volume','effects','music']) $('value-'+key).value = Math.round(settings[key]*100)+'%';
  $('value-distance').value = settings.distance+' м';
  $('value-brightness').value = Number(settings.brightness).toFixed(2);
  $('value-fov').value = settings.fov+'°';
  try { localStorage.setItem('horrror-settings', JSON.stringify(settings)); } catch { /* optional */ }
}
const presets = {
  low: {renderScale:.65, shadows:'off', distance:28, grain:false},
  medium: {renderScale:.85, shadows:'off', distance:38, grain:false},
  high: {renderScale:1, shadows:'high', distance:55, grain:true},
};
const stringSettings = new Set(['quality','shadows','difficulty','scareLevel']);
for (const key of Object.keys(defaults)) {
  const input = $('setting-' + key);
  input.addEventListener('input', () => {
    settings[key] = input.type === 'checkbox' ? input.checked : stringSettings.has(key) ? input.value : Number(input.value);
    if (key === 'quality') Object.assign(settings, presets[settings.quality]);
    if (key === 'confirmSave') saveGuard.reset();
    if (key === 'autosaveInterval') autosaveElapsed=0;
    if (key === 'toggleSprint') {sprintLatched=false; $('sprint-status').classList.add('hidden');}
    applySettings();
  });
}
$('btn-reset-settings').addEventListener('click', () => { saveGuard.reset(); sprintLatched=false; $('sprint-status').classList.add('hidden'); settings = {...defaults}; autosaveElapsed=0; applySettings(); });
$('btn-fullscreen').addEventListener('click', async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
  catch { showToast('Полный экран недоступен в этом режиме.'); }
});
applySettings();
function refreshControls() {
  for(const action of Object.keys(DEFAULT_BINDINGS)) {
    const select=$('control-'+action); if(select) select.value=bindings[action];
  }
  for(const element of document.querySelectorAll('[data-control]')) {
    element.textContent=element.dataset.control.split(' ').map(action=>keyLabel(bindings[action])).join(' / ');
  }
  updateObjective();updateClockStatus();
  try { localStorage.setItem('horrror-controls',JSON.stringify(bindings)); } catch { /* optional */ }
}
function buildControls() {
  const container=$('controls-grid');
  for(const action of Object.keys(DEFAULT_BINDINGS)) {
    const label=document.createElement('label'), select=document.createElement('select');
    select.id='control-'+action; label.htmlFor=select.id; label.textContent=ACTION_LABELS[action];
    for(const code of ALLOWED_CODES){const option=document.createElement('option'); option.value=code; option.textContent=keyLabel(code); select.append(option);}
    select.addEventListener('change',()=>{bindings=bindAction(bindings,action,select.value); refreshControls(); $('control-status').textContent='Клавиши сохранены. Если клавиша была занята, действия поменялись местами.';});
    container.append(label,select);
  }
  refreshControls();
}
buildControls();
$('btn-reset-controls').addEventListener('click',()=>{bindings={...DEFAULT_BINDINGS}; refreshControls(); $('control-status').textContent='Управление сброшено.';});
function openSettings(from) { settingsReturn = from; audio.init(); audio.resume(); applySettings(); showOnly('settings'); }
$('btn-settings').addEventListener('click', () => openSettings('menu'));
$('btn-pause-settings').addEventListener('click', () => openSettings('pause'));
$('btn-settings-back').addEventListener('click', () => showOnly(settingsReturn));
$('btn-exit').addEventListener('click', () => {
  if (window.gameApp) window.gameApp.quit();
  else { $('btn-exit').textContent = 'Закройте вкладку браузера'; }
});
const inventoryLabels={blueKey:'Синий ключ',fuse:'Предохранитель',redKey:'Красный ключ',exitKey:'Ключ выхода'};
function refreshInventory() {
  const keyNames=[...inventory].map(id=>inventoryLabels[id] || id);
  $('inventory-content').textContent=`Вспышка: ${flashDevice.crafted?(flashDevice.used?'израсходована':'готова'):`детали ${flashDevice.parts.length}/3`}. Доски: ${barricades.boards} / ${MAX_BOARDS}. Ячейки: ${batteries} / ${batteryCapacity(nursery)} — батарейки. Связка: ${keyNames.length ? keyNames.join(', ') : 'пуста'}. Камни: ${distractions}. Фонарь: ${workshop.claimed ? "регулятор установлен (расход −30%)" : "обычный"}.`;
  $('inventory-content').textContent+=` Пустых элементов: ${recharger.empty}/${MAX_EMPTY_CELLS}.`;
  if(clockDecoy.crafted) $('inventory-content').textContent+=' Будильник: готовит отвлечение на 5 секунд.';
  if(locket.assembled) $('inventory-content').textContent+=' Медальон: потеря рассудка −25%.';
  if(signalPuzzle.solved) $('inventory-content').textContent+=' Сигнал сестры: восстановление выносливости +15%.';
  $('battery-count').textContent=String(batteries);
}
function consumeBattery() {
  if (player.hidden) { showToast('Сначала выйди из укрытия.'); return; }
  const result=useBattery(batteries,player.battery);
  if (!result.used) { showToast(batteries ? 'Фонарь почти полностью заряжен.' : 'Нет запасных батареек.'); return; }
  batteries=result.count; player.battery=result.charge;contract=contractAction(contract,'cell');updateContractStatus();const before=recharger.empty;recharger=retainEmptyCell(recharger);audio.pickup();refreshInventory();queueAutosave();
  showToast(before<recharger.empty?'Батарейка использована: заряд +50%. Пустой элемент сохранён для станции в подвале.':'Батарейка использована: заряд +50%. Места для пустого элемента нет.');
}
function openInventory() {
  state=GameState.PAUSED; document.exitPointerLock?.(); audio.stopHeartbeat(); refreshInventory(); showOnly('inventory-screen');
}
$('btn-use-battery').addEventListener('click',()=>{ consumeBattery(); refreshInventory(); });
$('btn-inventory-back').addEventListener('click',()=>{ hide('inventory-screen'); resumeGame(); });
function renderStash(){
  const spec=STASHES.find(s=>s.id===currentStash),stored=stashes[currentStash];if(!spec||!stored)return;
  $('stash-location').textContent=spec.name+' · отдельный тайник';
  $('stash-inventory').textContent=`При себе: батарейки ${batteries}/${batteryCapacity(nursery)} · камни ${distractions}/${MAX_DISTRACTIONS}`;
  $('stash-content').textContent=`В тайнике: батарейки ${stored.batteries}/${STASH_CAPACITY.batteries} · камни ${stored.stones}/${STASH_CAPACITY.stones}`;
}
function changeStash(resource,direction){
  if(!currentStash || state!==GameState.PAUSED || $('stash-screen').classList.contains('hidden'))return;
  const carried=resource==='batteries'?batteries:distractions,capacity=resource==='batteries'?batteryCapacity(nursery):MAX_DISTRACTIONS;
  const result=transferStash(stashes,currentStash,resource,direction,carried,capacity);
  stashes=result.stashes;if(resource==='batteries')batteries=result.carried;else distractions=result.carried;
  $('battery-count').textContent=String(batteries);$('distraction-count').textContent=String(distractions);
  if(result.event==='deposit'||result.event==='withdraw')queueAutosave();
  $('stash-status').textContent={deposit:'Вещь положена в этот тайник.',withdraw:'Вещь взята из тайника.','empty-player':'При себе нет этой вещи.','full-stash':'В тайнике больше нет места для этого типа.','empty-stash':'В тайнике нет этой вещи.','full-player':'В инвентаре нет места.',invalid:'Действие недоступно.'}[result.event];renderStash();
}
for(const [id,type,direction] of [['stash-put-battery','batteries','deposit'],['stash-take-battery','batteries','withdraw'],['stash-put-stone','stones','deposit'],['stash-take-stone','stones','withdraw']])$(id).addEventListener('click',()=>changeStash(type,direction));
function renderMedicalCase(){
 $('medical-case-status').textContent=`Выбрано ${medicalCase.sequence.length}/3. Расположи события от первого к последнему; ошибка издаст шум.`;
 for(const f of CASE_FRAGMENTS){const el=document.getElementById('case-choice-'+f.id);el.disabled=medicalCase.sequence.includes(f.id);}
}
$('medical-case-close').addEventListener('click',()=>{hide('medical-case-screen');resumeGame();});
for(const f of CASE_FRAGMENTS)$('case-choice-'+f.id).addEventListener('click',()=>{
 if(state!==GameState.PAUSED||$('medical-case-screen').classList.contains('hidden'))return;
 const result=chooseCaseFragment(medicalCase,f.id);medicalCase=result.state;
 if(result.event==='correct'){queueAutosave();renderMedicalCase();return;}
 if(result.event==='wrong'){
   noiseField.add({kind:'case',floor:CASE_READER.floor,x:CASE_READER.x,z:CASE_READER.z,life:CASE_NOISE});monster.pathTimer=0;queueAutosave();
   hide('medical-case-screen');resumeGame();audio.pump();showToast('Неверный порядок: аппарат шумит и может привлечь Хранителя. Начни заново.',6000);return;
 }
 if(result.event==='solved'){
   milestone('medicalCase');queueAutosave();hide('medical-case-screen');resumeGame();audio.pickup();
   showToast('История восстановлена: кашель в газу начинается через 6 секунд вместо 4. Сам газ по-прежнему опасен.',7000);
 }
});
$('stash-close').addEventListener('click',()=>{currentStash=null;hide('stash-screen');resumeGame();});

for(let i=1;i<=3;i++) for(let n=0;n<=9;n++){const option=document.createElement('option');option.value=String(n);option.textContent=String(n);$('nursery-digit-'+i).appendChild(option);}
$('btn-nursery-close').addEventListener('click',()=>{hide('nursery-screen');resumeGame();});
$('btn-nursery-unlock').addEventListener('click',()=>{
  const digits=[1,2,3].map(i=>Number($('nursery-digit-'+i).value));
  const result=unlockNursery(nursery,digits);nursery=result.state;extras.updateNursery(nursery);
  if(result.event==='success'){
    milestone('nursery');$('battery-capacity').textContent=String(batteryCapacity(nursery));audio.pickup();queueAutosave();
    hide('nursery-screen');resumeGame();showToast('Сундук открыт: теперь можно нести четыре запасные батарейки.',6500);
  } else $('nursery-code-status').textContent=result.event==='wrong'?'Неверный код. Сверь цифры с записками в дневнике.':'Сначала найди все три записки.';
});
function stopRecording() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
function playRecording(record) {
  const status=$('recording-status');
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    status.textContent='Озвучивание недоступно; текст записи показан ниже.'; return;
  }
  stopRecording();
  const utterance=new SpeechSynthesisUtterance(record.text); utterance.lang='ru-RU'; utterance.rate=.9;
  utterance.volume=Math.max(0,Math.min(1,Number(settings.volume)));
  const voices=window.speechSynthesis.getVoices();
  const russian=voices.find(v=>v.lang.toLowerCase().startsWith('ru'));
  if(russian) utterance.voice=russian;
  status.textContent=russian ? 'Воспроизводится: '+record.title : 'Воспроизведение системным голосом; русский голос может отсутствовать.';
  utterance.onend=()=>{status.textContent='Запись закончилась.';};
  utterance.onerror=()=>{status.textContent='Не удалось воспроизвести запись. Текст доступен ниже.';};
  window.speechSynthesis.speak(utterance);
}
$('btn-stop-recording').addEventListener('click',()=>{stopRecording(); $('recording-status').textContent='Воспроизведение остановлено.';});
function renderChronicle(){
  const container=$('chronicle-list'),entries=filterChronicle(chronicle,$('chronicle-filter').value);
  container.replaceChildren();
  if(!entries.length){container.textContent='Пока нет записанных событий в этом разделе.';return;}
  const list=document.createElement('ol');
  for(const event of entries){const item=document.createElement('li');item.textContent=`${chronicleText(event)} · ${AREA_NAMES[event.floor]}`;list.appendChild(item);}
  container.appendChild(list);
}
$('chronicle-filter').addEventListener('change',renderChronicle);
function openJournal() {
  state = GameState.PAUSED;
  document.exitPointerLock?.();
  audio.stopHeartbeat();
  $('note-area').value=String(player.floor); renderPlayerNote();
  const list = $('journal-list'); list.replaceChildren();
  world.pages.forEach((p, i) => {
    if (!p.taken) return;
    const entry = document.createElement('p'); entry.textContent = story[i]; list.appendChild(entry);
  });
  if (!pagesTaken) list.textContent = 'Пока не найдено ни одной страницы.';
  $('run-stats').textContent=formatRunStats(stats);renderChronicle();renderQuestBoard();renderPersonalTasks();
  $('nursery-journal').textContent=nursery.opened?'Сундук детской открыт. Можно нести четыре батарейки.':`Детская игра: найдено записок ${nursery.notes.length}/3. `+NURSERY_NOTES.map(n=>nursery.notes.includes(n.id)?`Записка ${n.order}: ${n.text}`:`Записка ${n.order} ещё не найдена (${n.area}).`).join(' ');
  $('detector-journal').textContent=detector.built?`Детектор собран. ${keyLabel(bindings.detector)} — сигнал на 6 секунд за ${DETECTOR_COST}% заряда, затем восстановление ${guardianStudy.length===3?15:20} секунд.`:`Детектор: деталей ${detector.parts.length}/2. Осталось найти: ${DETECTOR_PARTS.filter(p=>!detector.parts.includes(p.id)).map(p=>p.name).join(', ')}. Собери его в открытом тайнике мастерской.`;
  $('flash-journal').textContent=`Защитная вспышка: ${flashDevice.crafted?(flashDevice.used?'израсходована':'готова'): `найдено деталей ${flashDevice.parts.length}/3. Осталось: ${FLASH_PARTS.filter(p=>!flashDevice.parts.includes(p.id)).map(p=>p.name).join(', ')}. Верстак — в подвале.`} ${keyLabel(bindings.flash)} — применить рядом с видимым Хранителем.`;
  const missingQuarantine=quarantineMissing({powerOn,clinic,medicalCase,serviceLift});
  $('quarantine-journal').textContent=missingQuarantine?`Пульт карантина в лечебнице: сначала нужны ${ {power:'питание',archive:'архив лечебницы',history:'история пациентки',gas:'перекрытые утечки',lift:'обе стороны подъёмника'}[missingQuarantine]}.`:'Пульт карантина готов. Это отдельная необязательная концовка; первое нажатие показывает предупреждение, второе подтверждает выбор.';
  $('yard-trial-journal').textContent=yardTrial.status==='complete'?'Тренировка завершена: восстановление выносливости увеличено на 10%, бонус складывается с сигналом сестры.':`Во дворе у стартового столба начни обход: за ${YARD_TRIAL_SECONDS} активных игровых секунд отметь три столба по порядку и вернись к старту. Выход из двора или истечение времени прервёт попытку; её можно повторить. Бег и датчики могут привлечь Хранителя. Награда — восстановление выносливости +10%. `+(yardTrial.status==='active'?`Текущий этап: ${yardTrial.stage}/3; осталось ${Math.max(0,Math.ceil(yardTrial.deadline-stats.seconds))} секунд.`:'Тренировка ещё не завершена.');
  $('shelter-survey-journal').textContent=`Исследовано укрытий: ${shelterSurvey.length}/3. Проведи по ${SURVEY_TIME} игровые секунды без выглядывания в шкафах подвала, чердака и двора, пока Хранитель не угрожает. Выход, выглядывание или опасность прерывают текущую попытку; укрытие не гарантирует безопасность. `+SHELTER_SITES.map(site=>`${site.name}: ${shelterSurvey.includes(site.floor)?'изучено':'ещё не изучено'}`).join(' · ')+(shelterSurvey.length===3?' · Награда: +4 секунды к пределу дыхания во всех укрытиях.':' · За все три: +4 секунды к пределу дыхания во всех укрытиях. Испытание без укрытий при входе нарушается.');
  $('guardian-study-journal').textContent=`Полевые заметки: ${guardianStudy.length}/3. Наблюдай Хранителя в луче фонаря около полутора игровых секунд в доме, хозяйственных постройках и дальних помещениях; это опасно и не показывает его сквозь стены. `+Object.entries(STUDY_REGIONS).map(([id,item])=>guardianStudy.includes(id)?`${item.title}: ${item.text}`:`${item.title}: наблюдение ещё не сделано.`).join(' ')+(guardianStudy.length===3?' Полный набор уменьшает восстановление детектора с 20 до 15 игровых секунд.':' После всех трёх наблюдений восстановление детектора сократится с 20 до 15 игровых секунд.');
  $('resource-journal').textContent=resourceSeed?`Перемешанные ресурсы: код ${resourceSeed}. Батарейка, камень и фотография поменялись местами внутри подвала, чердака и двора; сюжетные предметы и выходы не перемещаются. Раскладка сохраняется в слоте.`:'Обычная раскладка ресурсов. Для новой игры можно включить перемешивание с воспроизводимым кодом в меню.';
  $('aid-journal').textContent=`Полевая аптечка: успокаивающих ${medicalKit.calm}, стимулирующих ${medicalKit.stamina}; найдено ампул ${medicalKit.collected.length}/${MEDICAL_SUPPLIES.length}. ${keyLabel(bindings.aidCalm)} восстанавливает до ${AID_GAIN.calm}% рассудка, ${keyLabel(bindings.aidStamina)} — до ${AID_GAIN.stamina}% выносливости. Применение занимает ${AID_DURATION} игровых секунды: стой неподвижно вдали от Хранителя. После применения упаковка шумит ${AID_NOISE} секунд и требуется отдых ${AID_COOLDOWN} секунд. Движение и опасность прерывают применение без расхода.`;
  $('watch-journal').textContent=`Датчики движения: отключено ${watchlights.disabled.length}/${WATCHLIGHTS.length}. После восстановления питания луч вращается во дворе, старом ходе и лечебнице. Сигнал срабатывает только при движении в луче при прямой видимости; крадущийся шаг и дымовая завеса помогают избежать датчика. Сигнал слышит Хранитель, а отключение датчика возможно при питании и когда он не рядом. Неподсвеченная область не гарантирует безопасность.`;
  $('smoke-journal').textContent=smokeDevice.crafted?`Дымовая завеса ${smokeDevice.used?'израсходована':'готова'}. ${keyLabel(bindings.smoke)} — выпустить один раз. Дым на ${SMOKE_DURATION} игровых секунд мешает зрению Хранителя только через облако радиусом ${SMOKE_RADIUS} м; звуки, поиск последней позиции и прикосновение по-прежнему опасны. Облако не скрывает Хранителя на экране игрока.`:`Дымовая завеса: деталей ${smokeDevice.parts.length}/${SMOKE_PARTS.length}; баллон во дворе, состав в старом ходе, запал и сборочный стол в лечебнице.`;
  $('mask-journal').textContent=gasMask.built?`Респиратор ${gasMask.active?'надет':'снят'}; осталось ${Math.ceil(gasMask.charge)} с фильтра в газу. ${gasMask.spareAvailable?'Запасной фильтр найден и устанавливается на столе, когда первый исчерпан.':gasMask.spareFound?'Запасной фильтр уже использован.':'Запасной фильтр находится в лечебнице.'} ${keyLabel(bindings.mask)} — надеть или снять. От монстра респиратор не защищает.`:`Респиратор: деталей ${gasMask.parts.length}/${MASK_PARTS.length}; корпус на чердаке, фильтр в старом ходе, сборочный стол — в лечебнице. Фильтр защищает только от газа и расходуется лишь при контакте с ним.`;
  $('listen-journal').textContent=`У закрытой двери удерживай ${keyLabel(bindings.listen)} три игровые секунды, стоя неподвижно. Можно услышать только движущегося Хранителя по другую сторону двери поблизости и без других стен на пути. Тишина не означает, что там безопасно. После завершения нужен отдых 20 секунд; действие и отдых учитываются при сохранении.`;
  $('flood-journal').textContent=pump.drained?'Подвал осушен: вода больше не замедляет движение и не создаёт плеска.':'В затопленной части подвала ходьба и бег создают плеск, который может привлечь Хранителя. Приседание делает проход тихим; насос устраняет воду.';
  $('circuits-journal').textContent=`Повреждённые кабели: отключено ${circuits.disabled.length}/${CIRCUITS.length}. Зелёный сигнал — безопасно, жёлтый — скоро разряд, красный — опасно. Отключай в зелёной фазе; контакт во время красной фазы расходует выносливость и создаёт шум. Нужны питание и доступ к старому ходу.`;
  $('lift-journal').textContent=liftReady(serviceLift)?'Служебный подъёмник работает в обе стороны между двором и лечебницей. Переход выполняется взаимодействием, Хранитель может последовать.':`Служебный подъёмник: двор ${serviceLift.yard?'включён':'не включён'}, лечебница ${serviceLift.clinic?'включена':'не включена'}. Обе стороны требуют питания и должны быть включены отдельно; механизм шумит.`;
  $('medical-case-journal').textContent=(medicalCase.solved?'История пациентки восстановлена. До кашля в газу теперь шесть вместо четырёх игровых секунд; сам газ по-прежнему опасен. ':`Записей: ${medicalCase.fragments.length}/3. Восстанови порядок на столе лечебницы; ошибка шумит. `)+CASE_FRAGMENTS.filter(f=>medicalCase.fragments.includes(f.id)).map(f=>f.name+': '+f.text).join(' ');
  $('echo-journal').textContent=echo.solved?'Музыкальный код лечебницы восстановлен: отдых после укрытия сокращён на 25%.':`Музыкальный код лечебницы: пройдено ${echo.round}/3 раундов. Сначала слушай или читай названия нот, затем повтори на трёх кнопках; ошибка издаёт шум. Во время раунда игра не останавливается; пульт отменяет раунд.`;
  $('rescue-journal').textContent=rescue.called?'Сигнал передан: аварийный выход в дальней палате лечебницы открыт.':`Аварийный передатчик: деталей ${rescue.parts.length}/${RESCUE_PARTS.length}. Катушка во дворе, микрофон в старом ходе. Нужны питание и открытый архив лечебницы; передача шумит ${RESCUE_SECONDS} игровых секунд и может привлечь Хранителя.`;
  $('clinic-journal').textContent=`Лечебница: записей ${clinic.notes.length}/3, перекрыто утечек ${clinic.closed.length}/3. `+
    CLINIC_NOTES.filter(n=>clinic.notes.includes(n.id)).map(n=>n.text).join(' ')+
    (clinic.solved?' Архив открыт: отец удерживал дверь ради семьи. Дальность, с которой Хранитель слышит бег, снижена на 20%; зрение и остальные шумы не изменились.':' Диски находятся у архива; найди все записи. Утечки можно перекрыть отдельно. Вход — из старого хода.');
  $('recharger-journal').textContent=`Пустых элементов: ${recharger.empty}/${MAX_EMPTY_CELLS}; использовано циклов: ${recharger.cycles}/${MAX_RECHARGE_CYCLES}. ${recharger.ready?'Заряженная батарейка ждёт в станции.':'Станция в подвале требует электричества и пустой элемент после использования батарейки.'} Один цикл длится ${RECHARGE_SECONDS} игровых секунд и шумит; сохранение ждёт окончания.`;
  $('motion-alarm-journal').textContent=`Свободно: ${motionAlarms.spare}/${ALARM_COUNT}; установлено: ${motionAlarms.armed.length}; сработало: ${motionAlarms.spent}. ${keyLabel(bindings.motionAlarm)} — поставить или забрать рядом. При приближении Хранителя метка звонит ${ALARM_SECONDS} секунд и расходуется, но не оглушает его; звук слышен ему тоже.`;
  $('wedge-journal').textContent=`Клинья: ${wedges.carried}/${MAX_WEDGES}; зафиксировано дверей: ${wedges.doors.length}. Открой обычную дверь и нажми ${keyLabel(bindings.wedge)}. Клин удерживает её открытой для всех, включая Хранителя.`;
  $('barricade-journal').textContent=`Доски: ${barricades.boards} / ${MAX_BOARDS}. Баррикад на дверях: ${barricades.doors.length}. Доски можно найти в подвале, на чердаке и во дворе. У закрытой обычной двери используй ${keyLabel(bindings.barricade)}.`;
  $('signal-journal').textContent=(signalPuzzle.solved?'Сигнал восстановлен: восстановление выносливости +15%. ':`Фрагменты сигнала: ${signalPuzzle.clues.length}/3. Найди их в подвале, на чердаке и во дворе; настрой реле в подвале, на чердаке и во дворе; затем проверь приёмник в подвале. Ошибка вызовет шум. Реле: ${signalPuzzle.relays.map((n,i)=>`${i+1}: ${SIGNAL_SYMBOLS[n]}`).join(', ')}. `)+SIGNAL_CLUES.filter(c=>signalPuzzle.clues.includes(c.id)).map(c=>c.text).join(' ');
  $('locket-journal').textContent=(locket.assembled?'Медальон восстановлен. Потеря рассудка снижена на 25%; Хранитель видит и слышит тебя как прежде. ':`Найдено частей ${locket.pieces.length}/2. Восстановить медальон можно на садовом столике во дворе. `)+LOCKET_PIECES.filter(p=>locket.pieces.includes(p.id)).map(p=>`${p.name}: ${p.text}`).join(' ');
  $('grounding-journal').textContent=`${keyLabel(bindings.grounding)} — с выключенным фонарём и неподвижно в течение ${GROUNDING_DURATION} игровых секунд восстановить ${GROUNDING_GAIN}% рассудка. Доступно при 82% и ниже; движение, фонарь или приближение Хранителя прерывают упражнение. Затем отдых 90 игровых секунд. Пауза останавливает время.`;
  $('stash-journal').textContent=STASHES.map(spec=>`${spec.name}: батареек ${stashes[spec.id].batteries}, камней ${stashes[spec.id].stones}`).join(' · ')+'. Тайники раздельные. Изменения сохраняются вместе с игрой.';
  $('clock-journal').textContent=clockDecoy.crafted?`Механический будильник собран. ${keyLabel(bindings.clock)} — поставить: звонок начнётся через 5 игровых секунд и продлится 12. Забрать до звонка можно рядом той же клавишей; после звонка требуется подготовка. Не прерывает погоню.`:`Будильник: деталей ${clockDecoy.parts.length}/3. Осталось найти: ${CLOCK_PARTS.filter(p=>!clockDecoy.parts.includes(p.id)).map(p=>p.name).join(', ')}. Сборка в подвале.`;
  $('work-light-journal').textContent=`Рабочие лампы: включено ${workLights.length}/3. После восстановления питания их можно переключать в подвале, на чердаке и во дворе. В зоне света темнота не снижает рассудок, но Хранитель лучше видит игрока; щелчок реле слышен четыре игровых секунды.`;
  $('dynamo-journal').textContent=`Ручные генераторы: использовано ${dynamos.length}/3. Дают 35% заряда, но шум привлекает Хранителя. Ищи в подвале, на чердаке и во дворе.`;
  $('wire-journal').textContent=`Растяжки в старом ходе: обезврежено ${wires.disabled.length}, сработало ${wires.tripped.length} из 2. Подойди к видимому проводу и используй ${keyLabel(bindings.interact)}, не наступая на него.`;
  $('tunnel-journal').textContent=tunnelNotes.length?TUNNEL_NOTES.filter(n=>tunnelNotes.includes(n.id)).map(n=>`${n.title}: ${n.text}`).join(' '):'В старом ходе могут сохраниться записи отца и сестры.';
  $('secret-journal').textContent=secret.open?(secret.gate?'Решётка в старом ходе поднята. Ищи дверь наружу.':'Люк открыт в подвале. Спустись в старый ход и подними решётку.'):secret.clue?SECRET_TEXT:'Во дворе может находиться схема старого хода.';
  $('trap-journal').textContent=`Сигнальные ловушки: взведено ${traps.armed.length}, сработало ${traps.spent.length} из 3. Они задерживают Хранителя один раз; искать их можно в подвале, на чердаке и во дворе.`;
  $('pump-journal').textContent=pump.drained?'Подвал осушен: вода больше не замедляет движение.':pump.valve?'Впускной клапан закрыт. Включи питание в доме и запусти насос в мастерской.':'В затопленной части подвала есть впускной клапан. Перекрой его, затем запусти насос в мастерской после восстановления питания.';
  $('attic-journal').textContent=attic.solved?'Мелодия сестры восстановлена: дыхание в укрытии увеличено до 30 секунд.':attic.clue?`${ATTIC_CLUE} Диски: ${attic.discs.map((n,i)=>`${i+1}: ${ATTIC_SYMBOLS[n]}`).join(', ')}.`:'На чердаке можно найти письмо сестры и настроить три диска музыкальной шкатулки.';
  $('garage-journal').textContent=garage.repaired ? 'Машина готова. Вернись к щиту гаража, чтобы уехать.' : (garage.inspected || garage.parts.length) ? `Детали: ${garage.parts.length} / 3. ` + (missingGarageParts(garage).length ? 'Нужно найти: '+missingGarageParts(garage).map(part=>`${part.name} — ${part.hint}`).join('; ')+'.' : 'Все детали собраны. Проверь гараж.') : 'Во дворе есть гараж: возможно, автомобиль можно починить.';
  $('workshop-journal').textContent=workshop.claimed ? 'Тайник открыт. Регулятор снижает расход заряда фонаря на 30%.' : workshop.progress===3 ? 'Рычаги включены. Проверь тайник мастерской.' : workshop.clue ? `${WORKSHOP_CLUE} Включено рычагов: ${workshop.progress} / 3.` : 'В мастерской можно найти запертый тайник и подсказку отца.';
  const records=$('recordings-list'); records.replaceChildren(); $('recording-status').textContent='';
  for (const record of RECORDINGS.filter(r=>collectedExtras.has(r.id))) {
    const section=document.createElement('section'); const heading=document.createElement('h3'); heading.textContent=record.title;
    const text=document.createElement('p'); text.textContent=record.text;
    const button=document.createElement('button'); button.className='btn small'; button.textContent='Слушать'; button.addEventListener('click',()=>playRecording(record));
    section.append(heading,text,button); records.append(section);
  }
  if (!records.children.length) records.textContent='Диктофонные записи пока не найдены.';
  renderMemories();
  showOnly('journal');
}
function renderMemories() {
  const memories=$('memories-list'); memories.replaceChildren();
  $('memories-count').textContent=`${seenMemories.size} / ${MEMENTOS.length}`;
  const query=$('memory-search').value.trim().toLocaleLowerCase('ru');
  const floor=$('memory-area').value;
  const found=MEMENTOS.filter(m=>seenMemories.has(m.id) && (!floor || String(m.floor)===floor) && (!query || `${m.title} ${m.text}`.toLocaleLowerCase('ru').includes(query)));
  for(const memory of found) {
    const p=document.createElement('p'); const title=document.createElement('strong'); title.textContent=memory.title+': ';
    p.append(title,document.createTextNode(memory.text)); memories.appendChild(p);
  }
  if (!found.length) memories.textContent=seenMemories.size ? 'По этому фильтру находок нет.' : 'Осматривай небольшие предметы в подвале, на чердаке и во дворе.';
  $('memory-results').textContent=`Показано: ${found.length}`;
}
$('memory-search').addEventListener('input',renderMemories);
$('memory-area').addEventListener('change',renderMemories);
function updatePersonalTaskHud(){
  const task=personalTasks.items.find(t=>t.id===personalTasks.tracked),hud=$('personal-task-hud');
  hud.classList.toggle('hidden',!task);hud.textContent=task?`ЛИЧНЫЙ ПЛАН: ${task.title} · ${AREA_NAMES[task.floor]}`:'';
}
function personalTaskChange(id,action,value){
 const result=updatePersonalTask(personalTasks,id,action,value);
 if(result.event==='invalid'){$('personal-task-status').textContent='Некорректное название или действие.';return;}
 personalTasks=result.state;updatePersonalTaskHud();queueAutosave();renderPersonalTasks();$('personal-task-status').textContent='Изменение ожидает безопасного автосохранения.';
}
function renderPersonalTasks(){
 const list=$('personal-task-list');list.replaceChildren();
 const items=filterPersonalTasks(personalTasks,{status:$('personal-task-filter').value,floor:$('personal-task-floor').value,query:$('personal-task-search').value});
 $('personal-task-count').textContent=`Показано ${items.length}; задач ${personalTasks.items.length}/${TASK_LIMIT}.`;
 for(const task of items){
  const row=document.createElement('article'),title=document.createElement('strong'),description=document.createElement('p');
  title.textContent=(task.done?'✓ ':'○ ')+task.title;
  description.textContent=`${AREA_NAMES[task.floor]} · ${task.point?'есть личная отметка':'без отметки'}${personalTasks.tracked===task.id?' · закреплена':''}`;
  row.append(title,description);
  const button=(label,action)=>{const b=document.createElement('button');b.type='button';b.className='btn small';b.textContent=label;b.addEventListener('click',action);row.appendChild(b);return b;};
  button(task.done?'Вернуть в работу':'Отметить выполненной',()=>personalTaskChange(task.id,'toggle'));
  if(!task.done)button(personalTasks.tracked===task.id?'Открепить':'Закрепить на экране',()=>personalTaskChange(task.id,'track'));
  const edit=document.createElement('input');edit.type='text';edit.maxLength=80;edit.value=task.title;edit.setAttribute('aria-label',`Новое название задачи ${task.title}`);row.appendChild(edit);
  button('Переименовать',()=>personalTaskChange(task.id,'rename',edit.value));
  if(task.point){const route=button('Открыть маршрут к отметке',()=>{
    const pins=setMapPin(mapPins,task.floor,task.point,navigationFor(task.floor));
    if(!pins){$('personal-task-status').textContent='Не удалось построить отметку на карте.';return;}
    mapPins=pins;$('map-goal').value='personal';updateTrackedGoal();queueAutosave();stopRecording();hide('journal');openMap();
   });route.disabled=task.floor!==player.floor;route.title=route.disabled?'Маршрут доступен только в этой локации.':'Заменит текущую личную отметку на этом этаже.';}
  const remove=button('Удалить',()=>{remove.hidden=true;confirm.hidden=false;cancel.hidden=false;});
  const confirm=button('Подтвердить удаление',()=>personalTaskChange(task.id,'remove'));confirm.hidden=true;
  const cancel=button('Отмена',()=>{remove.hidden=false;confirm.hidden=true;cancel.hidden=true;});cancel.hidden=true;
  list.appendChild(row);
 }
 if(!items.length)list.textContent='По этому фильтру задач нет.';
}
$('personal-task-add').addEventListener('click',()=>{
 const usePin=$('personal-task-use-pin').checked,point=mapPins[player.floor];
 if(usePin&&!point){$('personal-task-status').textContent='Сначала поставь личную отметку на карте текущей локации.';return;}
 const result=addPersonalTask(personalTasks,$('personal-task-title').value,player.floor,usePin?point:null);
 if(result.event!=='added'){$('personal-task-status').textContent=result.event==='full'?`Не больше ${TASK_LIMIT} задач.`:'Введи название до 80 символов.';return;}
 personalTasks=result.state;$('personal-task-title').value='';$('personal-task-use-pin').checked=false;queueAutosave();renderPersonalTasks();$('personal-task-status').textContent='Задача добавлена; автосохранение ждёт безопасного момента.';
});
for(const id of ['personal-task-filter','personal-task-floor','personal-task-search'])$(id).addEventListener(id==='personal-task-search'?'input':'change',renderPersonalTasks);
function renderPlayerNote(){
  const area=Number($('note-area').value), text=playerNotes[area];
  $('player-note').value=text; $('note-count').textContent=`${text.length} / ${NOTE_LIMIT}`;
}
$('note-area').addEventListener('change',renderPlayerNote);
$('player-note').addEventListener('input',()=>{
  playerNotes=setPlayerNote(playerNotes,Number($('note-area').value),$('player-note').value);
  $('note-count').textContent=`${$('player-note').value.length} / ${NOTE_LIMIT}`;
});
$('btn-journal-back').addEventListener('click', () => { stopRecording(); hide('journal'); resumeGame(); });
function mainObjectiveMarker() {
  let marker;
  if (!inventory.has('blueKey')) marker = player.floor === 0 ? [7,-4.5] : [1.1,1.3];
  else if (!inventory.has('fuse')) marker = player.floor === 0 ? (world.doors.find(d => d.lock === 'blue').open ? [-7,-12] : [0,-8]) : [1.1,1.3];
  else if (!powerOn) marker = player.floor === 0 ? [-4,4.8] : [1.1,1.3];
  else if (!inventory.has('redKey')) marker = player.floor === 1 ? [-7,-4] : [1.1,6.1];
  else if (!doorUnlocked) marker = player.floor === 1 ? [7,-12] : [1.1,6.1];
  else marker = player.floor === 0 ? [0,7.2] : [1.1,1.3];
  if (player.floor >= 2) { const exit=PORTALS.find(p=>p.from===player.floor); marker=[exit.x,exit.z]; }
  return marker;
}
function questContext(){return {floor:player.floor,powerOn,mainMarker:mainObjectiveMarker(),garage,workshop,attic,pump,secret,flashDevice,nursery,inventory,detector,locket,signalPuzzle,clockDecoy,clinic,rescue,echo,medicalCase,serviceLift,circuits,gasMask,smokeDevice,watchlights,yardTrial};}
function renderQuestBoard(){
 const context=questContext(),selected=$('map-goal').value;
 const cards=buildQuestBoard({selected,resolve:id=>id==='main'?{label:$('objective-text').textContent}:routeForOptional(id,context),query:$('quest-search').value,group:$('quest-group').value,state:$('quest-state').value});
 const list=$('quest-board-list');list.replaceChildren();$('quest-board-count').textContent=`Показано заданий: ${cards.length}`;
 for(const card of cards){
   const article=document.createElement('article');article.dataset.questId=card.id;
   const title=document.createElement('strong'),text=document.createElement('p'),button=document.createElement('button');
   title.textContent=card.title+(card.active?' · отслеживается':'')+(card.done?' · завершено':'');text.textContent=card.next;
   button.className='btn small';button.type='button';button.textContent='Показать на карте';button.disabled=!card.available||card.done;
   button.addEventListener('click',()=>{$('map-goal').value=card.id;updateTrackedGoal();stopRecording();hide('journal');openMap();});
   article.append(title,text,button);list.append(article);
 }
 if(!cards.length)list.textContent='Нет заданий по этому фильтру.';
}
for(const id of ['quest-search','quest-group','quest-state'])$(id).addEventListener(id==='quest-search'?'input':'change',renderQuestBoard);
function updateTrackedGoal() {
  const selected=$('map-goal').value;
  const optional=routeForOptional(selected,questContext());
  const stops=itinerary[player.floor];
  const label=selected==='itinerary'?(stops.length?`Следующая точка 1/${stops.length} на этом этаже.`:'В плане этого этажа нет точек.'):trackedGoalLabel(selected,optional,mapPins[player.floor]);
  const element=$('side-objective'); element.classList.toggle('hidden',!label);
  if(label) element.textContent=`ВЫБРАННЫЙ МАРШРУТ: ${label}`;
}
let clearChalkRequest=null;
function openMap() {
  clearChalkRequest=null; $('map-chalk-status').textContent='';
  state = GameState.PAUSED; document.exitPointerLock?.(); audio.stopHeartbeat();
  renderMap(); showOnly('map-screen');
}
function renderMap() {
  const c = $('map-canvas'), g = c.getContext('2d');
  const x = v => 25 + (v + 11) * 25, z = v => 25 + (v + 16) * 25;
  g.fillStyle = '#171512'; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = '#999080';
  for (const wall of world.colliders) {
    if (wall.disabled || (wall.floor || 0) !== player.floor) continue;
    g.fillRect(x(wall.minX), z(wall.minZ), Math.max(3, (wall.maxX-wall.minX)*25), Math.max(3, (wall.maxZ-wall.minZ)*25));
  }
  for (const [index,door] of world.doors.entries()) if (!door.open && (door.floor || 0) === player.floor) {
    const wall = door.collider, mark=doorMapMark(door,index,barricades);
    g.fillStyle=mark.color;
    g.fillRect(x(wall.minX), z(wall.minZ), Math.max(4, (wall.maxX-wall.minX)*25), Math.max(4, (wall.maxZ-wall.minZ)*25));
    if(mark.label){g.fillStyle=mark.color;g.font='bold 13px sans-serif';g.textAlign='center';g.fillText(mark.label,x((wall.minX+wall.maxX)/2),z((wall.minZ+wall.maxZ)/2)-7);}
  }
  for(const index of wedges.doors){const door=world.doors[index];if((door.floor||0)!==player.floor)continue;
    const wall=door.collider;g.fillStyle='#d9bd8e';g.font='bold 13px sans-serif';g.textAlign='center';g.fillText('КЛ',x((wall.minX+wall.maxX)/2),z((wall.minZ+wall.maxZ)/2)-7);
  }
  g.font = '15px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#dfd2bb';
  const labels = player.floor ? [['Спальня',-7,3],['Гостиная',7,3],['Комната',-7,-4],['Комната',7,-4],['Архив',-7,-11],['Кабинет',7,-11]] : [['Библиотека',-7,-9.3],['Архив',0,-9.3],['Детская',7,-9.3],['Спальня',-7,-2.2],['Ванная',0,-2.2],['Кухня',7,-2.2],['Гостиная',-8,1],['Прихожая',0,2],['Кабинет',8,1]];
  if (player.floor >= 2) labels.splice(0,labels.length,...(player.floor===2 ? [['Подвал',-6,-8],['Мастерская',6,-8]] : player.floor===3 ? [['Чердак',0,-8]] : player.floor===4 ? [['Двор',-5,0],['Гараж',6,-11]] : player.floor===6 ? [['Приёмная',0,3],['Палата',0,-4],['Кабинет',0,-11]] : [['Старый ход',0,3],['Решётка',0,-12]]));
  for (const [label, px, pz] of labels) g.fillText(label, x(px), z(pz));
  let marker=mainObjectiveMarker();
  const selected=$('map-goal').value;
  const optional=routeForOptional(selected,{floor:player.floor,powerOn,mainMarker:marker,garage,workshop,attic,pump,secret,flashDevice,nursery,inventory,detector,locket,signalPuzzle,clockDecoy,clinic,rescue,echo,medicalCase,serviceLift,circuits,gasMask,smokeDevice,watchlights,yardTrial});
  $('map-goal-status').textContent=optional ? optional.label : 'Основная цель: '+$('objective-text').textContent;
  if(optional && !optional.complete) marker=[optional.x,optional.z];
  if(optional?.complete) marker=null;
  if(selected==='personal') {
    const pin=mapPins[player.floor]; marker=pin?[pin.x,pin.z]:null;
    $('map-goal-status').textContent=pin?'Личная отметка на текущем этаже.':'На этом этаже отметки нет. Нажми на карту или поставь отметку у себя.';
  }
  if(selected==='itinerary'){
    const stops=itinerary[player.floor];marker=stops.length?[stops[0].x,stops[0].z]:null;
    $('map-goal-status').textContent=stops.length?`План этажа: точек осталось ${stops.length}; маршрут проходит их по порядку.`:'В плане этого этажа нет точек. Поставь личную отметку и добавь её в план.';
  }
  $('itinerary-status').textContent=`Точек на этом этаже: ${itinerary[player.floor].length}/${ITINERARY_LIMIT}. При выбранном плане точка засчитывается при приближении; состояние сохраняется с игрой.`;
  const pin=mapPins[player.floor];
  $('map-pin-status').textContent=pin?`Отметка: X ${pin.x.toFixed(2)}, Z ${pin.z.toFixed(2)}. Сохрани игру, чтобы не потерять её.`:'Отметки на текущем этаже нет.';
  // Route treats doors that the player can unlock as passable and points to
  // the first objective; the player still has to interact with each door.
  const routeColliders=mapRouteColliders(world.colliders,world.doors,inventory,barricades);
  const routeGrid = marker ? new NavigationGrid(routeColliders, player.floor) : null;
  const safety=$('map-safety-route').checked,zones=hazardZones({floor:player.floor,powerOn,watchlights,circuits,clinic,pump});
  const list=$('map-safety-zones');list.replaceChildren();
  if(safety)for(const zone of zones){const item=document.createElement('li');item.textContent=zone.label;list.appendChild(item);}
  if(safety){g.fillStyle='rgba(235,130,80,.18)';for(const zone of zones){g.beginPath();if(zone.type==='circle')g.arc(x(zone.x),z(zone.z),zone.r*25,0,Math.PI*2);else g.rect(x(zone.minX),z(zone.minZ),(zone.maxX-zone.minX)*25,(zone.maxZ-zone.minZ)*25);g.fill();}}
  const penalty=routeGrid&&safety?hazardPenaltyGrid(routeGrid,zones):null;
  const weighted=routeGrid&&penalty?{search:(from,to,collectAll=false)=>routeGrid.search(from,to,collectAll,penalty),toPosition:id=>routeGrid.toPosition(id)}:routeGrid;
  const calculate=grid=>{
    const legs=grid&&selected==='itinerary'?itineraryRoute(grid,{x:player.pos.x,z:player.pos.z},itinerary[player.floor]):null;
    const result=legs?.length?{...legs[0],reached:legs.every(leg=>leg.reached),weighted:legs.every(leg=>leg.weighted),path:legs.flatMap(leg=>leg.path)}:grid?grid.search(player.pos,{x:marker[0],z:marker[1]}):null;
    return {legs,result};
  };
  const {legs,result:routeResult}=calculate(weighted),route=routeResult?.path || [];
  if(!safety)$('map-safety-summary').textContent='Обход опасных зон выключен; используется обычный маршрут.';
  else if(!routeResult||routeResult.start===undefined)$('map-safety-summary').textContent=`Обозначено зон: ${zones.length}. Выбери цель для расчёта.`;
  else{
    const start=routeGrid.toPosition(routeResult.start),normal=calculate(routeGrid).result;
    const saferRisk=hazardDistance(start,route,zones),normalRisk=normal?.start===undefined?null:hazardDistance(routeGrid.toPosition(normal.start),normal.path,zones);
    $('map-safety-summary').textContent=`Обозначено зон: ${zones.length}. В зонах: выбранный путь около ${saferRisk.toFixed(1)} м${normalRisk===null?'':`, обычный около ${normalRisk.toFixed(1)} м`}. `+(routeResult.weighted?'Обход приблизительный и не гарантирует безопасность.':'Цель заблокирована или недоступна: хотя бы один участок рассчитан без обхода опасностей.');
  }
  const routeText=$('map-directions'),routeSummary=$('map-distance');routeText.replaceChildren();
  if(!routeResult){routeSummary.textContent='Нет выбранного маршрута на этом этаже.';}
  else if(routeResult.start===undefined){routeSummary.textContent='Построить маршрут из текущего положения не удалось.';}
  else {
    const directions=mapDirections(routeGrid.toPosition(routeResult.start),route,routeResult.reached);
    routeSummary.textContent=directions.segments.length ? `Примерная длина ${directions.reached?'до ориентира':'до ближайшей доступной точки'}: ${directions.distance.toFixed(1)} м. Стороны света относятся к карте, не к направлению взгляда. Двери по пути нужно открывать вручную.` : (routeResult.reached?'Ты уже рядом с ориентиром.':'Путь заблокирован у текущей позиции.');
    if(legs?.length){
      for(const [index,leg] of legs.entries()){
        if(leg.start===undefined)break;
        const group=document.createElement('li');group.textContent=`Точка ${index+1}${leg.reached?'':' · путь перекрыт'}`;
        const steps=document.createElement('ol'),part=mapDirections(routeGrid.toPosition(leg.start),leg.path,leg.reached);
        for(const segment of part.segments){const item=document.createElement('li');item.textContent=formatMapDirection(segment);steps.appendChild(item);}
        if(part.omitted){const item=document.createElement('li');item.textContent=`Ещё поворотов: ${part.omitted}.`;steps.appendChild(item);}
        group.appendChild(steps);routeText.appendChild(group);
      }
    }else{
      for(const segment of directions.segments){const item=document.createElement('li');item.textContent=formatMapDirection(segment);routeText.appendChild(item);}
      if(directions.omitted){const item=document.createElement('li');item.textContent=`Ещё поворотов: ${directions.omitted}. Полный путь показан на карте.`;routeText.appendChild(item);}
    }
  }
  if(routeResult && !routeResult.reached) $('map-goal-status').textContent+=' Маршрут показан до ближайшей доступной точки; проверь замки и баррикады.';
  if (route.length) {
    g.strokeStyle = '#9fc3bc'; g.lineWidth = 3; g.setLineDash([5,5]); g.beginPath(); g.moveTo(x(player.pos.x), z(player.pos.z));
    for (const point of route) g.lineTo(x(point.x), z(point.z));
    g.stroke(); g.setLineDash([]);
  }
  g.fillStyle = '#94c4a7';
  for (const place of world.interactables) if (place.id === 'hide' && (place.floor || 0) === player.floor) {
    g.fillRect(x(place.pos.x)-4,z(place.pos.z)-4,8,8);
  }
  const alarmMarkers=motionAlarms.armed.map((item,i)=>({...item,id:`motion-alarm-${i}`,kind:'motionAlarm',pos:item}));
  const overlay=mapMarkers([...world.interactables,...alarmMarkers],{floor:player.floor,category:$('map-overlay').value,seenMemories,usedRadios});
  for(const item of overlay){g.fillStyle=item.color; g.beginPath(); g.arc(x(item.x),z(item.z),6,0,Math.PI*2); g.fill(); g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText(item.symbol,x(item.x),z(item.z)-9);}
  $('map-overlay-count').textContent=overlay.length ? `Доступно на этом этаже: ${overlay.length}` : 'На этом этаже отметок выбранного типа нет.';
  $('map-overlay-legend').textContent=mapMarkerLegend(overlay);
  // Portal markers distinguish floor transfers from the main objective.
  g.strokeStyle = '#7fbdd5'; g.lineWidth = 2;
  for (const portal of [...PORTALS,...liftTransitions(serviceLift)].filter(p=>p.from===player.floor)) {
    g.beginPath(); g.moveTo(x(portal.x),z(portal.z)-7); g.lineTo(x(portal.x)+7,z(portal.z));
    g.lineTo(x(portal.x),z(portal.z)+7); g.lineTo(x(portal.x)-7,z(portal.z)); g.closePath(); g.stroke();
  }
  if(settings.mapFog) {
    const revealed=new Set(exploration[player.floor]); g.fillStyle='rgba(3,5,7,.95)';
    for(let row=0;row<MAP_ROWS;row++) for(let col=0;col<MAP_COLS;col++) if(!revealed.has(row*MAP_COLS+col)) g.fillRect(x(-11+2*col),z(-16+2*row),50,50);
  }
  if($('map-chalk').checked){
    g.lineWidth=3;
    for(const mark of chalkMarks.filter(m=>m.floor===player.floor)){
      const type=mark.type??'route';g.strokeStyle=type==='danger'?'#e88983':type==='checked'?'#a4d4b5':'#e8d9ad';
      if(type==='danger'){
        g.beginPath();g.moveTo(x(mark.x)-6,z(mark.z)-6);g.lineTo(x(mark.x)+6,z(mark.z)+6);g.moveTo(x(mark.x)+6,z(mark.z)-6);g.lineTo(x(mark.x)-6,z(mark.z)+6);g.stroke();
      } else if(type==='checked'){
        g.beginPath();g.arc(x(mark.x),z(mark.z),7,0,Math.PI*2);g.stroke();
      } else {
        g.beginPath();g.moveTo(x(mark.x),z(mark.z));g.lineTo(x(mark.x-Math.sin(mark.yaw)*.6),z(mark.z-Math.cos(mark.yaw)*.6));g.stroke();
        g.beginPath();g.arc(x(mark.x),z(mark.z),3,0,Math.PI*2);g.stroke();
      }
    }
  }
  $('map-chalk-count').textContent=`Метки на этом этаже: ${chalkMarks.filter(m=>m.floor===player.floor).length}; доступно: ${MAX_CHALK_MARKS-chalkMarks.length}. Стрелка — путь, крест — опасность, круг — проверено (не гарантия безопасности).`;
  if(pin) { g.strokeStyle='#ff90cb'; g.lineWidth=3; g.strokeRect(x(pin.x)-8,z(pin.z)-8,16,16); }
  if(marker) { g.fillStyle = '#f5c74e'; g.beginPath(); g.arc(x(marker[0]), z(marker[1]), 8, 0, Math.PI*2); g.fill(); }
  if(selected==='itinerary')for(const [i,stop] of itinerary[player.floor].entries()){
    g.fillStyle='#e2b7f1';g.beginPath();g.arc(x(stop.x),z(stop.z),9,0,Math.PI*2);g.fill();g.fillStyle='#17121b';g.font='bold 12px sans-serif';g.fillText(String(i+1),x(stop.x),z(stop.z)+4);
  }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x(player.pos.x), z(player.pos.z), 7, 0, Math.PI*2); g.fill();
  g.strokeStyle = '#fff'; g.beginPath(); g.moveTo(x(player.pos.x), z(player.pos.z)); g.lineTo(x(player.pos.x-Math.sin(player.yaw)*.65), z(player.pos.z-Math.cos(player.yaw)*.65)); g.stroke();
}
function placePersonalPin(point) {
  const pins=setMapPin(mapPins,player.floor,point,navigationFor(player.floor));
  if(!pins) { $('map-pin-status').textContent='Точка вне карты или недоступна.'; return; }
  mapPins=pins; $('map-goal').value='personal'; renderMap(); updateTrackedGoal();
}
$('map-canvas').addEventListener('click',event=>{
  const canvas=$('map-canvas'), bounds=canvas.getBoundingClientRect();
  const point=mapPixelToWorld((event.clientX-bounds.left)*canvas.width/bounds.width,(event.clientY-bounds.top)*canvas.height/bounds.height);
  placePersonalPin(point);
});
$('btn-pin-here').addEventListener('click',()=>placePersonalPin(player.pos));
$('btn-pin-coordinates').addEventListener('click',()=>{
  const xs=$('pin-x').value, zs=$('pin-z').value;
  placePersonalPin(xs!=='' && zs!==''?{x:Number(xs),z:Number(zs)}:null);
});
$('btn-pin-clear').addEventListener('click',()=>{ mapPins[player.floor]=null; renderMap(); updateTrackedGoal(); });
$('btn-itinerary-add').addEventListener('click',()=>{
  const result=addItineraryStop(itinerary,player.floor,mapPins[player.floor]);itinerary=result.state;
  if(result.event==='added'){$('map-goal').value='itinerary';renderMap();updateTrackedGoal();}
  else $('itinerary-status').textContent={invalid:'Сначала поставь личную отметку на этом этаже.',duplicate:'Эта точка уже добавлена.',full:`В плане не больше ${ITINERARY_LIMIT} точек на этаж.`}[result.event];
});
$('btn-itinerary-remove').addEventListener('click',()=>{itinerary=removeItineraryStop(itinerary,player.floor);renderMap();updateTrackedGoal();});
$('map-goal').addEventListener('change',()=>{renderMap();updateTrackedGoal();});
$('map-overlay').addEventListener('change',renderMap);
$('map-safety-route').addEventListener('change',renderMap);
$('map-chalk').addEventListener('change',renderMap);
$('btn-clear-chalk-floor').addEventListener('click',()=>{
  const floor=player.floor, signature=JSON.stringify(chalkMarks), count=chalkMarks.filter(m=>m.floor===floor).length;
  if(!count){clearChalkRequest=null;$('map-chalk-status').textContent='На этом этаже нет меток.';return;}
  if(!clearChalkRequest||clearChalkRequest.floor!==floor||clearChalkRequest.signature!==signature||performance.now()>clearChalkRequest.expires){
    clearChalkRequest={floor,signature,expires:performance.now()+10000};
    $('map-chalk-status').textContent=`Чтобы убрать ${count} меток этого этажа, нажми ещё раз в течение 10 секунд. Остальные этажи не изменятся.`;return;
  }
  chalkMarks=clearChalkFloor(chalkMarks,floor);clearChalkRequest=null;updateChalkMarks();renderMap();
  $('map-chalk-status').textContent='Метки этого этажа убраны. Сохрани игру, чтобы сохранить изменения.';
});
$('map-discovery').addEventListener('change',e=>{settings.mapFog=e.target.checked;applySettings();renderMap();});
$('btn-map-back').addEventListener('click', () => { hide('map-screen'); resumeGame(); });


// Reuse per-frame temporaries to avoid allocating vectors in the hot loop.
const frameForward=new THREE.Vector3(), frameRight=new THREE.Vector3(), frameMove=new THREE.Vector3();
const frameLightDirection=new THREE.Vector3(), frameMonsterTarget=new THREE.Vector3(), frameMonsterDirection=new THREE.Vector3();
// ---------- обновление игрока ----------
function updatePlayer(dt) {
  smokeDevice=tickSmoke(smokeDevice,dt);updateSmokeStatus();
  stats.seconds+=dt; visitArea(player.floor);
  if(yardTrial.status==='active'){yardTrialAction('tick');refreshYardTrialStatus();}
  if(activeMedical){
    const result=tickMedicalUse(medicalKit,activeMedical,dt,medicalContext());medicalKit=result.state;activeMedical=result.active;player.sanity=result.sanity;player.stamina=result.stamina;
    if(result.event==='cancel')showToast('Применение ампулы прервано; она не израсходована.',3500);
    if(result.event==='full')showToast('Показатель уже восстановился: ампула сохранена.',3500);
    if(result.event==='complete'){if(contract.id==='noAid'){contract=contractAction(contract,'aid');updateContractStatus();}noiseField.add({kind:'medical',floor:player.floor,x:player.pos.x,z:player.pos.z,life:AID_NOISE});monster.pathTimer=0;audio.pickup();queueAutosave();showToast('Ампула применена. Упаковка шумит и может привлечь Хранителя.',4500);}
  }
  updateMedicalKitStatus();
  if($('map-goal').value==='itinerary' && itinerary[player.floor].length){
    const stop=itinerary[player.floor][0],near=Math.hypot(player.pos.x-stop.x,player.pos.z-stop.z)<ITINERARY_RADIUS;
    if(near&&hasLOS(player.pos,stop)){
      const result=reachItineraryStop(itinerary,player.floor,{x:player.pos.x,z:player.pos.z});itinerary=result.state;
      if(result.event==='reached'){showToast(itinerary[player.floor].length?`Точка достигнута. Осталось: ${itinerary[player.floor].length}.`:'Все точки этого этажа достигнуты.',3500);updateTrackedGoal();queueAutosave();}
    }
  }
  if(activeGrounding || grounding.cooldown>0){
    const result=tickGrounding(grounding,activeGrounding,dt,groundingContext(movementPressed()));
    grounding=result.state;activeGrounding=result.active;player.sanity=result.sanity;updateGroundingStatus();
    if(result.event==='cancel')showToast('Упражнение прервано; рассудок не восстановлен.',3500);
    if(result.event==='complete'){if(contract.id==='noAid'){contract=contractAction(contract,'aid');updateContractStatus();}showToast('Ты собрался с мыслями: рассудок +18%. Дальше нужен отдых.',4500);queueAutosave();}
  }
  if(activeListening||listening.cooldown>0){
    const door=activeListening?world.doors[activeListening.doorIndex]:null;
    const item=door?world.interactables.find(i=>i.id==='door'&&i.door===door):null;
    const result=tickListening(listening,activeListening,dt,{held:!!keys[bindings.listen],moving:movementPressed(),hidden:player.hidden,floor:player.floor,closed:!!door&&!door.open,distance:item?player.pos.distanceTo(item.pos):Infinity,visible:!!item&&hasLOS(player.pos,item.pos,door.collider),monsterActive:monster.active,sameFloor:monster.floor===player.floor,monsterMoving:!!monster.moving,monsterDistance:item?monster.pos.distanceTo(item.pos):Infinity,opposite:!!door&&oppositeDoorSides(door.collider,player.pos,monster.pos),clearPath:!!item&&hasLineOfSight(world.colliders,player.floor,item.pos,monster.pos,door.collider)});
    listening=result.state;activeListening=result.active;updateListeningStatus();
    if(result.event==='cancel')showToast('Прислушивание прервано.',2500);
    if(result.event==='heard'){audio.monsterStep(0,.25);showToast('Слышны шаги за дверью. Это только звук в данный момент.',4500);queueAutosave();}
    if(result.event==='quiet'){showToast('Явных шагов не слышно. Тишина не гарантирует безопасность.',4500);queueAutosave();}
  }
  const timedSave=tickAutosaveInterval(autosaveElapsed,dt,settings.autosaveInterval,!!autosavePending);
  autosaveElapsed=timedSave.elapsed; if(timedSave.due) queueAutosave();
  if(detector.remaining>0||detector.cooldown>0) detector=tickDetector(detector,dt);
  updateDetectorStatus();
  if(player.floor===5){tunnelDripTimer-=dt;if(tunnelDripTimer<=0){audio.tunnelDrip();tunnelDripTimer=3+Math.random()*4;}}
  const cell=explorationCell(player.pos), key=cell?`${player.floor}:${cell.x}:${cell.z}`:'';
  if(key && key!==lastExplorationCell){revealArea(exploration,player.floor,player.pos);lastExplorationCell=key;}
  trackerTimer-=dt; if(trackerTimer<=0){trackerTimer=.5;updateTrackedGoal(); if(settings.compass) $('compass').textContent=`НАПРАВЛЕНИЕ: ${compassDirection(player.yaw)}`;}
  distractionCooldown = Math.max(0, distractionCooldown - dt);
  for(const expired of noiseField.tick(dt))
    if(expired.kind==='radio' && expired.floor===player.floor) showToast('Радио смолкло.',2000);
  for(const sound of noiseField.sources) if(sound.kind==='radio'){
    sound.pulse-=dt;
    if(sound.pulse<=0){sound.pulse=3;if(sound.floor===player.floor){const cue=environmentSound('radio',sound);audio.radioPulse(cue.pan,cue.gain);}}
  }
  if(activeClock || clockDecoy.cooldown>0){
    const clockTick=tickClock(clockDecoy,activeClock,dt);clockDecoy=clockTick.state;activeClock=clockTick.active;
    if(clockTick.event==='ring'){
      noiseField.add({kind:'clock',x:activeClock.x,z:activeClock.z,floor:activeClock.floor,life:CLOCK_RING});
      monster.pathTimer=0;if(activeClock.floor===player.floor)showToast('Будильник зазвонил. Хранитель может проверить звук, если не преследует тебя.',5000);
    }
    if(activeClock?.phase==='ringing'){
      activeClock.pulse-=dt;
      if(activeClock.pulse<=0){
        activeClock.pulse=1.6;
        if(activeClock.floor===player.floor){const sound=environmentSound('clock',activeClock);audio.clockRing(sound.pan,sound.gain);}
      }
    }
    updateClockStatus();
  }
  if(activeEcho){
    if(player.floor!==6||player.hidden){activeEcho=null;showToast('Музыкальный раунд прерван; пройденные раунды сохранены.',4000);}
    else {const step=tickEcho(echo,activeEcho,dt);echo=step.state;activeEcho=step.active;if(step.event==='note')audio.echoTone(step.note);}
    updateEchoStatus();
  }
  if(activeRescue){
    const step=tickRescueCall(rescue,activeRescue,dt);rescue=step.state;activeRescue=step.active;
    if(activeRescue){activeRescue.pulse-=dt;if(activeRescue.pulse<=0){activeRescue.pulse=3;if(player.floor===RESCUE_CONSOLE.floor){const cue=environmentAcoustics('radio',RESCUE_CONSOLE,player.pos,player.yaw,!hasLOS(RESCUE_CONSOLE,player.pos));audio.radioPulse(cue.pan,cue.gain);}}}
    if(step.event==='called'){extras.updateRescue(rescue);milestone('rescue');queueAutosave();showToast('Сигнал передан. Аварийный выход в дальней палате лечебницы.',6000);}
    updateRescueStatus();
  }
  if(activeRecharge){
    const step=tickRecharger(recharger,activeRecharge,dt);recharger=step.state;activeRecharge=step.active;
    if(activeRecharge){activeRecharge.pulse-=dt;if(activeRecharge.pulse<=0){activeRecharge.pulse=3;if(player.floor===RECHARGER.floor){const cue=environmentAcoustics('radio',RECHARGER,player.pos,player.yaw,!hasLOS(RECHARGER,player.pos));audio.radioPulse(cue.pan,cue.gain);}}}
    if(step.event==='ready'){if(player.floor===RECHARGER.floor)showToast('Зарядная станция закончила работу. Батарейку можно забрать в подвале.',5000);queueAutosave();}
    updateRechargerStatus();
  }
  $('splash-status').classList.toggle('hidden',!noiseField.onFloor('splash',player.floor));
  $('electric-noise').classList.toggle('hidden',!noiseField.onFloor('electric',player.floor));
  $('lift-noise').classList.toggle('hidden',!noiseField.onFloor('lift',player.floor));
  $('medical-case-noise').classList.toggle('hidden',!noiseField.onFloor('case',player.floor));
  $('clinic-cough-status').classList.toggle('hidden',!noiseField.onFloor('gas',player.floor));
  $('alarm-status').classList.toggle('hidden',!noiseField.onFloor('wire',player.floor));
  $('lamp-noise-status').classList.toggle('hidden',!noiseField.onFloor('lamp',player.floor));
  const dynamoNoise=noiseField.onFloor('dynamo',player.floor),signalNoise=noiseField.onFloor('signal',player.floor);
  $('dynamo-status').classList.toggle('hidden',!dynamoNoise&&!signalNoise);
  $('dynamo-status').textContent=dynamoNoise&&signalNoise?'Генератор и приёмник шумят':signalNoise?'Помехи приёмника шумят':'Генератор шумит';
  if (projectile) {
    projectile.time += dt;
    const p=projectilePosition(projectile.start,projectile.end,projectile.time/FLIGHT_DURATION);
    stone.position.set(p.x,p.y,p.z); stone.rotation.x += dt*10; stone.rotation.z += dt*7;
    stone.visible = projectile.floor === player.floor;
    if (projectile.time >= FLIGHT_DURATION) {
      const impact=noiseField.add({kind:'stone',x:projectile.end.x,z:projectile.end.z,floor:projectile.floor,life:DISTRACTION_DURATION});
      if (monster.mode !== 'hunt') monster.pathTimer = 0;
      if (projectile.floor === player.floor) {
        const sound=environmentSound('stone',impact);audio.stoneImpact(sound.pan,sound.gain);
        showToast('Камень упал. Монстр может проверить звук.', 2200);
      }
      projectile=null; stone.visible=false;
    }
  }
  const speedBase = player.crouch ? 1.6 : 3.4;
  const wantRun = sprintRequested(settings.toggleSprint,sprintLatched,Boolean(keys['ShiftLeft'] || keys['ShiftRight']));
  const wantsMove = keys['KeyW'] || keys['KeyA'] || keys['KeyS'] || keys['KeyD'] || keys['ArrowUp'] || keys['ArrowDown'] || keys['ArrowLeft'] || keys['ArrowRight'];
  player.running = Boolean(wantRun && wantsMove && player.stamina > 1 && !player.crouch && !player.hidden);
  let speed = speedBase;
  if (player.running) speed = 5.6;

  speed *= movementWaterMultiplier(player.floor,player.pos,pump);

  const fwd = frameForward.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  const right = frameRight.set(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const move = frameMove.set(0,0,0);
  if (keys['KeyW'] || keys['ArrowUp']) move.add(fwd);
  if (keys['KeyS'] || keys['ArrowDown']) move.sub(fwd);
  if (keys['KeyD'] || keys['ArrowRight']) move.add(right);
  if (keys['KeyA'] || keys['ArrowLeft']) move.sub(right);

  player.moving = !player.hidden && move.lengthSq() > 0;
  if(player.running&&player.moving&&contract.id==='noSprint'&&contract.violations===0){contract=contractAction(contract,'sprint');updateContractStatus();queueAutosave();}
  if (player.moving) {
    move.normalize().multiplyScalar(speed * dt);
    const previousX=player.pos.x, previousZ=player.pos.z;
    player.pos.add(move);
    collide(player.pos, player.radius);
    const travelled=Math.hypot(player.pos.x-previousX,player.pos.z-previousZ);
    stats.distance+=travelled;
    if(travelled < speed*dt*.05) { player.moving=false; player.running=false; }
    // шаги
    player.bobPhase += dt * (player.running ? 11 : 7);
    player.stepTimer -= dt;
    if (player.moving && player.stepTimer <= 0) {
      audio.footstep(player.running);
      player.stepTimer = player.running ? 0.32 : 0.5;
    }
  }

  const wet=inFlood(player.floor,player.pos,pump);$('flood-status').classList.toggle('hidden',!wet);
  if(wet){const label=`ВОДА: ходьба и бег слышны; ${keyLabel(bindings.crouch)} — красться тише`;if($('flood-status').textContent!==label)$('flood-status').textContent=label;}
  const splash=stepFloodNoise(floodNoiseElapsed,{floor:player.floor,position:player.pos,pump,moving:player.moving,running:player.running,crouch:player.crouch,hidden:player.hidden,dt});floodNoiseElapsed=splash.elapsed;
  if(splash.splash){noiseField.add({kind:'splash',floor:player.floor,x:player.pos.x,z:player.pos.z,life:SPLASH_NOISE});monster.pathTimer=0;audio.waterSplash();}
  player.peeking=player.hidden && Boolean(keys[bindings.peek]);
  $('hiding-mask').classList.toggle('peeking',player.peeking);
  const sprungWire=tripWire(wires,{floor:player.floor,position:player.pos,moving:player.moving});
  if(sprungWire.wire){
    wires=sprungWire.state;extras.updateWires(wires);noiseField.add({kind:'wire',x:sprungWire.wire.x,z:sprungWire.wire.z,floor:player.floor,life:WIRE_DURATION});
    monster.pathTimer=0;audio.snare();queueAutosave();$('alarm-status').classList.remove('hidden');
    showToast('Растяжка сработала! Звонок может привлечь Хранителя. Следующую можно обезвредить заранее.',6000);
  }
  if(player.running && player.moving) player.stamina=Math.max(0,player.stamina-22*dt);
  else player.stamina=Math.min(100,player.stamina+yardTrialRecovery(signalStaminaRecovery(staminaRecoveryRate(player.sanity,settings.stressEffects),signalPuzzle),yardTrial)*dt);
  if(settings.toggleSprint && player.stamina<=1 && sprintLatched){sprintLatched=false; $('sprint-status').classList.add('hidden');}

  const bobY = settings.bob && player.moving ? Math.sin(player.bobPhase) * 0.035 : 0;
  const eyeH = player.crouch ? 1.15 : player.eyeH;
  camera.position.set(player.pos.x, player.floor * 3.4 + eyeH + bobY, player.pos.z);
  viewTorch.visible = !player.hidden;
  viewTorch.rotation.z = settings.bob && player.moving ? Math.sin(player.bobPhase) * .025 : 0;
  camera.rotation.set(player.pitch, player.yaw, settings.bob && player.moving ? Math.sin(player.bobPhase * 0.5) * 0.006 : 0);

  // фонарь
  flashlight.position.copy(camera.position);
  const dir = frameLightDirection.set(0, 0, -1).applyEuler(camera.rotation);
  flashlight.target.position.copy(camera.position).add(dir.multiplyScalar(10));
  if (player.flashlightOn) {
    player.battery = Math.max(0, player.battery - flashlightDrainRate(workshop) * dt);
    let intensity = 60;
    if (player.battery < 20) intensity = settings.scareLevel === 'off' ? 40 : 60 * (0.55 + Math.random() * 0.45); // мерцание
    if (player.battery <= 0) intensity = 0;
    flashlight.intensity = intensity;
  } else {
    flashlight.intensity = 0;
    player.battery = Math.min(100, player.battery + 1.5 * dt);
  }

  // Local illumination uses the same collision-based line of sight as the Guardian.
  areaLit=playerInWorkLight(workLights,{floor:player.floor,position:player.pos,hidden:player.hidden,visible:hasLOS});
  $('work-light-status').classList.toggle('hidden',!areaLit);
  // рассудок
  const distToMonster = player.floor === monster.floor ? player.pos.distanceTo(monster.pos) : Infinity;
  let drain = darknessSanityDrain({flashlightOn:player.flashlightOn,battery:player.battery,areaLit});
  armedQuarantine=tickQuarantine(armedQuarantine,{seconds:stats.seconds,floor:player.floor,distance:Math.hypot(player.pos.x-QUARANTINE_CONSOLE.x,player.pos.z-QUARANTINE_CONSOLE.z)});
  const quarantineStatus=$('quarantine-status');quarantineStatus.classList.toggle('hidden',!armedQuarantine);
  if(armedQuarantine){const text=`КАРАНТИН: повторное ${keyLabel(bindings.interact)} — завершить игру · ${Math.ceil(armedQuarantine.expires-stats.seconds)} с · отойди для отмены`;if(quarantineStatus.textContent!==text)quarantineStatus.textContent=text;}
  extras.updateWatchlights(watchlights,powerOn,stats.seconds);
  const watched=stepWatchlights(watchlights,{floor:player.floor,position:player.pos,seconds:stats.seconds,powerOn,hidden:player.hidden,crouch:player.crouch,moving:player.moving,visible:(source,target)=>hasLOS(source,target)&&!smokeObscures(smokeDevice,player.floor,source,target)});watchlights=watched.state;
  if(watched.alarm){noiseField.add({kind:'watch',floor:player.floor,x:watched.alarm.x,z:watched.alarm.z,life:WATCH_NOISE});monster.pathTimer=0;audio.snare();queueAutosave();showToast('Датчик движения сработал: сигнал может привлечь Хранителя.',5000);}
  const nearbyWatch=WATCHLIGHTS.find(c=>c.floor===player.floor&&!watchlights.disabled.includes(c.id)&&powerOn&&Math.hypot(c.x-player.pos.x,c.z-player.pos.z)<=WATCH_RANGE+1);
  const watchStatus=$('watch-status'),watchRinging=noiseField.onFloor('watch',player.floor);watchStatus.classList.toggle('hidden',!nearbyWatch&&!watchRinging);
  if(nearbyWatch||watchRinging){const text=watchRinging?'ДАТЧИК: сигнал шумит и может привлечь Хранителя':'ДАТЧИК: движущийся луч реагирует на движение; крадись';if(watchStatus.textContent!==text)watchStatus.textContent=text;}
  extras.updateCircuits(circuits,powerOn,stats.seconds);
  const nearbyCircuit=CIRCUITS.find(c=>c.floor===player.floor&&Math.hypot(c.x-player.pos.x,c.z-player.pos.z)<2&&!circuits.disabled.includes(c.id));
  const circuitStatus=$('circuit-status');circuitStatus.classList.toggle('hidden',!nearbyCircuit);
  if(nearbyCircuit){const phase=circuitPhase(nearbyCircuit,stats.seconds,powerOn,circuits.disabled);const name={off:'ОБЕСТОЧЕН',safe:'БЕЗОПАСНО',warning:'СКОРО РАЗРЯД',live:'ОПАСНО'}[phase.phase];const text=`КАБЕЛЬ: ${name}${phase.phase==='off'?'':` · ${Math.ceil(phase.seconds)} с`}`;if(circuitStatus.textContent!==text)circuitStatus.textContent=text;}
  const electrical=stepCircuits(circuits,{floor:player.floor,position:player.pos,seconds:stats.seconds,powerOn,hidden:player.hidden});circuits=electrical.state;
  if(electrical.hit){player.stamina=Math.max(0,player.stamina-CIRCUIT_STAMINA);noiseField.add({kind:'electric',floor:player.floor,x:electrical.hit.x,z:electrical.hit.z,life:CIRCUIT_NOISE});monster.pathTimer=0;audio.snare();showToast('Разряд расходует выносливость и шумит. Отойди и дождись зелёной фазы.',5000);}
  const inGas=isPlayerInClinicGas(),maskTick=tickGasMask(gasMask,inGas,dt);gasMask=maskTick.state;updateGasMaskStatus();
  const exposed=maskTick.unprotected>0;
  $('clinic-gas-status').classList.toggle('hidden',!inGas);
  if(inGas){const text=gasMask.active?`УТЕЧКА ГАЗА: респиратор защищает, осталось ${Math.ceil(gasMask.charge)} с фильтра`:`УТЕЧКА ГАЗА: отойди или перекрой видимый вентиль — рассудок снижается, через ${caseCoughDelay(GAS_COUGH_DELAY,medicalCase)} секунд начнётся кашель`;if($('clinic-gas-status').textContent!==text)$('clinic-gas-status').textContent=text;}
  if(maskTick.exhausted)showToast('Фильтр респиратора исчерпан. Отойди от газа или установи запасной на столе.',5000);
  if(exposed&&dt>0)drain+=GAS_DRAIN*maskTick.unprotected/dt;
  const gasStep=advanceGasExposure(maskTick.unprotected<dt?0:gasExposure,exposed,maskTick.unprotected,caseCoughDelay(GAS_COUGH_DELAY,medicalCase));gasExposure=gasStep.elapsed;
  if(gasStep.cough){
    noiseField.add({kind:'gas',floor:player.floor,x:player.pos.x,z:player.pos.z,life:GAS_COUGH_NOISE});
    monster.pathTimer=0;audio.cough();showToast('Кашель может привлечь Хранителя. Отойди от газа или перекрой вентиль.',4500);
  }
  if (monster.active && distToMonster < 6) drain += (6 - distToMonster) * 1.6;
  if (monster.active && distToMonster < 14 && hasLOS(player.pos, monster.pos)) drain += 1.4;
  if (drain > 0) player.sanity = Math.max(15, player.sanity - locketSanityDrain(drain,locket) * dt);
  else player.sanity = Math.min(100, player.sanity + 2.5 * dt);
  if (player.sanity <= 0) {
    die('Рассудок не выдержал. Ты сел в углу и стал смеяться вместе с Ним.');
    return;
  }

  // сердцебиение
  const danger = monster.active ? Math.max(0, 1 - distToMonster / 12) : 0;
  heartbeatLevel = danger;
  if (danger > 0.25) audio.heartbeat(danger);
  else audio.stopHeartbeat();

  // шёпот
  whisperTimer -= dt;
  if (whisperTimer <= 0) {
    whisperTimer = 9 + Math.random() * 14;
    if (monster.active) audio.whisper();
  }

  // HUD
  if(settings.exposureHints){
    const hint=exposureHint(player,areaLit),status=$('exposure-status');
    if(status.textContent!==hint)status.textContent=hint;
  }
  setMeter('sanity-fill',player.sanity);
  const stress=stressMessage(player.sanity,settings.stressEffects),stressStatus=$('stress-status');
  if(stressStatus.textContent!==stress)stressStatus.textContent=stress;
  stressStatus.classList.toggle('hidden',!stress);
  setMeter('battery-fill',player.battery);
  setMeter('stamina-fill',player.stamina);

  const hiding = tickHiding({hidden:player.hidden,breath:player.breath,cooldown:player.hideCooldown},dt,maxHideBreath());
  player.breath=hiding.breath; player.hideCooldown=hiding.cooldown;
  if (hiding.exhausted) setHiding(false, true);
  const surveyThreat=!!hideSearch||(monster.active&&monster.floor===player.floor&&(player.pos.distanceTo(monster.pos)<6||monster.mode==='hunt'||monster.mode==='search'));
  const surveyStep=advanceShelterSurvey(shelterSurvey,shelterPartial,{floor:player.floor,hidden:player.hidden,peeking:player.peeking,unsafe:surveyThreat,dt});
  shelterSurvey=surveyStep.state;shelterPartial=surveyStep.partial;
  const surveyStatus=$('shelter-survey-status');surveyStatus.classList.toggle('hidden',!shelterPartial);
  if(shelterPartial)surveyStatus.textContent=`ИССЛЕДОВАНИЕ УКРЫТИЯ: ${Math.ceil(SURVEY_TIME-shelterPartial.elapsed)} с · ${shelterSurvey.length}/3`;
  if(surveyStep.event){showToast(`Укрытие изучено: ${SHELTER_SITES.find(site=>site.floor===surveyStep.event).name} (${shelterSurvey.length}/3).`,4500);if(shelterSurvey.length===3){milestone('shelterSurvey');showToast('Три укрытия изучены: предел дыхания увеличен на 4 секунды.',6000);}queueAutosave();}
  setMeter('hiding-fill',player.breath / maxHideBreath() * 100);

  // подсказка взаимодействия
  const it = player.hidden ? null : nearestInteractable();
  if (it) {
    const prompt = $('prompt');
    prompt.textContent = `[${keyLabel(bindings.interact)}] ${it.label}`;
    prompt.classList.remove('hidden');
  } else {
    $('prompt').classList.add('hidden');
  }
}

// Quantization prevents redundant style recalculations on every frame while
// keeping changes smaller than a tenth of one percent of the meter width.
function setMeter(id,value){
  const element=$(id),width=`${Math.round(Math.max(0,Math.min(100,value))*10)/10}%`;
  if(element.style.width!==width)element.style.width=width;
}

// Rebuild walkability only when a door opens or closes.
let navigationVersion = 0;
const navigationCache = new Map();
let patrolCache=null;
function navigationFor(floor) {
  const cached = navigationCache.get(floor);
  if (cached && cached.version === navigationVersion) return cached.grid;
  const grid = new NavigationGrid(world.colliders, floor);
  navigationCache.set(floor, {version:navigationVersion, grid});
  return grid;
}

function updateMonster(dt) {
  monster.moving=false;
  // A search cannot persist after the Guardian leaves this floor or disappears.
  if(hideSearch && (!monster.active || monster.floor!==hideSearch.floor || player.floor!==hideSearch.floor)){
    hideSearch=null;$('hide-search-status').classList.add('hidden');
  }
  if (!monster.active) {
    $('snare-status').classList.add('hidden'); doorAttack=null; $('barricade-status').classList.add('hidden');
    world.monster.visible = false;
    if (awakenTimer >= 0) {
      awakenTimer -= dt;
      if (awakenTimer < 0) {
        monster.floor = 0;
        const anchor = player.floor === 0 ? player.pos : {x: 0,z: 6.2};
        const clear = new NavigationGrid(world.colliders, 0, 1.2);
        const spawn = navigationFor(0).spawnAwayFrom(anchor, 6, clear, player.floor===0 ? p=>!hasLOS(player.pos,p) : null);
        if (!spawn) { awakenTimer = 3; return; }
        monster.pos.set(spawn.x, 0, spawn.z);
        awakenTimer = -1; monster.active = true; monster.mode = 'patrol'; monster.pathTimer = 0;
        audio.monsterGrowl(); showToast('В глубине дома раздался рёв. Кто-то проснулся.', 5500);
      }
    }
    return;
  }
  if (upperTimer >= 0 && player.floor !== monster.floor) {
    upperTimer -= dt;
    if (upperTimer < 0) {
      const clear = new NavigationGrid(world.colliders, player.floor, 1.2);
      const spawn = navigationFor(player.floor).spawnAwayFrom(player.pos, 6, clear, p=>!hasLOS(player.pos,p));
      if (!spawn) { upperTimer = 5; return; }
      upperTimer = -1; monster.floor = player.floor; monster.pos.set(spawn.x,0,spawn.z); monster.mode = 'patrol'; resetAwareness(monster); monster.pathTimer = 0; monster.graceTimer = 2; monster.stunTimer=0;
      audio.monsterGrowl(); showToast('Он перешёл на твой этаж!', 4000);
    }
  }
  world.monster.visible = monster.floor === player.floor;
  if (monster.floor !== player.floor) { $('snare-status').classList.add('hidden'); doorAttack=null; $('barricade-status').classList.add('hidden'); footsteps={cue:null,cooldown:0}; return; }
  if(monster.stunTimer>0) {
    monster.stunTimer=Math.max(0,monster.stunTimer-dt);
    $('snare-status').classList.toggle('hidden',monster.stunTimer===0);
    world.monster.position.set(monster.pos.x,monster.floor*3.4,monster.pos.z);
    if(monster.stunTimer===0) monster.pathTimer=0;
    return;
  }
  const sprung=tripTrap(traps,{floor:monster.floor,x:monster.pos.x,z:monster.pos.z});
  if(sprung.trap) {
    traps=sprung.state; extras.updateTraps(traps); monster.stunTimer=SNARE_STUN_SECONDS; monster.pathTimer=0;
    $('snare-status').textContent='Ловушка задерживает Хранителя'; $('snare-status').classList.remove('hidden'); audio.snare(); showToast('Ловушка сработала! Хранитель задержан на несколько секунд.',4000); return;
  }
  let attacking=false;
  for (const it of world.interactables) {
    if (it.id !== 'door' || (it.floor || 0) !== monster.floor || it.door.open || it.door.lock) continue;
    if (Math.hypot(monster.pos.x-it.pos.x, monster.pos.z-it.pos.z) < 1.15) {
      const index=world.doors.indexOf(it.door);
      if(barricades.doors.includes(index)) {
        if(!doorAttack || doorAttack.index!==index) {doorAttack={index,time:0}; audio.doorCreak();}
        doorAttack.time+=dt; attacking=true;
        $('barricade-status').textContent=`Хранитель ломает баррикаду: ${Math.max(0,Math.ceil(BREAK_SECONDS-doorAttack.time))} с`;
        $('barricade-status').classList.remove('hidden');
        if(doorAttack.time<BREAK_SECONDS) return;
        barricades=breakBarricade(barricades,index); updateBarricades(); doorAttack=null; $('barricade-status').classList.add('hidden');
        showToast('Хранитель сломал баррикаду!',3000);
      }
      it.door.open = true; it.door.collider.disabled = true;
      it.door.hinge.rotation.y = it.door.baseAngle + Math.PI/2;
      navigationVersion++; monster.pathTimer = 0; audio.doorCreak(); break;
    }
  }
  if(!attacking && doorAttack){doorAttack=null; $('barricade-status').classList.add('hidden');}
  const dist = player.pos.distanceTo(monster.pos);
  const difficulty = difficultyConfig(settings.difficulty);
  const physicalSightLine=hasLOS(monster.pos,player.pos);
  const sightLine=physicalSightLine&&!smokeObscures(smokeDevice,player.floor,monster.pos,player.pos);
  monster.graceTimer = Math.max(0, (monster.graceTimer || 0) - dt);
  const spottedPeek=canSpotPeek({hidden:player.hidden,peeking:player.peeking,monsterActive:monster.active,sameFloor:true,distance:dist,visible:sightLine,graceTimer:monster.graceTimer});
  if(spottedPeek){
    setHiding(false);showToast('Ты выглянул слишком близко — Хранитель заметил тебя!',4000);
  }
  const seesPlayer = spottedPeek || guardianSeesPlayer({hidden:player.hidden,distance:dist,sightRange:difficulty.sight,visible:sightLine,flashlightOn:player.flashlightOn,battery:player.battery,areaLit});
  const hearsPlayer=hearsRunning({active:monster.active,sameFloor:true,hidden:player.hidden,running:player.running,moving:player.moving,distance:dist,range:yardHearingRange(clinicHearingRange(difficulty.hearing,clinic),{seconds:stats.seconds,playerFloor:player.floor,player:player.pos,monsterFloor:monster.floor,monster:monster.pos}),occluded:!physicalSightLine});
  footsteps=stepFootstepMemory(footsteps,{audible:hearsPlayer && !seesPlayer && monster.graceTimer<=0,position:player.pos,floor:player.floor,dt});
  if(hideSearch){
    const searchResult=tickHideSearch(hideSearch,{hidden:player.hidden,active:monster.active,sameFloor:monster.floor===hideSearch.floor,distance:Math.hypot(monster.pos.x-hideSearch.x,monster.pos.z-hideSearch.z),visible:hasLOS(monster.pos,hideSearch),dt});
    hideSearch=searchResult.search;
    if(searchResult.event==='inspecting'){audio.doorCreak();showToast('Хранитель осматривает укрытие! Можно выйти до того, как он откроет дверь.',4500);}
    if(searchResult.event==='found'){
      setHiding(false);monster.mode='hunt';monster.lastKnown={x:player.pos.x,z:player.pos.z};monster.chaseTime=0;monster.loseTimer=0;monster.pathTimer=0;
      showToast('Хранитель открыл укрытие! Беги!',4000);
    }else if(searchResult.event==='abandoned'){
      monster.mode='patrol';resetAwareness(monster);monster.pathTimer=0;$('hide-search-status').classList.add('hidden');
      showToast('Он не смог найти укрытие и отошёл.',3500);
    }
    if(hideSearch){
      monster.mode='search';monster.lastKnown={x:hideSearch.x,z:hideSearch.z};monster.searchTimer=hideSearch.lifetime+1;
      const message=hideSearch.inspecting?`ХРАНИТЕЛЬ ОСМАТРИВАЕТ УКРЫТИЕ: ${Math.ceil(hideSearch.remaining)} с · E — выйти`:'Он видел, куда ты спрятался. Можно выйти заранее.';
      if($('hide-search-status').textContent!==message)$('hide-search-status').textContent=message;
      $('hide-search-status').classList.remove('hidden');
    }
  }
  const previousMode=monster.mode;
  const awareness=awarenessStep(monster,{
    perceived:(seesPlayer || (hearsPlayer && monster.mode==='hunt')) && monster.graceTimer<=0,
    playerPosition:player.pos,dt,difficulty:settings.difficulty,
  });
  monster.mode=awareness.next.mode; monster.lastKnown=awareness.next.lastKnown;
  monster.loseTimer=awareness.next.loseTimer; monster.searchTimer=awareness.next.searchTimer;
  if(monster.mode!==previousMode) monster.pathTimer=0;
  if(awareness.event==='detected') { stats.encounters++; monster.chaseTime=0; audio.monsterGrowl(); showToast('Он заметил тебя! Прячься за дверью.',3000); }
  else if(awareness.event==='searching') showToast('Он потерял тебя из виду и ищет поблизости.',3000);
  else if(awareness.event==='lost') showToast('Шаги удаляются. Похоже, он прекратил поиски.',3000);
  if (monster.mode === 'hunt') monster.chaseTime += dt;
  if (!player.hidden && monster.mode === 'hunt' && monster.chaseTime > 2 && dist < 1.05 && hasLOS(monster.pos, player.pos)) { jumpscare(); return; }
  let patrolTarget=monster.pos;
  if(monster.mode==='patrol') {
    const grid=navigationFor(monster.floor);
    if(!patrolCacheValid(patrolCache,grid,monster.pos)) {
      patrolCache={grid,...buildPatrolRoute(grid,monster.pos)}; monster.waypointIdx=0; monster.pathTimer=0;
    }
    if(patrolCache.points.length) patrolTarget=patrolCache.points[monster.waypointIdx%patrolCache.points.length];
  }
  const eligible=signal=>signal && canInvestigateNoise({mode:monster.mode, monsterFloor:monster.floor, noiseFloor:signal.floor,
    distance:Math.hypot(signal.x-monster.pos.x, signal.z-monster.pos.z)});
  // Intentional distractions take precedence over the last audible footsteps.
  const signal=noiseField.choose(eligible) || (eligible(footsteps.cue)?footsteps.cue:null);
  if(!sameNoiseTarget(signal,investigatedSignal)){
    investigatedSignal=signal ? {kind:signal.kind,floor:signal.floor,x:signal.x,z:signal.z,sequence:signal.sequence}:null;
    monster.pathTimer=0;
  }
  if (signal && monster.mode !== 'investigate') { monster.mode = 'investigate'; monster.pathTimer = 0; }
  if (!signal && monster.mode === 'investigate') { monster.mode = 'patrol'; monster.pathTimer = 0; }
  if(monster.mode==='patrol' && patrolTarget===monster.pos && patrolCache?.points.length) patrolTarget=patrolCache.points[monster.waypointIdx%patrolCache.points.length];
  const chosenTarget = (monster.mode === 'hunt' || monster.mode === 'search') && monster.lastKnown ? monster.lastKnown : signal || patrolTarget;
  const target=frameMonsterTarget.set(chosenTarget.x,0,chosenTarget.z);
  if (monster.mode === 'investigate' && monster.pos.distanceTo(target) < .9 && !['medical','watch','radio','dynamo','wire','signal','lamp','clock','charger','rescue','echo','case','lift','electric','splash'].includes(signal?.kind)) {
    if(signal?.kind==='footsteps') footsteps.cue=null; else noiseField.remove(signal);
    monster.mode = 'patrol'; monster.pathTimer = 0;
  } else if (monster.mode === 'patrol' && monster.pos.distanceTo(target) < .9) { monster.waypointIdx++; monster.pathTimer = 0; }
  monster.pathTimer = (monster.pathTimer || 0) - dt;
  if (monster.pathTimer <= 0) {
    const result = navigationFor(monster.floor).search(monster.pos, target);
    monster.path = result.path; monster.pathTimer = monster.mode === 'hunt' ? 1.5 : monster.mode === 'search' ? 2 : 3;
    if (!monster.path.length && monster.mode === 'patrol') { monster.waypointIdx++; monster.pathTimer = .3; }
  }
  const next = monster.path?.[0];
  let monsterMoved=false;
  if (next) {
    const direction = frameMonsterDirection.set(next.x - monster.pos.x, 0, next.z - monster.pos.z);
    const distance = direction.length();
    if (distance < .14) monster.path.shift();
    else {
      direction.normalize();
      const speed = (monster.mode === 'hunt' ? (monster.enraged ? 2.6 : 2.15) : 1.05) * difficulty.speed;
      monster.pos.addScaledVector(direction, Math.min(distance, speed * dt)); monsterMoved=true;
      collide(monster.pos, .27, monster.floor);
      world.monster.rotation.y = Math.atan2(direction.x, direction.z);
    }
  }
  monster.moving=monsterMoved;
  if(monsterMoved){
    const alarm=tripMotionAlarm(motionAlarms,{floor:monster.floor,x:monster.pos.x,z:monster.pos.z});
    if(alarm.alarm){motionAlarms=alarm.state;updateMotionAlarms();
      noiseField.add({kind:'wire',x:alarm.alarm.x,z:alarm.alarm.z,floor:alarm.alarm.floor,life:ALARM_SECONDS});
      monster.pathTimer=0;audio.snare();showToast('Сигнальная метка сработала: Хранитель прошёл рядом. Звонок слышен ему тоже.',5500);queueAutosave();}
  }
  if(monsterMoved && settings.guardianTracks){
    const observed=canObserveGuardian({sameFloor:monster.floor===player.floor,active:monster.active,moving:true,hidden:player.hidden,peeking:player.peeking,flashlightOn:player.flashlightOn,battery:player.battery,visible:hasLOS(monster.pos,player.pos),player:player.pos,monster:monster.pos,yaw:player.yaw,pitch:player.pitch});
    guardianTracks.sample({observed,floor:monster.floor,x:monster.pos.x,z:monster.pos.z,yaw:world.monster.rotation.y});
  }
  if(monsterMoved) {
    monster.stepTimer=(monster.stepTimer || 0)-dt;
    if(monster.stepTimer<=0) {
      monster.stepTimer=monster.mode==='hunt'?.55:1.0;
      const sound=monsterStepAcoustics(monster.pos,player.pos,player.yaw,!hasLOS(monster.pos,player.pos));
      if(sound.gain>0) {
        audio.monsterStep(sound.pan,sound.gain);
        if(settings.soundCaptions) showSoundCaption(`Шаги Хранителя ${sound.direction} · ${sound.proximity}${sound.occluded?' · приглушены препятствием':''}`);
      }
    }
  }
  if (monster.mode === 'hunt') world.monster.lookAt(player.pos.x, 0, player.pos.z);
  monster.sway += dt * (monster.mode === 'hunt' ? 6 : 3);
  world.monster.position.set(monster.pos.x, monster.floor * 3.4 + Math.sin(monster.sway) * .025, monster.pos.z);
  world.monster.userData.mixer?.update(dt);
  const limbs = world.monster.userData.limbs;
  if (limbs) limbs.forEach((limb, i) => { limb.rotation.x = Math.sin(monster.sway + (i % 2 ? Math.PI : 0)) * .28; });
}

// Read-only diagnostics exist only in the dedicated browser test build. The
// walkthrough drives the same keyboard handlers as a player; no teleport or
// state mutation is exposed here or in production builds.
if(import.meta.env.MODE==='browser-test') {
  window.__horrrorWalk=Object.freeze({
    garageModel:()=>Boolean(extras.garageCar.userData.sketchfab),
    shelter:()=>({breath:player.breath,max:maxHideBreath(),survey:[...shelterSurvey]}),
    resources:()=>extras.pickups.filter(p=>RESOURCE_GROUPS.some(group=>group.includes(p.id))).map(p=>({id:p.id,floor:p.floor,x:p.pos.x,z:p.pos.z,taken:p.taken})),
    snapshot:()=>({x:player.pos.x,z:player.pos.z,floor:player.floor,yaw:player.yaw,seconds:stats.seconds,state,objective:$('objective-text').textContent,
      hidden:player.hidden,guardian:{x:monster.pos.x,z:monster.pos.z,floor:monster.floor,active:monster.active,mode:monster.mode,grace:monster.graceTimer,visible:monster.floor===player.floor&&hasLOS(player.pos,monster.pos)}}),
    path:(label)=>{
      const item=world.interactables.find(i=>(i.floor||0)===player.floor && i.label===label && !(i.group&&i.taken));
      if(!item) return null;
      const result=navigationFor(player.floor).search(player.pos,item.pos);
      return {path:result.path,target:{x:item.pos.x,z:item.pos.z},radius:item.radius};
    },
  });
}

function updateGuardianStudy(dt){
  if(guardianStudy.includes(studyRegion(player.floor))){studyPartial=null;$('guardian-study-status').classList.add('hidden');return;}
  // Field notes can be taken while it stands still; floor tracks still require movement.
  const observed=canObserveGuardian({sameFloor:monster.floor===player.floor,active:monster.active,moving:true,hidden:player.hidden,peeking:player.peeking,flashlightOn:player.flashlightOn,battery:player.battery,visible:monster.active&&monster.floor===player.floor&&player.flashlightOn&&player.battery>0&&player.pos.distanceToSquared(monster.pos)<=TRACK_RANGE*TRACK_RANGE&&hasLOS(player.pos,monster.pos),player:player.pos,monster:monster.pos,yaw:player.yaw,pitch:player.pitch});
  if(!observed&&!studyPartial)return;
  const result=advanceGuardianStudy(guardianStudy,studyPartial,{floor:player.floor,observed,dt});guardianStudy=result.study;studyPartial=result.partial;
  const el=$('guardian-study-status');el.classList.toggle('hidden',!studyPartial);
  if(studyPartial){const label=`НАБЛЮДЕНИЕ: ${STUDY_REGIONS[studyPartial.region].title} · ${Math.ceil(STUDY_SECONDS-studyPartial.elapsed)} с`;if(el.textContent!==label)el.textContent=label;}
  if(result.event){showToast(`Записано наблюдение: ${STUDY_REGIONS[result.event].title} (${guardianStudy.length}/3). Открой дневник.`,5000);if(guardianStudy.length===3){milestone('guardianStudy');showToast('Все наблюдения собраны: восстановление детектора сокращено с 20 до 15 секунд.',6500);}queueAutosave();}
}

// ---------- мерцание ламп ----------
function updateFlicker(t) {
  for (const f of world.flickerLights) {
    f.light.intensity=ambientLampIntensity(f.base,f.seed,t,settings.scareLevel==='off');
    f.bulb.material.color.setHex(f.light.intensity < 1 ? 0x332211 : 0xffe8b0);
  }
}

// ---------- цикл ----------
const clock = new THREE.Clock();
let tvTimer = 0;
const framePacer = new FramePacer();
// Overlays need only a slow background refresh. The DOM remains responsive,
// while game timers and adaptive resolution continue to run only during play.
const backgroundPacer = new FramePacer();
let fpsFrames = 0, fpsStart = performance.now(), fpsPlaying=false;

function loop(now = performance.now()) {
  requestAnimationFrame(loop);
  const playingNow=state===GameState.PLAYING;
  if(playingNow!==fpsPlaying){fpsPlaying=playingNow;fpsFrames=0;fpsStart=now;adaptiveScale.clearSamples();}
  if(!backgroundPacer.shouldRender(now,playingNow||state===GameState.ENDING?0:10)) return;
  if (!framePacer.shouldRender(now, Number(settings.fpsCap))) return;
  fpsFrames++;
  if (now - fpsStart >= 1000) {
    const fps=fpsFrames * 1000 / (now-fpsStart);
    if(state===GameState.PLAYING && settings.adaptiveScale) {
      const scale=adaptiveScale.sample(fps);
      if(Math.abs(renderer.getPixelRatio()-scale)>.001) renderer.setPixelRatio(scale);
    } else adaptiveScale.clearSamples();
    if (settings.showFPS) $('fps-counter').textContent = 'FPS: ' + Math.round(fps) + (settings.adaptiveScale?` · ${Math.round(adaptiveScale.scale*100)}%`:'');
    fpsFrames = 0; fpsStart = now;
  }
  const inYard=state===GameState.PLAYING&&openYard(player.floor,player.pos),rainActive=inYard&&weatherAt(stats.seconds)==='rain';
  yardRain.update(stats.seconds,rainActive&&settings.rainVisual);audio.setRain(rainActive);
  const weatherStatus=$('yard-weather-status');weatherStatus.classList.toggle('hidden',!inYard);
  if(inYard){const weatherText=rainActive?'ДОЖДЬ: бег слышен на 20% ближе, если Хранитель тоже под открытым небом. Другие шумы без изменений.':'ДВОР: дождя нет; слышимость обычная.';if(weatherStatus.textContent!==weatherText)weatherStatus.textContent=weatherText;}
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  if (state === GameState.PLAYING) {
    updatePlayer(dt);
    if (state === GameState.PLAYING) updateMonster(dt);
    if (state === GameState.PLAYING) {updateGuardianStudy(dt);guardianTracks.tick(dt);renderGuardianTracks();attemptAutosave();}
  } else if (state === GameState.ENDING && endingScene) {
    const frame=endingFrame(endingScene.ending,(now-endingScene.start)/1000);applyEndingFrame(frame);
    if(frame.done)finishEnding();
  } else if (state === GameState.MENU) {
    // медленный обход камеры в меню — дом виден за меню
    const t = elapsed * 0.08;
    camera.position.set(Math.sin(t) * 6, 1.7, Math.cos(t) * 3 + 3);
    camera.lookAt(0, 1.2, 0);
    flashlight.intensity = 0; viewTorch.visible = false;
  }

  updateFlicker(elapsed);
  tvTimer -= dt;
  if (tvTimer <= 0 && state === GameState.PLAYING && player.floor === 0) { updateTV(world.tvScreens, settings.scareLevel==='off'); tvTimer = 1; }

  // покачивание страниц
  for (const p of world.pages) {
    if (!p.taken) {
      p.group.rotation.y = Math.sin(elapsed * 1.5 + p.index) * 0.25;
      p.group.position.y = 0.85 + Math.sin(elapsed * 2 + p.index * 2) * 0.03;
    }
  }

  if (state !== GameState.MENU) renderer.render(scene, camera);
  if(performanceTrial.running){
    const measured=performanceTrial.frame(now,state===GameState.PLAYING&&!document.hidden&&document.hasFocus(),renderer.getPixelRatio(),player.floor);
    const label=`Измерение FPS: ${Math.min(20,Math.floor(performanceTrial.elapsed/1000))} / 20 с`;
    if(benchmarkDisplay!==label){benchmarkDisplay=label;$('benchmark-live').textContent=label;}
    if(measured){
      const context={fpsCap:settings.fpsCap,width:canvas.width,height:canvas.height,adaptive:settings.adaptiveScale,shadows:settings.shadows,antialias:startupAntialias};
      lastBenchmark={result:measured,context};renderBenchmarkComparison();
      $('benchmark-result').textContent=formatPerformanceTrial(measured,context);
      $('benchmark-live').classList.add('hidden');$('btn-benchmark-cancel').classList.add('hidden');showToast('Измерение FPS завершено. Результат находится в меню паузы.',6000);
    }
  }
}

// старт
showOnly('loading');
loop();
// Load and parse larger 3D models before allowing interaction.
Promise.race([Promise.allSettled([world.modelReady, torchReady, extras.carReady]), new Promise(resolve => setTimeout(resolve, 15000))]).then(() => showOnly('menu'));
