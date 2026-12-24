import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MASCOTS, MAX_PLAYERS, MIN_PLAYERS, getMascotById } from './data/mascots';
import { LEVELS, TOPIC_PACKS, getLevelMeta, uiText } from './data/packs';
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
import { addWarmth, questionsPerLevel, warmthToLevel } from './utils/pacing';
import { DIE_FACES, rollFaceIndex } from './utils/dice';
import { CLOSING_CARDS } from './data/closing';
import { clearSavedGame, loadSavedGame, storeSavedGame } from './engine/savedGame';
import { loadPrefs, savePrefs } from './engine/prefs';
import AmbientSky from './components/AmbientSky';
import SetupScreen from './components/SetupScreen';
import SettingsSheet from './components/SettingsSheet';
import PlayersSheet from './components/PlayersSheet';
import BoardRing from './components/BoardRing';
import CampClosed from './components/CampClosed';
import LootFly from './components/LootFly';
import MoonAsk from './components/MoonAsk';
import CardStage from './components/CardStage';
import { ResponderActionsRow } from './components/ActionBar';
import CustomCardModal from './components/CustomCardModal';
import { BackArrowIcon, CloseIcon, SettingsIcon, UndoIcon } from './components/TileGlyph';

function makeHand() {
  return { pass: 1, dig: 2, reverse: 1 };
}

