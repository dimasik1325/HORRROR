// A portable file carries one validated manual checkpoint, not settings or autosaves.
export const TRANSFER_KIND='HORRROR-checkpoint';
export const TRANSFER_MAX_BYTES=256*1024;
export function encodeTransfer(snapshot,validate){
  const raw=JSON.stringify(snapshot);
  if(!validate(raw)) throw new Error('invalid checkpoint');
  return JSON.stringify({kind:TRANSFER_KIND,format:1,checkpoint:JSON.parse(raw)},null,2);
}
export function decodeTransfer(text,validate){
  if(typeof text!=='string' || text.length>TRANSFER_MAX_BYTES) return null;
  try {
    const value=JSON.parse(text);
    if(!value || value.kind!==TRANSFER_KIND || value.format!==1 || !value.checkpoint) return null;
    const raw=JSON.stringify(value.checkpoint);
    return validate(raw)?raw:null;
  } catch {return null;}
}
