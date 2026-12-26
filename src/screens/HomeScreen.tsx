import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DuoButton } from '../components/DuoButton';
import { PatiMascot } from '../components/PatiMascot';
import { useApp } from '../context/AppContext';
import { useDialog } from '../context/DialogContext';
import { LEARNING_UNITS, SUBJECT_META } from '../data/curriculum';
import { RootStackParamList } from '../navigation/types';
import { LessonNode } from '../types';
import { triggerErrorHaptic, triggerSuccessHaptic, triggerTapHaptic } from '../utils/haptics';
import { playSound } from '../utils/sound';

const NODE_OFFSETS = [0, 48, 0, -48];

export const HomeScreen: React.FC = () => {
  const {
    theme,
    progress,
    readinessScore,
    weakestSubject,
    claimDailyQuest,
    refillHearts,
  } = useApp();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { showDialog } = useDialog();
  const [questsOpen, setQuestsOpen] = useState(false);
  const [rotaSpeech, setRotaSpeech] = useState<string | null>(null);

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;
  const devMode = !!progress.settings.developerMode;

  const daysUntilExam = (() => {
    if (!progress.settings.examDateIso) return null;
    const diff = new Date(progress.settings.examDateIso).getTime() - Date.now();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
  })();

  const allLessons = LEARNING_UNITS.flatMap((u) => u.lessons);
  const completedLessonsCount = allLessons.filter(
    (l) => !!progress.completedLessons[l.id]
  ).length;
  const allLessonsCompleted = devMode || completedLessonsCount >= allLessons.length;

  const firstIncompleteIndex = allLessons.findIndex(
    (l) => !progress.completedLessons[l.id]
  );

  const dailyQuests = [
    {
      id: 'q_solve_10',
      title: 'Bugün 10 soru çöz',
      current: Math.min(10, progress.dailySolved),
      target: 10,
      xp: 25,
      icon: 'checkmark-done-circle',
      color: '#58CC02',
    },
    {
      id: 'q_speed_1',
      title: '1 Tabela Hız Turu tamamla',
      current: Math.min(1, progress.dailySpeedDone),
      target: 1,
      xp: 25,
      icon: 'flash',
      color: '#FF9600',
    },
    {
      id: 'q_perfect_1',
      title: '1 dersi hatasız bitir',
      current: Math.min(1, progress.dailyPerfectLesson),
      target: 1,
      xp: 35,
      icon: 'star',
      color: '#1CB0F6',
    },
  ];

  const hasClaimableQuest = dailyQuests.some(
    (q) => q.current >= q.target && !progress.claimedQuestIds.includes(q.id)
  );
  const weakMeta = SUBJECT_META[weakestSubject.subject];

  const openLesson = (lesson: LessonNode, globalIdx: number, isUnlocked: boolean) => {
    if (!isUnlocked) {
      triggerErrorHaptic(hapticsOn);
      playSound('wrong', soundOn);
      const prevLesson = allLessons[globalIdx - 1];
      showDialog({
        title: 'Bu Test Henüz Kilitli',
        message: `"${globalIdx + 1}. ${lesson.title}" testini açmak için önce sıradaki "${globalIdx}. ${prevLesson?.title ?? ''}" testini başarıyla geçmelisin!`,
        tone: 'warning',
        icon: 'lock-closed',
      });
      return;
    }

    triggerTapHaptic(hapticsOn);
    playSound('tap', soundOn);
    if (!devMode && progress.hearts <= 0) {
      showDialog({
        title: 'Canın Kalmadı!',
        message: 'Canlarını şimdi ücretsiz doldurup derse hemen devam edebilirsin.',
        tone: 'danger',
        icon: 'heart',
        actions: [
          { label: 'Vazgeç', style: 'cancel' },
          {
            label: 'Doldur ❤️',
            onPress: () => {
              refillHearts();
              navigation.navigate('LessonQuiz', {
                mode: 'lesson',
                lessonId: lesson.id,
                title: `${globalIdx + 1}. ${lesson.title}`,
              });
            },
          },
        ],
      });
      return;
    }

    navigation.navigate('LessonQuiz', {
      mode: 'lesson',
      lessonId: lesson.id,
      title: `${globalIdx + 1}. ${lesson.title}`,
    });
  };

  const renderMasteryHub = () => (
    <View
      style={[
        styles.masteryCard,
        {
          backgroundColor: theme.surface,
          borderColor: allLessonsCompleted ? '#FFC800' : theme.border,
        },
      ]}
    >
      <View style={styles.masteryTop}>
        <View style={{ flex: 1 }}>
          <View
            style={[
              styles.masteryPill,
              {
                backgroundColor: allLessonsCompleted ? '#FFF8D6' : theme.surfaceAlt,
              },
            ]}
          >
            <Ionicons
              name={allLessonsCompleted ? 'trophy' : 'lock-closed'}
              size={13}
              color={allLessonsCompleted ? '#B45309' : theme.textMuted}
            />
            <Text
              style={{
                color: allLessonsCompleted ? '#B45309' : theme.textMuted,
                fontWeight: '900',
                fontSize: 11,
              }}
            >
              {allLessonsCompleted
                ? 'MEZUNİYET MODU AÇILDI!'
                : `KİLİTLİ · ${completedLessonsCount}/${allLessons.length} DERS`}
            </Text>
          </View>
          <Text style={[styles.masteryTitle, { color: theme.text }]}>
            Karışık Testler & Kendini Geliştir
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 3 }}>
            {allLessonsCompleted
              ? 'Tüm üniteleri tamamladın! Şimdi karışık ve zor testlerle kendini sınav gününe kadar zirvede tut.'
              : 'Tüm 14 dersi sırayla tamamladığında karışık MEB testleri ve zor soru güçlendirme merkezi açılır!'}
          </Text>
        </View>
        <PatiMascot mood={allLessonsCompleted ? 'celebrating' : 'cool'} size={62} />
      </View>

      {allLessonsCompleted ? (
        <View style={{ gap: 9, marginTop: 12 }}>
          <DuoButton
            title="🎲 KARIŞIK MEB TESTİ (15 SORU)"
            color="#58CC02"
            shadowColor="#46A302"
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('LessonQuiz', {
                mode: 'mixed',
                title: 'Karışık MEB Testi',
              });
            }}
          />
          <DuoButton
            title="🔥 KENDİNİ GELİŞTİR · ZOR SORULAR (12)"
            color="#FF9600"
            shadowColor="#CC7700"
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('LessonQuiz', {
                mode: 'challenge',
                subject: weakestSubject.subject,
                title: 'Kendini Geliştir · Zor Sorular',
              });
            }}
          />
          <DuoButton
            title="📝 50 SORULUK TAM MEB e-SINAV"
            color="#1CB0F6"
            shadowColor="#148CC6"
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('ExamRunner', { mode: 'meb50' });
            }}
          />
        </View>
      ) : (
        <View style={[styles.lockedProgressBg, { backgroundColor: theme.surfaceAlt }]}>
          <View
            style={[
              styles.lockedProgressFill,
              {
                width: `${Math.max(4, Math.round((completedLessonsCount / allLessons.length) * 100))}%`,
                backgroundColor: '#FFC800',
              },
            ]}
          />
        </View>
      )}
    </View>
  );

  let runningNodeIdx = 0;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
      {/* Sleek Minimal Top Bar */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: theme.surface, borderBottomColor: theme.border },
        ]}
      >
        <View style={styles.brandRow}>
          <PatiMascot mood={progress.streak >= 3 ? 'cool' : 'happy'} size={34} />
          <Text style={[styles.brandName, { color: theme.text }]}>Ehliyetling</Text>
          {devMode && (
            <View style={{ backgroundColor: '#7C3AED', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 }}>
              <Text style={{ color: '#FFFFFF', fontSize: 9.5, fontWeight: '900' }}>DEV</Text>
            </View>
          )}
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.statBadge, { backgroundColor: theme.surfaceAlt }]}>
            <Ionicons name="flame" size={16} color="#FF9600" />
            <Text style={[styles.statText, { color: '#FF9600' }]}>{progress.streak}</Text>
          </View>
          <View style={[styles.statBadge, { backgroundColor: theme.surfaceAlt }]}>
            <Ionicons name="sparkles" size={15} color="#1CB0F6" />
            <Text style={[styles.statText, { color: '#1CB0F6' }]}>{progress.xp}</Text>
          </View>
          <Pressable
            onPress={() => {
              if (!devMode && progress.hearts < progress.maxHearts) {
                showDialog({
                  title: `Canların (${progress.hearts}/${progress.maxHearts})`,
                  message: 'Canlar 30 dakikada bir yenilenir. İstersen şimdi hemen dolduralım!',
                  tone: 'danger',
                  icon: 'heart',
                  actions: [
                    { label: 'Kapat', style: 'cancel' },
                    { label: 'Doldur ❤️', onPress: refillHearts },
                  ],
                });
              }
            }}
            style={[styles.statBadge, { backgroundColor: theme.surfaceAlt }]}
          >
            <Ionicons name="heart" size={16} color="#FF4B4B" />
            <Text style={[styles.statText, { color: '#FF4B4B' }]}>
              {devMode ? '∞' : progress.hearts}
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Unified Compact Summary Card */}
        <View
          style={[
            styles.summaryCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.summaryTop}>
            <View style={{ flex: 1 }}>
              <View style={styles.pillRow}>
                <View style={[styles.pill, { backgroundColor: theme.primarySoft }]}>
                  <Text style={{ color: theme.primaryDark, fontWeight: '900', fontSize: 11 }}>
                    HAZIRLIK %{readinessScore}
                  </Text>
                </View>
                <View style={[styles.pill, { backgroundColor: theme.surfaceAlt }]}>
                  <Text style={{ color: theme.textSecondary, fontWeight: '900', fontSize: 11 }}>
                    {completedLessonsCount}/{allLessons.length} DERS
                  </Text>
                </View>
                {daysUntilExam !== null && (
                  <View style={[styles.pill, { backgroundColor: theme.warningSoft }]}>
                    <Text style={{ color: theme.warningDark, fontWeight: '900', fontSize: 11 }}>
                      {daysUntilExam} GÜN
                    </Text>
                  </View>
                )}
              </View>
              <View style={[styles.readyTrack, { backgroundColor: theme.surfaceAlt }]}>
                <View
                  style={[
                    styles.readyFill,
                    {
                      backgroundColor: readinessScore >= 70 ? theme.primary : theme.secondary,
                      width: `${Math.max(8, readinessScore)}%`,
                    },
                  ]}
                />
              </View>
            </View>
            <PatiMascot
              mood={allLessonsCompleted || readinessScore >= 70 ? 'celebrating' : 'excited'}
              size={58}
              onSpeak={(tip) => setRotaSpeech(tip)}
            />
          </View>

          {rotaSpeech && (
            <Pressable
              onPress={() => setRotaSpeech(null)}
              style={[
                styles.speechBubble,
                { backgroundColor: theme.isDark ? '#123626' : theme.primarySoft, borderColor: theme.primary },
              ]}
            >
              <Text
                style={{
                  color: theme.isDark ? '#86EFAC' : theme.primaryDark,
                  fontSize: 12.5,
                  fontWeight: '800',
                  flex: 1,
                  lineHeight: 17,
                }}
              >
                💬 Rota: “{rotaSpeech}”
              </Text>
              <Ionicons name="close" size={15} color={theme.isDark ? '#86EFAC' : theme.primaryDark} />
            </Pressable>
          )}

          {/* Clean 3-Shortcut Action Strip */}
          <View style={[styles.shortcutRow, { borderTopColor: theme.border }]}>
            <Pressable
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                if (progress.mistakeQuestionIds.length === 0) {
                  showDialog({
                    title: 'Harikasın! 🎉',
                    message: 'Şu an tekrar edilecek yanlış sorun yok. Böyle devam!',
                    tone: 'primary',
                    icon: 'checkmark-done-circle',
                  });
                  return;
                }
                navigation.navigate('LessonQuiz', {
                  mode: 'mistakes',
                  title: 'Hatalarımı Tekrar Et',
                });
              }}
              style={[styles.shortcutPill, { backgroundColor: theme.dangerSoft }]}
            >
              <Ionicons name="refresh-circle" size={16} color={theme.danger} />
              <Text style={[styles.shortcutTxt, { color: theme.danger }]} numberOfLines={1}>
                Hatalar ({progress.mistakeQuestionIds.length})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                if (progress.bookmarkedQuestionIds.length === 0) {
                  showDialog({
                    title: 'Yıldızlı Soru Yok',
                    message: 'Test çözerken sağ üstteki ⭐ simgesine dokunarak zor soruları kaydedebilirsin.',
                    tone: 'warning',
                    icon: 'star',
                  });
                  return;
                }
                navigation.navigate('LessonQuiz', {
                  mode: 'bookmarks',
                  title: 'Kaydedilen Sorular',
                });
              }}
              style={[styles.shortcutPill, { backgroundColor: theme.warningSoft }]}
            >
              <Ionicons name="bookmark" size={15} color={theme.accentDark} />
              <Text style={[styles.shortcutTxt, { color: theme.accentDark }]} numberOfLines={1}>
                Kayıtlı ({progress.bookmarkedQuestionIds.length})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                playSound('tap', soundOn);
                navigation.navigate('LessonQuiz', {
                  mode: 'weakest',
                  subject: weakestSubject.subject,
                  title: `${weakMeta.name} Güçlendirme`,
                });
              }}
              style={[styles.shortcutPill, { backgroundColor: `${weakMeta.color}1F` }]}
            >
              <Ionicons name="flash" size={15} color={weakMeta.color} />
              <Text style={[styles.shortcutTxt, { color: weakMeta.color }]} numberOfLines={1}>
                {weakMeta.shortName}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Compact Collapsible Daily Quests Bar */}
        <View
          style={[
            styles.questsCard,
            {
              backgroundColor: theme.surface,
              borderColor: hasClaimableQuest ? '#FF9600' : theme.border,
            },
          ]}
        >
          <Pressable
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              setQuestsOpen((o) => !o);
            }}
            style={styles.questsHeader}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="gift" size={18} color="#FF9600" />
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 14 }}>
                Günlük Görevler ({progress.claimedQuestIds.length}/3)
              </Text>
              {hasClaimableQuest && (
                <View style={styles.rewardDot}>
                  <Text style={{ color: '#0F172A', fontSize: 10, fontWeight: '900' }}>
                    ÖDÜL HAZIR
                  </Text>
                </View>
              )}
            </View>
            <Ionicons
              name={questsOpen ? 'chevron-up' : 'chevron-down'}
              size={19}
              color={theme.textMuted}
            />
          </Pressable>

          {questsOpen && (
            <View style={[styles.questsBody, { borderTopColor: theme.border }]}>
              {dailyQuests.map((q) => {
                const done = q.current >= q.target;
                const claimed = progress.claimedQuestIds.includes(q.id);
                const pct = Math.round((q.current / q.target) * 100);
                return (
                  <View key={q.id} style={styles.questRow}>
                    <Ionicons name={q.icon as any} size={18} color={q.color} />
                    <View style={{ flex: 1 }}>
                      <View style={styles.questTop}>
                        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 12.5 }}>
                          {q.title}
                        </Text>
                        <Text style={{ color: theme.textMuted, fontWeight: '800', fontSize: 11 }}>
                          {q.current}/{q.target}
                        </Text>
                      </View>
                      <View style={[styles.questTrack, { backgroundColor: theme.surfaceAlt }]}>
                        <View
                          style={[
                            styles.questFill,
                            { width: `${pct}%`, backgroundColor: q.color },
                          ]}
                        />
                      </View>
                    </View>
                    {claimed ? (
                      <Ionicons name="checkmark-circle" size={22} color={theme.primary} />
                    ) : done ? (
                      <Pressable
                        onPress={() => {
                          claimDailyQuest(q.id, q.xp);
                          playSound('levelup', soundOn);
                          triggerSuccessHaptic(hapticsOn);
                        }}
                        style={styles.claimBtn}
                      >
                        <Text style={{ color: '#0F172A', fontWeight: '900', fontSize: 11 }}>
                          +{q.xp} XP
                        </Text>
                      </Pressable>
                    ) : (
                      <Text style={{ color: theme.textMuted, fontWeight: '800', fontSize: 11 }}>
                        +{q.xp} XP
                      </Text>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* When ALL 14 lessons are completed -> Promote Graduation Mastery Hub right to the top! */}
        {allLessonsCompleted && renderMasteryHub()}

        {/* Sequential Locked Duolingo Learning Path */}
        {LEARNING_UNITS.map((unit) => {
          const completedInUnit = unit.lessons.filter(
            (l) => !!progress.completedLessons[l.id]
          ).length;

          return (
            <View key={unit.id} style={styles.unitSection}>
              <View
                style={[
                  styles.unitBanner,
                  {
                    backgroundColor: unit.accentColor,
                    borderBottomColor: unit.accentDark,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.unitTitle}>{unit.title}</Text>
                  <Text style={styles.unitDesc}>{unit.description}</Text>
                </View>
                <View style={styles.unitProgressBadge}>
                  <Text style={styles.unitProgressTxt}>
                    {completedInUnit}/{unit.lessons.length}
                  </Text>
                </View>
              </View>

              <View style={styles.pathContainer}>
                {unit.lessons.map((lesson) => {
                  const globalIdx = runningNodeIdx++;
                  const offset = NODE_OFFSETS[globalIdx % NODE_OFFSETS.length];
                  const completion = progress.completedLessons[lesson.id];
                  const prevDone =
                    globalIdx === 0 || !!progress.completedLessons[allLessons[globalIdx - 1].id];
                  const isUnlocked = devMode || prevDone || !!completion;
                  const isCurrent = globalIdx === firstIncompleteIndex;

                  return (
                    <View
                      key={lesson.id}
                      style={[
                        styles.nodeRow,
                        { transform: [{ translateX: offset }] },
                      ]}
                    >
                      {isCurrent && (
                        <View
                          style={[
                            styles.startTag,
                            { backgroundColor: theme.surface, borderColor: unit.accentColor },
                          ]}
                        >
                          <Text style={{ color: unit.accentColor, fontWeight: '900', fontSize: 10.5 }}>
                            SIRADAKİ · {globalIdx + 1}. TEST
                          </Text>
                        </View>
                      )}
                      <Pressable
                        onPress={() => openLesson(lesson, globalIdx, isUnlocked)}
                        style={({ pressed }) => [
                          styles.nodeCircle,
                          {
                            backgroundColor: !isUnlocked
                              ? theme.surfaceAlt
                              : completion
                              ? '#FFC800'
                              : unit.accentColor,
                            borderBottomColor: !isUnlocked
                              ? theme.border
                              : completion
                              ? '#D4A500'
                              : unit.accentDark,
                            borderColor: !isUnlocked
                              ? theme.border
                              : completion
                              ? '#FFE066'
                              : unit.accentColor,
                            opacity: isUnlocked ? 1 : 0.65,
                            transform: [{ translateY: pressed && isUnlocked ? 3 : 0 }],
                          },
                        ]}
                      >
                        <Ionicons
                          name={
                            !isUnlocked
                              ? 'lock-closed'
                              : completion
                              ? 'checkmark'
                              : (lesson.icon as any)
                          }
                          size={26}
                          color={isUnlocked ? '#FFFFFF' : theme.textMuted}
                        />
                        <View
                          style={[
                            styles.stepNumBadge,
                            {
                              backgroundColor: isUnlocked ? '#0F172A' : theme.borderStrong,
                            },
                          ]}
                        >
                          <Text style={styles.stepNumTxt}>{globalIdx + 1}</Text>
                        </View>
                      </Pressable>

                      <Text
                        style={[
                          styles.nodeTitle,
                          { color: isUnlocked ? theme.text : theme.textMuted },
                        ]}
                      >
                        {lesson.title}
                      </Text>
                      <Text style={[styles.nodeSub, { color: theme.textMuted }]}>
                        {isUnlocked ? lesson.subtitle : `${globalIdx}. testi geçince açılır`}
                      </Text>

                      {completion && (
                        <View style={styles.starsRow}>
                          {[1, 2, 3].map((s) => (
                            <Ionicons
                              key={s}
                              name={s <= completion.stars ? 'star' : 'star-outline'}
                              size={13}
                              color="#FFC800"
                            />
                          ))}
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}

        {/* Before graduation, show the locked Mastery Hub at the finish line as a goal! */}
        {!allLessonsCompleted && renderMasteryHub()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandName: { fontSize: 19, fontWeight: '900', letterSpacing: -0.3 },
  statsRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 99,
  },
  statText: { fontWeight: '900', fontSize: 13.5 },
  scroll: { padding: 16, paddingBottom: 42 },
  summaryCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 10,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  pillRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 8 },
  pill: { paddingHorizontal: 9, paddingVertical: 3.5, borderRadius: 99 },
  readyTrack: { height: 9, borderRadius: 99, overflow: 'hidden' },
  readyFill: { height: '100%', borderRadius: 99 },
  speechBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  shortcutRow: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 11,
    borderTopWidth: 1,
  },
  shortcutPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 12,
  },
  shortcutTxt: { fontSize: 11.5, fontWeight: '800' },
  questsCard: {
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 18,
    overflow: 'hidden',
  },
  questsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rewardDot: {
    backgroundColor: '#FFC800',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 99,
  },
  questsBody: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 6,
    borderTopWidth: 1,
    gap: 10,
  },
  questRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  questTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  questTrack: { height: 7, borderRadius: 99, overflow: 'hidden' },
  questFill: { height: '100%', borderRadius: 99 },
  claimBtn: {
    backgroundColor: '#FFC800',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  masteryCard: {
    borderRadius: 20,
    borderWidth: 2,
    padding: 16,
    marginBottom: 20,
  },
  masteryTop: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  masteryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    marginBottom: 6,
  },
  masteryTitle: { fontSize: 17, fontWeight: '900' },
  lockedProgressBg: { height: 9, borderRadius: 99, overflow: 'hidden', marginTop: 12 },
  lockedProgressFill: { height: '100%', borderRadius: 99 },
  unitSection: { marginBottom: 24 },
  unitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 18,
    borderBottomWidth: 4,
    marginBottom: 20,
    gap: 10,
  },
  unitTitle: { color: '#FFFFFF', fontSize: 16.5, fontWeight: '900' },
  unitDesc: { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 2, fontWeight: '600' },
  unitProgressBadge: {
    backgroundColor: 'rgba(0,0,0,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  unitProgressTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 12.5 },
  pathContainer: { alignItems: 'center', gap: 20 },
  nodeRow: { alignItems: 'center', width: 178 },
  startTag: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 99,
    borderWidth: 1.5,
    marginBottom: 6,
  },
  nodeCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderBottomWidth: 6,
  },
  stepNumBadge: {
    position: 'absolute',
    right: -3,
    top: -3,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  stepNumTxt: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '900' },
  nodeTitle: { fontSize: 13.5, fontWeight: '800', marginTop: 6, textAlign: 'center' },
  nodeSub: { fontSize: 11.5, textAlign: 'center', marginTop: 1 },
  starsRow: { flexDirection: 'row', gap: 2, marginTop: 3 },
});
