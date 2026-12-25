import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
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
import { PLACEMENT_QUESTION_IDS, QUESTIONS } from '../data/questions';
import { PatiMood } from '../types';
import { triggerErrorHaptic, triggerSuccessHaptic, triggerTapHaptic } from '../utils/haptics';
import { playSound } from '../utils/sound';

type Step = 'welcome' | 'goal' | 'placementIntro' | 'placementQuiz' | 'placementResult';

const GOAL_OPTIONS = [
  { mins: 5, label: 'Rahat', sub: 'Günde 5 dk · Hızlı tekrar', icon: 'cafe' },
  { mins: 10, label: 'Dengeli (Önerilen)', sub: 'Günde 10 dk · En ideal tempo', icon: 'flame' },
  { mins: 15, label: 'Ciddi', sub: 'Günde 15 dk · Hızla hazırlan', icon: 'rocket' },
  { mins: 20, label: 'Yoğun', sub: 'Günde 20 dk · Sınav çok yakın', icon: 'trophy' },
];

const EXAM_PRESETS = [
  { label: 'Henüz belli değil', days: null },
  { label: '7 gün içinde', days: 7 },
  { label: '15 gün sonra', days: 15 },
  { label: '30 gün sonra', days: 30 },
  { label: '60 gün sonra', days: 60 },
];

