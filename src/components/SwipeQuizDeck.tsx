import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useApp } from '../context/AppContext';
import { SWIPE_QUIZ_CARDS, SwipeCardType, SwipeQuizCard } from '../data/swipeCards';
import {
  triggerErrorHaptic,
  triggerSuccessHaptic,
  triggerTapHaptic,
} from '../utils/haptics';
import { playSound } from '../utils/sound';
import { DuoButton } from './DuoButton';
import { PatiMascot } from './PatiMascot';

const SCREEN_W = Dimensions.get('window').width;
const SWIPE_THRESHOLD = 86;

type DeckFilter = 'all' | SwipeCardType;

interface FeedbackInfo {
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  source: string;
  requeued: boolean;
}

function shuffleCards(cards: SwipeQuizCard[]): SwipeQuizCard[] {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getChoiceColors(card: SwipeQuizCard) {
  if (card.type === 'true_false') {
    return {
      leftBg: '#16A34A',
      leftDark: '#15803D',
      leftSoft: '#DCFCE7',
      rightBg: '#EF4444',
      rightDark: '#B91C1C',
      rightSoft: '#FEE2E2',
    };
  }
  return {
    leftBg: '#1CB0F6',
    leftDark: '#0D8ECF',
    leftSoft: '#E0F2FE',
    rightBg: '#FF9600',
    rightDark: '#CC7700',
    rightSoft: '#FEF3C7',
  };
}

interface DraggableCardProps {
  card: SwipeQuizCard;
  sharedDragX: SharedValue<number>;
  programmaticDir: 'left' | 'right' | null;
  onSwiped: (dir: 'left' | 'right') => void;
}

const DraggableSwipeCard: React.FC<DraggableCardProps> = ({
  card,
  sharedDragX,
  programmaticDir,
  onSwiped,
}) => {
  const { theme } = useApp();
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const locked = useSharedValue(false);

  const colors = useMemo(() => getChoiceColors(card), [card]);

  useEffect(() => {
    sharedDragX.value = 0;
  }, [card.id, sharedDragX]);

  useEffect(() => {
    if (!programmaticDir || locked.value) return;
    locked.value = true;
    const targetX = programmaticDir === 'left' ? -SCREEN_W * 1.25 : SCREEN_W * 1.25;
    sharedDragX.value = withTiming(targetX, { duration: 220 });
    translateX.value = withTiming(targetX, { duration: 220 }, (finished) => {
      if (finished) {
        runOnJS(onSwiped)(programmaticDir);
      }
    });
  }, [programmaticDir, locked, onSwiped, sharedDragX, translateX]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-12, 12])
        .failOffsetY([-22, 22])
        .onUpdate((e) => {
          if (locked.value) return;
          translateX.value = e.translationX;
          translateY.value = e.translationY * 0.16;
          sharedDragX.value = e.translationX;
        })
        .onEnd((e) => {
          if (locked.value) return;
          if (e.translationX <= -SWIPE_THRESHOLD || e.velocityX <= -650) {
            locked.value = true;
            sharedDragX.value = withTiming(-SCREEN_W * 1.25, { duration: 210 });
            translateX.value = withTiming(
              -SCREEN_W * 1.25,
              { duration: 210 },
              (finished) => {
                if (finished) runOnJS(onSwiped)('left');
              }
            );
          } else if (e.translationX >= SWIPE_THRESHOLD || e.velocityX >= 650) {
            locked.value = true;
            sharedDragX.value = withTiming(SCREEN_W * 1.25, { duration: 210 });
            translateX.value = withTiming(
              SCREEN_W * 1.25,
              { duration: 210 },
              (finished) => {
                if (finished) runOnJS(onSwiped)('right');
              }
            );
          } else {
            sharedDragX.value = withSpring(0, { damping: 18, stiffness: 220 });
            translateX.value = withSpring(0, { damping: 18, stiffness: 220 });
            translateY.value = withSpring(0, { damping: 18, stiffness: 220 });
          }
        }),
    [locked, onSwiped, sharedDragX, translateX, translateY]
  );

  const cardAnimStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_W * 0.55, 0, SCREEN_W * 0.55],
      [-13, 0, 13],
      Extrapolation.CLAMP
    );
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  // Stamp when dragging LEFT (picking leftLabel)
  const leftStampStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD * 1.05, -22, 0],
      [1, 0.25, 0],
      Extrapolation.CLAMP
    ),
    transform: [
      {
        scale: interpolate(
          translateX.value,
          [-SWIPE_THRESHOLD * 1.1, -20],
          [1.06, 0.88],
          Extrapolation.CLAMP
        ),
      },
      { rotate: '8deg' },
    ],
  }));

  // Stamp when dragging RIGHT (picking rightLabel)
  const rightStampStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, 22, SWIPE_THRESHOLD * 1.05],
      [0, 0.25, 1],
      Extrapolation.CLAMP
    ),
    transform: [
      {
        scale: interpolate(
          translateX.value,
          [20, SWIPE_THRESHOLD * 1.1],
          [0.88, 1.06],
          Extrapolation.CLAMP
        ),
      },
      { rotate: '-8deg' },
    ],
  }));

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.activeCard,
          cardAnimStyle,
          {
            backgroundColor: theme.surface,
            borderColor: card.color,
          },
        ]}
      >
        {/* Dynamic swipe stamps */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.stampBadge,
            styles.stampTopRight,
            { backgroundColor: colors.leftBg, borderColor: '#FFFFFF' },
            leftStampStyle,
          ]}
        >
          <Text style={styles.stampText}>← {card.leftLabel}</Text>
        </Animated.View>

        <Animated.View
          pointerEvents="none"
          style={[
            styles.stampBadge,
            styles.stampTopLeft,
            { backgroundColor: colors.rightBg, borderColor: '#FFFFFF' },
            rightStampStyle,
          ]}
        >
          <Text style={styles.stampText}>{card.rightLabel} →</Text>
        </Animated.View>

        {/* Top pills */}
        <View style={styles.cardTopRow}>
          <View style={[styles.tagPill, { backgroundColor: card.color }]}>
            <Text style={styles.tagTxt}>{card.tag}</Text>
          </View>
          <View style={[styles.modePill, { backgroundColor: theme.surfaceAlt }]}>
            <Text style={{ color: theme.textSecondary, fontSize: 10.5, fontWeight: '800' }}>
              {card.type === 'true_false' ? 'D / Y' : '2 SEÇENEK'}
            </Text>
          </View>
        </View>

        {/* Question / Claim Prompt */}
        <View style={styles.promptWrap}>
          <Text style={[styles.promptText, { color: theme.text }]}>{card.prompt}</Text>
        </View>

        {/* Clear On-Card Left / Right Direction Cues */}
        <View style={styles.cueRow}>
          <View
            style={[
              styles.cueChip,
              {
                backgroundColor: theme.isDark ? colors.leftDark + '33' : colors.leftSoft,
                borderColor: colors.leftBg,
              },
            ]}
          >
            <Ionicons name="arrow-back" size={14} color={colors.leftBg} />
            <Text style={[styles.cueText, { color: colors.leftBg }]} numberOfLines={1}>
              {card.leftLabel}
            </Text>
          </View>

          <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: '800' }}>
            KAYDIR
          </Text>

          <View
            style={[
              styles.cueChip,
              {
                backgroundColor: theme.isDark ? colors.rightDark + '33' : colors.rightSoft,
                borderColor: colors.rightBg,
              },
            ]}
          >
            <Text style={[styles.cueText, { color: colors.rightBg }]} numberOfLines={1}>
              {card.rightLabel}
            </Text>
            <Ionicons name="arrow-forward" size={14} color={colors.rightBg} />
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
};

