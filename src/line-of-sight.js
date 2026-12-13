// 2D sight is blocked by solid colliders on the observer's current floor.
// An optional ignored collider supports interaction with the object itself.
export function hasLineOfSight(colliders, floor, a, b, ignoredCollider = null) {
  for (const c of colliders) {
    if (c !== ignoredCollider && !c.disabled && (c.floor || 0) === floor && segmentHitsAABB(a, b, c)) return false;
  }
  return true;
}
export function segmentHitsAABB(a, b, c) {
  // slab method
  const dx = b.x - a.x, dz = b.z - a.z;
  let tmin = 0, tmax = 1;
  if (Math.abs(dx) < 1e-8) {
    if (a.x < c.minX || a.x > c.maxX) return false;
  } else {
    let t1 = (c.minX - a.x) / dx, t2 = (c.maxX - a.x) / dx;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  if (Math.abs(dz) < 1e-8) {
    if (a.z < c.minZ || a.z > c.maxZ) return false;
  } else {
    let t1 = (c.minZ - a.z) / dz, t2 = (c.maxZ - a.z) / dz;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
    if (tmin > tmax) return false;
  }
  return true;
}

