// The notebook records direct, sustained sightings in three broad regions.
// It is not a radar: callers must establish same-floor visibility in the
// player's flashlight cone before passing observed=true.
export const STUDY_SECONDS=1.5;
export const STUDY_REGIONS=Object.freeze({
 house:{title:'Дом',text:'В доме Хранитель обходит комнаты и реагирует на движение и шум. Разорви прямую видимость, чтобы попытаться уйти.'},
 grounds:{title:'Хозяйственные постройки',text:'Хранитель может последовать в подвал, на чердак или во двор. Препятствия скрывают игрока, но не всегда заглушают шум.'},
 depths:{title:'Старый ход и лечебница',text:'Даже в дальних помещениях он ищет путь к последнему замеченному месту. Закрытое укрытие не делает замеченный вход невидимым.'},
});
export const studyRegion=floor=>Number.isInteger(floor)&&floor>=0&&floor<=6?(floor<=1?'house':floor<=4?'grounds':'depths'):null;
export const newGuardianStudy=()=>[];
export function validGuardianStudy(s){return Array.isArray(s)&&s.length<=3&&new Set(s).size===s.length&&s.every(id=>Object.hasOwn(STUDY_REGIONS,id));}
export function advanceGuardianStudy(study,partial,{floor,observed,dt}){
 const region=studyRegion(floor);
 if(!validGuardianStudy(study)||!region||!observed||study.includes(region))return {study,partial:null,event:null};
 const previous=partial?.region===region&&Number.isFinite(partial.elapsed)&&partial.elapsed>=0?partial.elapsed:0;
 const elapsed=previous+(Number.isFinite(dt)?Math.max(0,dt):0);
 if(elapsed>=STUDY_SECONDS)return {study:[...study,region],partial:null,event:region};
 return {study,partial:{region,elapsed},event:null};
}
