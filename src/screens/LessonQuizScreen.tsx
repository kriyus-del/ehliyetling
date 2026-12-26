import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedTrafficScene } from '../components/AnimatedTrafficScene';
import { DashboardLightSvg } from '../components/DashboardLightSvg';
import { DuoButton } from '../components/DuoButton';
import { PatiMascot } from '../components/PatiMascot';
import { TrafficSignSvg } from '../components/TrafficSignSvg';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { PatiMood } from '../types';
import { triggerErrorHaptic, triggerSuccessHaptic, triggerTapHaptic } from '../utils/haptics';
import { getQuestionSource } from '../utils/sources';
import {
  findQuestionById,
  getDashboardQuizQuestions,
  getLessonQuestions,
  getMixedMasteryQuestions,
  getMotionVideoQuestions,
  getSelfImproveChallengeQuestions,
  getSignQuizQuestions,
  getSubjectQuizQuestions,
  QuizQuestion,
  shuffleArray,
  shuffleQuestionOptions,
} from '../utils/questionGenerator';
import { playSound } from '../utils/sound';
import { speakTurkishQuestion, stopSpeaking } from '../utils/speech';

const PRAISE_LINES = [
  'Süpersin! Tam isabet! 🎉',
  'Mükemmel! MEB sınavı cepte! ⭐',
  'Harika gidiyorsun, seri büyüyor! 🚗💨',
  'Doğru cevap! Böyle devam! 🔥',
];

