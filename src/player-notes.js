// Notes belong to a playthrough, and travel with manual/autosave checkpoints.
// Limit each area independently so imported saves cannot grow without bound.
export const NOTE_AREAS = 6;
export const NOTE_LIMIT = 1000;
export const newPlayerNotes = () => Array(NOTE_AREAS).fill('');
export function validPlayerNotes(value) {
  return Array.isArray(value) && value.length === NOTE_AREAS &&
    value.every(note => typeof note === 'string' && note.length <= NOTE_LIMIT);
}
export function setPlayerNote(notes, area, text) {
  if (!validPlayerNotes(notes) || !Number.isInteger(area) || area < 0 || area >= NOTE_AREAS || typeof text !== 'string') return notes;
  const next = notes.slice();
  next[area] = text.slice(0, NOTE_LIMIT);
  return next;
}
