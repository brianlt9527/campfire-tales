export const LEVELS = [
  {
    level: 1,
    key: 'lv1',
    icon: '⛺',
    shortZh: 'Lv.1 搭營熱身',
    shortEn: 'Lv.1 Pitching Camp',
    tempZh: '微溫破冰',
    tempEn: 'Warm Icebreaker',
    descZh: '輕鬆搞笑、日常小事、零壓力開波',
    descEn: 'Lighthearted, playful, zero-pressure openers',
    skyLabelZh: '暮光黃昏',
    skyLabelEn: 'Golden Dusk',
    color: '#efb25b',
  },
  {
    level: 2,
    key: 'lv2',
    icon: '🍡',
    shortZh: 'Lv.2 燒棉花糖',
    shortEn: 'Lv.2 Marshmallows',
    tempZh: '暖笠笠升溫',
    tempEn: 'Cozy Warm-Up',
    descZh: '回憶趣事、奇怪習慣、生活態度初探',
    descEn: 'Stories, quirks, memories & everyday perspectives',
    skyLabelZh: '營火微醺',
    skyLabelEn: 'Amber Twilight',
    color: '#e98448',
  },
  {
    level: 3,
    key: 'lv3',
    icon: '🔥',
    shortZh: 'Lv.3 圍爐心事',
    shortEn: 'Lv.3 Fireside Hearts',
    tempZh: '烈火真心',
    tempEn: 'Heart-to-Heart',
    descZh: '感受、關係、壓力、成長轉捩點',
    descEn: 'Feelings, relationships, turning points & honesty',
    skyLabelZh: '繁星深藍',
    skyLabelEn: 'Starry Midnight',
    color: '#e0633c',
  },
  {
    level: 4,
    key: 'lv4',
    icon: '🌌',
    shortZh: 'Lv.4 星空真情話',
    shortEn: 'Lv.4 Under the Aurora',
    tempZh: '餘燼深談',
    tempEn: 'Deepest Soul Talk',
    descZh: '內心最深嘅諗法、脆弱面、遺憾與夢想',
    descEn: 'Vulnerable truths, regrets, gratitude & meaning',
    skyLabelZh: '極光夜空',
    skyLabelEn: 'Northern Aurora',
    color: '#5ec7a7',
  },
];

export const TOPIC_PACKS = [
  {
    id: 'classic',
    icon: '🏕️',
    nameZh: '經典營火',
    nameEn: 'Classic Campfire',
    taglineZh: '百搭全能，任何組合都啱玩',
    taglineEn: 'Timeless prompts for any table',
    recommendedFor: '2–8',
  },
  {
    id: 'friends',
    icon: '🍻',
    nameZh: '好友聚會',
    nameEn: 'Besties & Crew',
    taglineZh: '笑料黑歷史、真友誼同默契測試',
    taglineEn: 'Inside jokes, loyalty & real friendship',
    recommendedFor: '2–8',
  },
  {
    id: 'couples',
    icon: '💞',
    nameZh: '情侶升溫',
    nameEn: 'Couples & Date Night',
    taglineZh: '心動細節、愛情觀與未來想像',
    taglineEn: 'Sparks, love languages & shared futures',
    recommendedFor: '2',
  },
  {
    id: 'icebreaker',
    icon: '🤝',
    nameZh: '新相識破冰',
    nameEn: 'New Friends Icebreaker',
    taglineZh: '輕鬆自然熟絡，完全唔怕尷尬',
    taglineEn: 'Easygoing ways to skip small talk',
    recommendedFor: '2–8',
  },
  {
    id: 'midnight',
    icon: '🌙',
    nameZh: '深夜人生',
    nameEn: 'Midnight Philosophy',
    taglineZh: '慢落嚟傾人生、選擇、恐懼與勇氣',
    taglineEn: 'Late-night reflections on life & purpose',
    recommendedFor: '2–6',
  },
];

export const REACTION_STICKERS = [
  { id: 'relate', emoji: '💖', zh: '好有共鳴', en: 'So True' },
  { id: 'hug', emoji: '🫂', zh: '俾個抱抱', en: 'Big Hug' },
  { id: 'laugh', emoji: '😂', zh: '笑死我', en: 'LMAO' },
  { id: 'touched', emoji: '🥹', zh: '好感動', en: 'Touched' },
  { id: 'spark', emoji: '✨', zh: '好有料', en: 'Deep!' },
];

export function getLevelMeta(level) {
  return LEVELS.find((l) => l.level === level) || LEVELS[0];
}

export function getPackMeta(packId) {
  return TOPIC_PACKS.find((p) => p.id === packId) || TOPIC_PACKS[0];
}

/**
 * Helper for returning concise UI labels based on user language preference ('zh' | 'en' | 'both')
 */
export function t(lang, zh, en) {
  if (lang === 'en') return en;
  if (lang === 'zh') return zh;
  return `${zh} · ${en}`;
}
