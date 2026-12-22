import React from 'react';
import { Flame, Plus, Minus, Check, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { getMascotById } from '../data/mascots';
import { TOPIC_PACKS, uiText } from '../data/packs';
import { getEligibleCards } from '../engine/deckEngine';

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
  const playerCount = players.length;

  const totalEligible = getEligibleCards({
    selectedPacks,
    playerCount,
    levelFilter: 'all',
    customCards,
  }).length;

  return (
    <main className="setup-screen">
      {/* Illustrated Campfire Hero */}
      <section className="hero-card">
        <div className="hero-image-wrap">
          <img
            src="/art/campfire_hero.webp"
            alt="Campfire Tales"
            className="hero-image"
          />
          <div className="hero-scrim" />
        </div>
        <div className="hero-content">
          <h1 className="hero-title">
            {uiText(lang, '深夜營火會', 'Campfire Tales')}
          </h1>
          <p className="hero-subtitle">
            {uiText(lang, '圍爐傾計 · 由破冰到 Deep Talk', 'From warm icebreakers to midnight deep talks')}
          </p>
        </div>
      </section>

      {/* 1. Visual Mode Art Cards */}
      <section className="panel" aria-labelledby="mode-heading">
        <div className="panel-header">
          <h2 id="mode-heading" className="panel-title">
            {uiText(lang, '玩法模式', 'Game Mode')}
          </h2>
        </div>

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
                <Check size={13} strokeWidth={3} />
              </span>
            )}
            <div className="art-choice-label">
              <span className="art-choice-title">{uiText(lang, '棋盤旅程', 'Board Journey')}</span>
              <span className="art-choice-sub">{uiText(lang, '擲骰 · 挑戰格', 'Dice & Events')}</span>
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
                <Check size={13} strokeWidth={3} />
              </span>
            )}
            <div className="art-choice-label">
              <span className="art-choice-title">{uiText(lang, '純卡模式', 'Pure Cards')}</span>
              <span className="art-choice-sub">{uiText(lang, '抽卡 · 功能卡', 'Cards & Actions')}</span>
            </div>
          </button>
        </div>

        {gameMode === 'board' && (
          <div className="sub-toggle-row" role="group" aria-label="Level pacing">
            <button
              id="pacing-progressive-btn"
              type="button"
              className={`sub-pill ${progressionMode === 'progressive' ? 'selected' : ''}`}
              onClick={() => setProgressionMode('progressive')}
            >
              {uiText(lang, '漸進升溫 Lv.1→4', 'Auto Warm-Up')}
            </button>
            <button
              id="pacing-free-btn"
              type="button"
              className={`sub-pill ${progressionMode === 'free' ? 'selected' : ''}`}
              onClick={() => setProgressionMode('free')}
            >
              {uiText(lang, '自由揀 Level', 'Free Level')}
            </button>
          </div>
        )}
      </section>

      {/* 2. Players & Illustrated Forest Mascots */}
      <section className="panel" aria-labelledby="players-heading">
        <div className="panel-header">
          <h2 id="players-heading" className="panel-title">
            {uiText(lang, '玩家公仔', 'Campers')}
          </h2>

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
        </div>

        <div className="smart-filter-pill" id="player-filter-banner">
          <ShieldCheck size={14} style={{ flexShrink: 0 }} />
          <span>
            {playerCount === 2
              ? uiText(lang, '2人模式：已濾走多人指人卡', '2P Mode: Group cards hidden')
              : uiText(lang, `${playerCount}人模式：已解鎖群體挑戰卡`, `${playerCount}P Mode: Group cards unlocked`)}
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
                  title={uiText(lang, '輕按換公仔', 'Tap to swap mascot')}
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
      </section>

      {/* 3. Illustrated Topic Packs Gallery */}
      <section className="panel" aria-labelledby="packs-heading">
        <div className="panel-header">
          <h2 id="packs-heading" className="panel-title">
            {uiText(lang, '話題主題包', 'Topic Packs')}
          </h2>
          <span className="panel-hint">
            {totalEligible} {uiText(lang, '張卡', 'cards')}
          </span>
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
      </section>

      {/* Primary Launch Actions */}
      <div className="launch-stack">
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
          className="secondary-cta"
          onClick={onOpenCustomModal}
        >
          <SlidersHorizontal size={15} />
          <span>
            {uiText(lang, '自訂卡與牌庫', 'Custom Deck')}
            {customCards.length > 0 ? ` (${customCards.length})` : ''}
          </span>
        </button>
      </div>
    </main>
  );
}
