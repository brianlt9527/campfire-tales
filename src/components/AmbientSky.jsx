import React, { useMemo } from 'react';

/**
 * Dynamic atmospheric sky backdrop that transforms as the group moves deeper:
 * Lv 1: Golden Dusk -> Lv 2: Amber Twilight -> Lv 3: Starry Midnight -> Lv 4: Northern Aurora
 */
export default function AmbientSky({ level = 1, stokedPulse = 0 }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        top: `${4 + ((i * 37) % 52)}%`,
        left: `${5 + ((i * 53) % 90)}%`,
        size: i % 4 === 0 ? 3 : 2,
        dur: `${2.8 + (i % 5) * 0.8}s`,
        delay: `${(i % 7) * 0.45}s`,
      })),
    []
  );

  const embers = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        id: i,
        left: `${12 + ((i * 61) % 76)}%`,
        size: 3 + (i % 3) * 1.6,
        dur: `${5.2 + (i % 4) * 1.4}s`,
        delay: `${(i % 6) * 0.9}s`,
        drift: `${i % 2 === 0 ? 28 : -28}px`,
      })),
    []
  );

  const starOpacity = level === 1 ? 0.2 : level === 2 ? 0.45 : level === 3 ? 0.92 : 1;

  return (
    <div className="ambient-sky" aria-hidden="true">
      {/* Northern Lights in Lv 4 */}
      <div className={`aurora-layer ${level >= 4 ? 'visible' : ''}`}>
        <div className="aurora-ribbon" />
      </div>

      {/* Starfield */}
      <div className="star-field" style={{ opacity: starOpacity }}>
        {stars.map((s) => (
          <span
            key={s.id}
            className="star-dot"
            style={{
              top: s.top,
              left: s.left,
              width: `${s.size}px`,
              height: `${s.size}px`,
              '--dur': s.dur,
              '--delay': s.delay,
            }}
          />
        ))}
        {level >= 3 && <div className="shooting-star" />}
      </div>

      {/* Rising Campfire Embers */}
      {embers.map((e) => (
        <span
          key={e.id}
          className="ember-dot"
          style={{
            left: e.left,
            width: `${e.size}px`,
            height: `${e.size}px`,
            '--dur': e.dur,
            '--delay': e.delay,
            '--drift': e.drift,
          }}
        />
      ))}

      {/* Warm Hearth Radial Glow */}
      <div
        key={`glow-${stokedPulse}`}
        className={`ambient-glow ${stokedPulse > 0 ? 'stoked' : ''}`}
      />

      {/* Soft Pine Forest Silhouette */}
      <svg
        className="pine-silhouette"
        viewBox="0 0 480 120"
        preserveAspectRatio="none"
      >
        <path
          d="M0,120 L0,86 L18,52 L34,82 L52,34 L72,78 L92,58 L112,92 L134,62 L152,96 L180,82 L205,104 L250,104 L288,88 L314,60 L338,94 L362,48 L384,84 L406,36 L428,78 L452,50 L480,86 L480,120 Z"
          fill="#0a0908"
        />
      </svg>
    </div>
  );
}
