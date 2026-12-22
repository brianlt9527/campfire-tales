import React from 'react';
import { Flame, Plus, Minus, Sparkles, ShieldCheck, BookOpen } from 'lucide-react';
import { MASCOTS, getMascotById } from '../data/mascots';
import { TOPIC_PACKS, t } from '../data/packs';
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
      {/* Illustrated Campfire Hero Card */}
      <section className="hero-card">
        <div className="hero-image-wrap">
          <img
            src="/art/campfire_hero.webp"
            alt="Cozy forest clearing campfire under twilight stars"
            className="hero-image"
          />
          <div className="hero-scrim" />
        </div>
        <div className="hero-content">
          <h1 className="hero-title">
            {lang === 'en'
              ? 'Campfire Tales'
              : lang === 'zh'
                ? '深夜營火會'
                : '深夜營火會 · Campfire Tales'}
          </h1>
          <p className="hero-subtitle">
            {lang === 'en'
              ? 'Place one phone in the center. Warm up from playful icebreakers to starry deep talks — freshly shuffled every night.'
              : lang === 'zh'
                ? '一部電話放檯中間一齊玩。由輕鬆破冰慢慢升溫去星空 Deep Talk，每局隨機洗牌絕無固定 SOP。'
                : '一部電話放檯中間一齊玩 · From warm icebreakers to starry midnight deep talks, freshly shuffled every session.'}
          </p>
          <div className="hero-meta-row">
            <span className="meta-tag">📱 {t(lang, '一部機共享', 'Pass & Play')}</span>
            <span className="meta-tag">🎲 {t(lang, '防重覆隨機抽卡', 'Smart Anti-Repeat')}</span>
            <span className="meta-tag">✈️ {t(lang, '支援離線玩', 'Offline Ready')}</span>
          </div>
        </div>
      </section>

      {/* 1. Game Mode & Level Pacing */}
      <section className="panel" aria-labelledby="mode-heading">
        <div className="panel-header">
          <h2 id="mode-heading" className="panel-title">
            <Sparkles size={16} />
            {t(lang, '揀選玩法模式', 'Choose Play Mode')}
          </h2>
        </div>

        <div className="mode-grid">
          <button
            id="mode-board-btn"
            type="button"
            className={`mode-option ${gameMode === 'board' ? 'selected' : ''}`}
            onClick={() => setGameMode('board')}
          >
            <span className="mode-icon">🎲</span>
            <span className="mode-name">{t(lang, '棋盤旅程模式', 'Board Journey')}</span>
            <span className="mode-desc">
              {t(
                lang,
                '擲骰行營火棋盤、隨機事件格、道具卡與破冰挑戰',
                'Roll dice on a dynamic ring with challenges & loot tiles'
              )}
            </span>
          </button>

          <button
            id="mode-cards-btn"
            type="button"
            className={`mode-option ${gameMode === 'cards' ? 'selected' : ''}`}
            onClick={() => setGameMode('cards')}
          >
            <span className="mode-icon">🃏</span>
            <span className="mode-name">{t(lang, '純卡深談模式', 'Pure Card Mode')}</span>
            <span className="mode-desc">
              {t(
                lang,
                '純粹抽問題＋功能卡（換題／追問／反彈）與共鳴貼紙',
                'Streamlined questions + Pass, Dig Deeper, Reverse & Reactions'
              )}
            </span>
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
              🔥 {t(lang, '漸進升溫 (Lv1→4)', 'Auto Warm-Up')}
            </button>
            <button
              id="pacing-free-btn"
              type="button"
              className={`sub-pill ${progressionMode === 'free' ? 'selected' : ''}`}
              onClick={() => setProgressionMode('free')}
            >
              🎚️ {t(lang, '自由揀 Level', 'Free Level Pick')}
            </button>
          </div>
        )}
      </section>

      {/* 2. Players & Illustrated Forest Mascots */}
      <section className="panel" aria-labelledby="players-heading">
        <div className="panel-header">
          <h2 id="players-heading" className="panel-title">
            🦊 {t(lang, '圍爐玩家與公仔', 'Campers & Mascots')}
          </h2>
          <span className="panel-hint">{t(lang, '撳公仔換造型', 'Tap avatar to swap')}</span>
        </div>

        <div className="player-count-bar">
          <span style={{ fontSize: 13.5, fontWeight: 600, color: '#f3dfc2' }}>
            {t(lang, '遊玩人數（最少 2 人）', 'Players (Min 2)')}
          </span>
          <div className="stepper">
            <button
              id="player-minus-btn"
              type="button"
              className="stepper-btn"
              disabled={playerCount <= 2}
              onClick={() => onChangePlayerCount(playerCount - 1)}
              aria-label="Decrease players"
            >
              <Minus size={15} />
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
              <Plus size={15} />
            </button>
          </div>
        </div>

        <div className="smart-filter-note" id="player-filter-banner">
          <ShieldCheck size={16} style={{ flexShrink: 0 }} />
          <span>
            {playerCount === 2
              ? t(
                  lang,
                  '2 人專屬過濾已啟用：自動隱藏「齊齊指人」等 3 人以上群體卡，並解鎖 2 人默契話題！',
                  '2-Player Filter Active: Group-only cards (3+P) are automatically hidden & Duo cards unlocked!'
                )
              : t(
                  lang,
                  `${playerCount} 人派對模式：已解鎖多人指人挑戰卡與指定反彈目標！`,
                  `${playerCount}-Player Circle: Group pointing challenges & pick-your-target Reverse unlocked!`
                )}
          </span>
        </div>

        <div className="roster-list">
          {players.map((player, idx) => {
            const mascot = getMascotById(player.mascotId);
            return (
              <div className="player-row" key={player.id}>
                <button
                  type="button"
                  className="mascot-picker-btn"
                  onClick={() => onCyclePlayerMascot(player.id)}
                  title={t(lang, '點擊更換動物公仔', 'Tap to switch animal mascot')}
                >
                  <img src={mascot.image} alt={mascot.nameEn} />
                  <span className="mascot-swap-hint">{lang === 'en' ? 'Swap' : '換公仔'}</span>
                </button>
                <input
                  type="text"
                  className="player-name-input"
                  value={player.name}
                  maxLength={14}
                  onChange={(e) => onUpdatePlayerName(player.id, e.target.value)}
                  placeholder={`${t(lang, '玩家', 'Player')} ${idx + 1}`}
                  aria-label={`Player ${idx + 1} name`}
                />
                <span className="player-vibe-tag">
                  {lang === 'en' ? mascot.nameEn : mascot.nameZh}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Topic Packs Multi-Select */}
      <section className="panel" aria-labelledby="packs-heading">
        <div className="panel-header">
          <h2 id="packs-heading" className="panel-title">
            🎒 {t(lang, '話題主題包（可多選）', 'Topic Packs (Mix & Match)')}
          </h2>
          <span className="panel-hint">
            {totalEligible} {t(lang, '張可用卡', 'cards')}
          </span>
        </div>

        <div className="pack-grid">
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
                className={`pack-item ${isSelected ? 'selected' : ''}`}
                onClick={() => onTogglePack(pack.id)}
              >
                <span className="pack-emoji">{pack.icon}</span>
                <div className="pack-info">
                  <div className="pack-name">
                    {lang === 'en'
                      ? pack.nameEn
                      : lang === 'zh'
                        ? pack.nameZh
                        : `${pack.nameZh} · ${pack.nameEn}`}
                  </div>
                  <div className="pack-tag">
                    {lang === 'en' ? pack.taglineEn : pack.taglineZh}
                  </div>
                </div>
                <span className="pack-count-badge">
                  {isSelected ? '✓ ' : ''}
                  {eligibleInPack}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Launch Actions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <button
          id="start-campfire-btn"
          type="button"
          className="primary-cta"
          disabled={selectedPacks.length === 0 || totalEligible === 0}
          onClick={onStartGame}
        >
          <Flame size={20} />
          <span>
            {gameMode === 'board'
              ? t(lang, '點燃營火 · 開始棋盤旅程', 'Light the Fire · Start Board Game')
              : t(lang, '點燃營火 · 開始純卡深談', 'Light the Fire · Start Pure Cards')}
          </span>
        </button>

        <button
          id="open-custom-cards-btn"
          type="button"
          className="secondary-cta"
          onClick={onOpenCustomModal}
        >
          <BookOpen size={16} />
          <span>
            {t(
              lang,
              `自訂話題卡 / 牌庫紀錄 (${customCards.length} 張自訂)`,
              `Custom Cards & Deck Memory (${customCards.length} custom)`
            )}
          </span>
        </button>
      </div>
    </main>
  );
}
