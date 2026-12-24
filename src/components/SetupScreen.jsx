import React, { useRef, useState } from 'react';
import { MAX_PLAYERS, getMascotById } from '../data/mascots';
import { TOPIC_PACKS, uiText } from '../data/packs';
import { getEligibleCards } from '../engine/deckEngine';
import CampfireFlame, { CampfireGlow } from './CampfireFlame';
import { getFireGeometry, getLobbySeats } from '../utils/layoutMath';

/**
 * Paper-Cut Lobby Screen (PLAN.md §4.1 & prototype.html)
 * Features:
 * - Layered paper-cut title + subtitle
 * - Fireside circle of 2-8 paper-cut animal campers (tap any to open Players Sheet)
 * - Unlit woodpile that bursts into flame when the matchstick strikes
 * - One-line inline setup sentence (Board/Cards, Auto/Free depth, Packs)
 * - Tactile Pointer-Events Matchstick Striker (drag right, tap, or Enter/Space;
 *   supports 90deg CSS-rotated landscape and blocks Safari back-swipe)
 */
export default function SetupScreen({
  lang,
  isLandscape,
  isCssRotated,
  metrics,
  gameMode,
  progressionMode,
  selectedLevels,
  selectedPacks,
  players,
  customCards,
  lit,
  puff,
  leaving,
  matchPhase, // 'idle' | 'burn' | 'toss' | 'gone'
  activeLevel,
  onToggleMode,
  onOpenDepthSheet,
  onOpenPlayersSheet,
  onAddPlayer,
  onOpenPacksSheet,
  onStrikeStart,
  savedGame = null,
  onResume,
}) {
  const [dragMx, setDragMx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const activePointerIdRef = useRef(null);
  const startCoordRef = useRef(0);
  const stripLenRef = useRef(350);
  const movedRef = useRef(false);
  const struckDuringDragRef = useRef(false);

  const totalEligible = getEligibleCards({
    selectedPacks,
    playerCount: players.length,
    levelFilter: 'all',
    customCards,
  }).length;

  const isDisabled = selectedPacks.length === 0 || totalEligible === 0;
  const isBusy = matchPhase !== 'idle' || lit || leaving;

  // Pack display text per PLAN.md §4.1
  let packLabel;
  if (selectedPacks.length === TOPIC_PACKS.length) {
    packLabel = uiText(lang, '全部 5 包', 'All 5 Packs');
  } else if (selectedPacks.length === 1) {
    const pk = TOPIC_PACKS.find((p) => p.id === selectedPacks[0]);
    packLabel = pk ? uiText(lang, pk.nameZh, pk.nameEn) : uiText(lang, '1 包', '1 Pack');
  } else {
    packLabel = uiText(lang, `${selectedPacks.length} 包`, `${selectedPacks.length} Packs`);
  }

  const modeLabel =
    gameMode === 'board'
      ? uiText(lang, '棋盤', 'Board')
      : uiText(lang, '純抽卡', 'Cards');

  let paceLabel;
  if (progressionMode === 'progressive') {
    paceLabel = uiText(lang, '慢慢變深', 'Auto Warm-Up');
  } else if (!selectedLevels || selectedLevels.length >= 4) {
    paceLabel = uiText(lang, '隨機深淺', 'Mixed');
  } else if (selectedLevels.length === 1) {
    const lvNum = selectedLevels[0];
    paceLabel = uiText(lang, `第 ${lvNum} 層`, `Lv.${lvNum}`);
  } else {
    paceLabel = `Lv.${selectedLevels.join('+')}`;
  }

  // Seat & fire geometry in live container coordinates
  const seats = getLobbySeats(players.length, metrics, isLandscape);
  const fireGeo = getFireGeometry(metrics, isLandscape);
  const s = metrics.scale;

  const glowScale = lit ? 0.8 + activeLevel * 0.09 + puff : 0;
  const fireScale = lit ? 0.62 + activeLevel * 0.1 + puff : 0;

  // Matchstick toss vector from striker button toward the woodpile
  const effectiveMx = matchPhase === 'burn' || matchPhase === 'toss' ? 224 : dragMx;
  const strikerWidth = isLandscape ? metrics.sz(356) : metrics.sz(350);
  const mxPx = (effectiveMx / 350) * strikerWidth;
  const rub = isDragging && dragMx > 14;
  const burnM = matchPhase === 'burn' || matchPhase === 'toss';
  const showStreak = isDragging || matchPhase === 'burn';

  const tossVars = isLandscape
    ? {
        '--mx': `${mxPx}px`,
        '--tx1': `${metrics.sz(360)}px`,
        '--ty1': `${metrics.sz(-190)}px`,
        '--tx2': `${metrics.sz(545)}px`,
        '--ty2': `${metrics.sz(-110)}px`,
      }
    : {
        '--mx': `${mxPx}px`,
        '--tx1': `${metrics.sz(170)}px`,
        '--ty1': `${metrics.sz(-330)}px`,
        '--tx2': `${metrics.sz(97)}px`,
        '--ty2': `${metrics.sz(-222)}px`,
      };

  const triggerStrike = () => {
    if (isDisabled || isBusy) return;
    setIsDragging(false);
    setDragMx(0);
    activePointerIdRef.current = null;
    onStrikeStart();
  };

  const handlePointerDown = (e) => {
    if (isDisabled || isBusy) return;
    // Track only the first finger / primary pointer
    if (activePointerIdRef.current !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;

    activePointerIdRef.current = e.pointerId;
    movedRef.current = false;
    struckDuringDragRef.current = false;

    const rect = e.currentTarget.getBoundingClientRect();
    // When CSS-rotated 90deg clockwise, local +X points along screen +Y
    stripLenRef.current = Math.max(120, isCssRotated ? rect.height : rect.width);
    startCoordRef.current = isCssRotated ? e.clientY : e.clientX;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointer events in tests may not support capture
    }
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    if (!isDragging || isBusy) return;

    const currentCoord = isCssRotated ? e.clientY : e.clientX;
    const rawDelta = currentCoord - startCoordRef.current;
    const normDelta = (rawDelta / stripLenRef.current) * 350;

    if (Math.abs(normDelta) > 6) {
      movedRef.current = true;
    }

    if (normDelta > 150) {
      struckDuringDragRef.current = true;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
      triggerStrike();
      return;
    }

    setDragMx(Math.max(0, Math.min(224, normDelta)));
  };

  const handlePointerEnd = (e) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;
    if (isDragging) {
      setIsDragging(false);
      setDragMx(0);
    }
  };

  const handleStrikerClick = () => {
    if (isDisabled || isBusy) return;
    if (struckDuringDragRef.current) {
      struckDuringDragRef.current = false;
      movedRef.current = false;
      return;
    }
    if (!movedRef.current) {
      triggerStrike();
    }
    movedRef.current = false;
  };

  const handleAddBtnClick = () => {
    if (isBusy) return;
    if (players.length < MAX_PLAYERS) {
      onAddPlayer();
    } else {
      onOpenPlayersSheet();
    }
  };

  const matchLabel = isDisabled
    ? uiText(lang, '未有卡可以抽', 'No cards available')
    : matchPhase === 'idle'
      ? uiText(lang, '向右擦火柴開局', 'Strike match to start')
      : uiText(lang, '著火喇', 'Fire lit!');

  // Fire & glow transforms when transitioning out to Board or Pure Cards
  const fireTransform = leaving
    ? gameMode === 'board'
      ? `translate(${fireGeo.fireDx}px, ${fireGeo.fireDy}px) scale(${fireGeo.fireScaleRatio})`
      : 'scale(0.15)'
    : 'none';

  const fireOpacity = leaving && gameMode === 'cards' ? 0 : 1;

  const glowTransform = leaving
    ? gameMode === 'board'
      ? `translate(${fireGeo.glowDx}px, ${fireGeo.glowDy}px) scale(${fireGeo.glowScaleRatio * (0.8 + activeLevel * 0.09)})`
      : 'scale(0)'
    : `scale(${glowScale})`;

  const dimFilter = lit ? 'brightness(1)' : 'brightness(0.62)';

  return (
    <main
      className={`paper-lobby ${isLandscape ? 'is-landscape' : 'is-portrait'} ${
        leaving ? 'is-leaving' : ''
      }`}
    >
      {savedGame && !isBusy && (
        <button
          id="resume-game-btn"
          type="button"
          className="resume-ticket"
          style={
            isLandscape
              ? { left: metrics.x(28), top: metrics.y(240), width: strikerWidth, height: 40 }
              : undefined
          }
          onClick={onResume}
        >
          <span className="resume-faces" aria-hidden="true">
            {savedGame.players.slice(0, 3).map((p) => (
              <img key={p.id} src={getMascotById(p.mascotId).image} alt="" />
            ))}
          </span>
          <b>{uiText(lang, '繼續頭先嗰局', 'Resume last game')}</b>
          <span>{uiText(lang, `傾咗 ${savedGame.answered} 題`, `${savedGame.answered} done`)}</span>
        </button>
      )}

      {/* Title & Subtitle */}
      <div
        className={`lobby-header ${leaving ? 'is-leaving-up' : ''}`}
        style={
          isLandscape
            ? {
                left: metrics.x(28),
                top: metrics.y(22),
              }
            : {
                left: metrics.x(24),
                top: savedGame ? Math.max(64, metrics.y(54)) : metrics.y(54),
              }
        }
      >
        <h1
          className="lobby-title"
          style={{
            fontSize: `${Math.round((isLandscape ? (lang === 'en' ? 40 : 48) : lang === 'en' ? 48 : 62) * s)}px`,
          }}
        >
          {lang === 'en' ? (
            <>
              Campfire
              <br />
              Tales
            </>
          ) : (
            <>
              深夜
              <br />
              營火會
            </>
          )}
        </h1>
        <p
          className="lobby-subtitle"
          style={{
            fontSize: `${Math.max(13, Math.round((isLandscape ? 14.5 : 17) * s))}px`,
            marginTop: `${Math.round((isLandscape ? 6 : 12) * s)}px`,
          }}
        >
          {uiText(
            lang,
            '一部電話放中間，圍埋傾偈',
            'One phone in the middle, talk around the fire'
          )}
        </p>
      </div>

      {/* Warm Campfire Halo */}
      <CampfireGlow
        variant="lobby"
        scale={glowScale}
        style={{
          position: 'absolute',
          left: fireGeo.lobbyGlow.left,
          top: fireGeo.lobbyGlow.top,
          width: fireGeo.lobbyGlow.size,
          height: fireGeo.lobbyGlow.size,
          transform: glowTransform,
          transition: leaving
            ? 'transform 0.5s cubic-bezier(.5,0,.3,1), opacity 0.45s'
            : 'transform 1.1s cubic-bezier(.2,1.5,.4,1)',
          opacity: leaving && gameMode === 'cards' ? 0 : 1,
          zIndex: 1,
        }}
      />

      {/* Fireside Animal Campers (back-to-front so front row overlaps cleanly) */}
      {[...seats].reverse().map((seat) => {
        const player = players[seat.index];
        if (!player) return null;
        const mascot = getMascotById(player.mascotId);
        return (
          <button
            key={player.id}
            type="button"
            className="lobby-seat-btn"
            onClick={() => !isBusy && onOpenPlayersSheet()}
            aria-label={uiText(
              lang,
              `編輯玩家 ${player.name}`,
              `Edit player ${player.name}`
            )}
            style={{
              left: seat.x,
              top: seat.y,
              width: seat.w,
              filter: dimFilter,
            }}
          >
            <img
              src={mascot.image}
              alt={player.name}
              className="lobby-seat-img"
              style={{ animationDuration: `${seat.d}s` }}
            />
            <span
              className="lobby-seat-tag"
              style={{
                opacity: leaving ? 0 : 1,
                fontSize: `${Math.max(11, Math.round(14 * s))}px`,
                padding: `${Math.max(2, Math.round(3 * s))}px ${Math.max(7, Math.round(10 * s))}px`,
                top: `${Math.round(-8 * s)}px`,
              }}
            >
              {player.name}
            </span>
          </button>
        );
      })}

      {/* Center Paper-Cut Fire & Crossed Woodpile */}
      <div
        className="lobby-fire-wrap"
        style={{
          left: fireGeo.lobbyFire.left,
          top: fireGeo.lobbyFire.top,
          width: fireGeo.lobbyFire.w,
          height: fireGeo.lobbyFire.h,
          transform: fireTransform,
          opacity: fireOpacity,
          transition: 'transform 0.5s cubic-bezier(.5,0,.3,1), opacity 0.45s',
        }}
      >
        <CampfireFlame
          scale={fireScale}
          width={fireGeo.lobbyFire.w}
          height={fireGeo.lobbyFire.h}
        />
      </div>

      {/* Add Camper Button */}
      <button
        id="lobby-add-player-btn"
        type="button"
        className={`lobby-add-btn ${leaving ? 'is-fading-out' : ''}`}
        onClick={handleAddBtnClick}
        style={
          isLandscape
            ? {
                left: metrics.x(570),
                top: metrics.y(286),
                width: Math.max(96, metrics.sz(108)),
                height: Math.max(44, metrics.sz(44)),
                fontSize: `${Math.max(13, Math.round(15 * s))}px`,
              }
            : {
                left: metrics.x(195) - Math.max(108, metrics.sz(108)) / 2,
                top: metrics.y(564),
                width: Math.max(108, metrics.sz(108)),
                height: Math.max(44, metrics.sz(44)),
                fontSize: `${Math.max(14, Math.round(16 * s))}px`,
              }
        }
      >
        {players.length < MAX_PLAYERS
          ? uiText(lang, '加多位', '+ Camper')
          : uiText(lang, `${MAX_PLAYERS} 位玩家`, `${MAX_PLAYERS} Campers`)}
      </button>

      {/* One-Line Interactive Setup Sentence (PLAN.md §4.1) */}
      <div
        className={`lobby-sentence ${leaving ? 'is-leaving-down' : ''}`}
        style={
          isLandscape
            ? {
                left: metrics.x(28),
                top: metrics.y(152),
                width: metrics.sz(390),
                alignItems: 'flex-start',
                fontSize: `${Math.max(14, Math.round(17.5 * s))}px`,
              }
            : {
                left: 12,
                right: 12,
                top: Math.round(metrics.y(564) + Math.max(44, metrics.sz(44)) + Math.round(2 * s)),
                alignItems: 'center',
                fontSize: `${Math.max(15.5, Math.round(21 * s))}px`,
              }
        }
      >
        {lang === 'en' ? (
          <>
            <span className="lobby-sentence-line">
              Play
              <button
                id="lobby-mode-btn"
                type="button"
                className="lobby-inline-btn"
                onClick={onToggleMode}
                disabled={isBusy}
              >
                {modeLabel}
              </button>
              , depth
              <button
                id="lobby-pace-btn"
                type="button"
                className="lobby-inline-btn"
                onClick={onOpenDepthSheet}
                disabled={isBusy}
              >
                {paceLabel}
              </button>
            </span>
            <span className="lobby-sentence-line">
              drawing from
              <button
                id="lobby-pack-btn"
                type="button"
                className="lobby-inline-btn"
                onClick={onOpenPacksSheet}
                disabled={isBusy}
              >
                {packLabel}
              </button>
            </span>
          </>
        ) : (
          <>
            <span className="lobby-sentence-line">
              今晚玩
              <button
                id="lobby-mode-btn"
                type="button"
                className="lobby-inline-btn"
                onClick={onToggleMode}
                disabled={isBusy}
              >
                {modeLabel}
              </button>
              ，話題
              <button
                id="lobby-pace-btn"
                type="button"
                className="lobby-inline-btn"
                onClick={onOpenDepthSheet}
                disabled={isBusy}
              >
                {paceLabel}
              </button>
            </span>
            <span className="lobby-sentence-line">
              卡由
              <button
                id="lobby-pack-btn"
                type="button"
                className="lobby-inline-btn"
                onClick={onOpenPacksSheet}
                disabled={isBusy}
              >
                {packLabel}
              </button>
              入面抽
            </span>
          </>
        )}
      </div>

      {/* Matchstick Striker Button (PLAN.md §4.1) */}
      <button
        id="start-campfire-btn"
        type="button"
        className={`match-striker-btn ${leaving ? 'is-leaving-down' : ''} ${isDisabled ? 'is-disabled' : ''}`}
        aria-label={uiText(lang, '擦火柴開始', 'Strike match to start')}
        disabled={isDisabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={handleStrikerClick}
        style={
          isLandscape
            ? {
                left: metrics.x(28),
                bottom: Math.max(14, metrics.oy + metrics.sz(24)),
                width: strikerWidth,
                height: Math.max(66, metrics.sz(80)),
              }
            : {
                left: metrics.x(20),
                bottom: `max(8px, calc(var(--safe-bottom) + ${Math.round(metrics.oy + 12 * s)}px))`,
                width: strikerWidth,
                height: Math.min(90, Math.max(62, Math.round(86 * s))),
              }
        }
      >
        {/* Amber friction streak */}
        <span
          aria-hidden="true"
          className="match-streak"
          style={{
            left: metrics.sz(96),
            top: metrics.sz(26),
            width: Math.max(0, mxPx),
            opacity: showStreak ? 0.9 : 0,
          }}
        />

        {/* Striker Prompt Label */}
        <span className="match-label-wrap">
          <b
            className="match-label-pill"
            style={{
              fontSize: `${Math.max(17, Math.round((isLandscape ? 19 : 23) * s))}px`,
            }}
          >
            {matchLabel}
          </b>
        </span>

        {/* Paper-Cut Matchstick + Sparks + Ignited Flame */}
        <span
          aria-hidden="true"
          className={`match-stick-wrap ${matchPhase === 'toss' ? 'is-tossing' : ''}`}
          style={{
            ...tossVars,
            left: metrics.sz(14),
            top: metrics.sz(8),
            width: metrics.sz(96),
            height: metrics.sz(40),
            transform: matchPhase === 'toss' ? undefined : `translateX(${mxPx}px)`,
            transition: isDragging ? 'none' : 'transform 0.22s ease-out',
            opacity: matchPhase === 'gone' ? 0 : 1,
          }}
        >
          <svg
            viewBox="0 0 96 40"
            width={metrics.sz(96)}
            height={metrics.sz(40)}
            style={{ display: 'block', overflow: 'visible' }}
          >
            <g style={{ transformOrigin: '82px 20px', transform: 'rotate(-8deg)' }}>
              <rect x="0" y="17" width="74" height="7" rx="1.5" fill="#FFE4AE" />
              <rect x="0" y="21.5" width="74" height="2.5" fill="#D9A860" />
              <ellipse cx="80" cy="20.5" rx="11" ry="8" fill="#D9432B" />
            </g>

            {rub && (
              <g
                stroke="#FFD98A"
                strokeWidth="3.5"
                strokeLinecap="round"
                style={{
                  transformOrigin: '84px 20px',
                  animation: 'flick 0.18s linear infinite',
                }}
              >
                <path d="M90 10l7-9" />
                <path d="M95 18l11-3" />
                <path d="M91 28l8 6" />
              </g>
            )}

            {burnM && (
              <g
                style={{
                  transformOrigin: '82px 24px',
                  animation: 'flick 0.35s ease-in-out infinite',
                }}
              >
                <path
                  d="M82-24c4 13 17 19 16 32-1 11-8 17-16 17s-16-6-16-17c0-9 8-13 9-22 4 3 5 5 5 8 3-5 3-10 2-18z"
                  fill="#E4502F"
                />
                <path
                  d="M82-4c3 8 9 11 9 18 0 7-4 10-9 10s-9-3-9-10c0-7 7-10 9-18z"
                  fill="#FFE9A8"
                />
              </g>
            )}
          </svg>
        </span>
      </button>
    </main>
  );
}
