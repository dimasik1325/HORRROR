// Align the next deadline to the ideal frame timeline instead of resetting it
// on each render. Resetting to the last RAF timestamp often turns a 60 FPS cap
// into 30 FPS when one 60 Hz frame arrives a fraction of a millisecond early.
export class FramePacer {
  constructor() { this.next = null; this.cap = 0; }
  shouldRender(now, cap) {
    if (!Number.isFinite(cap) || cap <= 0) {
      this.next = null; this.cap = 0; return true;
    }
    const interval = 1000 / cap;
    if (this.cap !== cap || this.next === null || now - this.next > interval * 4) {
      this.cap = cap; this.next = now + interval; return true;
    }
    // One millisecond tolerates RAF jitter without visibly overshooting the cap.
    if (now + 1 < this.next) return false;
    this.next += interval;
    return true;
  }
}
