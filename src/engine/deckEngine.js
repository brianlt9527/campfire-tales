import { CARDS } from '../data/cards.js';
import { CHALLENGES } from '../data/challenges.js';

const SEEN_CARDS_KEY = 'campfire_seen_cards_v1';
const SEEN_CHALLENGES_KEY = 'campfire_seen_challenges_v1';
const CUSTOM_CARDS_KEY = 'campfire_custom_cards_v1';

/**
 * Cryptographically unbiased Fisher-Yates shuffle (using crypto.getRandomValues when available)
 */
export function cryptoShuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    let rand;
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      const buf = new Uint32Array(1);
      window.crypto.getRandomValues(buf);
      rand = buf[0] / 4294967296;
    } else {
      rand = Math.random();
    }
    const j = Math.floor(rand * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function loadSeenIds(storageKey = SEEN_CARDS_KEY) {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markIdSeen(id, storageKey = SEEN_CARDS_KEY) {
  try {
    const seen = loadSeenIds(storageKey);
    if (!seen.includes(id)) {
      const next = [...seen, id].slice(-400);
      localStorage.setItem(storageKey, JSON.stringify(next));
    }
  } catch {
    // Ignore private-mode storage errors
  }
}

export function clearSeenHistory() {
  try {
    localStorage.removeItem(SEEN_CARDS_KEY);
    localStorage.removeItem(SEEN_CHALLENGES_KEY);
  } catch {
    // Ignore
  }
}

export function loadCustomCards() {
  try {
    const raw = localStorage.getItem(CUSTOM_CARDS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomCards(cards) {
  try {
    localStorage.setItem(CUSTOM_CARDS_KEY, JSON.stringify(cards));
  } catch {
    // Ignore
  }
}

/**
 * Strict player-count eligibility filter:
 * - If playerCount === 2, NEVER returns cards/challenges with minPlayers >= 3.
 * - Respects optional maxPlayers (e.g. duo-exclusive cards maxPlayers === 2).
 */
export function isEligibleForPlayerCount(item, playerCount) {
  const minP = item.minPlayers ?? 2;
  const maxP = item.maxPlayers ?? Infinity;
  return playerCount >= minP && playerCount <= maxP;
}

export function getAllCards(customCards = []) {
  return [...customCards, ...CARDS];
}

export function getEligibleCards({
  selectedPacks,
  playerCount,
  levelFilter = 'all',
  customCards = [],
}) {
  const packSet = new Set(selectedPacks);
  return getAllCards(customCards).filter((card) => {
    const packMatch = card.isCustom ? true : packSet.has(card.pack);
    const playerMatch = isEligibleForPlayerCount(card, playerCount);
    const levelMatch =
      levelFilter === 'all' || levelFilter === 'mixed'
        ? true
        : Number(card.level) === Number(levelFilter);
    return packMatch && playerMatch && levelMatch;
  });
}

/**
 * Smart Anti-Repeat Non-SOP Draw:
 * 1. Filters by selected packs, playerCount (strictly hides 3+P cards in 2P!), and level(s).
 * 2. Excludes cards already drawn in the current session.
 * 3. Prioritizes cards NEVER seen across past sessions (localStorage memory), with soft pack-variety guard
 *    so consecutive draws don't feel scripted or follow a rigid SOP.
 * 4. If all cards in the bucket have been seen before, gracefully recycles them in fresh random order.
 */
export function drawSmartCard({
  selectedPacks,
  playerCount,
  levelFilter,
  sessionDrawnIds = [],
  lastPack = null,
  customCards = [],
}) {
  const eligible = getEligibleCards({
    selectedPacks,
    playerCount,
    levelFilter,
    customCards,
  });

  if (eligible.length === 0) return null;

  const sessionSet = new Set(sessionDrawnIds);
  const persistedSeen = new Set(loadSeenIds(SEEN_CARDS_KEY));

  // Tier 1: Never seen in history OR this session
  let candidates = eligible.filter(
    (c) => !sessionSet.has(c.id) && !persistedSeen.has(c.id)
  );

  // Tier 2: Seen in a past day, but not yet in THIS session
  if (candidates.length === 0) {
    candidates = eligible.filter((c) => !sessionSet.has(c.id));
  }

  // Tier 3: Entire bucket exhausted this session — fresh full reshuffle!
  if (candidates.length === 0) {
    candidates = [...eligible];
  }

  // Soft variety guard: avoid drawing the exact same pack twice in a row when multiple packs are active
  if (lastPack && selectedPacks.length > 1) {
    const differentPack = candidates.filter((c) => c.pack !== lastPack);
    if (differentPack.length > 0) {
      candidates = differentPack;
    }
  }

  // In 2-player mode, lightly weight duo-special cards slightly higher so 2P feels bespoke
  const shuffled = cryptoShuffle(candidates);
  let chosen = shuffled[0];
  if (playerCount === 2 && Math.random() < 0.35) {
    const duoCandidate = shuffled.find((c) => c.maxPlayers === 2);
    if (duoCandidate) chosen = duoCandidate;
  }

  markIdSeen(chosen.id, SEEN_CARDS_KEY);
  return chosen;
}

export function drawSmartChallenge({ playerCount, sessionChallengeIds = [] }) {
  const eligible = CHALLENGES.filter((ch) =>
    isEligibleForPlayerCount(ch, playerCount)
  );
  if (eligible.length === 0) return null;

  const sessionSet = new Set(sessionChallengeIds);
  const persistedSeen = new Set(loadSeenIds(SEEN_CHALLENGES_KEY));

  let candidates = eligible.filter(
    (c) => !sessionSet.has(c.id) && !persistedSeen.has(c.id)
  );
  if (candidates.length === 0) {
    candidates = eligible.filter((c) => !sessionSet.has(c.id));
  }
  if (candidates.length === 0) {
    candidates = [...eligible];
  }

  const shuffled = cryptoShuffle(candidates);
  const chosen = shuffled[0];
  markIdSeen(chosen.id, SEEN_CHALLENGES_KEY);
  return chosen;
}

/**
 * Generates a fresh procedurally shuffled 12-tile Campfire Board Ring for every game!
 * No fixed SOP — tile layout & surprises vary every session!
 */
export function generateProceduralBoard() {
  // Tile 0 is always Camp Gate (Start + Topic)
  // Remaining 11 tiles are freshly shuffled each session:
  // 5 Topic, 2 Mini-Challenge, 2 Action Loot, 1 Stoke the Fire, 1 Starry Wildcard (Bonus Depth)
  const pool = [
    { type: 'topic', icon: '💬', labelZh: '營火話題', labelEn: 'Topic' },
    { type: 'topic', icon: '💬', labelZh: '營火話題', labelEn: 'Topic' },
    { type: 'topic', icon: '💬', labelZh: '營火話題', labelEn: 'Topic' },
    { type: 'topic', icon: '💬', labelZh: '營火話題', labelEn: 'Topic' },
    { type: 'topic', icon: '💬', labelZh: '營火話題', labelEn: 'Topic' },
    { type: 'challenge', icon: '⚡', labelZh: '破冰挑戰', labelEn: 'Challenge' },
    { type: 'challenge', icon: '⚡', labelZh: '破冰挑戰', labelEn: 'Challenge' },
    { type: 'loot', icon: '🎁', labelZh: '功能道具', labelEn: 'Action Card' },
    { type: 'loot', icon: '🎁', labelZh: '功能道具', labelEn: 'Action Card' },
    { type: 'stoke', icon: '🪵', labelZh: '加柴升溫', labelEn: 'Stoke Fire' },
    { type: 'star', icon: '✨', labelZh: '星夜深潛', labelEn: 'Deep Spark' },
  ];

  // Ensure no two identical non-topic tiles sit directly adjacent for smoother pacing
  let arranged = cryptoShuffle(pool);
  for (let attempt = 0; attempt < 20; attempt++) {
    let hasBadCluster = false;
    for (let i = 1; i < arranged.length; i++) {
      if (
        arranged[i].type !== 'topic' &&
        arranged[i].type === arranged[i - 1].type
      ) {
        hasBadCluster = true;
        break;
      }
    }
    if (!hasBadCluster) break;
    arranged = cryptoShuffle(pool);
  }

  return [
    {
      index: 0,
      type: 'start',
      icon: '⛺',
      labelZh: '營地起點',
      labelEn: 'Camp Gate',
    },
    ...arranged.map((tile, idx) => ({ ...tile, index: idx + 1 })),
  ];
}

export function pickRandomDigDeeper(card, previousPromptZh = null) {
  if (!card?.digDeeper?.length) {
    return {
      zh: '可唔可以講多一個令你最印象深刻嘅小畫面或者感受？',
      en: 'Could you share one more vivid detail or feeling behind that?',
    };
  }
  const pool =
    card.digDeeper.length > 1 && previousPromptZh
      ? card.digDeeper.filter((d) => d.zh !== previousPromptZh)
      : card.digDeeper;
  const shuffled = cryptoShuffle(pool);
  return shuffled[0];
}
