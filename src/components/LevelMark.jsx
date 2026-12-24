import React from 'react';
import { getLevelMeta, uiText } from '../data/packs';
import { CHALLENGE_PAPER, CLOSING_PAPER, LEVEL_PAPER } from '../utils/levelPaper';

const STAR = 'M10 1.6l2.5 5.3 5.8.8-4.2 4.1 1 5.8L10 14.8l-5.1 2.8 1-5.8L1.700 7.700l5.800-.8z';

function Scene({ level }) {
  if (level === 1) {
    return (
      <>
        <path d="M8 48h48" stroke="#6B3524" strokeWidth="4" strokeLinecap="round" />
        <path d="M32 15L13 47h38z" fill="#D9432B" />
        <path d="M32 15l-9 32h18z" fill="#FFF1D6" />
        <path d="M32 26l-5 21h10z" fill="#2A1B18" />
        <path d="M28 10l4 6 4-6" stroke="#6B3524" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </>
    );
  }
  if (level === 2) {
    return (
      <>
        <path d="M13 53L48 14" stroke="#5A2C1C" strokeWidth="4" strokeLinecap="round" />
        <g transform="rotate(42 36 27)">
          <rect x="26" y="9" width="20" height="16" rx="6" fill="#FFF6E6" />
          <path d="M26 15v-1a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v1q-5 4-10 0t-10 0z" fill="#C98146" />
          <rect x="26" y="28" width="20" height="16" rx="6" fill="#FFF6E6" />
          <path d="M26 35v-1a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v1q-5 4-10 0t-10 0z" fill="#E0A86A" />
        </g>
        <path d="M45 57c-6 0-9-4-9-9 0-4 3-6 4-9 2 1 3 2 3 4 2-3 2-5 2-8 5 4 9 8 9 13s-3 9-9 9z" fill="#FFD25E" />
      </>
    );
  }
  if (level === 3) {
    return (
      <>
        <path d="M14 53l36-7M50 53l-36-7" stroke="#5A2C1C" strokeWidth="6" strokeLinecap="round" />
        <path d="M32 7c3 11 16 16 16 28 0 9-7 14-16 14s-16-5-16-14c0-9 8-12 9-21 4 2 6 5 6 9 3-5 3-10 1-16z" fill="#FF8A2E" />
        <path d="M32 45l-8.500-8.300a5.300 5.300 0 0 1 8.500-6 5.300 5.300 0 0 1 8.500 6z" fill="#FFF1D6" />
      </>
    );
  }
  return (
    <>
      <path d="M6 40Q18 22 32 33T59 24" stroke="#7FE0B5" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M8 51Q22 36 35 45T57 38" stroke="#4FB891" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M33 7l4.600 9.300 10.300 1.500-7.400 7.200 1.700 10.200L33 30.400l-9.200 4.800 1.700-10.200-7.400-7.200 10.300-1.500z" fill="#FFE08A" stroke="#104638" strokeWidth="2.500" strokeLinejoin="round" />
      <circle cx="13" cy="19" r="2.400" fill="#FFF1D6" />
      <circle cx="52" cy="14" r="2" fill="#FFF1D6" />
    </>
  );
}

export function LevelBadge({ level, challenge = false, closing = false, size = 48 }) {
  const c = closing ? CLOSING_PAPER : challenge ? CHALLENGE_PAPER : LEVEL_PAPER[level];
  return (
    <svg aria-hidden="true" viewBox="0 0 64 70" width={size} height={(size * 70) / 64} style={{ display: 'block', flexShrink: 0 }}>
      <circle cx="32" cy="37" r="31" fill={c.edge} />
      <circle cx="32" cy="32" r="31" fill={c.bg} />
      {closing ? (
        <>
          <path d="M40 13a20 20 0 1 0 11 28 17 17 0 0 1-11-28z" fill="#FFE4AE" />
          <circle cx="49" cy="20" r="2.500" fill="#FFF1D6" />
          <circle cx="53" cy="31" r="1.800" fill="#FFF1D6" />
        </>
      ) : challenge ? (
        <>
          <path d="M22 13v39" stroke="#C98F45" strokeWidth="5" strokeLinecap="round" />
          <path d="M25 14h26l-8 9.500 8 9.500H25z" fill="#F0633F" />
        </>
      ) : (
        <Scene level={level} />
      )}
    </svg>
  );
}

export function LevelStars({ level, size = 17 }) {
  const c = LEVEL_PAPER[level];
  return (
    <span style={{ display: 'inline-flex', gap: 2 }}>
      {[1, 2, 3, 4].map((n) => (
        <svg key={n} aria-hidden="true" viewBox="0 0 20 19" width={size} height={size * 0.95}>
          <path d={STAR} fill={n <= level ? c.star : '#EFC98A'} stroke={n <= level ? c.star : '#EFC98A'} strokeWidth="1.600" strokeLinejoin="round" />
        </svg>
      ))}
    </span>
  );
}

export default function LevelMark({ lang, level, closing = false, challengeTag, note, compact }) {
  const meta = level ? getLevelMeta(level) : null;
  return (
    <div className={`level-mark ${compact ? 'is-compact' : ''}`}>
      <LevelBadge level={level} challenge={Boolean(challengeTag)} closing={closing} size={compact ? 34 : 50} />
      <div className="level-mark-text">
        <b>{closing ? uiText(lang, '最後一題', 'Last question') : challengeTag || uiText(lang, meta.shortZh, meta.shortEn)}</b>
        {!challengeTag && !closing && (
          <span role="img" aria-label={uiText(lang, `深度 ${level}，最深 4`, `Depth ${level} of 4`)}>
            <LevelStars level={level} size={compact ? 14 : 18} />
          </span>
        )}
      </div>
      {note && <span className="level-mark-note">{note}</span>}
    </div>
  );
}
