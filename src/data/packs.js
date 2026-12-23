export const LEVELS = [
  {
    level: 1,
    key: 'lv1',
    shortZh: '搭營熱身',
    shortEn: 'Warm Up',
    skyLabelZh: '暮光黃昏',
    skyLabelEn: 'Golden Dusk',
    color: '#A8502F',
  },
  {
    level: 2,
    key: 'lv2',
    shortZh: '燒棉花糖',
    shortEn: 'Cozy Tales',
    skyLabelZh: '營火微醺',
    skyLabelEn: 'Twilight',
    color: '#74382C',
  },
  {
    level: 3,
    key: 'lv3',
    shortZh: '圍爐心事',
    shortEn: 'Heart Talk',
    skyLabelZh: '繁星深藍',
    skyLabelEn: 'Starry Night',
    color: '#1B4A5C',
  },
  {
    level: 4,
    key: 'lv4',
    shortZh: '星空真情',
    shortEn: 'Deep Aurora',
    skyLabelZh: '極光夜空',
    skyLabelEn: 'Aurora',
    color: '#175048',
  },
];

export const TOPIC_PACKS = [
  {
    id: 'classic',
    nameZh: '經典營火',
    nameEn: 'Classic',
  },
  {
    id: 'friends',
    nameZh: '好友聚會',
    nameEn: 'Friends',
  },
  {
    id: 'couples',
    nameZh: '情侶升溫',
    nameEn: 'Couples',
  },
  {
    id: 'icebreaker',
    nameZh: '新相識破冰',
    nameEn: 'Icebreaker',
  },
  {
    id: 'midnight',
    nameZh: '深夜人生',
    nameEn: 'Midnight',
  },
];

export function getLevelMeta(level) {
  return LEVELS.find((l) => l.level === level) || LEVELS[0];
}

export function getPackMeta(packId) {
  return TOPIC_PACKS.find((p) => p.id === packId) || TOPIC_PACKS[0];
}

/**
 * Clean UI chrome label helper:
 * In 'both' (Bilingual Cards) mode, keep UI buttons crisp single-language Cantonese
 * while Question Cards show both Cantonese + English.
 */
export function uiText(lang, zh, en) {
  return lang === 'en' ? en : zh;
}
