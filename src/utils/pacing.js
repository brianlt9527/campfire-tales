/**
 * How fast the fire grows. Each level lasts whole rounds, so nobody is skipped:
 * two rounds or more (at least 6 questions) for 2-6 players, one round for 7-9.
 * 2P 6 · 3P 6 · 4P 8 · 5P 10 · 6P 12 · 7P 7 · 8P 8 · 9P 9
 */
export function questionsPerLevel(playerCount) {
  const n = Math.max(1, playerCount);
  const rounds = n <= 6 ? Math.max(2, Math.ceil(6 / n)) : 1;
  return rounds * n;
}

export function warmthToLevel(warmth, playerCount) {
  return Math.min(4, 1 + Math.floor(warmth / questionsPerLevel(playerCount)));
}

/** Add warmth, but never leave a level before everyone has answered once in it. */
export function addWarmth({ warmth, gain, playerCount, answersInLevel }) {
  const level = warmthToLevel(warmth, playerCount);
  const next = warmth + gain;
  if (warmthToLevel(next, playerCount) > level && answersInLevel < playerCount) {
    return level * questionsPerLevel(playerCount) - 1;
  }
  return next;
}