export const OnboardingScreen: React.FC = () => {
  const { theme, progress, completeOnboarding } = useApp();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 22);
  const [step, setStep] = useState<Step>('welcome');
  const [dailyGoal, setDailyGoal] = useState(10);
  const [examDays, setExamDays] = useState<number | null>(30);

  // Placement quiz state
  const placementQuestions = PLACEMENT_QUESTION_IDS.map(
    (id) => QUESTIONS.find((q) => q.id === id)!
  ).filter(Boolean);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  const computeExamIso = (): string | null => {
    if (examDays === null) return null;
    const d = new Date();
    d.setDate(d.getDate() + examDays);
    return d.toISOString();
  };

  const finish = (placementScore: number | null) => {
    playSound('levelup', soundOn);
    triggerSuccessHaptic(hapticsOn);
    completeOnboarding({
      dailyGoalMinutes: dailyGoal,
      examDateIso: computeExamIso(),
      placementScore,
    });
  };

  if (step === 'welcome') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.centerPage}>
          <View style={[styles.mascotGlow, { backgroundColor: theme.primarySoft }]}>
            <PatiMascot mood="excited" size={180} />
          </View>
          <View style={[styles.bubble, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={[styles.bubbleText, { color: theme.text }]}>
              Selam! Ben <Text style={{ color: theme.primary, fontWeight: '900' }}>Rota</Text>! 🧭🚗{'\n'}
              Türkiye MEB ehliyet sınavını tekte geçmen için yolculuğundaki rehberinim!
            </Text>
          </View>

          <Text style={[styles.heroTitle, { color: theme.text }]}>Ehliyetling</Text>
          <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
            Duolingo tarzı günlük dersler, resmi KGM tabela testleri, 2D animasyonlu kavşaklar ve gerçek 50 soruluk MEB e-Sınav simülasyonu!
          </Text>

          <View style={styles.featurePills}>
            {['100% İnternetsiz', 'MEB e-Sınav 50 Soru', '35+ Tabela', 'Animasyonlu Sorular'].map(
              (f) => (
                <View
                  key={f}
                  style={[styles.pill, { backgroundColor: theme.surfaceAlt, borderColor: theme.border }]}
                >
                  <Ionicons name="checkmark-circle" size={15} color={theme.primary} />
                  <Text style={[styles.pillText, { color: theme.text }]}>{f}</Text>
                </View>
              )
            )}
          </View>
        </View>

        <View style={[styles.bottomBar, { paddingBottom: bottomInset + 8 }]}>
          <DuoButton
            title="BAŞLAYALIM!"
            onPress={() => {
              playSound('tap', soundOn);
              triggerTapHaptic(hapticsOn);
              setStep('goal');
            }}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (step === 'goal') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.rowHeader}>
            <PatiMascot mood="happy" size={86} />
            <View style={[styles.speechSide, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <Text style={[styles.speechText, { color: theme.text }]}>
                Günde kaç dakika çalışmak istersin? Sınav tarihini de seçebilirsin!
              </Text>
            </View>
          </View>

          <Text style={[styles.sectionTitle, { color: theme.text }]}>Günlük Çalışma Hedefin</Text>
          {GOAL_OPTIONS.map((opt) => {
            const active = dailyGoal === opt.mins;
            return (
              <Pressable
                key={opt.mins}
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  setDailyGoal(opt.mins);
                }}
                style={[
                  styles.goalCard,
                  {
                    backgroundColor: active ? theme.primarySoft : theme.surface,
                    borderColor: active ? theme.primary : theme.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.goalIconWrap,
                    { backgroundColor: active ? theme.primary : theme.surfaceAlt },
                  ]}
                >
                  <Ionicons
                    name={opt.icon as any}
                    size={22}
                    color={active ? '#FFFFFF' : theme.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.goalLabel, { color: theme.text }]}>{opt.label}</Text>
                  <Text style={[styles.goalSub, { color: theme.textSecondary }]}>{opt.sub}</Text>
                </View>
                <Ionicons
                  name={active ? 'checkmark-circle' : 'ellipse-outline'}
                  size={24}
                  color={active ? theme.primary : theme.textMuted}
                />
              </Pressable>
            );
          })}

          <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 18 }]}>
            Tahmini Sınav Tarihin (İsteğe Bağlı)
          </Text>
          <View style={styles.chipWrap}>
            {EXAM_PRESETS.map((preset) => {
              const active = examDays === preset.days;
              return (
                <Pressable
                  key={preset.label}
                  onPress={() => {
                    triggerTapHaptic(hapticsOn);
                    setExamDays(preset.days);
                  }}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active ? theme.secondary : theme.surface,
                      borderColor: active ? theme.secondaryDark : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? '#FFFFFF' : theme.text,
                      fontWeight: '700',
                      fontSize: 13,
                    }}
                  >
                    {preset.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <View style={[styles.bottomBar, { paddingBottom: bottomInset + 8 }]}>
          <DuoButton
            title="DEVAM ET"
            onPress={() => {
              playSound('tap', soundOn);
              triggerTapHaptic(hapticsOn);
              setStep('placementIntro');
            }}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (step === 'placementIntro') {
    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.centerPage}>
          <PatiMascot mood="thinking" size={160} />
          <Text style={[styles.heroTitle, { color: theme.text, fontSize: 26, marginTop: 12 }]}>
            Seviyeni Ölçelim mi?
          </Text>
          <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
            Sadece <Text style={{ fontWeight: '800', color: theme.text }}>6 kısa soruyla</Text> mevcut bilgini ölçüp başlangıç seviyeni ayarlayabilirim. İstersen bu adımı atlayıp sıfırdan da başlayabilirsin!
          </Text>
        </View>

        <View style={[styles.bottomBar, { gap: 12, paddingBottom: bottomInset + 8 }]}>
          <DuoButton
            title="6 SORULUK SEVİYE TESTİNİ BAŞLAT"
            onPress={() => {
              playSound('tap', soundOn);
              triggerTapHaptic(hapticsOn);
              setQIndex(0);
              setSelectedOpt(null);
              setChecked(false);
              setScore(0);
              setStep('placementQuiz');
            }}
          />
          <DuoButton
            title="ATLA · SIFIRDAN BAŞLA"
            outline
            outlineBorderColor={theme.borderStrong}
            textColor={theme.textSecondary}
            onPress={() => finish(null)}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (step === 'placementQuiz') {
    const q = placementQuestions[qIndex];
    const isCorrect = selectedOpt === q.correctIndex;
    const patiMood: PatiMood = !checked
      ? 'thinking'
      : isCorrect
      ? 'celebrating'
      : 'sad';

    const handleCheck = () => {
      if (selectedOpt === null) return;
      setChecked(true);
      if (selectedOpt === q.correctIndex) {
        setScore((s) => s + 1);
        playSound('correct', soundOn);
        triggerSuccessHaptic(hapticsOn);
      } else {
        playSound('wrong', soundOn);
        triggerErrorHaptic(hapticsOn);
      }
    };

    const handleNext = () => {
      if (qIndex + 1 >= placementQuestions.length) {
        playSound('levelup', soundOn);
        setStep('placementResult');
      } else {
        setQIndex((i) => i + 1);
        setSelectedOpt(null);
        setChecked(false);
      }
    };

    return (
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <View style={styles.quizTopBar}>
          <Pressable
            onPress={() => finish(null)}
            style={styles.skipBtn}
          >
            <Text style={{ color: theme.textMuted, fontWeight: '700' }}>Atla</Text>
          </Pressable>
          <View style={[styles.progressTrack, { backgroundColor: theme.surfaceAlt }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: theme.primary,
                  width: `${((qIndex + (checked ? 1 : 0)) / placementQuestions.length) * 100}%`,
                },
              ]}
            />
          </View>
          <Text style={[styles.counterTxt, { color: theme.textSecondary }]}>
            {qIndex + 1}/{placementQuestions.length}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.patiInline}>
            <PatiMascot mood={patiMood} size={68} />
            <Text style={[styles.questionText, { color: theme.text, flex: 1 }]}>
              {q.text}
            </Text>
          </View>

          {q.animatedScene && (
            <View style={{ marginBottom: 14 }}>
              <AnimatedTrafficScene sceneId={q.animatedScene} />
            </View>
          )}
          {q.signId && (
            <View style={[styles.visualCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <TrafficSignSvg signId={q.signId} size={115} />
            </View>
          )}
          {q.dashboardLightId && (
            <View style={[styles.visualCard, { backgroundColor: theme.surface, borderColor: theme.border }]}>
              <DashboardLightSvg lightId={q.dashboardLightId} size={115} />
            </View>
          )}

          <View style={{ gap: 10 }}>
            {q.options.map((opt, idx) => {
              const selected = selectedOpt === idx;
              let bg = theme.surface;
              let border = theme.border;
              if (checked) {
                if (idx === q.correctIndex) {
                  bg = theme.primarySoft;
                  border = theme.primary;
                } else if (selected) {
                  bg = theme.dangerSoft;
                  border = theme.danger;
                }
              } else if (selected) {
                bg = theme.primarySoft;
                border = theme.secondary;
              }
              return (
                <Pressable
                  key={idx}
                  disabled={checked}
                  onPress={() => {
                    triggerTapHaptic(hapticsOn);
                    setSelectedOpt(idx);
                  }}
                  style={[styles.optionCard, { backgroundColor: bg, borderColor: border }]}
                >
                  <View
                    style={[
                      styles.optBadge,
                      {
                        backgroundColor: selected ? theme.secondary : theme.surfaceAlt,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: selected ? '#FFFFFF' : theme.textSecondary,
                        fontWeight: '800',
                      }}
                    >
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  </View>
                  <Text style={[styles.optionText, { color: theme.text }]}>{opt}</Text>
                </Pressable>
              );
            })}
          </View>

          {checked && (
            <View
              style={[
                styles.feedbackBox,
                {
                  backgroundColor: isCorrect ? theme.primarySoft : theme.dangerSoft,
                  borderColor: isCorrect ? theme.primary : theme.danger,
                },
              ]}
            >
              <Text
                style={{
                  fontWeight: '900',
                  fontSize: 16,
                  color: isCorrect ? theme.primaryDark : theme.danger,
                  marginBottom: 4,
                }}
              >
                {isCorrect ? 'Harika! Doğru bildin! 🎉' : 'Olsun, öğrenmiş oldun! 🐾'}
              </Text>
              <Text style={{ color: theme.text, fontSize: 13.5, lineHeight: 19 }}>
                {q.explanation}
              </Text>
            </View>
          )}
        </ScrollView>

        <View style={[styles.bottomBar, { paddingBottom: bottomInset + 8 }]}>
          {!checked ? (
            <DuoButton
              title="KONTROL ET"
              disabled={selectedOpt === null}
              onPress={handleCheck}
            />
          ) : (
            <DuoButton
              title={qIndex + 1 === placementQuestions.length ? 'SONUCU GÖR' : 'DEVAM ET'}
              color={isCorrect ? theme.primary : theme.danger}
              shadowColor={isCorrect ? theme.primaryDark : theme.dangerDark}
              onPress={handleNext}
            />
          )}
        </View>
      </SafeAreaView>
    );
  }

  // placementResult
  const levelText =
    score >= 5
      ? 'İleri Başlangıç 🏆 (İlk 3 ders açık!)'
      : score >= 3
      ? 'Orta Başlangıç ⭐ (Temel ders açık!)'
      : 'Temel Başlangıç 🌱 (Adım adım tam destek!)';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
      <View style={styles.centerPage}>
        <PatiMascot mood={score >= 4 ? 'celebrating' : 'happy'} size={170} />
        <Text style={[styles.heroTitle, { color: theme.text, marginTop: 12 }]}>
          {score} / {placementQuestions.length} Doğru!
        </Text>
        <View style={[styles.levelBadge, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}>
          <Text style={{ color: theme.primaryDark, fontWeight: '900', fontSize: 15 }}>
            {levelText}
          </Text>
        </View>
        <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
          Rota senin için öğrenme yolunu hazırladı ve +{score * 15} başlangıç XP’si hediye etti. Hadi ehliyeti kapalım!
        </Text>
      </View>

      <View style={[styles.bottomBar, { paddingBottom: bottomInset + 8 }]}>
        <DuoButton title="EHLİYETLİNG’E GİR!" onPress={() => finish(score)} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  centerPage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  mascotGlow: {
    width: 210,
    height: 210,
    borderRadius: 105,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  bubble: {
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
    marginBottom: 16,
    width: '100%',
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  heroSub: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginTop: 8,
  },
  featurePills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 99,
    borderWidth: 1.5,
  },
  pillText: { fontSize: 12.5, fontWeight: '700' },
  bottomBar: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 28,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  speechSide: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
  },
  speechText: { fontSize: 14, fontWeight: '600', lineHeight: 20 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 10,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
    marginBottom: 10,
    gap: 12,
  },
  goalIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalLabel: { fontSize: 15.5, fontWeight: '800' },
  goalSub: { fontSize: 12.5, marginTop: 2 },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
  },
  quizTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  skipBtn: { paddingHorizontal: 6, paddingVertical: 4 },
  progressTrack: {
    flex: 1,
    height: 12,
    borderRadius: 99,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 99 },
  counterTxt: { fontWeight: '800', fontSize: 13 },
  patiInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  questionText: {
    fontSize: 16.5,
    fontWeight: '800',
    lineHeight: 23,
  },
  visualCard: {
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
  optBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '700',
    lineHeight: 20,
  },
  feedbackBox: {
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
  },
  levelBadge: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 99,
    borderWidth: 2,
    marginTop: 12,
  },
});
