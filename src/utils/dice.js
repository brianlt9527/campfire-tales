/** Die faces: walk 1-4, "你話事" (choose 1-4 yourself), "齊齊答" (stay put, everyone answers). */
export const DIE_FACES = [1, 2, 3, 4, 'pick', 'all'];

/** Plain even odds. Only a fallback for when no throw could be simulated. */
export function rollFaceIndex() {
  const n = DIE_FACES.length;
  const limit = Math.floor(2 ** 32 / n) * n;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return buf[0] % n;
}

/** 0 (a tap) to 1 (a hard fling). Velocity is in base px per ms. */
export function throwPower(vx, vy) {
  return Math.min(1, Math.hypot(vx, vy) / 1.8);
}
