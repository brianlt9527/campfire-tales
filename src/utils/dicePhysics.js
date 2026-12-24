/**
 * A small rigid-body cube on a flat table. World axes: x right, y toward the players, z up.
 * Units are base px and seconds. Orientation is a 3x3 row-major matrix.
 *
 * The physics alone decides the result: we throw, let it settle, and read the top face.
 * A die that always started the same way up would favour some faces (we measured 13% to 23%),
 * so every turn it waits in one of the cube's 24 positions at random. By symmetry that makes
 * all six faces equally likely, however it is thrown.
 */
const GRAVITY = 3300;
const DT = 1 / 240;
const BOUNCE = 0.5;
const FRICTION = 0.34;
const CORNERS = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z])));
// Outward direction of each face on the cube; order matches DIE_FACES
export const FACE_NORMALS = [[0, 0, 1], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, -1]];

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const apply = (m, v) => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];
export const multiply = (a, b) => {
  const out = new Array(9);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) out[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c];
  return out;
};
/** Rotation matrix for a rotation vector (axis times angle in radians). */
export const rotation = (w) => {
  const a = Math.hypot(...w);
  if (a < 1e-9) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const [x, y, z] = w.map((v) => v / a);
  const c = Math.cos(a);
  const s = Math.sin(a);
  const t = 1 - c;
  return [t * x * x + c, t * x * y - s * z, t * x * z + s * y, t * x * y + s * z, t * y * y + c, t * y * z - s * x, t * x * z - s * y, t * y * z + s * x, t * z * z + c];
};
const orthonormal = (m) => {
  const n = (v) => {
    const l = Math.hypot(...v);
    return v.map((q) => q / l);
  };
  const x = n([m[0], m[1], m[2]]);
  const z = n(cross(x, [m[3], m[4], m[5]]));
  return [...x, ...cross(z, x), ...z];
};
export const topFace = (m) => {
  let best = 0;
  FACE_NORMALS.forEach((n, i) => {
    if (apply(m, n)[2] > apply(m, FACE_NORMALS[best])[2]) best = i;
  });
  return best;
};

const REST_TURN = 0.38;

/** Lying flat, one of the 24 ways a cube can lie, turned a little so three faces show. */
export function restingPose() {
  const [a, b] = crypto.getRandomValues(new Uint32Array(2));
  const up = FACE_NORMALS[a % 6];
  const sides = FACE_NORMALS.filter((n) => Math.abs(dot(n, up)) < 0.5);
  const front = sides[b % 4];
  return multiply(rotation([0, 0, REST_TURN]), [...cross(front, up), ...front, ...up]);
}

function simulate({ half, z, m, v, w }) {
  const corners = CORNERS.map((c) => c.map((q) => q * half));
  const inertia = (2 / 3) * half * half; // per unit mass
  let pos = [0, 0, z];
  let vel = [...v];
  let spin = [...w];
  let rot = [...m];
  let quiet = 0;
  let landed = -1;
  const frames = [{ p: [...pos], m: rot }];
  const knocks = []; // [frame, strength 0-1] for sound and vibration

  for (let step = 1; step < 720; step++) {
    vel[2] -= GRAVITY * DT;
    pos = pos.map((q, i) => q + vel[i] * DT);
    rot = orthonormal(multiply(rotation(spin.map((q) => q * DT)), rot));

    const rising = landed < 0 && vel[2] > 0; // still leaving the hand: nothing to hit yet
    const arms = corners.map((c) => apply(rot, c));
    let depth = 0;
    let touching = 0;
    let knock = 0;
    for (let pass = 0; pass < 3 && !rising; pass++) {
      for (const r of arms) {
        const below = pos[2] + r[2];
        if (below > 0.05) continue;
        if (pass === 0) {
          touching++;
          depth = Math.max(depth, -below);
        }
        const u = cross(spin, r).map((q, i) => q + vel[i]);
        if (u[2] >= 0) continue;
        const rn = [r[1], -r[0], 0]; // r x up
        const jn = (-(1 + (u[2] < -90 ? BOUNCE : 0)) * u[2]) / (1 + dot(rn, rn) / inertia);
        knock = Math.max(knock, jn);
        const slip = Math.hypot(u[0], u[1]);
        let j = [0, 0, jn];
        if (slip > 1e-3) {
          const t = [u[0] / slip, u[1] / slip, 0];
          const rt = cross(r, t);
          const jt = Math.min(FRICTION * jn, slip / (1 + dot(rt, rt) / inertia));
          j = [-t[0] * jt, -t[1] * jt, jn];
        }
        vel = vel.map((q, i) => q + j[i]);
        const dw = cross(r, j);
        spin = spin.map((q, i) => q + dw[i] / inertia);
      }
    }
    pos[2] += depth;
    if (knock > 70 && step - (knocks.at(-1)?.[0] ?? -99) > 14) knocks.push([step, Math.min(1, knock / 420)]);
    if (touching && landed < 0) landed = step;
    if (touching) spin = spin.map((q) => q * 0.995);
    frames.push({ p: [...pos], m: rot });
    quiet = touching >= 3 && Math.hypot(...vel) < 26 && Math.hypot(...spin) < 0.9 ? quiet + 1 : 0;
    if (quiet > 5) return { frames, landed, knocks };
  }
  return null;
}

