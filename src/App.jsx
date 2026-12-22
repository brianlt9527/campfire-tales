import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Volume2,
  VolumeX,
  WifiOff,
  CheckCircle2,
  X,
} from 'lucide-react';
import { MASCOTS, getMascotById } from './data/mascots';
import { getLevelMeta, t } from './data/packs';
import {
  clearSeenHistory,
  drawSmartCard,
  drawSmartChallenge,
  generateProceduralBoard,
  loadCustomCards,
  pickRandomDigDeeper,
  saveCustomCards,
} from './engine/deckEngine';
import { soundEngine } from './engine/soundEngine';
import AmbientSky from './components/AmbientSky';
import CampfireFlame from './components/CampfireFlame';
import SetupScreen from './components/SetupScreen';
import LevelBar from './components/LevelBar';
import BoardRing from './components/BoardRing';
import CardStage from './components/CardStage';
import ActionBar from './components/ActionBar';
import ReactionOverlay from './components/ReactionOverlay';
import CustomCardModal from './components/CustomCardModal';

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
  // === Global Settings & Offline Status ===
  const [lang, setLang] = useState('both'); // 'zh' | 'both' | 'en'
  const [soundOn, setSoundOn] = useState(true);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [swReady, setSwReady] = useState(false);

  // === Lobby Setup State ===
  const [screen, setScreen] = useState('setup'); // 'setup' | 'play'
  const [gameMode, setGameMode] = useState('board'); // 'board' | 'cards'
  const [progressionMode, setProgressionMode] = useState('progressive'); // 'progressive' | 'free'
  const [selectedPacks, setSelectedPacks] = useState(['classic', 'friends']);
  const [players, setPlayers] = useState(() => makeDefaultPlayers(2));
  const [customCards, setCustomCards] = useState(() => loadCustomCards());
  const [showCustomModal, setShowCustomModal] = useState(false);

  // === Active Game State ===
  const [boardTiles, setBoardTiles] = useState(() => generateProceduralBoard());
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [warmthPoints, setWarmthPoints] = useState(0);
  const [levelFilter, setLevelFilter] = useState(1); // 'mixed' | 1 | 2 | 3 | 4
  const [turnNumber, setTurnNumber] = useState(1);

  const [diceValue, setDiceValue] = useState(1);
  const [isRolling, setIsRolling] = useState(false);
  const [hoppingPlayerId, setHoppingPlayerId] = useState(null);
  const [turnRolled, setTurnRolled] = useState(false);

  const [activeCard, setActiveCard] = useState(null);
  const [cardKind, setCardKind] = useState('topic'); // 'topic' | 'challenge'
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

  // === Animations, Reactions & Toasts ===
  const [stokedPulse, setStokedPulse] = useState(0);
  const [reactionBursts, setReactionBursts] = useState([]);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const rollTimersRef = useRef([]);

  // Sync audio toggle
  useEffect(() => {
    soundEngine.setEnabled(soundOn);
  }, [soundOn]);

  // Monitor online/offline state & Service Worker readiness
  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => {});
    }

    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      rollTimersRef.current.forEach(clearTimeout);
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  // Compute current active depth level (1..4) for dynamic sky & flame
  const isProgressiveBoard = gameMode === 'board' && progressionMode === 'progressive';
  const activeLevel = useMemo(() => {
    if (screen === 'setup') return 2;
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
          showToast(t(lang, '最少要揀一個主題包！', 'Keep at least one topic pack selected!'));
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

  // === Custom Card Handlers (Offline-First) ===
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
          zh: payload.digDeeperZh || '可唔可以講多一個具體畫面或者小故事？',
          en: 'Can you share a vivid moment or story behind that?',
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
    showToast(t(lang, '已加入離線牌庫！', 'Added to your offline deck!'));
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
    showToast(t(lang, '已重置防重覆紀錄，全部牌重新隨機洗牌！', 'Deck memory reset — all cards reshuffled!'));
  };

  // === Smart Card Drawing Core ===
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
      showToast(t(lang, '呢個等級暫時冇啱人數嘅卡，試下轉其他 Lv 或主題包！', 'No eligible cards in this filter — try another level or pack!'));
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

  // === Start New Session ===
  const handleStartGame = () => {
    const sanitizedPlayers = players.map((p, idx) => ({
      ...p,
      name: p.name.trim() || `${t(lang, '玩家', 'Player')} ${idx + 1}`,
      position: 0,
    }));
    setPlayers(sanitizedPlayers);
    setBoardTiles(generateProceduralBoard());
    setCurrentPlayerIndex(0);
    setWarmthPoints(0);
    setTurnNumber(1);
    setTurnRolled(false);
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

  // === Board Mode: Roll Dice & Animated Hop ===
  const handleRollDice = () => {
    if (isRolling || turnRolled) return;
    setIsRolling(true);
    setIsFlipped(false);
    setActiveCard(null);
    setSpecialNote(null);
    setDigDeeperPrompt(null);
    setReversedToPlayer(null);
    soundEngine.playDiceRoll();

    // Roll 1 to 4 steps for rich board interaction on the 12-tile ring
    const steps = Math.floor(Math.random() * 4) + 1;

    // Spin dice faces briefly
    let ticks = 0;
    const spinInterval = setInterval(() => {
      ticks += 1;
      setDiceValue(((ticks + Math.floor(Math.random() * 6)) % 6) + 1);
      if (ticks >= 7) {
        clearInterval(spinInterval);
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
          }, 260);
          rollTimersRef.current.push(finishTimer);
        }
      }, step * 230);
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
      setTimeout(() => {
        soundEngine.playCardFlip();
        setIsFlipped(true);
      }, 220);
      return;
    }

    if (tile.type === 'loot') {
      setActionCounts((prev) => ({
        pass: prev.pass + 1,
        dig: prev.dig + 1,
        reverse: prev.reverse + 1,
      }));
      soundEngine.playReaction();
      pullTopicCard(
        currLv,
        t(
          lang,
          '🎁 營地道具補給！Pass / 追問 / 反彈 全部 +1！',
          '🎁 Camp Supply Drop! +1 to Pass, Dig Deeper & Reverse!'
        )
      );
      setTimeout(() => {
        soundEngine.playCardFlip();
        setIsFlipped(true);
      }, 240);
      return;
    }

    if (tile.type === 'stoke') {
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
        t(
          lang,
          '🪵 加柴升溫成功！營火更旺，夜空更深！',
          '🪵 Fire Stoked! The campfire glows brighter and deeper!'
        )
      );
      setTimeout(() => {
        soundEngine.playCardFlip();
        setIsFlipped(true);
      }, 280);
      return;
    }

    if (tile.type === 'star') {
      const deeperLv =
        currLv === 'mixed' ? 4 : Math.min(4, Number(currLv) + 1);
      soundEngine.playDigDeeper();
      pullTopicCard(
        deeperLv,
        t(
          lang,
          `✨ 星夜深潛格！直達 Lv.${deeperLv} 深度話題！`,
          `✨ Deep Spark Tile! Jumping straight to Lv.${deeperLv}!`
        )
      );
      setTimeout(() => {
        soundEngine.playCardFlip();
        setIsFlipped(true);
      }, 260);
      return;
    }

    // Default Topic / Camp Gate tile
    pullTopicCard(currLv);
    setTimeout(() => {
      soundEngine.playCardFlip();
      setIsFlipped(true);
    }, 220);
  };

  // === Card Flip Trigger (Direct draw in Pure Card mode, or flip ready card) ===
  const handleCardBackTap = () => {
    if (gameMode === 'board' && !turnRolled) {
      showToast(t(lang, '先按上面「擲骰行棋」出發！', 'Roll the dice above first!'));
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
          `🔥 ${t(lang, `營火升溫！進入 ${meta.shortZh}`, `Campfire warmed up! Welcome to ${meta.shortEn}`)}`
        );
      }
    }

    if (gameMode === 'board') {
      setTurnRolled(false);
      setIsFlipped(false);
      setActiveCard(null);
      setSpecialNote(null);
      setDigDeeperPrompt(null);
      setReversedToPlayer(null);
    } else {
      // Pure Card Mode: crisp swap to a brand-new card immediately!
      setIsSwapping(true);
      soundEngine.playCardFlip();
      setTimeout(() => {
        const drawn = pullTopicCard();
        if (drawn) setIsFlipped(true);
        setIsSwapping(false);
      }, 170);
    }
  };

  // === Function Cards: Pass / Dig Deeper / Reverse ===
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
      if (cardKind === 'challenge') {
        pullChallengeCard();
      } else {
        pullTopicCard(activeCard?.level || null);
      }
      setIsSwapping(false);
      showToast(`⏭️ ${t(lang, '已為你換一張新卡！', 'Swapped for a fresh card!')}`);
    }, 170);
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

  const handleReverseCard = () => {
    if (!isFlipped) return;
    if (!unlimitedActions && actionCounts.reverse <= 0) return;

    const others = players.filter((_, idx) => idx !== currentPlayerIndex);
    if (others.length === 1) {
      // 2-Player Smart Auto-Bounce — no redundant picker!
      applyReverseTarget(others[0]);
    } else {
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
    showToast(
      `🔄 ${t(lang, `反彈俾 ${targetPlayer.name} 回答！`, `Reversed to ${targetPlayer.name}!`)}`
    );
  };

  // === Reaction Sticker Burst ===
  const handleTriggerReaction = (sticker) => {
    soundEngine.playReaction();
    const uid = `${Date.now()}-${Math.random()}`;
    const burst = {
      ...sticker,
      uid,
      leftPct: 16 + Math.random() * 68,
      sway: (Math.random() > 0.5 ? 1 : -1) * (14 + Math.random() * 24),
    };
    setReactionBursts((prev) => [...prev.slice(-8), burst]);
    setTimeout(() => {
      setReactionBursts((prev) => prev.filter((b) => b.uid !== uid));
    }, 2000);
  };

  // === Manual Stoke Fire in Progressive Mode ===
  const handleManualStoke = () => {
    const currLv = warmthToLevel(warmthPoints);
    const nextThreshold = currLv === 1 ? 3 : currLv === 2 ? 6 : 9;
    setWarmthPoints(nextThreshold);
    setStokedPulse((n) => n + 1);
    soundEngine.playStokeFire();
    const nextMeta = getLevelMeta(Math.min(4, currLv + 1));
    showToast(
      `🪵 ${t(lang, `加柴成功！已升至 ${nextMeta.shortZh}`, `Fire stoked! Now at ${nextMeta.shortEn}`)}`
    );
  };

  // === Quick Switch Between Board & Pure Cards Mid-Session ===
  const handleToggleInGameMode = () => {
    const nextMode = gameMode === 'board' ? 'cards' : 'board';
    setGameMode(nextMode);
    soundEngine.playCardFlip();
    if (nextMode === 'cards') {
      if (isProgressiveBoard) {
        setLevelFilter(warmthToLevel(warmthPoints));
      }
      showToast(`🃏 ${t(lang, '已切換至純卡模式（功能卡無限用）', 'Switched to Pure Card Mode (Unlimited Action Cards)')}`);
    } else {
      setTurnRolled(Boolean(activeCard && isFlipped));
      showToast(`🎲 ${t(lang, '已切換回營火棋盤模式', 'Switched back to Campfire Board Mode')}`);
    }
  };

  const handleSelectFreeLevel = (nextLv) => {
    setLevelFilter(nextLv);
    soundEngine.playHop();
    if (gameMode === 'cards' && isFlipped) {
      // Immediately draw a card matching the newly chosen level for crisp tactile feedback!
      setIsSwapping(true);
      setTimeout(() => {
        pullTopicCard(nextLv);
        setIsSwapping(false);
      }, 150);
    }
  };

  return (
    <div className="app-shell" data-level={activeLevel}>
      <AmbientSky level={activeLevel} stokedPulse={stokedPulse} />
      <ReactionOverlay bursts={reactionBursts} lang={lang} />

      {toast && (
        <div className="toast-banner" role="status">
          {toast}
        </div>
      )}

      <div className="app-container">
        {/* Global Top Bar */}
        <header className="top-bar">
          <div className="top-bar-left">
            {screen === 'play' ? (
              <button
                id="back-to-setup-btn"
                type="button"
                className="icon-btn"
                onClick={() => setScreen('setup')}
              >
                <ArrowLeft size={15} />
                <span>{lang === 'en' ? 'Lobby' : '大堂'}</span>
              </button>
            ) : (
              <span
                className={`offline-badge ${isOffline ? 'is-offline' : ''}`}
                id="offline-status-badge"
              >
                {isOffline ? <WifiOff size={12} /> : <CheckCircle2 size={12} />}
                <span>
                  {isOffline
                    ? lang === 'en'
                      ? 'Offline Mode'
                      : '離線模式'
                    : swReady
                      ? lang === 'en'
                        ? 'Offline Ready'
                        : '已可離線'
                      : lang === 'en'
                        ? 'Offline Ready'
                        : '支援離線'}
                </span>
              </span>
            )}
          </div>

          <div className="top-bar-right">
            {/* Instant Language Switcher */}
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

            <button
              id="sound-toggle-btn"
              type="button"
              className="icon-btn"
              onClick={() => setSoundOn((s) => !s)}
              aria-label={soundOn ? 'Mute sound' : 'Enable sound'}
            >
              {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
          </div>
        </header>

        {/* === SCREEN 1: SETUP LOBBY === */}
        {screen === 'setup' && (
          <SetupScreen
            lang={lang}
            gameMode={gameMode}
            setGameMode={setGameMode}
            progressionMode={progressionMode}
            setProgressionMode={setProgressionMode}
            selectedPacks={selectedPacks}
            onTogglePack={handleTogglePack}
            players={players}
            onChangePlayerCount={handleChangePlayerCount}
            onUpdatePlayerName={handleUpdatePlayerName}
            onCyclePlayerMascot={handleCyclePlayerMascot}
            customCards={customCards}
            onStartGame={handleStartGame}
            onOpenCustomModal={() => setShowCustomModal(true)}
          />
        )}

        {/* === SCREEN 2: ACTIVE CAMPFIRE GAME (BOARD OR PURE CARDS) === */}
        {screen === 'play' && (
          <main className="game-screen">
            {/* Quick Mode & Custom Card Utility Strip */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <button
                id="switch-ingame-mode-btn"
                type="button"
                className="icon-btn"
                style={{ fontSize: 12 }}
                onClick={handleToggleInGameMode}
              >
                {gameMode === 'board'
                  ? `🃏 ${t(lang, '轉純卡模式', 'Switch to Pure Cards')}`
                  : `🎲 ${t(lang, '轉棋盤模式', 'Switch to Board')}`}
              </button>

              <button
                id="ingame-custom-btn"
                type="button"
                className="icon-btn"
                style={{ fontSize: 12 }}
                onClick={() => setShowCustomModal(true)}
              >
                <BookOpen size={14} />
                <span>{t(lang, '自訂卡', 'Custom')}</span>
              </button>
            </div>

            {/* Level Selector / Progressive Warmth Meter */}
            <LevelBar
              lang={lang}
              isProgressive={isProgressiveBoard}
              activeLevel={activeLevel}
              levelFilter={levelFilter}
              onSelectLevelFilter={handleSelectFreeLevel}
              warmthPoints={warmthPoints}
              onStokeFire={handleManualStoke}
            />

            {/* Current Player Turn Banner */}
            <section className="turn-banner" aria-label="Current player">
              <div className="turn-avatar-wrap">
                <img
                  src={currentMascot.image}
                  alt={currentPlayer.name}
                  className="turn-avatar"
                />
              </div>
              <div className="turn-text">
                <div className="turn-kicker">
                  {t(lang, '輪到今輪主角', 'Current Camper')} · #{turnNumber}
                </div>
                <div className="turn-name" id="current-player-name">
                  {currentPlayer.name}
                </div>
              </div>
              <div className="turn-roster-dots" aria-hidden="true">
                {players.map((p, idx) => {
                  const m = getMascotById(p.mascotId);
                  return (
                    <img
                      key={p.id}
                      src={m.image}
                      alt={p.name}
                      className={`mini-roster-avatar ${
                        idx === currentPlayerIndex ? 'active' : ''
                      }`}
                    />
                  );
                })}
              </div>
            </section>

            {/* BOARD MODE: Circular Illustrated Campfire Ring */}
            {gameMode === 'board' && (
              <BoardRing
                tiles={boardTiles}
                players={players}
                currentPlayerIndex={currentPlayerIndex}
                activeLevel={activeLevel}
                diceValue={diceValue}
                isRolling={isRolling}
                hoppingPlayerId={hoppingPlayerId}
                canRoll={!turnRolled}
                onRollDice={handleRollDice}
                lang={lang}
              />
            )}

            {/* PURE CARD MODE: Compact Living Campfire Strip */}
            {gameMode === 'cards' && (
              <div className="pure-campfire-strip">
                <div className="pure-campfire-left">
                  <CampfireFlame level={activeLevel} compact />
                  <div className="pure-campfire-meta">
                    <span className="pure-campfire-title">
                      {t(lang, '純卡深談模式', 'Pure Card Mode')}
                    </span>
                    <span className="pure-campfire-sub">
                      {players.length === 2
                        ? t(lang, '2人精準篩選 · 隨機不重覆', '2P Filtered · Anti-Repeat Deck')
                        : t(
                            lang,
                            `${players.length}人圍爐 · 隨機不重覆`,
                            `${players.length}P Circle · Anti-Repeat Deck`
                          )}
                    </span>
                  </div>
                </div>
                <span className="pack-count-badge">
                  {t(lang, `已抽 ${sessionDrawnIds.length} 張`, `${sessionDrawnIds.length} drawn`)}
                </span>
              </div>
            )}

            {/* 3D Heirloom Card Stage */}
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

            {/* Function Cards (Pass / Dig Deeper / Reverse) + Reaction Stickers */}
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

            {/* Primary Next Turn / Next Card CTA */}
            {isFlipped && (
              <button
                id="next-turn-btn"
                type="button"
                className="primary-cta"
                onClick={handleNextTurn}
              >
                <span>
                  {gameMode === 'board'
                    ? t(lang, '傾完喇 · 交俾下一位玩家', 'Done Talking · Next Camper')
                    : t(lang, '抽下一張隨機卡', 'Draw Next Fresh Card')}
                </span>
                <ArrowRight size={19} />
              </button>
            )}
          </main>
        )}
      </div>

      {/* Reverse Target Picker Modal (3+ Players) */}
      {showReversePicker && (
        <div
          className="modal-backdrop"
          onClick={() => setShowReversePicker(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                🔄 {t(lang, '揀一位玩家接呢張反彈卡！', 'Bounce this card to who?')}
              </h2>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowReversePicker(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="target-grid">
              {players
                .filter((_, idx) => idx !== currentPlayerIndex)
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

      {/* Custom Cards & Deck Memory Modal */}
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
  );
}
