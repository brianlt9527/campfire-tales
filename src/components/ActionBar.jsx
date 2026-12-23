import React from 'react';
import { getMascotById } from '../data/mascots';
import { uiText } from '../data/packs';

/**
 * Top Row above Question Card: "Others" Dig Deeper Row (PLAN.md §4.3 & §4.6)
 * - Displays all players EXCEPT the active responder
 * - Clicking a player's animal spends 1 of THEIR dig cards (max 1 dig per card)
 * - In Pure Cards mode: unlimited (hides numeric badge), still max 1 dig per card
 * - Disabled & dimmed on Challenge cards or once Dig Deeper has been used
 */
export function OthersDigRow({
  lang,
  players,
  activeResponderId,
  cardKind,
  hasCard,
  hasDigDeeper,
  digAskerId,
  unlimitedActions,
  busy,
  entering = false,
  isLandscape = false,
  onDigByPlayer,
}) {
  const others = players.filter((p) => p.id !== activeResponderId);
  const isCrowded = others.length >= 4;
  const isTwoRowPortrait = !isLandscape && others.length >= 8;
  const isChallenge = cardKind === 'challenge';
  const rowDisabledAll = !hasCard || isChallenge || hasDigDeeper;

  // Sizing: 1-3 others sit beside label; 4-7 stack in 1 row; 8 others (9P) wrap cleanly 4+4 on portrait
  const avatarW = isLandscape
    ? others.length >= 8
      ? 33
      : others.length >= 6
        ? 36
        : others.length >= 4
          ? 40
          : 44
    : isTwoRowPortrait
      ? 42
      : isCrowded
        ? others.length >= 7
          ? 44
          : 47
        : 58;

  const avatarGap = isLandscape
    ? others.length >= 8
      ? 2
      : others.length >= 6
        ? 3
        : 6
    : isTwoRowPortrait
      ? 8
      : isCrowded
        ? others.length >= 7
          ? 4
          : 8
        : 8;

  return (
    <div
      className={`others-dig-row ${isCrowded ? 'is-stacked' : 'is-inline'} ${
        isLandscape ? 'is-landscape' : ''
      } ${rowDisabledAll ? 'is-row-muted' : ''}`}
      role="group"
      aria-label={uiText(lang, '其他人追問', 'Others dig deeper')}
    >
      <div className="others-dig-prompt">
        <span>{uiText(lang, '其他人想追問？', 'Dig deeper?')}</span>
        <b className="others-dig-cta">
          {uiText(lang, '撳自己公仔', 'Tap your camper')}
        </b>
      </div>

      <div
        className={`others-dig-list ${isTwoRowPortrait ? 'is-two-row' : ''}`}
        style={isTwoRowPortrait ? undefined : { gap: `${avatarGap}px` }}
      >
        {others.map((p, idx) => {
          const mascot = getMascotById(p.mascotId);
          const count = p.hand?.dig ?? 0;
          const isOut = !unlimitedActions && count <= 0;
          const isUnavailable = rowDisabledAll || isOut;
          const disabled = busy || isUnavailable;
          const isHoppingAsker = hasDigDeeper && digAskerId === p.id;

          return (
            <button
              key={p.id}
              type="button"
              className={`other-dig-btn ${isUnavailable ? 'is-muted' : ''}`}
              disabled={disabled}
              onClick={() => onDigByPlayer(p.id)}
              aria-label={uiText(lang, `${p.name}追問`, `${p.name} dig deeper`)}
              style={{
                minWidth: isLandscape
                  ? others.length >= 8
                    ? 36
                    : Math.max(40, avatarW)
                  : Math.max(44, avatarW),
                minHeight: isLandscape ? 42 : isTwoRowPortrait ? 44 : Math.max(48, avatarW + 4),
                animation: entering
                  ? `pop 0.45s ${(0.18 + idx * 0.06).toFixed(2)}s cubic-bezier(.3,.8,.4,1) both`
                  : 'none',
              }}
            >
              <img
                src={mascot.image}
                alt=""
                className="other-dig-img"
                style={{
                  width: `${avatarW}px`,
                  animation: isHoppingAsker ? 'hopA 0.5s ease-out' : 'none',
                }}
              />
              {!unlimitedActions && (
                <span className="other-dig-badge" aria-hidden="true">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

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
      className={`responder-actions-row ${compact ? 'is-compact' : ''}`}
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
    </div>
  );
}
