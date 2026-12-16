import { useCallback, useEffect, useRef, useState } from 'react';
import { Award, Coins } from 'lucide-react';
import { AchievementsModal } from './components/AchievementsModal';
import { CharacterSelectModal } from './components/CharacterSelectModal';
import { GameHud } from './components/GameHud';
import {
  ChestOverlay,
  GameOverOverlay,
  LevelUpOverlay,
  PauseOverlay,
  VictoryChoiceOverlay,
} from './components/GameOverlays';
import { GothicCornerScroll } from './components/GothicOrnament';
import { ShopModal } from './components/ShopModal';
import { TitleMenu } from './components/TitleMenu';
import { evaluateAchievements } from './game/achievements';
import { audio } from './game/audio';
import { GameEngine } from './game/engine';
import {
  buyMetaUpgrade,
  loadProfile,
  refundAllMetaUpgrades,
  saveProfile,
  unlockHero,
} from './game/storage';
import type {
  AchievementDefinition,
  ChestRewardData,
  GameMode,
  GameScreen,
  HeroId,
  HudSnapshot,
  LiveRunProgress,
  MetaUpgradeId,
  RunSummary,
  SaveProfile,
  UpgradeChoice,
} from './game/types';

export default function App() {
  const [profile, setProfile] = useState<SaveProfile>(() => {
    const loaded = loadProfile();
    audio.setMuted(loaded.muted);
    const { profile: evaluated, newlyUnlocked } = evaluateAchievements(loaded);
    if (newlyUnlocked.length > 0) {
      saveProfile(evaluated);
    }
    return evaluated;
  });

  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [levelChoices, setLevelChoices] = useState<UpgradeChoice[]>([]);
  const [chestReward, setChestReward] = useState<ChestRewardData | null>(null);
  const [runSummary, setRunSummary] = useState<RunSummary | null>(null);
  const [toastQueue, setToastQueue] = useState<AchievementDefinition[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const profileRef = useRef<SaveProfile>(profile);
  profileRef.current = profile;

  const enqueueToasts = useCallback((items: AchievementDefinition[]) => {
    if (items.length === 0) return;
    setToastQueue((prev) => [...prev, ...items]);
  }, []);

  // Automatically dismiss top achievement toast after 3.4s
  const activeToast = toastQueue[0] ?? null;
  useEffect(() => {
    if (!activeToast) return;
    const timer = window.setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [activeToast]);

  const checkLiveAchievements = useCallback(
    (snapshot: HudSnapshot) => {
      const live: LiveRunProgress = {
        kills: snapshot.kills,
        goldEarned: snapshot.goldEarned,
        level: snapshot.level,
        elapsedSeconds: snapshot.elapsedSeconds,
        evolutions: snapshot.weapons.filter((w) => w.evolved).length,
      };
      const current = profileRef.current;
      const { profile: updated, newlyUnlocked } = evaluateAchievements(
        current,
        live
      );
      if (newlyUnlocked.length > 0) {
        profileRef.current = updated;
        saveProfile(updated);
        setProfile(updated);
        enqueueToasts(newlyUnlocked);
      }
    },
    [enqueueToasts]
  );

  const commitRunToProfile = useCallback(
    (summary: RunSummary) => {
      const evolutionsInRun = summary.weapons.filter((w) => w.evolved).length;
      setProfile((prev) => {
        const merged: SaveProfile = {
          ...prev,
          gold: prev.gold + summary.goldEarned,
          records: {
            bestTimeSeconds: Math.max(
              prev.records.bestTimeSeconds,
              summary.elapsedSeconds
            ),
            bestKills: Math.max(prev.records.bestKills, summary.kills),
            totalRuns: prev.records.totalRuns + 1,
            bossDefeats: prev.records.bossDefeats + (summary.victory ? 1 : 0),
            totalKills: prev.records.totalKills + summary.kills,
            totalGoldEarned: prev.records.totalGoldEarned + summary.goldEarned,
            bestLevel: Math.max(prev.records.bestLevel, summary.levelReached),
            bestRunGold: Math.max(prev.records.bestRunGold, summary.goldEarned),
            totalEvolutions: prev.records.totalEvolutions + evolutionsInRun,
          },
        };
        const { profile: evaluated, newlyUnlocked } =
          evaluateAchievements(merged);
        saveProfile(evaluated);
        if (newlyUnlocked.length > 0) {
          enqueueToasts(newlyUnlocked);
        }
        return evaluated;
      });
    },
    [enqueueToasts]
  );

  // Mount persistent high-performance Canvas 2D GameEngine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const engine = new GameEngine(canvas, {
      onHudUpdate: (snapshot) => {
        setHud(snapshot);
        checkLiveAchievements(snapshot);
      },
      onLevelUp: (choices) => {
        setLevelChoices(choices);
        setScreen('LEVEL_UP');
      },
      onChestReward: (reward) => {
        setChestReward(reward);
        setScreen('CHEST_REWARD');
      },
      onVictoryChoice: () => {
        setScreen('VICTORY_CHOICE');
      },
      onGameOver: (summary) => {
        commitRunToProfile(summary);
        setRunSummary(summary);
        setScreen('GAME_OVER');
      },
      onPauseRequest: () => {
        engine.setPaused(true);
        setScreen('PAUSED');
      },
    });

    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [commitRunToProfile, checkLiveAchievements]);

  // Sync looping MP3 soundtracks (Menu vs Graveyard Gameplay) & overlay ducking
  useEffect(() => {
    const isMenuScreen =
      screen === 'TITLE_MENU' ||
      screen === 'CHARACTER_SELECT' ||
      screen === 'SHOP' ||
      screen === 'ACHIEVEMENTS';

    if (isMenuScreen) {
      audio.setMusicDucked(false);
      audio.playMusic('menu');
    } else {
      const shouldDuck =
        screen === 'PAUSED' ||
        screen === 'LEVEL_UP' ||
        screen === 'CHEST_REWARD' ||
        screen === 'VICTORY_CHOICE' ||
        screen === 'GAME_OVER';
      audio.setMusicDucked(shouldDuck);
      audio.playMusic('gameplay');
    }
  }, [screen]);

  // Unlock Web Audio & HTMLAudio on first user gesture (required on mobile browsers & Android WebView)
  useEffect(() => {
    const handleFirstGesture = () => {
      audio.unlock();
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  // Pause audio & active gameplay cleanly when app moves to background on mobile/Android
  useEffect(() => {
    const handleVisibility = () => {
      const hidden = document.hidden;
      audio.setAppBackgrounded(hidden);
      if (hidden && screen === 'PLAYING') {
        engineRef.current?.setPaused(true);
        setScreen('PAUSED');
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [screen]);

  const handleToggleMute = useCallback(() => {
    audio.unlock();
    setProfile((prev) => {
      const nextMuted = !prev.muted;
      audio.setMuted(nextMuted);
      if (!nextMuted) {
        audio.unlock();
      }
      const updated = { ...prev, muted: nextMuted };
      saveProfile(updated);
      return updated;
    });
  }, []);

  const handleStartGame = useCallback(
    (overrideMode?: GameMode) => {
      const modeToPlay = overrideMode ?? profile.preferredMode;
      audio.unlock();
      audio.playUiClick();
      audio.setMusicDucked(false);
      audio.playMusic('gameplay', true);

      let activeProfile = profile;
      if (overrideMode && overrideMode !== profile.preferredMode) {
        activeProfile = { ...profile, preferredMode: overrideMode };
        setProfile(activeProfile);
        saveProfile(activeProfile);
      }

      setRunSummary(null);
      setChestReward(null);
      setLevelChoices([]);
      setScreen('PLAYING');
      engineRef.current?.startRun(
        activeProfile,
        activeProfile.selectedHero,
        modeToPlay
      );
    },
    [profile]
  );

  const handleSelectOrUnlockHero = useCallback(
    (heroId: HeroId) => {
      audio.unlock();
      audio.playUiClick();
      setProfile((prev) => {
        const afterUnlock = unlockHero(prev, heroId);
        const { profile: evaluated, newlyUnlocked } =
          evaluateAchievements(afterUnlock);
        if (newlyUnlocked.length > 0) {
          saveProfile(evaluated);
          enqueueToasts(newlyUnlocked);
        }
        return evaluated;
      });
    },
    [enqueueToasts]
  );

  const handleBuyUpgrade = useCallback(
    (id: MetaUpgradeId) => {
      audio.unlock();
      audio.playGold();
      setProfile((prev) => {
        const afterBuy = buyMetaUpgrade(prev, id);
        const { profile: evaluated, newlyUnlocked } =
          evaluateAchievements(afterBuy);
        if (newlyUnlocked.length > 0) {
          saveProfile(evaluated);
          enqueueToasts(newlyUnlocked);
        }
        return evaluated;
      });
    },
    [enqueueToasts]
  );

  const handleRefundAll = useCallback(() => {
    audio.unlock();
    audio.playUiClick();
    setProfile((prev) => refundAllMetaUpgrades(prev));
  }, []);

  const handlePickUpgrade = useCallback((choice: UpgradeChoice) => {
    setScreen('PLAYING');
    engineRef.current?.applyUpgradeChoice(choice);
  }, []);

  const handleContinueChest = useCallback(() => {
    audio.playUiClick();
    setChestReward(null);
    setScreen('PLAYING');
    engineRef.current?.setPaused(false);
  }, []);

  const handlePause = useCallback(() => {
    audio.playUiClick();
    engineRef.current?.setPaused(true);
    setScreen('PAUSED');
  }, []);

  const handleResume = useCallback(() => {
    audio.playUiClick();
    setScreen('PLAYING');
    engineRef.current?.setPaused(false);
  }, []);

  const handleAbandon = useCallback(() => {
    audio.playUiClick();
    const summary = engineRef.current?.abandonRun();
    if (summary) {
      commitRunToProfile(summary);
      setRunSummary(summary);
      setScreen('GAME_OVER');
    } else {
      setScreen('TITLE_MENU');
    }
  }, [commitRunToProfile]);

  const handleFinishVictory = useCallback(() => {
    audio.playVictory();
    const summary = engineRef.current?.finishWithVictory();
    if (summary) {
      commitRunToProfile(summary);
      setRunSummary(summary);
      setScreen('GAME_OVER');
    }
  }, [commitRunToProfile]);

  const handleContinueEndless = useCallback(() => {
    audio.playUiClick();
    setScreen('PLAYING');
    engineRef.current?.continueEndless();
  }, []);

  const isInRun =
    screen === 'PLAYING' ||
    screen === 'LEVEL_UP' ||
    screen === 'PAUSED' ||
    screen === 'CHEST_REWARD' ||
    screen === 'VICTORY_CHOICE' ||
    screen === 'GAME_OVER';

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#090D14] select-none">
      {/* Persistent Fullscreen Pixel-Art Game Canvas */}
      <canvas
        ref={canvasRef}
        className={`pixelated block h-full w-full touch-none ${
          isInRun ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Title Menu */}
      {(screen === 'TITLE_MENU' ||
        screen === 'CHARACTER_SELECT' ||
        screen === 'SHOP' ||
        screen === 'ACHIEVEMENTS') && (
        <div className="fixed inset-0 z-10">
          <TitleMenu
            profile={profile}
            onStartMode={(mode) => handleStartGame(mode)}
            onOpenCharacters={() => {
              audio.unlock();
              audio.playUiClick();
              setScreen('CHARACTER_SELECT');
            }}
            onOpenShop={() => {
              audio.unlock();
              audio.playUiClick();
              setScreen('SHOP');
            }}
            onOpenAchievements={() => {
              audio.unlock();
              audio.playUiClick();
              setScreen('ACHIEVEMENTS');
            }}
            onToggleMute={handleToggleMute}
          />
        </div>
      )}

      {/* Character Select Modal */}
      {screen === 'CHARACTER_SELECT' && (
        <CharacterSelectModal
          profile={profile}
          onSelectOrUnlock={handleSelectOrUnlockHero}
          onStartGame={() => handleStartGame()}
          onClose={() => {
            audio.playUiClick();
            setScreen('TITLE_MENU');
          }}
        />
      )}

      {/* Permanent Upgrades Shop Modal */}
      {screen === 'SHOP' && (
        <ShopModal
          profile={profile}
          onBuyUpgrade={handleBuyUpgrade}
          onRefundAll={handleRefundAll}
          onClose={() => {
            audio.playUiClick();
            setScreen('TITLE_MENU');
          }}
        />
      )}

      {/* Achievements Modal (50 Achievements) */}
      {screen === 'ACHIEVEMENTS' && (
        <AchievementsModal
          profile={profile}
          onClose={() => {
            audio.playUiClick();
            setScreen('TITLE_MENU');
          }}
        />
      )}

      {/* Active Play HUD */}
      {isInRun && hud && (
        <GameHud
          hud={hud}
          muted={profile.muted}
          onPause={handlePause}
          onToggleMute={handleToggleMute}
        />
      )}

      {/* Level Up Selection Overlay */}
      {screen === 'LEVEL_UP' && hud && (
        <LevelUpOverlay
          level={hud.level}
          choices={levelChoices}
          onPick={handlePickUpgrade}
        />
      )}

      {/* Treasure Chest Overlay */}
      {screen === 'CHEST_REWARD' && chestReward && (
        <ChestOverlay reward={chestReward} onContinue={handleContinueChest} />
      )}

      {/* Pause Overlay */}
      {screen === 'PAUSED' && hud && (
        <PauseOverlay
          hud={hud}
          onResume={handleResume}
          onRestart={() => handleStartGame()}
          onAbandon={handleAbandon}
        />
      )}

      {/* Boss Defeat Choice Overlay */}
      {screen === 'VICTORY_CHOICE' && (
        <VictoryChoiceOverlay
          onFinishVictory={handleFinishVictory}
          onContinueEndless={handleContinueEndless}
        />
      )}

      {/* Game Over / Victory Summary Overlay */}
      {screen === 'GAME_OVER' && runSummary && (
        <GameOverOverlay
          summary={runSummary}
          totalProfileGold={profile.gold}
          onPlayAgain={() => handleStartGame()}
          onOpenShop={() => {
            audio.playUiClick();
            setScreen('SHOP');
          }}
          onBackToMenu={() => {
            audio.playUiClick();
            setScreen('TITLE_MENU');
          }}
        />
      )}

      {/* Baroque Achievement Unlocked Toast */}
      {activeToast && (
        <div className="safe-pb pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div className="animate-modal-reveal gothic-burgundy-card relative flex max-w-sm items-center gap-3 rounded-[3px] px-4 py-2.5 shadow-2xl">
            <GothicCornerScroll position="tl" size={10} />
            <GothicCornerScroll position="br" size={10} />
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#e5be6e] bg-[#2a170a] text-[#f2d692]">
              <Award className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs text-[#e5be6e]">
                Conquista Desbloqueada
              </div>
              <div className="truncate text-lg leading-tight text-[#f2e8d5]">
                {activeToast.title}
              </div>
            </div>
            <div className="ml-2 flex items-center gap-1 font-mono-tabular text-base text-[#f2d692] whitespace-nowrap shrink-0">
              <Coins className="h-4 w-4" />
              <span>+{activeToast.rewardGold}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
