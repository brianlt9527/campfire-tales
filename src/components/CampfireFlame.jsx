import React from 'react';

/**
 * Three-Layer Paper-Cut Campfire (剪紙三層火 + 交叉柴堆)
 * Exact SVG paths & layered flicker animation from docs/redesign-a/prototype.html.
 */
export default function CampfireFlame({
  scale = 1,
  width = 136,
  height = 170,
  className = '',
  style = undefined,
  fireTransition = 'transform 1s cubic-bezier(.2,1.7,.4,1)',
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 150"
      width={width}
      height={height}
      className={`paper-fire-svg ${className}`.trim()}
      style={style}
    >
      <path
        d="M18 138l84-20 4 12-84 18zM102 138L18 118l-4 12 84 18z"
        fill="#8A4B2C"
      />
      <g
        style={{
          transformOrigin: '60px 132px',
          transform: `scale(${scale})`,
          transition: fireTransition,
        }}
      >
        <path
          d="M60 4C68 34 104 54 100 94c-3 26-20 38-40 38S22 120 20 94C18 68 40 58 40 30c10 6 14 14 14 22C60 40 62 22 60 4z"
          fill="#E4502F"
          className="paper-flame-outer"
        />
        <path
          d="M62 42c4 18 24 30 22 56-2 20-12 32-24 32s-24-12-25-30c0-18 14-24 15-40 6 4 8 8 8 14 4-8 5-18 4-32z"
          fill="#FF9A2E"
          className="paper-flame-mid"
        />
        <path
          d="M60 78c4 12 12 18 11 32-1 12-6 20-12 20s-12-8-12-18c0-12 10-18 13-34z"
          fill="#FFE9A8"
          className="paper-flame-core"
        />
      </g>
    </svg>
  );
}

/**
 * Dual concentric solid-opacity campfire warm halo rings (zero blur)
 */
export function CampfireGlow({
  scale = 1,
  className = '',
  style = undefined,
  variant = 'lobby',
}) {
  return (
    <div
      aria-hidden="true"
      className={`paper-fire-glow is-${variant} ${className}`.trim()}
      style={{
        transform: `scale(${scale})`,
        ...style,
      }}
    >
      <div className="paper-fire-glow-outer" />
      <div className="paper-fire-glow-inner" />
    </div>
  );
}
