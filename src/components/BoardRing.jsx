import React from 'react';
import { getMascotById } from '../data/mascots';
import { uiText } from '../data/packs';
import {
  getFireGeometry,
  getLandscapeBoardPoint,
  getLobbySeats,
  getPortraitBoardPoint,
} from '../utils/layoutMath';
import { TILE_STYLES } from '../utils/tileStyles';
import { DIE_FACES, DIE_FLAT } from '../utils/dice';
import DiceThrow from './DiceThrow';
import CampfireFlame, { CampfireGlow } from './CampfireFlame';
import { TileGlyph } from './TileGlyph';

// Exact overlapping multi-player offsets on a non-camp tile (supports up to 9 players)
const TILE_STACK_OFFSETS = [
  [0, 0, 1],
  [-25, -7, 0.82],
  [25, -7, 0.82],
  [-14, -34, 0.74],
  [14, -34, 0.74],
  [-28, -52, 0.68],
  [28, -52, 0.68],
  [-14, -64, 0.64],
  [14, -64, 0.64],
];

/**
 * Paper-Cut Oval Campfire Board (PLAN.md §4.2, §4.4, §5 & prototype.html)
 * - Position 0: Wide clearing with red/orange paper-cut tent (all players start here)
 * - Positions 1..11: Pure icon circular tiles arranged on an oval (portrait & landscape)
 * - Center fire acts as Stoke button in Auto Warm-Up mode (hidden/static in Free Pick)
 * - Seamless Lobby -> Board transition: ground grows, tent & tiles pop clockwise,
 *   pawns hop from their exact Lobby seats into the Camp clearing even after random turn shuffle.
 */
