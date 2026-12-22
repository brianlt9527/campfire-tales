import React from 'react';

/**
 * Handcrafted warm storybook duotone SVG illustrations for board tiles, wooden dice & shuffle orb
 * — Zero OS emojis anywhere!
 */
export function TileIcon({ type, size = 22 }) {
  switch (type) {
    case 'start':
      // Illuminated canvas A-frame tent
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 4L3.5 22.5H24.5L14 4Z" fill="#d79647" fillOpacity="0.28" stroke="#f0ba67" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M14 12.5L10.2 22.5H17.8L14 12.5Z" fill="#f5c678" />
          <path d="M12.2 2.2L15.8 6.4M15.8 2.2L12.2 6.4" stroke="#f0ba67" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'challenge':
      // Golden lightning spark
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M15.8 3.5L6.8 15.2H13.6L12.2 24.5L21.2 12.8H14.4L15.8 3.5Z" fill="#f3a64b" stroke="#ffe1a8" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );
    case 'loot':
      // Tied woodland camp gift bundle
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect x="5" y="10.5" width="18" height="12.5" rx="3" fill="#6ab591" fillOpacity="0.32" stroke="#98dab9" strokeWidth="1.7" />
          <path d="M14 10.5V23M5 15.2H23" stroke="#f3ca82" strokeWidth="1.7" />
          <path d="M14 10.5C11.5 10.5 9.2 9.1 9.2 7.2C9.2 5.6 11 4.8 12.4 6.2L14 8L15.6 6.2C17 4.8 18.8 5.6 18.8 7.2C18.8 9.1 16.5 10.5 14 10.5Z" stroke="#f3ca82" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'stoke':
      // Stacked camp firewood logs with warm ember
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 5C16.6 8.3 18 10.7 17.5 13.4C17.1 15.3 15.7 16.4 14 16.4C12.3 16.4 10.9 15.3 10.5 13.4C10 10.9 11.8 8.3 14 5Z" fill="#f29b46" />
          <rect x="5.5" y="17.8" width="17" height="4.2" rx="2.1" transform="rotate(-11 14 19.9)" fill="#b86c3e" stroke="#f0be7a" strokeWidth="1.2" />
          <rect x="5.5" y="17.8" width="17" height="4.2" rx="2.1" transform="rotate(11 14 19.9)" fill="#8c4e2c" stroke="#e5a65e" strokeWidth="1.2" />
        </svg>
      );
    case 'star':
      // Shimmering polar north star
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M14 3.5L16.4 11.6L24.5 14L16.4 16.4L14 24.5L11.6 16.4L3.5 14L11.6 11.6L14 3.5Z" fill="#78d9bc" fillOpacity="0.35" stroke="#a6f0d8" strokeWidth="1.6" strokeLinejoin="round" />
          <circle cx="14" cy="14" r="2.2" fill="#fff3ce" />
        </svg>
      );
    case 'topic':
    default:
      // Warm speech lantern bubble
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path d="M6.5 7.5C6.5 5.8 7.8 4.5 9.5 4.5H18.5C20.2 4.5 21.5 5.8 21.5 7.5V15.5C21.5 17.2 20.2 18.5 18.5 18.5H12.2L7.5 22.8V18.5C6.9 18 6.5 16.8 6.5 15.5V7.5Z" fill="#f0b254" fillOpacity="0.22" stroke="#f2c272" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="11" cy="11.5" r="1.2" fill="#ffe4b0" />
          <circle cx="14" cy="11.5" r="1.2" fill="#ffe4b0" />
          <circle cx="17" cy="11.5" r="1.2" fill="#ffe4b0" />
        </svg>
      );
  }
}

const PIP_LAYOUTS = {
  1: [[14, 14]],
  2: [[9, 9], [19, 19]],
  3: [[9, 9], [14, 14], [19, 19]],
  4: [[9, 9], [19, 9], [9, 19], [19, 19]],
  5: [[9, 9], [19, 9], [14, 14], [9, 19], [19, 19]],
  6: [[9, 8.5], [19, 8.5], [9, 14], [19, 14], [9, 19.5], [19, 19.5]],
};

export function WoodenDiceIcon({ value = 1, size = 24 }) {
  const pips = PIP_LAYOUTS[Math.min(6, Math.max(1, value))] || PIP_LAYOUTS[1];
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="24" height="24" rx="6.5" fill="#f8ecd4" stroke="#b98043" strokeWidth="1.8" />
      <rect x="4" y="4" width="20" height="20" rx="4.5" fill="none" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1" />
      {pips.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="2.2" fill={value === 1 ? '#c84b26' : '#3a2618'} />
      ))}
    </svg>
  );
}

export function ShuffleCompassIcon({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <circle cx="18" cy="18" r="16.5" fill="#1e2d26" stroke="#d5a454" strokeWidth="1.8" />
      <circle cx="18" cy="18" r="12.5" stroke="#d5a454" strokeOpacity="0.38" strokeWidth="1" strokeDasharray="2 2" />
      <path d="M18 6.5L21 15L29.5 18L21 21L18 29.5L15 21L6.5 18L15 15L18 6.5Z" fill="#f0b65c" fillOpacity="0.88" />
      <circle cx="18" cy="18" r="2.4" fill="#1b2620" />
    </svg>
  );
}
