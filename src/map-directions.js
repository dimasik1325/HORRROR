// Compass directions follow the map: north is decreasing Z, east is increasing X.
// They describe the computed grid route, not the player's facing direction.
export function mapDirections(start,path,reached,maxSteps=24){
 const segments=[];let point=start,total=0;
 for(const next of path){
  const dx=next.x-point.x,dz=next.z-point.z,dist=Math.hypot(dx,dz);point=next;
  if(dist<1e-8)continue;
  const direction=Math.abs(dx)>Math.abs(dz)?(dx>0?'восток':'запад'):(dz>0?'юг':'север');
  total+=dist;
  if(segments.at(-1)?.direction===direction)segments.at(-1).distance+=dist;
  else segments.push({direction,distance:dist});
 }
 return {distance:total,reached:!!reached,segments:segments.slice(0,maxSteps),omitted:Math.max(0,segments.length-maxSteps)};
}
export function formatMapDirection(segment){return `${segment.direction} · примерно ${Math.max(.1,Math.round(segment.distance*10)/10)} м`;}
