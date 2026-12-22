import React from 'react';
import { Flame } from 'lucide-react';
import { LEVELS, getLevelMeta, uiText } from '../data/packs';
import { ShuffleCompassIcon } from './CampIcons';

/**
 * Illustrated Level Medallion Strip (Free Level tabs OR Progressive Warmth Bar) — Zero Emojis!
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
    const pct = Math.min(100, Math.round((warmthPoints / 10) * 100));
    return (
      <section className="level-strip" aria-label="Campfire depth progress">
        <div className="warmth-progress-wrap">
          <div className="warmth-header">
            <span className="warmth-stage-label">
              <img
                src={currentMeta.badge}
                alt={currentMeta.shortEn}
                className="inline-badge-img"
              />
              <span>
                Lv.{currentMeta.level} {uiText(lang, currentMeta.shortZh, currentMeta.shortEn)}
              </span>
            </span>

            {activeLevel < 4 && (
              <button
                id="stoke-fire-btn"
                type="button"
                className="stoke-mini-btn"
                onClick={onStokeFire}
              >
                <Flame size={13} />
                <span>{uiText(lang, '加柴升溫', 'Stoke')}</span>
              </button>
            )}
          </div>

          <div className="warmth-track">
            <div className="warmth-fill" style={{ width: `${Math.max(10, pct)}%` }} />
          </div>

          <div className="warmth-medallions">
            {LEVELS.map((lv) => (
              <span
                key={lv.level}
                className={`warmth-step ${activeLevel >= lv.level ? 'reached' : ''}`}
              >
                <img src={lv.badge} alt={`Lv.${lv.level}`} />
                <span>Lv.{lv.level}</span>
              </span>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="level-strip" aria-label="Choose conversation depth">
      <div className="level-tabs">
        <button
          id="lv-tab-mixed"
          type="button"
          className={`level-tab ${levelFilter === 'mixed' ? 'active' : ''}`}
          onClick={() => onSelectLevelFilter('mixed')}
        >
          <span className="lv-medallion-wrap">
            <ShuffleCompassIcon size={32} />
          </span>
          <span>{uiText(lang, '隨機', 'Mix')}</span>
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
            <span className="lv-medallion-wrap">
              <img src={lv.badge} alt={lv.shortEn} className="lv-medallion-img" />
            </span>
            <span>Lv.{lv.level}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
