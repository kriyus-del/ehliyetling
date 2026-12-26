import { Ionicons } from '@expo/vector-icons';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AnimatedTrafficScene } from '../components/AnimatedTrafficScene';
import { DashboardLightSvg } from '../components/DashboardLightSvg';
import { DuoButton } from '../components/DuoButton';
import { PatiMascot } from '../components/PatiMascot';
import { TrafficSignSvg } from '../components/TrafficSignSvg';
import { useApp } from '../context/AppContext';
import { useDialog } from '../context/DialogContext';
import { SUBJECT_META } from '../data/curriculum';
import { RootStackParamList } from '../navigation/types';
import { ExamAttempt, SubjectId } from '../types';
import { triggerErrorHaptic, triggerSuccessHaptic, triggerTapHaptic } from '../utils/haptics';
import { generateMebExam } from '../utils/questionGenerator';
import { getQuestionSource } from '../utils/sources';
import { playSound } from '../utils/sound';
import { speakTurkishQuestion, stopSpeaking } from '../utils/speech';

export const ExamRunnerScreen: React.FC = () => {
  const route = useRoute<RouteProp<RootStackParamList, 'ExamRunner'>>();
  const navigation = useNavigation();
  const { theme, progress, recordAnswer, recordExamAttempt, toggleBookmark } = useApp();
  const { showDialog } = useDialog();

  const { mode } = route.params;
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 20);
  const totalDurationSec = mode === 'meb50' ? 45 * 60 : 15 * 60;

  const questions = useMemo(
    () => generateMebExam(mode, progress.seenQuestionIds ?? []),
    [mode]
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [secondsLeft, setSecondsLeft] = useState(totalDurationSec);
  const [navModalOpen, setNavModalOpen] = useState(false);
  const [result, setResult] = useState<ExamAttempt | null>(null);
  const [reviewMode, setReviewMode] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
    return () => {
      stopSpeaking();
    };
  }, [currentIdx, result]);

  useEffect(() => {
    if (result) return;
    if (secondsLeft <= 0) {
      finishExam();
      return;
    }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft, result]);

  const finishExam = () => {
    const breakdown: Record<SubjectId, { correct: number; total: number }> = {
      trafik: { correct: 0, total: 0 },
      ilkyardim: { correct: 0, total: 0 },
      motor: { correct: 0, total: 0 },
      adab: { correct: 0, total: 0 },
    };

    let correctCount = 0;
    let wrongCount = 0;
    let emptyCount = 0;

    questions.forEach((q, idx) => {
      breakdown[q.subject].total += 1;
      const ans = answers[idx];
      if (ans === undefined) {
        emptyCount += 1;
      } else if (ans === q.correctIndex) {
        correctCount += 1;
        breakdown[q.subject].correct += 1;
        recordAnswer(q.id, true, q.subject);
      } else {
        wrongCount += 1;
        recordAnswer(q.id, false, q.subject);
      }
    });

    // Official MEB rule: 100 points total, 70+ passes! (For 50 Qs each = 2 pts)
    const score = Math.round((correctCount / questions.length) * 100);
    const passed = score >= 70;

    const attempt: ExamAttempt = {
      id: `exam_${Date.now()}`,
      dateIso: new Date().toISOString(),
      mode,
      score,
      passed,
      correctCount,
      wrongCount,
      emptyCount,
      totalQuestions: questions.length,
      durationSeconds: totalDurationSec - secondsLeft,
      subjectBreakdown: breakdown,
    };

    recordExamAttempt(attempt);
    setResult(attempt);
    if (passed) {
      playSound('levelup', soundOn);
      triggerSuccessHaptic(hapticsOn);
    } else {
      playSound('wrong', soundOn);
      triggerErrorHaptic(hapticsOn);
    }
  };

  const confirmFinish = () => {
    const answeredCount = Object.keys(answers).length;
    const empty = questions.length - answeredCount;
    showDialog({
      title: 'Sınavı Bitir?',
      message:
        empty > 0
          ? `Henüz ${empty} soru boş bıraktın. Sınavı şimdi bitirip puanını hesaplamak istiyor musun?`
          : 'Tüm soruları yanıtladın! Sınavı bitirip puanını görmek istiyor musun?',
      tone: empty > 0 ? 'warning' : 'primary',
      icon: 'flag',
      actions: [
        { label: 'Devam Et', style: 'cancel' },
        { label: 'Sınavı Bitir', style: empty > 0 ? 'destructive' : 'default', onPress: finishExam },
      ],
    });
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // RESULT REPORT SCREEN
  if (result && !reviewMode) {
    const neededCorrect = Math.ceil(result.totalQuestions * 0.7);
    const missing = Math.max(0, neededCorrect - result.correctCount);

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <ScrollView contentContainerStyle={styles.resultScroll}>
          <PatiMascot mood={result.passed ? 'celebrating' : 'sad'} size={155} />

          <View
            style={[
              styles.verdictBanner,
              {
                backgroundColor: result.passed ? theme.primarySoft : theme.dangerSoft,
                borderColor: result.passed ? theme.primary : theme.danger,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 28,
                fontWeight: '900',
                color: result.passed ? theme.primaryDark : theme.danger,
              }}
            >
              {result.passed ? 'TEBRİKLER, GEÇTİN! 🎉' : 'SINAVDAN KALDIN 😔'}
            </Text>
            <Text
              style={{
                fontSize: 44,
                fontWeight: '900',
                color: theme.text,
                marginVertical: 4,
              }}
            >
              {result.score} / 100 Puan
            </Text>
            <Text
              style={{
                color: theme.textSecondary,
                fontSize: 14,
                fontWeight: '700',
                textAlign: 'center',
              }}
            >
              {result.passed
                ? `MEB 70 puan barajını aştın! Gerçek sınavda bu puanla ehliyeti alırsın! (+60 XP)`
                : `MEB geçme barajı 70 puandır (${neededCorrect} doğru). Geçmek için sadece ${missing} doğru daha gerekiyordu!`}
            </Text>
          </View>

          {/* Counts Row */}
          <View style={styles.countsRow}>
            <View style={[styles.countCard, { backgroundColor: theme.surface, borderColor: theme.primary }]}>
              <Text style={{ color: theme.primaryDark, fontSize: 22, fontWeight: '900' }}>
                {result.correctCount}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '700' }}>Doğru</Text>
            </View>
            <View style={[styles.countCard, { backgroundColor: theme.surface, borderColor: theme.danger }]}>
              <Text style={{ color: theme.danger, fontSize: 22, fontWeight: '900' }}>
                {result.wrongCount}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '700' }}>Yanlış</Text>
            </View>
            <View style={[styles.countCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={{ color: theme.textSecondary, fontSize: 22, fontWeight: '900' }}>
                {result.emptyCount}
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '700' }}>Boş</Text>
            </View>
          </View>

          {/* Per-Subject Analysis */}
          <View style={[styles.breakdownCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.breakdownTitle, { color: theme.text }]}>
              Ders Bazlı Başarı Analizi
            </Text>
            {(['ilkyardim', 'trafik', 'motor', 'adab'] as SubjectId[]).map((sub) => {
              const info = result.subjectBreakdown[sub];
              const pct = info.total > 0 ? Math.round((info.correct / info.total) * 100) : 0;
              return (
                <View key={sub} style={{ marginBottom: 12 }}>
                  <View style={styles.subBarHead}>
                    <Text style={{ color: theme.text, fontWeight: '800', fontSize: 13.5 }}>
                      {SUBJECT_META[sub].name}
                    </Text>
                    <Text style={{ color: theme.textSecondary, fontWeight: '800', fontSize: 13 }}>
                      {info.correct}/{info.total} (%{pct})
                    </Text>
                  </View>
                  <View style={[styles.barTrack, { backgroundColor: theme.surfaceAlt }]}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${pct}%`, backgroundColor: SUBJECT_META[sub].color },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>

          <View style={{ width: '100%', gap: 10 }}>
            <DuoButton
              title="CEVAPLARI VE AÇIKLAMALARI İNCELE"
              color={theme.secondary}
              shadowColor={theme.secondaryDark}
              onPress={() => {
                setCurrentIdx(0);
                setReviewMode(true);
              }}
            />
            <DuoButton title="SINAV EKRANINA DÖN" onPress={() => navigation.goBack()} />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // EXAM QUESTION RUNNER (OR REVIEW MODE)
  const q = questions[currentIdx];
  const chosen = answers[currentIdx];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <View style={[styles.topBar, { backgroundColor: theme.surface, borderBottomColor: theme.border }]}>
        <Pressable
          onPress={() => {
            if (reviewMode) {
              setReviewMode(false);
              return;
            }
            showDialog({
              title: 'Sınavdan Çık?',
              message: 'Şimdi çıkarsan bu sınavdaki mevcut ilerlemen kaybolacak.',
              tone: 'danger',
              icon: 'exit-outline',
              actions: [
                { label: 'Kal', style: 'cancel' },
                { label: 'Çık', style: 'destructive', onPress: () => navigation.goBack() },
              ],
            });
          }}
        >
          <Ionicons name="close" size={26} color={theme.textSecondary} />
        </Pressable>

        {reviewMode ? (
          <Text style={{ color: theme.secondary, fontWeight: '900', fontSize: 15 }}>
            İNCELEME MODU ({currentIdx + 1}/{questions.length})
          </Text>
        ) : (
          <View
            style={[
              styles.timerChip,
              { backgroundColor: secondsLeft < 300 ? theme.dangerSoft : theme.surfaceAlt },
            ]}
          >
            <Ionicons
              name="time"
              size={16}
              color={secondsLeft < 300 ? theme.danger : theme.text}
            />
            <Text
              style={{
                fontWeight: '900',
                fontSize: 15,
                color: secondsLeft < 300 ? theme.danger : theme.text,
              }}
            >
              {formatTime(secondsLeft)}
            </Text>
          </View>
        )}

        <Pressable
          onPress={() => setNavModalOpen(true)}
          style={[styles.gridBtn, { backgroundColor: theme.surfaceAlt }]}
        >
          <Ionicons name="grid" size={18} color={theme.text} />
          <Text style={{ color: theme.text, fontWeight: '800', fontSize: 13 }}>
            {currentIdx + 1}/{questions.length}
          </Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.qScroll}>
        <View style={styles.subjectTagRow}>
          <View
            style={[
              styles.subjectBadge,
              { backgroundColor: SUBJECT_META[q.subject].color },
            ]}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>
              {SUBJECT_META[q.subject].name.toUpperCase()}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Pressable
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                if (speaking) {
                  stopSpeaking();
                  setSpeaking(false);
                } else {
                  setSpeaking(true);
                  speakTurkishQuestion(q.text, q.options, () => setSpeaking(false));
                }
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
            >
              <Ionicons
                name={speaking ? 'stop-circle' : 'volume-high'}
                size={21}
                color={speaking ? theme.primary : theme.secondary}
              />
              <Text style={{ color: speaking ? theme.primary : theme.secondary, fontWeight: '800', fontSize: 12 }}>
                {speaking ? 'Durdur' : 'Dinle'}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                toggleBookmark(q.id);
              }}
              style={{ padding: 2 }}
            >
              <Ionicons
                name={progress.bookmarkedQuestionIds.includes(q.id) ? 'star' : 'star-outline'}
                size={21}
                color={progress.bookmarkedQuestionIds.includes(q.id) ? '#F59E0B' : theme.textMuted}
              />
            </Pressable>
            <Text style={{ color: theme.textMuted, fontWeight: '800', fontSize: 12 }}>
              Soru {currentIdx + 1}
            </Text>
          </View>
        </View>

        <Text style={[styles.qText, { color: theme.text }]}>{q.text}</Text>

        {q.animatedScene && (
          <View style={{ marginBottom: 14 }}>
            <AnimatedTrafficScene sceneId={q.animatedScene} />
          </View>
        )}
        {q.signId && (
          <View style={[styles.visualBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <TrafficSignSvg signId={q.signId} size={120} />
          </View>
        )}
        {q.dashboardLightId && (
          <View style={[styles.visualBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <DashboardLightSvg lightId={q.dashboardLightId} size={115} />
          </View>
        )}

        <View style={{ gap: 10 }}>
          {q.options.map((opt, idx) => {
            const isSel = chosen === idx;
            let bg = theme.surface;
            let border = theme.border;
            if (reviewMode) {
              if (idx === q.correctIndex) {
                bg = theme.primarySoft;
                border = theme.primary;
              } else if (isSel) {
                bg = theme.dangerSoft;
                border = theme.danger;
              }
            } else if (isSel) {
              bg = theme.isDark ? '#193545' : '#E6F7FF';
              border = theme.secondary;
            }

            return (
              <Pressable
                key={idx}
                disabled={reviewMode}
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  playSound('tap', soundOn);
                  setAnswers((prev) => ({ ...prev, [currentIdx]: idx }));
                }}
                style={[styles.optCard, { backgroundColor: bg, borderColor: border }]}
              >
                <View
                  style={[
                    styles.optLetter,
                    {
                      backgroundColor:
                        reviewMode && idx === q.correctIndex
                          ? theme.primary
                          : isSel
                          ? reviewMode
                            ? theme.danger
                            : theme.secondary
                          : theme.surfaceAlt,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color:
                        isSel || (reviewMode && idx === q.correctIndex)
                          ? '#FFFFFF'
                          : theme.textSecondary,
                      fontWeight: '900',
                    }}
                  >
                    {String.fromCharCode(65 + idx)}
                  </Text>
                </View>
                <Text style={[styles.optText, { color: theme.text }]}>{opt}</Text>
              </Pressable>
            );
          })}
        </View>

        {reviewMode && (
          <View style={[styles.reviewExplain, { backgroundColor: theme.surfaceAlt, borderColor: theme.secondary }]}>
            <Text style={{ color: theme.secondaryDark, fontWeight: '900', marginBottom: 4 }}>
              💡 Açıklama (Doğru: {String.fromCharCode(65 + q.correctIndex)})
            </Text>
            <Text style={{ color: theme.text, fontSize: 13.5, lineHeight: 19 }}>
              {q.explanation}
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 11.5, fontWeight: '700', marginTop: 6 }}>
              📚 Kaynak: {getQuestionSource(q)}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Exam Footer Navigation */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
            paddingBottom: bottomInset + 8,
          },
        ]}
      >
        <DuoButton
          title="ÖNCEKİ"
          outline
          outlineBorderColor={theme.borderStrong}
          textColor={theme.text}
          disabled={currentIdx === 0}
          onPress={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          style={{ flex: 1 }}
        />
        {currentIdx + 1 < questions.length ? (
          <DuoButton
            title="SONRAKİ"
            onPress={() => setCurrentIdx((i) => i + 1)}
            style={{ flex: 1 }}
          />
        ) : reviewMode ? (
          <DuoButton
            title="RAPORA DÖN"
            color={theme.secondary}
            shadowColor={theme.secondaryDark}
            onPress={() => setReviewMode(false)}
            style={{ flex: 1 }}
          />
        ) : (
          <DuoButton
            title="SINAVI BİTİR"
            color="#FF9600"
            shadowColor="#CC7700"
            onPress={confirmFinish}
            style={{ flex: 1 }}
          />
        )}
      </View>

      {/* Question Navigator Grid Modal */}
      <Modal
        visible={navModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setNavModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.navSheet, { backgroundColor: theme.surface, paddingBottom: bottomInset + 12 }]}>
            <View style={styles.navSheetHead}>
              <Text style={{ color: theme.text, fontSize: 18, fontWeight: '900' }}>
                Soru Haritası ({Object.keys(answers).length}/{questions.length} İşaretli)
              </Text>
              <Pressable onPress={() => setNavModalOpen(false)}>
                <Ionicons name="close" size={26} color={theme.textSecondary} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={styles.numGrid}>
              {questions.map((item, idx) => {
                const answered = answers[idx] !== undefined;
                const isCurr = idx === currentIdx;
                let bg = answered ? theme.secondary : theme.surfaceAlt;
                if (reviewMode) {
                  bg =
                    answers[idx] === item.correctIndex
                      ? theme.primary
                      : answers[idx] === undefined
                      ? theme.surfaceAlt
                      : theme.danger;
                }
                return (
                  <Pressable
                    key={idx}
                    onPress={() => {
                      setCurrentIdx(idx);
                      setNavModalOpen(false);
                    }}
                    style={[
                      styles.numCell,
                      {
                        backgroundColor: bg,
                        borderColor: isCurr ? theme.accent : 'transparent',
                        borderWidth: isCurr ? 3 : 0,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: answered || reviewMode ? '#FFFFFF' : theme.text,
                        fontWeight: '900',
                      }}
                    >
                      {idx + 1}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {!reviewMode && (
              <DuoButton
                title="SINAVI ŞİMDİ BİTİR"
                color="#FF9600"
                shadowColor="#CC7700"
                onPress={() => {
                  setNavModalOpen(false);
                  confirmFinish();
                }}
                style={{ marginTop: 12 }}
              />
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1.5,
  },
  timerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 99,
  },
  gridBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  qScroll: { padding: 18, paddingBottom: 28 },
  subjectTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  subjectBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  qText: { fontSize: 17, fontWeight: '800', lineHeight: 24, marginBottom: 16 },
  visualBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 18,
    borderWidth: 2,
    marginBottom: 14,
  },
  optCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
    borderBottomWidth: 4,
    gap: 12,
  },
  optLetter: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optText: { flex: 1, fontSize: 14.5, fontWeight: '700', lineHeight: 20 },
  reviewExplain: {
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1.5,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  navSheet: {
    maxHeight: '75%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  navSheetHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  numGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingBottom: 12,
  },
  numCell: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultScroll: { padding: 20, alignItems: 'center', paddingBottom: 40 },
  verdictBanner: {
    width: '100%',
    padding: 20,
    borderRadius: 22,
    borderWidth: 2.5,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 16,
  },
  countsRow: { flexDirection: 'row', gap: 10, width: '100%', marginBottom: 16 },
  countCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 2,
  },
  breakdownCard: {
    width: '100%',
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    marginBottom: 18,
  },
  breakdownTitle: { fontSize: 16.5, fontWeight: '900', marginBottom: 12 },
  subBarHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  barTrack: { height: 10, borderRadius: 99, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 99 },
});
