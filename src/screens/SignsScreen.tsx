import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DashboardLightSvg } from '../components/DashboardLightSvg';
import { DuoButton } from '../components/DuoButton';
import { TrafficSignSvg } from '../components/TrafficSignSvg';
import { useApp } from '../context/AppContext';
import { DASHBOARD_LIGHTS, TRAFFIC_SIGNS } from '../data/signs';
import { RootStackParamList } from '../navigation/types';
import { DashboardLight, SignCategory, TrafficSign } from '../types';
import { triggerTapHaptic } from '../utils/haptics';
import { playSound } from '../utils/sound';

type FilterTab = 'all' | SignCategory | 'dashboard';

const FILTERS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'Tümü (35)' },
  { id: 'tehlike', label: 'Tehlike' },
  { id: 'tanzim', label: 'Tanzim' },
  { id: 'bilgi', label: 'Bilgi' },
  { id: 'dashboard', label: 'Göstergeler' },
];

export const SignsScreen: React.FC = () => {
  const { theme, progress } = useApp();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [filter, setFilter] = useState<FilterTab>('all');
  const [search, setSearch] = useState('');
  const [activeSign, setActiveSign] = useState<TrafficSign | null>(null);
  const [activeLight, setActiveLight] = useState<DashboardLight | null>(null);

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  const filteredSigns = useMemo(() => {
    if (filter === 'dashboard') return [];
    return TRAFFIC_SIGNS.filter((s) => {
      const catOk = filter === 'all' || s.category === filter;
      const q = search.trim().toLowerCase();
      const qOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [filter, search]);

  const filteredLights = useMemo(() => {
    if (filter !== 'dashboard') return [];
    const q = search.trim().toLowerCase();
    return DASHBOARD_LIGHTS.filter(
      (l) =>
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.meaning.toLowerCase().includes(q)
    );
  }, [filter, search]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          Tabelalar & Göstergeler
        </Text>
        <Text style={[styles.headerSub, { color: theme.textSecondary }]}>
          Türkiye KGM resmi trafik levhaları ve araç gösterge ışıkları
        </Text>

        {/* Compact 3-Action Bar */}
        <View style={styles.actionsRow}>
          <Pressable
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('LessonQuiz', {
                mode: 'signs',
                signCategory: filter === 'all' || filter === 'dashboard' ? 'all' : filter,
                title: 'Trafik Tabelaları Testi',
              });
            }}
            style={[
              styles.compactAction,
              { backgroundColor: '#58CC02', borderBottomColor: '#46A302' },
            ]}
          >
            <Ionicons name="help-circle" size={22} color="#FFFFFF" />
            <Text style={styles.compactTitle}>Tabela Testi</Text>
            <Text style={styles.compactSub}>10 soru</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('SpeedRound');
            }}
            style={[
              styles.compactAction,
              { backgroundColor: '#FF9600', borderBottomColor: '#CC7700' },
            ]}
          >
            <Ionicons name="flash" size={22} color="#FFFFFF" />
            <Text style={styles.compactTitle}>60 sn Hız</Text>
            <Text style={styles.compactSub}>Rekor: {progress.bestSpeedRoundScore}</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerTapHaptic(hapticsOn);
              playSound('tap', soundOn);
              navigation.navigate('LessonQuiz', {
                mode: 'dashboard',
                title: 'Gösterge Paneli Testi',
              });
            }}
            style={[
              styles.compactAction,
              { backgroundColor: '#1CB0F6', borderBottomColor: '#148CC6' },
            ]}
          >
            <Ionicons name="speedometer" size={22} color="#FFFFFF" />
            <Text style={styles.compactTitle}>Göstergeler</Text>
            <Text style={styles.compactSub}>12 ikaz</Text>
          </Pressable>
        </View>

        {/* Encyclopedia Search & Category Chips */}
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          Görsel Tabela Sözlüğü
        </Text>

        <View style={[styles.searchBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
          <Ionicons name="search" size={18} color={theme.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Tabela veya gösterge ara (ör. Dur, Viraj, Akü)..."
            placeholderTextColor={theme.textMuted}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={theme.textMuted} />
            </Pressable>
          )}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <Pressable
                key={f.id}
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  setFilter(f.id);
                }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? theme.primary : theme.surface,
                    borderColor: active ? theme.primaryDark : theme.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? '#FFFFFF' : theme.textSecondary,
                    fontWeight: '800',
                    fontSize: 13,
                  }}
                >
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Visual Grid */}
        {filter === 'dashboard' ? (
          <View style={styles.grid}>
            {filteredLights.map((light) => (
              <Pressable
                key={light.id}
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  setActiveLight(light);
                }}
                style={[
                  styles.signTile,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <DashboardLightSvg lightId={light.id} size={74} />
                <Text style={[styles.signName, { color: theme.text }]} numberOfLines={2}>
                  {light.name}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.grid}>
            {filteredSigns.map((sign) => (
              <Pressable
                key={sign.id}
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  setActiveSign(sign);
                }}
                style={[
                  styles.signTile,
                  { backgroundColor: theme.surface, borderColor: theme.border },
                ]}
              >
                <View style={{ backgroundColor: '#FFFFFF', borderRadius: 14, padding: 6 }}>
                  <TrafficSignSvg signId={sign.id} size={74} />
                </View>
                <Text style={[styles.signCode, { color: theme.textMuted }]}>{sign.code}</Text>
                <Text style={[styles.signName, { color: theme.text }]} numberOfLines={2}>
                  {sign.name}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Sign Detail Modal */}
      <Modal
        visible={!!activeSign}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveSign(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveSign(null)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => {}}
          >
            {activeSign && (
              <>
                <TrafficSignSvg signId={activeSign.id} size={130} />
                <View style={[styles.codePill, { backgroundColor: theme.surfaceAlt }]}>
                  <Text style={{ color: theme.textSecondary, fontWeight: '900', fontSize: 12 }}>
                    {activeSign.code} · {activeSign.category.toUpperCase()}
                  </Text>
                </View>
                <Text style={[styles.modalTitle, { color: theme.text }]}>{activeSign.name}</Text>
                <Text style={[styles.modalDesc, { color: theme.textSecondary }]}>
                  {activeSign.description}
                </Text>
                <View style={[styles.tipBox, { backgroundColor: theme.primarySoft, borderColor: theme.primary }]}>
                  <Text style={{ color: theme.primaryDark, fontWeight: '800', fontSize: 13 }}>
                    💡 Rota’nın İpucu: {activeSign.tip}
                  </Text>
                </View>
                <Text style={{ color: theme.textMuted, fontSize: 11.5, fontWeight: '700', marginTop: 10 }}>
                  📚 Kaynak: KGM Trafik İşaretleri El Kitabı ({activeSign.code})
                </Text>
                <DuoButton
                  title="ANLADIM"
                  onPress={() => setActiveSign(null)}
                  style={{ width: '100%', marginTop: 14 }}
                />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Dashboard Light Detail Modal */}
      <Modal
        visible={!!activeLight}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveLight(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setActiveLight(null)}>
          <Pressable
            style={[styles.modalCard, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => {}}
          >
            {activeLight && (
              <>
                <DashboardLightSvg lightId={activeLight.id} size={120} />
                <Text style={[styles.modalTitle, { color: theme.text, marginTop: 12 }]}>
                  {activeLight.name}
                </Text>
                <Text style={[styles.modalDesc, { color: theme.textSecondary }]}>
                  {activeLight.meaning}
                </Text>
                <View style={[styles.tipBox, { backgroundColor: theme.dangerSoft, borderColor: theme.danger }]}>
                  <Text style={{ color: theme.danger, fontWeight: '800', fontSize: 13 }}>
                    🚗 Ne Yapmalısın? {activeLight.action}
                  </Text>
                </View>
                <Text style={{ color: theme.textMuted, fontSize: 11.5, fontWeight: '700', marginTop: 10 }}>
                  📚 Kaynak: ISO 2575 · MEB Motor ve Araç Tekniği
                </Text>
                <DuoButton
                  title="TAMAM"
                  onPress={() => setActiveLight(null)}
                  style={{ width: '100%', marginTop: 14 }}
                />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 36 },
  headerTitle: { fontSize: 25, fontWeight: '900' },
  headerSub: { fontSize: 13.5, marginTop: 2, marginBottom: 14 },
  actionsRow: { flexDirection: 'row', gap: 8, marginBottom: 18 },
  compactAction: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderBottomWidth: 4,
    gap: 3,
  },
  compactTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', marginTop: 2 },
  compactSub: { color: 'rgba(255,255,255,0.9)', fontSize: 11, fontWeight: '700' },
  sectionTitle: { fontSize: 18, fontWeight: '900', marginBottom: 10 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRadius: 14,
    borderWidth: 2,
    height: 46,
    gap: 8,
    marginBottom: 10,
  },
  searchInput: { flex: 1, fontSize: 14, fontWeight: '600' },
  filterRow: { gap: 8, paddingBottom: 12 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 99,
    borderWidth: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },
  signTile: {
    width: '48%',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 2,
    borderBottomWidth: 4,
  },
  signCode: { fontSize: 11, fontWeight: '800', marginTop: 6 },
  signName: {
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 17,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  modalCard: {
    width: '100%',
    borderRadius: 24,
    borderWidth: 2,
    padding: 22,
    alignItems: 'center',
  },
  codePill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 99, marginTop: 10 },
  modalTitle: { fontSize: 20, fontWeight: '900', textAlign: 'center', marginTop: 8 },
  modalDesc: { fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  tipBox: {
    width: '100%',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    marginTop: 12,
  },
});
