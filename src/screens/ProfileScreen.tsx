import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookmarksCard } from '../components/BookmarksCard';
import { DuoButton } from '../components/DuoButton';
import { ExamPredictorCard } from '../components/ExamPredictorCard';
import { ExamTrendChart } from '../components/ExamTrendChart';
import { PatiMascot } from '../components/PatiMascot';
import { UpdateModal } from '../components/UpdateModal';
import { useApp } from '../context/AppContext';
import { useDialog } from '../context/DialogContext';
import { SUBJECT_META } from '../data/curriculum';
import { MASCOT_FRAMES, MASCOT_HATS } from '../data/mascotWardrobe';
import { ExamAttempt, SubjectId } from '../types';
import { triggerSuccessHaptic, triggerTapHaptic } from '../utils/haptics';
import { playSound } from '../utils/sound';
import {
  APP_VERSION,
  checkForGitHubUpdate,
  GITHUB_REPO_URL,
  UpdateCheckResult,
} from '../utils/updater';

const REMINDER_HOURS = [9, 13, 18, 20, 21, 22];

function getDriverRank(level: number): string {
  if (level >= 10) return 'Ehliyet Şampiyonu 🏆';
  if (level >= 6) return 'Usta Sürücü Adayı 🚗';
  if (level >= 3) return 'Yol Arkadaşı 🛣️';
  return 'Acemi Sürücü Adayı 🌱';
}

