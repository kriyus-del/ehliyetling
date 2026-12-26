import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import { LEARNING_UNITS } from '../data/curriculum';
import { AppTheme, darkTheme, lightTheme } from '../theme/colors';
import { ExamAttempt, SubjectId, UserProgress, UserSettings } from '../types';
import { configureDailyReminder } from '../utils/notifications';
import { findQuestionById } from '../utils/questionGenerator';

const STORAGE_KEY = '@ehliyetling_progress_v1';

const getTodayKey = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const getYesterdayKey = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const EMPTY_SUBJECT_STATS: Record<SubjectId, { answered: number; correct: number }> = {
  trafik: { answered: 0, correct: 0 },
  ilkyardim: { answered: 0, correct: 0 },
  motor: { answered: 0, correct: 0 },
  adab: { answered: 0, correct: 0 },
};

export const DEFAULT_PROGRESS: UserProgress = {
  displayName: 'Sürücü Adayı',
  onboardingDone: false,
  placementLevel: 'beginner',
  xp: 0,
  hearts: 5,
  maxHearts: 5,
  lastHeartUpdateIso: new Date().toISOString(),
  streak: 0,
  bestStreak: 0,
  lastStudyDate: null,
  studyDates: [],
  completedLessons: {},
  mistakeQuestionIds: [],
  bookmarkedQuestionIds: [],
  seenQuestionIds: [],
  totalAnswered: 0,
  totalCorrect: 0,
  subjectStats: { ...EMPTY_SUBJECT_STATS },
  dailyQuestsDate: getTodayKey(),
  dailySolved: 0,
  dailySpeedDone: 0,
  dailyPerfectLesson: 0,
  claimedQuestIds: [],
  bestSpeedRoundScore: 0,
  examHistory: [],
  checkedDrivingItems: [],
  unlockedAchievements: {},
  settings: {
    themeMode: 'system',
    soundEnabled: true,
    hapticsEnabled: true,
    reminderEnabled: false,
    reminderHour: 20,
    reminderMinute: 0,
    dailyGoalMinutes: 10,
    examDateIso: null,
    developerMode: false,
    mascotHatId: 'none',
    mascotFrameId: 'classic',
  },
};

function ensureTodayQuests(p: UserProgress): UserProgress {
  const today = getTodayKey();
  if (p.dailyQuestsDate === today) return p;
  return {
    ...p,
    dailyQuestsDate: today,
    dailySolved: 0,
    dailySpeedDone: 0,
    dailyPerfectLesson: 0,
    claimedQuestIds: [],
  };
}

function evaluateAchievements(p: UserProgress): Record<string, string> {
  const unlocked = { ...p.unlockedAchievements };
  const now = new Date().toISOString();
  const grant = (id: string, condition: boolean) => {
    if (condition && !unlocked[id]) unlocked[id] = now;
  };

  grant('first_lesson', Object.keys(p.completedLessons).length >= 1);
  grant('streak_3', p.streak >= 3 || p.bestStreak >= 3);
  grant('streak_7', p.streak >= 7 || p.bestStreak >= 7);
  grant('exam_pass', p.examHistory.some((e) => e.passed));
  grant('exam_90', p.examHistory.some((e) => e.score >= 90));
  grant('speed_10', p.bestSpeedRoundScore >= 10);
  grant('xp_250', p.xp >= 250);
  grant('solved_50', p.totalAnswered >= 50);

  return unlocked;
}

function applyDailyStreak(p: UserProgress): UserProgress {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  if (p.lastStudyDate === today) {
    return p;
  }
  const nextStreak = p.lastStudyDate === yesterday ? p.streak + 1 : 1;
  const studyDates = Array.from(new Set([...p.studyDates, today])).slice(-30);
  return {
    ...p,
    streak: nextStreak,
    bestStreak: Math.max(p.bestStreak, nextStreak),
    lastStudyDate: today,
    studyDates,
  };
}

interface WeakestSubjectInfo {
  subject: SubjectId;
  accuracy: number;
  answered: number;
}