export const SwipeQuizDeck: React.FC = () => {
  const { theme, progress, completeLesson } = useApp();
  const [filter, setFilter] = useState<DeckFilter>('all');
  const [queue, setQueue] = useState<SwipeQuizCard[]>(() => shuffleCards(SWIPE_QUIZ_CARDS));
  const [totalInDeck, setTotalInDeck] = useState<number>(SWIPE_QUIZ_CARDS.length);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackInfo | null>(null);
  const [programmaticDir, setProgrammaticDir] = useState<'left' | 'right' | null>(null);

  const sharedDragX = useSharedValue(0);
  const processingRef = useRef(false);
  const queueRef = useRef<SwipeQuizCard[]>(queue);
  const statsRef = useRef({ correct: 0, wrong: 0, streak: 0 });

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  const startDeck = useCallback((nextFilter: DeckFilter) => {
    const filtered =
      nextFilter === 'all'
        ? SWIPE_QUIZ_CARDS
        : SWIPE_QUIZ_CARDS.filter((c) => c.type === nextFilter);
    const shuffled = shuffleCards(filtered);
    setFilter(nextFilter);
    queueRef.current = shuffled;
    statsRef.current = { correct: 0, wrong: 0, streak: 0 };
    setQueue(shuffled);
    setTotalInDeck(filtered.length);
    setCorrectCount(0);
    setWrongCount(0);
    setStreak(0);
    setBestStreak(0);
    setFeedback(null);
    setProgrammaticDir(null);
    processingRef.current = false;
  }, []);

  const handleSwiped = useCallback(
    (dir: 'left' | 'right') => {
      if (processingRef.current) return;
      const prev = queueRef.current;
      if (prev.length === 0) return;
      processingRef.current = true;

      setProgrammaticDir(null);

      const [current, ...rest] = prev;
      const isCorrect = dir === current.correctSide;
      const correctAnswer =
        current.correctSide === 'left' ? current.leftLabel : current.rightLabel;

      if (isCorrect) {
        triggerSuccessHaptic(hapticsOn);
        playSound('correct', soundOn);
        const nextCorrect = statsRef.current.correct + 1;
        const nextStreak = statsRef.current.streak + 1;
        statsRef.current.correct = nextCorrect;
        statsRef.current.streak = nextStreak;

        queueRef.current = rest;
        setQueue(rest);
        setCorrectCount(nextCorrect);
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        setFeedback({
          isCorrect: true,
          correctAnswer,
          explanation: current.explanation,
          source: current.source,
          requeued: false,
        });

        if (rest.length === 0) {
          const totalAttempts = nextCorrect + statsRef.current.wrong;
          const acc = totalAttempts > 0 ? nextCorrect / totalAttempts : 1;
          const xpReward = Math.max(15, Math.min(40, Math.round(nextCorrect * 1.5)));
          completeLesson('swipe_quick_review', acc, xpReward);
          playSound('levelup', soundOn);
        }
      } else {
        triggerErrorHaptic(hapticsOn);
        playSound('wrong', soundOn);
        const nextWrong = statsRef.current.wrong + 1;
        statsRef.current.wrong = nextWrong;
        statsRef.current.streak = 0;

        // Re-insert the missed card 3 cards later so user practices it again
        const nextQueue = [...rest];
        const insertIdx = Math.min(nextQueue.length, 3);
        nextQueue.splice(insertIdx, 0, { ...current, id: `${current.id}_r${Date.now()}` });

        queueRef.current = nextQueue;
        setQueue(nextQueue);
        setWrongCount(nextWrong);
        setStreak(0);
        setFeedback({
          isCorrect: false,
          correctAnswer,
          explanation: current.explanation,
          source: current.source,
          requeued: true,
        });
      }

      processingRef.current = false;
    },
    [completeLesson, hapticsOn, soundOn]
  );

  const triggerButtonSwipe = (dir: 'left' | 'right') => {
    if (processingRef.current || programmaticDir || queue.length === 0) return;
    triggerTapHaptic(hapticsOn);
    setProgrammaticDir(dir);
  };

  // Next card underneath scales up smoothly as top card is dragged
  const nextCardStyle = useAnimatedStyle(() => {
    const progressRatio = Math.min(1, Math.abs(sharedDragX.value) / SWIPE_THRESHOLD);
    const scale = interpolate(progressRatio, [0, 1], [0.93, 1], Extrapolation.CLAMP);
    const ty = interpolate(progressRatio, [0, 1], [12, 0], Extrapolation.CLAMP);
    const opacity = interpolate(progressRatio, [0, 1], [0.62, 1], Extrapolation.CLAMP);
    return {
      transform: [{ scale }, { translateY: ty }],
      opacity,
    };
  });

  const tfCount = SWIPE_QUIZ_CARDS.filter((c) => c.type === 'true_false').length;
  const vsCount = SWIPE_QUIZ_CARDS.filter((c) => c.type === 'versus').length;

  const currentCard = queue[0];
  const nextCard = queue[1];

  const masteredCount = Math.min(totalInDeck, correctCount);
  const pct = Math.round((masteredCount / Math.max(1, totalInDeck)) * 100);

  return (
    <View>
      {/* Mode Filter Chips */}
      <View style={styles.filterRow}>
        {(
          [
            { id: 'all', label: `Karışık (${SWIPE_QUIZ_CARDS.length})` },
            { id: 'true_false', label: `Doğru / Yanlış (${tfCount})` },
            { id: 'versus', label: `2 Seçenek (${vsCount})` },
          ] as { id: DeckFilter; label: string }[]
        ).map((item) => {
          const active = filter === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                startDeck(item.id);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? theme.primary : theme.surface,
                  borderColor: active ? theme.primary : theme.border,
                },
              ]}
            >
              <Text
                style={{
                  color: active ? '#FFFFFF' : theme.textSecondary,
                  fontSize: 11.5,
                  fontWeight: '800',
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {queue.length === 0 ? (
        <View
          style={[
            styles.doneCard,
            { backgroundColor: theme.surface, borderColor: theme.primary },
          ]}
        >
          <PatiMascot mood="celebrating" size={130} />
          <Text style={[styles.doneTitle, { color: theme.text }]}>
            Desteyi Bitirdin! 🎉
          </Text>
          <Text style={{ color: theme.textSecondary, textAlign: 'center', marginTop: 6 }}>
            {correctCount} doğru · {wrongCount} hata · En uzun seri: 🔥 {bestStreak}
          </Text>
          <Text
            style={{
              color: theme.primary,
              fontWeight: '900',
              fontSize: 14,
              marginTop: 6,
              marginBottom: 18,
            }}
          >
            +{Math.max(15, Math.min(40, Math.round(correctCount * 1.5)))} XP Kazandın!
          </Text>
          <DuoButton
            title="KARIŞTIR & TEKRAR OYNA ↻"
            onPress={() => startDeck(filter)}
            style={{ width: '100%' }}
          />
        </View>
      ) : (
        <>
          {/* Live Stats Bar */}
          <View style={styles.hudRow}>
            <View style={styles.hudGroup}>
              <Text style={[styles.hudPill, { color: '#16A34A' }]}>✓ {correctCount}</Text>
              <Text style={[styles.hudPill, { color: '#EF4444' }]}>✕ {wrongCount}</Text>
              {streak >= 2 && (
                <Text style={[styles.hudPill, { color: '#FF9600' }]}>🔥 {streak} Seri</Text>
              )}
            </View>
            <Text style={{ color: theme.textSecondary, fontWeight: '800', fontSize: 12 }}>
              Kalan: {queue.length} · %{pct}
            </Text>
          </View>

          <View style={[styles.progressBg, { backgroundColor: theme.surfaceAlt }]}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.max(4, pct)}%`, backgroundColor: theme.primary },
              ]}
            />
          </View>

          {/* Stacked Swipe Stage */}
          <View style={styles.stage}>
            {nextCard && (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.underCard,
                  nextCardStyle,
                  {
                    backgroundColor: theme.surface,
                    borderColor: nextCard.color,
                  },
                ]}
              >
                <View style={styles.cardTopRow}>
                  <View style={[styles.tagPill, { backgroundColor: nextCard.color }]}>
                    <Text style={styles.tagTxt}>{nextCard.tag}</Text>
                  </View>
                </View>
                <View style={styles.promptWrap}>
                  <Text style={[styles.promptText, { color: theme.text }]}>
                    {nextCard.prompt}
                  </Text>
                </View>
                <View style={{ height: 34 }} />
              </Animated.View>
            )}

            {currentCard && (
              <DraggableSwipeCard
                key={currentCard.id}
                card={currentCard}
                sharedDragX={sharedDragX}
                programmaticDir={programmaticDir}
                onSwiped={handleSwiped}
              />
            )}
          </View>

          {/* Tactile Left / Right Choice Buttons (Swipe OR Tap!) */}
          {currentCard && (() => {
            const c = getChoiceColors(currentCard);
            return (
              <View style={styles.btnRow}>
                <DuoButton
                  title={`← ${currentCard.leftLabel}`}
                  color={c.leftBg}
                  shadowColor={c.leftDark}
                  onPress={() => triggerButtonSwipe('left')}
                  style={{ flex: 1 }}
                />
                <DuoButton
                  title={`${currentCard.rightLabel} →`}
                  color={c.rightBg}
                  shadowColor={c.rightDark}
                  onPress={() => triggerButtonSwipe('right')}
                  style={{ flex: 1 }}
                />
              </View>
            );
          })()}

          {/* Instant Feedback Explanation Banner */}
          {feedback ? (
            <View
              style={[
                styles.feedbackBox,
                {
                  backgroundColor: feedback.isCorrect
                    ? theme.isDark
                      ? '#132A1C'
                      : '#ECFDF5'
                    : theme.isDark
                      ? '#331518'
                      : '#FEF2F2',
                  borderColor: feedback.isCorrect ? '#16A34A' : '#EF4444',
                },
              ]}
            >
              <View style={styles.feedbackHead}>
                <Ionicons
                  name={feedback.isCorrect ? 'checkmark-circle' : 'close-circle'}
                  size={19}
                  color={feedback.isCorrect ? '#16A34A' : '#EF4444'}
                />
                <Text
                  style={{
                    color: feedback.isCorrect ? '#16A34A' : '#EF4444',
                    fontWeight: '900',
                    fontSize: 13.5,
                    flex: 1,
                  }}
                >
                  {feedback.isCorrect
                    ? `Doğru! (${feedback.correctAnswer})`
                    : `Yanlış — Doğrusu: ${feedback.correctAnswer}`}
                </Text>
              </View>
              <Text style={[styles.feedbackText, { color: theme.text }]}>
                {feedback.explanation}
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: 11, fontWeight: '700', marginTop: 5 }}>
                📚 Kaynak: {feedback.source}
              </Text>
              {feedback.requeued && (
                <Text style={styles.requeueHint}>
                  ↻ Bu kart pekiştirmen için birazdan tekrar karşına çıkacak.
                </Text>
              )}
            </View>
          ) : (
            <View
              style={[
                styles.tipBanner,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Ionicons name="hand-left-outline" size={16} color={theme.primary} />
              <Text style={{ color: theme.textSecondary, fontSize: 12.5, fontWeight: '700', flex: 1 }}>
                Kartı parmağınla sola veya sağa kaydır ya da alttaki butonlara dokun!
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  hudRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  hudGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hudPill: {
    fontWeight: '900',
    fontSize: 13,
  },
  progressBg: {
    height: 8,
    borderRadius: 99,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: {
    height: '100%',
    borderRadius: 99,
  },
  stage: {
    height: 276,
    marginBottom: 14,
    position: 'relative',
  },
  underCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
    borderWidth: 2,
    borderBottomWidth: 5,
    padding: 20,
    justifyContent: 'space-between',
  },
  activeCard: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 24,
    borderWidth: 2.5,
    borderBottomWidth: 6,
    padding: 20,
    justifyContent: 'space-between',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  stampBadge: {
    position: 'absolute',
    top: 16,
    zIndex: 10,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 2.5,
  },
  stampTopRight: {
    right: 16,
  },
  stampTopLeft: {
    left: 16,
  },
  stampText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
    letterSpacing: 0.4,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 99,
  },
  tagTxt: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  modePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  promptWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 10,
  },
  promptText: {
    fontSize: 18.5,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 26,
  },
  cueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cueChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  cueText: {
    fontSize: 12.5,
    fontWeight: '900',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  feedbackBox: {
    padding: 13,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  feedbackHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 5,
  },
  feedbackText: {
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18.5,
  },
  requeueHint: {
    marginTop: 6,
    fontSize: 11.5,
    fontWeight: '800',
    color: '#D97706',
  },
  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  doneCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: 22,
    borderWidth: 2,
  },
  doneTitle: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: 10,
  },
});
