import React from 'react';

/**
 * Floating animated emoji & bilingual reaction stickers bursting upward across the viewport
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
          <span className="floating-reaction-emoji">{item.emoji}</span>
          <span className="floating-reaction-pill">
            {lang === 'en' ? item.en : lang === 'zh' ? item.zh : `${item.zh} ${item.en}`}
          </span>
        </div>
      ))}
    </div>
  );
}
