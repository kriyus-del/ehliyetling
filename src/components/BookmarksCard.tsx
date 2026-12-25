import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { SUBJECT_META } from '../data/curriculum';
import { RootStackParamList } from '../navigation/types';
import { Question } from '../types';
import { triggerTapHaptic } from '../utils/haptics';
import { findQuestionById } from '../utils/questionGenerator';
import { playSound } from '../utils/sound';
import { getQuestionSource } from '../utils/sources';
import { DuoButton } from './DuoButton';

export const BookmarksCard: React.FC = () => {
  const { theme, progress, toggleBookmark } = useApp();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const insets = useSafeAreaInsets();
  const [listOpen, setListOpen] = useState(false);

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  const savedQuestions = useMemo<Question[]>(() => {
    return progress.bookmarkedQuestionIds
      .map((id) => findQuestionById(id))
      .filter((q): q is Question => !!q);
  }, [progress.bookmarkedQuestionIds]);

  const count = savedQuestions.length;

  return (
    <>
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.surface,
            borderColor: count > 0 ? '#F59E0B' : theme.border,
          },
        ]}
      >
        <View style={styles.headRow}>
          <View style={[styles.iconCircle, { backgroundColor: '#FEF3C7' }]}>
            <Ionicons name="star" size={22} color="#D97706" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: theme.text }]}>
              Yıldızlı Sorularım
            </Text>
            <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 2 }}>
              {count > 0
                ? `${count} zor soru kayıtlı · Tek dokunuşla tekrar et`
                : 'Çözerken sağ üstteki ⭐ simgesiyle zor soruları kaydet'}
            </Text>
          </View>
          <View
            style={[
              styles.countBadge,
              { backgroundColor: count > 0 ? '#F59E0B' : theme.surfaceAlt },
            ]}
          >
            <Text
              style={{
                color: count > 0 ? '#FFFFFF' : theme.textMuted,
                fontWeight: '900',
                fontSize: 13,
              }}
            >
              {count}
            </Text>
          </View>
        </View>

        {count > 0 && (
          <View style={styles.btnRow}>
            <DuoButton
              title={`YILDIZLI TEST (${count})`}
              color="#F59E0B"
              shadowColor="#B45309"
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                playSound('tap', soundOn);
                navigation.navigate('LessonQuiz', {
                  mode: 'bookmarks',
                  title: '⭐ Yıldızlı Sorularım',
                });
              }}
              style={{ flex: 1.25, paddingVertical: 11 }}
            />
            <DuoButton
              title="LİSTEYİ GÖR"
              outline
              outlineBorderColor={theme.borderStrong}
              textColor={theme.text}
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                setListOpen(true);
              }}
              style={{ flex: 1, paddingVertical: 11 }}
            />
          </View>
        )}
      </View>

      {/* Saved Questions Inspection Modal */}
      <Modal
        visible={listOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setListOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: theme.surface,
                paddingBottom: Math.max(insets.bottom, 16) + 12,
              },
            ]}
          >
            <View style={styles.modalHead}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="star" size={22} color="#F59E0B" />
                <Text style={{ color: theme.text, fontSize: 18, fontWeight: '900' }}>
                  Yıldızlı Sorularım ({count})
                </Text>
              </View>
              <Pressable onPress={() => setListOpen(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={24} color={theme.textSecondary} />
              </Pressable>
            </View>

            {savedQuestions.length === 0 ? (
              <View style={{ alignItems: 'center', paddingVertical: 30 }}>
                <Ionicons name="star-outline" size={38} color={theme.textMuted} />
                <Text style={{ color: theme.textSecondary, fontWeight: '700', marginTop: 8 }}>
                  Kayıtlı soru kalmadı.
                </Text>
              </View>
            ) : (
              <ScrollView
                style={{ maxHeight: 460 }}
                contentContainerStyle={{ gap: 10, paddingBottom: 10 }}
              >
                {savedQuestions.map((q, idx) => {
                  const meta = SUBJECT_META[q.subject];
                  return (
                    <View
                      key={q.id}
                      style={[
                        styles.qItem,
                        { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
                      ]}
                    >
                      <View style={styles.qItemTop}>
                        <View style={[styles.subPill, { backgroundColor: meta.color }]}>
                          <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '900' }}>
                            {idx + 1}. {meta.shortName.toUpperCase()}
                          </Text>
                        </View>
                        <Pressable
                          onPress={() => {
                            triggerTapHaptic(hapticsOn);
                            toggleBookmark(q.id);
                          }}
                          style={{ padding: 4 }}
                        >
                          <Ionicons name="star" size={20} color="#F59E0B" />
                        </Pressable>
                      </View>

                      <Text style={[styles.qText, { color: theme.text }]}>{q.text}</Text>
                      <Text style={{ color: theme.primaryDark, fontWeight: '800', fontSize: 12.5, marginTop: 6 }}>
                        ✓ Doğru Cevap: {q.options[q.correctIndex]}
                      </Text>
                      <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 4, lineHeight: 17 }}>
                        {q.explanation}
                      </Text>
                      <Text style={{ color: theme.textMuted, fontSize: 10.5, fontWeight: '700', marginTop: 4 }}>
                        📚 Kaynak: {getQuestionSource(q)}
                      </Text>
                    </View>
                  );
                })}
              </ScrollView>
            )}

            {savedQuestions.length > 0 && (
              <DuoButton
                title="YILDIZLI SORULARI TEST ET"
                color="#F59E0B"
                shadowColor="#B45309"
                onPress={() => {
                  setListOpen(false);
                  navigation.navigate('LessonQuiz', {
                    mode: 'bookmarks',
                    title: '⭐ Yıldızlı Sorularım',
                  });
                }}
                style={{ marginTop: 10 }}
              />
            )}
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 4,
    padding: 15,
    marginBottom: 14,
  },
  headRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontSize: 15.5, fontWeight: '900' },
  countBadge: {
    minWidth: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 18,
  },
  modalHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  qItem: {
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  qItemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  subPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 99,
  },
  qText: {
    fontSize: 13.5,
    fontWeight: '800',
    lineHeight: 19,
  },
});
