// A portable file carries one validated manual checkpoint, not settings or autosaves.
export const TRANSFER_KIND='HORRROR-checkpoint';
export const TRANSFER_MAX_BYTES=256*1024;
export function encodeTransfer(snapshot,validate){
  const raw=JSON.stringify(snapshot);
  if(!validate(raw)) throw new Error('invalid checkpoint');
  const text=JSON.stringify({kind:TRANSFER_KIND,format:1,checkpoint:JSON.parse(raw)},null,2);
  if(new TextEncoder().encode(text).byteLength>TRANSFER_MAX_BYTES) throw new Error('checkpoint exceeds transfer limit');
  return text;
}
export function decodeTransfer(text,validate){
  // File.size is bytes, not JS UTF-16 code units. Check again here so every
  // caller uses the same limit, including non-ASCII imported content.
  if(typeof text!=='string' || text.length>TRANSFER_MAX_BYTES || new TextEncoder().encode(text).byteLength>TRANSFER_MAX_BYTES) return null;
  try {
    const value=JSON.parse(text);
    if(!value || value.kind!==TRANSFER_KIND || value.format!==1 || !value.checkpoint) return null;
    const raw=JSON.stringify(value.checkpoint);
    return validate(raw)?raw:null;
  } catch {return null;}
}
