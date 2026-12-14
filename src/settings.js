// Validate local settings before applying them to WebGL, audio and inputs.
export const DEFAULT_SETTINGS={difficulty:'normal',scareLevel:'normal',endingScenes:true,quality:'medium',renderScale:.85,antialias:true,adaptiveScale:false,mapFog:false,stressEffects:true,confirmSave:false,autosaveInterval:0,toggleSprint:false,shadows:'off',distance:38,brightness:1.2,fpsCap:0,showFPS:true,soundCaptions:false,guardianTracks:true,rainVisual:true,hudTextScale:1,exposureHints:false,compass:true,grain:false,bob:true,invertY:false,volume:.55,effects:1,music:.35,sensitivity:.0022,fov:72};
const choices={difficulty:['easy','normal','hard'],scareLevel:['off','normal','high'],quality:['low','medium','high'],shadows:['off','low','high'],fpsCap:[0,30,60,120],autosaveInterval:[0,180,300,600],hudTextScale:[1,1.25,1.5]};
const ranges={renderScale:[.5,1.25],distance:[18,65],brightness:[.7,1.8],volume:[0,1],effects:[0,1],music:[0,1],sensitivity:[.0008,.005],fov:[60,95]};
export function normalizeSettings(saved){
 const result={...DEFAULT_SETTINGS};
 if(!saved||typeof saved!=='object'||Array.isArray(saved))return result;
 for(const [key,fallback] of Object.entries(DEFAULT_SETTINGS)){
  const value=saved[key];
  if(choices[key]){if(choices[key].includes(value))result[key]=value;}
  else if(ranges[key]){if(typeof value==='number'&&Number.isFinite(value))result[key]=Math.max(ranges[key][0],Math.min(ranges[key][1],value));}
  else if(typeof fallback==='boolean'&&typeof value==='boolean')result[key]=value;
 }
 // Legacy installations without a scale used the balanced preset.
 if(!Object.hasOwn(saved,'renderScale'))result.quality='medium';
 return result;
}
