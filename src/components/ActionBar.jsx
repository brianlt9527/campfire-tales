import React from 'react';
import { ACTION_ART, REACTION_STICKERS, uiText } from '../data/packs';

/**
 * Illustrated Function Card Medallions (Pass / Dig Deeper / Reverse)
 * + Hand-painted Forest Animal Reaction Stickers — Zero OS Emojis!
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
    <div className="controls-stack">
      {/* Function Card Medallions */}
      <div className="action-bar" role="group" aria-label="Function cards">
        <button
          id="action-pass-btn"
          type="button"
          className="action-card-btn"
          disabled={!isFlipped || (!unlimitedActions && actionCounts.pass <= 0)}
          onClick={onPass}
        >
          <span className="action-art-wrap">
            <img src={ACTION_ART.pass} alt="Pass" className="action-art-img" />
            <span className="action-count-pill">
              {unlimitedActions ? '∞' : actionCounts.pass}
            </span>
          </span>
          <span className="action-label">{uiText(lang, '換題', 'Pass')}</span>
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
          <span className="action-art-wrap">
            <img src={ACTION_ART.dig} alt="Dig Deeper" className="action-art-img" />
            <span className="action-count-pill">
              {unlimitedActions ? '∞' : actionCounts.dig}
            </span>
          </span>
          <span className="action-label">{uiText(lang, '追問', 'Dig Deeper')}</span>
        </button>

        <button
          id="action-reverse-btn"
          type="button"
          className="action-card-btn"
          disabled={!isFlipped || (!unlimitedActions && actionCounts.reverse <= 0)}
          onClick={onReverse}
        >
          <span className="action-art-wrap">
            <img src={ACTION_ART.reverse} alt="Reverse" className="action-art-img" />
            <span className="action-count-pill">
              {unlimitedActions ? '∞' : actionCounts.reverse}
            </span>
          </span>
          <span className="action-label">{uiText(lang, '反彈', 'Reverse')}</span>
        </button>
      </div>

      {/* Illustrated Forest Animal Reaction Stickers */}
      <div className="reaction-bar" role="group" aria-label="Reaction stickers">
        {REACTION_STICKERS.map((sticker) => (
          <button
            key={sticker.id}
            id={`reaction-${sticker.id}`}
            type="button"
            className="reaction-btn"
            onClick={() => onReaction(sticker)}
          >
            <img
              src={sticker.art}
              alt={sticker.en}
              className="reaction-sticker-img"
            />
            <span className="reaction-text">
              {uiText(lang, sticker.zh, sticker.en)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
