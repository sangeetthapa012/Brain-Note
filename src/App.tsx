import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';
import {
  applyAdminGrantToProgress,
  checkIsAdminUser,
  fetchUserGrantByEmail,
  flushPendingAppRating,
  loadUserCloudProgress,
  mergeLocalAndCloudProgress,
  queuePendingAppRating,
  saveUserCloudProgress,
  serializeProgressSnapshot,
  submitAppRatingToCloud,
} from './utils/cloudSave';
import { GameProgress, PaperTheme, RefreshGrantsResult, RetentionData, ScreenType, SolveMeta } from './types/game';
import {
  getEffectiveCurrentStreak,
  getUnclaimedBadgeCount,
  loadRetentionData,
  recordRetentionHintUsed,
  recordRetentionMistake,
  recordRetentionSolve,
  recordRetentionTheme,
  resetRetentionData,
  saveRetentionData,
} from './utils/retentionManager';
import {
  formatDailyLabel,
  getDailyAvailability,
  getDailyDayKey,
  loadProgress,
  MAX_LEVELS,
  resetProgressStorage,
  saveProgress,
} from './utils/progressManager';
import {
  addLightbulbs,
  DAILY_REWARD_AMOUNT,
  HINT_COST,
  MILESTONE_REWARD_AMOUNT,
  REVEAL_COST,
  SHARE_REWARD_AMOUNT,
  SKIP_COST,
  spendLightbulbs,
  VIDEO_REWARD_AMOUNT,
} from './utils/currencyManager';
import { soundEngine } from './utils/sound';
import {
  initUnityAds,
  showUnityInterstitialAd,
  UNITY_PLACEMENTS,
} from './utils/unityAds';
import { getDailyPuzzle, getPuzzleForLevel } from './data/puzzleCatalog';
import { NotebookFrame } from './components/NotebookFrame';
import { HomeScreen } from './components/HomeScreen';
import { LevelSelection } from './components/LevelSelection';
import { DailyLevels } from './components/DailyLevels';
import { GameScreen } from './components/GameScreen';
import { RewardScreen } from './components/RewardScreen';
import { ShopScreen } from './components/ShopScreen';
import { RateScreen } from './components/RateScreen';
import { SplashLoadingSequence } from './components/SplashLoadingSequence';
import { UnityAdBanner } from './components/UnityAdBanner';
import { HintModal } from './components/modals/HintModal';
import { SkipModal } from './components/modals/SkipModal';
import { VideoRewardModal } from './components/modals/VideoRewardModal';
import { SettingsModal } from './components/modals/SettingsModal';
import { OptionsModal } from './components/modals/OptionsModal';
import { CurrencyModal } from './components/modals/CurrencyModal';
import { ProgressModal } from './components/modals/ProgressModal';
import { RateModal } from './components/modals/RateModal';
import { VipModal } from './components/modals/VipModal';
import { AdminModal } from './components/modals/AdminModal';
import { BadgesModal } from './components/modals/BadgesModal';

type ModalType =
  | 'none'
  | 'hint'
  | 'skip'
  | 'video'
  | 'settings'
  | 'options'
  | 'currency'
  | 'progress'
  | 'rate'
  | 'vip'
  | 'admin'
  | 'badges';

