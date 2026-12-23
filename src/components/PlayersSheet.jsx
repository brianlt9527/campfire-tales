import React, { useMemo, useState } from 'react';
import {
  MASCOTS,
  MASCOT_CATEGORIES,
  MAX_PLAYERS,
  MIN_PLAYERS,
  getMascotById,
} from '../data/mascots';
import { uiText } from '../data/packs';
import { BackArrowIcon, CloseIcon } from './TileGlyph';

/**
 * Paper-Cut Campers & 50-Avatar Category Picker Sheet
 * - Supports 2 to 9 players
 * - Rename any camper inline
 * - Tap any camper's avatar to open the 50-avatar category grid (All / Animals / People / Bugs)
 * - Notes that turn order is auto-shuffled every time the campfire is lit
 */
export default function PlayersSheet({
  lang,
  players,
  onChangePlayerCount,
  onUpdatePlayerName,
  onSelectPlayerMascot,
  onClose,
}) {
  const [pickingPlayerId, setPickingPlayerId] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const pickingPlayer = useMemo(
    () => players.find((p) => p.id === pickingPlayerId) || null,
    [players, pickingPlayerId]
  );

  const categoryCounts = useMemo(() => {
    const counts = { all: MASCOTS.length };
    for (const cat of MASCOT_CATEGORIES) {
      if (cat.id !== 'all') counts[cat.id] = 0;
    }
    for (const m of MASCOTS) {
      if (counts[m.category] !== undefined) counts[m.category] += 1;
    }
    return counts;
  }, []);

  const filteredMascots = useMemo(() => {
    if (activeCategory === 'all') return MASCOTS;
    return MASCOTS.filter((m) => m.category === activeCategory);
  }, [activeCategory]);

  const usedByOtherIds = useMemo(() => {
    if (!pickingPlayer) return new Set();
    return new Set(
      players.filter((p) => p.id !== pickingPlayer.id).map((p) => p.mascotId)
    );
  }, [players, pickingPlayer]);

  const handleOpenPicker = (player) => {
    setPickingPlayerId(player.id);
    setActiveCategory('all');
  };

  const handlePickMascot = (mascotId) => {
    if (!pickingPlayer || usedByOtherIds.has(mascotId)) return;
    onSelectPlayerMascot(pickingPlayer.id, mascotId);
    setPickingPlayerId(null);
  };

  return (
    <div
      className="paper-sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="players-sheet-title"
    >
      <button
        type="button"
        className="paper-sheet-scrim"
        aria-label={uiText(lang, '關閉玩家設定', 'Close campers sheet')}
        onClick={onClose}
      />

      <div className="paper-sheet is-players-sheet">
        {pickingPlayer ? (
          <>
            <div className="paper-sheet-head">
              <div className="paper-picker-head-left">
                <button
                  id="avatar-picker-back-btn"
                  type="button"
                  className="paper-sheet-close"
                  onClick={() => setPickingPlayerId(null)}
                  aria-label={uiText(lang, '返回玩家列表', 'Back to campers')}
                >
                  <BackArrowIcon color="#2A1B18" />
                </button>
                <h2 id="players-sheet-title" className="paper-sheet-title">
                  {uiText(
                    lang,
                    `揀公仔 · ${pickingPlayer.name || '玩家'}`,
                    `Pick Avatar · ${pickingPlayer.name || 'Camper'}`
                  )}
                </h2>
              </div>
              <button
                type="button"
                className="paper-sheet-close"
                onClick={onClose}
                aria-label={uiText(lang, '關閉', 'Close')}
              >
                <CloseIcon />
              </button>
            </div>

            {/* Category filter tabs: All (50) + JSON's 4 habitats (寵物農場 / 森林 / 野外 / 水邊) */}
            <div className="paper-cat-tabs" role="tablist">
              {MASCOT_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  id={`avatar-cat-${cat.id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.id}
                  className={`paper-opt-btn paper-cat-tab ${
                    cat.id === 'pet' ? 'is-wide' : ''
                  } ${activeCategory === cat.id ? 'is-active' : ''}`}
                  onClick={() => setActiveCategory(cat.id)}
                >
                  <span>{uiText(lang, cat.labelZh, cat.labelEn)}</span>
                  <span className="paper-cat-count">{categoryCounts[cat.id]}</span>
                </button>
              ))}
            </div>

            <div className="paper-sheet-scroll">
              <div className="paper-avatar-grid" id="avatar-picker-grid">
                {filteredMascots.map((m) => {
                  const isCurrent = pickingPlayer.mascotId === m.id;
                  const isUsedByOther = usedByOtherIds.has(m.id);
                  return (
                    <button
                      key={m.id}
                      id={`avatar-opt-${m.id}`}
                      type="button"
                      disabled={isUsedByOther}
                      className={`paper-avatar-tile ${isCurrent ? 'is-selected' : ''} ${
                        isUsedByOther ? 'is-used' : ''
                      }`}
                      onClick={() => handlePickMascot(m.id)}
                      aria-label={
                        isUsedByOther
                          ? uiText(lang, `${m.nameZh}（已有人用）`, `${m.nameEn} (taken)`)
                          : uiText(lang, m.nameZh, m.nameEn)
                      }
                    >
                      <img src={m.image} alt="" loading="lazy" />
                      <span className="paper-avatar-tile-name">
                        {uiText(lang, m.defaultPlayerZh, m.defaultPlayerEn)}
                      </span>
                      {isUsedByOther && (
                        <span className="paper-avatar-used-tag">
                          {uiText(lang, '已用', 'Used')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="paper-sheet-head">
              <h2 id="players-sheet-title" className="paper-sheet-title">
                {uiText(lang, '玩家與公仔', 'Campers')}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="paper-stepper">
                  <button
                    id="player-minus-btn"
                    type="button"
                    className="paper-stepper-btn"
                    disabled={players.length <= MIN_PLAYERS}
                    onClick={() => onChangePlayerCount(players.length - 1)}
                    aria-label={uiText(lang, '減少玩家', 'Decrease players')}
                  >
                    −
                  </button>
                  <span className="paper-stepper-val" id="player-count-display">
                    {players.length} {lang === 'en' ? 'P' : '人'}
                  </span>
                  <button
                    id="player-plus-btn"
                    type="button"
                    className="paper-stepper-btn"
                    disabled={players.length >= MAX_PLAYERS}
                    onClick={() => onChangePlayerCount(players.length + 1)}
                    aria-label={uiText(lang, '增加玩家', 'Increase players')}
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  className="paper-sheet-close"
                  onClick={onClose}
                  aria-label={uiText(lang, '關閉', 'Close')}
                >
                  <CloseIcon />
                </button>
              </div>
            </div>

            <div className="paper-sheet-scroll">
              <div className="paper-filter-note" id="player-filter-banner">
                {players.length === 2
                  ? uiText(
                      lang,
                      '2 人模式：自動隱藏多人指人卡 · 每次開局自動隨機次序 · 撳公仔揀 50 款頭像',
                      '2P Mode: Group cards hidden · Random turn order on start · Tap icon for 50 avatars'
                    )
                  : uiText(
                      lang,
                      `${players.length} 人模式：每次開局自動隨機次序 · 撳公仔可揀 50 款剪紙公仔`,
                      `${players.length}P Mode: Turn order shuffles on start · Tap any icon for 50 avatars`
                    )}
              </div>

              <div className="paper-mascot-grid">
                {players.map((player, idx) => {
                  const mascot = getMascotById(player.mascotId);
                  return (
                    <div className="paper-mascot-card" key={player.id}>
                      <button
                        id={`player-avatar-btn-${idx}`}
                        type="button"
                        className="paper-mascot-avatar-btn"
                        onClick={() => handleOpenPicker(player)}
                        aria-label={uiText(
                          lang,
                          `為 ${player.name} 揀公仔`,
                          `Pick avatar for ${player.name}`
                        )}
                      >
                        <img src={mascot.image} alt={mascot.nameEn} />
                      </button>
                      <input
                        id={`player-name-input-${idx}`}
                        type="text"
                        className="paper-name-input"
                        value={player.name}
                        maxLength={10}
                        onChange={(e) => onUpdatePlayerName(player.id, e.target.value)}
                        placeholder={`P${idx + 1}`}
                        aria-label={`Player ${idx + 1} name`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              id="players-sheet-done-btn"
              type="button"
              className="paper-sheet-primary"
              onClick={onClose}
            >
              {uiText(lang, '完成', 'Done')}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
