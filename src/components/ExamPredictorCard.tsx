import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { SUBJECT_META } from '../data/curriculum';
import { RootStackParamList } from '../navigation/types';
import { SubjectId } from '../types';
import { triggerTapHaptic } from '../utils/haptics';
import { playSound } from '../utils/sound';
import { DuoButton } from './DuoButton';

interface ExamPredictorCardProps {
  compact?: boolean;
}

const SUBJECT_ORDER: SubjectId[] = ['trafik', 'ilkyardim', 'motor', 'adab'];

/**
 * Predicts "Bugün MEB e-Sınav'a girsen kaç alırsın?" using real MEB subject weights:
 * Trafik (23×2=46p), İlk Yardım (12×2=24p), Motor (9×2=18p), Adab (6×2=12p),
 * smoothed with Bayesian prior and blended with recent mock exams.
 */
export const ExamPredictorCard: React.FC<ExamPredictorCardProps> = ({ compact = false }) => {
  const { theme, progress } = useApp();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  const prediction = useMemo(() => {
    const totalAnswered = progress.totalAnswered;
    const overallAcc =
      totalAnswered > 0 ? progress.totalCorrect / totalAnswered : 0.52;

    const perSubject = SUBJECT_ORDER.map((sub) => {
      const meta = SUBJECT_META[sub];
      const st = progress.subjectStats?.[sub] ?? { answered: 0, correct: 0 };
      const maxPts = meta.examCount * 2;
      // Gentle Bayesian smoothing so 1-2 lucky answers don't jump straight to 100
      const smoothAcc =
        st.answered > 0
          ? (st.correct + overallAcc * 2.5) / (st.answered + 2.5)
          : Math.min(0.68, Math.max(0.45, overallAcc));
      const estPts = smoothAcc * maxPts;
      const gainTo85 = Math.max(0, (0.86 - smoothAcc) * maxPts);
      return {
        sub,
        meta,
        answered: st.answered,
        rawAcc: st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : null,
        estPts: Math.round(estPts),
        maxPts,
        gainTo85,
      };
    });

    const weightedScore = perSubject.reduce((s, p) => s + p.estPts, 0);

    // Blend with up to 3 most recent mock exams when available
    const recentExams = progress.examHistory.slice(0, 3);
    const examAvg =
      recentExams.length > 0
        ? recentExams.reduce((s, e) => s + e.score, 0) / recentExams.length
        : null;

    const predictedScore = Math.max(
      10,
      Math.min(
        100,
        Math.round(examAvg !== null ? weightedScore * 0.62 + examAvg * 0.38 : weightedScore)
      )
    );

    // Logistic pass probability centered on the 70-point MEB bar
    const passChance = Math.max(
      8,
      Math.min(98, Math.round(100 / (1 + Math.exp(-(predictedScore - 69) / 5.5))))
    );

    // Subject offering highest realistic point boost
    const bestTarget = [...perSubject].sort((a, b) => b.gainTo85 - a.gainTo85)[0];
    const ptsShort = Math.max(0, 70 - predictedScore);
    const neededQs = Math.max(1, Math.ceil(ptsShort / 2));

    let verdict = 'BİRAZ DAHA ÇALIŞ';
    let verdictColor = '#EF4444';
    let verdictSoft = theme.dangerSoft;
    let coachTip = `70 barajına ${ptsShort} puan kaldı. ${bestTarget.meta.name} dersinde +${neededQs} doğru daha yakalarsan sınavı geçersin!`;

    if (totalAnswered < 6) {
      verdict = 'VERİ TOPLANIYOR';
      verdictColor = theme.secondary;
      verdictSoft = theme.isDark ? '#142D3B' : '#E0F2FE';
      coachTip = 'İlk 1-2 dersi veya Mini Denemeyi çözdüğünde sana özel tahmini MEB puanın burada hesaplanacak.';
    } else if (predictedScore >= 80) {
      verdict = 'SINAVA HAZIRSIN ✓';
      verdictColor = '#16A34A';
      verdictSoft = theme.primarySoft;
      coachTip = `Harika! Bugün MEB e-Sınav’a girsen %${passChance} ihtimalle rahat geçersin. Zirvede kalmak için ${bestTarget.meta.shortName} tekrar et.`;
    } else if (predictedScore >= 70) {
      verdict = 'GEÇERSİN (SINIRDA)';
      verdictColor = '#D97706';
      verdictSoft = theme.warningSoft;
      coachTip = `70 barajını geçiyorsun ama güvenli bölge (80+) için ${bestTarget.meta.name} dersinde birkaç soru daha güçlen!`;
    }

    return {
      hasEnoughData: totalAnswered >= 6,
      predictedScore,
      passChance,
      verdict,
      verdictColor,
      verdictSoft,
      coachTip,
      perSubject,
      bestTarget,
    };
  }, [progress, theme]);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: prediction.verdictColor,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <View style={[styles.verdictPill, { backgroundColor: prediction.verdictSoft }]}>
            <Ionicons name="analytics" size={13} color={prediction.verdictColor} />
            <Text style={{ color: prediction.verdictColor, fontWeight: '900', fontSize: 10.5 }}>
              {prediction.verdict}
            </Text>
          </View>
          <Text style={[styles.heading, { color: theme.text }]}>
            Bugün Sınava Girsen?
          </Text>
          <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}>
            {prediction.hasEnoughData
              ? `Geçme ihtimalin: %${prediction.passChance} · Baraj: 70`
              : 'En az 6 soru çözdüğünde canlı tahmin açılır'}
          </Text>
        </View>

        <View
          style={[
            styles.scoreDial,
            {
              backgroundColor: prediction.verdictSoft,
              borderColor: prediction.verdictColor,
            },
          ]}
        >
          <Text style={[styles.scoreNum, { color: prediction.verdictColor }]}>
            {prediction.hasEnoughData ? prediction.predictedScore : '—'}
          </Text>
          <Text style={{ color: prediction.verdictColor, fontSize: 9.5, fontWeight: '900' }}>
            / 100 PUAN
          </Text>
        </View>
      </View>

      {/* Score progress bar with 70-point MEB marker */}
      <View style={[styles.barTrack, { backgroundColor: theme.surfaceAlt }]}>
        <View
          style={[
            styles.barFill,
            {
              width: `${prediction.hasEnoughData ? prediction.predictedScore : 8}%`,
              backgroundColor: prediction.verdictColor,
            },
          ]}
        />
        <View style={styles.barThreshold} />
      </View>

      {/* Coach Tip */}
      <Text style={[styles.coachTxt, { color: theme.text }]}>
        🎯 {prediction.coachTip}
      </Text>

      {!compact && (
        <>
          {/* 4-Subject Weighted Contribution Breakdown */}
          <View style={styles.miniGrid}>
            {prediction.perSubject.map((item) => (
              <View
                key={item.sub}
                style={[styles.miniCell, { backgroundColor: theme.surfaceAlt }]}
              >
                <Text
                  style={{ color: theme.textSecondary, fontSize: 10.5, fontWeight: '800' }}
                  numberOfLines={1}
                >
                  {item.meta.shortName}
                </Text>
                <Text
                  style={{
                    color: item.meta.color,
                    fontSize: 13.5,
                    fontWeight: '900',
                    marginTop: 2,
                  }}
                >
                  {prediction.hasEnoughData ? `${item.estPts}/${item.maxPts}p` : `0/${item.maxPts}p`}
                </Text>
              </View>
            ))}
          </View>

          <DuoButton
            title={`${prediction.bestTarget.meta.shortName.toUpperCase()} İLE PUANINI YÜKSELT`}
            color={prediction.bestTarget.meta.color}
            shadowColor={theme.borderStrong}
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('LessonQuiz', {
                mode: 'weakest',
                subject: prediction.bestTarget.sub,
                title: `🎯 ${prediction.bestTarget.meta.name} Puan Yükseltme`,
              });
            }}
            style={{ paddingVertical: 11, marginTop: 10 }}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 5,
    padding: 15,
    marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  verdictPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 99,
    marginBottom: 6,
  },
  heading: {
    fontSize: 17,
    fontWeight: '900',
  },
  scoreDial: {
    width: 74,
    height: 74,
    borderRadius: 37,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreNum: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 26,
  },
  barTrack: {
    height: 10,
    borderRadius: 99,
    overflow: 'hidden',
    marginTop: 12,
    marginBottom: 10,
    position: 'relative',
  },
  barFill: {
    height: '100%',
    borderRadius: 99,
  },
  barThreshold: {
    position: 'absolute',
    left: '70%',
    top: 0,
    bottom: 0,
    width: 2.5,
    backgroundColor: '#1E293B',
  },
  coachTxt: {
    fontSize: 12.5,
    fontWeight: '700',
    lineHeight: 18,
  },
  miniGrid: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 10,
  },
  miniCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: 11,
  },
});
