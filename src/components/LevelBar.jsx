import React from 'react';
import { LEVELS, getLevelMeta, t } from '../data/packs';

/**
 * Displays either:
 * - Free Level Tabs (Random Mix + Lv 1..4) in Pure Card Mode or Free-Level Board Mode
 * - Progressive Fire Warmth Bar (Lv 1 -> Lv 4) with manual "Stoke Fire" button in Auto Warm-Up Board Mode
 */
export default function LevelBar({
  lang,
  isProgressive,
  activeLevel,
  levelFilter,
  onSelectLevelFilter,
  warmthPoints,
  onStokeFire,
}) {
  const currentMeta = getLevelMeta(activeLevel);

  if (isProgressive) {
    // 0..12 warmth points: 0-2 = Lv1, 3-5 = Lv2, 6-8 = Lv3, 9+ = Lv4
    const pct = Math.min(100, Math.round((warmthPoints / 10) * 100));
    return (
      <section className="level-strip" aria-label="Campfire depth progress">
        <div className="warmth-progress-wrap">
          <div className="warmth-header">
            <span className="warmth-stage-label">
              <span>{currentMeta.icon}</span>
              <span>
                {lang === 'en' ? currentMeta.shortEn : currentMeta.shortZh}
              </span>
              <span style={{ fontSize: 11, color: '#c7b69f', fontWeight: 500 }}>
                ({lang === 'en' ? currentMeta.skyLabelEn : currentMeta.skyLabelZh})
              </span>
            </span>

            {activeLevel < 4 && (
              <button
                id="stoke-fire-btn"
                type="button"
                className="icon-btn"
                style={{ height: 28, fontSize: 11.5, padding: '0 9px' }}
                onClick={onStokeFire}
              >
                🪵 {t(lang, '加柴升溫', 'Stoke +1')}
              </button>
            )}
          </div>

          <div className="warmth-track">
            <div className="warmth-fill" style={{ width: `${Math.max(10, pct)}%` }} />
          </div>

          <div className="warmth-dots">
            {LEVELS.map((lv) => (
              <span
                key={lv.level}
                className={activeLevel >= lv.level ? 'reached' : ''}
              >
                {lv.icon} Lv.{lv.level}
              </span>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Free Level Selection (Random Mix + Lv 1–4)
  return (
    <section className="level-strip" aria-label="Choose conversation depth">
      <div className="level-tabs">
        <button
          id="lv-tab-mixed"
          type="button"
          className={`level-tab ${levelFilter === 'mixed' ? 'active' : ''}`}
          onClick={() => onSelectLevelFilter('mixed')}
        >
          <span className="lv-icon">🎲</span>
          <span>{lang === 'en' ? 'Mix' : '隨機'}</span>
        </button>

        {LEVELS.map((lv) => (
          <button
            key={lv.level}
            id={`lv-tab-${lv.level}`}
            type="button"
            data-lv={lv.level}
            className={`level-tab ${String(levelFilter) === String(lv.level) ? 'active' : ''}`}
            onClick={() => onSelectLevelFilter(lv.level)}
          >
            <span className="lv-icon">{lv.icon}</span>
            <span>Lv.{lv.level}</span>
          </button>
        ))}
      </div>
      <div
        style={{
          marginTop: 7,
          fontSize: 11.5,
          color: '#c7b69f',
          textAlign: 'center',
        }}
      >
        {levelFilter === 'mixed'
          ? t(
              lang,
              '隨機混抽 Lv.1–Lv.4 · 每張牌都有驚喜深度',
              'Shuffling across Lv.1–Lv.4 · Every draw is a surprise'
            )
          : `${lang === 'en' ? currentMeta.shortEn : currentMeta.shortZh} · ${
              lang === 'en' ? currentMeta.descEn : currentMeta.descZh
            }`}
      </div>
    </section>
  );
}