/** How far the die turned in total, in full turns. */
function countTurns(frames) {
  let sum = 0;
  for (let i = 4; i < frames.length; i += 4) {
    const a = frames[i - 4].m;
    const b = frames[i].m;
    const trace = a.reduce((t, v, k) => t + v * b[k], 0);
    sum += Math.acos(Math.max(-1, Math.min(1, (trace - 1) / 2)));
  }
  return sum / (2 * Math.PI);
}

/** A flat table looks the same everywhere: aim by bending only the first flight, then lie flat. */
function aim({ frames, landed }, half, from, to) {
  const end = frames[frames.length - 1];
  const face = topFace(end.m);
  const miss = [to.x - from.x - end.p[0], to.y - from.y - end.p[1]];
  const fix = cross(apply(end.m, FACE_NORMALS[face]), [0, 0, 1]); // the last fraction of a degree
  const sink = half - end.p[2];
  const tail = Math.min(24, frames.length - landed);
  frames.forEach((f, i) => {
    const k = Math.min(1, i / landed);
    f.p[0] += from.x + miss[0] * k;
    f.p[1] += from.y + miss[1] * k;
    const e = Math.max(0, (i - (frames.length - 1 - tail)) / tail);
    if (e > 0) {
      f.m = multiply(rotation(fix.map((q) => q * e)), f.m);
      f.p[2] += sink * e;
    }
  });
}

/**
 * @param rest the restingPose() it waited in this turn
 * @param from {x, y, z, m} where the die leaves the hand (ground x/y, height, orientation)
 * @param to {x, y} where it should come to rest
 * @param area {x0, x1, y0, y1} the clearing it should stay in once it has touched down
 * @returns {{face:number, frames: {p:number[], m:number[]}[], knocks:number[][], ms:number}} one frame per 1/240 s
 */
export function planThrow({ half, rest, from, to, area, power, spin }) {
  // Simulate a blank cube and glue the faces on afterwards: which of the 24 positions the die
  // waited in then cannot influence the motion at all, so all six faces are exactly as likely.
  const glued = multiply(rotation([0, 0, -REST_TURN]), rest);
  const [a, b, c, d, e, f, g, h, i9] = glued;
  const blank = multiply(from.m, [a, d, g, b, e, h, c, f, i9]);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const dir = dist > 20 ? [dx / dist, dy / dist] : [0.6, 0.8];
  let best = null;
  let go = Math.max(140, dist * 1.35);

  // Take the first lively throw that stays in the clearing. This looks only at the path, never at
  // the face, and the start position is random, so the odds stay even.
  for (let i = 0; i < 16 && !(best?.faults === 0); i++) {
    const jig = () => Math.random() * 2 - 1;
    // Even a tap sends it up tumbling fast; a hard fling adds height and spin
    const tumble = 24 + 5 * power + 3 * jig();
    // Tumbling mostly sideways, now and then a little backwards: it lands and stays, not rolls on
    const lean = (1.2 + 0.9 * Math.random()) * (Math.random() < 0.5 ? -1 : 1);
    const ax = -dir[1] * Math.cos(lean) - dir[0] * Math.sin(lean);
    const ay = dir[0] * Math.cos(lean) - dir[1] * Math.sin(lean);
    const run = simulate({
      half,
      z: Math.max(from.z, half),
      m: blank,
      v: [dir[0] * go, dir[1] * go, 820 + 130 * power + 40 * jig()],
      w: [ax * tumble + spin[0] * 0.35 + 3 * jig(), ay * tumble + spin[1] * 0.35 + 3 * jig(), 6 * jig()],
    });
    if (!run) continue;
    const stop = run.frames[run.frames.length - 1].p;
    const bend = Math.hypot(dx - stop[0], dy - stop[1]); // how far off target it was thrown
    const reached = stop[0] * dir[0] + stop[1] * dir[1];
    aim(run, half, from, to);
    const out = run.frames.reduce((worst, { p }, k) => {
      if (k < run.landed) return worst;
      return Math.max(worst, area.x0 - p[0], p[0] - area.x1, area.y0 - p[1], p[1] - area.y1);
    }, 0);
    const turns = countTurns(run.frames);
    const faults = Math.max(0, bend - 55) * 2 + Math.max(0, out - 14) + Math.max(0, 2.8 - turns) * 100 + Math.max(0, run.frames.length - 460);
    if (!best || faults < best.faults) best = { ...run, turns, faults, bend };
    if (dist > 20) go = Math.max(dist * 0.8, Math.min(dist * 2.2, go * (1 + 0.5 * (dist - reached) / dist))); // learn the range
  }
  if (!best) return null;
  const { frames, knocks, turns, landed, bend } = best;
  for (const fr of frames) fr.m = multiply(fr.m, glued);
  const face = topFace(frames[frames.length - 1].m);
  return { face, frames, knocks, turns, landed, bend, ms: Math.round((frames.length - 1) * DT * 1000) };
}
