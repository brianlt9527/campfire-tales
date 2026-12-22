import React from 'react';
import { Flame } from 'lucide-react';
import { LEVELS, getLevelMeta, uiText } from '../data/packs';
import { ShuffleCompassIcon } from './CampIcons';

/**
 * Ultra-compact single-row Illustrated Level Medallion Strip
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
      <section className="level-bar-compact" aria-label="Campfire warmth">
        <div className="warmth-inline">
          <img
            src={currentMeta.badge}
            alt={currentMeta.shortEn}
            className="inline-badge-img"
          />
          <div className="warmth-center-col">
            <div className="warmth-mini-head">
              <span>
                Lv.{currentMeta.level} {uiText(lang, currentMeta.shortZh, currentMeta.shortEn)}
              </span>
              <span className="warmth-sky-tag">
                {uiText(lang, currentMeta.skyLabelZh, currentMeta.skyLabelEn)}
              </span>
            </div>
            <div className="warmth-track">
              <div className="warmth-fill" style={{ width: `${Math.max(12, pct)}%` }} />
            </div>
          </div>

          {activeLevel < 4 && (
            <button
              id="stoke-fire-btn"
              type="button"
              className="stoke-mini-btn"
              onClick={onStokeFire}
            >
              <Flame size={13} />
              <span>{uiText(lang, '加柴', 'Stoke')}</span>
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="level-bar-compact" aria-label="Choose depth level">
      <div className="level-tabs">
        <button
          id="lv-tab-mixed"
          type="button"
          className={`level-tab ${levelFilter === 'mixed' ? 'active' : ''}`}
          onClick={() => onSelectLevelFilter('mixed')}
        >
          <span className="lv-medallion-wrap">
            <ShuffleCompassIcon size={30} />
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
