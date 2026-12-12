// Keeping this calculation pure makes the reduced-flash mode testable.
export function ambientLampIntensity(base,seed,time,reduceFlashes) {
  if(reduceFlashes) return base;
  const n=Math.sin(time*13+seed)*Math.sin(time*7.3+seed*2);
  if(n>.92) return .5;
  if(n>.75) return base*.4;
  return base;
}
