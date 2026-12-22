export const LEVELS = [
  {
    level: 1,
    key: 'lv1',
    badge: '/art/lv1_badge.webp',
    shortZh: '搭營熱身',
    shortEn: 'Warm Up',
    skyLabelZh: '暮光黃昏',
    skyLabelEn: 'Golden Dusk',
    color: '#efb25b',
  },
  {
    level: 2,
    key: 'lv2',
    badge: '/art/lv2_badge.webp',
    shortZh: '燒棉花糖',
    shortEn: 'Cozy Tales',
    skyLabelZh: '營火微醺',
    skyLabelEn: 'Twilight',
    color: '#e98448',
  },
  {
    level: 3,
    key: 'lv3',
    badge: '/art/lv3_badge.webp',
    shortZh: '圍爐心事',
    shortEn: 'Heart Talk',
    skyLabelZh: '繁星深藍',
    skyLabelEn: 'Starry Night',
    color: '#e0633c',
  },
  {
    level: 4,
    key: 'lv4',
    badge: '/art/lv4_badge.webp',
    shortZh: '星空真情',
    shortEn: 'Deep Aurora',
    skyLabelZh: '極光夜空',
    skyLabelEn: 'Aurora',
    color: '#5ec7a7',
  },
];

export const TOPIC_PACKS = [
  {
    id: 'classic',
    art: '/art/pack_classic.webp',
    nameZh: '經典營火',
    nameEn: 'Classic',
  },
  {
    id: 'friends',
    art: '/art/pack_friends.webp',
    nameZh: '好友聚會',
    nameEn: 'Friends',
  },
  {
    id: 'couples',
    art: '/art/pack_couples.webp',
    nameZh: '情侶升溫',
    nameEn: 'Couples',
  },
  {
    id: 'icebreaker',
    art: '/art/pack_icebreaker.webp',
    nameZh: '新相識破冰',
    nameEn: 'Icebreaker',
  },
  {
    id: 'midnight',
    art: '/art/pack_midnight.webp',
    nameZh: '深夜人生',
    nameEn: 'Midnight',
  },
];

export const ACTION_ART = {
  pass: '/art/action_pass.webp',
  dig: '/art/action_dig.webp',
  reverse: '/art/action_reverse.webp',
};

export const REACTION_STICKERS = [
  { id: 'relate', art: '/art/sticker_relate.webp', zh: '共鳴', en: 'Relate' },
  { id: 'hug', art: '/art/sticker_hug.webp', zh: '抱抱', en: 'Hug' },
  { id: 'laugh', art: '/art/sticker_laugh.webp', zh: '笑死', en: 'Haha' },
  { id: 'touched', art: '/art/sticker_touched.webp', zh: '感動', en: 'Moved' },
  { id: 'spark', art: '/art/sticker_spark.webp', zh: '有料', en: 'Deep' },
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
 * so buttons never bloat — while Question Cards show both Cantonese + English!
 */
export function uiText(lang, zh, en) {
  return lang === 'en' ? en : zh;
}
