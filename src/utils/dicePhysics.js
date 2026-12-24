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
const WALL_BOUNCE = 0.6;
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

function simulate({ half, start, walls, m, v, w }) {
  const corners = CORNERS.map((c) => c.map((q) => q * half));
  const inertia = (2 / 3) * half * half; // per unit mass
  // The table, then the four edges of the screen: [normal, offset]
  const planes = [
    [[0, 0, 1], 0],
    [[1, 0, 0], walls.x0],
    [[-1, 0, 0], -walls.x1],
    [[0, 1, 0], walls.y0],
    [[0, -1, 0], -walls.y1],
  ];
  const reach = half * 1.75;
  let pos = [...start];
  let vel = [...v];
  let spin = [...w];
  let rot = [...m];
  let quiet = 0;
  let landed = -1;
  const frames = [{ p: [...pos], m: rot }];
  const knocks = []; // [frame, strength 0-1] for sound and vibration

  for (let step = 1; step < 960; step++) {
    vel[2] -= GRAVITY * DT;
    pos = pos.map((q, i) => q + vel[i] * DT);
    rot = orthonormal(multiply(rotation(spin.map((q) => q * DT)), rot));

    const rising = landed < 0 && vel[2] > 0; // still leaving the hand: no table under it yet
    const arms = corners.map((c) => apply(rot, c));
    let touching = 0;
    let knock = 0;
    planes.forEach(([n, offset], which) => {
      if ((which === 0 && rising) || dot(pos, n) - offset > reach) return;
      let depth = 0;
      for (let pass = 0; pass < 3; pass++) {
        for (const r of arms) {
          const gap = dot(pos, n) + dot(r, n) - offset;
          if (gap > 0.05) continue;
          if (pass === 0) {
            if (which === 0) touching++;
            depth = Math.max(depth, -gap);
          }
          const u = cross(spin, r).map((q, i) => q + vel[i]);
          const into = dot(u, n);
          if (into >= 0) continue;
          const rn = cross(r, n);
          const bounce = into < -90 ? (which === 0 ? BOUNCE : WALL_BOUNCE) : 0;
          const jn = (-(1 + bounce) * into) / (1 + dot(rn, rn) / inertia);
          knock = Math.max(knock, jn);
          const slide = u.map((q, i) => q - into * n[i]);
          const slip = Math.hypot(...slide);
          let j = n.map((q) => q * jn);
          if (slip > 1e-3) {
            const t = slide.map((q) => q / slip);
            const rt = cross(r, t);
            const jt = Math.min(FRICTION * jn, slip / (1 + dot(rt, rt) / inertia));
            j = j.map((q, i) => q - t[i] * jt);
          }
          vel = vel.map((q, i) => q + j[i]);
          const dw = cross(r, j);
          spin = spin.map((q, i) => q + dw[i] / inertia);
        }
      }
      pos = pos.map((q, i) => q + n[i] * depth);
    });
    if (touching && landed < 0) landed = step;
    if (touching) spin = spin.map((q) => q * 0.995);
    frames.push({ p: [...pos], m: rot });
    quiet = touching >= 3 && Math.hypot(...vel) < 26 && Math.hypot(...spin) < 0.9 ? quiet + 1 : 0;
    if (quiet > 5) return { frames, landed, knocks };
  }
  return null;
}

/**
 * Throw the die and let it bounce around until it lies still. Nothing pulls it anywhere: where it
 * stops and what it shows both come out of the throw.
 *
 * @param rest the restingPose() it waited in this turn
 * @param from {x, y, z, m} where the die leaves the hand (ground x/y, height, orientation)
 * @param walls {x0, x1, y0, y1} the edges of the screen on the table
 * @param hand {vx, vy} speed of the hand in px/s; near zero means a tap
 * @returns {{face:number, frames: {p:number[], m:number[]}[], knocks:number[][], ms:number}} one frame per 1/240 s
 */
export function planThrow({ half, rest, from, walls, hand, spin }) {
  // Simulate a blank cube and glue the faces on afterwards: which of the 24 positions the die
  // waited in then cannot influence the motion at all, so all six faces are exactly as likely.
  const glued = multiply(rotation([0, 0, -REST_TURN]), rest);
  const [a, b, c, d, e, f, g, h, i9] = glued;
  const blank = multiply(from.m, [a, d, g, b, e, h, c, f, i9]);
  const jig = () => Math.random() * 2 - 1;
  const speed = Math.hypot(hand.vx, hand.vy);
  let run = null;

  // Almost always the first try; again only if it ended up leaning on an edge
  for (let i = 0; i < 8 && !run; i++) {
    let dir;
    let go;
    if (speed < 160) {
      // A tap (or letting go without moving): toss it up the board at a random angle
      const angle = -Math.PI / 2 - 0.22 + 0.5 * jig();
      dir = [Math.cos(angle), Math.sin(angle)];
      go = 640 + 260 * jig();
    } else {
      dir = [hand.vx / speed, hand.vy / speed];
      go = Math.max(480, Math.min(2300, speed * 0.95)) * (1 + 0.04 * jig());
    }
    const tumble = Math.min(30, 13 + go / 95) + 3 * jig();
    const lean = 0.7 * jig();
    const ax = -dir[1] * Math.cos(lean) - dir[0] * Math.sin(lean);
    const ay = dir[0] * Math.cos(lean) - dir[1] * Math.sin(lean);
    const tried = simulate({
      half,
      start: [from.x, from.y, Math.max(from.z, half)],
      walls,
      m: blank,
      v: [dir[0] * go, dir[1] * go, 800 + 50 * jig()],
      w: [ax * tumble + spin[0] * 0.35, ay * tumble + spin[1] * 0.35, 5 * jig()],
    });
    if (!tried) continue;
    const last = tried.frames[tried.frames.length - 1].m;
    if (apply(last, FACE_NORMALS[topFace(last)])[2] > 0.985) run = tried;
  }
  if (!run) return null;

  // Lie perfectly flat: the last fraction of a degree, over the final tenth of a second
  const { frames, knocks } = run;
  const end = frames[frames.length - 1];
  const fix = cross(apply(end.m, FACE_NORMALS[topFace(end.m)]), [0, 0, 1]);
  const sink = half - end.p[2];
  for (let i = 1; i <= 24; i++) {
    const fr = frames[frames.length - 25 + i];
    fr.m = multiply(rotation(fix.map((q) => (q * i) / 24)), fr.m);
    fr.p[2] += (sink * i) / 24;
  }
  for (const fr of frames) fr.m = multiply(fr.m, glued);
  return { face: topFace(end.m), frames, knocks, ms: Math.round((frames.length - 1) * DT * 1000) };
}
