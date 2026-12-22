import React from 'react';
import {
  Flame,
  Check,
  SlidersHorizontal,
  ChevronRight,
} from 'lucide-react';
import { getMascotById } from '../data/mascots';
import { TOPIC_PACKS, uiText } from '../data/packs';
import { getEligibleCards } from '../engine/deckEngine';

/**
 * Zero-Scroll Home Screen (sheets lifted cleanly to App.jsx so modal backdrops cover 100% edge-to-edge!)
 */
export default function SetupScreen({
  lang,
  gameMode,
  setGameMode,
  progressionMode,
  setProgressionMode,
  selectedPacks,
  players,
  customCards,
  onStartGame,
  onOpenPlayersSheet,
  onOpenPacksSheet,
  onOpenCustomModal,
}) {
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
      <div className="home-title-area">
        <h1 className="home-title">
          {uiText(lang, '深夜營火會', 'Campfire Tales')}
        </h1>
        <p className="home-tagline">
          {uiText(lang, '破冰到深談 · 離線圍爐', 'Icebreakers to Midnight Deep Talks')}
        </p>
      </div>

      <section className="home-dock" aria-label="Game setup">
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

        <div className="quick-tiles-row">
          <button
            id="open-players-sheet-btn"
            type="button"
            className="quick-tile"
            onClick={onOpenPlayersSheet}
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
            onClick={onOpenPacksSheet}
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
    </main>
  );
}
