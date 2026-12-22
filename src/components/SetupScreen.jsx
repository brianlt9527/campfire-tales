import React, { useState } from 'react';
import {
  Flame,
  Plus,
  Minus,
  Check,
  ShieldCheck,
  SlidersHorizontal,
  ChevronRight,
  X,
} from 'lucide-react';
import { getMascotById } from '../data/mascots';
import { TOPIC_PACKS, uiText } from '../data/packs';
import { getEligibleCards } from '../engine/deckEngine';

/**
 * Full-Screen Zero-Scroll Native App Home Screen:
 * - Full-bleed Studio Ghibli 9:16 aurora campfire scene
 * - Bottom thumb-zone controls fit 100% inside 100dvh with ZERO scrolling!
 * - Native slide-up bottom sheets for Campers (Players/Mascots) and Topic Packs!
 */
export default function SetupScreen({
  lang,
  gameMode,
  setGameMode,
  progressionMode,
  setProgressionMode,
  selectedPacks,
  onTogglePack,
  players,
  onChangePlayerCount,
  onUpdatePlayerName,
  onCyclePlayerMascot,
  customCards,
  onStartGame,
  onOpenCustomModal,
}) {
  const [openSheet, setOpenSheet] = useState(null); // null | 'players' | 'packs'
  const playerCount = players.length;

  const totalEligible = getEligibleCards({
    selectedPacks,
    playerCount,
    levelFilter: 'all',
    customCards,
  }).length;

  const activePackObjects = TOPIC_PACKS.filter((p) => selectedPacks.includes(p.id));

  return (
    <main className="home-screen">
      {/* Upper Breathing Title over Full-Bleed Aurora & Campfire Art */}
      <div className="home-title-area">
        <h1 className="home-title">
          {uiText(lang, '深夜營火會', 'Campfire Tales')}
        </h1>
        <p className="home-tagline">
          {uiText(lang, '破冰到深談 · 離線圍爐', 'Icebreakers to Midnight Deep Talks')}
        </p>
      </div>

      {/* Bottom Native App Control Dock (Always Fits Single Screen!) */}
      <section className="home-dock" aria-label="Game setup">
        {/* Mode Art Cards */}
        <div className="mode-art-grid">
          <button
            id="mode-board-btn"
            type="button"
            className={`art-choice-card ${gameMode === 'board' ? 'selected' : ''}`}
            onClick={() => setGameMode('board')}
          >
            <img src="/art/mode_board.webp" alt="Board Journey" className="art-choice-img" />
            <div className="art-choice-scrim" />
            {gameMode === 'board' && (
              <span className="art-check-dot" aria-hidden="true">
                <Check size={12} strokeWidth={3} />
              </span>
            )}
            <div className="art-choice-label">
              <span className="art-choice-title">{uiText(lang, '棋盤模式', 'Board')}</span>
            </div>
          </button>

          <button
            id="mode-cards-btn"
            type="button"
            className={`art-choice-card ${gameMode === 'cards' ? 'selected' : ''}`}
            onClick={() => setGameMode('cards')}
          >
            <img src="/art/mode_cards.webp" alt="Pure Cards" className="art-choice-img" />
            <div className="art-choice-scrim" />
            {gameMode === 'cards' && (
              <span className="art-check-dot" aria-hidden="true">
                <Check size={12} strokeWidth={3} />
              </span>
            )}
            <div className="art-choice-label">
              <span className="art-choice-title">{uiText(lang, '純卡模式', 'Pure Cards')}</span>
            </div>
          </button>
        </div>

        {/* Compact Pacing Pill (Board Mode only) */}
        {gameMode === 'board' && (
          <div className="pacing-segment" role="group" aria-label="Level pacing">
            <button
              id="pacing-progressive-btn"
              type="button"
              className={`segment-btn ${progressionMode === 'progressive' ? 'active' : ''}`}
              onClick={() => setProgressionMode('progressive')}
            >
              {uiText(lang, '漸進升溫 Lv.1→4', 'Auto Warm-Up')}
            </button>
            <button
              id="pacing-free-btn"
              type="button"
              className={`segment-btn ${progressionMode === 'free' ? 'active' : ''}`}
              onClick={() => setProgressionMode('free')}
            >
              {uiText(lang, '自由揀 Level', 'Free Level')}
            </button>
          </div>
        )}

        {/* 2 Compact Native Setting Tiles (Open Slide-Up Sheets!) */}
        <div className="quick-tiles-row">
          <button
            id="open-players-sheet-btn"
            type="button"
            className="quick-tile"
            onClick={() => setOpenSheet('players')}
          >
            <div className="avatar-stack">
              {players.slice(0, 3).map((p) => (
                <img
                  key={p.id}
                  src={getMascotById(p.mascotId).image}
                  alt={p.name}
                />
              ))}
            </div>
            <div className="quick-tile-meta">
              <span className="quick-tile-val">
                {playerCount} {lang === 'en' ? 'Campers' : '人圍爐'}
              </span>
              <span className="quick-tile-sub">
                {playerCount === 2
                  ? uiText(lang, '2人精選', '2P Filtered')
                  : uiText(lang, '群體解鎖', 'Group Mode')}
              </span>
            </div>
            <ChevronRight size={15} className="quick-tile-arrow" />
          </button>

          <button
            id="open-packs-sheet-btn"
            type="button"
            className="quick-tile"
            onClick={() => setOpenSheet('packs')}
          >
            <div className="avatar-stack">
              {activePackObjects.slice(0, 3).map((pk) => (
                <img key={pk.id} src={pk.art} alt={pk.nameEn} />
              ))}
            </div>
            <div className="quick-tile-meta">
              <span className="quick-tile-val">
                {selectedPacks.length} {uiText(lang, '主題包', 'Packs')}
              </span>
              <span className="quick-tile-sub">
                {totalEligible} {uiText(lang, '張卡', 'cards')}
              </span>
            </div>
            <ChevronRight size={15} className="quick-tile-arrow" />
          </button>
        </div>

        {/* Primary Launch Row */}
        <div className="launch-row">
          <button
            id="start-campfire-btn"
            type="button"
            className="primary-cta"
            disabled={selectedPacks.length === 0 || totalEligible === 0}
            onClick={onStartGame}
          >
            <Flame size={19} />
            <span>{uiText(lang, '點燃營火', 'Light the Fire')}</span>
          </button>

          <button
            id="open-custom-cards-btn"
            type="button"
            className="square-icon-btn"
            onClick={onOpenCustomModal}
            aria-label={uiText(lang, '自訂卡', 'Custom Deck')}
          >
            <SlidersHorizontal size={18} />
          </button>
        </div>
      </section>

      {/* === NATIVE BOTTOM SHEET 1: PLAYERS & MASCOTS === */}
      {openSheet === 'players' && (
        <div className="modal-backdrop" onClick={() => setOpenSheet(null)} role="dialog" aria-modal="true">
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="modal-header">
              <h2 className="modal-title">{uiText(lang, '玩家與公仔', 'Campers')}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="stepper">
                  <button
                    id="player-minus-btn"
                    type="button"
                    className="stepper-btn"
                    disabled={playerCount <= 2}
                    onClick={() => onChangePlayerCount(playerCount - 1)}
                    aria-label="Decrease players"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="stepper-val" id="player-count-display">
                    {playerCount} {lang === 'en' ? 'P' : '人'}
                  </span>
                  <button
                    id="player-plus-btn"
                    type="button"
                    className="stepper-btn"
                    disabled={playerCount >= 8}
                    onClick={() => onChangePlayerCount(playerCount + 1)}
                    aria-label="Increase players"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <button type="button" className="icon-btn" onClick={() => setOpenSheet(null)} aria-label="Close">
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="smart-filter-pill" id="player-filter-banner">
              <ShieldCheck size={14} style={{ flexShrink: 0 }} />
              <span>
                {playerCount === 2
                  ? uiText(lang, '2人模式：自動隱藏多人指人卡', '2P Mode: Group cards hidden')
                  : uiText(lang, `${playerCount}人模式：已解鎖多人挑戰卡`, `${playerCount}P Mode: Group cards unlocked`)}
              </span>
            </div>

            <div className="mascot-grid">
              {players.map((player, idx) => {
                const mascot = getMascotById(player.mascotId);
                return (
                  <div className="mascot-card" key={player.id}>
                    <button
                      type="button"
                      className="mascot-avatar-btn"
                      onClick={() => onCyclePlayerMascot(player.id)}
                      title={uiText(lang, '按公仔換造型', 'Tap to swap')}
                    >
                      <img src={mascot.image} alt={mascot.nameEn} />
                    </button>
                    <input
                      type="text"
                      className="mascot-name-input"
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

            <button type="button" className="primary-cta" onClick={() => setOpenSheet(null)}>
              {uiText(lang, '完成', 'Done')}
            </button>
          </div>
        </div>
      )}

      {/* === NATIVE BOTTOM SHEET 2: TOPIC PACKS GALLERY === */}
      {openSheet === 'packs' && (
        <div className="modal-backdrop" onClick={() => setOpenSheet(null)} role="dialog" aria-modal="true">
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <div className="modal-header">
              <h2 className="modal-title">
                {uiText(lang, '揀選話題包', 'Topic Packs')}
              </h2>
              <button type="button" className="icon-btn" onClick={() => setOpenSheet(null)} aria-label="Close">
                <X size={16} />
              </button>
            </div>

            <div className="pack-art-grid">
              {TOPIC_PACKS.map((pack) => {
                const isSelected = selectedPacks.includes(pack.id);
                const eligibleInPack = getEligibleCards({
                  selectedPacks: [pack.id],
                  playerCount,
                  levelFilter: 'all',
                  customCards: [],
                }).length;

                return (
                  <button
                    key={pack.id}
                    id={`pack-${pack.id}`}
                    type="button"
                    className={`pack-art-card ${isSelected ? 'selected' : ''}`}
                    onClick={() => onTogglePack(pack.id)}
                  >
                    <img src={pack.art} alt={pack.nameEn} className="pack-art-img" />
                    <div className="art-choice-scrim" />
                    <span className="pack-art-count">{eligibleInPack}</span>
                    {isSelected && (
                      <span className="art-check-dot" aria-hidden="true">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                    <span className="pack-art-title">
                      {uiText(lang, pack.nameZh, pack.nameEn)}
                    </span>
                  </button>
                );
              })}
            </div>

            <button type="button" className="primary-cta" onClick={() => setOpenSheet(null)}>
              {uiText(lang, `已選 ${totalEligible} 張卡 · 完成`, `${totalEligible} Cards Selected · Done`)}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
