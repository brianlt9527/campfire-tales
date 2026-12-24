import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { uiText } from '../data/packs';
import { soundEngine } from '../engine/soundEngine';
import { DIE_FLAT } from '../utils/dice';
import { FACE_NORMALS, apply, multiply, planThrow, restingPose, rotation } from '../utils/dicePhysics';

const pips = (list, fill = '#2A1B18', r = 8) =>
  list.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill} />);

const FACES = [
  { bg: '#FFF1D6', art: pips([[32, 32]], '#D9432B', 11) },
  { bg: '#FFF1D6', art: pips([[20, 20], [44, 44]]) },
  { bg: '#FFF1D6', art: pips([[17, 17], [32, 32], [47, 47]]) },
  { bg: '#FFF1D6', art: pips([[20, 20], [44, 20], [20, 44], [44, 44]]) },
  {
    bg: '#7CC4DC',
    art: (
      <path
        d="M27 52c-5-4-10-11-13-16-2-4 3-7 6-4l5 5V15c0-6 8-6 8 0v13c1-4 7-3 7 1 1-3 7-2 7 2 2-3 6-1 6 3v7c0 6-3 9-5 11z"
        fill="#FFF1D6"
        stroke="#0A2029"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    ),
  },
  {
    bg: '#F0633F',
    art: (
      <>
        <g fill="#FFF1D6">
          <circle cx="16" cy="29" r="7" />
          <circle cx="48" cy="29" r="7" />
          <path d="M5 50c0-15 22-15 22 0zM37 50c0-15 22-15 22 0z" />
        </g>
        <g fill="#FFD25E" stroke="#F0633F" strokeWidth="3">
          <path d="M17 55c0-21 30-21 30 0z" />
          <circle cx="32" cy="25" r="10" />
        </g>
      </>
    ),
  },
];

// Where each face is glued on the cube; order matches FACE_NORMALS
const SEATS = ['', 'rotateX(90deg)', 'rotateY(90deg)', 'rotateY(-90deg)', 'rotateX(-90deg)', 'rotateY(180deg)'];
// We look down at the table from 57 degrees, so the top face is the one you read
const LOOK = 57;
const FLAT = DIE_FLAT; // ground depth on screen
const TALL = Math.cos((LOOK * Math.PI) / 180); // height on screen
const LIGHT = [-0.33, 0.24, 0.91];
const CORNERS = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z])));
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Outline of a set of points (monotone chain), for the die's true shadow. */
function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (list) => {
    const out = [];
    for (const q of list) {
      while (
        out.length > 1 &&
        (out.at(-1)[0] - out.at(-2)[0]) * (q[1] - out.at(-2)[1]) - (out.at(-1)[1] - out.at(-2)[1]) * (q[0] - out.at(-2)[0]) <= 0
      )
        out.pop();
      out.push(q);
    }
    return out.slice(0, -1);
  };
  return [...half(p), ...half(p.reverse())];
}

/**
 * Paper-cut 3D die. Hold it to shake, let go to throw; a tap or Enter throws too.
 * The simulated throw itself decides the face.
 */
