// Opt-in resolution adaptation with hysteresis. Never raises the scale above
// the user's selected maximum and never promises a particular frame rate.
export class AdaptiveScale {
 constructor(){this.reset(.85,false,0);}
 reset(max,enabled,cap){this.max=Math.max(.5,Math.min(1.25,Number(max)||.85));this.enabled=!!enabled;this.cap=Number(cap)||0;this.scale=this.max;this.low=0;this.high=0;}
 configure(max,enabled,cap){
  const m=Math.max(.5,Math.min(1.25,Number(max)||.85)), c=Number(cap)||0;
  if(this.max!==m||this.enabled!==!!enabled||this.cap!==c)this.reset(m,enabled,c);
  return this.scale;
 }
 clearSamples(){this.low=0;this.high=0;}
 sample(fps){
  if(!this.enabled || !Number.isFinite(fps) || fps<=0)return this.scale;
  const target=this.cap>0?Math.min(60,this.cap):60;
  if(fps<target*.82){this.low++;this.high=0;}
  else if(fps>=target*.97){this.high++;this.low=0;}
  else {this.low=0;this.high=0;}
  if(this.low>=3){this.scale=Math.max(.5,Math.round((this.scale-.05)*100)/100);this.low=0;}
  if(this.high>=8){this.scale=Math.min(this.max,Math.round((this.scale+.05)*100)/100);this.high=0;}
  return this.scale;
 }
}
