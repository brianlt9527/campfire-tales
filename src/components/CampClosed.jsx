import React from 'react';
import { uiText } from '../data/packs';

const STARS = [[60, 40, 2.4], [110, 92, 1.8], [252, 34, 2.2], [148, 24, 1.6], [70, 150, 2], [24, 190, 1.8], [352, 200, 2.2], [284, 180, 1.6], [334, 34, 1.8], [22, 112, 2.6], [128, 178, 1.6], [372, 74, 1.8]];

/** Last scene: fire out, everyone in the tent, a sky full of stars. */
export default function CampClosed({ lang, answered, isLandscape, metrics, onHome }) {
  const pos = isLandscape
    ? { left: metrics.x(430), right: 24, top: metrics.y(110) }
    : { left: 20, right: 20, top: metrics.y(500) };
  return (
    <>
      <svg className="closed-stars" aria-hidden="true" viewBox={isLandscape ? '0 0 844 390' : '0 0 390 844'} preserveAspectRatio="xMidYMid slice">
        {STARS.map(([x, y, r], i) => (
          <circle key={i} cx={isLandscape ? x * 2.1 : x} cy={isLandscape ? y * 0.6 : y} r={r} fill="#FFE4AE" style={{ animationDelay: `${1.3 + i * 0.09}s` }} />
        ))}
      </svg>
      <main className="closed-words" style={pos}>
        <p>{uiText(lang, '今晚傾咗', 'Tonight you shared')}</p>
        <h1>
          <b id="closed-count">{answered}</b> {uiText(lang, '題', answered === 1 ? 'story' : 'stories')}
        </h1>
        <p>{uiText(lang, '火熄咗，大家早啲唞。', 'The fire is out. Sleep well, everyone.')}</p>
        <button id="closed-home-btn" type="button" onClick={onHome}>
          {uiText(lang, '返開場', 'Back to start')}
        </button>
      </main>
    </>
  );
}
