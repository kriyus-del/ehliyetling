import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DuoButton } from '../components/DuoButton';
import { PatiMascot } from '../components/PatiMascot';
import { TrafficSignSvg } from '../components/TrafficSignSvg';
import { useApp } from '../context/AppContext';
import { TRAFFIC_SIGNS } from '../data/signs';
import { Question } from '../types';
import { triggerErrorHaptic, triggerSuccessHaptic } from '../utils/haptics';
import { buildSignQuestion } from '../utils/questionGenerator';
import { playSound } from '../utils/sound';

const nextRandomSignQuestion = (): Question => {
  const randomSign = TRAFFIC_SIGNS[Math.floor(Math.random() * TRAFFIC_SIGNS.length)];
  return buildSignQuestion(randomSign.id);
};

export const SpeedRoundScreen: React.FC = () => {
  const navigation = useNavigation();
  const { theme, progress, recordSpeedRound } = useApp();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 22);

  const [timeLeft, setTimeLeft] = useState(60);
  const [question, setQuestion] = useState<Question>(nextRandomSignQuestion);
  const [score, setScore] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<'none' | 'good' | 'bad'>('none');
  const [done, setDone] = useState(false);

  const soundOn = progress.settings.soundEnabled;
  const hapticsOn = progress.settings.hapticsEnabled;

  useEffect(() => {
    if (done) return;
    if (timeLeft <= 0) {
      setDone(true);
      recordSpeedRound(score);
      playSound('levelup', soundOn);
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [timeLeft, done]);

  const handleAnswer = (idx: number) => {
    if (done) return;
    const ok = idx === question.correctIndex;
    if (ok) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
      setFlash('good');
      playSound('correct', soundOn);
      triggerSuccessHaptic(hapticsOn);
    } else {
      setWrong((w) => w + 1);
      setStreak(0);
      setFlash('bad');
      playSound('wrong', soundOn);
      triggerErrorHaptic(hapticsOn);
    }
    setTimeout(() => {
      setFlash('none');
      setQuestion(nextRandomSignQuestion());
    }, 180);
  };

  if (done) {
    const newRecord = score >= progress.bestSpeedRoundScore && score > 0;
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top', 'left', 'right']}>
        <View style={styles.centerBox}>
          <PatiMascot mood={score >= 10 ? 'celebrating' : 'happy'} size={170} />
          <Text style={[styles.doneTitle, { color: theme.text }]}>Süre Doldu! ⏱️</Text>
          {newRecord && (
            <View style={[styles.recordPill, { backgroundColor: theme.warningSoft }]}>
              <Text style={{ color: theme.accentDark, fontWeight: '900' }}>
                🏆 YENİ REKOR!
              </Text>
            </View>
          )}
          <Text style={[styles.bigScore, { color: theme.primary }]}>{score} Doğru</Text>
          <Text style={{ color: theme.textSecondary, fontSize: 15, fontWeight: '700' }}>
            {wrong} yanlış · +{Math.max(10, score * 3)} XP kazandın!
          </Text>

          <View style={styles.doneBtns}>
            <DuoButton
              title="TEKRAR OYNA"
              onPress={() => {
                setTimeLeft(60);
                setScore(0);
                setWrong(0);
                setStreak(0);
                setDone(false);
                setQuestion(nextRandomSignQuestion());
              }}
            />
            <DuoButton
              title="GERİ DÖN"
              outline
              outlineBorderColor={theme.borderStrong}
              textColor={theme.text}
              onPress={() => navigation.goBack()}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <View style={styles.topRow}>
        <Pressable onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={28} color={theme.textSecondary} />
        </Pressable>

        <View style={[styles.timerPill, { backgroundColor: timeLeft <= 10 ? theme.dangerSoft : theme.warningSoft }]}>
          <Ionicons
            name="timer"
            size={18}
            color={timeLeft <= 10 ? theme.danger : theme.accentDark}
          />
          <Text
            style={{
              fontWeight: '900',
              fontSize: 17,
              color: timeLeft <= 10 ? theme.danger : theme.accentDark,
            }}
          >
            {timeLeft}s
          </Text>
        </View>

        <View style={[styles.scorePill, { backgroundColor: theme.primarySoft }]}>
          <Text style={{ color: theme.primaryDark, fontWeight: '900', fontSize: 15 }}>
            ✓ {score}
          </Text>
        </View>
      </View>

      <View style={[styles.timerTrack, { backgroundColor: theme.surfaceAlt }]}>
        <View
          style={[
            styles.timerFill,
            {
              width: `${(timeLeft / 60) * 100}%`,
              backgroundColor: timeLeft <= 10 ? theme.danger : theme.accent,
            },
          ]}
        />
      </View>

      <View style={[styles.body, { paddingBottom: bottomInset + 14 }]}>
        <View style={styles.streakRow}>
          <Text style={{ color: theme.textMuted, fontWeight: '800', fontSize: 13 }}>
            HIZLI TABELA TURU
          </Text>
          {streak >= 2 && (
            <Text style={{ color: '#FF9600', fontWeight: '900', fontSize: 14 }}>
              🔥 {streak}x KOMBO!
            </Text>
          )}
        </View>

        <View
          style={[
            styles.signStage,
            {
              backgroundColor:
                flash === 'good'
                  ? theme.primarySoft
                  : flash === 'bad'
                  ? theme.dangerSoft
                  : theme.surface,
              borderColor:
                flash === 'good'
                  ? theme.primary
                  : flash === 'bad'
                  ? theme.danger
                  : theme.border,
            },
          ]}
        >
          {question.signId && <TrafficSignSvg signId={question.signId} size={145} />}
        </View>

        <View style={{ gap: 10, width: '100%' }}>
          {question.options.map((opt, idx) => (
            <Pressable
              key={idx}
              onPress={() => handleAnswer(idx)}
              style={({ pressed }) => [
                styles.optBtn,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.border,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
              ]}
            >
              <Text style={[styles.optText, { color: theme.text }]}>{opt}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  timerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 99,
  },
  scorePill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99 },
  timerTrack: { height: 8, marginHorizontal: 18, borderRadius: 99, overflow: 'hidden' },
  timerFill: { height: '100%', borderRadius: 99 },
  body: {
    flex: 1,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  signStage: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    borderRadius: 22,
    borderWidth: 2.5,
    marginBottom: 18,
  },
  optBtn: {
    width: '100%',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    alignItems: 'center',
  },
  optText: { fontSize: 15, fontWeight: '800', textAlign: 'center' },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  doneTitle: { fontSize: 28, fontWeight: '900', marginTop: 12 },
  recordPill: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 99, marginTop: 8 },
  bigScore: { fontSize: 44, fontWeight: '900', marginTop: 10 },
  doneBtns: { width: '100%', gap: 10, marginTop: 28 },
});