export default function App() {
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const [retention, setRetention] = useState<RetentionData>(() => loadRetentionData());
  const [screen, setScreen] = useState<ScreenType>('HOME');
  const [activeDailyDate, setActiveDailyDate] = useState<string | null>(null);
  const [lastEarned, setLastEarned] = useState<number>(0);
  const [lastSolveSummary, setLastSolveSummary] = useState<{
    stars: 1 | 2 | 3;
    firstTryBonus: number;
    streakBonus: number;
    streakCount: number;
    durationMs: number;
  }>({ stars: 3, firstTryBonus: 0, streakBonus: 0, streakCount: 0, durationMs: 0 });
  const [modal, setModal] = useState<ModalType>('none');
  const [videoBonusAmount, setVideoBonusAmount] = useState<number>(VIDEO_REWARD_AMOUNT);
  const [rewardAdClaimed, setRewardAdClaimed] = useState<boolean>(false);

  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authPromptSubtitle, setAuthPromptSubtitle] = useState<string | undefined>(undefined);
  const [authBusy, setAuthBusy] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [splashDone, setSplashDone] = useState(false);

  const handleSplashComplete = useCallback(() => {
    setSplashDone(true);
  }, []);

  const cloudDocExistsRef = useRef<boolean | undefined>(undefined);
  const lastSavedSnapshotRef = useRef<string>('');
  const progressRef = useRef<GameProgress>(progress);
  progressRef.current = progress;

  // Persist progress locally & sync sound configuration on every state update
  useEffect(() => {
    saveProgress(progress);
    soundEngine.configure(
      progress.settings.soundEnabled,
      progress.settings.musicEnabled,
      progress.settings.vibrationEnabled
    );
  }, [progress]);

  // Persist retention data (streaks, stars, badges, stats, paper theme) locally
  useEffect(() => {
    saveRetentionData(retention);
  }, [retention]);

  const activeStreak = useMemo(() => getEffectiveCurrentStreak(retention), [retention]);
  const unclaimedBadges = useMemo(
    () => getUnclaimedBadgeCount(retention, progress),
    [retention, progress]
  );

  // Initialize Unity Ads bridge once splash settles
  useEffect(() => {
    if (!splashDone) return;
    initUnityAds();
  }, [splashDone]);

  // Handle Android hardware / gesture back button cleanly from native WebView
  const modalRef = useRef(modal);
  const screenRef = useRef(screen);
  const activeDailyDateRef = useRef(activeDailyDate);
  const splashDoneRef = useRef(splashDone);
  modalRef.current = modal;
  screenRef.current = screen;
  activeDailyDateRef.current = activeDailyDate;
  splashDoneRef.current = splashDone;

  useEffect(() => {
    const win = window as Window & { handleAndroidBack?: () => boolean };
    win.handleAndroidBack = () => {
      if (!splashDoneRef.current) {
        return true;
      }
      if (modalRef.current !== 'none') {
        setModal('none');
        return true;
      }
      if (screenRef.current === 'GAME') {
        if (activeDailyDateRef.current) {
          setActiveDailyDate(null);
          setScreen('DAILY');
        } else {
          setScreen('LEVELS');
        }
        return true;
      }
      if (screenRef.current !== 'HOME') {
        setActiveDailyDate(null);
        setScreen('HOME');
        return true;
      }
      return false;
    };
    return () => {
      delete win.handleAndroidBack;
    };
  }, []);

  // Subscribe to Firebase Authentication state & load/merge cloud save + admin grants on sign-in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);

      if (!user) {
        setIsAdmin(false);
        cloudDocExistsRef.current = undefined;
        lastSavedSnapshotRef.current = '';
        return;
      }

      setSyncBusy(true);
      setSyncError(null);
      Promise.all([
        loadUserCloudProgress(user.uid),
        checkIsAdminUser(user),
        user.email ? fetchUserGrantByEmail(user.email) : Promise.resolve(null),
      ])
        .then(async ([{ progress: cloudProgress, exists }, adminFlag, grant]) => {
          setIsAdmin(adminFlag);
          cloudDocExistsRef.current = exists;
          let targetProgress = progressRef.current;

          if (cloudProgress) {
            targetProgress = mergeLocalAndCloudProgress(progressRef.current, cloudProgress);
          }

          targetProgress = applyAdminGrantToProgress(targetProgress, grant, adminFlag);
          if (!targetProgress.daily.loginAt) {
            targetProgress = {
              ...targetProgress,
              daily: {
                ...targetProgress.daily,
                loginAt: Date.now(),
              },
            };
          }
          setProgress(targetProgress);

          await saveUserCloudProgress(user, targetProgress, exists);
          await flushPendingAppRating(user);
          cloudDocExistsRef.current = true;
          lastSavedSnapshotRef.current = serializeProgressSnapshot(targetProgress);
          setLastSyncedAt(Date.now());
        })
        .catch(() => {
          // Keep play smooth offline; background sync retries automatically when online
        })
        .finally(() => {
          setSyncBusy(false);
        });
    });
    return unsubscribe;
  }, []);

  // Debounced silent auto-save to Firestore when signed in & progress changes
  useEffect(() => {
    if (!authReady || !authUser) return;
    const snapshot = serializeProgressSnapshot(progress);
    if (snapshot === lastSavedSnapshotRef.current) return;

    const timer = window.setTimeout(() => {
      setSyncBusy(true);
      saveUserCloudProgress(authUser, progress, cloudDocExistsRef.current)
        .then(() => {
          cloudDocExistsRef.current = true;
          lastSavedSnapshotRef.current = snapshot;
          setLastSyncedAt(Date.now());
          setSyncError(null);
        })
        .catch(() => {
          // Transient timeout/offline error: stay silent and retry on next change or reconnect
        })
        .finally(() => {
          setSyncBusy(false);
        });
    }, 1500);

    return () => window.clearTimeout(timer);
  }, [authReady, authUser, progress]);

  // Silent background retry whenever connectivity returns or app resumes
  useEffect(() => {
    if (!authReady || !authUser) return;
    const trySilentSync = () => {
      const snapshot = serializeProgressSnapshot(progressRef.current);
      if (snapshot === lastSavedSnapshotRef.current) return;
      saveUserCloudProgress(authUser, progressRef.current, cloudDocExistsRef.current)
        .then(() => {
          cloudDocExistsRef.current = true;
          lastSavedSnapshotRef.current = snapshot;
          setLastSyncedAt(Date.now());
          setSyncError(null);
        })
        .catch(() => {
          // Will retry silently next time
        });
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') trySilentSync();
    };
    window.addEventListener('online', trySilentSync);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('online', trySilentSync);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [authReady, authUser]);

  const handleSignInGoogle = useCallback(async () => {
    setAuthBusy(true);
    setSyncError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthPromptSubtitle(undefined);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Google sign-in failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setSyncError('Could not complete Google sign-in. Please allow popups and try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setSyncError(null);
    await signOut(auth);
  }, []);

  const handleRefreshGrants = useCallback(async (): Promise<RefreshGrantsResult> => {
    if (!authUser?.email) {
      return {
        anyGrant: false,
        vipApproved: false,
        adsRemovedApproved: false,
        newlyAddedBulbs: 0,
      };
    }
    setSyncBusy(true);
    try {
      const grant = await fetchUserGrantByEmail(authUser.email);
      const prevBulbs = progressRef.current.lightbulbs;
      const next = applyAdminGrantToProgress(progressRef.current, grant, isAdmin);
      const newlyAddedBulbs = Math.max(0, next.lightbulbs - prevBulbs);
      const changed =
        serializeProgressSnapshot(next) !== serializeProgressSnapshot(progressRef.current);
      if (changed) {
        setProgress(next);
        await saveUserCloudProgress(authUser, next, cloudDocExistsRef.current);
        cloudDocExistsRef.current = true;
        lastSavedSnapshotRef.current = serializeProgressSnapshot(next);
        setLastSyncedAt(Date.now());
      }
      return {
        anyGrant: Boolean(
          grant && (grant.grantVip || grant.grantAdsRemoved || grant.bonusBulbs > 0)
        ),
        vipApproved: Boolean(next.shop?.isVip),
        adsRemovedApproved: Boolean(next.shop?.adsRemoved),
        newlyAddedBulbs,
      };
    } finally {
      setSyncBusy(false);
    }
  }, [authUser, isAdmin]);

  const handleRequireLoginForStore = useCallback(() => {
    setAuthPromptSubtitle('Sign in with Google to access VIP & Shop');
    setModal('progress');
  }, []);

  const handleSyncNow = useCallback(async () => {
    if (!authUser) return;
    setSyncBusy(true);
    setSyncError(null);
    try {
      await saveUserCloudProgress(authUser, progressRef.current, cloudDocExistsRef.current);
      cloudDocExistsRef.current = true;
      lastSavedSnapshotRef.current = serializeProgressSnapshot(progressRef.current);
      setLastSyncedAt(Date.now());
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Cloud sync failed.');
    } finally {
      setSyncBusy(false);
    }
  }, [authUser]);

  const activePuzzle = useMemo(() => {
    if (activeDailyDate) {
      return getDailyPuzzle(activeDailyDate);
    }
    return getPuzzleForLevel(progress.currentLevel);
  }, [activeDailyDate, progress.currentLevel]);

  const handleStartLevel = (level: number) => {
    setActiveDailyDate(null);
    setProgress((prev) => ({ ...prev, currentLevel: level }));
    setScreen('GAME');
  };

  const handleStartDaily = (dateStr: string) => {
    const alreadyCompleted = progress.daily.completedDates.includes(dateStr);
    const avail = getDailyAvailability(progress.daily, Boolean(authUser));
    const unlockedNextKey = getDailyDayKey(avail.nextDayNumber);
    if (!alreadyCompleted && (!avail.isNewDayUnlocked || dateStr !== unlockedNextKey)) {
      return;
    }
    setActiveDailyDate(dateStr);
    setScreen('GAME');
  };

  const handlePuzzleSolved = (meta: SolveMeta) => {
    if (activeDailyDate) {
      const alreadyCompleted = progress.daily.completedDates.includes(activeDailyDate);
      const reward = alreadyCompleted ? 0 : DAILY_REWARD_AMOUNT;
      const result = recordRetentionSolve(retention, {
        level: activePuzzle.level,
        isDaily: true,
        alreadyCleared: alreadyCompleted,
        meta,
      });
      setRetention(result.next);
      setLastEarned(reward);
      setLastSolveSummary({
        stars: result.earnedStars,
        firstTryBonus: 0,
        streakBonus: result.streakBonus,
        streakCount: result.newStreak,
        durationMs: meta.durationMs,
      });
      setProgress((prev) => {
        let next = prev;
        if (!alreadyCompleted) {
          next = addLightbulbs(
            next,
            DAILY_REWARD_AMOUNT,
            `Daily Challenge (${formatDailyLabel(activeDailyDate)})`
          );
          const now = Date.now();
          next = {
            ...next,
            daily: {
              completedDates: [...next.daily.completedDates, activeDailyDate],
              lastCompletedAt: now,
              loginAt: next.daily.loginAt ?? (authUser ? now : null),
            },
          };
        }
        if (result.streakBonus > 0) {
          next = addLightbulbs(
            next,
            result.streakBonus,
            `${result.newStreak}-Day Streak Bonus`
          );
        }
        return next;
      });
      setRewardAdClaimed(false);
      setScreen('REWARD');
      return;
    }

    const lvl = activePuzzle.level;
    const alreadyCleared = progress.completedLevels.includes(lvl);
    const result = recordRetentionSolve(retention, {
      level: lvl,
      isDaily: false,
      alreadyCleared,
      meta,
    });
    setRetention(result.next);
    const nextCompletedCount = alreadyCleared
      ? progress.completedLevels.length
      : progress.completedLevels.length + 1;
    const hitTenLevelMilestone =
      !alreadyCleared && nextCompletedCount > 0 && nextCompletedCount % 10 === 0;
    const reward = hitTenLevelMilestone ? MILESTONE_REWARD_AMOUNT : 0;
    setLastEarned(reward);
    setLastSolveSummary({
      stars: result.earnedStars,
      firstTryBonus: result.firstTryBonus,
      streakBonus: result.streakBonus,
      streakCount: result.newStreak,
      durationMs: meta.durationMs,
    });

    setProgress((prev) => {
      let next = prev;
      const completedLevels = alreadyCleared
        ? next.completedLevels
        : [...next.completedLevels, lvl];
      const milestoneEarned =
        !alreadyCleared &&
        completedLevels.length > 0 &&
        completedLevels.length % 10 === 0
          ? MILESTONE_REWARD_AMOUNT
          : 0;
      if (milestoneEarned > 0) {
        next = addLightbulbs(
          next,
          milestoneEarned,
          `10-Level Milestone (${completedLevels.length} Levels)`
        );
      }
      if (result.firstTryBonus > 0) {
        next = addLightbulbs(
          next,
          result.firstTryBonus,
          `First-Try Bonus (Level ${lvl})`
        );
      }
      if (result.streakBonus > 0) {
        next = addLightbulbs(
          next,
          result.streakBonus,
          `${result.newStreak}-Day Streak Bonus`
        );
      }
      const highestUnlockedLevel = Math.min(
        MAX_LEVELS,
        Math.max(next.highestUnlockedLevel, lvl + 1)
      );
      return {
        ...next,
        completedLevels,
        highestUnlockedLevel,
      };
    });
    setRewardAdClaimed(false);
    setScreen('REWARD');
  };

  const handleNextFromReward = () => {
    const adsDisabled = Boolean(progress.shop?.adsRemoved || progress.shop?.isVip);
    if (activeDailyDate) {
      setActiveDailyDate(null);
      setScreen('LEVELS');
      if (!adsDisabled) {
        void showUnityInterstitialAd(UNITY_PLACEMENTS.interstitial);
      }
      return;
    }
    const nextLvl = Math.min(MAX_LEVELS, activePuzzle.level + 1);
    setProgress((prev) => ({
      ...prev,
      currentLevel: nextLvl,
      highestUnlockedLevel: Math.max(prev.highestUnlockedLevel, nextLvl),
    }));
    if (activePuzzle.level === 3 && progress.rating.submittedAt === null) {
      setScreen('RATE');
      return;
    }
    setScreen('GAME');
    if (!adsDisabled && activePuzzle.level >= 2) {
      void showUnityInterstitialAd(UNITY_PLACEMENTS.interstitial);
    }
  };

  const handleUnlockHint = () => {
    if (progress.unlockedHints.includes(activePuzzle.id)) return;
    const res = spendLightbulbs(
      progress,
      HINT_COST,
      `Hint: ${activeDailyDate ? 'Daily' : `Level ${activePuzzle.level}`}`
    );
    if (!res.success) return;
    setRetention((prev) => recordRetentionHintUsed(prev));
    setProgress({
      ...res.nextProgress,
      unlockedHints: [...res.nextProgress.unlockedHints, activePuzzle.id],
    });
  };

  const handleRevealAnswer = () => {
    if (progress.revealedAnswers.includes(activePuzzle.id)) return;
    const res = spendLightbulbs(
      progress,
      REVEAL_COST,
      `Solution: ${activeDailyDate ? 'Daily' : `Level ${activePuzzle.level}`}`
    );
    if (!res.success) return;
    setProgress({
      ...res.nextProgress,
      revealedAnswers: [...res.nextProgress.revealedAnswers, activePuzzle.id],
    });
  };

  const handleConfirmSkip = () => {
    const res = spendLightbulbs(
      progress,
      SKIP_COST,
      `Skipped ${activeDailyDate ? 'Daily' : `Level ${activePuzzle.level}`}`
    );
    if (!res.success) return;

    if (activeDailyDate) {
      setProgress(res.nextProgress);
      setModal('none');
      setActiveDailyDate(null);
      setScreen('DAILY');
      return;
    }

    const nextLvl = Math.min(MAX_LEVELS, activePuzzle.level + 1);
    setProgress({
      ...res.nextProgress,
      currentLevel: nextLvl,
      highestUnlockedLevel: Math.max(res.nextProgress.highestUnlockedLevel, nextLvl),
      skippedLevels: res.nextProgress.skippedLevels.includes(activePuzzle.level)
        ? res.nextProgress.skippedLevels
        : [...res.nextProgress.skippedLevels, activePuzzle.level],
    });
    setModal('none');
    if (activePuzzle.level === 3 && res.nextProgress.rating.submittedAt === null) {
      setScreen('RATE');
      return;
    }
    if (!progress.shop?.adsRemoved && !progress.shop?.isVip) {
      void showUnityInterstitialAd(UNITY_PLACEMENTS.interstitial);
    }
  };

  const handleClaimVideoReward = () => {
    setProgress((prev) =>
      addLightbulbs(prev, videoBonusAmount, 'Rewarded Video Bonus')
    );
    if (screen === 'REWARD') {
      setRewardAdClaimed(true);
    }
  };

  const handleShareReward = () => {
    setProgress((prev) =>
      addLightbulbs(prev, SHARE_REWARD_AMOUNT, 'Shared App Bonus')
    );
  };

  const handleClaimSocial = (platformId: string, label: string) => {
    setProgress((prev) => {
      const prevShop = prev.shop ?? { isVip: false, adsRemoved: false, claimedSocials: [] };
      if (prevShop.claimedSocials.includes(platformId)) return prev;
      const next = addLightbulbs(prev, 10, `Social Bonus: ${label}`);
      return {
        ...next,
        shop: {
          ...prevShop,
          claimedSocials: [...prevShop.claimedSocials, platformId],
        },
      };
    });
  };

  const handleSubmitRating = (stars: number) => {
    setProgress((prev) => {
      const firstTime = prev.rating.submittedAt === null;
      let next: GameProgress = {
        ...prev,
        rating: { stars, submittedAt: Date.now() },
      };
      if (firstTime) {
        next = addLightbulbs(next, 15, 'Game Rating Bonus');
      }
      return next;
    });

    if (authUser && authUser.emailVerified) {
      void submitAppRatingToCloud(authUser, stars);
    } else {
      queuePendingAppRating(stars);
    }
  };

  const handleAdvanceToLevel4FromRate = () => {
    setProgress((prev) => ({
      ...prev,
      currentLevel: 4,
      highestUnlockedLevel: Math.max(prev.highestUnlockedLevel, 4),
    }));
    setScreen('GAME');
  };

  const openStandardVideoReward = useCallback(() => {
    setVideoBonusAmount(VIDEO_REWARD_AMOUNT);
    setModal('video');
  }, []);

  const handleResetProgress = () => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
    setRetention(resetRetentionData());
    setActiveDailyDate(null);
    setScreen('HOME');
  };

  const handleChangePaperTheme = (theme: PaperTheme) => {
    setRetention((prev) => recordRetentionTheme(prev, theme));
  };

  const handleClaimBadge = (badgeId: string, rewardBulbs: number, title: string) => {
    if (retention.claimedBadges.includes(badgeId)) return;
    setRetention((prev) => ({
      ...prev,
      claimedBadges: prev.claimedBadges.includes(badgeId)
        ? prev.claimedBadges
        : [...prev.claimedBadges, badgeId],
    }));
    setProgress((prev) => addLightbulbs(prev, rewardBulbs, `Badge: ${title}`));
  };

  return (
    <>
      {!splashDone && (
        <SplashLoadingSequence
          appReady={authReady}
          onComplete={handleSplashComplete}
        />
      )}
      <NotebookFrame paperTheme={retention.paperTheme}>
      {screen === 'HOME' && (
        <HomeScreen
          progress={progress}
          isSignedIn={Boolean(authUser)}
          streakCount={activeStreak}
          unclaimedBadges={unclaimedBadges}
          onOpenLevels={() => setScreen('LEVELS')}
          onOpenDaily={() => setScreen('DAILY')}
          onOpenSettings={() => setModal('settings')}
          onOpenOptions={() => setModal('options')}
          onOpenCurrency={() => setScreen('SHOP')}
          onOpenVip={() => setModal('vip')}
          onOpenProgress={() => {
            setAuthPromptSubtitle(undefined);
            setModal('progress');
          }}
          onOpenBadges={() => setModal('badges')}
        />
      )}

      {screen === 'SHOP' && (
        <ShopScreen
          progress={progress}
          authUser={authUser}
          isAdmin={isAdmin}
          onBack={() => setScreen('HOME')}
          onOpenHistory={() => setModal('currency')}
          onWatchFreeAd={() => {
            setVideoBonusAmount(25);
            setModal('video');
          }}
          onRequireLogin={handleRequireLoginForStore}
          onCheckApproval={handleRefreshGrants}
          onOpenAdmin={() => setModal('admin')}
          onClaimSocial={handleClaimSocial}
        />
      )}

      {screen === 'LEVELS' && (
        <LevelSelection
          progress={progress}
          starsByLevel={retention.starsByLevel}
          onBack={() => setScreen('HOME')}
          onSelectLevel={handleStartLevel}
          onOpenCurrency={() => setModal('currency')}
        />
      )}

      {screen === 'DAILY' && (
        <DailyLevels
          progress={progress}
          isSignedIn={Boolean(authUser)}
          streakCount={activeStreak}
          bestStreak={retention.bestStreak}
          onBack={() => setScreen('HOME')}
          onStartDaily={handleStartDaily}
          onRequireLogin={() => {
            setAuthPromptSubtitle('Sign in with Google — next daily level unlocks 24 hrs after login');
            setModal('progress');
          }}
          onOpenCurrency={() => setModal('currency')}
        />
      )}

      {screen === 'GAME' && (
        <GameScreen
          progress={progress}
          isSignedIn={Boolean(authUser)}
          puzzle={activePuzzle}
          isDaily={Boolean(activeDailyDate)}
          dailyDateLabel={activeDailyDate ? formatDailyLabel(activeDailyDate) : undefined}
          onBack={() => {
            if (activeDailyDate) {
              setActiveDailyDate(null);
              setScreen('DAILY');
            } else {
              setScreen('LEVELS');
            }
          }}
          onOpenSettings={() => setModal('settings')}
          onOpenOptions={() => setModal('options')}
          onOpenCurrency={() => setModal('currency')}
          onOpenHint={() => setModal('hint')}
          onOpenDaily={() => {
            setActiveDailyDate(null);
            setScreen('DAILY');
          }}
          onOpenVideoReward={openStandardVideoReward}
          onOpenSkip={() => setModal('skip')}
          onMistakeRecorded={() => setRetention((prev) => recordRetentionMistake(prev))}
          onPuzzleSolved={handlePuzzleSolved}
        />
      )}

      {screen === 'REWARD' && (
        <RewardScreen
          progress={progress}
          puzzle={activePuzzle}
          earnedAmount={lastEarned}
          earnedStars={lastSolveSummary.stars}
          firstTryBonus={lastSolveSummary.firstTryBonus}
          streakBonus={lastSolveSummary.streakBonus}
          streakCount={lastSolveSummary.streakCount}
          solveDurationMs={lastSolveSummary.durationMs}
          isDaily={Boolean(activeDailyDate)}
          adClaimed={rewardAdClaimed}
          adModalOpen={modal === 'video'}
          onNextLevel={handleNextFromReward}
          onHome={() => {
            setActiveDailyDate(null);
            setScreen('HOME');
          }}
          onOpenCurrency={() => setModal('currency')}
          onOpenNoAds={() => setModal('vip')}
          onVideoReward={(bonusAmount) => {
            setVideoBonusAmount(bonusAmount);
            setModal('video');
          }}
          onShareReward={handleShareReward}
        />
      )}

      {screen === 'RATE' && (
        <RateScreen
          progress={progress}
          isSignedIn={Boolean(authUser)}
          onOpenSettings={() => setModal('settings')}
          onOpenOptions={() => setModal('options')}
          onOpenCurrency={() => setModal('currency')}
          onOpenHint={() => setModal('hint')}
          onOpenDaily={() => {
            setActiveDailyDate(null);
            setScreen('DAILY');
          }}
          onOpenVideoReward={openStandardVideoReward}
          onSkipToLevel4={handleAdvanceToLevel4FromRate}
          onSubmitRating={(stars) => {
            handleSubmitRating(stars);
            handleAdvanceToLevel4FromRate();
          }}
        />
      )}

      {/* Modals */}
      {modal === 'hint' && (
        <HintModal
          puzzle={activePuzzle}
          lightbulbs={progress.lightbulbs}
          hintUnlocked={progress.unlockedHints.includes(activePuzzle.id)}
          answerRevealed={progress.revealedAnswers.includes(activePuzzle.id)}
          onUnlockHint={handleUnlockHint}
          onRevealAnswer={handleRevealAnswer}
          onOpenVideoReward={openStandardVideoReward}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'skip' && (
        <SkipModal
          level={activePuzzle.level}
          lightbulbs={progress.lightbulbs}
          onConfirmSkip={handleConfirmSkip}
          onOpenVideoReward={openStandardVideoReward}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'video' && (
        <VideoRewardModal
          rewardAmount={videoBonusAmount}
          onClaimReward={handleClaimVideoReward}
          onClose={() => {
            setModal('none');
            setVideoBonusAmount(VIDEO_REWARD_AMOUNT);
          }}
        />
      )}

      {modal === 'settings' && (
        <SettingsModal
          settings={progress.settings}
          paperTheme={retention.paperTheme}
          onUpdateSettings={(nextSettings) =>
            setProgress((prev) => ({ ...prev, settings: nextSettings }))
          }
          onChangePaperTheme={handleChangePaperTheme}
          onResetProgress={handleResetProgress}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'options' && (
        <OptionsModal
          progress={progress}
          isAdmin={isAdmin}
          onGoLevels={() => {
            setActiveDailyDate(null);
            setScreen('LEVELS');
          }}
          onGoDaily={() => {
            setActiveDailyDate(null);
            setScreen('DAILY');
          }}
          onOpenRate={() => setModal('rate')}
          onOpenCurrency={() => setModal('currency')}
          onOpenProgress={() => {
            setAuthPromptSubtitle(undefined);
            setModal('progress');
          }}
          onOpenBadges={() => setModal('badges')}
          onOpenAdmin={() => setModal('admin')}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'badges' && (
        <BadgesModal
          progress={progress}
          retention={retention}
          onClaimBadge={handleClaimBadge}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'currency' && (
        <CurrencyModal
          progress={progress}
          onOpenVideoReward={openStandardVideoReward}
          onShareApp={handleShareReward}
          onOpenDaily={() => {
            setActiveDailyDate(null);
            setScreen('DAILY');
          }}
          onOpenRate={() => setModal('rate')}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'progress' && (
        <ProgressModal
          progress={progress}
          authUser={authUser}
          isAdmin={isAdmin}
          authPromptSubtitle={authPromptSubtitle}
          authBusy={authBusy}
          syncBusy={syncBusy}
          syncError={syncError}
          lastSyncedAt={lastSyncedAt}
          onSignInGoogle={() => void handleSignInGoogle()}
          onSignOut={() => void handleSignOut()}
          onSyncNow={() => void handleSyncNow()}
          onOpenAdmin={() => setModal('admin')}
          onContinueLevel={handleStartLevel}
          onClose={() => {
            setAuthPromptSubtitle(undefined);
            setModal('none');
          }}
        />
      )}

      {modal === 'rate' && (
        <RateModal
          language={progress.settings.language}
          initialStars={progress.rating.stars}
          alreadyRated={progress.rating.submittedAt !== null}
          onSubmitRating={handleSubmitRating}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'vip' && (
        <VipModal
          isVip={Boolean(progress.shop?.isVip)}
          authUser={authUser}
          onRequireLogin={handleRequireLoginForStore}
          onCheckApproval={handleRefreshGrants}
          onClose={() => setModal('none')}
        />
      )}

      {modal === 'admin' && isAdmin && authUser && (
        <AdminModal
          adminUser={authUser}
          onGrantsUpdated={() => void handleRefreshGrants()}
          onClose={() => setModal('none')}
        />
      )}

      <UnityAdBanner
        adsDisabled={
          !splashDone ||
          modal === 'video' ||
          Boolean(progress.shop?.adsRemoved || progress.shop?.isVip)
        }
      />
      </NotebookFrame>
    </>
  );
}
