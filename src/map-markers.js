// These optional overlays reveal resources or story objects on the current layer.
// Existing map behaviour is unchanged unless the player selects a category.
export function mapMarkers(items,{floor,category,seenMemories,usedRadios}) {
  if(category==='none') return [];
  const result=[];
  for(const item of items) {
    if((item.floor||0)!==floor || item.taken) continue;
    let color=null;
    if(category==='resources') {
      if(item.kind==='dynamo') color='#9be0a1';
      else if(item.kind==='tripwire') color='#ed664d';
      else if(item.kind==='board') color='#c29b72';
      else if(item.kind==='battery') color='#75bded';
      else if(item.kind==='stoneSupply') color='#c9c9c9';
      else if(item.kind==='calmSupply') color='#f6b6db';
      else if(item.kind==='radio' && !usedRadios.has(item.id)) color='#f7ac63';
    } else if(category==='story') {
      if(item.kind==='memory' && !seenMemories.has(item.id)) color='#d5a9ef';
      else if(item.kind==='recording' || item.kind==='tunnelNote') color='#f2df83';
    }
    if(color) result.push({x:item.pos.x,z:item.pos.z,color,id:item.id});
  }
  return result;
}
