import {formatDuration} from './run-stats.js';
// A read-only summary; malformed storage is never interpreted as a checkpoint.
export function checkpointOverview(raw,validate,areaNames){
 if(raw===null)return 'Нет сохранения';
 const checkpoint=validate(raw);
 if(!checkpoint)return 'Повреждено или несовместимо';
 const area=areaNames[checkpoint.player.floor] ?? 'Неизвестная локация';
 const pages=checkpoint.pages.filter(Boolean).length;
 const time=checkpoint.stats ? ` · игра ${formatDuration(checkpoint.stats.seconds)}` : ' · время игры неизвестно';
 const date=checkpoint.savedAt ? ` · ${new Date(checkpoint.savedAt).toLocaleString('ru-RU')}` : ' · дата неизвестна';
 return `${area} · страниц ${pages}${time}${date}`;
}
