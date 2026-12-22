import React from 'react';
import { getMascotById } from '../data/mascots';
import { t } from '../data/packs';
import CampfireFlame from './CampfireFlame';

const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

/**
 * Interactive procedurally-shuffled 12-tile circular Campfire Board
 * with animated hopping animal mascot tokens & center crackling campfire + dice roll!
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
        // Place 12 tiles evenly in a circle starting at 12 o'clock
        const angle = (idx / tiles.length) * Math.PI * 2 - Math.PI / 2;
        const radiusPct = 41.5;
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
            title={lang === 'en' ? tile.labelEn : tile.labelZh}
          >
            <span className="tile-icon">{tile.icon}</span>
            <span className="tile-mini-label">
              {lang === 'en' ? tile.labelEn : tile.labelZh}
            </span>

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

      {/* Center Animated Campfire & Tactile Dice Button */}
      <div className="board-center">
        <CampfireFlame level={activeLevel} />
        <button
          id="roll-dice-btn"
          type="button"
          className="dice-btn"
          disabled={isRolling || !canRoll}
          onClick={onRollDice}
        >
          <span className={`dice-cube ${isRolling ? 'rolling' : ''}`}>
            {DICE_FACES[(diceValue || 1) - 1]}
          </span>
          <span>
            {isRolling
              ? t(lang, '擲骰中…', 'Rolling…')
              : canRoll
                ? t(lang, '擲骰行棋', 'Roll Dice')
                : t(lang, '睇下面張卡', 'Card Drawn')}
          </span>
        </button>
      </div>
    </section>
  );
}
