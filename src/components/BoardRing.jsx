import React from 'react';
import { getMascotById } from '../data/mascots';
import { uiText } from '../data/packs';
import CampfireFlame from './CampfireFlame';
import { TileIcon } from './CampIcons';

/**
 * Hand-Painted Circular Cedarwood & 12 Mossy Stone Campfire Board!
 * - Uses our bespoke top-down board_table_bg.webp artwork
 * - Places the 12 interactive tiles directly on the 12 hand-painted mossy stepping stones (radius 35.2%)
 * - Center animated flame glows right over the painted stone firepit!
 */
export default function BoardRing({
  tiles,
  players,
  currentPlayerIndex,
  activeLevel,
  hoppingPlayerId,
  lang,
}) {
  const activePlayer = players[currentPlayerIndex];

  return (
    <section className="board-stage" aria-label="Campfire board">
      <div className="board-wood-disc">
        <img
          src="/art/board_table_bg.webp"
          alt="Hand-painted circular campfire tabletop board"
          className="board-table-img"
        />

        {/* Living animated campfire gently pulsing over the painted center stone pit */}
        <div className="board-fire-overlay">
          <CampfireFlame level={activeLevel} compact />
        </div>

        {/* 12 Interactive Tile Emblems aligned cleanly onto the 12 mossy stones */}
        {tiles.map((tile, idx) => {
          const angle = (idx / tiles.length) * Math.PI * 2 - Math.PI / 2;
          const radiusPct = 35.2;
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
              <TileIcon type={tile.type} size={19} />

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
      </div>
    </section>
  );
}
