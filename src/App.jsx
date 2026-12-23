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
import { getStageMetrics } from './utils/layoutMath';
import AmbientSky from './components/AmbientSky';
import SetupScreen from './components/SetupScreen';
import SettingsSheet from './components/SettingsSheet';
import BoardRing from './components/BoardRing';
import CardStage from './components/CardStage';
import ActionBar from './components/ActionBar';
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
  const [turnNumber, setTurnNumber] = useState(1);

  const [diceValue, setDiceValue] = useState(1);
  const [showDie, setShowDie] = useState(false);
  const [landedTileIndex, setLandedTileIndex] = useState(-1);
  const [isRolling, setIsRolling] = useState(false);
  const [hoppingPlayerId, setHoppingPlayerId] = useState(null);
  const [turnRolled, setTurnRolled] = useState(false);
  const [showBoardCardView, setShowBoardCardView] = useState(false);

  const [activeCard, setActiveCard] = useState(null);
  const [cardKind, setCardKind] = useState('topic');
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);
  const [specialNote, setSpecialNote] = useState(null);
  const [digDeeperPrompt, setDigDeeperPrompt] = useState(null);
  const [reversedToPlayer, setReversedToPlayer] = useState(null);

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
    if (screen === 'play' && activeCard?.level && (showBoardCardView || gameMode === 'cards')) {
      return activeCard.level;
    }
    if (isProgressiveBoard) return warmthToLevel(warmthPoints);
    if (levelFilter === 'mixed') return 2;
    return Number(levelFilter) || 1;
  }, [screen, activeCard, showBoardCardView, gameMode, isProgressiveBoard, warmthPoints, levelFilter]);

  const themeLevel = screen === 'setup' && !lit ? 0 : activeLevel;
  const currentPlayer = players[currentPlayerIndex] || players[0];
  const activeResponder = reversedToPlayer || currentPlayer;
  const activeResponderId = activeResponder?.id;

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
    (overrideLevel = null, note = null, overridePlayersLen = null) => {
      const targetLevel =
        overrideLevel ?? (isProgressiveBoard ? warmthToLevel(warmthPoints) : levelFilter);

      const card = drawSmartCard({
        selectedPacks,
        playerCount: overridePlayersLen ?? players.length,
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
      setReversedToPlayer(null);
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

  const pullChallengeCard = useCallback(() => {
    const ch = drawSmartChallenge({
      playerCount: players.length,
      sessionChallengeIds,
    });
    if (!ch) return pullTopicCard();

    setCardKind('challenge');
    setActiveCard(ch);
    setSpecialNote(null);
    setDigDeeperPrompt(null);
    setReversedToPlayer(null);
    setSessionChallengeIds((prev) => [...prev, ch.id]);
    return ch;
  }, [players.length, sessionChallengeIds, pullTopicCard]);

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
      setTurnNumber(1);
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
      setReversedToPlayer(null);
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
          setIsFlipped(true);
        } else {
          setActiveCard(null);
          setIsFlipped(false);
        }
      } else {
        setActiveCard(null);
        setIsFlipped(false);
      }

      if (skipIntro) {
        setEnteringPlay(false);
        setBusy(false);
      } else {
        setEnteringPlay(true);
        setBusy(true);
        after(1420, () => {
          setEnteringPlay(false);
          setBusy(false);
        });
      }
    },
    [players, gameMode, selectedPacks, levelFilter, customCards, after]
  );

  // === Matchstick Strike Ignition Sequence (PLAN.md §5) ===
  const handleStrikeStart = useCallback(() => {
    if (matchPhase !== 'idle' || lit || leavingLobby) return;
    clearAllTimers();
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
    if (!enteringPlay) return;
    clearAllTimers();
    setEnteringPlay(false);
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
    setIsFlipped(false);
    setSpecialNote(null);
    setDigDeeperPrompt(null);
    setReversedToPlayer(null);
    setWarmthPoints(0);
    setCurrentPlayerIndex(0);
    setPlayers((prev) => prev.map((p) => ({ ...p, position: 0, hand: makeHand() })));
  };

  // === Settings Sheet Handlers ===
  const handleSelectMode = (nextMode) => {
    if (nextMode === gameMode) return;
    clearAllTimers();
    setBusy(false);
    setIsRolling(false);
    setShowDie(false);
    setLandedTileIndex(-1);
    setHoppingPlayerId(null);
    setEnteringPlay(false);
    setGameMode(nextMode);
    soundEngine.playCardFlip();

    if (nextMode === 'cards') {
      if (progressionMode === 'progressive') {
        setProgressionMode('free');
        setLevelFilter(warmthToLevel(warmthPoints));
      }
      if (screen === 'play' && !activeCard) {
        const drawn = pullTopicCard(warmthToLevel(warmthPoints));
        if (drawn) setIsFlipped(true);
      }
    } else if (screen === 'play') {
      setShowBoardCardView(false);
      setTurnRolled(Boolean(activeCard && isFlipped));
    }
  };

  const handleSelectDepth = (depthKey) => {
    soundEngine.playHop();
    if (depthKey === 'auto') {
      setProgressionMode('progressive');
      return;
    }
    const nextFilter = depthKey === 'mixed' ? 'mixed' : Number(depthKey);
    setProgressionMode('free');
    setLevelFilter(nextFilter);
    if (screen === 'play' && gameMode === 'cards' && isFlipped) {
      setIsSwapping(true);
      after(150, () => {
        pullTopicCard(nextFilter);
        setIsSwapping(false);
      });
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

  // === Board Mode: Throw Die (0.85s) -> Hop (0.3s/step) -> Land Pop (0.8s) -> Reveal Card ===
  const resolveLandedTile = (pIndex, finalPos) => {
    const tile = boardTiles[finalPos];
    const landedPlayer = players[pIndex];
    const currLv = isProgressiveBoard ? warmthToLevel(warmthPoints) : levelFilter;

    if (tile.type === 'challenge') {
      pullChallengeCard();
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
        uiText(
          lang,
          `${landedPlayer.name} 攞到補給，三款卡各加 1 張`,
          `${landedPlayer.name} got supplies (+1 to each action)`
        )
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
        uiText(lang, '加柴升溫，營火更旺', 'Fire stoked (+2 warmth)')
      );
    } else if (tile.type === 'star') {
      const deeper = currLv === 'mixed' ? 4 : Math.min(4, Number(currLv) + 1);
      soundEngine.playDigDeeper();
      pullTopicCard(
        deeper,
        uiText(lang, `星夜深潛 · 直入第 ${deeper} 層`, `Starlight · Dive to Lv.${deeper}`)
      );
    } else {
      pullTopicCard(currLv);
    }

    setTurnRolled(true);
    setShowBoardCardView(true);
    setIsFlipped(true);
    soundEngine.playCardFlip();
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
      resolveLandedTile(pIndex, finalPos);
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
      setBusy(false);
      resolveLandedTile(pIndex, finalPos);
    });
  };

  const handleNextTurn = () => {
    if (busy) return;
    clearAllTimers();
    const nextIdx = (currentPlayerIndex + 1) % players.length;
    setCurrentPlayerIndex(nextIdx);
    setTurnNumber((n) => n + 1);
    if (isProgressiveBoard) {
      setWarmthPoints((w) => w + 1);
    }
    if (gameMode === 'board') {
      setShowBoardCardView(false);
      setTurnRolled(false);
      setIsFlipped(false);
      setActiveCard(null);
      setSpecialNote(null);
      setDigDeeperPrompt(null);
      setReversedToPlayer(null);
    } else {
      pullTopicCard();
      setIsFlipped(true);
    }
  };

  const spendHandCard = (playerId, key) => {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === playerId
          ? { ...p, hand: { ...p.hand, [key]: Math.max(0, (p.hand?.[key] ?? 0) - 1) } }
          : p
      )
    );
  };

  const unlimitedActions = gameMode === 'cards';
  const responderHand = activeResponder?.hand || makeHand();

  const handlePassCard = () => {
    if (busy || !isFlipped) return;
    if (!unlimitedActions && responderHand.pass <= 0) return;
    if (!unlimitedActions) spendHandCard(activeResponderId, 'pass');
    soundEngine.playCardFlip();
    if (cardKind === 'challenge') pullChallengeCard();
    else pullTopicCard(activeCard?.level || null);
  };

  const handleDigDeeper = (askerId = null) => {
    if (busy || !isFlipped || cardKind !== 'topic' || !activeCard || digDeeperPrompt) return;
    const targetAsker = players.find((p) => p.id === askerId) || players.find((p) => p.id !== activeResponderId);
    if (!targetAsker) return;
    if (!unlimitedActions && (targetAsker.hand?.dig ?? 0) <= 0) return;
    if (!unlimitedActions) spendHandCard(targetAsker.id, 'dig');
    const prompt = pickRandomDigDeeper(activeCard, null);
    setDigDeeperPrompt({ ...prompt, askerName: targetAsker.name });
    soundEngine.playDigDeeper();
  };

  const handleReverseCard = () => {
    if (busy || !isFlipped) return;
    if (!unlimitedActions && responderHand.reverse <= 0) return;
    const eligibleTargets = players.filter((p) => p.id !== activeResponderId);
    if (eligibleTargets.length === 1) {
      applyReverseTarget(eligibleTargets[0]);
    } else if (eligibleTargets.length > 1) {
      setOpenSheet('reverse');
    }
  };

  const applyReverseTarget = (targetPlayer) => {
    if (!unlimitedActions) spendHandCard(activeResponderId, 'reverse');
    setReversedToPlayer(targetPlayer);
    setOpenSheet(null);
    soundEngine.playReverse();
  };

  const levelMeta = getLevelMeta(activeLevel);

  const frameClass = [
    'app-frame',
    screen === 'setup' ? 'is-home' : 'is-play',
    isLandscape ? 'is-landscape' : 'is-portrait',
    isCssRotated ? 'is-rotated-90' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const isCardOverlayPortrait =
    screen === 'play' && !isLandscape && (gameMode === 'cards' || showBoardCardView);
  const showMoon = !isCardOverlayPortrait;

  return (
    <div className="app-viewport" data-theme-level={themeLevel}>
      <div
        ref={frameRef}
        className={frameClass}
        onClick={enteringPlay ? handleSkipTransition : undefined}
      >
        <AmbientSky isLandscape={isLandscape} showMoon={showMoon} />

        {/* Stationary Top-Right Settings Button (never moves during Lobby -> Board transition!) */}
        <button
          id="open-settings-btn"
          type="button"
          className="paper-topbar-settings"
          onClick={(e) => {
            e.stopPropagation();
            setOpenSheet('settings');
          }}
          aria-label={uiText(lang, '設定', 'Settings')}
        >
          <SettingsIcon />
        </button>

        {/* In-game Top Bar (Back + Level Name Pill) */}
        {screen === 'play' && (
          <div className="paper-play-topbar">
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
              if (next === 'cards') setProgressionMode('free');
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

        {/* === SCREEN 2: PAPER-CUT BOARD STAGE === */}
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

        {screen === 'play' && (gameMode === 'cards' || showBoardCardView) && (
          <main style={{ position: 'absolute', inset: 0, zIndex: 10, padding: '80px 20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <CardStage
              lang={lang}
              activeCard={activeCard}
              cardKind={cardKind}
              isFlipped={isFlipped}
              isSwapping={isSwapping}
              onFlip={() => {
                if (!activeCard) pullTopicCard();
                setIsFlipped(true);
              }}
              digDeeperPrompt={digDeeperPrompt}
              reversedToPlayer={reversedToPlayer}
              turnNumber={turnNumber}
              specialNote={specialNote}
              canDrawDirectly
            />
            <ActionBar
              lang={lang}
              isFlipped={isFlipped}
              cardKind={cardKind}
              unlimitedActions={unlimitedActions}
              actionCounts={responderHand}
              onPass={handlePassCard}
              onDigDeeper={() => handleDigDeeper()}
              onReverse={handleReverseCard}
              onReaction={() => {}}
            />
            <button
              id="next-turn-btn"
              type="button"
              className="paper-sheet-primary"
              style={{ background: '#FFB638', color: '#2A1B18' }}
              onClick={handleNextTurn}
            >
              {uiText(lang, `${activeResponder?.name || ''}答完`, `${activeResponder?.name || ''} Done`)}
            </button>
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
            onSelectLang={(nextLang) => {
              soundEngine.playHop();
              setLang(nextLang);
            }}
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
