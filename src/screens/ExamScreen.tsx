import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DuoButton } from '../components/DuoButton';
import { ExamPredictorCard } from '../components/ExamPredictorCard';
import { ExamTrendChart } from '../components/ExamTrendChart';
import { PatiMascot } from '../components/PatiMascot';
import { useApp } from '../context/AppContext';
import { SUBJECT_META } from '../data/curriculum';
import { RootStackParamList } from '../navigation/types';
import { SubjectId } from '../types';
import { triggerTapHaptic } from '../utils/haptics';
import { playSound } from '../utils/sound';

export const ExamScreen: React.FC = () => {
  const { theme, progress } = useApp();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  const passedCount = progress.examHistory.filter((e) => e.passed).length;
  const avgScore =
    progress.examHistory.length > 0
      ? Math.round(
          progress.examHistory.reduce((sum, e) => sum + e.score, 0) /
            progress.examHistory.length
        )
      : null;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.text }]}>MEB e-Sınav</Text>
        <Text style={[styles.sub, { color: theme.textSecondary }]}>
          Önce hiç görmediğin taze sorularla gerçek MEB sınavını simüle et.
        </Text>

        {/* Official MEB 50-Question Exam Card */}
        <View
          style={[
            styles.mainCard,
            { backgroundColor: theme.surface, borderColor: theme.primary },
          ]}
        >
          <View style={styles.cardTopRow}>
            <View style={{ flex: 1 }}>
              <View style={[styles.officialPill, { backgroundColor: theme.primarySoft }]}>
                <Text style={{ color: theme.primaryDark, fontWeight: '900', fontSize: 11 }}>
                  RESMİ MEB FORMATI · 70 PUAN BARAJI
                </Text>
              </View>
              <Text style={[styles.cardHeading, { color: theme.text }]}>
                50 Soruluk Tam Deneme
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 3 }}>
                45 dk · Her soru 2 puan · Yanlış doğruyu götürmez
              </Text>
            </View>
            <PatiMascot mood="cool" size={64} />
          </View>

          <View style={[styles.quotaGrid, { backgroundColor: theme.surfaceAlt }]}>
            {(['ilkyardim', 'trafik', 'motor', 'adab'] as SubjectId[]).map((s) => (
              <View key={s} style={styles.quotaCell}>
                <Text style={{ color: SUBJECT_META[s].color, fontWeight: '900', fontSize: 17 }}>
                  {SUBJECT_META[s].examCount}
                </Text>
                <Text style={{ color: theme.textSecondary, fontSize: 11, fontWeight: '700' }}>
                  {SUBJECT_META[s].shortName}
                </Text>
              </View>
            ))}
          </View>

          <DuoButton
            title="50 SORULUK SINAVI BAŞLAT"
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('ExamRunner', { mode: 'meb50' });
            }}
          />
        </View>

        {/* Mini 15-Question Quick Exam */}
        <View
          style={[
            styles.miniCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.miniHeading, { color: theme.text }]}>
              Hızlı Mini Deneme (15 Soru)
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 2 }}>
              15 dakika · 4 dersten karma
            </Text>
          </View>
          <DuoButton
            title="BAŞLAT"
            color={theme.secondary}
            shadowColor={theme.secondaryDark}
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('ExamRunner', { mode: 'mini15' });
            }}
            style={{ paddingHorizontal: 18, paddingVertical: 10 }}
          />
        </View>

        {/* Playable MEB Animated Video Questions Card */}
        <View
          style={[
            styles.miniCard,
            { backgroundColor: theme.surface, borderColor: '#CE82FF' },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.miniHeading, { color: theme.text }]}>
              🎬 Hareketli MEB Soruları (8 Video)
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 2 }}>
              Oynat / Tekrar İzle kavşak, yaya ve fermuar animasyonları
            </Text>
          </View>
          <DuoButton
            title="İZLE & ÇÖZ"
            color="#CE82FF"
            shadowColor="#9333EA"
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('LessonQuiz', {
                mode: 'motion',
                title: '🎬 Hareketli MEB Soruları',
              });
            }}
            style={{ paddingHorizontal: 14, paddingVertical: 10 }}
          />
        </View>

        {/* Smart MEB Readiness Score Predictor ("Bugün Sınava Girsen?") */}
        <ExamPredictorCard />

        {/* 70-Point MEB Exam Progress Chart */}
        {progress.examHistory.length > 0 && (
          <ExamTrendChart history={progress.examHistory} />
        )}

        {/* Past Exam History */}
        <View style={styles.historyHeader}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Deneme Geçmişin
          </Text>
          {avgScore !== null && (
            <View
              style={[
                styles.avgPill,
                { backgroundColor: avgScore >= 70 ? theme.primarySoft : theme.dangerSoft },
              ]}
            >
              <Text
                style={{
                  color: avgScore >= 70 ? theme.primaryDark : theme.danger,
                  fontWeight: '900',
                  fontSize: 11.5,
                }}
              >
                Ort: {avgScore} · {passedCount}/{progress.examHistory.length} Geçti
              </Text>
            </View>
          )}
        </View>

        {progress.examHistory.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Ionicons name="document-text-outline" size={30} color={theme.textMuted} />
            <Text style={{ color: theme.textSecondary, fontWeight: '700', marginTop: 6 }}>
              Henüz deneme sınavı çözmedin.
            </Text>
          </View>
        ) : (
          progress.examHistory.map((ex) => {
            const dt = new Date(ex.dateIso);
            const dateLabel = `${dt.getDate()}.${dt.getMonth() + 1}.${dt.getFullYear()}`;
            return (
              <View
                key={ex.id}
                style={[
                  styles.historyItem,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View
                  style={[
                    styles.scoreCircle,
                    {
                      backgroundColor: ex.passed ? theme.primarySoft : theme.dangerSoft,
                      borderColor: ex.passed ? theme.primary : theme.danger,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: ex.passed ? theme.primaryDark : theme.danger,
                      fontWeight: '900',
                      fontSize: 16,
                    }}
                  >
                    {ex.score}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={{ color: theme.text, fontWeight: '800', fontSize: 14 }}>
                      {ex.mode === 'meb50' ? 'MEB 50 Soru' : 'Mini 15 Soru'}
                    </Text>
                    <View
                      style={[
                        styles.passBadge,
                        { backgroundColor: ex.passed ? theme.primary : theme.danger },
                      ]}
                    >
                      <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '900' }}>
                        {ex.passed ? 'GEÇTİN' : 'KALDIN'}
                      </Text>
                    </View>
                  </View>
                  <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}>
                    {ex.correctCount} Doğru · {ex.wrongCount} Yanlış · {ex.emptyCount} Boş · {dateLabel}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 38 },
  title: { fontSize: 24, fontWeight: '900' },
  sub: { fontSize: 13, marginTop: 2, marginBottom: 14 },
  mainCard: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    marginBottom: 12,
  },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  officialPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 99,
    marginBottom: 6,
  },
  cardHeading: { fontSize: 18, fontWeight: '900' },
  quotaGrid: {
    flexDirection: 'row',
    borderRadius: 14,
    paddingVertical: 9,
    marginBottom: 14,
  },
  quotaCell: { flex: 1, alignItems: 'center' },
  miniCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 12,
    marginBottom: 12,
  },
  miniHeading: { fontSize: 15, fontWeight: '800' },
  analyticsCard: {
    padding: 15,
    borderRadius: 18,
    borderWidth: 1.5,
    marginBottom: 20,
  },
  analyticsHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  weakTag: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99 },
  subjectGrid: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  subCell: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 12 },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontWeight: '900' },
  avgPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  emptyBox: {
    alignItems: 'center',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 8,
    gap: 12,
  },
  scoreCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
});
