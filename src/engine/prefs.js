const KEY = 'campfire_prefs_v1';
const VALID_LANGS = new Set(['zh', 'both', 'en']);

export function loadPrefs() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (!raw || typeof raw !== 'object') return {};
    const out = {};
    if (VALID_LANGS.has(raw.lang)) out.lang = raw.lang;
    if (typeof raw.soundOn === 'boolean') out.soundOn = raw.soundOn;
    if (typeof raw.crackleOn === 'boolean') out.crackleOn = raw.crackleOn;
    return out;
  } catch {
    return {};
  }
}

export function savePrefs(prefs) {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}