export const LessonQuizScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'LessonQuiz'>>();
  const navigation = useNavigation();
  const {
    theme,
    progress,
    recordAnswer,
    completeLesson,
    spendHeart,
    refillHearts,
    toggleBookmark,
  } = useApp();

  const { mode, lessonId, subject, title, signCategory } = route.params;
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 20);
  const [attemptSeed, setAttemptSeed] = useState(0);
  const [speaking, setSpeaking] = useState(false);
  const [lastFailedDetail, setLastFailedDetail] = useState<{
    questionText: string;
    correctAnswer: string;
    explanation: string;
    source: string;
  } | null>(null);

  // Snapshot mistakes & seen questions at attempt start: unseen first, ALWAYS shuffled order & options!
  const questions = useMemo<QuizQuestion[]>(() => {
    const pastMistakes = progress.mistakeQuestionIds;
    const seen = progress.seenQuestionIds ?? [];
    let picked: QuizQuestion[] = [];
    if (mode === 'lesson' && lessonId) picked = getLessonQuestions(lessonId, pastMistakes, seen);
    else if (mode === 'signs') picked = getSignQuizQuestions(signCategory ?? 'all', 10, pastMistakes, seen);
    else if (mode === 'dashboard') picked = getDashboardQuizQuestions(10, pastMistakes, seen);
    else if (mode === 'weakest' && subject) picked = getSubjectQuizQuestions(subject, 10, pastMistakes, seen);
    else if (mode === 'mixed') picked = getMixedMasteryQuestions(15, pastMistakes, seen);
    else if (mode === 'challenge') {
      picked = getSelfImproveChallengeQuestions(12, subject ?? 'ilkyardim', pastMistakes, seen);
    } else if (mode === 'mistakes') {
      picked = pastMistakes
        .map((id) => findQuestionById(id))
        .filter((q): q is QuizQuestion => !!q)
        .map((q) => ({ ...q, isMistakeRetry: true }));
    } else if (mode === 'motion') {
      picked = getMotionVideoQuestions();
    } else if (mode === 'bookmarks') {
      picked = progress.bookmarkedQuestionIds
        .map((id) => findQuestionById(id))
        .filter((q): q is QuizQuestion => !!q);
    }
    return shuffleArray(picked).map(shuffleQuestionOptions);
  }, [mode, lessonId, signCategory, attemptSeed]);

  // Strict immediate-cancel mistake limit: 2 mistakes cancels standard tests immediately (3 for 12-15q mastery)
  const failAtMistakes = useMemo(
    () => (questions.length >= 12 ? 3 : 2),
    [questions.length]
  );

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionMistakes, setSessionMistakes] = useState(0);
  const [bonusXp, setBonusXp] = useState(0);
  const [combo, setCombo] = useState(0);
  const [finished, setFinished] = useState<'none' | 'passed' | 'failed'>('none');

  // Duolingo-style smooth slide-up spring animation for the feedback drawer!
  const drawerTranslateY = useSharedValue(260);
  const drawerOpacity = useSharedValue(0);
  const badgeScale = useSharedValue(0.6);

  useEffect(() => {
    if (checked) {
      drawerTranslateY.value = 220;
      drawerOpacity.value = 0;
      badgeScale.value = 0.5;
      drawerTranslateY.value = withSpring(0, { damping: 18, stiffness: 210, mass: 0.9 });
      drawerOpacity.value = withTiming(1, { duration: 180 });
      badgeScale.value = withSequence(
        withSpring(1.18, { damping: 8, stiffness: 280 }),
        withSpring(1, { damping: 12, stiffness: 240 })
      );
    } else {
      drawerTranslateY.value = 260;
      drawerOpacity.value = 0;
    }
  }, [checked, drawerTranslateY, drawerOpacity, badgeScale]);

  const drawerAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: drawerTranslateY.value }],
    opacity: drawerOpacity.value,
  }));

  const badgePopStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
    return () => {
      stopSpeaking();
    };
  }, [index, finished]);

  const toggleSpeak = () => {
    if (!questions[index]) return;
    triggerTapHaptic(hapticsOn);
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      speakTurkishQuestion(questions[index].text, questions[index].options, () => {
        setSpeaking(false);
      });
    }
  };

  const restartLesson = () => {
    triggerTapHaptic(hapticsOn);
    playSound('tap', soundOn);
    if (progress.hearts <= 1) {
      refillHearts();
    }
    setIndex(0);
    setSelected(null);
    setChecked(false);
    setCorrectCount(0);
    setSessionMistakes(0);
    setBonusXp(0);
    setCombo(0);
    setLastFailedDetail(null);
    setFinished('none');
    setAttemptSeed((s) => s + 1);
  };

  if (questions.length === 0) {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.centerEmpty}>
          <PatiMascot mood="happy" size={140} />
          <Text style={[styles.doneTitle, { color: theme.text }]}>Soru Bulunamadı</Text>
          <DuoButton title="GERİ DÖN" onPress={() => navigation.goBack()} style={{ marginTop: 16 }} />
        </View>
      </SafeAreaView>
    );
  }

  const current = questions[index];
  const isCorrect = selected === current.correctIndex;
  const isBookmarked = progress.bookmarkedQuestionIds.includes(current.id);
  const devMode = !!progress.settings.developerMode;
  const enforceFailRule =
    !devMode &&
    (mode === 'lesson' ||
      mode === 'signs' ||
      mode === 'dashboard' ||
      mode === 'weakest' ||
      mode === 'mixed' ||
      mode === 'challenge');

  const handleCheck = () => {
    if (selected === null) return;
    stopSpeaking();
    setSpeaking(false);
    const right = selected === current.correctIndex;
    recordAnswer(current.id, right, current.subject);

    if (right) {
      setChecked(true);
      setCorrectCount((c) => c + 1);
      setCombo((c) => c + 1);
      if (current.isMistakeRetry) {
        setBonusXp((b) => b + 5);
      }
      playSound('correct', soundOn);
      triggerSuccessHaptic(hapticsOn);
    } else {
      const nextMistakes = sessionMistakes + 1;
      setCombo(0);
      setSessionMistakes(nextMistakes);
      if (mode === 'lesson' && !devMode) {
        spendHeart();
      }
      playSound('wrong', soundOn);
      triggerErrorHaptic(hapticsOn);

      // Instant cancel the exact moment the user hits the mistake limit (e.g. 2nd mistake)!
      const outOfHearts = mode === 'lesson' && !devMode && progress.hearts - 1 <= 0;
      if (enforceFailRule && (nextMistakes >= failAtMistakes || outOfHearts)) {
        setLastFailedDetail({
          questionText: current.text,
          correctAnswer: current.options[current.correctIndex],
          explanation: current.explanation,
          source: getQuestionSource(current),
        });
        setFinished('failed');
        return;
      }

      setChecked(true);
    }
  };

  const handleContinue = () => {
    if (index + 1 >= questions.length) {
      const ratio = correctCount / questions.length;
      const passed = !enforceFailRule || sessionMistakes < failAtMistakes;

      if (!passed) {
        playSound('wrong', soundOn);
        triggerErrorHaptic(hapticsOn);
        setFinished('failed');
        return;
      }

      const xpEarned = Math.max(15, correctCount * 5 + bonusXp + (ratio >= 0.85 ? 15 : 0));
      if (mode === 'lesson' && lessonId) {
        completeLesson(lessonId, ratio, xpEarned);
      } else {
        completeLesson(`practice_${mode}`, ratio, xpEarned);
        if (mode === 'mistakes' && progress.hearts < progress.maxHearts) {
          refillHearts();
        }
      }
      playSound('levelup', soundOn);
      triggerSuccessHaptic(hapticsOn);
      setFinished('passed');
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
      setChecked(false);
    }
  };

  // FAIL SCREEN: Mistake limit reached -> Immediate cancel & reshuffled restart!
  if (finished === 'failed') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <ScrollView contentContainerStyle={styles.centerEmpty}>
          <PatiMascot mood="sad" size={140} />
          <Text style={[styles.doneTitle, { color: theme.danger }]}>
            Test İptal Edildi!
          </Text>
          <Text style={[styles.failDesc, { color: theme.textSecondary }]}>
            <Text style={{ fontWeight: '900', color: theme.danger }}>
              {sessionMistakes} yanlış
            </Text>{' '}
            yaptığın için test anında iptal edildi. Geçmek için en fazla{' '}
            {failAtMistakes - 1} yanlış yapabilirsin.
          </Text>

          {lastFailedDetail && (
            <View
              style={[
                styles.failNote,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.danger,
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                },
              ]}
            >
              <Text style={{ color: theme.danger, fontSize: 12, fontWeight: '900' }}>
                SON YANLIŞININ DOĞRU CEVABI
              </Text>
              <Text style={{ color: theme.primaryDark, fontSize: 13.5, fontWeight: '900' }}>
                ✓ {lastFailedDetail.correctAnswer}
              </Text>
              <Text style={{ color: theme.text, fontSize: 12.5, lineHeight: 18 }}>
                {lastFailedDetail.explanation}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: '700' }}>
                📚 Kaynak: {lastFailedDetail.source}
              </Text>
            </View>
          )}

          <View
            style={[
              styles.failNote,
              { backgroundColor: theme.dangerSoft, borderColor: theme.danger, marginTop: 10 },
            ]}
          >
            <Ionicons name="shuffle" size={20} color={theme.danger} />
            <Text style={{ flex: 1, color: theme.text, fontSize: 12.5, fontWeight: '700' }}>
              Baştan başladığında sorular ve şıklar tamamen farklı sırada karışık gelecek!
            </Text>
          </View>
        </ScrollView>

        <View style={[styles.bottomBar, { gap: 10, paddingBottom: bottomInset + 8 }]}>
          <DuoButton
            title="BAŞTAN BAŞLA (KARIŞIK)"
            color={theme.primary}
            shadowColor={theme.primaryDark}
            onPress={restartLesson}
          />
          <DuoButton
            title="ANA EKRANA DÖN"
            outline
            outlineBorderColor={theme.borderStrong}
            textColor={theme.textSecondary}
            onPress={() => navigation.goBack()}
          />
        </View>
      </SafeAreaView>
    );
  }

  // PASS SCREEN
  if (finished === 'passed') {
    const pct = Math.round((correctCount / questions.length) * 100);
    const xpEarned = Math.max(15, correctCount * 5 + bonusXp + (pct >= 85 ? 15 : 0));

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.centerEmpty}>
          <PatiMascot mood="celebrating" size={175} />
          <Text style={[styles.doneTitle, { color: theme.text }]}>
            Testi Geçtin! 🎉
          </Text>
          <Text style={[styles.doneSub, { color: theme.textSecondary }]}>
            {title}
          </Text>

          <View style={styles.summaryRow}>
            <View style={[styles.summaryBox, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}>
              <Text style={[styles.summaryLabel, { color: theme.primaryDark }]}>DOĞRULUK</Text>
              <Text style={[styles.summaryValue, { color: theme.primaryDark }]}>%{pct}</Text>
            </View>
            <View style={[styles.summaryBox, { backgroundColor: theme.warningSoft, borderColor: theme.accent }]}>
              <Text style={[styles.summaryLabel, { color: theme.accentDark }]}>KAZANILAN XP</Text>
              <Text style={[styles.summaryValue, { color: theme.accentDark }]}>+{xpEarned}</Text>
            </View>
            <View style={[styles.summaryBox, { backgroundColor: theme.surfaceAlt, borderColor: theme.secondary }]}>
              <Text style={[styles.summaryLabel, { color: theme.secondaryDark }]}>DOĞRU</Text>
              <Text style={[styles.summaryValue, { color: theme.secondaryDark }]}>
                {correctCount}/{questions.length}
              </Text>
            </View>
          </View>

          {sessionMistakes > 0 && (
            <View style={[styles.mistakeInfoBox, { backgroundColor: theme.warningSoft, borderColor: theme.accent }]}>
              <Ionicons name="repeat" size={18} color={theme.accentDark} />
              <Text style={{ flex: 1, color: theme.text, fontSize: 12.5, fontWeight: '700' }}>
                Yaptığın {sessionMistakes} yanlış soru sonraki testlerde otomatik olarak tekrar karşına çıkacak!
              </Text>
            </View>
          )}
        </View>

        <View style={[styles.bottomBar, { paddingBottom: bottomInset + 8 }]}>
          <DuoButton title="HARİKA! DEVAM ET" onPress={() => navigation.goBack()} />
        </View>
      </SafeAreaView>
    );
  }

  const patiMood: PatiMood = !checked
    ? combo >= 3
      ? 'cool'
      : 'thinking'
    : isCorrect
    ? 'celebrating'
    : 'sad';

  const livesLeft = Math.max(0, failAtMistakes - sessionMistakes);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      {/* Top Progress Header */}
      <View style={styles.topBar}>
        <Pressable onPress={() => navigation.goBack()} style={styles.closeBtn}>
          <Ionicons name="close" size={26} color={theme.textSecondary} />
        </Pressable>

        <View style={[styles.progressBg, { backgroundColor: theme.surfaceAlt }]}>
          <View
            style={[
              styles.progressFill,
              {
                backgroundColor: theme.primary,
                width: `${((index + (checked ? 1 : 0)) / questions.length) * 100}%`,
              },
            ]}
          />
        </View>

        <Pressable onPress={toggleSpeak} style={styles.closeBtn}>
          <Ionicons
            name={speaking ? 'stop-circle' : 'volume-high'}
            size={24}
            color={speaking ? theme.primary : theme.secondary}
          />
        </Pressable>

        <Pressable
          onPress={() => {
            triggerTapHaptic(hapticsOn);
            toggleBookmark(current.id);
          }}
          style={styles.closeBtn}
        >
          <Ionicons
            name={isBookmarked ? 'star' : 'star-outline'}
            size={24}
            color={isBookmarked ? '#F59E0B' : theme.textMuted}
          />
        </Pressable>

        {enforceFailRule && (
          <View style={styles.heartsInline}>
            <Ionicons name="heart" size={19} color="#FF4B4B" />
            <Text style={{ color: '#FF4B4B', fontWeight: '900', fontSize: 15 }}>
              {livesLeft}
            </Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {current.isMistakeRetry && (
          <View style={[styles.retryPill, { backgroundColor: theme.warningSoft, borderColor: theme.accent }]}>
            <Ionicons name="repeat" size={14} color={theme.accentDark} />
            <Text style={{ color: theme.accentDark, fontWeight: '900', fontSize: 11.5 }}>
              ÖNCEKİ HATANDAN TEKRAR (+5 BONUS XP)
            </Text>
          </View>
        )}

        <View style={styles.questionHeaderRow}>
          <PatiMascot mood={patiMood} size={64} />
          <View style={{ flex: 1 }}>
            <View style={styles.metaRow}>
              <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '800' }}>
                SORU {index + 1} / {questions.length}
              </Text>
              {combo >= 2 && (
                <View style={[styles.comboBadge, { backgroundColor: theme.warningSoft }]}>
                  <Text style={{ color: theme.accentDark, fontWeight: '900', fontSize: 11 }}>
                    🔥 {combo}x SERİ
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.questionText, { color: theme.text }]}>
              {current.text}
            </Text>
          </View>
        </View>

        {current.animatedScene && (
          <View style={{ marginBottom: 14 }}>
            <AnimatedTrafficScene sceneId={current.animatedScene} />
          </View>
        )}

        {current.signId && (
          <View style={[styles.visualWrap, { backgroundColor: '#FFFFFF', borderColor: theme.border }]}>
            <TrafficSignSvg signId={current.signId} size={136} />
          </View>
        )}

        {current.dashboardLightId && (
          <View style={[styles.visualWrap, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <DashboardLightSvg lightId={current.dashboardLightId} size={126} />
          </View>
        )}

        <View style={{ gap: 10 }}>
          {current.options.map((opt, idx) => {
            const isSel = selected === idx;
            let bg = theme.surface;
            let border = theme.border;
            let badgeBg = theme.surfaceAlt;
            let badgeTxt = theme.textSecondary;

            if (checked) {
              if (idx === current.correctIndex) {
                bg = theme.primarySoft;
                border = theme.primary;
                badgeBg = theme.primary;
                badgeTxt = '#FFFFFF';
              } else if (isSel) {
                bg = theme.dangerSoft;
                border = theme.danger;
                badgeBg = theme.danger;
                badgeTxt = '#FFFFFF';
              }
            } else if (isSel) {
              bg = theme.isDark ? '#193545' : '#E6F7FF';
              border = theme.secondary;
              badgeBg = theme.secondary;
              badgeTxt = '#FFFFFF';
            }

            return (
              <Pressable
                key={idx}
                disabled={checked}
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  playSound('tap', soundOn);
                  setSelected(idx);
                }}
                style={[styles.optionCard, { backgroundColor: bg, borderColor: border }]}
              >
                <View style={[styles.letterBadge, { backgroundColor: badgeBg }]}>
                  <Text style={{ color: badgeTxt, fontWeight: '900' }}>
                    {String.fromCharCode(65 + idx)}
                  </Text>
                </View>
                <Text style={[styles.optionTxt, { color: theme.text }]}>{opt}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>

      {/* Check button (when unchecked) OR Duolingo-style Animated Slide-Up Drawer (when checked) */}
      {!checked ? (
        <View style={[styles.bottomBar, { paddingBottom: bottomInset + 8 }]}>
          <DuoButton
            title="KONTROL ET"
            disabled={selected === null}
            onPress={handleCheck}
          />
        </View>
      ) : (
        <Animated.View
          style={[
            styles.feedbackDrawer,
            drawerAnimStyle,
            {
              backgroundColor: isCorrect ? theme.primarySoft : theme.dangerSoft,
              borderTopColor: isCorrect ? theme.primary : theme.danger,
              paddingBottom: bottomInset + 10,
            },
          ]}
        >
          <View style={styles.drawerTitleRow}>
            <Animated.View
              style={[
                styles.drawerIconBadge,
                badgePopStyle,
                { backgroundColor: isCorrect ? theme.primary : theme.danger },
              ]}
            >
              <Ionicons
                name={isCorrect ? 'checkmark' : 'close'}
                size={20}
                color="#FFFFFF"
              />
            </Animated.View>
            <Text
              style={{
                flex: 1,
                fontWeight: '900',
                fontSize: 17,
                color: isCorrect ? theme.primaryDark : theme.danger,
              }}
            >
              {isCorrect
                ? current.isMistakeRetry
                  ? 'Eski Hatanı Telafi Ettin! (+5 XP) 🌟'
                  : PRAISE_LINES[index % PRAISE_LINES.length]
                : `Yanlış · Doğru cevap: ${String.fromCharCode(65 + current.correctIndex)}`}
            </Text>
          </View>

          <Text style={{ color: theme.text, fontSize: 13.5, lineHeight: 19, marginBottom: 6 }}>
            {current.explanation}
          </Text>
          <Text
            style={{
              color: theme.textSecondary,
              fontSize: 11.5,
              fontWeight: '700',
              marginBottom: 12,
            }}
          >
            📚 Kaynak: {getQuestionSource(current)}
          </Text>

          <DuoButton
            title={index + 1 === questions.length ? 'DERSİ BİTİR' : 'DEVAM ET'}
            color={isCorrect ? theme.primary : theme.danger}
            shadowColor={isCorrect ? theme.primaryDark : theme.dangerDark}
            onPress={handleContinue}
          />
        </Animated.View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  closeBtn: { padding: 4 },
  progressBg: { flex: 1, height: 13, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 99 },
  heartsInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  content: { padding: 18, paddingBottom: 32 },
  retryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 99,
    borderWidth: 1.5,
    marginBottom: 10,
  },
  questionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  comboBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  questionText: { fontSize: 16.5, fontWeight: '800', lineHeight: 23 },
  visualWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 2,
    marginBottom: 14,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    gap: 12,
  },
  letterBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionTxt: { flex: 1, fontSize: 14.5, fontWeight: '700', lineHeight: 20 },
  bottomBar: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 20,
  },
  feedbackDrawer: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 22,
    borderTopWidth: 2.5,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  drawerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  drawerIconBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  doneTitle: { fontSize: 28, fontWeight: '900', marginTop: 12, textAlign: 'center' },
  doneSub: { fontSize: 15, marginTop: 4, fontWeight: '600' },
  failDesc: { fontSize: 14.5, textAlign: 'center', marginTop: 10, lineHeight: 21 },
  failNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    marginTop: 18,
    width: '100%',
  },
  mistakeInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    marginTop: 18,
    width: '100%',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
    width: '100%',
  },
  summaryBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 2,
  },
  summaryLabel: { fontSize: 10.5, fontWeight: '900', letterSpacing: 0.4 },
  summaryValue: { fontSize: 22, fontWeight: '900', marginTop: 4 },
});
