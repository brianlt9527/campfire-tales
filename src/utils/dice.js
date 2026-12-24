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

/** We look down at the table from 57 degrees: how much its depth is squeezed on screen. */
export const DIE_FLAT = Math.sin((57 * Math.PI) / 180);
