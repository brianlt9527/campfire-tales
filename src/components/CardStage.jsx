import React from 'react';
import { uiText } from '../data/packs';
import CampfireFlame from './CampfireFlame';

/**
 * Compute crisp adaptive question font size so even the longest 58-char Chinese
 * + 150-char English card + unfolded Dig Deeper fits cleanly on 375x667 (PLAN.md §4.3).
 */
function getAdaptiveQuestionSize({ textLen, hasDig, isLandscape, isEnglishOnly }) {
  if (isEnglishOnly) {
    if (isLandscape) {
      if (hasDig) return textLen > 105 ? 16 : 18;
      return textLen > 110 ? 19 : textLen > 75 ? 21 : 24;
    }
    if (hasDig) return textLen > 110 ? 18 : textLen > 75 ? 20 : 23;
    return textLen > 120 ? 21 : textLen > 85 ? 24 : 27;
  }

  // Chinese primary font size (min 22px in portrait per PLAN.md §4.3)
  if (isLandscape) {
    if (hasDig) {
      if (textLen > 44) return 18;
      if (textLen > 30) return 20;
      return 22;
    }
    if (textLen > 48) return 20;
    if (textLen > 34) return 22;
    return 25;
  }

  if (hasDig) {
    if (textLen > 42) return 22;
    if (textLen > 28) return 24;
    return 27;
  }
  if (textLen > 48) return 22;
  if (textLen > 36) return 25;
  if (textLen > 24) return 28;
  return 33;
}

/**
 * Paper-Cut Stacked Question Card (PLAN.md §4.3, §5 & prototype.html)
 * - Strictly upright text only (NO inverted text anywhere!)
 * - 3 flat paper stack layers (#D9432B -2.2deg, #F59A2E +1.6deg, #FFE4AE front)
 * - Motions: 'rise' | 'deal' | 'burn' | 'fly' | 'idle' (zero rotateY 3D flips!)
 * - Alternating bncA / bncB bounce animation on reverse
 * - Unfolding dark-teal Dig Deeper panel (#17404F)
 */
export default function CardStage({
  lang,
  activeCard,
  cardKind,
  specialNote,
  digDeeperPrompt,
  motion = 'idle', // 'rise' | 'deal' | 'burn' | 'fly' | 'idle'
  motionKey = 0,
  bounceCount = 0,
  riseOrigin = { fx: 0, fy: 0 },
  levelLabel = '',
  isLandscape = false,
  onCardBackClick,
}) {
  // Paper-cut Card Back (Landscape Board mode before rolling dice — PLAN.md §4.4)
  if (!activeCard) {
    return (
      <div className="paper-card-slot">
        <div className="paper-card-stack">
          <div aria-hidden="true" className="paper-card-layer is-red" />
          <div aria-hidden="true" className="paper-card-layer is-orange" />
          <button
            type="button"
            className="paper-card-back"
            onClick={onCardBackClick}
            aria-label={uiText(lang, '擲骰抽卡', 'Roll to draw a card')}
          >
            <div className="paper-card-back-inner">
              <CampfireFlame scale={0.78} width={68} height={85} />
              <span className="paper-card-back-title">
                {uiText(lang, '擲骰抽卡', 'Roll to Draw')}
              </span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  const cardAnim =
    motion === 'rise'
      ? 'rise 0.75s cubic-bezier(.3,.8,.4,1)'
      : motion === 'deal'
        ? 'deal 0.6s cubic-bezier(.2,.8,.4,1)'
        : motion === 'fly'
          ? 'fly 0.58s ease-in forwards'
          : 'none';

  const burnAnim = motion === 'burn' ? 'burn 0.85s ease-in forwards' : 'none';
  const emberAnim = motion === 'burn' ? 'burn 0.85s 0.1s ease-in both' : 'none';

  const bncAnim =
    bounceCount > 0
      ? `${bounceCount % 2 ? 'bncA' : 'bncB'} 0.8s cubic-bezier(.3,.7,.4,1)`
      : 'none';

  const isChallenge = cardKind === 'challenge';
  const hasDig = Boolean(digDeeperPrompt);
  const isEnglishOnly = lang === 'en';
  const showEnglishSub = lang === 'both' && Boolean(activeCard.en);

  const primaryText = isEnglishOnly ? activeCard.en || activeCard.zh : activeCard.zh;
  const qSize = getAdaptiveQuestionSize({
    textLen: primaryText.length,
    hasDig,
    isLandscape,
    isEnglishOnly,
  });

  const enSubSize = isLandscape
    ? hasDig || (activeCard.en?.length || 0) > 110
      ? 12.5
      : 13.5
    : hasDig || (activeCard.en?.length || 0) > 110
      ? 13.5
      : 15.5;

  // Fine text header caption (no row of pills, no #id, no pack name, no "2人專屬" per PLAN.md §4.3)
  const challengeTag = isChallenge
    ? uiText(lang, activeCard.tagZh || '小挑戰', activeCard.tagEn || 'Challenge')
    : null;
  const customTag = activeCard.isCustom ? uiText(lang, '自訂話題', 'Custom') : null;
  const topMeta = challengeTag || specialNote || customTag || (isLandscape ? levelLabel : null);
  const bottomNote =
    challengeTag && specialNote
      ? specialNote
      : isChallenge && (activeCard.tipZh || activeCard.tipEn)
        ? uiText(lang, activeCard.tipZh, activeCard.tipEn)
        : !challengeTag && specialNote && customTag
          ? customTag
          : null;

  return (
    <div className="paper-card-slot">
      <div
        key={`m-${motionKey}`}
        className="paper-card-stack"
        style={{
          '--fx': `${riseOrigin.fx}px`,
          '--fy': `${riseOrigin.fy}px`,
          animation: cardAnim,
        }}
      >
        <div
          key={`b-${bounceCount}`}
          className="paper-card-bounce-wrap"
          style={{ animation: bncAnim }}
        >
          <div aria-hidden="true" className="paper-card-layer is-red" />
          <div aria-hidden="true" className="paper-card-layer is-orange" />
          {motion === 'burn' && (
            <div
              aria-hidden="true"
              className="paper-card-layer is-ember"
              style={{ animation: emberAnim }}
            />
          )}

          <article
            className={`paper-card-face ${isLandscape ? 'is-landscape' : ''}`}
            style={{ animation: burnAnim }}
            aria-live="polite"
          >
            <div className="paper-card-scroll">
              <div className="paper-card-body">
                {topMeta && <p className="paper-card-meta-top">{topMeta}</p>}

                <h2
                  id="card-question-text"
                  className="paper-card-question"
                  style={{ fontSize: `${qSize}px` }}
                >
                  {primaryText}
                </h2>

                {showEnglishSub && (
                  <p className="paper-card-en" style={{ fontSize: `${enSubSize}px` }}>
                    {activeCard.en}
                  </p>
                )}

                {bottomNote && <p className="paper-card-meta-bottom">{bottomNote}</p>}
              </div>
            </div>

            {digDeeperPrompt && (
              <div
                key={`dig-${digDeeperPrompt.zh}`}
                className="paper-dig-fold"
              >
                <span className="paper-dig-asker">
                  {uiText(
                    lang,
                    `${digDeeperPrompt.askerName}追問`,
                    `${digDeeperPrompt.askerName} asks`
                  )}
                </span>
                <p className="paper-dig-text">
                  {lang === 'en' ? digDeeperPrompt.en : digDeeperPrompt.zh}
                </p>
                {lang === 'both' && digDeeperPrompt.en && (
                  <p className="paper-dig-en">{digDeeperPrompt.en}</p>
                )}
              </div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
