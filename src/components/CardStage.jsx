import React from 'react';
import { getMascotById } from '../data/mascots';
import { ACTION_ART, getLevelMeta, getPackMeta, uiText } from '../data/packs';
import { TileIcon } from './CampIcons';

/**
 * Safari-proof 3D Flippable Heirloom Card
 * - Uses clean opacity/visibility cross-fade at the 90deg midpoint + unmounts back CTA pill when flipped
 *   so iOS Safari NEVER bleeds mirrored back-face text through the front face!
 * - Zero OS emojis — uses hand-painted level medallions, pack thumbnails & action art.
 */
export default function CardStage({
  lang,
  activeCard,
  cardKind,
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
          className={`card-face card-back ${isFlipped ? 'face-hidden' : 'face-visible'}`}
          onClick={!isFlipped ? onFlip : undefined}
          onKeyDown={(e) => {
            if (!isFlipped && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              onFlip();
            }
          }}
          aria-label={uiText(lang, '翻開卡牌', 'Flip card')}
        >
          <img
            src="/art/card_back_art.webp"
            alt="Campfire Tales card back"
            className="card-back-img"
          />
          <div className="card-back-scrim" />
          {!isFlipped && (
            <span className="card-back-cta">
              {canDrawDirectly
                ? uiText(lang, '輕按翻開', 'Tap to Flip')
                : uiText(lang, '先擲骰出發', 'Roll Dice First')}
            </span>
          )}
        </div>

        {/* Face-up Tactile Parchment Card Front */}
        <article
          id="active-card-front"
          aria-hidden={!isFlipped}
          className={`card-face card-front ${isChallenge ? 'is-challenge' : ''} ${
            isFlipped ? 'face-visible' : 'face-hidden'
          }`}
        >
          {/* Illustrated Card Header Badges */}
          <div className="card-front-top">
            {isChallenge ? (
              <span className="card-chip challenge-chip">
                <TileIcon type="challenge" size={16} />
                <span>
                  {activeCard
                    ? uiText(lang, activeCard.tagZh || '小挑戰', activeCard.tagEn || 'Challenge')
                    : uiText(lang, '小挑戰', 'Challenge')}
                </span>
              </span>
            ) : (
              <span className={`card-chip ${activeCard?.level === 4 ? 'lv-4' : ''}`}>
                {levelMeta && (
                  <img
                    src={levelMeta.badge}
                    alt={`Lv.${levelMeta.level}`}
                    className="chip-art-icon"
                  />
                )}
                <span>
                  {levelMeta
                    ? `Lv.${levelMeta.level} ${uiText(lang, levelMeta.shortZh, levelMeta.shortEn)}`
                    : 'Lv.1'}
                </span>
              </span>
            )}

            <span className="card-chip">
              {isChallenge ? (
                <span>
                  {activeCard?.maxPlayers === 2
                    ? uiText(lang, '2人限定', '2P Duo')
                    : activeCard?.minPlayers >= 3
                      ? uiText(lang, '3人+', '3+ Crew')
                      : uiText(lang, '全員', 'All')}
                </span>
              ) : activeCard?.isCustom ? (
                <span>{uiText(lang, '自訂卡', 'Custom')}</span>
              ) : packMeta ? (
                <>
                  <img src={packMeta.art} alt={packMeta.nameEn} className="chip-art-icon" />
                  <span>{uiText(lang, packMeta.nameZh, packMeta.nameEn)}</span>
                </>
              ) : (
                <span>{uiText(lang, '深夜營火', 'Campfire')}</span>
              )}
            </span>
          </div>

          {/* Optional Tile Event Note */}
          {specialNote && <div className="card-event-pill">{specialNote}</div>}

          {/* Optional Reversed Player Banner */}
          {reversedToPlayer && (
            <div className="reverse-banner" id="reverse-active-banner">
              <img src={reversedMascot.image} alt={reversedToPlayer.name} />
              <span>
                {uiText(
                  lang,
                  `反彈俾 ${reversedToPlayer.name} 回答`,
                  `Reversed to ${reversedToPlayer.name}`
                )}
              </span>
            </div>
          )}

          {/* Main Question / Challenge Text */}
          {activeCard && (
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
                  {lang === 'en' ? activeCard.tipEn : activeCard.tipZh}
                </div>
              )}

              {/* Dig Deeper Contextual Follow-up */}
              {digDeeperPrompt && (
                <div className="dig-deeper-box" id="dig-deeper-reveal">
                  <div className="dig-deeper-title">
                    <img src={ACTION_ART.dig} alt="" className="chip-art-icon" />
                    <span>{uiText(lang, '追問卡', 'Dig Deeper')}</span>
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
          )}

          {/* Clean Minimal Footer */}
          <div className="card-footer-meta">
            <span>
              {activeCard?.maxPlayers === 2
                ? uiText(lang, '2人專屬', '2P Exclusive')
                : activeCard?.minPlayers >= 3
                  ? uiText(lang, '多人互動', '3+ Group')
                  : ''}
            </span>
            <span className="card-num">#{turnNumber}</span>
          </div>
        </article>
      </div>
    </section>
  );
}
