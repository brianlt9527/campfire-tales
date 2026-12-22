import React from 'react';
import { uiText } from '../data/packs';

/**
 * Floating illustrated woodland animal reaction stickers soaring gracefully upward!
 */
export default function ReactionOverlay({ bursts, lang }) {
  if (!bursts.length) return null;

  return (
    <div className="reaction-overlay" aria-hidden="true">
      {bursts.map((item) => (
        <div
          key={item.uid}
          className="floating-reaction"
          style={{
            left: `${item.leftPct}%`,
            '--sway': `${item.sway}px`,
          }}
        >
          <img
            src={item.art}
            alt=""
            className="floating-reaction-art"
          />
          <span className="floating-reaction-pill">
            {uiText(lang, item.zh, item.en)}
          </span>
        </div>
      ))}
    </div>
  );
}
