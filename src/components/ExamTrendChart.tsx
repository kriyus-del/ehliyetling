import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Line,
  Polyline,
  Rect,
  Text as SvgText,
} from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { ExamAttempt } from '../types';

interface ExamTrendChartProps {
  history: ExamAttempt[];
}

/**
 * Visual Exam Progress Chart with official Turkish MEB 70-point passing line.
 * Displays up to the last 8 exams in chronological order (oldest -> newest).
 */
export const ExamTrendChart: React.FC<ExamTrendChartProps> = ({ history }) => {
  const { theme } = useApp();

  if (history.length === 0) {
    return (
      <View
        style={[
          styles.emptyCard,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
        ]}
      >
        <Text style={{ color: theme.textSecondary, fontWeight: '700', fontSize: 13 }}>
          İlk deneme sınavını çözdüğünde 70 puan barajlı gelişim grafiğin burada oluşacak! 📈
        </Text>
      </View>
    );
  }

  // Show up to 8 most recent exams chronologically (left = older, right = latest)
  const items = [...history].slice(0, 8).reverse();
  const W = 320;
  const H = 160;
  const padL = 32;
  const padR = 16;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const yForScore = (score: number) =>
    padT + plotH - (Math.max(0, Math.min(100, score)) / 100) * plotH;

  const passY = yForScore(70);
  const stepX = items.length > 1 ? plotW / (items.length - 1) : 0;

  const points = items.map((ex, i) => ({
    x: items.length === 1 ? padL + plotW / 2 : padL + i * stepX,
    y: yForScore(ex.score),
    score: ex.score,
    passed: ex.passed,
    label: `#${i + 1}`,
  }));

  const polyPoints = points.map((p) => `${p.x},${p.y}`).join(' ');
  const latest = items[items.length - 1];
  const passedTotal = history.filter((e) => e.passed).length;

  return (
    <View style={[styles.wrap, { backgroundColor: theme.surface, borderColor: theme.border }]}>
      <View style={styles.headRow}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>Sınav Gelişim Grafiğin</Text>
          <Text style={{ color: theme.textMuted, fontSize: 11.5, fontWeight: '700' }}>
            Son {items.length} deneme · {passedTotal}/{history.length} geçti
          </Text>
        </View>
        <View
          style={[
            styles.latestPill,
            {
              backgroundColor: latest.passed ? theme.primarySoft : theme.dangerSoft,
            },
          ]}
        >
          <Text
            style={{
              color: latest.passed ? theme.primaryDark : theme.danger,
              fontWeight: '900',
              fontSize: 12,
            }}
          >
            Son: {latest.score} {latest.passed ? 'GEÇTİ' : 'KALDI'}
          </Text>
        </View>
      </View>

      <Svg width="100%" height={164} viewBox={`0 0 ${W} ${H}`}>
        {/* Horizontal grid lines: 100, 50, 0 */}
        {[100, 50, 0].map((v) => {
          const y = yForScore(v);
          return (
            <React.Fragment key={v}>
              <Line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={theme.border}
                strokeWidth="1"
              />
              <SvgText
                x={padL - 6}
                y={y + 4}
                textAnchor="end"
                fontSize="9.5"
                fontWeight="bold"
                fill={theme.textMuted}
              >
                {v}
              </SvgText>
            </React.Fragment>
          );
        })}

        {/* Official MEB 70-point passing threshold band & dashed green line */}
        <Rect
          x={padL}
          y={padT}
          width={plotW}
          height={passY - padT}
          fill="#58CC02"
          opacity={theme.isDark ? 0.08 : 0.07}
        />
        <Line
          x1={padL}
          y1={passY}
          x2={W - padR}
          y2={passY}
          stroke="#58CC02"
          strokeWidth="1.8"
          strokeDasharray="5 4"
        />
        <SvgText
          x={W - padR}
          y={passY - 4}
          textAnchor="end"
          fontSize="9.5"
          fontWeight="bold"
          fill="#46A302"
        >
          70 BARAJ
        </SvgText>

        {/* Subtle vertical bars behind dots */}
        {points.map((p, idx) => (
          <Rect
            key={`bar_${idx}`}
            x={p.x - 8}
            y={p.y}
            width={16}
            height={yForScore(0) - p.y}
            rx={5}
            fill={p.passed ? '#58CC02' : '#FF4B4B'}
            opacity={0.22}
          />
        ))}

        {/* Trend Polyline */}
        {points.length > 1 && (
          <Polyline
            points={polyPoints}
            fill="none"
            stroke={theme.secondary}
            strokeWidth="2.8"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Score Dots + Numeric Labels */}
        {points.map((p, idx) => (
          <React.Fragment key={`pt_${idx}`}>
            <Circle
              cx={p.x}
              cy={p.y}
              r="5.5"
              fill={p.passed ? '#58CC02' : '#FF4B4B'}
              stroke={theme.surface}
              strokeWidth="2"
            />
            <SvgText
              x={p.x}
              y={Math.max(12, p.y - 9)}
              textAnchor="middle"
              fontSize="10"
              fontWeight="bold"
              fill={theme.text}
            >
              {p.score}
            </SvgText>
            <SvgText
              x={p.x}
              y={H - 6}
              textAnchor="middle"
              fontSize="9.5"
              fontWeight="bold"
              fill={theme.textMuted}
            >
              {p.label}
            </SvgText>
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    padding: 15,
    borderRadius: 18,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  title: { fontSize: 15.5, fontWeight: '900' },
  latestPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  emptyCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    marginBottom: 14,
  },
});
