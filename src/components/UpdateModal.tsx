import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Linking,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { triggerSuccessHaptic, triggerTapHaptic } from '../utils/haptics';
import { GITHUB_RELEASES_URL, UpdateCheckResult } from '../utils/updater';
import { DuoButton } from './DuoButton';
import { PatiMascot } from './PatiMascot';

interface UpdateModalProps {
  visible: boolean;
  update: UpdateCheckResult | null;
  onClose: () => void;
}

function cleanReleaseLines(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.startsWith('-') || line.startsWith('*'))
    .map((line) =>
      line
        .replace(/^[-*]\s*/, '')
        .replace(/\*\*/g, '')
        .replace(/`/g, '')
        .trim()
    )
    .filter(Boolean)
    .slice(0, 6);
}

/**
 * Modern, Duolingo-style bottom sheet modal for GitHub APK updates
 * (replaces the dated default Android Alert dialog).
 */
export const UpdateModal: React.FC<UpdateModalProps> = ({
  visible,
  update,
  onClose,
}) => {
  const { theme, progress } = useApp();
  const insets = useSafeAreaInsets();
  const hapticsOn = progress.settings.hapticsEnabled;

  if (!update) return null;

  const bullets = cleanReleaseLines(update.releaseNotes);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          onPress={() => {}}
          style={[
            styles.sheet,
            {
              backgroundColor: theme.surface,
              borderColor: theme.primary,
              paddingBottom: Math.max(insets.bottom, 16) + 12,
            },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: theme.borderStrong }]} />

          {/* Header with Mascot */}
          <View style={styles.header}>
            <PatiMascot mood="excited" size={82} />
            <View
              style={[
                styles.badge,
                { backgroundColor: theme.isDark ? '#123626' : '#DCFCE7' },
              ]}
            >
              <Ionicons name="rocket" size={13} color={theme.primary} />
              <Text style={{ color: theme.primary, fontSize: 11, fontWeight: '900' }}>
                YENİ SÜRÜM HAZIR
              </Text>
            </View>
            <Text style={[styles.title, { color: theme.text }]}>
              Ehliyetling v{update.latestVersion}
            </Text>

            {/* Version Pill Comparison */}
            <View style={styles.versionRow}>
              <View style={[styles.verChip, { backgroundColor: theme.surfaceAlt }]}>
                <Text style={{ color: theme.textSecondary, fontWeight: '800', fontSize: 12 }}>
                  v{update.currentVersion}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={16} color={theme.primary} />
              <View
                style={[
                  styles.verChip,
                  {
                    backgroundColor: theme.isDark ? '#123626' : '#DCFCE7',
                    borderWidth: 1.5,
                    borderColor: theme.primary,
                  },
                ]}
              >
                <Text style={{ color: theme.primary, fontWeight: '900', fontSize: 12.5 }}>
                  v{update.latestVersion}
                </Text>
              </View>
            </View>
          </View>

          {/* Release Highlights */}
          {bullets.length > 0 && (
            <View
              style={[
                styles.notesBox,
                { backgroundColor: theme.surfaceAlt, borderColor: theme.border },
              ]}
            >
              <Text style={[styles.notesHeading, { color: theme.text }]}>
                Bu Sürümde Neler Yeni?
              </Text>
              <ScrollView style={{ maxHeight: 155 }} showsVerticalScrollIndicator={false}>
                <View style={{ gap: 6 }}>
                  {bullets.map((line, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <View style={[styles.dot, { backgroundColor: theme.primary }]} />
                      <Text style={[styles.bulletTxt, { color: theme.textSecondary }]}>
                        {line}
                      </Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}

          {/* Safe Upgrade Note */}
          <View
            style={[
              styles.safeNote,
              {
                backgroundColor: theme.isDark ? '#132833' : '#F0F9FF',
                borderColor: theme.secondary,
              },
            ]}
          >
            <Ionicons name="shield-checkmark" size={17} color={theme.secondary} />
            <Text style={{ color: theme.text, fontSize: 12, fontWeight: '700', flex: 1 }}>
              Yeni APK mevcut uygulamanın üzerine kurulur; XP, seri ve tüm ilerlemen korunur.
            </Text>
          </View>

          {/* Action Buttons */}
          <View style={{ gap: 9, marginTop: 14 }}>
            <DuoButton
              title="APK İNDİR & GÜNCELLE"
              onPress={() => {
                triggerSuccessHaptic(hapticsOn);
                Linking.openURL(update.downloadUrl || GITHUB_RELEASES_URL).catch(() => {});
                onClose();
              }}
            />
            <DuoButton
              title="DAHA SONRA"
              outline
              outlineBorderColor={theme.borderStrong}
              textColor={theme.textSecondary}
              onPress={() => {
                triggerTapHaptic(hapticsOn);
                onClose();
              }}
              style={{ paddingVertical: 11 }}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 2.5,
    borderLeftWidth: 1.5,
    borderRightWidth: 1.5,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 99,
    alignSelf: 'center',
    marginBottom: 12,
  },
  header: {
    alignItems: 'center',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: 99,
    marginTop: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    marginTop: 6,
  },
  versionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  verChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  notesBox: {
    marginTop: 14,
    padding: 13,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  notesHeading: {
    fontSize: 13,
    fontWeight: '900',
    marginBottom: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 6,
  },
  bulletTxt: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  safeNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    padding: 11,
    borderRadius: 14,
    borderWidth: 1.5,
  },
});
