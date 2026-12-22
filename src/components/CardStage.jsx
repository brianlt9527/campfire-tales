import React, { useEffect, useRef, useState } from 'react';
import { getMascotById } from '../data/mascots';
import { ACTION_ART, getLevelMeta, getPackMeta, uiText } from '../data/packs';
import { TileIcon } from './CampIcons';

/**
 * 100% iOS Safari-Proof Two-Phase 3D Flip Card:
 * - Renders ONLY the active face in the DOM (impossible for card back to bleed mirrored!)
 * - Uses declarative CSS @keyframes for Phase 2 (cardFlipIn) so the card ALWAYS settles
 *   at flat rotateY(0deg) and can NEVER get stuck edge-on!
 * - Zero synchronous setState in useEffect (0 oxlint warnings).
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
  const [shownSide, setShownSide] = useState(isFlipped ? 'front' : 'back');
  const [phase, setPhase] = useState('idle'); // 'idle' | 'leaving' | 'entering'
  const shownSideRef = useRef(shownSide);
  const timerOutRef = useRef(null);
  const timerDoneRef = useRef(null);

  useEffect(() => {
    const targetSide = isFlipped ? 'front' : 'back';
    if (targetSide === shownSideRef.current) return;

    clearTimeout(timerOutRef.current);
    clearTimeout(timerDoneRef.current);

    // Kick off Phase 1 asynchronously so React never warns about cascading sync setState
    const startTimer = setTimeout(() => {
      setPhase('leaving');
      timerOutRef.current = setTimeout(() => {
        shownSideRef.current = targetSide;
        setShownSide(targetSide);
        setPhase('entering');
        timerDoneRef.current = setTimeout(() => {
          setPhase('idle');
        }, 240);
      }, 160);
    }, 0);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(timerOutRef.current);
      clearTimeout(timerDoneRef.current);
    };
  }, [isFlipped]);

  const levelMeta = activeCard?.level ? getLevelMeta(activeCard.level) : null;
  const packMeta = activeCard?.pack ? getPackMeta(activeCard.pack) : null;
  const reversedMascot = reversedToPlayer
    ? getMascotById(reversedToPlayer.mascotId)
    : null;

  const isChallenge = cardKind === 'challenge';

  const cardMotionClass = [
    'card-flip-stage',
    phase === 'leaving' ? 'flip-leaving' : '',
    phase === 'entering' ? 'flip-entering' : '',
    isSwapping ? 'swapping' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <section className="card-stage-wrapper" aria-live="polite">
      <div className={cardMotionClass}>
        {shownSide === 'back' ? (
          <div
            id="card-back-trigger"
            role="button"
            tabIndex={0}
            className="card-surface card-back"
            onClick={onFlip}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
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
            <span className="card-back-cta">
              {canDrawDirectly
                ? uiText(lang, '輕按翻開', 'Tap to Flip')
                : uiText(lang, '先擲骰', 'Roll First')}
            </span>
          </div>
        ) : (
          <article
            id="active-card-front"
            className={`card-surface card-front ${isChallenge ? 'is-challenge' : ''}`}
          >
            <div className="card-front-top">
              {isChallenge ? (
                <span className="card-chip challenge-chip">
                  <TileIcon type="challenge" size={15} />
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

            <div className="card-scroll-body">
              {specialNote && <div className="card-event-pill">{specialNote}</div>}

              {reversedToPlayer && (
                <div className="reverse-banner" id="reverse-active-banner">
                  <img src={reversedMascot.image} alt={reversedToPlayer.name} />
                  <span>
                    {uiText(
                      lang,
                      `反彈俾 ${reversedToPlayer.name}`,
                      `Reversed to ${reversedToPlayer.name}`
                    )}
                  </span>
                </div>
              )}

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

                  {digDeeperPrompt && (
                    <div className="dig-deeper-box" id="dig-deeper-reveal">
                      <div className="dig-deeper-title">
                        <img src={ACTION_ART.dig} alt="" className="chip-art-icon" />
                        <span>{uiText(lang, '追問', 'Dig Deeper')}</span>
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
            </div>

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
        )}
      </div>
    </section>
  );
}
