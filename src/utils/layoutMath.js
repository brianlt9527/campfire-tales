/**
 * Shared Responsive Geometry for Paper-Cut Lobby, Transition, and Board Ring
 * Baseline Portrait: 390 x 844 (verbatim from docs/redesign-a/prototype.html)
 * Baseline Landscape: 844 x 390 (verbatim from PLAN.md §4.4 & storyboard.png #20)
 *
 * By computing both Lobby and Board positions from the same live container dimensions,
 * the campfire and animal pawns transition with zero visual jump across every screen size!
 */

// Exact seats in 390x844 portrait design space: [left, top, width]
export const PORTRAIT_SEATS_6 = [
  [4, 430, 112],
  [274, 430, 112],
  [50, 306, 88],
  [252, 306, 88],
  [114, 262, 72],
  [204, 262, 72],
];

export const PORTRAIT_SEATS_8 = [
  [0, 456, 94],
  [296, 456, 94],
  [10, 352, 82],
  [298, 352, 82],
  [70, 296, 70],
  [250, 296, 70],
  [122, 262, 66],
  [202, 262, 66],
];

export const PORTRAIT_SEATS_9 = [
  [6, 482, 74],
  [310, 482, 74],
  [26, 392, 68],
  [296, 392, 68],
  [6, 304, 66],
  [318, 304, 66],
  [72, 240, 60],
  [258, 240, 60],
  [164, 224, 60],
];

// Landscape lobby seats (around fire on right side of 844x390 split lobby)
export const LANDSCAPE_SEATS_6 = [
  [456, 178, 86],
  [706, 178, 86],
  [486, 98, 72],
  [688, 98, 72],
  [544, 54, 62],
  [642, 54, 62],
];

export const LANDSCAPE_SEATS_8 = [
  [446, 194, 76],
  [724, 194, 76],
  [466, 116, 66],
  [712, 116, 66],
  [514, 66, 58],
  [672, 66, 58],
  [566, 44, 54],
  [624, 44, 54],
];

export const LANDSCAPE_SEATS_9 = [
  [436, 236, 60],
  [746, 236, 60],
  [462, 160, 54],
  [726, 160, 54],
  [442, 86, 52],
  [748, 86, 52],
  [516, 40, 48],
  [678, 40, 48],
  [597, 26, 48],
];

export function getPortraitBoardPoint(index) {
  const angleDeg = index === 0 ? -90 : -54 + (index - 1) * 28.8;
  const rad = (angleDeg * Math.PI) / 180;
  return [195 + 148 * Math.cos(rad), 408 + 212 * Math.sin(rad)];
}

export function getLandscapeBoardPoint(index) {
  const angleDeg = index === 0 ? -90 : -52 + (index - 1) * 28.4;
  const rad = (angleDeg * Math.PI) / 180;
  return [208 + 162 * Math.cos(rad), 232 + 116 * Math.sin(rad)];
}

/**
 * Compute uniform scale + horizontal/vertical origin offsets so the 390x844
 * portrait art stage fits ANY phone (375x667, 390x844, 430x932) elastically
 * without clipping or scrolling, while staying 1:1 on 390x844!
 */
export function getStageMetrics(frameW, frameH, isLandscape) {
  const baseW = isLandscape ? 844 : 390;
  const baseH = isLandscape ? 390 : 844;
  const sx = frameW / baseW;
  const sy = frameH / baseH;
  const scale = Math.min(sx, sy);
  const ox = (frameW - baseW * scale) / 2;
  const oy = (frameH - baseH * scale) / 2;

  return {
    baseW,
    baseH,
    scale,
    ox,
    oy,
    x: (v) => ox + v * scale,
    y: (v) => oy + v * scale,
    sz: (v) => v * scale,
  };
}

/**
 * Compute exact Lobby seat pixel boxes in container coordinates
 */
