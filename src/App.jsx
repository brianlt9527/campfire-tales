import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MASCOTS, getMascotById } from './data/mascots';
import { TOPIC_PACKS, getLevelMeta, uiText } from './data/packs';
import {
  clearSeenHistory,
  drawSmartCard,
  drawSmartChallenge,
  generateProceduralBoard,
  getEligibleCards,
  loadCustomCards,
  pickRandomDigDeeper,
  saveCustomCards,
} from './engine/deckEngine';
import { soundEngine } from './engine/soundEngine';
import {
  getLandscapeBoardPoint,
  getPortraitBoardPoint,
  getStageMetrics,
} from './utils/layoutMath';
import AmbientSky from './components/AmbientSky';
import SetupScreen from './components/SetupScreen';
import SettingsSheet from './components/SettingsSheet';
import BoardRing from './components/BoardRing';
import CardStage from './components/CardStage';
import { OthersDigRow, ResponderActionsRow } from './components/ActionBar';
import CustomCardModal from './components/CustomCardModal';
import { BackArrowIcon, CloseIcon, SettingsIcon } from './components/TileGlyph';

function makeHand() {
  return { pass: 1, dig: 2, reverse: 1 };
}

function makeDefaultPlayers(count = 4) {
  return Array.from({ length: count }, (_, idx) => {
    const mascot = MASCOTS[idx % MASCOTS.length];
    return {
      id: `p-${idx + 1}`,
      name: mascot.defaultPlayerZh,
      mascotId: mascot.id,
      position: 0,
      hand: makeHand(),
    };
  });
}

