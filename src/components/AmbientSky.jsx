import React from 'react';

/**
 * Paper-Cut Night Sky Backdrop (剪紙燈影)
 * - Uses CSS variables (--sky, --far, --mid, --near, --stars, --aurora) transitioning over 1.3s.
 * - Dedicated portrait (390×844) and landscape (844×390) paper-cut mountain & forest compositions.
 * - Zero gradients, zero blur: pure solid layered silhouettes matching prototype.html.
 */
export default function AmbientSky({ isLandscape = false, showMoon = true }) {
  if (isLandscape) {
    return (
      <svg
        className="paper-sky-svg"
        aria-hidden="true"
        viewBox="0 0 844 390"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="844" height="390" className="sky-fill-bg" />

        <g className="sky-moon" style={{ opacity: showMoon ? 1 : 0 }}>
          <circle cx="754" cy="76" r="52" fill="#FFF1D6" opacity="0.08" />
          <circle cx="754" cy="76" r="36" fill="#FFF1D6" opacity="0.12" />
          <path
            d="M764 55a23 23 0 1 0 10 33 20 20 0 0 1-10-33z"
            fill="#FFE4AE"
          />
        </g>

        <g fill="#FFE4AE" className="sky-stars">
          <circle cx="66" cy="48" r="2.2" />
          <circle cx="152" cy="84" r="1.8" />
          <circle cx="242" cy="36" r="2" />
          <circle cx="358" cy="64" r="2.4" />
          <circle cx="446" cy="40" r="1.8" />
          <circle cx="536" cy="74" r="2.2" />
          <circle cx="642" cy="46" r="1.8" />
          <circle cx="688" cy="112" r="2" />
          <circle cx="806" cy="142" r="1.8" />
        </g>

        <g fill="none" stroke="#7FE0B5" strokeLinecap="round" className="sky-aurora">
          <path d="M-20 92Q180 28 400 84T870 40" strokeWidth="36" opacity="0.28" />
          <path d="M-20 128Q210 66 440 116T870 78" strokeWidth="16" opacity="0.4" />
        </g>

        {/* Far layered mountain ridge */}
        <path
          d="M0 198L84 134 156 176 246 112 332 172 418 122 508 178 594 118 686 174 764 130 844 168V390H0z"
          className="sky-fill-far"
        />

        {/* Mid serrated pine treeline */}
        <path
          d="M0 242l14-40 14 40 12-58 20 58 14-36 14 36h68l14-34 14 34h122l14-42 16 42 14-62 22 62 14-44 16 44h114l14-38 14 38 14-56 20 56 14-42 16 42h94l14-48 16 48 14-38 16 38 14-54 18 54V390H0z"
          className="sky-fill-mid"
        />

        {/* Near soft paper-cut meadow hill */}
        <path
          d="M0 296Q210 244 430 256T844 288V390H0z"
          className="sky-fill-near"
        />
      </svg>
    );
  }

  return (
    <svg
      className="paper-sky-svg"
      aria-hidden="true"
      viewBox="0 0 390 844"
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="390" height="844" className="sky-fill-bg" />

      <g className="sky-moon" style={{ opacity: showMoon ? 1 : 0 }}>
        <circle cx="318" cy="118" r="62" fill="#FFF1D6" opacity="0.08" />
        <circle cx="318" cy="118" r="44" fill="#FFF1D6" opacity="0.12" />
        <path
          d="M330 92a28 28 0 1 0 12 40 24 24 0 0 1-12-40z"
          fill="#FFE4AE"
        />
      </g>

      <g fill="#FFE4AE" className="sky-stars">
        <circle cx="48" cy="70" r="2.4" />
        <circle cx="222" cy="98" r="1.8" />
        <circle cx="182" cy="52" r="2" />
        <circle cx="236" cy="150" r="2.6" />
        <circle cx="30" cy="262" r="2" />
        <circle cx="366" cy="222" r="2" />
        <circle cx="168" cy="262" r="1.6" />
        <circle cx="262" cy="72" r="1.6" />
      </g>

      <g fill="none" stroke="#7FE0B5" strokeLinecap="round" className="sky-aurora">
        <path d="M-20 150Q90 60 190 130T420 60" strokeWidth="40" opacity="0.28" />
        <path d="M-20 190Q110 110 210 170T420 110" strokeWidth="18" opacity="0.4" />
      </g>

      <path
        d="M0 300L52 232 96 276 158 204 214 270 268 218 330 282 390 236V844H0z"
        className="sky-fill-far"
      />
      <path
        d="M0 372l14-46 14 46 10-70 20 70 12-40 14 40H112l14-34 14 34h110l12-44 14 44 12-76 22 76 12-50 14 50 10-34 16 34 10-60 18 40V844H0z"
        className="sky-fill-mid"
      />
      <path
        d="M0 470Q100 392 200 398T390 460V844H0z"
        className="sky-fill-near"
      />
    </svg>
  );
}
