import React from 'react';
import { REACTION_STICKERS, t } from '../data/packs';

/**
 * Function Cards Bar (⏭️ Pass / 🔍 Dig Deeper / 🔄 Reverse) + 💖 Reaction Stickers Bar
 */
export default function ActionBar({
  lang,
  isFlipped,
  cardKind,
  unlimitedActions,
  actionCounts,
  onPass,
  onDigDeeper,
  onReverse,
  onReaction,
}) {
  const isTopic = cardKind === 'topic';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Function Cards Row */}
      <div className="action-bar" role="group" aria-label="Function cards">
        <button
          id="action-pass-btn"
          type="button"
          className="action-card-btn"
          disabled={!isFlipped || (!unlimitedActions && actionCounts.pass <= 0)}
          onClick={onPass}
        >
          <span className="action-emoji">⏭️</span>
          <span className="action-label">{t(lang, '換題', 'Pass')}</span>
          <span className="action-count">
            {unlimitedActions ? '∞' : `×${actionCounts.pass}`}
          </span>
        </button>

        <button
          id="action-dig-btn"
          type="button"
          className="action-card-btn"
          disabled={
            !isFlipped ||
            !isTopic ||
            (!unlimitedActions && actionCounts.dig <= 0)
          }
          onClick={onDigDeeper}
        >
          <span className="action-emoji">🔍</span>
          <span className="action-label">{t(lang, '追問卡', 'Dig Deeper')}</span>
          <span className="action-count">
            {unlimitedActions ? '∞' : `×${actionCounts.dig}`}
          </span>
        </button>

        <button
          id="action-reverse-btn"
          type="button"
          className="action-card-btn"
          disabled={!isFlipped || (!unlimitedActions && actionCounts.reverse <= 0)}
          onClick={onReverse}
        >
          <span className="action-emoji">🔄</span>
          <span className="action-label">{t(lang, '反彈卡', 'Reverse')}</span>
          <span className="action-count">
            {unlimitedActions ? '∞' : `×${actionCounts.reverse}`}
          </span>
        </button>
      </div>

      {/* Live Reaction Stickers Row */}
      <div className="reaction-bar" role="group" aria-label="Reaction stickers">
        {REACTION_STICKERS.map((sticker) => (
          <button
            key={sticker.id}
            id={`reaction-${sticker.id}`}
            type="button"
            className="reaction-btn"
            onClick={() => onReaction(sticker)}
          >
            <span className="reaction-emoji">{sticker.emoji}</span>
            <span className="reaction-text">
              {lang === 'en' ? sticker.en : sticker.zh}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
