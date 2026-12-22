import React from 'react';

/**
 * Animated cozy SVG campfire whose glow & flame intensity grow with conversation depth!
 */
export default function CampfireFlame({ level = 1, compact = false }) {
  const scale = 0.88 + level * 0.06;
  const outerColor = level >= 4 ? '#f2a44c' : '#e66c32';
  const innerColor = level >= 4 ? '#fff2be' : '#ffd26f';

  return (
    <div
      className={`campfire-svg-wrap ${compact ? 'compact' : ''}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" width="100%" height="100%">
        <defs>
          <radialGradient id="fireHalo" cx="50%" cy="62%" r="50%">
            <stop offset="0%" stopColor="#ffbe63" stopOpacity="0.52" />
            <stop offset="60%" stopColor="#e3773b" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#e3773b" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Warm ambient halo */}
        <circle cx="50" cy="60" r="44" fill="url(#fireHalo)" />

        {/* Cozy stone ring */}
        <ellipse cx="24" cy="84" rx="8" ry="4.5" fill="#595047" />
        <ellipse cx="76" cy="84" rx="8" ry="4.5" fill="#4f473f" />
        <ellipse cx="38" cy="88" rx="9" ry="4.5" fill="#685d52" />
        <ellipse cx="62" cy="88" rx="9" ry="4.5" fill="#5b5248" />
        <ellipse cx="50" cy="90" rx="8.5" ry="4.2" fill="#74675a" />

        {/* Crossed firewood logs */}
        <g transform="translate(0, 2)">
          <rect
            x="24"
            y="72"
            width="52"
            height="10"
            rx="5"
            fill="#6b4128"
            transform="rotate(-14 50 77)"
          />
          <rect
            x="24"
            y="72"
            width="52"
            height="10"
            rx="5"
            fill="#835032"
            transform="rotate(15 50 77)"
          />
          <circle cx="27" cy="72" r="4" fill="#a86f49" />
          <circle cx="73" cy="72" r="4" fill="#9a633f" />
        </g>

        {/* Layered dancing flames */}
        <g transform={`translate(50 74) scale(${scale}) translate(-50 -74)`}>
          <path
            className="campfire-flame-outer"
            d="M50 18 C61 33 73 45 71 61 C69 73 60 79 50 79 C39 79 30 73 29 61 C27 47 39 34 45 27 C45 33 48 35 50 18 Z"
            fill={outerColor}
          />
          <path
            className="campfire-flame-inner"
            d="M50 32 C58 43 64 52 62 63 C60 72 55 76 50 76 C44 76 39 71 38 63 C37 53 43 43 50 32 Z"
            fill="#f5a342"
          />
          <path
            className="campfire-flame-inner"
            d="M50 47 C55 54 57 60 56 67 C55 72 52 74 50 74 C47 74 44 71 44 66 C43 60 46 53 50 47 Z"
            fill={innerColor}
          />
        </g>
      </svg>
    </div>
  );
}
