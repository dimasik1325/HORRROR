// Local, opt-in frame pacing measurement; no device identifiers or network.
// Durations are wall-clock intervals between rendered gameplay frames, not
// game dt (which is clamped) or a synthetic estimate from graphics settings.
export class PerformanceTrial {
 constructor(seconds=20){this.targetMs=seconds*1000;this.reset();}
 reset(){this.running=false;this.durations=[];this.elapsed=0;this.previous=null;this.scales=[];this.result=null;}
 start(){this.reset();this.running=true;}
 suspend(){this.previous=null;}
 cancel(){this.running=false;this.previous=null;}
 frame(now,active,scale){
  if(!this.running)return null;
  if(!active||!Number.isFinite(now)){this.suspend();return null;}
  if(Number.isFinite(scale)&&scale>0){
   if(!this.scales.length)this.scales=[scale,scale];
   else{this.scales[0]=Math.min(this.scales[0],scale);this.scales[1]=Math.max(this.scales[1],scale);}
  }
  if(this.previous===null){this.previous=now;return null;}
  const delta=now-this.previous;this.previous=now;
  if(delta<=0)return null;
  this.durations.push(delta);this.elapsed+=delta;
  if(this.elapsed<this.targetMs)return null;
  const sorted=this.durations.slice().sort((a,b)=>a-b),count=sorted.length;
  const slowCount=Math.max(1,Math.ceil(count*.01)),slow=sorted.slice(-slowCount);
  this.result={seconds:this.elapsed/1000,frames:count,averageFps:count*1000/this.elapsed,
   onePercentLow:1000/(slow.reduce((a,b)=>a+b,0)/slowCount),p95Ms:sorted[Math.ceil(count*.95)-1],
   slow60:sorted.filter(ms=>ms>1000/60).length,slow30:sorted.filter(ms=>ms>1000/30).length,worstMs:sorted[count-1],scaleRange:this.scales.slice()};
  this.running=false;this.previous=null;return this.result;
 }
}
export function formatPerformanceTrial(result,{fpsCap,width,height,adaptive}){
 const f=n=>Number.isFinite(n)?n.toFixed(1):'—';
 const scales=result.scaleRange.length?result.scaleRange.map(v=>`${Math.round(v*100)}%`).join('–'):'—';
 return `За ${f(result.seconds)} с: среднее ${f(result.averageFps)} FPS, 1% низких ${f(result.onePercentLow)} FPS, 95-й процентиль кадра ${f(result.p95Ms)} мс (${result.frames} кадров). `+
  `Кадров дольше 16,7 мс: ${result.slow60} из ${result.frames}; дольше 33,3 мс: ${result.slow30}; худший кадр ${f(result.worstMs)} мс. `+
  `Лимит при завершении: ${fpsCap?`${fpsCap} FPS`:'выключен'}; буфер ${width}×${height}; масштаб ${scales}${adaptive?' (адаптивный)':''}. Результат зависит от сцены, устройства и частоты экрана.`;
}