interface AppContextValue {
  loaded: boolean;
  progress: UserProgress;
  theme: AppTheme;
  readinessScore: number;
  weakestSubject: WeakestSubjectInfo;
  setDisplayName: (name: string) => void;
  completeOnboarding: (opts: {
    dailyGoalMinutes: number;
    examDateIso: string | null;
    placementScore: number | null;
  }) => void;
  recordAnswer: (questionId: string, isCorrect: boolean, subject?: SubjectId) => void;
  completeLesson: (lessonId: string, scoreRatio: number, xpEarned: number) => void;
  claimDailyQuest: (questId: string, xpReward: number) => void;
  spendHeart: () => void;
  refillHearts: () => void;
  toggleBookmark: (questionId: string) => void;
  removeMistake: (questionId: string) => void;
  recordExamAttempt: (attempt: ExamAttempt) => void;
  recordSpeedRound: (score: number) => void;
  toggleDrivingCheckItem: (itemId: string) => void;
  updateSettings: (patch: Partial<UserSettings>) => Promise<void>;
  runDevAction: (
    action: 'unlock_all_lessons' | 'add_xp_streak' | 'seed_exams' | 'open_onboarding'
  ) => void;
  exportBackupJson: () => string;
  importBackupJson: (jsonStr: string) => { ok: boolean; error?: string };
  resetAllProgress: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemScheme = useColorScheme();
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState<UserProgress>(DEFAULT_PROGRESS);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<UserProgress>;
          let merged: UserProgress = {
            ...DEFAULT_PROGRESS,
            ...parsed,
            subjectStats: {
              ...EMPTY_SUBJECT_STATS,
              ...(parsed.subjectStats ?? {}),
            },
            settings: {
              ...DEFAULT_PROGRESS.settings,
              ...(parsed.settings ?? {}),
            },
          };
          merged = ensureTodayQuests(merged);
          const minsElapsed =
            (Date.now() - new Date(merged.lastHeartUpdateIso).getTime()) / 60000;
          if (merged.hearts < merged.maxHearts && minsElapsed >= 30) {
            const regen = Math.floor(minsElapsed / 30);
            merged.hearts = Math.min(merged.maxHearts, merged.hearts + regen);
            merged.lastHeartUpdateIso = new Date().toISOString();
          }
          setProgress(merged);
        }
      } catch {
        // Fallback to default
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const persist = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const normalized = ensureTodayQuests(prev);
      const nextRaw = updater(normalized);
      const next: UserProgress = {
        ...nextRaw,
        unlockedAchievements: evaluateAchievements(nextRaw),
      };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const theme = useMemo<AppTheme>(() => {
    const mode = progress.settings.themeMode;
    if (mode === 'dark') return darkTheme;
    if (mode === 'light') return lightTheme;
    return systemScheme === 'dark' ? darkTheme : lightTheme;
  }, [progress.settings.themeMode, systemScheme]);

  const readinessScore = useMemo(() => {
    const totalLessons = LEARNING_UNITS.reduce((sum, u) => sum + u.lessons.length, 0);
    const doneLessons = Object.keys(progress.completedLessons).length;
    const lessonRatio = totalLessons > 0 ? doneLessons / totalLessons : 0;
    const accuracyRatio =
      progress.totalAnswered > 0
        ? progress.totalCorrect / progress.totalAnswered
        : 0;
    const recentExams = progress.examHistory.slice(0, 3);
    const examAvg =
      recentExams.length > 0
        ? recentExams.reduce((s, e) => s + e.score, 0) / recentExams.length / 100
        : accuracyRatio;

    const blended = lessonRatio * 0.35 + accuracyRatio * 0.3 + examAvg * 0.35;
    return Math.min(100, Math.round(blended * 100));
  }, [progress]);

  const weakestSubject = useMemo<WeakestSubjectInfo>(() => {
    const subjects: SubjectId[] = ['trafik', 'ilkyardim', 'motor', 'adab'];
    let worst: WeakestSubjectInfo = { subject: 'ilkyardim', accuracy: 0, answered: 0 };
    let lowestScore = 999;

    for (const sub of subjects) {
      const st = progress.subjectStats?.[sub] ?? { answered: 0, correct: 0 };
      const acc = st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0;
      // Prefer subjects that actually have answers and low accuracy, else lowest overall
      const rankScore = st.answered === 0 ? 50 : acc;
      if (rankScore < lowestScore) {
        lowestScore = rankScore;
        worst = { subject: sub, accuracy: acc, answered: st.answered };
      }
    }
    return worst;
  }, [progress.subjectStats]);

  const setDisplayName = useCallback(
    (name: string) => {
      const cleaned = name.trim() || 'Sürücü Adayı';
      persist((prev) => ({ ...prev, displayName: cleaned }));
    },
    [persist]
  );

  const completeOnboarding = useCallback(
    ({
      dailyGoalMinutes,
      examDateIso,
      placementScore,
    }: {
      dailyGoalMinutes: number;
      examDateIso: string | null;
      placementScore: number | null;
    }) => {
      persist((prev) => {
        const level =
          placementScore === null
            ? 'beginner'
            : placementScore >= 5
            ? 'advanced'
            : placementScore >= 3
            ? 'intermediate'
            : 'beginner';

        const bonusLessons = { ...prev.completedLessons };
        const now = new Date().toISOString();
        if (level === 'intermediate' || level === 'advanced') {
          bonusLessons['l_trafik_temel'] = { stars: 3, bestScore: 100, completedAt: now };
        }
        if (level === 'advanced') {
          bonusLessons['l_trafik_hiz'] = { stars: 3, bestScore: 100, completedAt: now };
          bonusLessons['l_trafik_kavsak'] = { stars: 3, bestScore: 100, completedAt: now };
        }

        const starterXp = placementScore !== null ? placementScore * 15 : 10;

        return applyDailyStreak({
          ...prev,
          onboardingDone: true,
          placementLevel: level,
          xp: prev.xp + starterXp,
          completedLessons: bonusLessons,
          settings: {
            ...prev.settings,
            dailyGoalMinutes,
            examDateIso,
          },
        });
      });
    },
    [persist]
  );

  const recordAnswer = useCallback(
    (questionId: string, isCorrect: boolean, subjectArg?: SubjectId) => {
      persist((prev) => {
        const mistakes = new Set(prev.mistakeQuestionIds);
        if (isCorrect) {
          mistakes.delete(questionId);
        } else {
          mistakes.add(questionId);
        }

        const resolvedSub = subjectArg ?? findQuestionById(questionId)?.subject;
        const nextSubjectStats = { ...prev.subjectStats };
        if (resolvedSub) {
          const cur = nextSubjectStats[resolvedSub] ?? { answered: 0, correct: 0 };
          nextSubjectStats[resolvedSub] = {
            answered: cur.answered + 1,
            correct: cur.correct + (isCorrect ? 1 : 0),
          };
        }

        const seen = prev.seenQuestionIds.filter((id) => id !== questionId);
        seen.push(questionId); // most recently seen goes to the end

        return {
          ...prev,
          totalAnswered: prev.totalAnswered + 1,
          totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
          dailySolved: prev.dailySolved + 1,
          subjectStats: nextSubjectStats,
          mistakeQuestionIds: Array.from(mistakes),
          seenQuestionIds: seen.slice(-260),
        };
      });
    },
    [persist]
  );

  const completeLesson = useCallback(
    (lessonId: string, scoreRatio: number, xpEarned: number) => {
      persist((prev) => {
        const stars = scoreRatio >= 0.9 ? 3 : scoreRatio >= 0.7 ? 2 : 1;
        const pct = Math.round(scoreRatio * 100);
        const existing = prev.completedLessons[lessonId];
        return applyDailyStreak({
          ...prev,
          xp: prev.xp + xpEarned,
          dailyPerfectLesson:
            scoreRatio >= 0.999 ? prev.dailyPerfectLesson + 1 : prev.dailyPerfectLesson,
          completedLessons: {
            ...prev.completedLessons,
            [lessonId]: {
              stars: Math.max(existing?.stars ?? 0, stars),
              bestScore: Math.max(existing?.bestScore ?? 0, pct),
              completedAt: new Date().toISOString(),
            },
          },
        });
      });
    },
    [persist]
  );

  const claimDailyQuest = useCallback(
    (questId: string, xpReward: number) => {
      persist((prev) => {
        if (prev.claimedQuestIds.includes(questId)) return prev;
        return {
          ...prev,
          xp: prev.xp + xpReward,
          claimedQuestIds: [...prev.claimedQuestIds, questId],
        };
      });
    },
    [persist]
  );

  const spendHeart = useCallback(() => {
    persist((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1),
      lastHeartUpdateIso: new Date().toISOString(),
    }));
  }, [persist]);

  const refillHearts = useCallback(() => {
    persist((prev) => ({
      ...prev,
      hearts: prev.maxHearts,
      lastHeartUpdateIso: new Date().toISOString(),
    }));
  }, [persist]);

  const toggleBookmark = useCallback(
    (questionId: string) => {
      persist((prev) => {
        const exists = prev.bookmarkedQuestionIds.includes(questionId);
        return {
          ...prev,
          bookmarkedQuestionIds: exists
            ? prev.bookmarkedQuestionIds.filter((id) => id !== questionId)
            : [questionId, ...prev.bookmarkedQuestionIds],
        };
      });
    },
    [persist]
  );

  const removeMistake = useCallback(
    (questionId: string) => {
      persist((prev) => ({
        ...prev,
        mistakeQuestionIds: prev.mistakeQuestionIds.filter((id) => id !== questionId),
      }));
    },
    [persist]
  );

  const recordExamAttempt = useCallback(
    (attempt: ExamAttempt) => {
      persist((prev) =>
        applyDailyStreak({
          ...prev,
          xp: prev.xp + (attempt.passed ? 60 : 25),
          examHistory: [attempt, ...prev.examHistory].slice(0, 25),
        })
      );
    },
    [persist]
  );

  const recordSpeedRound = useCallback(
    (score: number) => {
      persist((prev) =>
        applyDailyStreak({
          ...prev,
          xp: prev.xp + Math.max(10, score * 3),
          dailySpeedDone: prev.dailySpeedDone + 1,
          bestSpeedRoundScore: Math.max(prev.bestSpeedRoundScore, score),
        })
      );
    },
    [persist]
  );

  const toggleDrivingCheckItem = useCallback(
    (itemId: string) => {
      persist((prev) => {
        const exists = prev.checkedDrivingItems.includes(itemId);
        return {
          ...prev,
          checkedDrivingItems: exists
            ? prev.checkedDrivingItems.filter((i) => i !== itemId)
            : [...prev.checkedDrivingItems, itemId],
        };
      });
    },
    [persist]
  );

  const updateSettings = useCallback(
    async (patch: Partial<UserSettings>) => {
      const nextSettings: UserSettings = { ...progress.settings, ...patch };
      if (
        patch.reminderEnabled !== undefined ||
        patch.reminderHour !== undefined ||
        patch.reminderMinute !== undefined
      ) {
        const ok = await configureDailyReminder(
          nextSettings.reminderEnabled,
          nextSettings.reminderHour,
          nextSettings.reminderMinute
        );
        if (!ok && nextSettings.reminderEnabled) {
          nextSettings.reminderEnabled = false;
        }
      }
      persist((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...nextSettings },
      }));
    },
    [persist, progress.settings]
  );

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        app: 'Ehliyetling',
        version: 1,
        exportedAt: new Date().toISOString(),
        data: progress,
      },
      null,
      2
    );
  }, [progress]);

  const importBackupJson = useCallback(
    (jsonStr: string): { ok: boolean; error?: string } => {
      try {
        const parsed = JSON.parse(jsonStr);
        const payload = parsed?.app === 'Ehliyetling' ? parsed.data : parsed;
        if (!payload || typeof payload.xp !== 'number') {
          return { ok: false, error: 'Geçersiz Ehliyetling yedek dosyası.' };
        }
        const merged: UserProgress = {
          ...DEFAULT_PROGRESS,
          ...payload,
          onboardingDone: true,
          subjectStats: {
            ...EMPTY_SUBJECT_STATS,
            ...(payload.subjectStats ?? {}),
          },
          settings: {
            ...DEFAULT_PROGRESS.settings,
            ...(payload.settings ?? {}),
          },
        };
        persist(() => merged);
        return { ok: true };
      } catch {
        return { ok: false, error: 'JSON formatı okunamadı.' };
      }
    },
    [persist]
  );

  const runDevAction = useCallback(
    (action: 'unlock_all_lessons' | 'add_xp_streak' | 'seed_exams' | 'open_onboarding') => {
      persist((p) => {
        const now = new Date().toISOString();
        if (action === 'unlock_all_lessons') {
          const completed = { ...p.completedLessons };
          LEARNING_UNITS.forEach((u) =>
            u.lessons.forEach((l) => {
              completed[l.id] = { stars: 3, bestScore: 1, completedAt: now };
            })
          );
          const next = { ...p, completedLessons: completed, hearts: p.maxHearts };
          return { ...next, unlockedAchievements: evaluateAchievements(next) };
        }
        if (action === 'add_xp_streak') {
          const nextStreak = Math.max(p.streak + 7, 7);
          const next = {
            ...p,
            xp: p.xp + 500,
            streak: nextStreak,
            bestStreak: Math.max(p.bestStreak, nextStreak),
            hearts: p.maxHearts,
          };
          return { ...next, unlockedAchievements: evaluateAchievements(next) };
        }
        if (action === 'seed_exams') {
          const d1 = new Date(Date.now() - 4 * 86400000).toISOString();
          const d2 = new Date(Date.now() - 2 * 86400000).toISOString();
          const samples: ExamAttempt[] = [
            {
              id: `dev_ex_${Date.now()}_3`,
              dateIso: now,
              mode: 'meb50',
              score: 88,
              passed: true,
              correctCount: 44,
              wrongCount: 6,
              emptyCount: 0,
              totalQuestions: 50,
              durationSeconds: 1420,
              subjectBreakdown: {
                ilkyardim: { correct: 11, total: 12 },
                trafik: { correct: 20, total: 23 },
                motor: { correct: 8, total: 9 },
                adab: { correct: 5, total: 6 },
              },
            },
            {
              id: `dev_ex_${Date.now()}_2`,
              dateIso: d2,
              mode: 'meb50',
              score: 76,
              passed: true,
              correctCount: 38,
              wrongCount: 12,
              emptyCount: 0,
              totalQuestions: 50,
              durationSeconds: 1650,
              subjectBreakdown: {
                ilkyardim: { correct: 9, total: 12 },
                trafik: { correct: 18, total: 23 },
                motor: { correct: 6, total: 9 },
                adab: { correct: 5, total: 6 },
              },
            },
            {
              id: `dev_ex_${Date.now()}_1`,
              dateIso: d1,
              mode: 'meb50',
              score: 64,
              passed: false,
              correctCount: 32,
              wrongCount: 16,
              emptyCount: 2,
              totalQuestions: 50,
              durationSeconds: 1890,
              subjectBreakdown: {
                ilkyardim: { correct: 7, total: 12 },
                trafik: { correct: 15, total: 23 },
                motor: { correct: 5, total: 9 },
                adab: { correct: 5, total: 6 },
              },
            },
          ];
          const next = {
            ...p,
            totalAnswered: Math.max(p.totalAnswered, 60),
            totalCorrect: Math.max(p.totalCorrect, 48),
            subjectStats: {
              trafik: {
                answered: Math.max(p.subjectStats.trafik.answered, 23),
                correct: Math.max(p.subjectStats.trafik.correct, 19),
              },
              ilkyardim: {
                answered: Math.max(p.subjectStats.ilkyardim.answered, 12),
                correct: Math.max(p.subjectStats.ilkyardim.correct, 10),
              },
              motor: {
                answered: Math.max(p.subjectStats.motor.answered, 9),
                correct: Math.max(p.subjectStats.motor.correct, 7),
              },
              adab: {
                answered: Math.max(p.subjectStats.adab.answered, 6),
                correct: Math.max(p.subjectStats.adab.correct, 5),
              },
            },
            examHistory: [...samples, ...p.examHistory].slice(0, 30),
          };
          return { ...next, unlockedAchievements: evaluateAchievements(next) };
        }
        // open_onboarding
        return { ...p, onboardingDone: false };
      });
    },
    [persist]
  );

  const resetAllProgress = useCallback(() => {
    persist(() => ({
      ...DEFAULT_PROGRESS,
      dailyQuestsDate: getTodayKey(),
      lastHeartUpdateIso: new Date().toISOString(),
    }));
  }, [persist]);

  const value = useMemo<AppContextValue>(
    () => ({
      loaded,
      progress,
      theme,
      readinessScore,
      weakestSubject,
      setDisplayName,
      completeOnboarding,
      recordAnswer,
      completeLesson,
      claimDailyQuest,
      spendHeart,
      refillHearts,
      toggleBookmark,
      removeMistake,
      recordExamAttempt,
      recordSpeedRound,
      toggleDrivingCheckItem,
      updateSettings,
      runDevAction,
      exportBackupJson,
      importBackupJson,
      resetAllProgress,
    }),
    [
      loaded,
      progress,
      theme,
      readinessScore,
      weakestSubject,
      setDisplayName,
      completeOnboarding,
      recordAnswer,
      completeLesson,
      claimDailyQuest,
      spendHeart,
      refillHearts,
      toggleBookmark,
      removeMistake,
      recordExamAttempt,
      recordSpeedRound,
      toggleDrivingCheckItem,
      updateSettings,
      runDevAction,
      exportBackupJson,
      importBackupJson,
      resetAllProgress,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
