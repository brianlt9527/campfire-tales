const KEY = 'campfire_saved_game_v1';

export function loadSavedGame() {
  try {
    const g = JSON.parse(localStorage.getItem(KEY));
    return g?.v === 1 && Array.isArray(g.players) && g.players.length >= 2 ? g : null;
  } catch {
    return null;
  }
}

export function storeSavedGame(game) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ v: 1, ...game }));
  } catch {
    // Storage full or blocked: the game still plays, it just cannot be resumed
  }
}

export function clearSavedGame() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Ignore
  }
}