export function getLobbySeats(playerCount, metrics, isLandscape) {
  const table = isLandscape
    ? playerCount >= 9
      ? LANDSCAPE_SEATS_9
      : playerCount > 6
        ? LANDSCAPE_SEATS_8
        : LANDSCAPE_SEATS_6
    : playerCount >= 9
      ? PORTRAIT_SEATS_9
      : playerCount > 6
        ? PORTRAIT_SEATS_8
        : PORTRAIT_SEATS_6;

  return Array.from({ length: playerCount }, (_, idx) => {
    const [bx, by, bw] = table[idx % table.length];
    return {
      index: idx,
      x: metrics.x(bx),
      y: metrics.y(by),
      w: metrics.sz(bw),
      d: 2.6 + idx * 0.35,
    };
  });
}

/**
 * Compute Lobby -> Board campfire & glow continuity transform deltas
 */
export function getFireGeometry(metrics, isLandscape) {
  if (isLandscape) {
    // Landscape lobby fire sits on the right half (center ~624, 196);
    // Landscape board fire sits in the left ellipse center (208, 224).
    const lobbyFire = {
      left: metrics.x(568),
      top: metrics.y(126),
      w: metrics.sz(112),
      h: metrics.sz(140),
    };
    const boardFire = {
      left: metrics.x(163),
      top: metrics.y(168),
      w: metrics.sz(90),
      h: metrics.sz(112.5),
    };
    const lobbyGlow = {
      left: metrics.x(514),
      top: metrics.y(96),
      size: metrics.sz(220),
    };
    const boardGlow = {
      left: metrics.x(126),
      top: metrics.y(144),
      size: metrics.sz(164),
    };
    const fireDx = boardFire.left + boardFire.w / 2 - (lobbyFire.left + lobbyFire.w / 2);
    const fireDy = boardFire.top + boardFire.h / 2 - (lobbyFire.top + lobbyFire.h / 2);
    const fireScaleRatio = boardFire.w / lobbyFire.w;
    const glowDx = boardGlow.left + boardGlow.size / 2 - (lobbyGlow.left + lobbyGlow.size / 2);
    const glowDy = boardGlow.top + boardGlow.size / 2 - (lobbyGlow.top + lobbyGlow.size / 2);
    const glowScaleRatio = boardGlow.size / lobbyGlow.size;

    return {
      lobbyFire,
      boardFire,
      lobbyGlow,
      boardGlow,
      fireDx,
      fireDy,
      fireScaleRatio,
      glowDx,
      glowDy,
      glowScaleRatio,
    };
  }

  // Portrait exact baseline from prototype.html
  const lobbyFire = {
    left: metrics.x(127),
    top: metrics.y(396),
    w: metrics.sz(136),
    h: metrics.sz(170),
  };
  const boardFire = {
    left: metrics.x(137),
    top: metrics.y(304),
    w: metrics.sz(116),
    h: metrics.sz(145),
  };
  const lobbyGlow = {
    left: metrics.x(45),
    top: metrics.y(362),
    size: metrics.sz(300),
  };
  const boardGlow = {
    left: metrics.x(85),
    top: metrics.y(280),
    size: metrics.sz(220),
  };
  const fireDx = boardFire.left + boardFire.w / 2 - (lobbyFire.left + lobbyFire.w / 2);
  const fireDy = boardFire.top + boardFire.h / 2 - (lobbyFire.top + lobbyFire.h / 2);
  const fireScaleRatio = boardFire.w / lobbyFire.w; // 0.8529
  const glowDx = boardGlow.left + boardGlow.size / 2 - (lobbyGlow.left + lobbyGlow.size / 2);
  const glowDy = boardGlow.top + boardGlow.size / 2 - (lobbyGlow.top + lobbyGlow.size / 2);
  const glowScaleRatio = boardGlow.size / lobbyGlow.size; // 0.7333

  return {
    lobbyFire,
    boardFire,
    lobbyGlow,
    boardGlow,
    fireDx,
    fireDy,
    fireScaleRatio,
    glowDx,
    glowDy,
    glowScaleRatio,
  };
}
