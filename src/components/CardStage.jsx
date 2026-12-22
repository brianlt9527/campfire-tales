import React from 'react';
import { getMascotById } from '../data/mascots';
import { getLevelMeta, getPackMeta, t } from '../data/packs';

/**
 * Centerpiece 3D-flippable Heirloom Card
 * Back: Illustrated gold-foil forest campfire card back
 * Front: Warm parchment card with bilingual typography, Dig Deeper reveal & Reverse target banner
 */
export default function CardStage({
  lang,
  activeCard,
  cardKind, // 'topic' | 'challenge'
  isFlipped,
  isSwapping,
  onFlip,
  digDeeperPrompt,
  reversedToPlayer,
  turnNumber,
  specialNote,
  canDrawDirectly,
}) {
  const levelMeta = activeCard?.level ? getLevelMeta(activeCard.level) : null;
  const packMeta = activeCard?.pack ? getPackMeta(activeCard.pack) : null;
  const reversedMascot = reversedToPlayer
    ? getMascotById(reversedToPlayer.mascotId)
    : null;

  const isChallenge = cardKind === 'challenge';

  return (
    <section className="card-stage-wrapper" aria-live="polite">
      <div
        className={`card-3d-shell ${isFlipped ? 'flipped' : ''} ${
          isSwapping ? 'swapping' : ''
        }`}
      >
        {/* Face-down Illustrated Heirloom Card Back */}
        <div
          id="card-back-trigger"
          role="button"
          tabIndex={isFlipped ? -1 : 0}
          aria-hidden={isFlipped}
          style={{ pointerEvents: isFlipped ? 'none' : 'auto' }}
          className="card-face card-back"
          onClick={onFlip}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onFlip();
            }
          }}
          aria-label={t(lang, '翻開卡牌', 'Flip card')}
        >
          <img
            src="/art/card_back_art.webp"
            alt="Campfire Tales heirloom card back"
            className="card-back-img"
          />
          <div className="card-back-scrim" />
          <span className="card-back-cta">
            {canDrawDirectly
              ? `✨ ${t(lang, '輕按翻開下一張卡', 'Tap to Draw & Flip')}`
              : `🎲 ${t(lang, '先擲骰決定今格事件', 'Roll Dice Above First')}`}
          </span>
        </div>

        {/* Face-up Tactile Parchment Card Front */}
        <article
          id="active-card-front"
          aria-hidden={!isFlipped}
          className={`card-face card-front ${isChallenge ? 'is-challenge' : ''}`}
        >
          {/* Card Header Badges */}
          <div className="card-front-top">
            {isChallenge ? (
              <span className="card-chip challenge-chip">
                ⚡{' '}
                {activeCard
                  ? t(lang, activeCard.tagZh || '破冰挑戰', activeCard.tagEn || 'Challenge')
                  : t(lang, '破冰挑戰', 'Challenge')}
              </span>
            ) : (
              <span
                className={`card-chip ${
                  activeCard?.level === 4 ? 'lv-4' : ''
                }`}
              >
                {levelMeta?.icon || '⛺'}{' '}
                {levelMeta
                  ? lang === 'en'
                    ? levelMeta.shortEn
                    : levelMeta.shortZh
                  : 'Lv.1'}
              </span>
            )}

            <span className="card-chip">
              {isChallenge
                ? activeCard?.maxPlayers === 2
                  ? t(lang, '2人限定', '2P Duo')
                  : activeCard?.minPlayers >= 3
                    ? t(lang, '3人+群體', '3+ Group')
                    : t(lang, '全員適用', 'All Groups')
                : activeCard?.isCustom
                  ? `✍️ ${t(lang, '自訂卡', 'Custom')}`
                  : packMeta
                    ? `${packMeta.icon} ${
                        lang === 'en' ? packMeta.nameEn : packMeta.nameZh
                      }`
                    : `🏕️ ${lang === 'en' ? 'Campfire Tales' : '深夜營火'}`}
            </span>
          </div>

          {/* Optional Tile Special Note (Loot / Stoke Fire / Deep Spark) */}
          {specialNote && (
            <div className="card-tip-box" style={{ background: 'rgba(105, 184, 150, 0.14)', color: '#1b5743' }}>
              {specialNote}
            </div>
          )}

          {/* Optional Reversed Player Banner */}
          {reversedToPlayer && (
            <div className="reverse-banner" id="reverse-active-banner">
              <img src={reversedMascot.image} alt={reversedToPlayer.name} />
              <span>
                🔄{' '}
                {t(
                  lang,
                  `反彈成功！今題改由「${reversedToPlayer.name}」回答！`,
                  `Reversed! "${reversedToPlayer.name}" answers this one!`
                )}
              </span>
            </div>
          )}

          {/* Main Bilingual Question / Challenge Text */}
          {activeCard ? (
            <div className="card-question-wrap">
              {(lang === 'zh' || lang === 'both') && (
                <p className="card-question-zh" id="card-text-zh">
                  {activeCard.zh}
                </p>
              )}
              {(lang === 'en' || lang === 'both') && (
                <p
                  className={`card-question-en ${
                    lang === 'en' ? 'primary-lang' : ''
                  }`}
                  id="card-text-en"
                >
                  {activeCard.en}
                </p>
              )}

              {isChallenge && (activeCard.tipZh || activeCard.tipEn) && (
                <div className="card-tip-box">
                  💡 {lang === 'en' ? activeCard.tipEn : lang === 'zh' ? activeCard.tipZh : `${activeCard.tipZh} · ${activeCard.tipEn}`}
                </div>
              )}

              {/* Contextual Dig Deeper Follow-up Reveal */}
              {digDeeperPrompt && (
                <div className="dig-deeper-box" id="dig-deeper-reveal">
                  <div className="dig-deeper-title">
                    🔍 {t(lang, '追問卡 · 再深一層', 'Dig Deeper · Follow-Up')}
                  </div>
                  {(lang === 'zh' || lang === 'both') && (
                    <p className="dig-deeper-text-zh">{digDeeperPrompt.zh}</p>
                  )}
                  {(lang === 'en' || lang === 'both') && (
                    <p className="dig-deeper-text-en">{digDeeperPrompt.en}</p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="card-question-wrap">
              <p className="card-question-zh">
                {t(lang, '準備好點燃話題未？', 'Ready to spark a story?')}
              </p>
            </div>
          )}

          {/* Card Footer Metadata */}
          <div className="card-footer-meta">
            <span>
              {activeCard?.maxPlayers === 2
                ? `💞 ${t(lang, '2人專屬話題', '2-Player Exclusive')}`
                : activeCard?.minPlayers >= 3
                  ? `🎉 ${t(lang, '多人互動話題', '3+ Group Prompt')}`
                  : `🔥 ${t(lang, '深夜營火隨機洗牌', 'Freshly Shuffled')}`}
            </span>
            <span>#{turnNumber}</span>
          </div>
        </article>
      </div>
    </section>
  );
}