export default function DiceThrow({ lang, metrics, isLandscape, isCssRotated, roll, planRef, stowed, disabled, entering, trayBottom, onThrow }) {
  const trayRef = useRef(null);
  const camRef = useRef(null);
  const dieRef = useRef(null);
  const shadowRef = useRef(null);
  const grabRef = useRef(null);
  // x, y: the point on the table under the die (screen px); z: height of its centre; w: spin (rad/s)
  const [rest] = useState(restingPose); // a different side up every turn
  const live = useRef({ x: 0, y: 0, z: 0, m: rest, w: [0, 0, 0], id: null, trail: [], thrown: false, raf: 0 });
  const [holding, setHolding] = useState(false);
  const [dropIn] = useState(!entering); // a new turn: the stump pops up and the die drops onto it

  const s = metrics.scale;
  const size = Math.max(40, (isLandscape ? 46 : 58) * s);
  const half = size / 2;
  const rollId = roll?.id || 0;
  const path = roll?.path || null;

  const draw = useCallback(() => {
    const { x, y, z, m } = live.current;
    if (!dieRef.current) return;
    camRef.current.style.transform = `translate(${x}px, ${y - z * TALL}px) scale(${1 + Math.max(0, z - half) / (520 * s)})`;
    dieRef.current.style.transform = `rotateX(${90 - LOOK}deg) matrix3d(${m[0]},${m[3]},${m[6]},0,${m[1]},${m[4]},${m[7]},0,${m[2]},${m[5]},${m[8]},0,0,0,0,1)`;
    dieRef.current.querySelectorAll('.die-shade').forEach((el, i) => {
      const n = apply(m, FACE_NORMALS[i]);
      el.setAttribute('opacity', clamp(0.4 - 0.42 * (n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]), 0, 0.5).toFixed(3));
    });
    const cast = CORNERS.map((c) => {
      const q = apply(m, c).map((v) => v * half * 0.96);
      const up = Math.max(0, q[2] + z);
      return [q[0] + up * 0.34, (q[1] - up * 0.1) * FLAT];
    });
    shadowRef.current.style.transform = `translate(${x}px, ${y}px)`;
    shadowRef.current.style.opacity = clamp(0.42 - (z - half) / (420 * s), 0.16, 0.42).toFixed(3);
    shadowRef.current.firstChild.setAttribute('points', hull(cast).map((q) => q.map((v) => v.toFixed(1)).join()).join(' '));
  }, [s, half]);

  // Rest on the tree stump (portrait) or beside the fire (landscape)
  useLayoutEffect(() => {
    if (rollId) return;
    const o = live.current;
    const t = trayRef.current;
    o.x = isLandscape ? metrics.x(274) : t.offsetLeft + t.offsetWidth / 2;
    o.y = isLandscape ? metrics.y(282) : t.offsetTop + t.offsetHeight / 2 + 6 * s;
    o.z = half;
    o.m = rest;
    draw();
    grabRef.current.style.left = `${o.x}px`;
    grabRef.current.style.top = `${o.y - half * TALL}px`;
  }, [rollId, isLandscape, metrics, s, half, rest, draw]);

  // The table is the whole screen; in landscape it is the board side, up to the question card
  const table = useCallback(() => {
    const box = camRef.current.offsetParent;
    return { w: isLandscape ? Math.min(box.clientWidth, metrics.x(408)) : box.clientWidth, h: box.clientHeight };
  }, [isLandscape, metrics]);

  // App asks here for a throw from wherever the die is right now; the physics picks the face
  useEffect(() => {
    const ref = planRef;
    ref.current = (vx, vy) => {
      const o = live.current;
      cancelAnimationFrame(o.raf);
      const { w, h } = table();
      return planThrow({
        half: half / s,
        rest,
        from: { x: o.x / s, y: o.y / s / FLAT, z: o.z / s, m: o.m },
        // The die bounces off the edges of the screen; at the top it stays fully in view
        walls: { x0: 0, x1: w / s, y0: (size * TALL) / FLAT / s, y1: h / s / FLAT },
        hand: { vx: vx * 1000, vy: (vy * 1000) / FLAT },
        spin: o.w,
      });
    };
    return () => {
      ref.current = null;
    };
  }, [planRef, table, s, size, half, rest]);

  // Play the planned throw in real time
  useEffect(() => {
    if (!rollId || !path) return undefined;
    const o = live.current;
    const { frames, knocks } = path;
    let raf = 0;
    let t0 = null;
    let heard = 0;
    const tick = (now) => {
      if (t0 === null) t0 = now;
      const at = Math.min(frames.length - 1, ((now - t0) / 1000) * 240);
      const a = frames[Math.floor(at)];
      const b = frames[Math.ceil(at)];
      const k = at % 1;
      const p = a.p.map((v, i) => (v + (b.p[i] - v) * k) * s);
      o.x = p[0];
      o.y = p[1] * FLAT;
      o.z = p[2];
      o.m = k < 0.5 ? a.m : b.m;
      draw();
      while (heard < knocks.length && knocks[heard][0] <= at) {
        soundEngine.playKnock(knocks[heard][1]);
        heard++;
      }
      if (at < frames.length - 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [rollId, path, s, draw]);

  useEffect(() => {
    const o = live.current;
    return () => cancelAnimationFrame(o.raf);
  }, []);

  // Screen movement to board movement (the board may be turned 90 degrees by CSS)
  const local = (e) => (isCssRotated ? [e.clientY, -e.clientX, e.timeStamp] : [e.clientX, e.clientY, e.timeStamp]);

  // In the hand: the die trails the finger a little and keeps tumbling with its own weight
  const carry = () => {
    const o = live.current;
    let last = null;
    const tick = (now) => {
      const dt = last === null ? 1 / 60 : clamp((now - last) / 1000, 0.004, 0.04);
      last = now;
      const follow = 1 - Math.exp(-dt * 26);
      const mx = (o.tx - o.x) * follow;
      const my = (o.ty - o.y) * follow;
      o.x += mx;
      o.y += my;
      o.z += (half + 40 * s - o.z) * (1 - Math.exp(-dt * 16));
      const grip = 1 - Math.exp(-dt * 9);
      const want = [(-my / dt / half) * 0.55, (mx / dt / half) * 0.55, (mx / dt / half) * 0.12];
      o.w = o.w.map((v, i) => v + (want[i] - v) * grip);
      o.m = multiply(rotation(o.w.map((v) => v * dt)), o.m);
      draw();
      o.raf = requestAnimationFrame(tick);
    };
    o.raf = requestAnimationFrame(tick);
  };

  const handleDown = (e) => {
    const o = live.current;
    if (disabled || o.id !== null || (e.pointerType === 'mouse' && e.button !== 0)) return;
    o.id = e.pointerId;
    o.thrown = false;
    o.trail = [local(e)];
    o.tx = o.x;
    o.ty = o.y + 12 * s;
    o.w = [0, 0, 0];
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointers cannot be captured
    }
    setHolding(true);
    carry();
  };

  const handleMove = (e) => {
    const o = live.current;
    if (o.id !== e.pointerId) return;
    const q = local(e);
    const p = o.trail[o.trail.length - 1];
    o.trail = [...o.trail.slice(-5), q];
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 16) soundEngine.haptic(6);
    const { w, h } = table();
    o.tx = clamp(o.tx + q[0] - p[0], size * 0.6, w - size * 0.6);
    o.ty = clamp(o.ty + q[1] - p[1], size * 1.6, h - size * 0.4);
  };

  const handleUp = (e) => {
    const o = live.current;
    if (o.id !== e.pointerId) return;
    o.id = null;
    setHolding(false);
    const q = local(e);
    const p = o.trail[0];
    const dt = Math.max(16, q[2] - p[2]);
    o.thrown = true; // the click that follows this release is the same throw
    onThrow({ vx: (q[0] - p[0]) / dt / s, vy: (q[1] - p[1]) / dt / s });
  };

  const handleClick = () => {
    const o = live.current;
    if (o.thrown) {
      o.thrown = false;
      return;
    }
    onThrow({ vx: 0, vy: 0 });
  };

  return (
    <div className={`dice-layer ${dropIn && !roll ? 'is-dropping' : ''} ${stowed ? 'is-stowed' : ''}`} style={{ animation: entering ? 'inUp 0.45s 0.85s cubic-bezier(.2,.9,.3,1.2) both' : 'none' }}>
      {!isLandscape && (
        <div
          ref={trayRef}
          className={`dice-tray ${roll ? 'is-empty' : ''}`}
          style={{ bottom: trayBottom, width: Math.max(140, 176 * s), height: Math.max(66, 88 * s) }}
        >
          <svg className="dice-stump" aria-hidden="true" viewBox="0 0 150 84" style={{ width: Math.max(118, 150 * s) }}>
            <path d="M6 32v18c0 40 138 40 138 0V32z" fill="#6B3524" />
            <path d="M30 62v14M58 70v13M96 69v13M124 60v13" stroke="#4A2417" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="75" cy="32" rx="69" ry="29" fill="#C98F45" />
            <ellipse cx="75" cy="32" rx="60" ry="24" fill="#F6CD86" />
            <ellipse cx="75" cy="32" rx="44" ry="17" fill="none" stroke="#DDA95C" strokeWidth="3" />
            <ellipse cx="75" cy="32" rx="27" ry="10" fill="none" stroke="#DDA95C" strokeWidth="3" />
          </svg>
          <span>{holding ? uiText(lang, '放手擲', 'Let go to throw') : uiText(lang, '撳住搖，放手擲', 'Hold, shake, let go')}</span>
        </div>
      )}
      <svg ref={shadowRef} className="dice-shadow" aria-hidden="true" width="1" height="1">
        <polygon fill="#000" strokeWidth={size * 0.12} stroke="#000" strokeLinejoin="round" />
      </svg>
      <div ref={camRef} className="dice-cam">
        <div ref={dieRef} className="dice-cube" style={{ width: size, height: size, margin: -size / 2 }}>
          {FACES.map((f, i) => (
            <svg key={i} aria-hidden="true" viewBox="0 0 64 64" style={{ transform: `${SEATS[i]} translateZ(${half * 0.985}px)` }}>
              <rect width="64" height="64" rx="11" fill="#C98F45" />
              <rect x="1.5" y="1.5" width="61" height="61" rx="10" fill={f.bg} />
              {f.art}
              <rect className="die-shade" width="64" height="64" rx="11" fill="#2A1B18" opacity="0" />
            </svg>
          ))}
        </div>
      </div>
      <button
        ref={grabRef}
        id={isLandscape ? 'die-grab-btn' : 'roll-dice-btn'}
        type="button"
        className="dice-grab"
        style={{ width: size * (isLandscape ? 1.5 : 2.4), height: size * (isLandscape ? 1.4 : 1.6) }}
        hidden={Boolean(roll)}
        disabled={disabled}
        aria-label={uiText(lang, '擲骰', 'Roll the die')}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
        onClick={handleClick}
      />
    </div>
  );
}
