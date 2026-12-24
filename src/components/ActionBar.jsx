import React from 'react';
import { uiText } from '../data/packs';

/**
 * Responder's Two Action Cards: "燒咗佢" (Red #F0633F) & "反彈" (Green #6FBF95)
 * (PLAN.md §4.3 & §4.6 — uses active responder's own hand)
 */
export function ResponderActionsRow({
  lang,
  hand,
  hasCard,
  unlimitedActions,
  busy,
  compact = false,
  onBurn,
  onReverse,
}) {
  const passCount = hand?.pass ?? 0;
  const revCount = hand?.reverse ?? 0;
  const passUnavailable = !hasCard || (!unlimitedActions && passCount <= 0);
  const revUnavailable = !hasCard || (!unlimitedActions && revCount <= 0);
  const passDisabled = busy || passUnavailable;
  const revDisabled = busy || revUnavailable;

  const passSub = unlimitedActions
    ? compact
      ? uiText(lang, '任用', 'Free')
      : uiText(lang, '換第二題 · 任用', 'Swap · Unlimited')
    : compact
      ? uiText(lang, `剩 ${passCount} 張`, `${passCount} left`)
      : uiText(lang, `換第二題，剩 ${passCount} 張`, `Swap · ${passCount} left`);

  const revSub = unlimitedActions
    ? compact
      ? uiText(lang, '任用', 'Free')
      : uiText(lang, '俾人答 · 任用', 'Bounce · Unlimited')
    : compact
      ? uiText(lang, `剩 ${revCount} 張`, `${revCount} left`)
      : uiText(lang, `俾人答，剩 ${revCount} 張`, `Bounce · ${revCount} left`);

  return (
    <div
      className={`responder-actions-row ${compact ? 'is-compact' : ''} ${onReverse ? '' : 'is-solo'}`}
      role="group"
      aria-label={uiText(lang, '答題功能卡', 'Responder action cards')}
    >
      <button
        id="action-pass-btn"
        type="button"
        className={`responder-action-btn is-burn ${passUnavailable ? 'is-unavailable' : ''}`}
        disabled={passDisabled}
        onClick={onBurn}
      >
        <span className="responder-action-title">{uiText(lang, '燒咗佢', 'Burn It')}</span>
        <span className="responder-action-sub">{passSub}</span>
      </button>

      {onReverse && (
        <button
          id="action-reverse-btn"
          type="button"
          className={`responder-action-btn is-reverse ${revUnavailable ? 'is-unavailable' : ''}`}
          disabled={revDisabled}
          onClick={onReverse}
        >
          <span className="responder-action-title">{uiText(lang, '反彈', 'Bounce')}</span>
          <span className="responder-action-sub">{revSub}</span>
        </button>
      )}
    </div>
  );
}