function warmthToLevel(warmth) {
  if (warmth >= 9) return 4;
  if (warmth >= 6) return 3;
  if (warmth >= 3) return 2;
  return 1;
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function App() {
  const [lang, setLang] = useState('both'); // 'zh' | 'both' | 'en'
  const [soundOn, setSoundOn] = useState(true);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [swReady, setSwReady] = useState(false);

  // Viewport & Live Frame Size (for exact elastic coordinate continuity)
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 390,
    h: typeof window !== 'undefined' ? window.innerHeight : 844,
  }));
  const [forceLandscape, setForceLandscape] = useState(false);
  const frameRef = useRef(null);
  const [frameSize, setFrameSize] = useState({ w: 390, h: 844 });

  // Lobby & Sheets State
  const [screen, setScreen] = useState('setup'); // 'setup' | 'play'
  const [gameMode, setGameMode] = useState('board'); // 'board' | 'cards'
  const [progressionMode, setProgressionMode] = useState('progressive'); // 'progressive' | 'free'
  const [selectedPacks, setSelectedPacks] = useState(() => TOPIC_PACKS.map((p) => p.id));
  const [players, setPlayers] = useState(() => makeDefaultPlayers(4));
  const [customCards, setCustomCards] = useState(() => loadCustomCards());
  const [openSheet, setOpenSheet] = useState(null); // null | 'settings' | 'players' | 'packs' | 'custom' | 'reverse'

  // Ignition & Transition Animation State
  const [matchPhase, setMatchPhase] = useState('idle'); // 'idle' | 'burn' | 'toss' | 'gone'
  const [lit, setLit] = useState(false);
  const [puff, setPuff] = useState(0);
  const [leavingLobby, setLeavingLobby] = useState(false);
  const [enteringPlay, setEnteringPlay] = useState(false);
  const [busy, setBusy] = useState(false);

  // Active Game State
  const [boardTiles, setBoardTiles] = useState(() => generateProceduralBoard());
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [warmthPoints, setWarmthPoints] = useState(0);
  const [levelFilter, setLevelFilter] = useState(1); // 1 | 2 | 3 | 4 | 'mixed'

  const [diceValue, setDiceValue] = useState(1);
  const [showDie, setShowDie] = useState(false);
  const [landedTileIndex, setLandedTileIndex] = useState(-1);
  const [isRolling, setIsRolling] = useState(false);
  const [hoppingPlayerId, setHoppingPlayerId] = useState(null);
  const [turnRolled, setTurnRolled] = useState(false);
  const [showBoardCardView, setShowBoardCardView] = useState(false);

  // Card & Card-Animation State
  const [activeCard, setActiveCard] = useState(null);
  const [cardKind, setCardKind] = useState('topic'); // 'topic' | 'challenge'
  const [cardMotion, setCardMotion] = useState('idle'); // 'rise' | 'deal' | 'burn' | 'fly' | 'idle'
  const [motionKey, setMotionKey] = useState(0);
  const [riseOrigin, setRiseOrigin] = useState({ fx: 0, fy: 0 });
  const [specialNote, setSpecialNote] = useState(null);
  const [digDeeperPrompt, setDigDeeperPrompt] = useState(null); // { zh, en, askerId, askerName }

  // Reverse / Bounce Animation State
  const [reversedToPlayerId, setReversedToPlayerId] = useState(null);
  const [previousResponderId, setPreviousResponderId] = useState(null);
  const [bounceCount, setBounceCount] = useState(0);
  const [leaping, setLeaping] = useState(false);

  const [sessionDrawnIds, setSessionDrawnIds] = useState([]);
  const [sessionChallengeIds, setSessionChallengeIds] = useState([]);
  const [lastPack, setLastPack] = useState(null);

  const [toast, setToast] = useState(null);

  // Single timer manager ref (PLAN.md §5: clear all timers on home/mode/unmount)
  const timersRef = useRef([]);
  const toastTimerRef = useRef(null);

  const after = useCallback((ms, fn) => {
    const id = setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const triggerPuff = useCallback(() => {
    setPuff(0.28);
    after(420, () => setPuff(0));
  }, [after]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2200);
  }, []);

  useEffect(() => {
    soundEngine.setEnabled(soundOn);
  }, [soundOn]);

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    const handleResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      clearAllTimers();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [clearAllTimers]);

  // Escape closes any open sheet (PLAN.md §7)
  useEffect(() => {
    if (!openSheet) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenSheet(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openSheet]);

  const isPhysicalLandscape = viewport.w > viewport.h && viewport.w >= 560;
  const isLandscape = isPhysicalLandscape || forceLandscape;
  const isCssRotated = !isPhysicalLandscape && forceLandscape;

  // Observe logical (pre-transform) box dimensions of .app-frame
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth || (isCssRotated ? window.innerHeight : window.innerWidth);
      const h = el.clientHeight || (isCssRotated ? window.innerWidth : window.innerHeight);
      setFrameSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(measure);
      ro.observe(el);
      return () => ro.disconnect();
    }
    return undefined;
  }, [isLandscape, isCssRotated, viewport]);

  const metrics = useMemo(
    () => getStageMetrics(frameSize.w, frameSize.h, isLandscape),
    [frameSize.w, frameSize.h, isLandscape]
  );

  const isProgressiveBoard = gameMode === 'board' && progressionMode === 'progressive';

  const activeLevel = useMemo(() => {
    if (screen === 'play' && activeCard?.level && (showBoardCardView || gameMode === 'cards' || isLandscape)) {
      return activeCard.level;
    }
    if (isProgressiveBoard) return warmthToLevel(warmthPoints);
    if (levelFilter === 'mixed') return 2;
    return Number(levelFilter) || 1;
  }, [
    screen,
    activeCard,
    showBoardCardView,
    gameMode,
    isLandscape,
    isProgressiveBoard,
    warmthPoints,
    levelFilter,
  ]);

  const themeLevel = screen === 'setup' && !lit ? 0 : activeLevel;
  const currentPlayer = players[currentPlayerIndex] || players[0];
  const activeResponder =
    (reversedToPlayerId && players.find((p) => p.id === reversedToPlayerId)) || currentPlayer;
  const activeResponderId = activeResponder?.id;
  const previousResponder =
    (previousResponderId && players.find((p) => p.id === previousResponderId)) || currentPlayer;
  const unlimitedActions = gameMode === 'cards';
  const responderHand = activeResponder?.hand || makeHand();

  // === Setup & Player Handlers ===
  const handleTogglePack = (packId) => {
    setSelectedPacks((prev) => {
      if (prev.includes(packId)) {
        if (prev.length === 1) {
          showToast(uiText(lang, '最少揀 1 個主題包', 'Keep at least 1 pack'));
          return prev;
        }
        return prev.filter((id) => id !== packId);
      }
      return [...prev, packId];
    });
  };

  const handleChangePlayerCount = (nextCount) => {
    const clamped = Math.min(8, Math.max(2, nextCount));
    setPlayers((prev) => {
      if (clamped === prev.length) return prev;
      if (clamped < prev.length) return prev.slice(0, clamped);
      const usedMascots = new Set(prev.map((p) => p.mascotId));
      const added = [];
      for (let i = prev.length; i < clamped; i++) {
        const freeMascot =
          MASCOTS.find((m) => !usedMascots.has(m.id)) || MASCOTS[i % MASCOTS.length];
        usedMascots.add(freeMascot.id);
        added.push({
          id: `p-${Date.now()}-${i}`,
          name: lang === 'en' ? freeMascot.defaultPlayerEn : freeMascot.defaultPlayerZh,
          mascotId: freeMascot.id,
          position: 0,
          hand: makeHand(),
        });
      }
      return [...prev, ...added];
    });
  };

  const handleUpdatePlayerName = (playerId, name) => {
    setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, name } : p)));
  };

  const handleCyclePlayerMascot = (playerId) => {
    soundEngine.playHop();
    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id !== playerId) return p;
        const currIdx = MASCOTS.findIndex((m) => m.id === p.mascotId);
        const nextMascot = MASCOTS[(currIdx + 1) % MASCOTS.length];
        return { ...p, mascotId: nextMascot.id };
      })
    );
  };

  // === Custom Cards ===
  const handleAddCustomCard = (payload) => {
    const newCard = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      zh: payload.zh,
      en: payload.en,
      level: payload.level,
      pack: payload.pack || 'classic',
      minPlayers: payload.minPlayers || 2,
      digDeeper: [
        {
          zh: payload.digDeeperZh || '可唔可以講多一個具體畫面或者感受？',
          en: 'Can you share a vivid moment behind that?',
        },
      ],
      isCustom: true,
    };

    setCustomCards((prev) => {
      const next = [newCard, ...prev];
      saveCustomCards(next);
      return next;
    });

    soundEngine.playReaction();
    showToast(uiText(lang, '已加入離線牌庫', 'Added to deck'));
  };

  const handleDeleteCustomCard = (cardId) => {
    setCustomCards((prev) => {
      const next = prev.filter((c) => c.id !== cardId);
      saveCustomCards(next);
      return next;
    });
  };

  const handleResetSeenHistory = () => {
    clearSeenHistory();
    setSessionDrawnIds([]);
    setSessionChallengeIds([]);
    soundEngine.playCardFlip();
    showToast(uiText(lang, '已重新洗牌', 'Deck reshuffled'));
  };

  // === Smart Card Drawing ===
  const pullTopicCard = useCallback(
    (overrideLevel = null, note = null, preserveResponder = false) => {
      const targetLevel =
        overrideLevel ?? (isProgressiveBoard ? warmthToLevel(warmthPoints) : levelFilter);

      const card = drawSmartCard({
        selectedPacks,
        playerCount: players.length,
        levelFilter: targetLevel,
        sessionDrawnIds,
        lastPack,
        customCards,
      });

      if (!card) {
        showToast(uiText(lang, '轉另一個深淺或主題包試下', 'Try another depth or pack'));
        return null;
      }

      setCardKind('topic');
      setActiveCard(card);
      setSpecialNote(note);
      setDigDeeperPrompt(null);
      if (!preserveResponder) {
        setReversedToPlayerId(null);
        setPreviousResponderId(null);
        setBounceCount(0);
        setLeaping(false);
      }
      setSessionDrawnIds((prev) => [...prev, card.id]);
      setLastPack(card.pack);
      return card;
    },
    [
      isProgressiveBoard,
      warmthPoints,
      levelFilter,
      selectedPacks,
      players.length,
      sessionDrawnIds,
      lastPack,
      customCards,
      lang,
      showToast,
    ]
  );

  const pullChallengeCard = useCallback(
    (preserveResponder = false) => {
      const ch = drawSmartChallenge({
        playerCount: players.length,
        sessionChallengeIds,
      });
      if (!ch) return pullTopicCard(null, null, preserveResponder);

      setCardKind('challenge');
      setActiveCard(ch);
      setSpecialNote(null);
      setDigDeeperPrompt(null);
      if (!preserveResponder) {
        setReversedToPlayerId(null);
        setPreviousResponderId(null);
        setBounceCount(0);
        setLeaping(false);
      }
      setSessionChallengeIds((prev) => [...prev, ch.id]);
      return ch;
    },
    [players.length, sessionChallengeIds, pullTopicCard]
  );

  // === Prepare New Game Session ===
  const enterPlaySession = useCallback(
    (skipIntro = false) => {
      const sanitizedPlayers = players.map((p, idx) => ({
        ...p,
        name: p.name.trim() || `P${idx + 1}`,
        position: 0,
        hand: makeHand(),
      }));
      setPlayers(sanitizedPlayers);
      setBoardTiles(generateProceduralBoard());
      setCurrentPlayerIndex(0);
      setWarmthPoints(0);
      setTurnRolled(false);
      setShowBoardCardView(false);
      setIsRolling(false);
      setShowDie(false);
      setLandedTileIndex(-1);
      setHoppingPlayerId(null);
      setDiceValue(1);
      setSessionDrawnIds([]);
      setSessionChallengeIds([]);
      setLastPack(null);
      setSpecialNote(null);
      setDigDeeperPrompt(null);
      setReversedToPlayerId(null);
      setPreviousResponderId(null);
      setBounceCount(0);
      setLeaping(false);
      setMatchPhase('idle');
      setLeavingLobby(false);
      setLit(true);
      setScreen('play');

      if (gameMode === 'cards') {
        const firstCard = drawSmartCard({
          selectedPacks,
          playerCount: sanitizedPlayers.length,
          levelFilter: levelFilter || 1,
          sessionDrawnIds: [],
          lastPack: null,
          customCards,
        });
        if (firstCard) {
          setCardKind('topic');
          setActiveCard(firstCard);
          setSessionDrawnIds([firstCard.id]);
          setLastPack(firstCard.pack);
          setRiseOrigin({ fx: 0, fy: Math.round(70 * metrics.scale) });
          setCardMotion(skipIntro ? 'idle' : 'rise');
          setMotionKey((k) => k + 1);
        } else {
          setActiveCard(null);
          setCardMotion('idle');
        }
      } else {
        setActiveCard(null);
        setCardMotion('idle');
      }

      if (skipIntro) {
        setEnteringPlay(false);
        setBusy(false);
      } else {
        setEnteringPlay(true);
        setBusy(true);
        after(gameMode === 'cards' ? 800 : 1420, () => {
          setEnteringPlay(false);
          setCardMotion('idle');
          setBusy(false);
        });
      }
    },
    [players, gameMode, selectedPacks, levelFilter, customCards, metrics.scale, after]
  );

  // === Matchstick Strike Ignition Sequence (PLAN.md §5) ===
  const handleStrikeStart = useCallback(() => {
    if (matchPhase !== 'idle' || lit || leavingLobby) return;
    clearAllTimers();
    setOpenSheet(null);
    soundEngine.playMatchStrike();

    if (prefersReducedMotion()) {
      soundEngine.playStokeFire();
      enterPlaySession(true);
      return;
    }

    setMatchPhase('burn');
    after(420, () => setMatchPhase('toss'));
    after(1060, () => {
      setLit(true);
      setMatchPhase('gone');
      soundEngine.playStokeFire();
      triggerPuff();
    });
    after(1760, () => setLeavingLobby(true));
    after(2280, () => enterPlaySession(false));
  }, [matchPhase, lit, leavingLobby, clearAllTimers, after, triggerPuff, enterPlaySession]);

  const handleSkipTransition = () => {
    if (leavingLobby) {
      clearAllTimers();
      enterPlaySession(true);
      return;
    }
    if (!enteringPlay) return;
    clearAllTimers();
    setEnteringPlay(false);
    setCardMotion('idle');
    setBusy(false);
  };

  // === Return to Lobby (clean state reset) ===
  const handleReturnHome = () => {
    clearAllTimers();
    setScreen('setup');
    setLit(false);
    setPuff(0);
    setMatchPhase('idle');
    setLeavingLobby(false);
    setEnteringPlay(false);
    setBusy(false);
    setIsRolling(false);
    setShowDie(false);
    setLandedTileIndex(-1);
    setHoppingPlayerId(null);
    setTurnRolled(false);
    setShowBoardCardView(false);
    setActiveCard(null);
    setCardMotion('idle');
    setSpecialNote(null);
    setDigDeeperPrompt(null);
    setReversedToPlayerId(null);
    setPreviousResponderId(null);
    setBounceCount(0);
    setLeaping(false);
    setWarmthPoints(0);
    setCurrentPlayerIndex(0);
    setPlayers((prev) => prev.map((p) => ({ ...p, position: 0, hand: makeHand() })));
  };

  // === Settings Sheet Handlers ===
  const handleSelectMode = (nextMode) => {
    if (nextMode === gameMode) return;
    clearAllTimers();
    setMatchPhase('idle');
    setLeavingLobby(false);
    setEnteringPlay(false);
    setPuff(0);
    if (screen === 'setup') {
      setLit(false);
    }
    setBusy(false);
    setIsRolling(false);
    setShowDie(false);
    setLandedTileIndex(-1);
    setHoppingPlayerId(null);
    setCardMotion('idle');
    setLeaping(false);
    setGameMode(nextMode);
    soundEngine.playCardFlip();

    if (nextMode === 'cards') {
      const cardLevel =
        progressionMode === 'progressive' ? warmthToLevel(warmthPoints) : levelFilter;
      if (progressionMode === 'progressive') {
        setLevelFilter(cardLevel);
      }
      if (screen === 'play' && !activeCard) {
        const drawn = pullTopicCard(cardLevel);
        if (drawn) {
          setCardMotion(prefersReducedMotion() ? 'idle' : 'deal');
          setMotionKey((k) => k + 1);
          if (!prefersReducedMotion()) {
            after(600, () => setCardMotion('idle'));
          }
        }
      }
    } else if (screen === 'play') {
      // Returning to board keeps each player's remaining hand & original progressionMode intact
      setShowBoardCardView(false);
      setTurnRolled(Boolean(activeCard));
    }
  };

  const handleSelectDepth = (depthKey) => {
    soundEngine.playHop();
    if (screen === 'setup') {
      clearAllTimers();
      setMatchPhase('idle');
      setLit(false);
      setPuff(0);
      setLeavingLobby(false);
      setEnteringPlay(false);
      setBusy(false);
    }
    if (depthKey === 'auto') {
      setProgressionMode('progressive');
      return;
    }
    const nextFilter = depthKey === 'mixed' ? 'mixed' : Number(depthKey);
    if (gameMode === 'board') {
      setProgressionMode('free');
    }
    setLevelFilter(nextFilter);
    if (screen === 'play' && gameMode === 'cards' && activeCard) {
      clearAllTimers();
      setMatchPhase('idle');
      setLeavingLobby(false);
      setEnteringPlay(false);
      setBusy(false);
      pullTopicCard(nextFilter);
      if (!prefersReducedMotion()) {
        setCardMotion('deal');
        setMotionKey((k) => k + 1);
        after(600, () => setCardMotion('idle'));
      }
    }
  };

  const handleManualStoke = () => {
    if (busy || !isProgressiveBoard) return;
    const currLv = warmthToLevel(warmthPoints);
    if (currLv >= 4) return;
    const nextThreshold = currLv * 3;
    setWarmthPoints(nextThreshold);
    triggerPuff();
    soundEngine.playStokeFire();
  };

  // === Board Mode: Throw Die (0.85s) -> Hop (0.3s/step) -> Land Pop (0.8s) -> Rise Card (0.75s) ===
  const resolveLandedTile = (pIndex, finalPos, instant = false) => {
    const tile = boardTiles[finalPos];
    const landedPlayer = players[pIndex];
    const currLv = isProgressiveBoard ? warmthToLevel(warmthPoints) : levelFilter;

    // Compute exact rise origin vector from the landed tile to the card center
    const [tx, ty] = isLandscape
      ? getLandscapeBoardPoint(finalPos)
      : getPortraitBoardPoint(finalPos);
    const origin = isLandscape
      ? { fx: Math.round((tx - 632) * metrics.scale), fy: Math.round((ty - 195) * metrics.scale) }
      : { fx: Math.round((tx - 195) * metrics.scale), fy: Math.round((ty - 368) * metrics.scale) };
    setRiseOrigin(origin);

    if (tile.type === 'challenge') {
      pullChallengeCard(false);
    } else if (tile.type === 'loot') {
      setPlayers((prev) =>
        prev.map((p, idx) =>
          idx === pIndex
            ? {
                ...p,
                hand: {
                  pass: p.hand.pass + 1,
                  dig: p.hand.dig + 1,
                  reverse: p.hand.reverse + 1,
                },
              }
            : p
        )
      );
      soundEngine.playReaction();
      pullTopicCard(
        currLv,
        { kind: 'loot', playerId: landedPlayer.id },
        false
      );
    } else if (tile.type === 'stoke') {
      const nextWarmth = warmthPoints + 2;
      setWarmthPoints(nextWarmth);
      triggerPuff();
      soundEngine.playStokeFire();
      const boostedLv = isProgressiveBoard
        ? warmthToLevel(nextWarmth)
        : levelFilter === 'mixed'
          ? 'mixed'
          : Math.min(4, Number(levelFilter) + 1);
      pullTopicCard(
        boostedLv,
        { zh: '加柴升溫，營火更旺', en: 'Fire stoked (+2 warmth)' },
        false
      );
    } else if (tile.type === 'star') {
      const deeper = currLv === 'mixed' ? 4 : Math.min(4, Number(currLv) + 1);
      soundEngine.playDigDeeper();
      pullTopicCard(
        deeper,
        { zh: `星夜深潛 · 直入第 ${deeper} 層`, en: `Starlight · Dive to Lv.${deeper}` },
        false
      );
    } else {
      pullTopicCard(currLv, null, false);
    }

    setTurnRolled(true);
    setShowBoardCardView(true);
    soundEngine.playCardFlip();

    if (instant) {
      setCardMotion('idle');
      setBusy(false);
    } else {
      setCardMotion('rise');
      setMotionKey((k) => k + 1);
      setBusy(true);
      after(750, () => {
        setCardMotion('idle');
        setBusy(false);
      });
    }
  };

  const handleRollDice = () => {
    if (busy || isRolling || turnRolled || gameMode !== 'board') return;
    clearAllTimers();

    const steps = 1 + Math.floor(Math.random() * 4);
    const pIndex = currentPlayerIndex;
    const pId = players[pIndex].id;
    const startPos = players[pIndex].position;
    const finalPos = (startPos + steps) % boardTiles.length;

    setDiceValue(steps);
    soundEngine.playDiceRoll();

    if (prefersReducedMotion()) {
      setPlayers((prev) =>
        prev.map((p, idx) => (idx === pIndex ? { ...p, position: finalPos } : p))
      );
      resolveLandedTile(pIndex, finalPos, true);
      return;
    }

    setBusy(true);
    setIsRolling(true);
    setShowDie(true);
    setLandedTileIndex(-1);

    for (let step = 1; step <= steps; step++) {
      after(900 + step * 300, () => {
        const nextPos = (startPos + step) % boardTiles.length;
        soundEngine.playHop();
        setHoppingPlayerId(pId);
        setPlayers((prev) =>
          prev.map((p, idx) => (idx === pIndex ? { ...p, position: nextPos } : p))
        );
      });
    }

    // Pop landed tile name (~0.8s pause before card rises)
    after(900 + steps * 300 + 260, () => {
      setHoppingPlayerId(null);
      setShowDie(false);
      setLandedTileIndex(finalPos);
    });

    after(900 + steps * 300 + 1050, () => {
      setLandedTileIndex(-1);
      setIsRolling(false);
      resolveLandedTile(pIndex, finalPos, false);
    });
  };

  // === Per-Player Hand Spend Helper ===
  const spendHandCard = (playerId, key) => {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === playerId
          ? { ...p, hand: { ...p.hand, [key]: Math.max(0, (p.hand?.[key] ?? 0) - 1) } }
          : p
      )
    );
  };

  // === Action 1: Burn Card ("燒咗佢" — 0.95s burn + 0.6s deal) ===
  const handleBurnCard = () => {
    if (busy || !activeCard) return;
    if (!unlimitedActions && responderHand.pass <= 0) return;
    clearAllTimers();

    if (!unlimitedActions) spendHandCard(activeResponderId, 'pass');
    soundEngine.playCardFlip();

    const swapToNewCard = () => {
      if (cardKind === 'challenge') {
        pullChallengeCard(true);
      } else {
        pullTopicCard(activeCard?.level || null, null, true);
      }
    };

    if (prefersReducedMotion()) {
      swapToNewCard();
      setCardMotion('idle');
      return;
    }

    setBusy(true);
    setCardMotion('burn');
    setMotionKey((k) => k + 1);

    after(950, () => {
      swapToNewCard();
      setCardMotion('deal');
      setMotionKey((k) => k + 1);
    });

    after(1550, () => {
      setCardMotion('idle');
      setBusy(false);
    });
  };

  // === Action 2: Others Dig Deeper ("追問" — 0.6s unfold, max 1 per card) ===
  const handleDigByPlayer = (askerId) => {
    if (busy || !activeCard || cardKind !== 'topic' || digDeeperPrompt) return;
    if (askerId === activeResponderId) return;
    const asker = players.find((p) => p.id === askerId);
    if (!asker) return;
    if (!unlimitedActions && (asker.hand?.dig ?? 0) <= 0) return;

    if (!unlimitedActions) spendHandCard(asker.id, 'dig');
    const prompt = pickRandomDigDeeper(activeCard, null);
    setDigDeeperPrompt({
      ...prompt,
      askerId: asker.id,
      askerName: asker.name,
    });
    soundEngine.playDigDeeper();

    if (!prefersReducedMotion()) {
      setBusy(true);
      after(600, () => setBusy(false));
    }
  };

  // === Action 3: Bounce / Reverse ("反彈" — 0.8s bncA/bncB + leap + popA/popB, upright text!) ===
  const applyReverseTarget = (targetPlayer) => {
    if (busy || !activeCard) return;
    if (!unlimitedActions && responderHand.reverse <= 0) return;

    if (!unlimitedActions) spendHandCard(activeResponderId, 'reverse');
    setPreviousResponderId(activeResponderId);
    setReversedToPlayerId(targetPlayer.id);
    setOpenSheet(null);
    soundEngine.playReverse();

    if (prefersReducedMotion()) return;

    setBounceCount((c) => c + 1);
    setLeaping(true);
    setBusy(true);
    after(800, () => {
      setLeaping(false);
      setBusy(false);
    });
  };

  const handleReverseCard = () => {
    if (busy || !activeCard) return;
    if (!unlimitedActions && responderHand.reverse <= 0) return;
    const eligibleTargets = players.filter((p) => p.id !== activeResponderId);
    if (eligibleTargets.length === 1) {
      applyReverseTarget(eligibleTargets[0]);
    } else if (eligibleTargets.length > 1) {
      setOpenSheet('reverse');
    }
  };

  // === Answer Done ("XX答完" — 0.58s fly to fire, advance turn to ORIGINAL player's next!) ===
  const handleNextTurn = () => {
    if (busy || !activeCard) return;
    clearAllTimers();

    const finishTurn = () => {
      const nextIdx = (currentPlayerIndex + 1) % players.length;
      setCurrentPlayerIndex(nextIdx);

      if (isProgressiveBoard) {
        const prevLv = warmthToLevel(warmthPoints);
        const nextWarmth = warmthPoints + 1;
        setWarmthPoints(nextWarmth);
        const nextLv = warmthToLevel(nextWarmth);
        if (nextLv > prevLv) {
          soundEngine.playStokeFire();
        }
      }

      setDigDeeperPrompt(null);
      setReversedToPlayerId(null);
      setPreviousResponderId(null);
      setBounceCount(0);
      setLeaping(false);

      if (gameMode === 'board') {
        setShowBoardCardView(false);
        setTurnRolled(false);
        setActiveCard(null);
        setSpecialNote(null);
        setCardMotion('idle');
        triggerPuff();
        setBusy(false);
      } else {
        pullTopicCard(null, null, false);
        if (prefersReducedMotion()) {
          setCardMotion('idle');
          setBusy(false);
        } else {
          setCardMotion('deal');
          setMotionKey((k) => k + 1);
          after(600, () => {
            setCardMotion('idle');
            setBusy(false);
          });
        }
      }
    };

    if (prefersReducedMotion()) {
      finishTurn();
      return;
    }

    setBusy(true);
    setCardMotion('fly');
    setMotionKey((k) => k + 1);
    soundEngine.playCardFlip();
    after(580, finishTurn);
  };

  const levelMeta = getLevelMeta(activeLevel);
  const activeResponderMascot = getMascotById(activeResponder?.mascotId);
  const previousResponderMascot = getMascotById(previousResponder?.mascotId);

  const frameClass = [
    'app-frame',
    screen === 'setup' ? 'is-home' : 'is-play',
    isLandscape ? 'is-landscape' : 'is-portrait',
    isCssRotated ? 'is-rotated-90' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const isPortraitCardView =
    screen === 'play' && !isLandscape && (gameMode === 'cards' || showBoardCardView);
  const showMoon = screen === 'setup' || (!isLandscape && !isPortraitCardView);

  const handleSelectLang = (nextLang) => {
    soundEngine.playHop();
    setLang(nextLang);
    setPlayers((prev) =>
      prev.map((p) => {
        const m = getMascotById(p.mascotId);
        if (nextLang === 'en' && p.name === m.defaultPlayerZh) {
          return { ...p, name: m.defaultPlayerEn };
        }
        if (nextLang !== 'en' && p.name === m.defaultPlayerEn) {
          return { ...p, name: m.defaultPlayerZh };
        }
        return p;
      })
    );
  };

  const resolvedSpecialNote = useMemo(() => {
    if (!specialNote) return null;
    if (typeof specialNote === 'string') return specialNote;
    if (specialNote.kind === 'loot') {
      const owner = players.find((p) => p.id === specialNote.playerId);
      const ownerName = owner?.name || '';
      return uiText(
        lang,
        `${ownerName} 攞到補給，三款卡各加 1 張`,
        `${ownerName} got supplies (+1 to each action)`
      );
    }
    return uiText(lang, specialNote.zh, specialNote.en);
  }, [specialNote, players, lang]);

  const resolvedDigDeeper = useMemo(() => {
    if (!digDeeperPrompt) return null;
    const asker = players.find((p) => p.id === digDeeperPrompt.askerId);
    return {
      ...digDeeperPrompt,
      askerName: asker?.name || digDeeperPrompt.askerName,
    };
  }, [digDeeperPrompt, players]);

  const isLobbyIgniting =
    screen === 'setup' && (matchPhase !== 'idle' || lit || leavingLobby);

  const popAnim =
    leaping && bounceCount > 0
      ? `${bounceCount % 2 ? 'popA' : 'popB'} 0.8s ease-out`
      : 'none';

  return (
    <div className="app-viewport" data-theme-level={themeLevel}>
      <div
        ref={frameRef}
        className={frameClass}
        onClick={enteringPlay || leavingLobby ? handleSkipTransition : undefined}
      >
        <AmbientSky isLandscape={isLandscape} showMoon={showMoon} />

        {/* Stationary Settings Button (top-right normally; bottom-left in Landscape Board matching storyboard #20) */}
        <button
          id="open-settings-btn"
          type="button"
          className={`paper-topbar-settings ${
            screen === 'play' && isLandscape && gameMode === 'board'
              ? 'is-landscape-board-corner'
              : ''
          }`}
          disabled={isLobbyIgniting}
          onClick={(e) => {
            e.stopPropagation();
            if (isLobbyIgniting) return;
            setOpenSheet('settings');
          }}
          aria-label={uiText(lang, '設定', 'Settings')}
        >
          <SettingsIcon />
        </button>

        {/* In-game Top Bar (Back + Level Name Pill) */}
        {screen === 'play' && (
          <div className={`paper-play-topbar ${isLandscape ? 'is-landscape' : ''}`}>
            <button
              id="back-nav-btn"
              type="button"
              className="paper-round-btn"
              style={{
                animation: enteringPlay
                  ? 'inDn 0.45s 0.85s cubic-bezier(.2,.9,.3,1.2) both'
                  : 'none',
              }}
              onClick={() => {
                if (gameMode === 'board' && showBoardCardView && !isLandscape) {
                  setShowBoardCardView(false);
                } else {
                  handleReturnHome();
                }
              }}
              aria-label={
                gameMode === 'board' && showBoardCardView && !isLandscape
                  ? uiText(lang, '返回棋盤', 'Back to board')
                  : uiText(lang, '返回大堂', 'Back to lobby')
              }
            >
              <BackArrowIcon />
            </button>

            {(!isLandscape || gameMode === 'cards') && (
              <div
                className="paper-level-pill"
                id="active-level-pill"
                style={{
                  animation: enteringPlay
                    ? 'inDn 0.45s 0.85s cubic-bezier(.2,.9,.3,1.2) both'
                    : 'none',
                }}
              >
                {uiText(lang, levelMeta.shortZh, levelMeta.shortEn)}
              </div>
            )}
          </div>
        )}

        {toast && (
          <div className="paper-toast" role="status" aria-live="polite">
            {toast}
          </div>
        )}

        {/* === SCREEN 1: PAPER-CUT LOBBY === */}
        {screen === 'setup' && (
          <SetupScreen
            lang={lang}
            isLandscape={isLandscape}
            isCssRotated={isCssRotated}
            metrics={metrics}
            gameMode={gameMode}
            progressionMode={progressionMode}
            selectedPacks={selectedPacks}
            players={players}
            customCards={customCards}
            lit={lit}
            puff={puff}
            leaving={leavingLobby}
            matchPhase={matchPhase}
            activeLevel={activeLevel}
            onToggleMode={() => {
              const next = gameMode === 'board' ? 'cards' : 'board';
              setGameMode(next);
              soundEngine.playHop();
            }}
            onTogglePace={() => {
              if (gameMode === 'cards') return;
              setProgressionMode((p) => (p === 'progressive' ? 'free' : 'progressive'));
              soundEngine.playHop();
            }}
            onOpenPlayersSheet={() => setOpenSheet('players')}
            onAddPlayer={() => {
              soundEngine.playHop();
              handleChangePlayerCount(players.length + 1);
            }}
            onOpenPacksSheet={() => setOpenSheet('packs')}
            onStrikeStart={handleStrikeStart}
          />
        )}

        {/* === SCREEN 2A: BOARD STAGE (Portrait Fullscreen / Landscape Left Half) === */}
        {screen === 'play' && gameMode === 'board' && (
          <BoardRing
            tiles={boardTiles}
            players={players}
            currentPlayerIndex={currentPlayerIndex}
            activeLevel={activeLevel}
            puff={puff}
            isProgressive={isProgressiveBoard}
            hoppingPlayerId={hoppingPlayerId}
            landedTileIndex={landedTileIndex}
            showDie={showDie}
            dieValue={diceValue}
            entering={enteringPlay}
            busy={busy}
            isLandscape={isLandscape}
            metrics={metrics}
            lang={lang}
            turnRolled={turnRolled}
            hasActiveCard={Boolean(activeCard)}
            onManualStoke={handleManualStoke}
            onRoll={handleRollDice}
            onViewCard={() => setShowBoardCardView(true)}
            dimmed={!isLandscape && showBoardCardView}
          />
        )}

        {/* === SCREEN 2B: PORTRAIT CARD VIEW (Board Card Reveal OR Pure Cards Mode) === */}
        {isPortraitCardView && (
          <main className="paper-card-screen">
            <OthersDigRow
              lang={lang}
              players={players}
              activeResponderId={activeResponderId}
              cardKind={cardKind}
              hasCard={Boolean(activeCard)}
              hasDigDeeper={Boolean(resolvedDigDeeper)}
              digAskerId={resolvedDigDeeper?.askerId || null}
              unlimitedActions={unlimitedActions}
              busy={busy}
              entering={enteringPlay && gameMode === 'cards'}
              onDigByPlayer={handleDigByPlayer}
            />

            <CardStage
              lang={lang}
              activeCard={activeCard}
              cardKind={cardKind}
              specialNote={resolvedSpecialNote}
              digDeeperPrompt={resolvedDigDeeper}
              motion={cardMotion}
              motionKey={motionKey}
              bounceCount={bounceCount}
              isBouncing={leaping}
              riseOrigin={riseOrigin}
              levelLabel={uiText(lang, levelMeta.shortZh, levelMeta.shortEn)}
              isLandscape={false}
              onCardBackClick={handleRollDice}
            />

            <ResponderActionsRow
              lang={lang}
              hand={responderHand}
              hasCard={Boolean(activeCard)}
              unlimitedActions={unlimitedActions}
              busy={busy}
              onBurn={handleBurnCard}
              onReverse={handleReverseCard}
            />

            <div className="responder-bottom-bar">
              <div className="responder-mascot-stage">
                <div className="responder-mascot-clip">
                  <img
                    key={`pop-${bounceCount}-${activeResponderId}`}
                    src={activeResponderMascot.image}
                    alt={activeResponder?.name || ''}
                    className="responder-mascot-img"
                    style={{ animation: popAnim }}
                  />
                </div>
                {leaping && (
                  <img
                    key={`leap-${bounceCount}`}
                    src={previousResponderMascot.image}
                    alt=""
                    aria-hidden="true"
                    className="responder-mascot-leap"
                  />
                )}
              </div>

              <button
                id="next-turn-btn"
                type="button"
                className={`responder-done-btn ${!activeCard ? 'is-unavailable' : ''}`}
                disabled={busy || !activeCard}
                onClick={handleNextTurn}
              >
                {uiText(
                  lang,
                  `${activeResponder?.name || ''}答完`,
                  `${activeResponder?.name || ''} Done`
                )}
              </button>
            </div>
          </main>
        )}

        {/* === SCREEN 2C: LANDSCAPE RIGHT PANEL (Board Mode) OR CENTERED WIDE CARD (Pure Cards) === */}
        {screen === 'play' && isLandscape && (
          <main
            className={`paper-landscape-panel ${
              gameMode === 'cards' ? 'is-pure-cards' : 'is-board-side'
            }`}
            style={
              gameMode === 'board'
                ? {
                    left: `${Math.round(metrics.x(414))}px`,
                  }
                : undefined
            }
          >
            <OthersDigRow
              lang={lang}
              players={players}
              activeResponderId={activeResponderId}
              cardKind={cardKind}
              hasCard={Boolean(activeCard)}
              hasDigDeeper={Boolean(resolvedDigDeeper)}
              digAskerId={resolvedDigDeeper?.askerId || null}
              unlimitedActions={unlimitedActions}
              busy={busy}
              entering={enteringPlay && gameMode === 'cards'}
              isLandscape
              onDigByPlayer={handleDigByPlayer}
            />

            <CardStage
              lang={lang}
              activeCard={activeCard}
              cardKind={cardKind}
              specialNote={resolvedSpecialNote}
              digDeeperPrompt={resolvedDigDeeper}
              motion={cardMotion}
              motionKey={motionKey}
              bounceCount={bounceCount}
              isBouncing={leaping}
              riseOrigin={riseOrigin}
              levelLabel={uiText(lang, levelMeta.shortZh, levelMeta.shortEn)}
              isLandscape
              onCardBackClick={handleRollDice}
            />

            <div className="landscape-bottom-row">
              <div className="responder-mascot-stage is-compact">
                <div className="responder-mascot-clip">
                  <img
                    key={`pop-l-${bounceCount}-${activeResponderId}`}
                    src={activeResponderMascot.image}
                    alt={activeResponder?.name || ''}
                    className="responder-mascot-img"
                    style={{ animation: popAnim }}
                  />
                </div>
                {leaping && (
                  <img
                    key={`leap-l-${bounceCount}`}
                    src={previousResponderMascot.image}
                    alt=""
                    aria-hidden="true"
                    className="responder-mascot-leap"
                  />
                )}
              </div>

              <ResponderActionsRow
                lang={lang}
                hand={responderHand}
                hasCard={Boolean(activeCard)}
                unlimitedActions={unlimitedActions}
                busy={busy}
                compact
                onBurn={handleBurnCard}
                onReverse={handleReverseCard}
              />

              {gameMode === 'board' && !activeCard ? (
                <button
                  id="roll-dice-btn"
                  type="button"
                  className="responder-done-btn is-compact"
                  disabled={busy}
                  onClick={handleRollDice}
                >
                  {uiText(lang, '擲骰', 'Roll')}
                </button>
              ) : (
                <button
                  id="next-turn-btn"
                  type="button"
                  className={`responder-done-btn is-compact ${
                    !activeCard ? 'is-unavailable' : ''
                  }`}
                  disabled={busy || !activeCard}
                  onClick={handleNextTurn}
                >
                  {uiText(
                    lang,
                    `${activeResponder?.name || ''}答完`,
                    `${activeResponder?.name || ''} Done`
                  )}
                </button>
              )}
            </div>
          </main>
        )}

        {/* === SETTINGS SHEET (NEW - PLAN.md §4.5) === */}
        {openSheet === 'settings' && (
          <SettingsSheet
            lang={lang}
            gameMode={gameMode}
            progressionMode={progressionMode}
            levelFilter={levelFilter}
            soundOn={soundOn}
            isPhysicalLandscape={isPhysicalLandscape}
            forceLandscape={forceLandscape}
            isOffline={isOffline}
            swReady={swReady}
            onSelectMode={handleSelectMode}
            onSelectDepth={handleSelectDepth}
            onSelectLang={handleSelectLang}
            onSelectSound={(nextOn) => setSoundOn(nextOn)}
            onSelectOrientation={(nextLandscape) => {
              soundEngine.playHop();
              setForceLandscape(nextLandscape);
            }}
            onClose={() => setOpenSheet(null)}
          />
        )}

        {/* === PLAYERS & ANIMALS SHEET (Paper Style) === */}
        {openSheet === 'players' && (
          <div
            className="paper-sheet-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="players-sheet-title"
          >
            <button
              type="button"
              className="paper-sheet-scrim"
              aria-label={uiText(lang, '關閉玩家設定', 'Close campers sheet')}
              onClick={() => setOpenSheet(null)}
            />
            <div className="paper-sheet">
              <div className="paper-sheet-head">
                <h2 id="players-sheet-title" className="paper-sheet-title">
                  {uiText(lang, '玩家與公仔', 'Campers')}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="paper-stepper">
                    <button
                      id="player-minus-btn"
                      type="button"
                      className="paper-stepper-btn"
                      disabled={players.length <= 2}
                      onClick={() => handleChangePlayerCount(players.length - 1)}
                      aria-label={uiText(lang, '減少玩家', 'Decrease players')}
                    >
                      −
                    </button>
                    <span className="paper-stepper-val" id="player-count-display">
                      {players.length} {lang === 'en' ? 'P' : '人'}
                    </span>
                    <button
                      id="player-plus-btn"
                      type="button"
                      className="paper-stepper-btn"
                      disabled={players.length >= 8}
                      onClick={() => handleChangePlayerCount(players.length + 1)}
                      aria-label={uiText(lang, '增加玩家', 'Increase players')}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="paper-sheet-close"
                    onClick={() => setOpenSheet(null)}
                    aria-label={uiText(lang, '關閉', 'Close')}
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>

              <div className="paper-sheet-scroll">
                <div className="paper-filter-note" id="player-filter-banner">
                  {players.length === 2
                    ? uiText(lang, '2 人模式：自動隱藏多人指人卡', '2P Mode: Group cards hidden')
                    : uiText(
                        lang,
                        `${players.length} 人模式：已解鎖多人挑戰卡（撳公仔可換動物）`,
                        `${players.length}P Mode: Group cards unlocked (tap icon to swap)`
                      )}
                </div>

                <div className="paper-mascot-grid">
                  {players.map((player, idx) => {
                    const mascot = getMascotById(player.mascotId);
                    return (
                      <div className="paper-mascot-card" key={player.id}>
                        <button
                          type="button"
                          className="paper-mascot-avatar-btn"
                          onClick={() => handleCyclePlayerMascot(player.id)}
                          aria-label={uiText(
                            lang,
                            `為 ${player.name} 轉動物公仔`,
                            `Swap mascot for ${player.name}`
                          )}
                        >
                          <img src={mascot.image} alt={mascot.nameEn} />
                        </button>
                        <input
                          type="text"
                          className="paper-name-input"
                          value={player.name}
                          maxLength={10}
                          onChange={(e) => handleUpdatePlayerName(player.id, e.target.value)}
                          placeholder={`P${idx + 1}`}
                          aria-label={`Player ${idx + 1} name`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                className="paper-sheet-primary"
                onClick={() => setOpenSheet(null)}
              >
                {uiText(lang, '完成', 'Done')}
              </button>
            </div>
          </div>
        )}

        {/* === TOPIC PACKS SHEET (Paper Style + Custom Cards Button at Bottom) === */}
        {openSheet === 'packs' && (
          <div
            className="paper-sheet-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="packs-sheet-title"
          >
            <button
              type="button"
              className="paper-sheet-scrim"
              aria-label={uiText(lang, '關閉話題包', 'Close topic packs')}
              onClick={() => setOpenSheet(null)}
            />
            <div className="paper-sheet">
              <div className="paper-sheet-head">
                <h2 id="packs-sheet-title" className="paper-sheet-title">
                  {uiText(lang, '揀選話題包', 'Topic Packs')}
                </h2>
                <button
                  type="button"
                  className="paper-sheet-close"
                  onClick={() => setOpenSheet(null)}
                  aria-label={uiText(lang, '關閉', 'Close')}
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="paper-sheet-scroll">
                <div className="paper-pack-grid">
                  {TOPIC_PACKS.map((pack) => {
                    const isSelected = selectedPacks.includes(pack.id);
                    const eligibleInPack = getEligibleCards({
                      selectedPacks: [pack.id],
                      playerCount: players.length,
                      levelFilter: 'all',
                      customCards: [],
                    }).length;

                    return (
                      <button
                        key={pack.id}
                        id={`pack-${pack.id}`}
                        type="button"
                        className={`paper-pack-btn ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => handleTogglePack(pack.id)}
                      >
                        <span className="paper-pack-name">
                          {uiText(lang, pack.nameZh, pack.nameEn)}
                        </span>
                        <span className="paper-pack-meta">
                          {isSelected ? uiText(lang, '已選 · ', 'Selected · ') : ''}
                          {eligibleInPack} {uiText(lang, '張卡', 'cards')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="paper-sheet-footer-stack">
                <button
                  id="open-custom-cards-btn"
                  type="button"
                  className="paper-sheet-secondary"
                  onClick={() => setOpenSheet('custom')}
                >
                  {uiText(
                    lang,
                    `自訂卡（已有 ${customCards.length} 張）`,
                    `Custom Cards (${customCards.length})`
                  )}
                </button>
                <button
                  type="button"
                  className="paper-sheet-primary"
                  onClick={() => setOpenSheet(null)}
                >
                  {uiText(
                    lang,
                    `已選 ${
                      getEligibleCards({
                        selectedPacks,
                        playerCount: players.length,
                        levelFilter: 'all',
                        customCards,
                      }).length
                    } 張卡 · 完成`,
                    `Done (${
                      getEligibleCards({
                        selectedPacks,
                        playerCount: players.length,
                        levelFilter: 'all',
                        customCards,
                      }).length
                    } Cards)`
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* === REVERSE TARGET PICKER SHEET (Paper Style) === */}
        {openSheet === 'reverse' && (
          <div
            className="paper-sheet-backdrop"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reverse-sheet-title"
          >
            <button
              type="button"
              className="paper-sheet-scrim"
              aria-label={uiText(lang, '取消反彈', 'Cancel bounce')}
              onClick={() => setOpenSheet(null)}
            />
            <div className="paper-sheet">
              <div className="paper-sheet-head">
                <h2 id="reverse-sheet-title" className="paper-sheet-title">
                  {uiText(lang, '反彈俾邊位？', 'Bounce to who?')}
                </h2>
                <button
                  type="button"
                  className="paper-sheet-close"
                  onClick={() => setOpenSheet(null)}
                  aria-label={uiText(lang, '關閉', 'Close')}
                >
                  <CloseIcon />
                </button>
              </div>
              <div className="paper-sheet-scroll">
                <div className="paper-target-grid">
                  {players
                    .filter((p) => p.id !== activeResponderId)
                    .map((p) => {
                      const m = getMascotById(p.mascotId);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className="paper-target-btn"
                          onClick={() => applyReverseTarget(p)}
                        >
                          <img src={m.image} alt={p.name} />
                          <span>{p.name}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* === CUSTOM CARDS MODAL (Paper Style) === */}
        {openSheet === 'custom' && (
          <CustomCardModal
            lang={lang}
            customCards={customCards}
            onAddCustomCard={handleAddCustomCard}
            onDeleteCustomCard={handleDeleteCustomCard}
            onResetSeenHistory={handleResetSeenHistory}
            onClose={() => setOpenSheet(null)}
          />
        )}
      </div>
    </div>
  );
}
