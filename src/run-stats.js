// Counters record the current playthrough, not global or online analytics.
export function newRunStats(){return {seconds:0,distance:0,visited:[0],hides:0,throws:0,encounters:0};}
export function validRunStats(s){
  return !!s && typeof s==='object' && !Array.isArray(s) &&
    ['seconds','distance'].every(k=>typeof s[k]==='number'&&Number.isFinite(s[k])&&s[k]>=0&&s[k]<=100000000) &&
    ['hides','throws','encounters'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0&&s[k]<=10000000) &&
    Array.isArray(s.visited)&&s.visited.includes(0)&&new Set(s.visited).size===s.visited.length&&s.visited.every(n=>Number.isInteger(n)&&n>=0&&n<=6);
}
export function visitFloor(stats,floor){if(!stats.visited.includes(floor)) stats.visited.push(floor);}
export function formatDuration(seconds){const total=Math.floor(seconds); return `${Math.floor(total/3600)}:${String(Math.floor(total/60)%60).padStart(2,'0')}:${String(total%60).padStart(2,'0')}`;}
export function formatRunStats(stats){return `Время: ${formatDuration(stats.seconds)} · пройдено: ${Math.round(stats.distance)} м · локации: ${stats.visited.length}/7 · укрытия: ${stats.hides} · броски: ${stats.throws} · обнаружения: ${stats.encounters}`;}
