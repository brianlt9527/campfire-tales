import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { uiText } from '../data/packs';
import { getMascotById } from '../data/mascots';
import CampfireFlame from './CampfireFlame';
import LevelMark from './LevelMark';
import { CHALLENGE_PAPER, CLOSING_PAPER, LEVEL_PAPER } from '../utils/levelPaper';

/**
 * Reading sizes. The Chinese stays small enough to take in at a glance (about 9 characters a line)
 * and the English follows it at 63%; both shrink together only when a long card needs the room.
 */
const FIT = {
  portrait: { max: 32, min: 18, enMin: 13 },
  landscape: { max: 27, min: 15, enMin: 12 },
};
const EN_RATIO = 0.63;

/**
 * Paper-Cut Stacked Question Card (PLAN.md §4.3, §5 & prototype.html)
 * - Strictly upright text only (NO inverted text anywhere!)
 * - 3 flat paper stack layers (#D9432B -2.2deg, #F59A2E +1.6deg, #FFE4AE front)
 * - Motions: 'rise' | 'deal' | 'burn' | 'fly' | 'idle' (zero rotateY 3D flips!)
 * - Alternating bncA / bncB bounce animation ONLY while isBouncing is true (never replays on burn/deal/fly)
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
  isBouncing = false,
  riseOrigin = { fx: 0, fy: 0 },
  currentPlayerName = '',
  isLandscape = false,
  onCardBackClick,
}) {
  const scrollRef = useRef(null);
  const questionRef = useRef(null);
  const enRef = useRef(null);
  const [canScrollMore, setCanScrollMore] = useState(false);

  const checkScrollOverflow = useCallback(() => {
    const el = scrollRef.current;
    if (!el) {
      setCanScrollMore(false);
      return;
    }
    const remaining = el.scrollHeight - el.clientHeight - el.scrollTop;
    setCanScrollMore(remaining > 6);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return undefined;
    el.scrollTop = 0;
    const raf = requestAnimationFrame(checkScrollOverflow);
    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(checkScrollOverflow);
      ro.observe(el);
    }
    return () => {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
    };
  }, [activeCard?.id, digDeeperPrompt?.zh, lang, isLandscape, checkScrollOverflow]);

  // Fill the card: use the largest question size that still fits without scrolling
  useLayoutEffect(() => {
    const el = scrollRef.current;
    const q = questionRef.current;
    if (!el || !q) return undefined;
    const fit = () => {
      const { max, min, enMin } = FIT[isLandscape ? 'landscape' : 'portrait'];
      let size = lang === 'en' ? max - 4 : max;
      const apply = () => {
        q.style.fontSize = `${size}px`;
        if (enRef.current) enRef.current.style.fontSize = `${Math.max(enMin, Math.round(size * EN_RATIO * 2) / 2)}px`;
      };
      apply();
      while (size > min && (el.scrollHeight > el.clientHeight || q.scrollWidth > q.clientWidth)) {
        size -= 1;
        apply();
      }
      checkScrollOverflow();
    };
    fit();
    let ro;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(fit);
      ro.observe(el);
    }
    let live = true;
    document.fonts?.ready.then(() => live && fit());
    return () => {
      live = false;
      if (ro) ro.disconnect();
    };
    // motionKey / bounceCount remount the question node, so it must be fitted again
  }, [activeCard?.id, activeCard?.zh, digDeeperPrompt?.zh, lang, isLandscape, motionKey, bounceCount, checkScrollOverflow]);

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
              {currentPlayerName && (
                <span className="paper-card-back-turn" id="landscape-current-player">
                  {uiText(lang, `輪到 ${currentPlayerName}`, `${currentPlayerName}'s turn`)}
                </span>
              )}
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

  // Bounce animation ONLY runs while isBouncing is active — never replays on subsequent burn/deal/fly!
  const bncAnim =
    isBouncing && bounceCount > 0
      ? `${bounceCount % 2 ? 'bncA' : 'bncB'} 0.8s cubic-bezier(.3,.7,.4,1)`
      : 'none';

  const isChallenge = cardKind === 'challenge';
  const hasDig = Boolean(digDeeperPrompt);
  const isEnglishOnly = lang === 'en';
  // On landscape when Dig Deeper is open, hide secondary English first to keep the Chinese question spacious
  const showEnglishSub =
    lang === 'both' && Boolean(activeCard.en) && !(isLandscape && hasDig);
  const showDigEn = lang === 'both' && Boolean(digDeeperPrompt?.en) && !isLandscape;

  const primaryText = isEnglishOnly ? activeCard.en || activeCard.zh : activeCard.zh;

  // Fine text header caption (no row of pills, no #id, no pack name, no "2人專屬" per PLAN.md §4.3)
  const challengeTag = isChallenge
    ? uiText(lang, activeCard.tagZh || '小挑戰', activeCard.tagEn || 'Challenge')
    : null;
  const customTag = activeCard.isCustom ? uiText(lang, '自訂話題', 'Custom') : null;
  const isClosing = cardKind === 'closing';
  const paper = isClosing ? CLOSING_PAPER : isChallenge ? CHALLENGE_PAPER : LEVEL_PAPER[activeCard.level] || LEVEL_PAPER[1];
  const markNote = specialNote || customTag;
  const bottomNote =
    isChallenge && (activeCard.tipZh || activeCard.tipEn)
        ? uiText(lang, activeCard.tipZh, activeCard.tipEn)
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
          <div aria-hidden="true" className="paper-card-layer is-red" style={{ background: paper.sheetA }} />
          <div aria-hidden="true" className="paper-card-layer is-orange" style={{ background: paper.sheetB }} />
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
            <LevelMark lang={lang} level={activeCard.level || 1} closing={isClosing} challengeTag={challengeTag} note={markNote} compact={isLandscape} />
            <div className="paper-card-scroll-wrap">
              <div
                ref={scrollRef}
                className={`paper-card-scroll ${canScrollMore ? 'is-scrollable' : ''}`}
                onScroll={checkScrollOverflow}
              >
                <div className="paper-card-body">
                  <h2
                    ref={questionRef}
                    id="card-question-text"
                    className="paper-card-question"
                    lang={isEnglishOnly ? 'en' : undefined}
                  >
                    {primaryText}
                  </h2>

                  {showEnglishSub && (
                    <p
                      ref={enRef}
                      className="paper-card-en"
                      lang="en"
                    >
                      {activeCard.en}
                    </p>
                  )}

                  {bottomNote && (
                    <p
                      className="paper-card-meta-bottom"
                      lang={isEnglishOnly ? 'en' : undefined}
                    >
                      {bottomNote}
                    </p>
                  )}
                </div>
              </div>

              {canScrollMore && (
                <div className="paper-card-scroll-fade" aria-hidden="true">
                  <span className="paper-card-scroll-cue">
                    {uiText(lang, '往下捲', 'Scroll')}
                  </span>
                </div>
              )}
            </div>

            {digDeeperPrompt && (
              <div key={`dig-${digDeeperPrompt.zh}`} className="paper-dig-fold">
                <img className="paper-dig-face" src={getMascotById(digDeeperPrompt.askerMascotId).image} alt="" />
                <div>
                  <span className="paper-dig-asker">
                    {uiText(
                      lang,
                      `${digDeeperPrompt.askerName}追問`,
                      `${digDeeperPrompt.askerName} asks`
                    )}
                  </span>
                  <p
                    className="paper-dig-text"
                    lang={isEnglishOnly ? 'en' : undefined}
                  >
                    {lang === 'en' ? digDeeperPrompt.en : digDeeperPrompt.zh}
                  </p>
                  {showDigEn && (
                    <p className="paper-dig-en" lang="en">{digDeeperPrompt.en}</p>
                  )}
                </div>
              </div>
            )}
          </article>
        </div>
      </div>
    </div>
  );
}
