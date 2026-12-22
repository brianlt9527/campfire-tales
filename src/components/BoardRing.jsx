import React from 'react';
import { getMascotById } from '../data/mascots';
import { uiText } from '../data/packs';
import CampfireFlame from './CampfireFlame';
import { TileIcon, WoodenDiceIcon } from './CampIcons';

/**
 * Clean 12-tile circular Campfire Board with custom storybook SVG tile symbols,
 * hopping illustrated mascot tokens, and carved wooden pip die!
 */
export default function BoardRing({
  tiles,
  players,
  currentPlayerIndex,
  activeLevel,
  diceValue,
  isRolling,
  hoppingPlayerId,
  canRoll,
  onRollDice,
  lang,
}) {
  const activePlayer = players[currentPlayerIndex];

  return (
    <section className="board-stage" aria-label="Campfire board ring">
      <div className="board-ring-track" />

      {tiles.map((tile, idx) => {
        const angle = (idx / tiles.length) * Math.PI * 2 - Math.PI / 2;
        const radiusPct = 42;
        const leftPct = 50 + radiusPct * Math.cos(angle);
        const topPct = 50 + radiusPct * Math.sin(angle);

        const occupants = players.filter((p) => p.position === idx);
        const isCurrentTile = activePlayer && activePlayer.position === idx;

        return (
          <div
            key={tile.index}
            className={`board-tile ${isCurrentTile ? 'is-active' : ''}`}
            data-type={tile.type}
            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
            title={uiText(lang, tile.labelZh, tile.labelEn)}
          >
            <TileIcon type={tile.type} size={22} />

            {occupants.length > 0 && (
              <div className="tile-tokens">
                {occupants.map((p) => {
                  const mascot = getMascotById(p.mascotId);
                  return (
                    <img
                      key={p.id}
                      src={mascot.image}
                      alt={p.name}
                      className={`board-token ${
                        hoppingPlayerId === p.id ? 'hopping' : ''
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* Center Animated Campfire & Wooden Pip Die */}
      <div className="board-center">
        <CampfireFlame level={activeLevel} />
        <button
          id="roll-dice-btn"
          type="button"
          className="dice-btn"
          disabled={isRolling || !canRoll}
          onClick={onRollDice}
        >
          <span className={`dice-svg-wrap ${isRolling ? 'rolling' : ''}`}>
            <WoodenDiceIcon value={diceValue || 1} size={24} />
          </span>
          <span>
            {isRolling
              ? uiText(lang, '擲骰中', 'Rolling')
              : canRoll
                ? uiText(lang, '擲骰', 'Roll')
                : uiText(lang, '已抽卡', 'Drawn')}
          </span>
        </button>
      </div>
    </section>
  );
}
