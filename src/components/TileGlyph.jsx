import React from 'react';

export const TILE_STYLES = {
  topic: {
    bg: '#FFE4AE',
    fg: '#2A1B18',
    edge: '#C98F45',
    labelZh: '話題',
    labelEn: 'Topic',
    descZh: '抽一張話題卡傾偈',
    descEn: 'Draw a conversation card',
  },
  start: {
    bg: '#FFF1D6',
    fg: '#2A1B18',
    edge: '#C98F45',
    labelZh: '營地',
    labelEn: 'Camp',
    descZh: '起點與歸巢，照抽話題卡',
    descEn: 'Home camp, draws a topic card',
  },
  challenge: {
    bg: '#F0633F',
    fg: '#2A1B18',
    edge: '#9C3322',
    labelZh: '挑戰',
    labelEn: 'Challenge',
    descZh: '破冰小遊戲，炒熱氣氛',
    descEn: 'Quick mini-challenge for the table',
  },
  loot: {
    bg: '#6FBF95',
    fg: '#0A2029',
    edge: '#3C7F60',
    labelZh: '補給',
    labelEn: 'Supply',
    descZh: '踩中嗰位三款功能卡各 +1',
    descEn: 'Landed player gets +1 to all actions',
  },
  stoke: {
    bg: '#FFB638',
    fg: '#2A1B18',
    edge: '#B5741A',
    labelZh: '加柴',
    labelEn: 'Stoke',
    descZh: '營火更旺，話題更快變深',
    descEn: 'Stoke the fire (+2 warmth)',
  },
  star: {
    bg: '#7CC4DC',
    fg: '#0A2029',
    edge: '#3F7F97',
    labelZh: '星夜',
    labelEn: 'Starlight',
    descZh: '跳深一級，直潛深層話題',
    descEn: 'Dive one level deeper right away',
  },
};

export function TileGlyph({ type, size = 34 }) {
  if (type === 'start') {
    return (
      <svg aria-hidden="true" viewBox="0 0 40 40" width={size} height={size} style={{ display: 'block' }}>
        <path d="M20 7L4 33h32z" fill="#E4502F" />
        <path d="M20 7l-5 26h10z" fill="#FFE4AE" />
        <path d="M20 14l-3.4 19h6.8z" fill="#2A1B18" />
        <path
          d="M17 3l3 5 3-5M2 33h36"
          stroke="#2A1B18"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    );
  }

  if (type === 'challenge') {
    return (
      <svg aria-hidden="true" viewBox="0 0 40 40" width={size} height={size} style={{ display: 'block' }}>
        <path d="M12 5v31" stroke="#2A1B18" strokeWidth="4" strokeLinecap="round" />
        <path d="M14 6h20l-6 7.5 6 7.5H14z" fill="#FFF1D6" />
      </svg>
    );
  }

  if (type === 'loot') {
    return (
      <svg aria-hidden="true" viewBox="0 0 40 40" width={size} height={size} style={{ display: 'block' }}>
        <rect x="5" y="9" width="16" height="23" rx="3" fill="#0A2029" transform="rotate(-12 13 20)" />
        <rect
          x="13"
          y="8"
          width="17"
          height="24"
          rx="3"
          fill="#FFF1D6"
          stroke="#0A2029"
          strokeWidth="2.5"
          transform="rotate(8 21 20)"
        />
        <circle cx="29" cy="29" r="9" fill="#D9432B" />
        <path d="M29 24.5v9M24.5 29h9" stroke="#FFF1D6" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'stoke') {
    return (
      <svg aria-hidden="true" viewBox="0 0 40 40" width={size} height={size} style={{ display: 'block' }}>
        <path
          d="M20 2c2 7 9 9 9 16 0 6-4 9-9 9s-9-3-9-9c0-5 4-7 5-11 2 1 3 3 3 5 1-3 2-6 1-10z"
          fill="#D9432B"
        />
        <path d="M6 28l28 8M34 28L6 36" stroke="#6B3524" strokeWidth="5.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (type === 'star') {
    return (
      <svg aria-hidden="true" viewBox="0 0 40 40" width={size} height={size} style={{ display: 'block' }}>
        <path
          d="M23 5l4 8.5 9 1.2-6.6 6.3 1.7 9.2L23 25.7l-8.1 4.5 1.7-9.2L10 14.7l9-1.2z"
          fill="#FFF1D6"
          stroke="#0A2029"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M4 25l5-2M5 33l7-4" stroke="#0A2029" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // Default: topic speech bubble
  return (
    <svg aria-hidden="true" viewBox="0 0 40 40" width={size} height={size} style={{ display: 'block' }}>
      <path
        d="M9 6h22a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5H20l-8 8v-8H9a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z"
        fill="#2A1B18"
      />
      <circle cx="12.5" cy="17" r="2.6" fill="#FFE4AE" />
      <circle cx="20" cy="17" r="2.6" fill="#FFE4AE" />
      <circle cx="27.5" cy="17" r="2.6" fill="#FFE4AE" />
    </svg>
  );
}

export function SettingsIcon() {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#FFF1D6"
      strokeWidth="2.6"
      strokeLinecap="round"
      style={{ display: 'block', margin: 'auto' }}
    >
      <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
      <circle cx="16" cy="7" r="2.6" />
      <circle cx="8" cy="17" r="2.6" />
    </svg>
  );
}

export function BackArrowIcon() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#FFF1D6"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'block', margin: 'auto' }}
    >
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function CloseIcon({ color = '#2A1B18', size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      style={{ display: 'block', margin: 'auto' }}
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}
