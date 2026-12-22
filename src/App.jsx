import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Layers,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  WifiOff,
  CheckCircle2,
  X,
  Sparkles,
  RotateCw,
  Plus,
  Minus,
  Check,
  ShieldCheck,
} from 'lucide-react';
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
import AmbientSky from './components/AmbientSky';
import SetupScreen from './components/SetupScreen';
import LevelBar from './components/LevelBar';
import BoardRing from './components/BoardRing';
import CardStage from './components/CardStage';
import ActionBar, {
  FunctionActionsRow,
  ReactionStickerDock,
} from './components/ActionBar';
import ReactionOverlay from './components/ReactionOverlay';
import CustomCardModal from './components/CustomCardModal';
import { WoodenDiceIcon } from './components/CampIcons';

function makeDefaultPlayers(count = 2) {
  return Array.from({ length: count }, (_, idx) => {
    const mascot = MASCOTS[idx % MASCOTS.length];
    return {
      id: `p-${idx + 1}`,
      name: mascot.defaultPlayerZh,
      mascotId: mascot.id,
      position: 0,
    };
  });
}

function warmthToLevel(warmth) {
  if (warmth >= 9) return 4;
  if (warmth >= 6) return 3;
  if (warmth >= 3) return 2;
  return 1;
}

export default function App() {
  const [lang, setLang] = useState('both'); // 'zh' | 'both' | 'en'
  const [soundOn, setSoundOn] = useState(true);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [swReady, setSwReady] = useState(false);

  // Dual-Orientation Detection + 1-Tap Manual Landscape Toggle (for Portrait-locked phones!)
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 390,
    h: typeof window !== 'undefined' ? window.innerHeight : 780,
  }));
  const [forceLandscape, setForceLandscape] = useState(false);

  // Lobby Setup State
  const [screen, setScreen] = useState('setup');
  const [gameMode, setGameMode] = useState('board'); // 'board' | 'cards'
  const [progressionMode, setProgressionMode] = useState('progressive');
  const [selectedPacks, setSelectedPacks] = useState(['classic', 'friends']);
  const [players, setPlayers] = useState(() => makeDefaultPlayers(2));
  const [customCards, setCustomCards] = useState(() => loadCustomCards());
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [openLobbySheet, setOpenLobbySheet] = useState(null); // null | 'players' | 'packs'

  // Active Game State
  const [boardTiles, setBoardTiles] = useState(() => generateProceduralBoard());
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [warmthPoints, setWarmthPoints] = useState(0);
  const [levelFilter, setLevelFilter] = useState(1);
  const [turnNumber, setTurnNumber] = useState(1);

  const [diceValue, setDiceValue] = useState(1);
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
  const [showReversePicker, setShowReversePicker] = useState(false);

  const [sessionDrawnIds, setSessionDrawnIds] = useState([]);
  const [sessionChallengeIds, setSessionChallengeIds] = useState([]);
  const [lastPack, setLastPack] = useState(null);

  const [actionCounts, setActionCounts] = useState({
    pass: 3,
    dig: 3,
    reverse: 3,
  });

  const [stokedPulse, setStokedPulse] = useState(0);
  const [reactionBursts, setReactionBursts] = useState([]);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const rollTimersRef = useRef([]);
  const spinIntervalRef = useRef(null);

  const cancelPendingRoll = () => {
    if (spinIntervalRef.current) {
      clearInterval(spinIntervalRef.current);
      spinIntervalRef.current = null;
    }
    rollTimersRef.current.forEach(clearTimeout);
    rollTimersRef.current = [];
    setIsRolling(false);
    setHoppingPlayerId(null);
  };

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
      if (spinIntervalRef.current) clearInterval(spinIntervalRef.current);
      rollTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  // Automatically enter Landscape Tabletop Mode when rotated horizontally (phone landscape / iPad / desktop)
  // OR when user manually taps the 1-tap Rotate button on a Portrait-locked phone!
  const isPhysicalLandscape = viewport.w > viewport.h && viewport.w >= 560;
  const isLandscape = isPhysicalLandscape || forceLandscape;
  const isCssRotated = !isPhysicalLandscape && forceLandscape;

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2000);
  };

  const isProgressiveBoard = gameMode === 'board' && progressionMode === 'progressive';
  const activeLevel = useMemo(() => {
    if (screen === 'setup') return 4;
    if (isFlipped && activeCard?.level) return activeCard.level;
    if (isProgressiveBoard) return warmthToLevel(warmthPoints);
    if (levelFilter === 'mixed') return 2;
    return Number(levelFilter) || 1;
  }, [screen, isFlipped, activeCard, isProgressiveBoard, warmthPoints, levelFilter]);

  const currentPlayer = players[currentPlayerIndex] || players[0];
  const currentMascot = getMascotById(currentPlayer?.mascotId);

  // === Setup Handlers ===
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
      const added = [];
      for (let i = prev.length; i < clamped; i++) {
        const mascot = MASCOTS[i % MASCOTS.length];
        added.push({
          id: `p-${Date.now()}-${i}`,
          name: mascot.defaultPlayerZh,
          mascotId: mascot.id,
          position: 0,
        });
      }
      return [...prev, ...added];
    });
  };

  const handleUpdatePlayerName = (playerId, name) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, name } : p))
    );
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

  // === Custom Cards (Offline localStorage) ===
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
  const pullTopicCard = (overrideLevel = null, note = null) => {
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
      showToast(uiText(lang, '轉另一個 Level 或主題包試下', 'Try another level or pack'));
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
  };

  const pullChallengeCard = () => {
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
  };

  // === Launch Session ===
  const handleStartGame = () => {
    const sanitizedPlayers = players.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `P${idx + 1}`,
      position: 0,
    }));
    setPlayers(sanitizedPlayers);
    setBoardTiles(generateProceduralBoard());
    setCurrentPlayerIndex(0);
    setWarmthPoints(0);
    setTurnNumber(1);
    setTurnRolled(false);
    setShowBoardCardView(false);
    setIsRolling(false);
    setDiceValue(1);
    setSessionDrawnIds([]);
    setSessionChallengeIds([]);
    setLastPack(null);
    setActionCounts({ pass: 3, dig: 3, reverse: 3 });
    setActiveCard(null);
    setIsFlipped(false);
    setSpecialNote(null);
    setDigDeeperPrompt(null);
    setReversedToPlayer(null);

    if (gameMode === 'cards') {
      setLevelFilter(1);
    }

    soundEngine.playStokeFire();
    setStokedPulse((n) => n + 1);
    setScreen('play');
  };

  // === Board Mode: Roll Dice -> Hop -> Auto Flip Card ===
  const handleRollDice = () => {
    if (isRolling || turnRolled) return;
    cancelPendingRoll();
    setIsRolling(true);
    setIsFlipped(false);
    setActiveCard(null);
    setSpecialNote(null);
    setDigDeeperPrompt(null);
    setReversedToPlayer(null);
    soundEngine.playDiceRoll();

    const steps = Math.floor(Math.random() * 4) + 1;

    let ticks = 0;
    spinIntervalRef.current = setInterval(() => {
      ticks += 1;
      setDiceValue(((ticks + Math.floor(Math.random() * 6)) % 6) + 1);
      if (ticks >= 7) {
        clearInterval(spinIntervalRef.current);
        spinIntervalRef.current = null;
        setDiceValue(steps);
        animatePlayerHops(steps);
      }
    }, 65);
  };

  const animatePlayerHops = (steps) => {
    const pIndex = currentPlayerIndex;
    const pId = players[pIndex].id;
    const startPos = players[pIndex].position;
    const tileCount = boardTiles.length;

    rollTimersRef.current.forEach(clearTimeout);
    rollTimersRef.current = [];

    for (let step = 1; step <= steps; step++) {
      const timer = setTimeout(() => {
        const nextPos = (startPos + step) % tileCount;
        soundEngine.playHop();
        setHoppingPlayerId(pId);
        setPlayers((prev) =>
          prev.map((p, idx) => (idx === pIndex ? { ...p, position: nextPos } : p))
        );

        if (step === steps) {
          const finishTimer = setTimeout(() => {
            setHoppingPlayerId(null);
            setIsRolling(false);
            setTurnRolled(true);
            resolveBoardTile(boardTiles[nextPos]);
          }, 280);
          rollTimersRef.current.push(finishTimer);
        }
      }, step * 210);
      rollTimersRef.current.push(timer);
    }
  };

  const resolveBoardTile = (tile) => {
    const currWarmth = warmthPoints;
    const currLv = isProgressiveBoard
      ? warmthToLevel(currWarmth)
      : levelFilter === 'mixed'
        ? 'mixed'
        : Number(levelFilter);

    if (tile.type === 'challenge') {
      pullChallengeCard();
    } else if (tile.type === 'loot') {
      setActionCounts((prev) => ({
        pass: prev.pass + 1,
        dig: prev.dig + 1,
        reverse: prev.reverse + 1,
      }));
      soundEngine.playReaction();
      pullTopicCard(
        currLv,
        uiText(lang, '營地補給 · 全部功能卡 +1', 'Supply Drop · All Actions +1')
      );
    } else if (tile.type === 'stoke') {
      const nextWarmth = currWarmth + 2;
      setWarmthPoints(nextWarmth);
      setStokedPulse((n) => n + 1);
      soundEngine.playStokeFire();
      const boostedLv = isProgressiveBoard
        ? warmthToLevel(nextWarmth)
        : levelFilter === 'mixed'
          ? 'mixed'
          : Math.min(4, Number(levelFilter) + 1);
      pullTopicCard(
        boostedLv,
        uiText(lang, '加柴升溫 · 夜空更深', 'Fire Stoked · Deeper Level')
      );
    } else if (tile.type === 'star') {
      const deeperLv = currLv === 'mixed' ? 4 : Math.min(4, Number(currLv) + 1);
      soundEngine.playDigDeeper();
      pullTopicCard(
        deeperLv,
        uiText(lang, `星夜深潛 · 直達 Lv.${deeperLv}`, `Deep Spark · Lv.${deeperLv}`)
      );
    } else {
      pullTopicCard(currLv);
    }

    setShowBoardCardView(true);
    const flipTimer = setTimeout(() => {
      soundEngine.playCardFlip();
      setIsFlipped(true);
    }, 240);
    rollTimersRef.current.push(flipTimer);
  };

  // === Card Flip Trigger ===
  const handleCardBackTap = () => {
    if (gameMode === 'board' && !turnRolled) {
      handleRollDice();
      return;
    }
    if (!activeCard) {
      const drawn = pullTopicCard();
      if (!drawn) return;
    }
    soundEngine.playCardFlip();
    setIsFlipped(true);
  };

  // === Next Turn / Next Card ===
  const handleNextTurn = () => {
    cancelPendingRoll();
    const nextIdx = (currentPlayerIndex + 1) % players.length;
    setCurrentPlayerIndex(nextIdx);
    setTurnNumber((n) => n + 1);

    if (isProgressiveBoard) {
      const prevLv = warmthToLevel(warmthPoints);
      const nextWarmth = warmthPoints + 1;
      setWarmthPoints(nextWarmth);
      const nextLv = warmthToLevel(nextWarmth);
      if (nextLv > prevLv) {
        const meta = getLevelMeta(nextLv);
        setStokedPulse((n) => n + 1);
        soundEngine.playStokeFire();
        showToast(
          uiText(lang, `已升溫至 Lv.${meta.level} ${meta.shortZh}`, `Warmed up to Lv.${meta.level}`)
        );
      }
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
      setIsSwapping(true);
      soundEngine.playCardFlip();
      setTimeout(() => {
        const drawn = pullTopicCard();
        if (drawn) setIsFlipped(true);
        setIsSwapping(false);
      }, 160);
    }
  };

  // === Function Cards ===
  const unlimitedActions = gameMode === 'cards';

  const handlePassCard = () => {
    if (!isFlipped) return;
    if (!unlimitedActions && actionCounts.pass <= 0) return;
    if (!unlimitedActions) {
      setActionCounts((prev) => ({ ...prev, pass: prev.pass - 1 }));
    }
    setIsSwapping(true);
    soundEngine.playCardFlip();
    setTimeout(() => {
      if (cardKind === 'challenge') pullChallengeCard();
      else pullTopicCard(activeCard?.level || null);
      setIsSwapping(false);
    }, 160);
  };

  const handleDigDeeper = () => {
    if (!isFlipped || cardKind !== 'topic' || !activeCard) return;
    if (!unlimitedActions && actionCounts.dig <= 0) return;
    if (!unlimitedActions && !digDeeperPrompt) {
      setActionCounts((prev) => ({ ...prev, dig: prev.dig - 1 }));
    }
    const prompt = pickRandomDigDeeper(activeCard, digDeeperPrompt?.zh);
    setDigDeeperPrompt(prompt);
    soundEngine.playDigDeeper();
  };

  const activeResponderId = reversedToPlayer?.id || currentPlayer?.id;

  const handleReverseCard = () => {
    if (!isFlipped) return;
    if (!unlimitedActions && actionCounts.reverse <= 0) return;
    const eligibleTargets = players.filter((p) => p.id !== activeResponderId);
    if (eligibleTargets.length === 1) {
      applyReverseTarget(eligibleTargets[0]);
    } else if (eligibleTargets.length > 1) {
      setShowReversePicker(true);
    }
  };

  const applyReverseTarget = (targetPlayer) => {
    if (!unlimitedActions) {
      setActionCounts((prev) => ({ ...prev, reverse: prev.reverse - 1 }));
    }
    setReversedToPlayer(targetPlayer);
    setShowReversePicker(false);
    soundEngine.playReverse();
  };

  // === Illustrated Reaction Stickers ===
  const handleTriggerReaction = (sticker) => {
    soundEngine.playReaction();
    const uid = `${Date.now()}-${Math.random()}`;
    const burst = {
      ...sticker,
      uid,
      leftPct: isLandscape ? 32 + Math.random() * 44 : 16 + Math.random() * 68,
      sway: (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 22),
    };
    setReactionBursts((prev) => [...prev.slice(-8), burst]);
    setTimeout(() => {
      setReactionBursts((prev) => prev.filter((b) => b.uid !== uid));
    }, 2000);
  };

  const handleManualStoke = () => {
    const currLv = warmthToLevel(warmthPoints);
    const nextThreshold = currLv === 1 ? 3 : currLv === 2 ? 6 : 9;
    setWarmthPoints(nextThreshold);
    setStokedPulse((n) => n + 1);
    soundEngine.playStokeFire();
    const nextMeta = getLevelMeta(Math.min(4, currLv + 1));
    showToast(uiText(lang, `已升至 Lv.${nextMeta.level}`, `Now at Lv.${nextMeta.level}`));
  };

  const handleToggleInGameMode = () => {
    cancelPendingRoll();
    const nextMode = gameMode === 'board' ? 'cards' : 'board';
    setGameMode(nextMode);
    setShowBoardCardView(false);
    soundEngine.playCardFlip();
    if (nextMode === 'cards') {
      if (isProgressiveBoard) setLevelFilter(warmthToLevel(warmthPoints));
    } else {
      setTurnRolled(Boolean(activeCard && isFlipped));
    }
  };

  const handleSelectFreeLevel = (nextLv) => {
    setLevelFilter(nextLv);
    soundEngine.playHop();
    if (gameMode === 'cards' && isFlipped) {
      setIsSwapping(true);
      setTimeout(() => {
        pullTopicCard(nextLv);
        setIsSwapping(false);
      }, 150);
    }
  };

  // Portrait separates Board Stage & Card Reveal Stage; Landscape shows Left-Board + Right-Card simultaneously!
  const isPortraitBoardView =
    screen === 'play' && !isLandscape && gameMode === 'board' && !showBoardCardView;
  const isPortraitCardView =
    screen === 'play' && !isLandscape && (gameMode === 'cards' || showBoardCardView);

  const frameClass = [
    'app-frame',
    screen === 'setup' ? 'is-home' : '',
    isLandscape ? 'is-landscape' : 'is-portrait',
    isCssRotated ? 'is-rotated-90' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="app-viewport" data-level={activeLevel}>
      <AmbientSky level={activeLevel} stokedPulse={stokedPulse} />

      {/* App Frame contains ALL sheets, overlays & toasts so 1-tap 90deg rotation works 100% natively! */}
      <div className={frameClass}>
        <ReactionOverlay bursts={reactionBursts} lang={lang} />

        {toast && (
          <div className="toast-banner" role="status">
            {toast}
          </div>
        )}

        {screen === 'setup' && (
          <div className="home-bg-layer" aria-hidden="true">
            <img
              src={isLandscape ? '/art/campfire_hero.webp' : '/art/home_backdrop.webp'}
              alt=""
              className="home-bg-img"
            />
            <div className="home-bg-scrim" />
          </div>
        )}

        {/* Slim Native Top App Bar */}
        <header className="top-bar">
          <div className="top-bar-left">
            {screen === 'setup' ? (
              <span
                className={`offline-badge ${isOffline ? 'is-offline' : ''}`}
                id="offline-status-badge"
              >
                {isOffline ? <WifiOff size={12} /> : <CheckCircle2 size={12} />}
                <span>
                  {isOffline
                    ? uiText(lang, '離線中', 'Offline')
                    : swReady
                      ? uiText(lang, '可離線', 'Offline Ready')
                      : uiText(lang, '支援離線', 'Offline')}
                </span>
              </span>
            ) : !isLandscape && showBoardCardView ? (
              <button
                id="peek-board-btn"
                type="button"
                className="icon-btn"
                onClick={() => setShowBoardCardView(false)}
              >
                <ArrowLeft size={15} />
                <span>{uiText(lang, '棋盤', 'Board')}</span>
              </button>
            ) : (
              <>
                <button
                  id="back-to-setup-btn"
                  type="button"
                  className="icon-btn icon-only"
                  onClick={() => {
                    cancelPendingRoll();
                    setScreen('setup');
                  }}
                  aria-label={uiText(lang, '大堂', 'Home')}
                >
                  <ArrowLeft size={15} />
                </button>
                <button
                  id="switch-ingame-mode-btn"
                  type="button"
                  className="icon-btn"
                  onClick={handleToggleInGameMode}
                >
                  {gameMode === 'board' ? <Layers size={14} /> : <Compass size={14} />}
                  <span>
                    {gameMode === 'board'
                      ? uiText(lang, '純卡', 'Cards')
                      : uiText(lang, '棋盤', 'Board')}
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Landscape Center Top-Bar Slot: Inline Warmth/Level (Board) OR Active Camper Pill (Pure Cards) */}
          {screen === 'play' && isLandscape && gameMode === 'board' && (
            <div className="top-bar-center">
              <LevelBar
                lang={lang}
                variant="inline-pill"
                isProgressive={isProgressiveBoard}
                activeLevel={activeLevel}
                levelFilter={levelFilter}
                onSelectLevelFilter={handleSelectFreeLevel}
                warmthPoints={warmthPoints}
                onStokeFire={handleManualStoke}
              />
            </div>
          )}

          {screen === 'play' && isLandscape && gameMode === 'cards' && (
            <div className="top-bar-center">
              <div className="top-camper-pill">
                <img src={currentMascot.image} alt={currentPlayer.name} />
                <span id="current-player-name">{currentPlayer.name}</span>
                <div className="turn-roster-dots" aria-hidden="true">
                  {players.map((p, idx) => (
                    <img
                      key={p.id}
                      src={getMascotById(p.mascotId).image}
                      alt=""
                      className={`mini-roster-avatar ${idx === currentPlayerIndex ? 'active' : ''}`}
                    />
                  ))}
                </div>
                <button
                  id="ingame-custom-btn"
                  type="button"
                  className="icon-btn icon-only tiny"
                  onClick={() => setShowCustomModal(true)}
                  aria-label={uiText(lang, '牌庫', 'Deck')}
                >
                  <SlidersHorizontal size={13} />
                </button>
              </div>
            </div>
          )}

          <div className="top-bar-right">
            <div className="lang-toggle" role="group" aria-label="Language">
              <button
                id="lang-zh"
                type="button"
                className={`lang-chip ${lang === 'zh' ? 'active' : ''}`}
                onClick={() => setLang('zh')}
              >
                中
              </button>
              <button
                id="lang-both"
                type="button"
                className={`lang-chip ${lang === 'both' ? 'active' : ''}`}
                onClick={() => setLang('both')}
              >
                雙語
              </button>
              <button
                id="lang-en"
                type="button"
                className={`lang-chip ${lang === 'en' ? 'active' : ''}`}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </div>

            {!isPhysicalLandscape && (
              <button
                id="rotate-layout-btn"
                type="button"
                className={`icon-btn icon-only ${forceLandscape ? 'is-active-toggle' : ''}`}
                onClick={() => {
                  soundEngine.playHop();
                  setForceLandscape((v) => !v);
                }}
                aria-label={uiText(lang, '切換橫屏', 'Toggle Landscape')}
                title={uiText(lang, '一鍵轉橫屏桌遊模式', 'Toggle Landscape Tabletop')}
              >
                <RotateCw size={14} />
              </button>
            )}

            <button
              id="sound-toggle-btn"
              type="button"
              className="icon-btn icon-only"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Mute' : 'Unmute'}
            >
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
          </div>
        </header>

        {/* === SCREEN 1: HOME (Responsive Portrait Full-Bleed OR Landscape Split) === */}
        {screen === 'setup' && (
          <SetupScreen
            lang={lang}
            gameMode={gameMode}
            setGameMode={setGameMode}
            progressionMode={progressionMode}
            setProgressionMode={setProgressionMode}
            selectedPacks={selectedPacks}
            players={players}
            customCards={customCards}
            onStartGame={handleStartGame}
            onOpenPlayersSheet={() => setOpenLobbySheet('players')}
            onOpenPacksSheet={() => setOpenLobbySheet('packs')}
            onOpenCustomModal={() => setShowCustomModal(true)}
          />
        )}

        {/* === PORTRAIT MODE: FULL-SCREEN BOARD STAGE === */}
        {isPortraitBoardView && (
          <main className="app-stage">
            <LevelBar
              lang={lang}
              isProgressive={isProgressiveBoard}
              activeLevel={activeLevel}
              levelFilter={levelFilter}
              onSelectLevelFilter={handleSelectFreeLevel}
              warmthPoints={warmthPoints}
              onStokeFire={handleManualStoke}
            />

            <section className="turn-pill-row" aria-label="Current player">
              <img
                src={currentMascot.image}
                alt={currentPlayer.name}
                className="turn-avatar"
              />
              <div className="turn-text">
                <span className="turn-kicker">{uiText(lang, '輪到你', 'Your Turn')}</span>
                <span className="turn-name" id="current-player-name">
                  {currentPlayer.name}
                </span>
              </div>
              <div className="turn-roster-dots" aria-hidden="true">
                {players.map((p, idx) => (
                  <img
                    key={p.id}
                    src={getMascotById(p.mascotId).image}
                    alt=""
                    className={`mini-roster-avatar ${idx === currentPlayerIndex ? 'active' : ''}`}
                  />
                ))}
              </div>
              <button
                id="ingame-custom-btn"
                type="button"
                className="icon-btn icon-only"
                onClick={() => setShowCustomModal(true)}
                aria-label={uiText(lang, '牌庫', 'Deck')}
              >
                <SlidersHorizontal size={14} />
              </button>
            </section>

            <BoardRing
              tiles={boardTiles}
              players={players}
              currentPlayerIndex={currentPlayerIndex}
              activeLevel={activeLevel}
              hoppingPlayerId={hoppingPlayerId}
              lang={lang}
            />

            <div className="board-bottom-dock">
              {turnRolled && activeCard ? (
                <button
                  id="reopen-card-btn"
                  type="button"
                  className="primary-cta"
                  onClick={() => setShowBoardCardView(true)}
                >
                  <Sparkles size={18} />
                  <span>{uiText(lang, '睇返今輪卡牌', 'View Current Card')}</span>
                </button>
              ) : (
                <button
                  id="roll-dice-btn"
                  type="button"
                  className="primary-cta dice-primary-cta"
                  disabled={isRolling}
                  onClick={handleRollDice}
                >
                  <span className={`dice-svg-wrap ${isRolling ? 'rolling' : ''}`}>
                    <WoodenDiceIcon value={diceValue || 1} size={24} />
                  </span>
                  <span>
                    {isRolling
                      ? uiText(lang, '擲骰中…', 'Rolling…')
                      : uiText(lang, '擲骰行棋', 'Roll Dice')}
                  </span>
                </button>
              )}
            </div>
          </main>
        )}

        {/* === PORTRAIT MODE: FULL-SCREEN CARD STAGE (Pure Cards OR Board Card Overlay) === */}
        {isPortraitCardView && (
          <main className="app-stage card-mode-stage">
            {gameMode === 'cards' && (
              <LevelBar
                lang={lang}
                isProgressive={false}
                activeLevel={activeLevel}
                levelFilter={levelFilter}
                onSelectLevelFilter={handleSelectFreeLevel}
                warmthPoints={warmthPoints}
                onStokeFire={handleManualStoke}
              />
            )}

            <section className="turn-pill-row compact" aria-label="Current player">
              <img
                src={currentMascot.image}
                alt={currentPlayer.name}
                className="turn-avatar small"
              />
              <div className="turn-text">
                <span className="turn-name" id="current-player-name">
                  {currentPlayer.name}
                </span>
              </div>
              <div className="turn-roster-dots" aria-hidden="true">
                {players.map((p, idx) => (
                  <img
                    key={p.id}
                    src={getMascotById(p.mascotId).image}
                    alt=""
                    className={`mini-roster-avatar ${idx === currentPlayerIndex ? 'active' : ''}`}
                  />
                ))}
              </div>
              <button
                id="ingame-custom-btn"
                type="button"
                className="icon-btn icon-only"
                onClick={() => setShowCustomModal(true)}
                aria-label={uiText(lang, '牌庫', 'Deck')}
              >
                <SlidersHorizontal size={14} />
              </button>
            </section>

            <CardStage
              lang={lang}
              activeCard={activeCard}
              cardKind={cardKind}
              isFlipped={isFlipped}
              isSwapping={isSwapping}
              onFlip={handleCardBackTap}
              digDeeperPrompt={digDeeperPrompt}
              reversedToPlayer={reversedToPlayer}
              turnNumber={turnNumber}
              specialNote={specialNote}
              canDrawDirectly={gameMode === 'cards' || turnRolled}
            />

            <div className="card-bottom-dock">
              <ActionBar
                lang={lang}
                isFlipped={isFlipped}
                cardKind={cardKind}
                unlimitedActions={unlimitedActions}
                actionCounts={actionCounts}
                onPass={handlePassCard}
                onDigDeeper={handleDigDeeper}
                onReverse={handleReverseCard}
                onReaction={handleTriggerReaction}
              />

              <button
                id="next-turn-btn"
                type="button"
                className="primary-cta compact-cta"
                onClick={isFlipped ? handleNextTurn : handleCardBackTap}
              >
                <span>
                  {!isFlipped
                    ? uiText(lang, '翻開卡牌', 'Flip Card')
                    : gameMode === 'board'
                      ? uiText(lang, '下一位玩家', 'Next Camper')
                      : uiText(lang, '下一張卡', 'Next Card')}
                </span>
                <ArrowRight size={18} />
              </button>
            </div>
          </main>
        )}

        {/* === LANDSCAPE TABLETOP MODE: LEFT WOODEN BOARD + RIGHT HEIRLOOM CARD + STICKER RAIL === */}
        {screen === 'play' && isLandscape && gameMode === 'board' && (
          <main className="landscape-tabletop is-board-tabletop">
            <div className="landscape-board-col">
              <BoardRing
                tiles={boardTiles}
                players={players}
                currentPlayerIndex={currentPlayerIndex}
                activeLevel={activeLevel}
                hoppingPlayerId={hoppingPlayerId}
                lang={lang}
              />
            </div>

            <div className="landscape-card-col">
              <section className="turn-pill-row compact" aria-label="Current player">
                <img
                  src={currentMascot.image}
                  alt={currentPlayer.name}
                  className="turn-avatar small"
                />
                <div className="turn-text">
                  <span className="turn-name" id="current-player-name">
                    {currentPlayer.name}
                  </span>
                </div>
                <div className="turn-roster-dots" aria-hidden="true">
                  {players.map((p, idx) => (
                    <img
                      key={p.id}
                      src={getMascotById(p.mascotId).image}
                      alt=""
                      className={`mini-roster-avatar ${idx === currentPlayerIndex ? 'active' : ''}`}
                    />
                  ))}
                </div>
                <button
                  id="ingame-custom-btn"
                  type="button"
                  className="icon-btn icon-only tiny"
                  onClick={() => setShowCustomModal(true)}
                  aria-label={uiText(lang, '牌庫', 'Deck')}
                >
                  <SlidersHorizontal size={13} />
                </button>
              </section>

              <CardStage
                lang={lang}
                activeCard={activeCard}
                cardKind={cardKind}
                isFlipped={isFlipped}
                isSwapping={isSwapping}
                onFlip={handleCardBackTap}
                digDeeperPrompt={digDeeperPrompt}
                reversedToPlayer={reversedToPlayer}
                turnNumber={turnNumber}
                specialNote={specialNote}
                canDrawDirectly={turnRolled}
              />

              <div className="landscape-action-row">
                <FunctionActionsRow
                  lang={lang}
                  isFlipped={isFlipped}
                  cardKind={cardKind}
                  unlimitedActions={false}
                  actionCounts={actionCounts}
                  onPass={handlePassCard}
                  onDigDeeper={handleDigDeeper}
                  onReverse={handleReverseCard}
                  compact
                />

                {!turnRolled ? (
                  <button
                    id="roll-dice-btn"
                    type="button"
                    className="primary-cta landscape-cta"
                    disabled={isRolling}
                    onClick={handleRollDice}
                  >
                    <span className={`dice-svg-wrap ${isRolling ? 'rolling' : ''}`}>
                      <WoodenDiceIcon value={diceValue || 1} size={20} />
                    </span>
                    <span>
                      {isRolling ? uiText(lang, '擲骰中', 'Rolling') : uiText(lang, '擲骰', 'Roll')}
                    </span>
                  </button>
                ) : (
                  <button
                    id="next-turn-btn"
                    type="button"
                    className="primary-cta landscape-cta"
                    onClick={handleNextTurn}
                  >
                    <span>{uiText(lang, '下一位', 'Next')}</span>
                    <ArrowRight size={16} />
                  </button>
                )}
              </div>
            </div>

            <ReactionStickerDock lang={lang} onReaction={handleTriggerReaction} vertical />
          </main>
        )}

        {/* === LANDSCAPE TABLETOP MODE: PURE CARDS (LEFT LEVEL RAIL + WIDE CARD + RIGHT STICKER RAIL) === */}
        {screen === 'play' && isLandscape && gameMode === 'cards' && (
          <main className="landscape-tabletop is-cards-tabletop">
            <LevelBar
              lang={lang}
              variant="rail"
              isProgressive={false}
              activeLevel={activeLevel}
              levelFilter={levelFilter}
              onSelectLevelFilter={handleSelectFreeLevel}
              warmthPoints={warmthPoints}
              onStokeFire={handleManualStoke}
            />

            <div className="landscape-card-col">
              <CardStage
                lang={lang}
                activeCard={activeCard}
                cardKind={cardKind}
                isFlipped={isFlipped}
                isSwapping={isSwapping}
                onFlip={handleCardBackTap}
                digDeeperPrompt={digDeeperPrompt}
                reversedToPlayer={reversedToPlayer}
                turnNumber={turnNumber}
                specialNote={specialNote}
                canDrawDirectly
              />

              <div className="landscape-action-row">
                <FunctionActionsRow
                  lang={lang}
                  isFlipped={isFlipped}
                  cardKind={cardKind}
                  unlimitedActions
                  actionCounts={actionCounts}
                  onPass={handlePassCard}
                  onDigDeeper={handleDigDeeper}
                  onReverse={handleReverseCard}
                  compact
                />

                <button
                  id="next-turn-btn"
                  type="button"
                  className="primary-cta landscape-cta"
                  onClick={isFlipped ? handleNextTurn : handleCardBackTap}
                >
                  <span>
                    {!isFlipped
                      ? uiText(lang, '翻牌', 'Flip')
                      : uiText(lang, '下一張', 'Next')}
                  </span>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            <ReactionStickerDock lang={lang} onReaction={handleTriggerReaction} vertical />
          </main>
        )}

        {/* Reverse Target Picker Sheet */}
        {showReversePicker && (
          <div
            className="modal-backdrop"
            onClick={() => setShowReversePicker(false)}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="sheet-handle" />
              <div className="modal-header">
                <h2 className="modal-title">
                  {uiText(lang, '反彈俾邊位？', 'Bounce to who?')}
                </h2>
                <button
                  type="button"
                  className="icon-btn icon-only"
                  onClick={() => setShowReversePicker(false)}
                >
                  <X size={16} />
                </button>
              </div>
              <div className="target-grid">
                {players
                  .filter((p) => p.id !== activeResponderId)
                  .map((p) => {
                    const m = getMascotById(p.mascotId);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        className="target-btn"
                        onClick={() => applyReverseTarget(p)}
                      >
                        <img src={m.image} alt={p.name} />
                        <span style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</span>
                      </button>
                    );
                  })}
              </div>
            </div>
          </div>
        )}

        {/* === FULL-BLEED PLAYERS & MASCOTS SHEET === */}
        {openLobbySheet === 'players' && (
          <div
            className="modal-backdrop"
            onClick={() => setOpenLobbySheet(null)}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="sheet-handle" />
              <div className="modal-header">
                <h2 className="modal-title">{uiText(lang, '玩家與公仔', 'Campers')}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="stepper">
                    <button
                      id="player-minus-btn"
                      type="button"
                      className="stepper-btn"
                      disabled={players.length <= 2}
                      onClick={() => handleChangePlayerCount(players.length - 1)}
                      aria-label="Decrease players"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="stepper-val" id="player-count-display">
                      {players.length} {lang === 'en' ? 'P' : '人'}
                    </span>
                    <button
                      id="player-plus-btn"
                      type="button"
                      className="stepper-btn"
                      disabled={players.length >= 8}
                      onClick={() => handleChangePlayerCount(players.length + 1)}
                      aria-label="Increase players"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="icon-btn icon-only"
                    onClick={() => setOpenLobbySheet(null)}
                    aria-label="Close"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="smart-filter-pill" id="player-filter-banner">
                <ShieldCheck size={14} style={{ flexShrink: 0 }} />
                <span>
                  {players.length === 2
                    ? uiText(lang, '2人模式：自動隱藏多人指人卡', '2P Mode: Group cards hidden')
                    : uiText(
                        lang,
                        `${players.length}人模式：已解鎖多人挑戰卡`,
                        `${players.length}P Mode: Group cards unlocked`
                      )}
                </span>
              </div>

              <div className="mascot-grid">
                {players.map((player, idx) => {
                  const mascot = getMascotById(player.mascotId);
                  return (
                    <div className="mascot-card" key={player.id}>
                      <button
                        type="button"
                        className="mascot-avatar-btn"
                        onClick={() => handleCyclePlayerMascot(player.id)}
                        title={uiText(lang, '按公仔換造型', 'Tap to swap')}
                      >
                        <img src={mascot.image} alt={mascot.nameEn} />
                      </button>
                      <input
                        type="text"
                        className="mascot-name-input"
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

              <button
                type="button"
                className="primary-cta"
                onClick={() => setOpenLobbySheet(null)}
              >
                {uiText(lang, '完成', 'Done')}
              </button>
            </div>
          </div>
        )}

        {/* === FULL-BLEED TOPIC PACKS GALLERY SHEET === */}
        {openLobbySheet === 'packs' && (
          <div
            className="modal-backdrop"
            onClick={() => setOpenLobbySheet(null)}
            role="dialog"
            aria-modal="true"
          >
            <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="sheet-handle" />
              <div className="modal-header">
                <h2 className="modal-title">{uiText(lang, '揀選話題包', 'Topic Packs')}</h2>
                <button
                  type="button"
                  className="icon-btn icon-only"
                  onClick={() => setOpenLobbySheet(null)}
                  aria-label="Close"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="pack-art-grid">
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
                      className={`pack-art-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleTogglePack(pack.id)}
                    >
                      <img src={pack.art} alt={pack.nameEn} className="pack-art-img" />
                      <div className="art-choice-scrim" />
                      <span className="pack-art-count">{eligibleInPack}</span>
                      {isSelected && (
                        <span className="art-check-dot" aria-hidden="true">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                      <span className="pack-art-title">
                        {uiText(lang, pack.nameZh, pack.nameEn)}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                className="primary-cta"
                onClick={() => setOpenLobbySheet(null)}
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
        )}

        {/* Custom Cards Modal */}
        {showCustomModal && (
          <CustomCardModal
            lang={lang}
            customCards={customCards}
            onAddCustomCard={handleAddCustomCard}
            onDeleteCustomCard={handleDeleteCustomCard}
            onResetSeenHistory={handleResetSeenHistory}
            onClose={() => setShowCustomModal(false)}
          />
        )}
      </div>
    </div>
  );
}
