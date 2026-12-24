import React from 'react';
import { uiText } from '../data/packs';
import { TILE_STYLES } from '../utils/tileStyles';
import { TileGlyph } from './TileGlyph';

const LEGEND_TYPES = ['topic', 'challenge', 'loot', 'stoke', 'star'];

/**
 * Paper-Cut Settings Bottom Sheet (PLAN.md §4.5)
 * Replaces top-bar language, sound, rotate, mode, and depth buttons.
 */
export default function SettingsSheet({
  lang,
  gameMode,
  progressionMode,
  selectedLevels,
  soundOn,
  crackleOn,
  isPhysicalLandscape,
  forceLandscape,
  isOffline,
  swReady,
  onSelectMode,
  onSelectDepth,
  onSelectLang,
  onSelectSound,
  onSelectCrackle,
  onSelectOrientation,
  onClose,
}) {
  const depthOptions = [
    { key: 'auto', label: uiText(lang, '自動', 'Auto') },
    { key: '1', label: '1' },
    { key: '2', label: '2' },
    { key: '3', label: '3' },
    { key: '4', label: '4' },
    { key: 'mixed', label: uiText(lang, '隨機', 'Mix') },
  ];

  const isDepthActive = (key) => {
    if (key === 'auto') return progressionMode === 'progressive';
    if (progressionMode === 'progressive') return false;
    if (key === 'mixed') return selectedLevels.length === 4;
    return selectedLevels.length < 4 && selectedLevels.includes(Number(key));
  };

  const offlineLine = isOffline
    ? uiText(lang, '離線中', 'Offline mode')
    : swReady
      ? uiText(lang, '可以離線玩', 'Ready offline')
      : uiText(lang, '可以離線玩', 'Offline supported');

  return (
    <div
      className="paper-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-sheet-title"
    >
      <button
        type="button"
        className="paper-sheet-scrim"
        aria-label={uiText(lang, '閂設定', 'Close settings')}
        onClick={onClose}
      />
      <div className="paper-sheet">
        <div className="paper-sheet-scroll">
          <h2 id="settings-sheet-title" className="paper-sheet-title">
            {uiText(lang, '設定', 'Settings')}
          </h2>

          {/* 1. Mode */}
          <div className="paper-setting-group">
            <div className="paper-setting-label">{uiText(lang, '玩法', 'Mode')}</div>
            <div className="paper-opt-grid cols-2">
              <button
                id="set-mode-board"
                type="button"
                className={`paper-opt-btn ${gameMode === 'board' ? 'is-active' : ''}`}
                onClick={() => onSelectMode('board')}
              >
                {uiText(lang, '棋盤', 'Board')}
              </button>
              <button
                id="set-mode-cards"
                type="button"
                className={`paper-opt-btn ${gameMode === 'cards' ? 'is-active' : ''}`}
                onClick={() => onSelectMode('cards')}
              >
                {uiText(lang, '純抽卡', 'Cards')}
              </button>
            </div>
          </div>

          {/* 2. Topic Depth (Auto Warm-Up works in both Board & Cards; 1-4 support multi-select) */}
          <div className="paper-setting-group">
            <div className="paper-setting-label">
              {uiText(lang, '話題深淺（1–4 可複選）', 'Topic Depth (1–4 multi-select)')}
            </div>
            <div className="paper-opt-grid cols-6">
              {depthOptions.map((opt) => (
                <button
                  key={opt.key}
                  id={`set-depth-${opt.key}`}
                  type="button"
                  className={`paper-opt-btn ${isDepthActive(opt.key) ? 'is-active' : ''}`}
                  onClick={() => onSelectDepth(opt.key)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Card Text Language */}
          <div className="paper-setting-group">
            <div className="paper-setting-label">
              {uiText(lang, '卡上文字', 'Card Text')}
            </div>
            <div className="paper-opt-grid cols-3">
              <button
                id="set-lang-zh"
                type="button"
                className={`paper-opt-btn ${lang === 'zh' ? 'is-active' : ''}`}
                onClick={() => onSelectLang('zh')}
              >
                中文
              </button>
              <button
                id="set-lang-both"
                type="button"
                className={`paper-opt-btn ${lang === 'both' ? 'is-active' : ''}`}
                onClick={() => onSelectLang('both')}
              >
                中英
              </button>
              <button
                id="set-lang-en"
                type="button"
                className={`paper-opt-btn ${lang === 'en' ? 'is-active' : ''}`}
                onClick={() => onSelectLang('en')}
              >
                English
              </button>
            </div>
          </div>

          {/* 4. Sound Effects */}
          <div className="paper-setting-group">
            <div className="paper-setting-label">{uiText(lang, '音效', 'Sound Effects')}</div>
            <div className="paper-opt-grid cols-2">
              <button
                id="set-sound-on"
                type="button"
                className={`paper-opt-btn ${soundOn ? 'is-active' : ''}`}
                onClick={() => onSelectSound(true)}
              >
                {uiText(lang, '開', 'On')}
              </button>
              <button
                id="set-sound-off"
                type="button"
                className={`paper-opt-btn ${!soundOn ? 'is-active' : ''}`}
                onClick={() => onSelectSound(false)}
              >
                {uiText(lang, '熄', 'Off')}
              </button>
            </div>
          </div>

          {/* 4b. Ambient Campfire Crackle (Independent Offline Web Audio Synth) */}
          <div className="paper-setting-group">
            <div className="paper-setting-label">
              {uiText(lang, '營火柴火聲', 'Campfire Crackle')}
            </div>
            <div className="paper-opt-grid cols-2">
              <button
                id="set-crackle-on"
                type="button"
                className={`paper-opt-btn ${crackleOn ? 'is-active' : ''}`}
                onClick={() => onSelectCrackle(true)}
              >
                {uiText(lang, '開', 'On')}
              </button>
              <button
                id="set-crackle-off"
                type="button"
                className={`paper-opt-btn ${!crackleOn ? 'is-active' : ''}`}
                onClick={() => onSelectCrackle(false)}
              >
                {uiText(lang, '熄', 'Off')}
              </button>
            </div>
          </div>

          {/* 5. Tile Legend (Board mode only) */}
          {gameMode === 'board' && (
            <div className="paper-setting-group">
              <div className="paper-setting-label">
                {uiText(lang, '格仔圖例', 'Board Tiles')}
              </div>
              <div className="paper-legend-list">
                {LEGEND_TYPES.map((type) => {
                  const meta = TILE_STYLES[type];
                  return (
                    <div key={type} className="paper-legend-item">
                      <span
                        className="paper-legend-dot"
                        style={{
                          background: meta.bg,
                          boxShadow: `0 3px 0 ${meta.edge}`,
                        }}
                        aria-hidden="true"
                      >
                        <TileGlyph type={type} size={18} />
                      </span>
                      <span className="paper-legend-name">
                        {uiText(lang, meta.labelZh, meta.labelEn)}
                      </span>
                      <span className="paper-legend-desc">
                        {uiText(lang, meta.descZh, meta.descEn)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 6. Screen Orientation (Hidden when physically landscape) */}
          {!isPhysicalLandscape && (
            <div className="paper-setting-group">
              <div className="paper-setting-label">
                {uiText(lang, '畫面方向', 'Orientation')}
              </div>
              <div className="paper-opt-grid cols-2">
                <button
                  id="set-dir-portrait"
                  type="button"
                  className={`paper-opt-btn ${!forceLandscape ? 'is-active' : ''}`}
                  onClick={() => onSelectOrientation(false)}
                >
                  {uiText(lang, '打直', 'Portrait')}
                </button>
                <button
                  id="set-dir-landscape"
                  type="button"
                  className={`paper-opt-btn ${forceLandscape ? 'is-active' : ''}`}
                  onClick={() => onSelectOrientation(true)}
                >
                  {uiText(lang, '打橫', 'Landscape')}
                </button>
              </div>
            </div>
          )}

          <p className="paper-offline-note" id="offline-status-note">
            {offlineLine}
          </p>
        </div>

        <button
          id="close-settings-btn"
          type="button"
          className="paper-sheet-primary"
          onClick={onClose}
        >
          {uiText(lang, '返去玩', 'Back')}
        </button>
      </div>
    </div>
  );
}