function shufflePlayers(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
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

function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const SKY_THEME_COLORS = {
  0: '#1B4A5C',
  1: '#A8502F',
  2: '#74382C',
  3: '#1B4A5C',
  4: '#175048',
};

export default function App() {
  const [initialPrefs] = useState(() => loadPrefs());
  const [lang, setLang] = useState(() => initialPrefs.lang ?? 'both'); // 'zh' | 'both' | 'en'
  const [soundOn, setSoundOn] = useState(() => initialPrefs.soundOn ?? true);
  const [crackleOn, setCrackleOn] = useState(() => initialPrefs.crackleOn ?? false);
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
  const [selectedPacks, setSelectedPacks] = useState(() => [
    'classic',
    'friends',
    'icebreaker',
    'midnight',
  ]);
  const [savedGame, setSavedGame] = useState(() => loadSavedGame());
  const [players, setPlayers] = useState(() =>
    savedGame
      ? savedGame.players.map((p) => ({ ...p, position: 0, hand: makeHand() }))
      : makeDefaultPlayers(4)
  );
  const [customCards, setCustomCards] = useState(() => loadCustomCards());
  const [openSheet, setOpenSheet] = useState(null); // null | 'settings' | 'players' | 'packs' | 'depth' | 'custom' | 'reverse' | 'leave'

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
  const [selectedLevels, setSelectedLevels] = useState(() => [1]); // sorted non-empty subset of [1, 2, 3, 4]
  const [answered, setAnswered] = useState(0); // questions finished this game
  const [levelStart, setLevelStart] = useState(0); // `answered` when the current level began
  const [finale, setFinale] = useState(null); // null | { done: playerId[], closed: boolean }
  const [lootFx, setLootFx] = useState(0);
  const [undoStack, setUndoStack] = useState([]);

  const [roll, setRoll] = useState(null); // null | { id, face, path, landed, stowed }
  const dicePlanRef = useRef(null); // DiceThrow: (vx, vy) => a simulated throw and the face it lands on
  const [choosing, setChoosing] = useState(false); // 你話事: waiting for a tile
  const [everyone, setEveryone] = useState(false); // 齊齊答: the whole table answers this card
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
    toastTimerRef.current = setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    soundEngine.setEnabled(soundOn);
  }, [soundOn]);

  useEffect(() => {
    soundEngine.setCrackleEnabled(crackleOn);
  }, [crackleOn]);

  useEffect(() => {
    savePrefs({ lang, soundOn, crackleOn });
  }, [lang, soundOn, crackleOn]);

  useEffect(() => () => {
    soundEngine.setCrackleEnabled(false);
  }, []);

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

  const isProgressive = progressionMode === 'progressive';
  const isProgressiveBoard = gameMode === 'board' && isProgressive;
  const activeLevelFilter = useMemo(
    () => (selectedLevels.length >= 4 ? 'mixed' : selectedLevels),
    [selectedLevels]
  );

  const activeLevel = useMemo(() => {
    if (isProgressive) return warmthToLevel(warmthPoints, players.length);
    if (selectedLevels.length >= 4) return 2;
    return selectedLevels[0] || 1;
  }, [
    isProgressive,
    warmthPoints,
    selectedLevels,
    players.length,
  ]);

  const isClosed = Boolean(finale?.closed);
  const themeLevel = (screen === 'setup' && !lit) || isClosed ? 0 : activeLevel;
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', SKY_THEME_COLORS[themeLevel] || '#1B4A5C');
  }, [themeLevel]);
  const answersInLevel = answered - levelStart;
  const canClose = isProgressive && activeLevel >= 4 && answersInLevel >= players.length;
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
    const clamped = Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, nextCount));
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

  const handleSelectPlayerMascot = (playerId, nextMascotId) => {
    soundEngine.playHop();
    const nextMascot = getMascotById(nextMascotId);
    setPlayers((prev) => {
      const isAlreadyTaken = prev.some(
        (p) => p.id !== playerId && p.mascotId === nextMascot.id
      );
      if (isAlreadyTaken) return prev;
      return prev.map((p) => {
        if (p.id !== playerId) return p;
        const prevMascot = getMascotById(p.mascotId);
        const trimmed = p.name.trim();
        const isDefaultName =
          !trimmed ||
          trimmed === prevMascot.defaultPlayerZh ||
          trimmed === prevMascot.defaultPlayerEn;
        return {
          ...p,
          mascotId: nextMascot.id,
          name: isDefaultName
            ? lang === 'en'
              ? nextMascot.defaultPlayerEn
              : nextMascot.defaultPlayerZh
            : p.name,
        };
      });
    });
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
        overrideLevel ?? (isProgressive ? warmthToLevel(warmthPoints, players.length) : activeLevelFilter);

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
      isProgressive,
      warmthPoints,
      activeLevelFilter,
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

  // === Prepare New Game Session (auto-shuffles turn order every game!) ===
  const enterPlaySession = useCallback(
    (skipIntro = false) => {
      const sanitizedPlayers = players.map((p, idx) => ({
        ...p,
        name: p.name.trim() || `P${idx + 1}`,
        position: 0,
        hand: makeHand(),
        lobbySeatIndex: idx,
      }));
      const shuffledPlayers = shufflePlayers(sanitizedPlayers);
      setPlayers(shuffledPlayers);
      setBoardTiles(generateProceduralBoard());
      setCurrentPlayerIndex(0);
      setWarmthPoints(0);
      setAnswered(0);
      setLevelStart(0);
      setFinale(null);
      setLootFx(0);
      setEveryone(false);
      setUndoStack([]);
      setTurnRolled(false);
      setShowBoardCardView(false);
      setIsRolling(false);
      setRoll(null);
      setChoosing(false);
      setLandedTileIndex(-1);
      setHoppingPlayerId(null);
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
          levelFilter: isProgressive ? 1 : activeLevelFilter,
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

      const firstPlayerName = shuffledPlayers[0]?.name || 'P1';
      const announceFirst = () =>
        showToast(
          uiText(
            lang,
            `隨機次序 · 由 ${firstPlayerName} 先開始`,
            `Random order · ${firstPlayerName} goes first`
          )
        );

      if (skipIntro) {
        setEnteringPlay(false);
        setBusy(false);
        announceFirst();
      } else {
        setEnteringPlay(true);
        setBusy(true);
        after(gameMode === 'cards' ? 800 : 1420, () => {
          setEnteringPlay(false);
          setCardMotion('idle');
          setBusy(false);
          announceFirst();
        });
      }
    },
    [
      players,
      gameMode,
      selectedPacks,
      isProgressive,
      activeLevelFilter,
      customCards,
      metrics.scale,
      after,
      lang,
      showToast,
    ]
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
    const firstName = players[0]?.name || 'P1';
    showToast(
      uiText(
        lang,
        `隨機次序 · 由 ${firstName} 先開始`,
        `Random order · ${firstName} goes first`
      )
    );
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
    setRoll(null);
    setChoosing(false);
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
    setAnswered(0);
    setLevelStart(0);
    setFinale(null);
    setLootFx(0);
    setEveryone(false);
    setOpenSheet(null);
    setSavedGame(loadSavedGame());
    setUndoStack([]);
    setCurrentPlayerIndex(0);
    setPlayers((prev) => prev.map((p) => ({ ...p, position: 0, hand: makeHand() })));
  };

  // === Resume "頭先嗰局" exactly where it stopped ===
  const restoreGame = (g) => {
    setGameMode(g.gameMode);
    setProgressionMode(g.progressionMode);
    setSelectedPacks(g.selectedPacks);
    setSelectedLevels(g.selectedLevels);
    setPlayers(g.players);
    setBoardTiles(g.boardTiles);
    setCurrentPlayerIndex(g.currentPlayerIndex);
    setWarmthPoints(g.warmthPoints);
    setAnswered(g.answered);
    setLevelStart(g.levelStart);
    setFinale(g.finale);
    setEveryone(Boolean(g.everyone));
    setRoll(null);
    setChoosing(false);
    setIsRolling(false);
    setSessionDrawnIds(g.sessionDrawnIds);
    setSessionChallengeIds(g.sessionChallengeIds);
    setLastPack(g.lastPack);
    setActiveCard(g.activeCard);
    setCardKind(g.cardKind);
    setSpecialNote(g.specialNote);
    setDigDeeperPrompt(g.digDeeperPrompt);
    setReversedToPlayerId(g.reversedToPlayerId);
    setPreviousResponderId(g.previousResponderId);
    setTurnRolled(g.turnRolled);
    setShowBoardCardView(g.showBoardCardView);
    setUndoStack([]);
    setCardMotion('idle');
    setMatchPhase('idle');
    setLeavingLobby(false);
    setLit(true);
    setScreen('play');
    setBusy(false);
  };

  const handleResume = () => {
    if (!savedGame || matchPhase !== 'idle' || lit || leavingLobby) return;
    clearAllTimers();
    setOpenSheet(null);
    setToast(null);
    soundEngine.playStokeFire();
    if (prefersReducedMotion()) {
      restoreGame(savedGame);
      return;
    }
    setLit(true);
    triggerPuff();
    after(550, () => setLeavingLobby(true));
    after(1050, () => restoreGame(savedGame));
  };

  const isPlaying = screen === 'play' && !isClosed;

  // Keep the table's game on this phone, saved whenever a move settles
  useEffect(() => {
    if (!isPlaying || busy || enteringPlay || (answered === 0 && !activeCard)) return;
    storeSavedGame({
      gameMode, progressionMode, selectedPacks, selectedLevels, players, boardTiles,
      currentPlayerIndex, warmthPoints, answered, levelStart, finale, everyone, sessionDrawnIds,
      sessionChallengeIds, lastPack, activeCard, cardKind, specialNote, digDeeperPrompt,
      reversedToPlayerId, previousResponderId, turnRolled, showBoardCardView,
    });
  }, [
    isPlaying, busy, enteringPlay, gameMode, progressionMode, selectedPacks, selectedLevels, players,
    boardTiles, currentPlayerIndex, warmthPoints, answered, levelStart, finale, everyone, sessionDrawnIds,
    sessionChallengeIds, lastPack, activeCard, cardKind, specialNote, digDeeperPrompt,
    reversedToPlayerId, previousResponderId, turnRolled, showBoardCardView,
  ]);

  // Nobody touches the phone while talking: keep the screen awake during a game
  useEffect(() => {
    if (!isPlaying || !navigator.wakeLock) return undefined;
    let lock = null;
    let live = true;
    const hold = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock
        .request('screen')
        .then((l) => {
          if (live) lock = l;
          else l.release();
        })
        .catch(() => {}); // Low battery mode may refuse
    };
    hold();
    document.addEventListener('visibilitychange', hold);
    return () => {
      live = false;
      document.removeEventListener('visibilitychange', hold);
      lock?.release().catch(() => {});
    };
  }, [isPlaying]);

  // === Settings & Depth Sheet Handlers ===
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
    setRoll(null);
    setChoosing(false);
    setLandedTileIndex(-1);
    setHoppingPlayerId(null);
    setCardMotion('idle');
    setLeaping(false);
    setUndoStack([]);
    setGameMode(nextMode);
    soundEngine.playCardFlip();

    if (nextMode === 'cards') {
      const cardLevel = isProgressive ? warmthToLevel(warmthPoints, players.length) : activeLevelFilter;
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

    const redrawCardIfNeeded = (targetFilter, forceRedraw = false) => {
      if (screen !== 'play' || gameMode !== 'cards' || !activeCard) return;
      const stillMatches =
        !forceRedraw &&
        (targetFilter === 'mixed' ||
          (Array.isArray(targetFilter)
            ? targetFilter.includes(Number(activeCard.level))
            : Number(activeCard.level) === Number(targetFilter)));
      if (stillMatches) return;
      clearAllTimers();
      setMatchPhase('idle');
      setLeavingLobby(false);
      setEnteringPlay(false);
      setBusy(false);
      pullTopicCard(targetFilter);
      if (!prefersReducedMotion()) {
        setCardMotion('deal');
        setMotionKey((k) => k + 1);
        after(600, () => setCardMotion('idle'));
      }
    };

    if (depthKey === 'auto') {
      setProgressionMode('progressive');
      redrawCardIfNeeded(warmthToLevel(warmthPoints, players.length), false);
      return;
    }

    if (depthKey === 'mixed') {
      setProgressionMode('free');
      setSelectedLevels([1, 2, 3, 4]);
      redrawCardIfNeeded('mixed', true);
      return;
    }

    const lv = Number(depthKey);
    let nextLevels;
    if (progressionMode === 'progressive' || selectedLevels.length >= 4) {
      // Coming from Auto or Mixed -> start clean with the tapped level
      nextLevels = [lv];
    } else if (selectedLevels.includes(lv)) {
      // Multi-select toggle OFF (keep at least 1 level selected)
      nextLevels =
        selectedLevels.length > 1 ? selectedLevels.filter((x) => x !== lv) : selectedLevels;
    } else {
      // Multi-select toggle ON (e.g. Lv.1+2 or Lv.3+4)
      nextLevels = [...selectedLevels, lv].sort((a, b) => a - b);
    }

    setProgressionMode('free');
    setSelectedLevels(nextLevels);
    redrawCardIfNeeded(nextLevels.length >= 4 ? 'mixed' : nextLevels, false);
  };

  const handleManualStoke = () => {
    if (busy || !isProgressiveBoard) return;
    const currLv = warmthToLevel(warmthPoints, players.length);
    if (currLv >= 4) return;
    setWarmthPoints(currLv * questionsPerLevel(players.length));
    setLevelStart(answered);
    triggerPuff();
    soundEngine.playStokeFire();
  };

  // === Board Mode: Throw Die (0.85s) -> Hop (0.3s/step) -> Land Pop (0.8s) -> Rise Card (0.75s) ===
  const resolveLandedTile = (pIndex, finalPos, instant = false, forEveryone = false) => {
    const tile = boardTiles[finalPos];
    const landedPlayer = players[pIndex];
    const currLv = isProgressive ? warmthToLevel(warmthPoints, players.length) : activeLevelFilter;

    // Compute exact rise origin vector from the landed tile to the card center
    const [tx, ty] = isLandscape
      ? getLandscapeBoardPoint(finalPos)
      : getPortraitBoardPoint(finalPos);
    const origin = isLandscape
      ? { fx: Math.round((tx - 632) * metrics.scale), fy: Math.round((ty - 195) * metrics.scale) }
      : { fx: Math.round((tx - 195) * metrics.scale), fy: Math.round((ty - 470) * metrics.scale) };
    setRiseOrigin(origin);

    if (forEveryone) {
      pullTopicCard(currLv, null, false);
    } else if (tile.type === 'challenge') {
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
      setLootFx((k) => k + 1);
      pullTopicCard(
        currLv,
        { kind: 'loot', playerId: landedPlayer.id },
        false
      );
    } else if (tile.type === 'stoke') {
      const nextWarmth = addWarmth({
        warmth: warmthPoints,
        gain: 2,
        playerCount: players.length,
        answersInLevel,
      });
      setWarmthPoints(nextWarmth);
      if (warmthToLevel(nextWarmth, players.length) > currLv) setLevelStart(answered);
      triggerPuff();
      soundEngine.playStokeFire();
      const boostedLv = isProgressive
        ? warmthToLevel(nextWarmth, players.length)
        : selectedLevels.length >= 4
          ? 'mixed'
          : Math.min(4, Math.max(...selectedLevels) + 1);
      pullTopicCard(
        boostedLv,
        { zh: '加柴升溫，營火更旺', en: 'Fire stoked (+2 warmth)' },
        false
      );
    } else if (tile.type === 'star') {
      const deeper = isProgressive
        ? Math.min(4, warmthToLevel(warmthPoints, players.length) + 1)
        : selectedLevels.length >= 4
          ? 4
          : Math.min(4, Math.max(...selectedLevels) + 1);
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

  // Walk the current camper `steps` tiles, name the tile, then bring up its card
  const walkSteps = (steps, wait) => {
    const pIndex = currentPlayerIndex;
    const pId = players[pIndex].id;
    const startPos = players[pIndex].position;
    const finalPos = (startPos + steps) % boardTiles.length;
    const moveTo = (position) =>
      setPlayers((prev) => prev.map((p, idx) => (idx === pIndex ? { ...p, position } : p)));

    if (prefersReducedMotion()) {
      moveTo(finalPos);
      setIsRolling(false);
      resolveLandedTile(pIndex, finalPos, true);
      return;
    }

    for (let step = 1; step <= steps; step++) {
      after(wait + (step - 1) * 300, () => {
        soundEngine.playHop();
        setHoppingPlayerId(pId);
        moveTo((startPos + step) % boardTiles.length);
      });
    }
    const arrived = wait + (steps - 1) * 300 + 260;
    after(arrived, () => {
      setHoppingPlayerId(null);
      setLandedTileIndex(finalPos);
    });
    after(arrived + 790, () => {
      setLandedTileIndex(-1);
      setIsRolling(false);
      resolveLandedTile(pIndex, finalPos, false);
    });
  };

  // 齊齊答: nobody moves; one card at the usual depth, answered by the whole table
  const startEveryone = (instant) => {
    setEveryone(true);
    setIsRolling(false);
    resolveLandedTile(currentPlayerIndex, currentPlayer.position, instant, true);
  };

  const handleRollDice = (gesture) => {
    if (busy || isRolling || turnRolled || gameMode !== 'board') return;
    clearAllTimers();
    setToast(null);

    if (finale) {
      showClosingCard('rise');
      return;
    }

    // The simulated throw decides the face, like a real die
    const vx = Number.isFinite(gesture?.vx) ? gesture.vx : 0;
    const vy = Number.isFinite(gesture?.vy) ? gesture.vy : 0;
    const instant = prefersReducedMotion();
    const path = dicePlanRef.current?.(vx, vy) || null;
    const face = path ? path.face : rollFaceIndex();
    const result = DIE_FACES[face];
    const ms = instant || !path ? 1 : path.ms;

    if (!path || instant) soundEngine.playDiceRoll();
    else soundEngine._ensureCtx();
    setBusy(true);
    setIsRolling(true);
    setLandedTileIndex(-1);
    setRoll({ id: Date.now(), face, path, landed: instant });
    if (!instant) after(ms, () => setRoll((r) => r && { ...r, landed: true }));

    if (result === 'pick') {
      if (instant) setChoosing(true);
      else {
        // Clear the die away first, it may be lying on one of the tiles
        after(ms + 450, () => setRoll((r) => r && { ...r, stowed: true }));
        after(ms + 650, () => setChoosing(true));
      }
    } else if (result === 'all') {
      if (instant) startEveryone(true);
      else {
        after(ms + 1250, () => setRoll((r) => r && { ...r, stowed: true }));
        after(ms + 1500, () => startEveryone(false));
      }
    } else {
      walkSteps(result, ms + 600);
    }
  };

  const handlePickTile = (steps) => {
    if (!choosing) return;
    setChoosing(false);
    walkSteps(steps, 60);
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

  const captureTurnSnapshot = () => ({
    activeCard,
    cardKind,
    specialNote,
    digDeeperPrompt,
    currentPlayerIndex,
    reversedToPlayerId,
    previousResponderId,
    bounceCount,
    warmthPoints,
    answered,
    levelStart,
    finale,
    everyone,
    players: players.map((p) => ({ ...p, hand: { ...p.hand } })),
    turnRolled,
    showBoardCardView,
    landedTileIndex,
  });

  // === Action 1: Burn Card ("燒咗佢" — 0.95s burn + 0.6s deal) ===
  const handleBurnCard = () => {
    if (busy || !activeCard) return;
    if (!unlimitedActions && responderHand.pass <= 0) return;
    clearAllTimers();

    const snap = captureTurnSnapshot();
    setUndoStack((prev) => [...prev.slice(-4), snap]);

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

  // === 熄火收場: one last question each, the fire drops a notch, then lights out ===
  const drawClosingCard = (usedIds) => {
    const pool = CLOSING_CARDS.filter((c) => !usedIds.includes(c.id));
    const card = pool[Math.floor(Math.random() * pool.length)];
    setCardKind('closing');
    setActiveCard(card);
    setSessionDrawnIds((prev) => [...prev, card.id]);
    return card;
  };

  const clearCard = () => {
    setIsRolling(false);
    setRoll(null);
    setChoosing(false);
    setEveryone(false);
    setActiveCard(null);
    setSpecialNote(null);
    setDigDeeperPrompt(null);
    setReversedToPlayerId(null);
    setPreviousResponderId(null);
    setBounceCount(0);
    setLeaping(false);
    setTurnRolled(false);
    setShowBoardCardView(false);
    setCardMotion('idle');
  };

  const showClosingCard = (motion) => {
    drawClosingCard(sessionDrawnIds);
    setRiseOrigin({ fx: 0, fy: isLandscape ? 0 : Math.round((384 - 470) * metrics.scale) });
    setTurnRolled(true);
    setShowBoardCardView(true);
    soundEngine.playCardFlip();
    if (prefersReducedMotion()) return;
    setCardMotion(motion);
    setMotionKey((k) => k + 1);
    setBusy(true);
    after(750, () => {
      setCardMotion('idle');
      setBusy(false);
    });
  };

  const handleStartFinale = () => {
    if ((busy && !choosing) || finale) return;
    setBusy(false);
    clearAllTimers();
    setOpenSheet(null);
    setToast(null);
    setUndoStack([]);
    setLootFx(0);
    clearCard();
    setFinale({ done: [], closed: false });
    if (gameMode === 'cards') showClosingCard('deal');
  };

  const finishClosingTurn = () => {
    const done = [...finale.done, currentPlayer.id];
    const closed = done.length >= players.length;
    clearCard();
    setFinale({ done, closed });
    soundEngine.playHop();
    if (closed) {
      setUndoStack([]);
      clearSavedGame();
      setBusy(false);
      return;
    }
    setCurrentPlayerIndex((currentPlayerIndex + 1) % players.length);
    if (gameMode === 'cards') showClosingCard('deal');
    else setBusy(false);
  };

  // === Answer Done ("XX答完" — 0.58s fly to fire, advance turn to ORIGINAL player's next!) ===
  const handleNextTurn = () => {
    if (busy || !activeCard) return;
    clearAllTimers();

    const snap = captureTurnSnapshot();

    const finishTurn = () => {
      setUndoStack((prev) => [...prev.slice(-4), snap]);
      setAnswered(answered + 1);
      setLootFx(0);
      setEveryone(false);
      setRoll(null);
      if (finale) {
        finishClosingTurn();
        return;
      }

      const nextIdx = (currentPlayerIndex + 1) % players.length;
      setCurrentPlayerIndex(nextIdx);

      let nextWarmth = warmthPoints;
      if (isProgressive) {
        const prevLv = warmthToLevel(warmthPoints, players.length);
        nextWarmth = addWarmth({
          warmth: warmthPoints,
          gain: 1,
          playerCount: players.length,
          answersInLevel: answersInLevel + 1,
        });
        setWarmthPoints(nextWarmth);
        const nextLv = warmthToLevel(nextWarmth, players.length);
        if (nextLv > prevLv) {
          setLevelStart(answered + 1);
          soundEngine.playStokeFire();
          if (gameMode === 'cards') {
            const lvMeta = getLevelMeta(nextLv);
            showToast(
              uiText(
                lang,
                `營火升溫 · 第 ${nextLv} 層 ${lvMeta.shortZh}`,
                `Fire warmed · Lv.${nextLv} ${lvMeta.shortEn}`
              )
            );
          }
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
        const nextCardLevel = isProgressive ? warmthToLevel(nextWarmth, players.length) : activeLevelFilter;
        pullTopicCard(nextCardLevel, null, false);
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

  // === Undo Previous Card ("上一題" — restores accidental Done / Burn cleanly) ===
  const handleUndoCard = () => {
    if (busy || undoStack.length === 0) return;
    clearAllTimers();
    const snap = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));

    setPlayers(snap.players);
    setCurrentPlayerIndex(snap.currentPlayerIndex);
    setWarmthPoints(snap.warmthPoints);
    setAnswered(snap.answered);
    setLevelStart(snap.levelStart);
    setFinale(snap.finale);
    setEveryone(Boolean(snap.everyone));
    setLootFx(0);
    setActiveCard(snap.activeCard);
    setCardKind(snap.cardKind);
    setSpecialNote(snap.specialNote);
    setDigDeeperPrompt(snap.digDeeperPrompt);
    setReversedToPlayerId(snap.reversedToPlayerId);
    setPreviousResponderId(snap.previousResponderId);
    setBounceCount(snap.bounceCount);
    setLeaping(false);
    setTurnRolled(snap.turnRolled);
    setShowBoardCardView(snap.showBoardCardView);
    setLandedTileIndex(snap.landedTileIndex);
    setIsRolling(false);
    setRoll(null);
    setChoosing(false);
    setHoppingPlayerId(null);

    soundEngine.playCardFlip();
    showToast(uiText(lang, '已返去上一題', 'Restored previous card'));

    if (prefersReducedMotion()) {
      setCardMotion('idle');
      setBusy(false);
    } else {
      setBusy(true);
      setCardMotion('deal');
      setMotionKey((k) => k + 1);
      after(600, () => {
        setCardMotion('idle');
        setBusy(false);
      });
    }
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
    screen === 'play' && !isLandscape && !isClosed && (gameMode === 'cards' || showBoardCardView);
  const sheetVars = { '--gy': `${metrics.sz(384 - 470)}px` };
  const showMoon = screen === 'setup' || isClosed;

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
    if (everyone) return uiText(lang, '齊齊答，人人輪流答', 'Everyone answers');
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
  }, [everyone, specialNote, players, lang]);

  const resolvedDigDeeper = useMemo(() => {
    if (!digDeeperPrompt) return null;
    const asker = players.find((p) => p.id === digDeeperPrompt.askerId);
    return {
      ...digDeeperPrompt,
      askerName: asker?.name || digDeeperPrompt.askerName,
      askerMascotId: asker?.mascotId,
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
        {!isClosed && <button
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
        </button>}

        {/* In-game Top Bar (Back + Undo Previous Card + Level Name Pill) */}
        {screen === 'play' && !isClosed && (
          <div className={`paper-play-topbar ${isLandscape ? 'is-landscape' : ''}`}>
            <div className="paper-topbar-left">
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
                    setOpenSheet('leave');
                  }
                }}
                aria-label={
                  gameMode === 'board' && showBoardCardView && !isLandscape
                    ? uiText(lang, '返回棋盤', 'Back to board')
                    : uiText(lang, '歇一歇', 'Take a break')
                }
              >
                <BackArrowIcon />
              </button>

              {undoStack.length > 0 && (
                <button
                  id="undo-card-btn"
                  type="button"
                  className="paper-undo-btn"
                  disabled={busy}
                  onClick={handleUndoCard}
                  aria-label={uiText(lang, '返上一題', 'Undo previous card')}
                >
                  <UndoIcon size={16} />
                  <span className="paper-undo-label">
                    {uiText(lang, '上一題', 'Undo')}
                  </span>
                </button>
              )}
            </div>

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
          <div
            className={`paper-toast ${
              screen === 'play' && gameMode === 'board' && !isLandscape && !showBoardCardView
                ? 'is-board-bottom'
                : isPortraitCardView
                  ? 'is-portrait-card'
                  : ''
            }`}
            role="status"
            aria-live="polite"
          >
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
            selectedLevels={selectedLevels}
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
            onOpenDepthSheet={() => setOpenSheet('depth')}
            onOpenPlayersSheet={() => setOpenSheet('players')}
            onAddPlayer={() => {
              soundEngine.playHop();
              handleChangePlayerCount(players.length + 1);
            }}
            onOpenPacksSheet={() => setOpenSheet('packs')}
            onStrikeStart={handleStrikeStart}
            savedGame={savedGame}
            onResume={handleResume}
          />
        )}

        {/* === SCREEN 2A: BOARD STAGE (Portrait Fullscreen / Landscape Left Half) === */}
        {screen === 'play' && (gameMode === 'board' || isClosed) && (
          <BoardRing
            tiles={boardTiles}
            players={players}
            currentPlayerIndex={currentPlayerIndex}
            activeLevel={activeLevel}
            puff={puff}
            isProgressive={isProgressiveBoard}
            hoppingPlayerId={hoppingPlayerId}
            landedTileIndex={landedTileIndex}
            roll={roll}
            dicePlanRef={dicePlanRef}
            choosing={choosing}
            onPickTile={handlePickTile}
            isCssRotated={isCssRotated}
            entering={enteringPlay}
            busy={busy}
            isLandscape={isLandscape}
            metrics={metrics}
            lang={lang}
            turnRolled={turnRolled && cardMotion !== 'rise' && cardMotion !== 'fly'}
            hasActiveCard={Boolean(activeCard)}
            onManualStoke={handleManualStoke}
            onRoll={handleRollDice}
            onViewCard={() => {
              setLootFx(0);
              setShowBoardCardView(true);
            }}
            cardOpen={!isLandscape && showBoardCardView}
            finale={finale}
            canClose={canClose && !finale}
            onClose={handleStartFinale}
          />
        )}

        {isClosed && (
          <CampClosed
            lang={lang}
            answered={answered}
            isLandscape={isLandscape}
            metrics={metrics}
            onHome={handleReturnHome}
          />
        )}

        {screen === 'play' && !isLandscape && !isClosed && (
          <MoonAsk
              lang={lang}
              players={players}
              responderId={activeResponderId}
              available={Boolean(activeCard) && cardKind === 'topic' && !everyone && (gameMode === 'cards' || showBoardCardView)}
              used={Boolean(resolvedDigDeeper)}
              unlimited={unlimitedActions}
              busy={busy}

              onAsk={handleDigByPlayer}
            />
        )}

        {/* === SCREEN 2B: PORTRAIT CARD VIEW (Board Card Reveal OR Pure Cards Mode) === */}
        {isPortraitCardView && (
          <main className="paper-card-screen is-floating" style={sheetVars}>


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
              isLandscape={false}
              onCardBackClick={handleRollDice}
            />

            {!finale && (
            <ResponderActionsRow
              lang={lang}
              hand={responderHand}
              hasCard={Boolean(activeCard)}
              unlimitedActions={unlimitedActions}
              busy={busy}
              onBurn={handleBurnCard}
              onReverse={everyone ? null : handleReverseCard}
            />
            )}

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
                {lootFx > 0 && <LootFly key={lootFx} lang={lang} />}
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
                {everyone ? uiText(lang, '大家答完', 'All done') : uiText(
                  lang,
                  `${activeResponder?.name || ''}答完`,
                  `${activeResponder?.name || ''} Done`
                )}
              </button>
            </div>
          </main>
        )}

        {/* === SCREEN 2C: LANDSCAPE RIGHT PANEL (Board Mode) OR CENTERED WIDE CARD (Pure Cards) === */}
        {screen === 'play' && isLandscape && !isClosed && (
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
            <MoonAsk
              lang={lang}
              players={players}
              responderId={activeResponderId}
              available={Boolean(activeCard) && cardKind === 'topic' && !everyone}
              used={Boolean(resolvedDigDeeper)}
              unlimited={unlimitedActions}
              busy={busy}
              compact
              onAsk={handleDigByPlayer}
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
              currentPlayerName={currentPlayer?.name || ''}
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
                {lootFx > 0 && <LootFly key={lootFx} lang={lang} />}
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

              {!finale && (
              <ResponderActionsRow
                lang={lang}
                hand={responderHand}
                hasCard={Boolean(activeCard)}
                unlimitedActions={unlimitedActions}
                busy={busy}
                compact
                onBurn={handleBurnCard}
                onReverse={everyone ? null : handleReverseCard}
              />
              )}

              {gameMode === 'board' && !activeCard ? (
                <button
                  id="roll-dice-btn"
                  type="button"
                  className="responder-done-btn is-compact"
                  disabled={busy}
                  onClick={handleRollDice}
                >
                  {finale ? uiText(lang, '最後一題', 'Last one') : uiText(lang, '擲骰', 'Roll')}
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
                  {everyone ? uiText(lang, '大家答完', 'All done') : uiText(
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
            selectedLevels={selectedLevels}
            soundOn={soundOn}
            crackleOn={crackleOn}
            isPhysicalLandscape={isPhysicalLandscape}
            forceLandscape={forceLandscape}
            isOffline={isOffline}
            swReady={swReady}
            onSelectMode={handleSelectMode}
            onSelectDepth={handleSelectDepth}
            onSelectLang={handleSelectLang}
            onSelectSound={(nextOn) => setSoundOn(nextOn)}
            onSelectCrackle={(nextOn) => setCrackleOn(nextOn)}
            onSelectOrientation={(nextLandscape) => {
              soundEngine.playHop();
              setForceLandscape(nextLandscape);
            }}
            onClose={() => setOpenSheet(null)}
          />
        )}

        {/* === PLAYERS & 50-AVATAR PICKER SHEET (Paper Style) === */}
        {openSheet === 'players' && (
          <PlayersSheet
            lang={lang}
            players={players}
            onChangePlayerCount={handleChangePlayerCount}
            onUpdatePlayerName={handleUpdatePlayerName}
            onSelectPlayerMascot={handleSelectPlayerMascot}
            onClose={() => setOpenSheet(null)}
          />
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
                    const duoInPack =
                      players.length > 2
                        ? getEligibleCards({
                            selectedPacks: [pack.id],
                            playerCount: 2,
                            levelFilter: 'all',
                            customCards: [],
                          }).length
                        : eligibleInPack;
                    const hasMoreForDuo = players.length > 2 && duoInPack > eligibleInPack;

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
                          {hasMoreForDuo
                            ? uiText(
                                lang,
                                `${eligibleInPack} 張（2人 ${duoInPack} 張）`,
                                `${eligibleInPack} (${duoInPack} for 2P)`
                              )
                            : `${eligibleInPack} ${uiText(lang, '張卡', 'cards')}`}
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

        {/* === TOPIC DEPTH SHEET (Paper Style — Progressive & Multi-Select Lv Picker) === */}
        {openSheet === 'depth' && (() => {
          const isAutoActive = progressionMode === 'progressive';
          const isMixedActive = !isAutoActive && selectedLevels.length >= 4;
          const totalCardsForDepth = getEligibleCards({
            selectedPacks,
            playerCount: players.length,
            levelFilter: 'all',
            customCards,
          }).length;
          const selectedEligibleCount = getEligibleCards({
            selectedPacks,
            playerCount: players.length,
            levelFilter: isAutoActive ? 'all' : activeLevelFilter,
            customCards,
          }).length;

          let doneSummaryZh;
          let doneSummaryEn;
          if (isAutoActive) {
            doneSummaryZh = '慢慢變深 · 完成';
            doneSummaryEn = 'Auto Warm-Up · Done';
          } else if (isMixedActive) {
            doneSummaryZh = `隨機深淺（${totalCardsForDepth} 張卡）· 完成`;
            doneSummaryEn = `Mixed (${totalCardsForDepth} Cards) · Done`;
          } else if (selectedLevels.length === 1) {
            doneSummaryZh = `第 ${selectedLevels[0]} 層（${selectedEligibleCount} 張卡）· 完成`;
            doneSummaryEn = `Lv.${selectedLevels[0]} (${selectedEligibleCount} Cards) · Done`;
          } else {
            doneSummaryZh = `Lv.${selectedLevels.join('+')}（${selectedEligibleCount} 張卡）· 完成`;
            doneSummaryEn = `Lv.${selectedLevels.join('+')} (${selectedEligibleCount} Cards) · Done`;
          }

          return (
            <div
              className="paper-sheet-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="depth-sheet-title"
            >
              <button
                type="button"
                className="paper-sheet-scrim"
                aria-label={uiText(lang, '關閉話題深淺', 'Close topic depth')}
                onClick={() => setOpenSheet(null)}
              />
              <div className="paper-sheet">
                <div className="paper-sheet-head">
                  <h2 id="depth-sheet-title" className="paper-sheet-title">
                    {uiText(lang, '話題深淺', 'Topic Depth')}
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
                    <button
                      id="depth-opt-auto"
                      type="button"
                      className={`paper-pack-btn is-wide ${isAutoActive ? 'is-selected' : ''}`}
                      onClick={() => {
                        handleSelectDepth('auto');
                        setOpenSheet(null);
                      }}
                    >
                      <span className="paper-pack-name">
                        {uiText(lang, '慢慢變深', 'Auto Warm-Up')}
                      </span>
                      <span className="paper-pack-meta">
                        {isAutoActive ? uiText(lang, '已選 · ', 'Selected · ') : ''}
                        {uiText(
                          lang,
                          'Lv.1 → 4 每傾幾題自動升溫',
                          'Gradual Lv.1 → 4 warmth progression'
                        )}
                      </span>
                    </button>

                    <div className="paper-depth-hint">
                      {uiText(
                        lang,
                        '自選指定層數（可複選多過一個 Lv，例如 Lv.1+2）',
                        'Pick specific levels (tap multiple to mix, e.g. Lv.1+2)'
                      )}
                    </div>

                    {LEVELS.map((lv) => {
                      const isSel =
                        !isAutoActive && !isMixedActive && selectedLevels.includes(lv.level);
                      const countInLv = getEligibleCards({
                        selectedPacks,
                        playerCount: players.length,
                        levelFilter: lv.level,
                        customCards,
                      }).length;

                      return (
                        <button
                          key={lv.level}
                          id={`depth-opt-${lv.level}`}
                          type="button"
                          className={`paper-pack-btn ${isSel ? 'is-selected' : ''}`}
                          onClick={() => handleSelectDepth(String(lv.level))}
                        >
                          <span className="paper-pack-name paper-depth-name">
                            <span
                              className="paper-depth-dot"
                              style={{ background: lv.color }}
                              aria-hidden="true"
                            />
                            <span>
                              Lv.{lv.level} {uiText(lang, lv.shortZh, lv.shortEn)}
                            </span>
                          </span>
                          <span className="paper-pack-meta">
                            {isSel ? uiText(lang, '已選 · ', 'Selected · ') : ''}
                            {countInLv} {uiText(lang, '張卡', 'cards')}
                          </span>
                        </button>
                      );
                    })}

                    <button
                      id="depth-opt-mixed"
                      type="button"
                      className={`paper-pack-btn is-wide ${isMixedActive ? 'is-selected' : ''}`}
                      onClick={() => {
                        handleSelectDepth('mixed');
                        setOpenSheet(null);
                      }}
                    >
                      <span className="paper-pack-name">
                        {uiText(lang, '隨機深淺（全部 4 層）', 'Mixed (All 4 Levels)')}
                      </span>
                      <span className="paper-pack-meta">
                        {isMixedActive ? uiText(lang, '已選 · ', 'Selected · ') : ''}
                        {uiText(
                          lang,
                          `Lv.1–4 混合抽卡 · ${totalCardsForDepth} 張卡`,
                          `All Lv.1–4 mixed · ${totalCardsForDepth} cards`
                        )}
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  id="depth-sheet-done-btn"
                  type="button"
                  className="paper-sheet-primary"
                  onClick={() => setOpenSheet(null)}
                >
                  {uiText(lang, doneSummaryZh, doneSummaryEn)}
                </button>
              </div>
            </div>
          );
        })()}

        {/* === REVERSE TARGET PICKER SHEET (Paper Style) === */}
        {openSheet === 'leave' && (
          <div className="paper-sheet-backdrop" role="dialog" aria-modal="true" aria-labelledby="leave-sheet-title">
            <button
              type="button"
              className="paper-sheet-scrim"
              aria-label={uiText(lang, '繼續玩', 'Keep playing')}
              onClick={() => setOpenSheet(null)}
            />
            <div className="paper-sheet">
              <div className="paper-sheet-head">
                <h2 id="leave-sheet-title" className="paper-sheet-title">
                  {uiText(lang, '想停一停？', 'Taking a break?')}
                </h2>
                <button
                  type="button"
                  className="paper-sheet-close"
                  onClick={() => setOpenSheet(null)}
                  aria-label={uiText(lang, '繼續玩', 'Keep playing')}
                >
                  <CloseIcon />
                </button>
              </div>
              {!finale && (
                <button id="leave-finale-btn" type="button" className="leave-choice is-fire" onClick={handleStartFinale}>
                  <b>{uiText(lang, '熄火收場', 'Put out the fire')}</b>
                  <span>{uiText(lang, '每人答多一題就散場', 'One last question each')}</span>
                </button>
              )}
              <button id="leave-home-btn" type="button" className="leave-choice" onClick={handleReturnHome}>
                <b>{uiText(lang, '返開場', 'Back to start')}</b>
                <span>{uiText(lang, '盤局會記住，之後可以繼續', 'Your game is saved for later')}</span>
              </button>
            </div>
          </div>
        )}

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
