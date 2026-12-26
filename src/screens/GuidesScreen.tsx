import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CheatSheetTable } from '../components/CheatSheetTable';
import { PatiMascot } from '../components/PatiMascot';
import { SwipeQuizDeck } from '../components/SwipeQuizDeck';
import { useApp } from '../context/AppContext';
import { ACHIEVEMENTS, DRIVING_CHECKLIST, FLASHCARDS } from '../data/guides';
import { triggerSuccessHaptic, triggerTapHaptic } from '../utils/haptics';
import { playSound } from '../utils/sound';

type GuideTab = 'flashcards' | 'driving' | 'badges';

export const GuidesScreen: React.FC = () => {
  const { theme, progress, toggleDrivingCheckItem } = useApp();
  const [tab, setTab] = useState<GuideTab>('flashcards');
  const [cardMode, setCardMode] = useState<'swipe' | 'cheatsheet' | 'list'>('swipe');
  const [expandedCard, setExpandedCard] = useState<string | null>(FLASHCARDS[0].id);

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  const totalDrivingItems = DRIVING_CHECKLIST.reduce(
    (sum, s) => sum + s.items.length,
    0
  );
  const doneDrivingItems = progress.checkedDrivingItems.length;
  const unlockedCount = Object.keys(progress.unlockedAchievements).length;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Sınav Rehberi</Text>
        <Text style={[styles.sub, { color: theme.textSecondary }]}>
          Hap bilgiler, direksiyon sınavı kılavuzu ve Rota rozetlerin
        </Text>

        {/* Segmented Tabs */}
        <View style={[styles.segmentBar, { backgroundColor: theme.surfaceAlt }]}>
          {(
            [
              { id: 'flashcards', label: 'Hap Bilgiler' },
              { id: 'driving', label: 'Direksiyon' },
              { id: 'badges', label: `Rozetler (${unlockedCount}/${ACHIEVEMENTS.length})` },
            ] as { id: GuideTab; label: string }[]
          ).map((t) => {
            const active = tab === t.id;
            return (
              <Pressable
                key={t.id}
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  setTab(t.id);
                }}
                style={[
                  styles.segmentBtn,
                  active && { backgroundColor: theme.surface },
                ]}
              >
                <Text
                  style={{
                    color: active ? theme.primary : theme.textSecondary,
                    fontWeight: '900',
                    fontSize: 12.5,
                  }}
                >
                  {t.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {tab === 'flashcards' && (
          <View>
            <View style={styles.subToggleRow}>
              <Pressable
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  setCardMode('swipe');
                }}
                style={[
                  styles.subToggleBtn,
                  {
                    backgroundColor: cardMode === 'swipe' ? theme.primarySoft : theme.surface,
                    borderColor: cardMode === 'swipe' ? theme.primary : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name="swap-horizontal"
                  size={16}
                  color={cardMode === 'swipe' ? theme.primaryDark : theme.textSecondary}
                />
                <Text
                  style={{
                    color: cardMode === 'swipe' ? theme.primaryDark : theme.textSecondary,
                    fontWeight: '800',
                    fontSize: 12.5,
                  }}
                >
                  Kaydır & Bil
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  setCardMode('cheatsheet');
                }}
                style={[
                  styles.subToggleBtn,
                  {
                    backgroundColor: cardMode === 'cheatsheet' ? theme.primarySoft : theme.surface,
                    borderColor: cardMode === 'cheatsheet' ? theme.primary : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name="flash"
                  size={15}
                  color={cardMode === 'cheatsheet' ? theme.primaryDark : theme.textSecondary}
                />
                <Text
                  style={{
                    color: cardMode === 'cheatsheet' ? theme.primaryDark : theme.textSecondary,
                    fontWeight: '800',
                    fontSize: 12,
                  }}
                >
                  Son 5 Dk
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  setCardMode('list');
                }}
                style={[
                  styles.subToggleBtn,
                  {
                    backgroundColor: cardMode === 'list' ? theme.primarySoft : theme.surface,
                    borderColor: cardMode === 'list' ? theme.primary : theme.border,
                  },
                ]}
              >
                <Ionicons
                  name="list"
                  size={15}
                  color={cardMode === 'list' ? theme.primaryDark : theme.textSecondary}
                />
                <Text
                  style={{
                    color: cardMode === 'list' ? theme.primaryDark : theme.textSecondary,
                    fontWeight: '800',
                    fontSize: 12,
                  }}
                >
                  Özet Liste
                </Text>
              </Pressable>
            </View>

            {cardMode === 'swipe' ? (
              <SwipeQuizDeck />
            ) : cardMode === 'cheatsheet' ? (
              <CheatSheetTable />
            ) : (
              <View style={{ gap: 12 }}>
                {FLASHCARDS.map((card) => {
                  const open = expandedCard === card.id;
                  return (
                    <Pressable
                      key={card.id}
                      onPress={() => {
                        triggerTapHaptic(hapticsOn);
                        setExpandedCard(open ? null : card.id);
                      }}
                      style={[
                        styles.flashcard,
                        {
                          backgroundColor: theme.surface,
                          borderColor: open ? card.color : theme.border,
                        },
                      ]}
                    >
                      <View style={styles.fcHead}>
                        <View style={[styles.fcPill, { backgroundColor: card.color }]}>
                          <Text style={{ color: '#FFFFFF', fontSize: 10.5, fontWeight: '900' }}>
                            {card.category.toUpperCase()}
                          </Text>
                        </View>
                        <Ionicons
                          name={open ? 'chevron-up' : 'chevron-down'}
                          size={20}
                          color={theme.textMuted}
                        />
                      </View>

                      <Text style={[styles.fcTitle, { color: theme.text }]}>{card.title}</Text>
                      <Text style={[styles.fcHighlight, { color: card.color }]}>
                        {card.highlight}
                      </Text>

                      {open && (
                        <View style={[styles.fcBody, { borderTopColor: theme.border }]}>
                          {card.details.map((line, i) => (
                            <View key={i} style={styles.fcBulletRow}>
                              <View style={[styles.dot, { backgroundColor: card.color }]} />
                              <Text style={[styles.fcBulletText, { color: theme.textSecondary }]}>
                                {line}
                              </Text>
                            </View>
                          ))}
                          {card.source && (
                            <Text
                              style={{
                                color: theme.textMuted,
                                fontSize: 11.5,
                                fontWeight: '700',
                                marginTop: 4,
                              }}
                            >
                              📚 Kaynak: {card.source}
                            </Text>
                          )}
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {tab === 'driving' && (
          <View>
            <View
              style={[
                styles.drivingBanner,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <PatiMascot mood="happy" size={70} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontWeight: '900', fontSize: 15.5 }}>
                  Direksiyon Sınavı Kontrol Listesi
                </Text>
                <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 2 }}>
                  Öğrendiğin parçaları ve parkur manevralarını işaretle ({doneDrivingItems}/
                  {totalDrivingItems})
                </Text>
                <View style={[styles.progressTrack, { backgroundColor: theme.surfaceAlt }]}>
                  <View
                    style={[
                      styles.progressFill,
                      {
                        backgroundColor: theme.primary,
                        width: `${(doneDrivingItems / Math.max(1, totalDrivingItems)) * 100}%`,
                      },
                    ]}
                  />
                </View>
              </View>
            </View>

            {DRIVING_CHECKLIST.map((sec) => (
              <View key={sec.id} style={styles.checkSection}>
                <View style={styles.checkSecHead}>
                  <Ionicons name={sec.icon as any} size={20} color={theme.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: theme.text, fontWeight: '900', fontSize: 16 }}>
                      {sec.title}
                    </Text>
                    <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                      {sec.subtitle}
                    </Text>
                  </View>
                </View>

                {sec.items.map((item) => {
                  const checked = progress.checkedDrivingItems.includes(item.id);
                  return (
                    <Pressable
                      key={item.id}
                      onPress={() => {
                        if (!checked) {
                          triggerSuccessHaptic(hapticsOn);
                          playSound('correct', soundOn);
                        } else {
                          triggerTapHaptic(hapticsOn);
                        }
                        toggleDrivingCheckItem(item.id);
                      }}
                      style={[
                        styles.checkCard,
                        {
                          backgroundColor: checked ? theme.primarySoft : theme.surface,
                          borderColor: checked ? theme.primary : theme.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name={checked ? 'checkbox' : 'square-outline'}
                        size={24}
                        color={checked ? theme.primary : theme.textMuted}
                      />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            color: theme.text,
                            fontWeight: '800',
                            fontSize: 14,
                            textDecorationLine: checked ? 'line-through' : 'none',
                          }}
                        >
                          {item.label}
                        </Text>
                        <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}>
                          {item.tip}
                        </Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        )}

        {tab === 'badges' && (
          <View style={styles.badgeGrid}>
            {ACHIEVEMENTS.map((ach) => {
              const unlocked =
                !!progress.settings.developerMode || !!progress.unlockedAchievements[ach.id];
              return (
                <View
                  key={ach.id}
                  style={[
                    styles.badgeCard,
                    {
                      backgroundColor: theme.surface,
                      borderColor: unlocked ? ach.color : theme.border,
                      opacity: unlocked ? 1 : 0.65,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.badgeIconCircle,
                      {
                        backgroundColor: unlocked ? ach.color : theme.surfaceAlt,
                      },
                    ]}
                  >
                    <Ionicons
                      name={unlocked ? (ach.icon as any) : 'lock-closed'}
                      size={28}
                      color={unlocked ? '#FFFFFF' : theme.textMuted}
                    />
                  </View>
                  <Text style={[styles.badgeTitle, { color: theme.text }]}>
                    {ach.title}
                  </Text>
                  <Text style={[styles.badgeDesc, { color: theme.textSecondary }]}>
                    {ach.description}
                  </Text>
                  {unlocked && (
                    <View style={[styles.unlockedTag, { backgroundColor: theme.primarySoft }]}>
                      <Text style={{ color: theme.primaryDark, fontSize: 10, fontWeight: '900' }}>
                        KAZANILDI ✓
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 8 },
  title: { fontSize: 25, fontWeight: '900' },
  sub: { fontSize: 13.5, marginTop: 2, marginBottom: 12 },
  segmentBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
  },
  scroll: { padding: 16, paddingBottom: 38 },
  subToggleRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  subToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  flashcard: {
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  fcHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  fcPill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99 },
  fcTitle: { fontSize: 18, fontWeight: '900' },
  fcHighlight: { fontSize: 15, fontWeight: '900', marginTop: 4 },
  fcBody: { marginTop: 12, paddingTop: 12, borderTopWidth: 1.5, gap: 8 },
  fcBulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 6 },
  fcBulletText: { flex: 1, fontSize: 13.5, lineHeight: 19, fontWeight: '600' },
  drivingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
    marginBottom: 18,
  },
  progressTrack: { height: 9, borderRadius: 99, overflow: 'hidden', marginTop: 8 },
  progressFill: { height: '100%', borderRadius: 99 },
  checkSection: { marginBottom: 18 },
  checkSecHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  checkCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 8,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  badgeCard: {
    width: '48%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  badgeIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  badgeTitle: { fontSize: 14.5, fontWeight: '900', textAlign: 'center' },
  badgeDesc: { fontSize: 12, textAlign: 'center', marginTop: 4, lineHeight: 16 },
  unlockedTag: { marginTop: 8, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 99 },
});
