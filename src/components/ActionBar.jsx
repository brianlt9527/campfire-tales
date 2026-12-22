import React from 'react';
import { ACTION_ART, REACTION_STICKERS, uiText } from '../data/packs';

export function FunctionActionsRow({
  lang,
  isFlipped,
  cardKind,
  unlimitedActions,
  actionCounts,
  onPass,
  onDigDeeper,
  onReverse,
  compact = false,
}) {
  const isTopic = cardKind === 'topic';

  return (
    <div
      className={`action-bar ${compact ? 'is-compact' : ''}`}
      role="group"
      aria-label="Function cards"
    >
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
        <span className="action-label">{uiText(lang, '追問', 'Dig')}</span>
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
        <span className="action-label">{uiText(lang, '反彈', 'Flip')}</span>
      </button>
    </div>
  );
}

export function ReactionStickerDock({ lang, onReaction, vertical = false }) {
  return (
    <div
      className={`reaction-bar ${vertical ? 'is-vertical' : ''}`}
      role="group"
      aria-label="Reaction stickers"
    >
      {REACTION_STICKERS.map((sticker) => (
        <button
          key={sticker.id}
          id={`reaction-${sticker.id}`}
          type="button"
          className="reaction-btn"
          onClick={() => onReaction(sticker)}
          title={uiText(lang, sticker.zh, sticker.en)}
        >
          <img
            src={sticker.art}
            alt={sticker.en}
            className="reaction-sticker-img"
          />
          {!vertical && (
            <span className="reaction-text">
              {uiText(lang, sticker.zh, sticker.en)}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/**
 * Combined Portrait Controls Stack (Function Medallions + Animal Reaction Stickers)
 */
export default function ActionBar(props) {
  return (
    <div className="controls-stack">
      <FunctionActionsRow {...props} />
      <ReactionStickerDock lang={props.lang} onReaction={props.onReaction} />
    </div>
  );
}