export const ProfileScreen: React.FC = () => {
  const {
    theme,
    progress,
    readinessScore,
    setDisplayName,
    updateSettings,
    runDevAction,
    exportBackupJson,
    importBackupJson,
    resetAllProgress,
  } = useApp();
  const { showDialog } = useDialog();

  const [importModalOpen, setImportModalOpen] = useState(false);
  const [pasteJson, setPasteJson] = useState('');
  const [nameModalOpen, setNameModalOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState(progress.displayName);
  const [selectedExam, setSelectedExam] = useState<ExamAttempt | null>(null);
  const [versionTaps, setVersionTaps] = useState(0);
  const [devPanelRevealed, setDevPanelRevealed] = useState(!!progress.settings.developerMode);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateStatusText, setUpdateStatusText] = useState<string | null>(null);
  const [pendingUpdate, setPendingUpdate] = useState<UpdateCheckResult | null>(null);
  const [rotaSpeech, setRotaSpeech] = useState<string | null>(null);

  const devMode = !!progress.settings.developerMode;

  const handleCheckUpdate = async () => {
    if (checkingUpdate) return;
    triggerTapHaptic(hapticsOn);
    setCheckingUpdate(true);
    setUpdateStatusText(null);
    const res = await checkForGitHubUpdate();
    setCheckingUpdate(false);

    if (res.status === 'update_available') {
      playSound('levelup', soundOn);
      triggerSuccessHaptic(hapticsOn);
      setUpdateStatusText(`Yeni sürüm hazır: v${res.latestVersion}`);
      setPendingUpdate(res);
    } else if (res.status === 'up_to_date') {
      playSound('correct', soundOn);
      triggerSuccessHaptic(hapticsOn);
      setUpdateStatusText(`Uygulama güncel ✓ (v${res.currentVersion})`);
    } else {
      setUpdateStatusText(res.errorMessage ?? 'İnternet bağlantısı bulunamadı.');
    }
  };

  const handleVersionTap = () => {
    triggerTapHaptic(hapticsOn);
    if (devMode || devPanelRevealed) {
      showDialog({
        title: 'Geliştirici Modu',
        message: 'Geliştirici paneli zaten açık.',
        tone: 'purple',
        icon: 'construct',
      });
      return;
    }
    const next = versionTaps + 1;
    setVersionTaps(next);
    if (next >= 5) {
      setVersionTaps(0);
      setDevPanelRevealed(true);
      updateSettings({ developerMode: true });
      playSound('levelup', soundOn);
      triggerSuccessHaptic(hapticsOn);
      showDialog({
        title: 'Geliştirici Modu Açıldı!',
        message: 'Tüm 14 ders, Mezuniyet Merkezi, Gardırop, rozetler ve sınırsız can kilidi açıldı!',
        tone: 'purple',
        icon: 'construct',
      });
    }
  };

  const hapticsOn = progress.settings.hapticsEnabled;
  const soundOn = progress.settings.soundEnabled;

  const accuracy =
    progress.totalAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100)
      : 0;

  const level = Math.floor(progress.xp / 100) + 1;
  const passedExams = progress.examHistory.filter((e) => e.passed).length;

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const names = ['Pz', 'Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct'];
    return {
      key,
      label: names[d.getDay()],
      studied: progress.studyDates.includes(key),
    };
  });

  const handleExportBackup = async () => {
    try {
      const json = exportBackupJson();
      const backupFile = new File(Paths.cache, 'ehliyetling-yedek.json');
      backupFile.write(json);
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(backupFile.uri, {
          mimeType: 'application/json',
          dialogTitle: 'Ehliyetling İlerleme Yedeğini Kaydet',
        });
      } else {
        showDialog({
          title: 'Yedek Oluşturuldu',
          message: 'Yedek dosyan cihaz önbelleğine kaydedildi.',
          tone: 'primary',
          icon: 'cloud-done',
        });
      }
      playSound('correct', soundOn);
      triggerSuccessHaptic(hapticsOn);
    } catch {
      showDialog({
        title: 'Hata',
        message: 'Yedek dosyası dışa aktarılırken bir sorun oluştu.',
        tone: 'danger',
        icon: 'alert-circle',
      });
    }
  };

  const handleImportFile = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets?.[0]?.uri) return;
      const picked = new File(res.assets[0].uri);
      const content = await picked.text();
      const result = importBackupJson(content);
      if (result.ok) {
        playSound('levelup', soundOn);
        triggerSuccessHaptic(hapticsOn);
        showDialog({
          title: 'Başarılı! 🎉',
          message: 'İlerlemen yedek dosyasından eksiksiz geri yüklendi.',
          tone: 'primary',
          icon: 'checkmark-circle',
        });
      } else {
        showDialog({
          title: 'Yedek Okunamadı',
          message: result.error ?? 'Geçersiz yedek dosyası.',
          tone: 'danger',
          icon: 'alert-circle',
        });
      }
    } catch {
      setImportModalOpen(true);
    }
  };

  const setExamInDays = (days: number | null) => {
    triggerTapHaptic(hapticsOn);
    if (days === null) {
      updateSettings({ examDateIso: null });
      return;
    }
    const d = new Date();
    d.setDate(d.getDate() + days);
    updateSettings({ examDateIso: d.toISOString() });
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Personal Student Driver Profile Card */}
        <View
          style={[
            styles.profileCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <PatiMascot
            mood={readinessScore >= 70 ? 'cool' : 'happy'}
            size={86}
            onSpeak={(tip) => setRotaSpeech(tip)}
          />
          <View style={{ flex: 1 }}>
            <View style={[styles.lvlPill, { backgroundColor: theme.primarySoft }]}>
              <Text style={{ color: theme.primaryDark, fontWeight: '900', fontSize: 11 }}>
                SEVİYE {level} · {getDriverRank(level)}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                setNameDraft(progress.displayName);
                setNameModalOpen(true);
              }}
              style={styles.nameRow}
            >
              <Text style={[styles.nameTitle, { color: theme.text }]} numberOfLines={1}>
                {progress.displayName}
              </Text>
              <Ionicons name="pencil" size={16} color={theme.textMuted} />
            </Pressable>
            <Text style={{ color: theme.textSecondary, fontSize: 12.5, marginTop: 2 }}>
              Hazırlık: %{readinessScore} · Doğruluk: %{accuracy}
            </Text>
          </View>
        </View>

        {rotaSpeech && (
          <Pressable
            onPress={() => setRotaSpeech(null)}
            style={[
              styles.rotaBubble,
              { backgroundColor: theme.isDark ? '#123626' : theme.primarySoft, borderColor: theme.primary },
            ]}
          >
            <Text
              style={{
                color: theme.isDark ? '#86EFAC' : theme.primaryDark,
                fontSize: 12.5,
                fontWeight: '800',
                flex: 1,
                lineHeight: 18,
              }}
            >
              💬 Rota: “{rotaSpeech}”
            </Text>
            <Ionicons name="close" size={16} color={theme.isDark ? '#86EFAC' : theme.primaryDark} />
          </Pressable>
        )}

        {/* Rota Wardrobe (XP-Unlocked Hats & Glowing Frames) */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.secHeadRow}>
            <Text style={[styles.secTitle, { color: theme.text, marginBottom: 0 }]}>
              👑 Rota Gardırobu
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 11.5, fontWeight: '800' }}>
              {progress.xp} XP
            </Text>
          </View>
          <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 4, marginBottom: 10 }}>
            XP kazandıkça yeni şapkalar ve parlayan çerçeveler açılır! Rota’ya dokununca ipucu verir.
          </Text>

          <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: '900', marginBottom: 6 }}>
            AKSESUAR / ŞAPKA
          </Text>
          <View style={styles.wardrobeRow}>
            {MASCOT_HATS.map((h) => {
              const unlocked = devMode || progress.xp >= h.minXp;
              const selected = (progress.settings.mascotHatId ?? 'none') === h.id;
              return (
                <Pressable
                  key={h.id}
                  onPress={() => {
                    if (!unlocked) {
                      triggerTapHaptic(hapticsOn);
                      showDialog({
                        title: `${h.emoji} ${h.label} Kilitli`,
                        message: `Bu aksesuar ${h.minXp} XP’de açılır! (Şu an: ${progress.xp} XP)`,
                        tone: 'warning',
                        icon: 'lock-closed',
                      });
                      return;
                    }
                    triggerSuccessHaptic(hapticsOn);
                    playSound('tap', soundOn);
                    updateSettings({ mascotHatId: h.id });
                  }}
                  style={[
                    styles.wardrobeChip,
                    {
                      backgroundColor: selected ? theme.primarySoft : theme.surfaceAlt,
                      borderColor: selected ? theme.primary : theme.border,
                      opacity: unlocked ? 1 : 0.55,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 20 }}>{unlocked ? h.emoji : '🔒'}</Text>
                  <Text
                    style={{
                      color: selected ? (theme.isDark ? '#86EFAC' : theme.primaryDark) : theme.text,
                      fontSize: 10,
                      fontWeight: '800',
                      marginTop: 2,
                    }}
                    numberOfLines={1}
                  >
                    {unlocked ? h.label.split(' ')[0] : `${h.minXp} XP`}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={{ color: theme.textMuted, fontSize: 11, fontWeight: '900', marginTop: 10, marginBottom: 6 }}>
            ÇERÇEVE HALKA
          </Text>
          <View style={styles.wardrobeRow}>
            {MASCOT_FRAMES.map((f) => {
              const unlocked = devMode || progress.xp >= f.minXp;
              const selected = (progress.settings.mascotFrameId ?? 'classic') === f.id;
              return (
                <Pressable
                  key={f.id}
                  onPress={() => {
                    if (!unlocked) {
                      triggerTapHaptic(hapticsOn);
                      showDialog({
                        title: `${f.emoji} ${f.label} Çerçeve Kilitli`,
                        message: `Bu çerçeve ${f.minXp} XP’de açılır! (Şu an: ${progress.xp} XP)`,
                        tone: 'warning',
                        icon: 'lock-closed',
                      });
                      return;
                    }
                    triggerSuccessHaptic(hapticsOn);
                    playSound('tap', soundOn);
                    updateSettings({ mascotFrameId: f.id });
                  }}
                  style={[
                    styles.wardrobeChip,
                    {
                      backgroundColor: selected ? f.glowColor : theme.surfaceAlt,
                      borderColor: selected ? f.borderColor : theme.border,
                      opacity: unlocked ? 1 : 0.55,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 18 }}>{unlocked ? f.emoji : '🔒'}</Text>
                  <Text
                    style={{
                      color: selected ? f.borderColor : theme.text,
                      fontSize: 10.5,
                      fontWeight: '800',
                      marginTop: 2,
                    }}
                    numberOfLines={1}
                  >
                    {unlocked ? f.label : `${f.minXp} XP`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statGrid}>
          {[
            { label: 'Günlük Seri', value: `${progress.streak} gün`, icon: 'flame', color: '#FF9600' },
            { label: 'Toplam XP', value: `${progress.xp}`, icon: 'sparkles', color: '#1CB0F6' },
            { label: 'Çözülen Soru', value: `${progress.totalAnswered}`, icon: 'checkmark-circle', color: '#58CC02' },
            {
              label: 'Geçilen Deneme',
              value: `${passedExams}/${progress.examHistory.length}`,
              icon: 'school',
              color: '#CE82FF',
            },
          ].map((s) => (
            <View
              key={s.label}
              style={[
                styles.statCard,
                { backgroundColor: theme.surface, borderColor: theme.border },
              ]}
            >
              <Ionicons name={s.icon as any} size={21} color={s.color} />
              <Text style={[styles.statVal, { color: theme.text }]}>{s.value}</Text>
              <Text style={{ color: theme.textMuted, fontSize: 11.5, fontWeight: '700' }}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Smart Exam Prediction Summary + Starred Questions Hub */}
        <ExamPredictorCard compact />
        <BookmarksCard />

        {/* 70-Point Bar Exam Progress Chart */}
        <ExamTrendChart history={progress.examHistory} />

        {/* Profile Exam Report Card (Doğrular & Geçme Durumu) */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <View style={styles.secHeadRow}>
            <Text style={[styles.secTitle, { color: theme.text, marginBottom: 0 }]}>
              Deneme Karnem (Geçtin / Kaldın)
            </Text>
            <Text style={{ color: theme.textMuted, fontSize: 11.5, fontWeight: '800' }}>
              70+ Geçer
            </Text>
          </View>

          {progress.examHistory.length === 0 ? (
            <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 10 }}>
              Henüz deneme çözmedin. Deneme sekmesinden 50 soruluk MEB sınavına girdiğinde tüm doğruların ve geçme durumun burada görünecek!
            </Text>
          ) : (
            <View style={{ marginTop: 10, gap: 8 }}>
              {progress.examHistory.slice(0, 6).map((ex) => {
                const dt = new Date(ex.dateIso);
                const dateLabel = `${dt.getDate()}.${dt.getMonth() + 1}.${dt.getFullYear()}`;
                return (
                  <Pressable
                    key={ex.id}
                    onPress={() => {
                      triggerTapHaptic(hapticsOn);
                      setSelectedExam(ex);
                    }}
                    style={[
                      styles.examRow,
                      {
                        backgroundColor: theme.surfaceAlt,
                        borderColor: ex.passed ? theme.primary : theme.danger,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.examScoreBadge,
                        { backgroundColor: ex.passed ? theme.primary : theme.danger },
                      ]}
                    >
                      <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 15 }}>
                        {ex.score}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <Text style={{ color: theme.text, fontWeight: '800', fontSize: 13.5 }}>
                          {ex.passed ? 'GEÇTİN ✓' : 'KALDIN ✕'}
                        </Text>
                        <Text style={{ color: theme.textMuted, fontSize: 11.5, fontWeight: '700' }}>
                          · {ex.mode === 'meb50' ? 'MEB 50' : 'Mini 15'} · {dateLabel}
                        </Text>
                      </View>
                      <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 2 }}>
                        {ex.correctCount} Doğru · {ex.wrongCount} Yanlış · {ex.emptyCount} Boş
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* 7-Day Streak Bar */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.secTitle, { color: theme.text }]}>Son 7 Gün Aktiviten</Text>
          <View style={styles.daysRow}>
            {last7Days.map((d) => (
              <View key={d.key} style={styles.dayCol}>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: d.studied ? '#FF9600' : theme.surfaceAlt,
                      borderColor: d.studied ? '#CC7700' : theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={d.studied ? 'flame' : 'ellipse'}
                    size={d.studied ? 15 : 6}
                    color={d.studied ? '#FFFFFF' : theme.textMuted}
                  />
                </View>
                <Text style={{ color: theme.textSecondary, fontSize: 11.5, fontWeight: '700' }}>
                  {d.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Theme Mode */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.secTitle, { color: theme.text }]}>Görünüm (Karanlık Mod)</Text>
          <View style={styles.themeRow}>
            {(
              [
                { id: 'system', label: 'Sistem', icon: 'phone-portrait' },
                { id: 'light', label: 'Açık', icon: 'sunny' },
                { id: 'dark', label: 'Karanlık', icon: 'moon' },
              ] as const
            ).map((m) => {
              const active = progress.settings.themeMode === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => {
                    triggerTapHaptic(hapticsOn);
                    updateSettings({ themeMode: m.id });
                  }}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor: active ? theme.primarySoft : theme.surfaceAlt,
                      borderColor: active ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={m.icon}
                    size={17}
                    color={active ? theme.primaryDark : theme.textSecondary}
                  />
                  <Text
                    style={{
                      color: active ? theme.primaryDark : theme.text,
                      fontWeight: '800',
                      fontSize: 13,
                    }}
                  >
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Sound, Haptics & Daily Reminder */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.secTitle, { color: theme.text }]}>Ses, Titreşim & Hatırlatıcı</Text>

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Ses Efektleri</Text>
              <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                Doğru/yanlış ve başarı zil sesleri
              </Text>
            </View>
            <Switch
              value={progress.settings.soundEnabled}
              onValueChange={(v) => {
                updateSettings({ soundEnabled: v });
                if (v) playSound('correct', true);
              }}
              trackColor={{ true: theme.primary }}
            />
          </View>

          <View style={[styles.switchRow, { borderTopWidth: 1, borderTopColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>Dokunsal Titreşim</Text>
              <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                Şık seçimi ve geri bildirim titreşimi
              </Text>
            </View>
            <Switch
              value={progress.settings.hapticsEnabled}
              onValueChange={(v) => {
                updateSettings({ hapticsEnabled: v });
                if (v) triggerTapHaptic(true);
              }}
              trackColor={{ true: theme.primary }}
            />
          </View>

          <View style={[styles.switchRow, { borderTopWidth: 1, borderTopColor: theme.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowLabel, { color: theme.text }]}>
                Günlük Hatırlatıcı Bildirimi
              </Text>
              <Text style={{ color: theme.textMuted, fontSize: 12 }}>
                Her gün seçtiğin saatte çalışma hatırlatması
              </Text>
            </View>
            <Switch
              value={progress.settings.reminderEnabled}
              onValueChange={(v) => updateSettings({ reminderEnabled: v })}
              trackColor={{ true: theme.primary }}
            />
          </View>

          {progress.settings.reminderEnabled && (
            <View style={styles.hoursRow}>
              {REMINDER_HOURS.map((h) => {
                const active = progress.settings.reminderHour === h;
                return (
                  <Pressable
                    key={h}
                    onPress={() => {
                      triggerTapHaptic(hapticsOn);
                      updateSettings({ reminderHour: h, reminderMinute: 0 });
                    }}
                    style={[
                      styles.hourChip,
                      {
                        backgroundColor: active ? theme.secondary : theme.surfaceAlt,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? '#FFFFFF' : theme.text,
                        fontWeight: '800',
                        fontSize: 12.5,
                      }}
                    >
                      {String(h).padStart(2, '0')}:00
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        {/* Exam Date Quick Adjust */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.secTitle, { color: theme.text }]}>Sınav Günü Geri Sayımı</Text>
          <View style={styles.hoursRow}>
            {[
              { label: 'Kapalı', days: null },
              { label: '7 gün', days: 7 },
              { label: '15 gün', days: 15 },
              { label: '30 gün', days: 30 },
              { label: '60 gün', days: 60 },
            ].map((item) => (
              <Pressable
                key={item.label}
                onPress={() => setExamInDays(item.days)}
                style={[styles.hourChip, { backgroundColor: theme.surfaceAlt }]}
              >
                <Text style={{ color: theme.text, fontWeight: '800', fontSize: 12.5 }}>
                  {item.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* One-Tap Offline Backup & Restore */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.secTitle, { color: theme.text }]}>
            İlerleme Yedeği (Çevrimdışı)
          </Text>
          <View style={{ gap: 10 }}>
            <DuoButton
              title="YEDEK AL (DIŞA AKTAR)"
              color={theme.secondary}
              shadowColor={theme.secondaryDark}
              onPress={handleExportBackup}
            />
            <DuoButton
              title="YEDEKTEN GERİ YÜKLE"
              outline
              outlineBorderColor={theme.borderStrong}
              textColor={theme.text}
              onPress={handleImportFile}
            />
          </View>
        </View>

        {/* Reset */}
        {/* Developer / Debug Mode Panel (Revealed after 5 taps on version footer) */}
        {(devMode || devPanelRevealed) && (
          <View
            style={[
              styles.sectionCard,
              {
                backgroundColor: theme.isDark ? '#211738' : '#F5F3FF',
                borderColor: '#7C3AED',
              },
            ]}
          >
            <View style={styles.secHeadRow}>
              <Text style={[styles.secTitle, { color: '#7C3AED', marginBottom: 0 }]}>
                🛠️ Geliştirici Modu (Debug)
              </Text>
              <Switch
                value={devMode}
                onValueChange={(v) => {
                  triggerTapHaptic(hapticsOn);
                  updateSettings({ developerMode: v });
                }}
                trackColor={{ true: '#7C3AED' }}
              />
            </View>
            <Text style={{ color: theme.textSecondary, fontSize: 12, marginTop: 6, marginBottom: 12 }}>
              Aktifken tüm 14 ders, Mezuniyet Merkezi, rozetler ve sınırsız can (hata kilitsiz) anında açılır.
            </Text>

            <View style={{ gap: 8 }}>
              <DuoButton
                title="🔓 TÜM DERSLERİ TAMAMLA (14/14)"
                color="#7C3AED"
                shadowColor="#5B21B6"
                onPress={() => {
                  triggerSuccessHaptic(hapticsOn);
                  playSound('levelup', soundOn);
                  runDevAction('unlock_all_lessons');
                  showDialog({
                    title: 'Tamamlandı',
                    message: '14 dersin tamamı 3 yıldızla tamamlandı!',
                    tone: 'purple',
                    icon: 'checkmark-done-circle',
                  });
                }}
                style={{ paddingVertical: 10 }}
              />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <DuoButton
                  title="✨ +500 XP & +7 SERİ"
                  color="#1CB0F6"
                  shadowColor="#0D8ECF"
                  onPress={() => {
                    triggerSuccessHaptic(hapticsOn);
                    playSound('correct', soundOn);
                    runDevAction('add_xp_streak');
                  }}
                  style={{ flex: 1, paddingVertical: 10 }}
                />
                <DuoButton
                  title="📊 ÖRNEK 3 DENEME"
                  color="#58CC02"
                  shadowColor="#46A302"
                  onPress={() => {
                    triggerSuccessHaptic(hapticsOn);
                    playSound('correct', soundOn);
                    runDevAction('seed_exams');
                    showDialog({
                      title: 'Örnek Denemeler Eklendi',
                      message: '64, 76 ve 88 puanlı 3 örnek MEB denemesi profiline eklendi!',
                      tone: 'primary',
                      icon: 'bar-chart',
                    });
                  }}
                  style={{ flex: 1, paddingVertical: 10 }}
                />
              </View>
              <DuoButton
                title="🧭 BAŞLANGIÇ EKRANINI TEKRAR AÇ"
                outline
                outlineBorderColor="#7C3AED"
                textColor="#7C3AED"
                onPress={() => {
                  triggerTapHaptic(hapticsOn);
                  runDevAction('open_onboarding');
                }}
                style={{ paddingVertical: 10 }}
              />
            </View>
          </View>
        )}

        <Pressable
          onPress={() => {
            showDialog({
              title: 'Tüm İlerlemeyi Sıfırla?',
              message: 'XP, seri, deneme geçmişin ve ayarların sıfırlanıp başlangıç ekranına dönülecek.',
              tone: 'danger',
              icon: 'trash',
              actions: [
                { label: 'Vazgeç', style: 'cancel' },
                { label: 'Sıfırla', style: 'destructive', onPress: resetAllProgress },
              ],
            });
          }}
          style={[styles.resetBtn, { borderColor: theme.danger }]}
        >
          <Ionicons name="trash-outline" size={18} color={theme.danger} />
          <Text style={{ color: theme.danger, fontWeight: '800' }}>
            Tüm İlerlemeyi Sıfırla
          </Text>
        </Pressable>

        {/* GitHub Page & App Update Checker */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.surface, borderColor: theme.border, marginTop: 14 },
          ]}
        >
          <Text style={[styles.secTitle, { color: theme.text }]}>
            Açık Kaynak & Güncellemeler
          </Text>
          <View style={styles.aboutRow}>
            <Pressable
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                Linking.openURL(GITHUB_REPO_URL).catch(() => {});
              }}
              style={[
                styles.aboutBtn,
                { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
              ]}
            >
              <Ionicons name="logo-github" size={20} color={theme.text} />
              <Text style={{ color: theme.text, fontWeight: '800', fontSize: 13 }}>
                GitHub Sayfası
              </Text>
            </Pressable>

            <Pressable
              onPress={handleCheckUpdate}
              disabled={checkingUpdate}
              style={[
                styles.aboutBtn,
                {
                  backgroundColor: theme.isDark ? '#123626' : theme.primarySoft,
                  borderColor: theme.primary,
                },
              ]}
            >
              {checkingUpdate ? (
                <ActivityIndicator size="small" color={theme.isDark ? '#4ADE80' : theme.primaryDark} />
              ) : (
                <Ionicons
                  name="cloud-download-outline"
                  size={20}
                  color={theme.isDark ? '#4ADE80' : theme.primaryDark}
                />
              )}
              <Text
                style={{
                  color: theme.isDark ? '#4ADE80' : theme.primaryDark,
                  fontWeight: '900',
                  fontSize: 13,
                }}
              >
                {checkingUpdate ? 'Kontrol...' : 'Güncelleme Kontrol'}
              </Text>
            </Pressable>
          </View>
          {updateStatusText && (
            <Text
              style={{
                color: theme.textSecondary,
                fontSize: 12,
                fontWeight: '700',
                textAlign: 'center',
                marginTop: 8,
              }}
            >
              {updateStatusText}
            </Text>
          )}
        </View>

        {/* Version Footer (5 taps unlocks Developer Mode!) */}
        <Pressable onPress={handleVersionTap} style={styles.versionFooter}>
          <Text style={{ color: theme.textMuted, fontSize: 12, fontWeight: '700' }}>
            Ehliyetling · Sürüm {APP_VERSION} {devMode ? '· 🛠️ DEV' : ''}
          </Text>
          {versionTaps >= 2 && versionTaps < 5 && !devMode && (
            <Text style={{ color: '#7C3AED', fontSize: 11, fontWeight: '800', marginTop: 2 }}>
              Geliştirici modu için {5 - versionTaps} dokunuş kaldı...
            </Text>
          )}
        </Pressable>
      </ScrollView>

      {/* Modern Update Available Bottom Sheet */}
      <UpdateModal
        visible={!!pendingUpdate}
        update={pendingUpdate}
        onClose={() => setPendingUpdate(null)}
      />

      {/* Edit Driver Name Modal */}
      <Modal
        visible={nameModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setNameModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ color: theme.text, fontSize: 17, fontWeight: '900', marginBottom: 10 }}>
              Profil Adını Düzenle
            </Text>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Adını yaz (ör. Enes)"
              placeholderTextColor={theme.textMuted}
              maxLength={24}
              style={[
                styles.nameInput,
                { color: theme.text, backgroundColor: theme.surfaceAlt, borderColor: theme.border },
              ]}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
              <DuoButton
                title="İPTAL"
                outline
                outlineBorderColor={theme.borderStrong}
                textColor={theme.text}
                onPress={() => setNameModalOpen(false)}
                style={{ flex: 1 }}
              />
              <DuoButton
                title="KAYDET"
                onPress={() => {
                  setDisplayName(nameDraft);
                  setNameModalOpen(false);
                  triggerSuccessHaptic(hapticsOn);
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Detailed Past Exam Breakdown Modal */}
      <Modal
        visible={!!selectedExam}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedExam(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setSelectedExam(null)}>
          <Pressable
            style={[styles.modalBox, { backgroundColor: theme.surface, borderColor: theme.border }]}
            onPress={() => {}}
          >
            {selectedExam && (
              <>
                <View style={{ alignItems: 'center', marginBottom: 14 }}>
                  <View
                    style={[
                      styles.detailScorePill,
                      {
                        backgroundColor: selectedExam.passed
                          ? theme.primarySoft
                          : theme.dangerSoft,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: selectedExam.passed ? theme.primaryDark : theme.danger,
                        fontWeight: '900',
                        fontSize: 24,
                      }}
                    >
                      {selectedExam.score} / 100 · {selectedExam.passed ? 'GEÇTİN 🎉' : 'KALDIN 😔'}
                    </Text>
                  </View>
                  <Text style={{ color: theme.textSecondary, fontWeight: '700', marginTop: 6 }}>
                    {selectedExam.correctCount} Doğru · {selectedExam.wrongCount} Yanlış ·{' '}
                    {selectedExam.emptyCount} Boş
                  </Text>
                </View>

                {(['ilkyardim', 'trafik', 'motor', 'adab'] as SubjectId[]).map((sub) => {
                  const info = selectedExam.subjectBreakdown?.[sub] ?? { correct: 0, total: 0 };
                  const pct = info.total > 0 ? Math.round((info.correct / info.total) * 100) : 0;
                  return (
                    <View key={sub} style={{ marginBottom: 10 }}>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Text style={{ color: theme.text, fontWeight: '800', fontSize: 13 }}>
                          {SUBJECT_META[sub].name}
                        </Text>
                        <Text style={{ color: theme.textSecondary, fontWeight: '800', fontSize: 12.5 }}>
                          {info.correct}/{info.total} (%{pct})
                        </Text>
                      </View>
                      <View style={[styles.detailBarBg, { backgroundColor: theme.surfaceAlt }]}>
                        <View
                          style={[
                            styles.detailBarFill,
                            { width: `${pct}%`, backgroundColor: SUBJECT_META[sub].color },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}

                <DuoButton
                  title="KAPAT"
                  onPress={() => setSelectedExam(null)}
                  style={{ marginTop: 10 }}
                />
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Paste JSON Restore Modal */}
      <Modal
        visible={importModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setImportModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalBox, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            <Text style={{ color: theme.text, fontSize: 17, fontWeight: '900', marginBottom: 8 }}>
              JSON Yedeğini Yapıştır
            </Text>
            <TextInput
              multiline
              value={pasteJson}
              onChangeText={setPasteJson}
              placeholder='{"app":"Ehliyetling", ...}'
              placeholderTextColor={theme.textMuted}
              style={[
                styles.jsonInput,
                { color: theme.text, backgroundColor: theme.surfaceAlt, borderColor: theme.border },
              ]}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <DuoButton
                title="İPTAL"
                outline
                outlineBorderColor={theme.borderStrong}
                textColor={theme.text}
                onPress={() => setImportModalOpen(false)}
                style={{ flex: 1 }}
              />
              <DuoButton
                title="YÜKLE"
                onPress={() => {
                  const res = importBackupJson(pasteJson);
                  if (res.ok) {
                    setPasteJson('');
                    setImportModalOpen(false);
                    showDialog({
                      title: 'Başarılı! 🎉',
                      message: 'İlerlemen yedekten geri yüklendi.',
                      tone: 'primary',
                      icon: 'checkmark-circle',
                    });
                  } else {
                    showDialog({
                      title: 'Yedek Okunamadı',
                      message: res.error ?? 'Geçersiz JSON yedeği.',
                      tone: 'danger',
                      icon: 'alert-circle',
                    });
                  }
                }}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  scroll: { padding: 16, paddingBottom: 42 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 12,
    marginBottom: 14,
  },
  lvlPill: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3.5, borderRadius: 99 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  nameTitle: { fontSize: 21, fontWeight: '900', flexShrink: 1 },
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    width: '48%',
    padding: 13,
    borderRadius: 16,
    borderWidth: 1.5,
    gap: 2,
  },
  statVal: { fontSize: 19, fontWeight: '900', marginTop: 2 },
  sectionCard: {
    padding: 15,
    borderRadius: 18,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  secHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  secTitle: { fontSize: 15.5, fontWeight: '900', marginBottom: 10 },
  examRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 14,
    borderLeftWidth: 4,
    gap: 10,
  },
  examScoreBadge: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', gap: 5 },
  dayDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeRow: { flexDirection: 'row', gap: 8 },
  themeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  rowLabel: { fontSize: 14, fontWeight: '800' },
  hoursRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  hourChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 1.5,
    marginTop: 6,
  },
  versionFooter: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 2,
  },
  aboutRow: {
    flexDirection: 'row',
    gap: 8,
  },
  aboutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  rotaBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  wardrobeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  wardrobeChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    paddingHorizontal: 4,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: { borderRadius: 20, borderWidth: 1.5, padding: 18 },
  nameInput: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '700',
  },
  detailScorePill: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
  },
  detailBarBg: { height: 9, borderRadius: 99, overflow: 'hidden' },
  detailBarFill: { height: '100%', borderRadius: 99 },
  jsonInput: {
    height: 120,
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 10,
    textAlignVertical: 'top',
    fontSize: 12,
  },
});