export default function BoardRing({
  tiles,
  players,
  currentPlayerIndex,
  activeLevel,
  puff,
  isProgressive,
  hoppingPlayerId,
  landedTileIndex,
  roll = null,
  dicePlanRef,
  choosing = false,
  onPickTile,
  isCssRotated = false,
  entering,
  busy,
  isLandscape,
  metrics,
  lang,
  turnRolled,
  hasActiveCard,
  onManualStoke,
  onRoll,
  onViewCard,
  cardOpen = false,
  finale = null,
  canClose = false,
  onClose,
}) {
  const s = metrics.scale;
  const activePlayer = players[currentPlayerIndex] || players[0];
  const activeMascot = getMascotById(activePlayer?.mascotId);

  const fireGeo = getFireGeometry(metrics, isLandscape);
  const lobbySeats = getLobbySeats(players.length, metrics, isLandscape);
  const getPoint = isLandscape ? getLandscapeBoardPoint : getPortraitBoardPoint;

  // Finale: every last answer takes one notch off the fire until it is out
  const done = finale?.done || [];
  const closed = Boolean(finale?.closed);
  const left = finale ? (players.length - done.length) / players.length : 1;
  const glowScale = closed ? 0 : (0.8 + activeLevel * 0.09) * (0.4 + 0.6 * left) + puff;
  const fireScale = closed ? 0 : (0.62 + activeLevel * 0.1) * (0.3 + 0.7 * left) + puff;

  // Oval ground center & radii in base coordinate space
  const ovalCx = isLandscape ? 208 : 195;
  const ovalCy = isLandscape ? 232 : 408;

  // Camp clearing & tent box in base coordinate space
  const campBox = isLandscape
    ? { left: 132, top: 48, w: 152, h: 114 }
    : { left: 105, top: 84, w: 180, h: 136 };

  const campRingStroke = activePlayer?.position === 0 && !finale ? '#FFFFFF' : '#C98F45';

  // Tile circle diameter & glyph size
  const tileBaseW = isLandscape ? 46 : 54;
  const tileIconBase = isLandscape ? 29 : 34;

  // Stagger interval for Lobby -> Camp join hops (shorten for 7-9 players so total duration stays ~1.9s)
  const joinStepSec = players.length >= 9 ? 0.05 : players.length >= 7 ? 0.055 : 0.09;

  // Compute every player's pawn position & transition delta
  const pawnItems = players.map((player, idx) => {
    const pos = player.position;
    const peers = players
      .map((p, j) => ({ j, pos: p.position }))
      .filter((item) => item.pos === pos)
      .map((item) => item.j);

    let cx;
    let cy;
    let k = 1;
    let z = 20;

    const inTent = done.includes(player.id);
    if (inTent) {
      k = isLandscape ? 0.36 : 0.44;
      cx = isLandscape ? 208 : 195;
      cy = isLandscape ? 131 : 184;
      z = 9;
    } else if (pos === 0) {
      // Camp clearing formation: 1-4 in 1 row, 5-9 in 2 rows in front of tent (4 back + 5 front for 9P)
      const c = peers.length;
      const q = peers.indexOf(idx);
      const backCount = c > 4 ? Math.floor(c / 2) : 0;
      const row = q < backCount ? 0 : 1;
      const cnt = row ? c - backCount : backCount;
      const col = row ? q - backCount : q;

      if (isLandscape) {
        k = c >= 9 ? 0.54 : c > 4 ? 0.58 : 0.66;
        const gap = c >= 9 ? 27 : c > 4 ? 30 : 34;
        cx = 208 + (col - (cnt - 1) / 2) * gap;
        cy = row ? 156 : 126;
      } else {
        k = c >= 9 ? 0.68 : c > 4 ? 0.74 : 0.8;
        const gap = c >= 9 ? 34 : c > 4 ? 40 : 42;
        cx = 195 + (col - (cnt - 1) / 2) * gap;
        cy = row ? 212 : 172;
      }
      z = 20 + row * 10 + (idx === currentPlayerIndex ? 5 : 0);
    } else {
      // Non-camp tile: current player front-and-center, others peek cleanly from behind
      peers.sort((a, b) => Number(b === currentPlayerIndex) - Number(a === currentPlayerIndex) || a - b);
      const slot = Math.min(peers.indexOf(idx), TILE_STACK_OFFSETS.length - 1);
      const [ox, oy, ok] = TILE_STACK_OFFSETS[slot];
      const [tx, ty] = getPoint(pos);
      const offsetScale = isLandscape ? 0.78 : 1;
      const clampedX = isLandscape
        ? Math.max(30, Math.min(386, tx))
        : Math.max(34, Math.min(356, tx));
      cx = clampedX + ox * offsetScale;
      cy = ty - (isLandscape ? 5 : 7) + oy * offsetScale;
      k = ok * (isLandscape ? 0.82 : 1);
      z = 40 - slot;
    }

    const basePawnW = 60 * k;
    const w = metrics.sz(basePawnW);
    const left = metrics.x(cx - basePawnW / 2);
    const top = metrics.y(cy - basePawnW * 1.083);

    const seat = lobbySeats[player.lobbySeatIndex ?? idx] || { x: left, y: top, w };
    const dx = Math.round(seat.x - left);
    const dy = Math.round(seat.y - top);
    const ds = (seat.w / Math.max(1, w)).toFixed(2);

    const isHopping = hoppingPlayerId === player.id;
    const isTurn = idx === currentPlayerIndex && !inTent;
    const imgAnim = isHopping
      ? `${pos % 2 ? 'hopA' : 'hopB'} 0.28s ease-out`
      : isTurn && !entering
        ? 'sway 1.6s ease-in-out infinite'
        : 'none';

    return {
      player,
      inTent,
      mascot: getMascotById(player.mascotId),
      left,
      top,
      w,
      z,
      dx,
      dy,
      ds,
      joinAnim: entering
        ? `join 0.62s ${(0.42 + idx * joinStepSec).toFixed(2)}s cubic-bezier(.4,.1,.5,1) both`
        : 'none',
      imgAnim,
    };
  });

  // Landed tile name pop coordinates (clamped cleanly inside frame)
  let landedPopup = null;
  if (landedTileIndex >= 0 && tiles[landedTileIndex]) {
    const landedTile = tiles[landedTileIndex];
    const meta = TILE_STYLES[landedTile.type] || TILE_STYLES.topic;
    const [tx, ty] = getPoint(landedTileIndex);
    const popBaseW = 136;
    const minLeft = isLandscape ? 8 : 6;
    const maxLeft = isLandscape ? 416 - popBaseW : 390 - popBaseW - 6;
    const clampedBaseX = Math.max(minLeft, Math.min(maxLeft, tx - popBaseW / 2));
    const popBaseY =
      ty > (isLandscape ? 310 : 610)
        ? ty - (isLandscape ? 58 : 74)
        : ty + (isLandscape ? 28 : 34);
    landedPopup = {
      label: uiText(lang, landedTile.labelZh || meta.labelZh, landedTile.labelEn || meta.labelEn),
      left: metrics.x(clampedBaseX),
      top: metrics.y(popBaseY),
      width: metrics.sz(popBaseW),
    };
  }

  // The die waits for a throw until this turn has a card
  const showDie = !finale && !hasActiveCard && !cardOpen;
  const dockBottom = `max(16px, calc(var(--safe-bottom) + ${Math.round(metrics.oy + 18 * s)}px))`;
  const rolled = roll ? DIE_FACES[roll.face] : null;
  // 你話事: the four tiles ahead
  const stepsTo = (pos) => (pos - (activePlayer?.position || 0) + tiles.length) % tiles.length;
  const isPick = (pos) => choosing && stepsTo(pos) >= 1 && stepsTo(pos) <= 4;
  // The result pops up over the die, wherever it stopped (below it when there is no room above);
  // 你話事 speaks from the middle so it never hides a tile you could pick
  const dieEnd = roll?.path?.frames.at(-1).p;
  const dieY = dieEnd ? dieEnd[1] * s * DIE_FLAT : 0;
  const labelAbove = dieY > 190 * s;
  const rollLabelAt =
    dieEnd && rolled !== 'pick'
      ? {
          left: isLandscape
            ? `clamp(104px, ${dieEnd[0] * s}px, ${metrics.x(408) - 104}px)`
            : `clamp(118px, ${dieEnd[0] * s}px, calc(100% - 118px))`,
          top: labelAbove ? dieY - metrics.sz(66) : dieY + metrics.sz(24),
          '--up': labelAbove ? '-100%' : '0%',
        }
      : { left: metrics.x(isLandscape ? 208 : 195), top: metrics.y(isLandscape ? 226 : 470) };
  const showRollLabel = Boolean(roll?.landed) && showDie && (choosing || (!hoppingPlayerId && landedTileIndex < 0 && activePlayer && rolled !== 'pick'));

  const stokeDisabled = busy || Boolean(finale) || (activeLevel >= 4 && !canClose);
  const stokeLabel =
    activeLevel < 4
      ? uiText(lang, '加柴', 'Stoke')
      : canClose
        ? uiText(lang, '想收場？', 'Call it a night?')
        : uiText(lang, '最旺喇', 'Max Fire');

  return (
    <section
      className={`paper-board-layer ${cardOpen ? 'is-card-open' : ''} ${closed ? 'is-closed' : ''}`}
      aria-label={uiText(lang, '營火棋盤', 'Campfire board')}
    >
      {/* Flat Paper-Cut Oval Ground + Dashed Track */}
      <svg
        aria-hidden="true"
        className="board-ground-svg"
        viewBox={isLandscape ? '0 0 844 390' : '0 0 390 844'}
        style={{
          left: metrics.ox,
          top: metrics.oy,
          width: metrics.sz(metrics.baseW),
          height: metrics.sz(metrics.baseH),
          transformOrigin: `${(ovalCx / metrics.baseW) * 100}% ${(ovalCy / metrics.baseH) * 100}%`,
          animation: entering ? 'grow 0.6s cubic-bezier(.2,.8,.4,1) both' : 'none',
        }}
      >
        {isLandscape ? (
          <>
            <ellipse cx="208" cy="232" rx="194" ry="148" className="sky-fill-mid" />
            <ellipse cx="208" cy="232" rx="126" ry="86" className="sky-fill-near" />
            <ellipse
              cx="208"
              cy="232"
              rx="162"
              ry="116"
              fill="none"
              stroke="#FFE4AE"
              strokeOpacity="0.35"
              strokeWidth="3"
              strokeDasharray="3 11"
              strokeLinecap="round"
            />
          </>
        ) : (
          <>
            <ellipse cx="195" cy="408" rx="188" ry="254" className="sky-fill-mid" />
            <ellipse cx="195" cy="408" rx="118" ry="180" className="sky-fill-near" />
            <ellipse
              cx="195"
              cy="408"
              rx="148"
              ry="212"
              fill="none"
              stroke="#FFE4AE"
              strokeOpacity="0.35"
              strokeWidth="3"
              strokeDasharray="3 11"
              strokeLinecap="round"
            />
          </>
        )}
      </svg>

      {/* Center Warm Glow Halo */}
      <CampfireGlow
        variant="board"
        scale={glowScale}
        style={{
          position: 'absolute',
          left: fireGeo.boardGlow.left,
          top: fireGeo.boardGlow.top,
          width: fireGeo.boardGlow.size,
          height: fireGeo.boardGlow.size,
          transition: 'transform 0.9s cubic-bezier(.2,1.7,.4,1)',
          zIndex: 2,
        }}
      />

      {/* Center Campfire (clickable Stoke button only in Auto Warm-Up mode!) */}
      {isProgressive ? (
        <button
          id="board-stoke-btn"
          type="button"
          className="board-fire-btn"
          disabled={stokeDisabled}
          onClick={canClose ? onClose : onManualStoke}
          aria-label={
            activeLevel < 4
              ? uiText(lang, '加柴，升一級', 'Stoke fire to level up')
              : uiText(lang, '已到最旺層級', 'Fire at max warmth')
          }
          style={{
            left: fireGeo.boardFire.left,
            top: fireGeo.boardFire.top,
            width: fireGeo.boardFire.w,
          }}
        >
          <CampfireFlame
            scale={fireScale}
            width={fireGeo.boardFire.w}
            height={fireGeo.boardFire.h}
            fireTransition="transform 0.9s cubic-bezier(.2,1.9,.4,1)"
          />
          {!finale && <span
            className={`board-stoke-pill ${canClose ? 'is-close' : activeLevel >= 4 ? 'is-max' : ''}`}
            style={{
              fontSize: `${Math.max(12, Math.round((isLandscape ? 12.5 : 15) * s))}px`,
              padding: `${Math.max(3, Math.round(4 * s))}px ${Math.max(9, Math.round(12 * s))}px`,
              animation: entering ? 'pop 0.4s 0.9s both' : 'none',
            }}
          >
            {stokeLabel}
          </span>}
        </button>
      ) : (
        <div
          className="board-fire-static"
          style={{
            left: fireGeo.boardFire.left,
            top: fireGeo.boardFire.top,
            width: fireGeo.boardFire.w,
            height: fireGeo.boardFire.h,
          }}
        >
          <CampfireFlame
            scale={fireScale}
            width={fireGeo.boardFire.w}
            height={fireGeo.boardFire.h}
            fireTransition="transform 0.9s cubic-bezier(.2,1.9,.4,1)"
          />
        </div>
      )}

      {/* Position 0: Wide Camp Clearing + Red/Orange Paper-Cut Tent */}
      <div
        role="img"
        aria-label={uiText(lang, '營地', 'Camp')}
        className={`board-camp-tent ${isPick(0) ? 'is-pick' : ''}`}
        style={{
          left: metrics.x(campBox.left),
          top: metrics.y(campBox.top),
          width: metrics.sz(campBox.w),
          height: metrics.sz(campBox.h),
          animation: entering ? 'pop 0.5s 0.15s cubic-bezier(.3,.8,.4,1) both' : 'none',
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 180 136"
          width={metrics.sz(campBox.w)}
          height={metrics.sz(campBox.h)}
          style={{ display: 'block' }}
        >
          <ellipse cx="90" cy="107" rx="86" ry="27" fill="#A9743A" />
          <ellipse
            cx="90"
            cy="102"
            rx="86"
            ry="27"
            fill="#FFE4AE"
            stroke={campRingStroke}
            strokeWidth="4"
          />
          <path d="M90 12L30 98h120z" fill="#E4502F" />
          <path d="M90 12L58 98h64z" fill="#FF9A2E" />
          <path d="M90 34L72 98h36z" fill={done.length ? '#FFE08A' : '#6B3524'} className={closed ? 'tent-lamp' : ''} />
          <path
            d="M83 3l7 11 7-11"
            stroke="#6B3524"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </div>

      {/* Positions 1..11: Pure Icon Circular Paper-Cut Tiles */}
      {tiles.slice(1).map((tile, idx) => {
        const tileIndex = idx + 1;
        const [bx, by] = getPoint(tileIndex);
        const meta = TILE_STYLES[tile.type] || TILE_STYLES.topic;
        const isCurrentTile = activePlayer?.position === tileIndex;
        const tileW = metrics.sz(tileBaseW);
        const tileLabel = uiText(lang, tile.labelZh || meta.labelZh, tile.labelEn || meta.labelEn);

        return (
          <div
            key={tileIndex}
            className={`board-icon-tile ${isPick(tileIndex) ? 'is-pick' : ''}`}
            aria-label={tileLabel}
            style={{
              left: metrics.x(bx - tileBaseW / 2),
              top: metrics.y(by - tileBaseW / 2),
              width: tileW,
              height: tileW,
              background: meta.bg,
              color: meta.fg,
              boxShadow: `0 ${Math.max(3, Math.round(5 * s))}px 0 ${meta.edge}`,
              '--i': tileIndex,
              outline: isPick(tileIndex) ? '4px solid #FFF1D6' : isCurrentTile && !finale ? '4px solid #FFFFFF' : '0px solid transparent',
              animation: entering
                ? `pop 0.42s ${(0.18 + tileIndex * 0.045).toFixed(2)}s cubic-bezier(.3,.8,.4,1) both`
                : 'none',
            }}
          >
            <span className="sr-only">{tileLabel}</span>
            <TileGlyph type={tile.type} size={metrics.sz(tileIconBase)} />
          </div>
        );
      })}

      {/* Animal Pawns */}
      {pawnItems.map((item) => (
        <div
          key={item.player.id}
          className={`board-pawn-wrap ${item.inTent ? 'is-in-tent' : ''}`}
          style={{
            left: item.left,
            top: item.top,
            width: item.w,
            zIndex: item.z,
            '--dx': `${item.dx}px`,
            '--dy': `${item.dy}px`,
            '--ds': item.ds,
            animation: item.joinAnim,
          }}
        >
          <img
            src={item.mascot.image}
            alt={item.player.name}
            className="board-pawn-img"
            style={{ animation: isPick(item.player.position) ? 'pickPulse 1s ease-in-out infinite' : item.imgAnim }}
          />
        </div>
      ))}

      {/* Landed Tile Name Pop Badge */}
      {landedPopup && (
        <div
          className="board-landed-pop"
          role="status"
          aria-live="polite"
          style={{
            left: landedPopup.left,
            top: landedPopup.top,
            width: landedPopup.width,
          }}
        >
          <b
            className="board-landed-pill"
            style={{ fontSize: `${Math.max(18, Math.round((isLandscape ? 21 : 25) * s))}px` }}
          >
            {landedPopup.label}
          </b>
        </div>
      )}

      {/* 你話事: the next four tiles light up, tap one to walk there */}
      {choosing &&
        [1, 2, 3, 4].map((n) => {
          const pos = ((activePlayer?.position || 0) + n) % tiles.length;
          const [px, py] = isLandscape ? getLandscapeBoardPoint(pos) : getPortraitBoardPoint(pos);
          const w = Math.max(46, metrics.sz(isLandscape ? 50 : 62));
          return (
            <button
              key={n}
              type="button"
              className="board-pick-ring"
              style={{ left: metrics.x(px) - w / 2, top: metrics.y(py) - w / 2, width: w, height: w }}
              aria-label={uiText(lang, `行 ${n} 步，${tiles[pos].labelZh}`, `Walk ${n}: ${tiles[pos].labelEn}`)}
              onClick={() => onPickTile(n)}
            >
              <b>{n}</b>
            </button>
          );
        })}

      {showRollLabel && (
        <div
          key={`${roll.id}-${choosing}`}
          className="board-roll-label"
          role="status"
          style={rollLabelAt}
        >
          {rolled === 'pick' ? (
            <>
              {uiText(lang, '你話事', 'Your call')}
              <small>{uiText(lang, '撳邊格，就行去邊格', 'Tap the tile you want')}</small>
            </>
          ) : rolled === 'all' ? (
            <>
              {uiText(lang, '齊齊答', 'Everyone answers')}
              <small>{uiText(lang, '即刻出題，人人都要答', 'One question for the whole table')}</small>
            </>
          ) : (
            uiText(lang, `行 ${rolled} 步`, `Walk ${rolled}`)
          )}
        </div>
      )}

      {showDie && (
        <DiceThrow
          key={isLandscape ? 'l' : 'p'}
          lang={lang}
          metrics={metrics}
          isLandscape={isLandscape}
          isCssRotated={isCssRotated}
          roll={roll}
          planRef={dicePlanRef}
          stowed={landedTileIndex >= 0 || Boolean(roll?.stowed)}
          disabled={busy}
          entering={entering}
          trayBottom={dockBottom}
          onThrow={onRoll}
        />
      )}

      {/* Portrait Bottom Turn & Roll Bar (Landscape uses right-hand column dock!) */}
      {closed && (
        <div
          aria-hidden="true"
          className="tent-zzz"
          style={{ left: metrics.x(isLandscape ? 262 : 246), top: metrics.y(isLandscape ? 62 : 100), fontSize: metrics.sz(isLandscape ? 20 : 26) }}
        >
          <span>z</span>
          <span>z</span>
          <span>z</span>
        </div>
      )}
      {closed && (
        <svg
          aria-hidden="true"
          className="board-embers"
          viewBox="0 0 120 150"
          style={{
            left: fireGeo.boardFire.left,
            top: fireGeo.boardFire.top,
            width: fireGeo.boardFire.w,
            height: fireGeo.boardFire.h,
          }}
        >
          <path className="ember-smoke" d="M60 116c-14-14 12-22 0-38s10-22 2-38" fill="none" stroke="#FFF1D6" strokeWidth="7" strokeLinecap="round" />
          <path className="ember-glow" d="M40 128l12-4M60 126l14 3M50 136l18-3" stroke="#FF7A2E" strokeWidth="6" strokeLinecap="round" />
        </svg>
      )}
      {!isLandscape && !cardOpen && !closed && (
        <div
          className="board-portrait-dock"
          style={{
            left: 16,
            right: 16,
            bottom: dockBottom,
            animation: entering ? 'inUp 0.45s 0.85s cubic-bezier(.2,.9,.3,1.2) both' : 'none',
          }}
        >
          <img
            src={activeMascot.image}
            alt={activePlayer?.name || ''}
            className="board-dock-mascot"
            style={{ width: Math.max(54, Math.round(72 * s)) }}
          />
          <div className="board-dock-turn">
            <span className="board-dock-kicker">{uiText(lang, '輪到', 'Up next')}</span>
            <b
              id="current-player-name"
              className="board-dock-name"
              style={{ fontSize: `${Math.max(19, Math.round(23 * s))}px` }}
            >
              {activePlayer?.name}
            </b>
          </div>

          {turnRolled && hasActiveCard ? (
            <button
              id="reopen-card-btn"
              type="button"
              className="board-primary-btn"
              style={{
                width: Math.max(132, Math.round(150 * s)),
                height: Math.max(54, Math.round(66 * s)),
                fontSize: `${Math.max(19, Math.round(22 * s))}px`,
              }}
              onClick={onViewCard}
              disabled={busy}
            >
              {uiText(lang, '睇返張卡', 'View Card')}
            </button>
          ) : (
            finale && <button
              id="roll-dice-btn"
              type="button"
              className="board-primary-btn"
              style={{
                width: Math.max(132, Math.round(146 * s)),
                height: Math.max(54, Math.round(66 * s)),
                fontSize: `${Math.max(20, Math.round(24 * s))}px`,
              }}
              onClick={onRoll}
              disabled={busy}
            >
              {uiText(lang, '最後一題', 'Last one')}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
